import { NextResponse } from 'next/server';
import {
  forbidden,
  HttpError,
  permisosDoc,
  readBody,
  requireActor,
  requireTarget,
  respond,
} from '@/shared/lib/usuarios-server';
import { isValidPermission } from '@/shared/types/permisos';

interface Context {
  params: Promise<{ id: string }>;
}

export const PUT = (req: Request, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const actor = await requireActor();
    if (actor.rol !== 'admin') {
      throw forbidden();
    }

    const { permisos } = await readBody(req);
    if (!Array.isArray(permisos) || !permisos.every(isValidPermission)) {
      throw new HttpError(400, 'Permisos inválidos');
    }
    await requireTarget(id);

    await permisosDoc(id).set({
      userId: id,
      permisos: [...new Set(permisos)],
      updatedAt: new Date().toISOString(),
      updatedBy: actor.id,
    });
    return NextResponse.json({ ok: true });
  });
