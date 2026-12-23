import bcrypt from 'bcryptjs';
import { FieldValue, type WriteBatch } from 'firebase-admin/firestore';
import { adminDb } from '@/shared/lib/firebase-admin';
import { attemptsDoc } from '@/shared/lib/login-attempts';

/**
 * Password hashes live apart from `usuarios`, which the browser reads. The
 * Firestore rules do not mention this collection, so only the server gets in.
 */
const credencialDoc = (uid: string) =>
  adminDb.collection('credenciales').doc(uid);
const usuarioDoc = (uid: string) => adminDb.collection('usuarios').doc(uid);

/** Earlier versions kept the hash in this field of `usuarios`. */
const withoutOldHash = { password: FieldValue.delete() };

/** Changes to `usuarios` that go with a new password: ends open sessions. */
export const afterNewPassword = () => ({
  ...withoutOldHash,
  sesionesDesde: Date.now(),
});

export async function setPassword(
  batch: WriteBatch,
  uid: string,
  password: string
) {
  batch.set(credencialDoc(uid), {
    hash: await bcrypt.hash(password, 10),
    updatedAt: new Date().toISOString(),
  });
  batch.delete(attemptsDoc(uid));
}

export const deletePassword = (batch: WriteBatch, uid: string) =>
  batch.delete(credencialDoc(uid)).delete(attemptsDoc(uid));

/** The first version stored a reversible encoding instead of a hash. */
const encodeReversible = (password: string) =>
  Buffer.from(`${password}ujier_salt_2025`, 'utf8').toString('base64');

/** `oldHash` is the one still in `usuarios`, if it was not moved yet. */
export async function checkPassword(
  uid: string,
  password: string,
  oldHash?: unknown
): Promise<boolean> {
  const stored = (await credencialDoc(uid).get()).data()?.hash ?? oldHash;
  if (typeof stored !== 'string') {
    return false;
  }
  if (stored.startsWith('$2')) {
    return bcrypt.compare(password, stored);
  }
  if (stored !== encodeReversible(password)) {
    return false;
  }

  try {
    const batch = adminDb.batch();
    await setPassword(batch, uid, password);
    batch.update(usuarioDoc(uid), withoutOldHash);
    await batch.commit();
  } catch (error) {
    // The password was right: the next sign-in tries again
    console.error('Error upgrading a stored password:', error);
  }
  return true;
}

/**
 * Moves the hashes that are still in `usuarios`. Safe to run more than once.
 *
 * Setting a password removes the old hash, so `withTwo` is only for users whose
 * old hash was written by an earlier version of the app, or came from a backup.
 * The credential stays, as in `checkPassword`: an old backup must not bring back
 * a password that was replaced.
 */
export async function movePasswordHashes({ execute }: { execute: boolean }) {
  const { docs } = await adminDb.collection('usuarios').get();
  const withoutPassword: string[] = [];
  const withTwo: string[] = [];
  let toMove = 0;

  for (const { id } of docs) {
    // Firestore may run this more than once, so it only counts afterwards
    const found = await adminDb.runTransaction(async (transaction) => {
      const user = await transaction.get(usuarioDoc(id));
      const credential = await transaction.get(credencialDoc(id));
      const oldHash = user.data()?.password;

      if (execute && oldHash) {
        if (!credential.exists) {
          transaction.set(credencialDoc(id), {
            hash: oldHash,
            updatedAt: new Date().toISOString(),
          });
        }
        transaction.update(usuarioDoc(id), withoutOldHash);
      }
      return {
        deleted: !user.exists,
        old: Boolean(oldHash),
        credential: credential.exists,
      };
    });

    if (found.old) {
      toMove++;
    }
    if (found.old && found.credential) {
      withTwo.push(id);
    }
    if (!found.old && !found.credential && !found.deleted) {
      withoutPassword.push(id);
    }
  }
  return { total: docs.length, toMove, withTwo, withoutPassword };
}
