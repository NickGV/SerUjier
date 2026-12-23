import { NextResponse } from 'next/server';
import {
  forbidden,
  hashPassword,
  parseNombre,
  parsePassword,
  parseRol,
  readBody,
  requireActor,
  respond,
  usuariosCollection,
} from '@/shared/lib/usuarios-server';

export const POST = (req: Request) =>
  respond(async () => {
    const actor = await requireActor();
    if (!actor.permisos.includes('usuarios.create')) {
      throw forbidden();
    }

    const body = await readBody(req);
    const nombre = parseNombre(body.nombre);
    const password = parsePassword(body.password);
    const rol = parseRol(body.rol);
    if (rol !== 'ujier' && actor.rol !== 'admin') {
      throw forbidden('Solo un administrador puede asignar ese rol');
    }

    const { id } = await usuariosCollection().add({
      nombre,
      password: await hashPassword(password),
      rol,
      activo: true,
      fechaCreacion: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  });
