import { requestJson } from '../lib/request-json';
import type { Permission, UserPermissions } from '../types/permisos';
import { collectionOf } from './collection';

const permisos = collectionOf<UserPermissions & { id: string }>('permisos', {
  read: (id, data) => ({ ...(data as UserPermissions), id, userId: id }),
});

/** The custom permissions of a user, or null if none were ever set. */
export const getPermisosUsuario = (
  userId: string
): Promise<UserPermissions | null> => permisos.find(userId);

/** Replaces the permissions of a user. The server only accepts it from admins. */
export const setPermisosUsuario = (userId: string, permisos: Permission[]) =>
  requestJson(`/api/usuarios/${encodeURIComponent(userId)}/permisos`, 'PUT', {
    permisos,
  });
