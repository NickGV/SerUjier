/**
 * Crea un administrador, o le devuelve el acceso a uno que ya existe:
 * le pone la contraseña indicada, lo activa y cierra sus sesiones abiertas.
 *
 * Uso (la contraseña se escribe sin que se vea ni quede en el historial):
 *   read -rs ADMIN_PASSWORD && export ADMIN_PASSWORD
 *   pnpm dlx tsx --env-file=.env scripts/create-admin-user.ts [nombre]
 *
 * El nombre por defecto es "admin".
 */

import { afterNewPassword, setPassword } from '@/shared/lib/credentials';
import { adminDb } from '@/shared/lib/firebase-admin';

const MIN_LENGTH = 10;

async function main() {
  const nombre = process.argv[2]?.trim() || 'admin';
  if (nombre.startsWith('-')) {
    throw new Error(`Opción desconocida: ${nombre}`);
  }
  const password = process.env.ADMIN_PASSWORD?.trim() ?? '';
  if (password.length < MIN_LENGTH) {
    throw new Error(
      `ADMIN_PASSWORD debe tener al menos ${MIN_LENGTH} caracteres`
    );
  }

  const usuarios = adminDb.collection('usuarios');
  const { docs } = await usuarios.where('nombre', '==', nombre).get();
  if (docs.length > 1) {
    throw new Error(`Hay ${docs.length} usuarios llamados "${nombre}"`);
  }

  const user = docs[0]?.ref ?? usuarios.doc();
  const batch = adminDb.batch();
  if (docs[0]) {
    batch.update(user, { rol: 'admin', activo: true, ...afterNewPassword() });
  } else {
    batch.set(user, {
      nombre,
      rol: 'admin',
      activo: true,
      fechaCreacion: new Date().toISOString(),
    });
  }
  await setPassword(batch, user.id, password);
  await batch.commit();

  const before = docs[0]?.data();
  console.log(
    before
      ? `"${nombre}" ya existía (${before.rol}, ${before.activo === false ? 'inactivo' : 'activo'}). Ahora es un administrador activo con la contraseña nueva.`
      : `Administrador "${nombre}" creado.`
  );
}

main().catch((error) => {
  console.error('Error:', error instanceof Error ? error.message : error);
  process.exit(1);
});
