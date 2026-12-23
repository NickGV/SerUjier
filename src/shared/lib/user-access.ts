import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  isValidPermission,
  type Permission,
  type UserRole,
} from '@/shared/types/permisos';

export interface AccessProfile {
  rol: UserRole;
  permisos: Permission[];
}

export const isUserRole = (value: unknown): value is UserRole =>
  typeof value === 'string' && Object.hasOwn(DEFAULT_ROLE_PERMISSIONS, value);

/** Admins have every permission; an empty custom list means the role default. */
export function resolvePermisos(rol: UserRole, custom: unknown): Permission[] {
  if (rol === 'admin') {
    return [...ALL_PERMISSIONS];
  }
  const valid = Array.isArray(custom) ? custom.filter(isValidPermission) : [];
  return valid.length > 0 ? valid : (DEFAULT_ROLE_PERMISSIONS[rol] ?? []);
}

/** Only admins may touch the account of an admin. */
export const canManageAccount = (
  actor: AccessProfile,
  target: AccessProfile
): boolean => actor.rol === 'admin' || target.rol !== 'admin';

const RANK: Record<UserRole, number> = { ujier: 0, directiva: 1, admin: 2 };

/**
 * Setting a password gives access to the account, so the actor must already
 * have everything the target can do: its role and its permissions.
 */
export const canSetPassword = (
  actor: AccessProfile,
  target: AccessProfile
): boolean =>
  RANK[actor.rol] >= RANK[target.rol] &&
  target.permisos.every((permiso) => actor.permisos.includes(permiso));
