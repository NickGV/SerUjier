/**
 * Mueve las contraseñas cifradas de `usuarios` a `credenciales`, una colección
 * que solo lee el servidor. Sin --execute solo muestra cuántas movería.
 *
 * Uso:
 *   pnpm dlx tsx --env-file=.env scripts/move-password-hashes.ts [--execute]
 *
 * Antes de usar --execute:
 *   1. La versión de la app que lee `credenciales` tiene que estar publicada.
 *      Las anteriores dejan de aceptar contraseñas.
 *      Conviene moverlas cuando ya no haga falta volver a una de esas.
 *   2. Haga un backup: pnpm dlx tsx --env-file=.env scripts/backup-firestore.ts
 *
 * Las versiones anteriores solo leen `usuarios`. Para volver a una de ellas hay
 * que restaurar un backup hecho antes de publicar esta versión:
 *   pnpm dlx tsx --env-file=.env scripts/restore-firestore.ts <backup> --collections usuarios --execute --project <id>
 * Eso deshace los cambios posteriores: vuelven los usuarios eliminados y las
 * contraseñas reemplazadas, y los usuarios creados después no pueden entrar.
 * Si no es aceptable, corrija la app sin volver atrás. Si nadie puede entrar,
 * use scripts/create-admin-user.ts.
 */

import { movePasswordHashes } from '@/shared/lib/credentials';

async function main() {
  const execute = process.argv.includes('--execute');
  const { total, toMove, withTwo, withoutPassword } = await movePasswordHashes({
    execute,
  });

  console.log(`Usuarios: ${total}`);
  console.log(`${execute ? 'Contraseñas movidas' : 'Por mover'}: ${toMove}`);
  if (withTwo.length > 0) {
    console.log(
      `Con dos contraseñas (ids): ${withTwo.join(', ')}. Vale la de credenciales.`
    );
  }
  if (withoutPassword.length > 0) {
    console.log(`Sin contraseña (ids): ${withoutPassword.join(', ')}`);
  }
  if (!execute) {
    console.log('No se escribió nada. Agregue --execute para moverlas.');
  }
}

main().catch((error) => {
  console.error('Error:', error instanceof Error ? error.message : error);
  process.exit(1);
});
