/**
 * Firestore Full Restore Script
 *
 * Restaura un backup generado con backup-firestore.js.
 * Respeta los IDs originales y revive los Timestamps.
 *
 * Sin --execute solo muestra lo que haría.
 *
 * Reemplaza los documentos que están en el backup. No borra los que se
 * crearon después.
 *
 * Uso:
 *   node scripts/restore-firestore.js backup-2026-06-09.json
 *
 * Opciones:
 *   --execute      Escribir en Firestore
 *   --dry-run      Simular sin escribir (por defecto; gana sobre --execute)
 *   --collections  Restaurar solo colecciones específicas (separadas por coma)
 *
 * Ejemplos:
 *   node scripts/restore-firestore.js backup.json
 *   node scripts/restore-firestore.js backup.json --execute
 *   node scripts/restore-firestore.js backup.json --collections amigos,historial --execute
 */

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { importCollection, readBackup } = require('./lib/firestore-backup');

// ─── Config ────────────────────────────────────────────────────────────────
const SERVICE_ACCOUNT_PATH = path.resolve(
  __dirname,
  '..',
  'service-account.json'
);

if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error(`❌ No se encuentra ${SERVICE_ACCOUNT_PATH}`);
  console.error(
    '   Ejecutá: grep FIREBASE_SERVICE_ACCOUNT_BASE64 .env | cut -d= -f2- | base64 -d > service-account.json'
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(
  fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf-8')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// ─── Args ──────────────────────────────────────────────────────────────────
const {
  values: { collections: collectionsFilter, ...flags },
  positionals: [inputFile],
} = parseArgs({
  allowPositionals: true,
  options: {
    execute: { type: 'boolean', default: false },
    collections: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
});
const execute = flags.execute && !flags['dry-run'];

if (!inputFile) {
  console.error('❌ Indicá el archivo de backup a restaurar');
  console.error('   Uso: node scripts/restore-firestore.js backup.json');
  process.exit(1);
}

if (!fs.existsSync(inputFile)) {
  console.error(`❌ No se encuentra el archivo: ${inputFile}`);
  process.exit(1);
}

// ─── Main ──────────────────────────────────────────────────────────────────
(async () => {
  try {
    const backup = readBackup(JSON.parse(fs.readFileSync(inputFile, 'utf-8')));
    let collectionsToRestore = Object.keys(backup);

    if (collectionsFilter) {
      const names = collectionsFilter.split(',').map((s) => s.trim());
      const missing = names.filter((n) => !collectionsToRestore.includes(n));
      if (missing.length > 0) {
        console.warn(
          `⚠️  Colecciones no encontradas en el backup: ${missing.join(', ')}`
        );
      }
      collectionsToRestore = names.filter((n) =>
        collectionsToRestore.includes(n)
      );
    }

    if (!execute) {
      console.log('═══════ DRY RUN — no se escribirá nada ═══════\n');
    }

    for (const colName of collectionsToRestore) {
      process.stdout.write(`${execute ? '📥' : '🔍'} ${colName}...`);
      const count = await importCollection(
        db,
        db.collection(colName),
        backup[colName],
        { execute }
      );
      console.log(` ${count} documentos`);
    }

    if (execute) {
      console.log('\n✅ Restauración completada');
    } else {
      console.log(
        '\n⚠️  DRY RUN — nada se escribió. Agregá --execute para restaurar de verdad.'
      );
    }
  } catch (err) {
    console.error('❌ Error restaurando backup:', err);
    process.exit(1);
  }
})();
