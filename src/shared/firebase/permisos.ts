import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { requestJson } from '../lib/request-json';
import type { Permission, UserPermissions } from '../types/permisos';

/** The custom permissions of a user, or null if none were ever set. */
export async function getPermisosUsuario(
  userId: string
): Promise<UserPermissions | null> {
  const snapshot = await getDoc(doc(db, 'permisos', userId));
  return snapshot.exists()
    ? ({ ...snapshot.data(), userId: snapshot.id } as UserPermissions)
    : null;
}

/** Replaces the permissions of a user. The server only accepts it from admins. */
export const setPermisosUsuario = (userId: string, permisos: Permission[]) =>
  requestJson(`/api/usuarios/${encodeURIComponent(userId)}/permisos`, 'PUT', {
    permisos,
  });
