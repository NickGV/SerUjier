import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/shared/lib/auth';
import { adminDb } from '@/shared/lib/firebase-admin';
import {
  type AccessProfile,
  isUserRole,
  resolvePermisos,
} from '@/shared/lib/user-access';

export const usuariosCollection = () => adminDb.collection('usuarios');
export const permisosDoc = (id: string) =>
  adminDb.collection('permisos').doc(id);

export const hashPassword = (password: string) => bcrypt.hash(password, 10);

/** Ends a request with a message the UI can show as is. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export const forbidden = (
  message = 'No tienes permiso para realizar esta acción'
) => new HttpError(403, message);

/** Runs a handler and turns errors into JSON without leaking internals. */
export async function respond(handler: () => Promise<Response>) {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error('Error in usuarios API:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

const loadPermisos = async (id: string) =>
  (await permisosDoc(id).get()).data()?.permisos;

export async function requireActor(): Promise<AccessProfile & { id: string }> {
  const user = await getCurrentUser();
  if (!user) {
    throw new HttpError(401, 'Sesión no válida');
  }
  const { id, rol } = user;
  return { id, rol, permisos: resolvePermisos(rol, await loadPermisos(id)) };
}

export async function requireTarget(id: string) {
  const data = (await usuariosCollection().doc(id).get()).data();
  if (!data) {
    throw new HttpError(404, 'Usuario no encontrado');
  }
  const rol = isUserRole(data.rol) ? data.rol : 'ujier';
  return {
    nombre: data.nombre,
    activo: data.activo,
    rol,
    permisos: resolvePermisos(rol, await loadPermisos(id)),
  };
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Datos inválidos');
  }
  return body;
}

const requireText = (value: unknown, message: string) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, message);
  }
  return value;
};

export const parseNombre = (value: unknown) =>
  requireText(value, 'El nombre es requerido').trim();
// Kept as typed: the login compares it without trimming
export const parsePassword = (value: unknown) =>
  requireText(value, 'La contraseña es requerida');
export const parseRol = (value: unknown) => {
  if (!isUserRole(value)) {
    throw new HttpError(400, 'Rol inválido');
  }
  return value;
};
