import { NextResponse } from 'next/server';
import { canManageAccount, canSetPassword } from '@/shared/lib/user-access';
import {
  forbidden,
  hashPassword,
  HttpError,
  parseNombre,
  parsePassword,
  parseRol,
  readBody,
  requireActor,
  requireFreeNombre,
  requireTarget,
  respond,
  usuariosCollection,
} from '@/shared/lib/usuarios-server';

interface Context {
  params: Promise<{ id: string }>;
}

export const PATCH = (req: Request, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const actor = await requireActor();
    const body = await readBody(req);
    const target = await requireTarget(id);
    const isAdmin = actor.rol === 'admin';
    const changes: Record<string, unknown> = {};

    if (body.nombre !== undefined) {
      const nombre = parseNombre(body.nombre);
      if (nombre !== target.nombre) {
        changes.nombre = nombre;
      }
    }
    const password =
      body.password === undefined ? null : parsePassword(body.password);
    if (
      (changes.nombre || password) &&
      !actor.permisos.includes('usuarios.edit')
    ) {
      throw forbidden();
    }

    if (body.rol !== undefined) {
      const rol = parseRol(body.rol);
      if (rol !== target.rol && !isAdmin) {
        throw forbidden('Solo un administrador puede cambiar el rol');
      }
      if (rol !== target.storedRol) {
        changes.rol = rol;
      }
    }

    if (body.activo !== undefined) {
      if (typeof body.activo !== 'boolean') {
        throw new HttpError(400, 'Estado inválido');
      }
      if (body.activo !== target.activo) {
        const canToggle =
          target.rol === 'ujier' &&
          actor.permisos.includes('usuarios.activate');
        if (!isAdmin && !canToggle) {
          throw forbidden();
        }
        changes.activo = body.activo;
      }
    }

    if (password) {
      if (!canSetPassword(actor, target)) {
        throw forbidden();
      }
      changes.password = await hashPassword(password);
      changes.sesionesDesde = Date.now();
    }
    if (Object.keys(changes).length > 0) {
      if (!canManageAccount(actor, target)) {
        throw forbidden();
      }
      if (changes.nombre) {
        await requireFreeNombre(changes.nombre as string);
      }
      await usuariosCollection().doc(id).update(changes);
    }
    return NextResponse.json({ ok: true });
  });

export const DELETE = (_req: Request, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const actor = await requireActor();
    if (!actor.permisos.includes('usuarios.delete')) {
      throw forbidden();
    }
    if (!canManageAccount(actor, await requireTarget(id))) {
      throw forbidden();
    }

    await usuariosCollection().doc(id).delete();
    return NextResponse.json({ ok: true });
  });
