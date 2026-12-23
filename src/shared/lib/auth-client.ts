import {
  onAuthStateChanged,
  signInWithCustomToken,
  signOut,
} from 'firebase/auth';
import { firebaseAuth } from '@/shared/lib/firebase';

/**
 * Signs in to Firebase Auth, which Firestore rules rely on, and exchanges the
 * ID token for the server session cookie. Both succeed or neither stays.
 */
export async function startSession(customToken: string) {
  const { user } = await signInWithCustomToken(firebaseAuth, customToken);

  try {
    const response = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: await user.getIdToken() }),
    });

    if (!response.ok) {
      throw new Error(`Session request failed: ${response.status}`);
    }
  } catch (error) {
    await signOut(firebaseAuth);
    throw error;
  }
}

const deleteServerSession = async () => {
  const response = await fetch('/api/auth/session', { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`Session request failed: ${response.status}`);
  }
};

/** Ends both sessions. One failing never keeps the other alive. */
export async function endSession() {
  const results = await Promise.allSettled([
    deleteServerSession(),
    signOut(firebaseAuth),
  ]);

  for (const result of results) {
    if (result.status === 'rejected') {
      console.error('Error durante el logout:', result.reason);
    }
  }
}

/** Whether this browser is signed in to Firebase Auth as the given user. */
export async function hasFirebaseSession(uid: string) {
  await firebaseAuth.authStateReady();
  return firebaseAuth.currentUser?.uid === uid;
}

/** Runs when this browser signs out of Firebase Auth, from any tab. */
export const onSignedOut = (callback: () => void) =>
  onAuthStateChanged(firebaseAuth, (user) => {
    if (!user) {
      callback();
    }
  });
