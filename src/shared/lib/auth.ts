import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/shared/lib/firebase-admin';
import { SESSION_COOKIE_NAME } from '@/shared/lib/session-cookie';

export type AppRole = 'ujier' | 'directiva' | 'admin';

export interface SessionUser {
  id: string;
  nombre: string;
  rol: AppRole;
  email: string;
  activo: boolean;
}

/** Reads the user from Firestore, so role and status changes apply at once. */
export async function getActiveUser(uid: string): Promise<SessionUser | null> {
  const snapshot = await adminDb.collection('usuarios').doc(uid).get();
  const data = snapshot.data();

  if (!data || (data.activo === false && data.rol !== 'admin')) {
    return null;
  }

  return {
    id: uid,
    nombre: data.nombre || 'Usuario',
    rol: data.rol || 'ujier',
    email: data.email || `${data.nombre}@ujier.local`,
    activo: data.activo ?? true,
  };
}

const getVerifiedUid = async (session: string) => {
  try {
    const { uid } = await adminAuth.verifySessionCookie(session, true);
    return uid;
  } catch {
    return null;
  }
};

/** The user of the current request, from the signed session cookie only. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const uid = session ? await getVerifiedUid(session) : null;

  return uid ? getActiveUser(uid) : null;
}

export function canAccess(
  role: AppRole,
  route: 'conteo' | 'amigos' | 'historial' | 'ujieres' | 'admin'
) {
  if (role === 'admin') return true;
  if (role === 'directiva') {
    return ['conteo', 'amigos', 'historial', 'ujieres'].includes(route);
  }
  if (role === 'ujier') {
    return ['conteo', 'amigos'].includes(route);
  }
  return false;
}
