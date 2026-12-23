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

/**
 * Counts an attempt before its password is checked, so parallel requests
 * cannot go over the limit. Returns the minutes left to wait, or 0.
 */
export const countAttempt = (uid: string, address: string): Promise<number> =>
  adminDb.runTransaction(async (transaction) => {
    const stored = (await transaction.get(attemptsDoc(uid))).data();
    const now = Date.now();
    const { since, total, byAddress } =
      stored && now - stored.since < WINDOW_MS
        ? (stored as Attempts)
        : { since: now, total: 0, byAddress: {} as Attempts['byAddress'] };
    const fromAddress = byAddress[address] ?? 0;

    if (fromAddress >= MAX_FROM_ONE_ADDRESS || total >= MAX_PER_ACCOUNT) {
      return Math.ceil((since + WINDOW_MS - now) / 60_000);
    }
    transaction.set(attemptsDoc(uid), {
      since,
      total: total + 1,
      byAddress: { ...byAddress, [address]: fromAddress + 1 },
    });
    return 0;
  });
