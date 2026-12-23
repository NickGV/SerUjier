const { Timestamp } = require('firebase-admin/firestore');

const BATCH_LIMIT = 150;

/**
 * Exporta una colección. Los campos van en `data`, separados del id y de las
 * subcolecciones, para que nada se confunda al restaurar.
 */
async function exportCollection(ref) {
  const { docs } = await ref.get();
  const result = [];

  for (const doc of docs) {
    const entry = { id: doc.id, data: doc.data() };
    for (const subcollection of await doc.ref.listCollections()) {
      entry.collections ??= {};
      entry.collections[subcollection.id] =
        await exportCollection(subcollection);
    }
    result.push(entry);
  }
  return result;
}

/**
 * Devuelve las colecciones de un archivo de backup. El primer formato mezclaba
 * el id y las subcolecciones con los campos: ahí las listas se leen siempre
 * como campos, porque la app no usa subcolecciones y sí listas de personas.
 */
function readBackup(file) {
  if (file && typeof file === 'object' && !Array.isArray(file)) {
    if (file.version === 2) {
      return file.collections;
    }
    if (file.version === undefined) {
      return Object.fromEntries(
        Object.entries(file).map(([name, docs]) => [
          name,
          docs.map(({ id, ...data }) => ({ id, data })),
        ])
      );
    }
  }
  throw new Error('Formato de backup no reconocido');
}

/** Los Timestamps se guardan en JSON como { _seconds, _nanoseconds }. */
function reviveTimestamps(value) {
  if (Array.isArray(value)) {
    return value.map(reviveTimestamps);
  }
  if (!value || typeof value !== 'object') {
    return value;
  }
  const keys = Object.keys(value);
  if (keys.length === 2 && '_seconds' in value && '_nanoseconds' in value) {
    return new Timestamp(value._seconds, value._nanoseconds);
  }
  return Object.fromEntries(
    keys.map((key) => [key, reviveTimestamps(value[key])])
  );
}

/** Escribe los documentos con sus ids. Sin `execute` solo los cuenta. */
async function importCollection(db, ref, docs, { execute }) {
  let count = docs.length;

  for (let start = 0; start < docs.length; start += BATCH_LIMIT) {
    const batch = db.batch();
    for (const { id, data } of docs.slice(start, start + BATCH_LIMIT)) {
      batch.set(ref.doc(id), reviveTimestamps(data));
    }
    if (execute) {
      await batch.commit();
    }
  }

  for (const { id, collections = {} } of docs) {
    for (const [name, subdocs] of Object.entries(collections)) {
      count += await importCollection(
        db,
        ref.doc(id).collection(name),
        subdocs,
        { execute }
      );
    }
  }
  return count;
}

module.exports = { exportCollection, importCollection, readBackup };
