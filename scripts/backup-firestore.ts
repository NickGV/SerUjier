/**
 * Guarda las colecciones de Firestore, con sus subcolecciones, en un archivo
 * JSON que `restore-firestore.ts` puede volver a escribir.
 *
 * El archivo tiene datos personales: guárdelo fuera del repositorio.
 *
 * Uso:
 *   pnpm dlx tsx --env-file=.env scripts/backup-firestore.ts [opciones]
 *
 * Opciones:
 *   --output       Archivo de salida (por defecto: backup-{fecha}.json)
 *   --collections  Solo estas colecciones, separadas por coma
 */

import { existsSync, writeFileSync } from 'fs';
import { parseArgs } from 'util';
import { adminDb } from '@/shared/lib/firebase-admin';
import {
  exportCollection,
  pickCollections,
  type BackupCollections,
} from './lib/firestore-backup';

async function main() {
  const { values } = parseArgs({
    options: {
      output: {
        type: 'string',
        default: `backup-${new Date().toISOString().slice(0, 10)}.json`,
      },
      collections: { type: 'string' },
    },
  });
  if (existsSync(values.output)) {
    throw new Error(`${values.output} ya existe. Indique otro con --output`);
  }

  const refs = await adminDb.listCollections();
  const names = pickCollections(
    refs.map((ref) => ref.id),
    values.collections
  );

  const collections: BackupCollections = {};
  for (const name of names) {
    collections[name] = await exportCollection(adminDb.collection(name));
    console.log(`${name}: ${collections[name].length} documentos`);
  }

  // Readable by its owner only, and never on top of another backup
  writeFileSync(
    values.output,
    JSON.stringify({ version: 2, collections }, null, 2),
    { mode: 0o600, flag: 'wx' }
  );
  console.log(`Backup guardado en ${values.output}`);
}

main().catch((error) => {
  console.error('Error:', error instanceof Error ? error.message : error);
  process.exit(1);
});
