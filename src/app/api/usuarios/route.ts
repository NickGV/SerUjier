import { NextResponse } from 'next/server';
import { setPassword } from '@/shared/lib/credentials';
import { adminDb } from '@/shared/lib/firebase-admin';
import {
  forbidden,
  parseNombre,
  parsePassword,
  parseRol,
  readBody,
  requireActor,
  requireFreeNombre,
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

    await requireFreeNombre(nombre);

    const user = usuariosCollection().doc();
    const batch = adminDb.batch();
    batch.set(user, {
      nombre,
      rol,
      activo: true,
      fechaCreacion: new Date().toISOString(),
    });
    await setPassword(batch, user.id, password);
    await batch.commit();
    return NextResponse.json({ id: user.id }, { status: 201 });
  });
