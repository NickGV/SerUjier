import { createHash } from 'node:crypto';
import { adminDb } from '@/shared/lib/firebase-admin';

const WINDOW_MS = 15 * 60_000;
// People share the address of the church, so it only counts within one account
const MAX_FROM_ONE_ADDRESS = 5;
const MAX_PER_ACCOUNT = 50;

interface Attempts {
  since: number;
  total: number;
  byAddress: Record<string, number>;
}

/** Only the server reads this collection. The document holds one window. */
export const attemptsDoc = (uid: string) =>
  adminDb.collection('intentosLogin').doc(uid);

// Any text can be an address, but not any text can be a field name
const keyOf = (address: string) =>
  createHash('sha256').update(address).digest('hex').slice(0, 16);

/** Firestore gives up when too many requests change one document at once. */
const isBusy = (error: unknown) => (error as { code?: unknown })?.code === 10;

/**
 * Counts an attempt before its password is checked, so parallel requests
 * cannot go over the limit. Returns the minutes left to wait, or 0.
 */
export async function countAttempt(
  uid: string,
  address: string
): Promise<number> {
  const key = keyOf(address);
  try {
    return await adminDb.runTransaction(async (transaction) => {
      const stored = (await transaction.get(attemptsDoc(uid))).data();
      const now = Date.now();
      const { since, total, byAddress } =
        stored && now - stored.since < WINDOW_MS
          ? (stored as Attempts)
          : { since: now, total: 0, byAddress: {} as Attempts['byAddress'] };
      const fromAddress = byAddress[key] ?? 0;

      if (fromAddress >= MAX_FROM_ONE_ADDRESS || total >= MAX_PER_ACCOUNT) {
        return Math.ceil((since + WINDOW_MS - now) / 60_000);
      }
      transaction.set(attemptsDoc(uid), {
        since,
        total: total + 1,
        byAddress: { ...byAddress, [key]: fromAddress + 1 },
      });
      return 0;
    });
  } catch (error) {
    if (isBusy(error)) return 1;
    throw error;
  }
}

/**
 * After signing in. Only this address starts again: the owner of the account
 * must not give more attempts to someone who is guessing from another one.
 */
export async function forgetAttempts(
  uid: string,
  address: string
): Promise<void> {
  const key = keyOf(address);
  try {
    await adminDb.runTransaction(async (transaction) => {
      const stored = (await transaction.get(attemptsDoc(uid))).data();
      if (!stored) return;
      const { since, total, byAddress } = stored as Attempts;
      const { [key]: own = 0, ...others } = byAddress;
      transaction.set(attemptsDoc(uid), {
        since,
        total: total - own,
        byAddress: others,
      });
    });
  } catch (error) {
    // The attempts stay counted, which is no reason to refuse the user
    if (!isBusy(error)) throw error;
  }
}
