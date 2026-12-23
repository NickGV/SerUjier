import {
  Timestamp,
  type CollectionReference,
  type DocumentData,
  type Firestore,
} from 'firebase-admin/firestore';

const BATCH_LIMIT = 150;

export interface BackupDocument {
  id: string;
  data: DocumentData;
  collections?: BackupCollections;
}

export type BackupCollections = Record<string, BackupDocument[]>;

type FirstFormat = { id: string } & DocumentData;

/**
 * Exporta una colección. Los campos van en `data`, separados del id y de las
 * subcolecciones, para que nada se confunda al restaurar.
 */
export async function exportCollection(
  ref: CollectionReference
): Promise<BackupDocument[]> {
  const { docs } = await ref.get();
  const result: BackupDocument[] = [];

  for (const doc of docs) {
    const entry: BackupDocument = { id: doc.id, data: doc.data() };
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
export function readBackup(file: unknown): BackupCollections {
  if (file && typeof file === 'object' && !Array.isArray(file)) {
    const { version, collections } = file as {
      version?: number;
      collections?: BackupCollections;
    };
    if (version === 2 && collections) {
      return collections;
    }
    if (version === undefined) {
      return Object.fromEntries(
        Object.entries(file as Record<string, FirstFormat[]>).map(
          ([name, docs]) => [
            name,
            docs.map(({ id, ...data }) => ({ id, data })),
          ]
        )
      );
    }
  }
  throw new Error('Formato de backup no reconocido');
}

/** Los Timestamps se guardan en JSON como { _seconds, _nanoseconds }. */
function reviveTimestamps(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(reviveTimestamps);
  }
  if (!value || typeof value !== 'object') {
    return value;
  }
  const { _seconds, _nanoseconds, ...rest } = value as Record<string, unknown>;
  if (
    typeof _seconds === 'number' &&
    typeof _nanoseconds === 'number' &&
    Object.keys(rest).length === 0
  ) {
    return new Timestamp(_seconds, _nanoseconds);
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, reviveTimestamps(item)])
  );
}

/** Escribe los documentos con sus ids. Sin `execute` solo los cuenta. */
export async function importCollection(
  db: Firestore,
  ref: CollectionReference,
  docs: BackupDocument[],
  { execute }: { execute: boolean }
): Promise<number> {
  let count = docs.length;

  for (let start = 0; start < docs.length; start += BATCH_LIMIT) {
    const batch = db.batch();
    for (const { id, data } of docs.slice(start, start + BATCH_LIMIT)) {
      batch.set(ref.doc(id), reviveTimestamps(data) as DocumentData);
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

/** Los nombres pedidos en `filter`, separados por coma, o todos sin filtro. */
export function pickCollections(available: string[], filter?: string) {
  if (filter === undefined) {
    return available;
  }
  const names = filter.split(',').map((name) => name.trim());
  const missing = names.filter((name) => !available.includes(name));
  if (missing.length > 0) {
    throw new Error(`Colecciones no encontradas: ${missing.join(', ')}`);
  }
  return names;
}

/** Evita restaurar sobre otro proyecto por tener cargadas sus credenciales. */
export function assertTargetProject(expected?: string, actual?: string) {
  if (!expected) {
    throw new Error('Indique el proyecto donde se escribe con --project <id>');
  }
  if (expected !== actual) {
    throw new Error(
      `Las credenciales son del proyecto ${actual}, no de ${expected}`
    );
  }
}
