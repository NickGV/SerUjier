/**
 * Vuelve a escribir un archivo de `backup-firestore.ts`, con los ids originales.
 *
 * Sin --execute solo muestra lo que haría. Para escribir también hay que
 * nombrar el proyecto, y tiene que ser el de las credenciales.
 *
 * Reemplaza los documentos que están en el archivo. No borra los que se
 * crearon después.
 *
 * Uso:
 *   pnpm dlx tsx --env-file=.env scripts/restore-firestore.ts <archivo> [opciones]
 *
 * Opciones:
 *   --execute      Escribir en Firestore
 *   --project      Id del proyecto donde se escribe (obligatorio con --execute)
 *   --collections  Solo estas colecciones, separadas por coma
 */

import { getApp } from 'firebase-admin/app';
import { readFileSync } from 'fs';
import { parseArgs } from 'util';
import { adminDb } from '@/shared/lib/firebase-admin';
import {
  assertTargetProject,
  importCollection,
  pickCollections,
  readBackup,
} from './lib/firestore-backup';

async function main() {
  const {
    values: { execute, project, collections },
    positionals: [file],
  } = parseArgs({
    allowPositionals: true,
    options: {
      execute: { type: 'boolean', default: false },
      project: { type: 'string' },
      collections: { type: 'string' },
    },
  });
  if (!file) {
    throw new Error('Indique el archivo de backup');
  }

  const actualProject = getApp().options.projectId;
  if (execute) {
    assertTargetProject(project, actualProject);
  }

  const backup = readBackup(JSON.parse(readFileSync(file, 'utf-8')));
  const names = pickCollections(Object.keys(backup), collections);

  console.log(`Proyecto: ${actualProject}`);
  for (const name of names) {
    const count = await importCollection(
      adminDb,
      adminDb.collection(name),
      backup[name],
      { execute }
    );
    console.log(`${name}: ${count} documentos`);
  }
  console.log(
    execute
      ? 'Restauración completa.'
      : 'No se escribió nada. Agregue --execute y --project <id> para restaurar.'
  );
}

main().catch((error) => {
  console.error('Error:', error instanceof Error ? error.message : error);
  process.exit(1);
});
