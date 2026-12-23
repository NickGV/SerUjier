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

/** Admins always are, so that nobody can lock them all out. */
export const isActive = (data: { activo?: unknown; rol?: unknown }) =>
  data.activo === true || data.rol === 'admin';

/** What the server put in the token when the user typed the password. */
export interface SignIn {
  uid: string;
  inicioSesion?: number;
}

/**
 * Reads the user from Firestore, so a new role, a deactivation or a new
 * password applies at once. `firestore.rules` makes the same checks.
 */
export async function getActiveUser({
  uid,
  inicioSesion = 0,
}: SignIn): Promise<SessionUser | null> {
  const snapshot = await adminDb.collection('usuarios').doc(uid).get();
  const data = snapshot.data();

  if (!data || !isActive(data)) {
    return null;
  }
  // Signed in with an earlier password
  if (inicioSesion < (data.sesionesDesde ?? 0)) {
    return null;
  }

  return {
    id: uid,
    nombre: data.nombre || 'Usuario',
    rol: data.rol || 'ujier',
    email: data.email || `${data.nombre}@ujier.local`,
    activo: data.activo === true,
  };
}

const verifySession = async (session: string): Promise<SignIn | null> => {
  try {
    return await adminAuth.verifySessionCookie(session, true);
  } catch {
    return null;
  }
};

/** The user of the current request, from the signed session cookie only. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const signIn = session ? await verifySession(session) : null;

  return signIn ? getActiveUser(signIn) : null;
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
