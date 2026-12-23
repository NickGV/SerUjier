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
 *   2. Haga un backup: node scripts/backup-firestore.js
 *
 * Para volver atrás, solo si nadie cambió su contraseña desde el backup:
 *   node scripts/restore-firestore.js <backup> --collections usuarios --execute
 * Más tarde, eso devuelve contraseñas ya reemplazadas y usuarios eliminados:
 * corrija la app sin volver a una versión anterior. Si nadie puede entrar, use
 * scripts/create-admin-user.ts.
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
