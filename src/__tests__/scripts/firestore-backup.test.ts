/** @jest-environment node */
import { Timestamp, type Firestore } from 'firebase-admin/firestore';
import {
  assertTargetProject,
  exportCollection,
  importCollection,
  pickCollections,
  readBackup,
} from '../../../scripts/lib/firestore-backup';

type Data = Record<string, unknown>;

/** In-memory Firestore with what the backup uses, subcollections included. */
const fakeDb = (docs: Record<string, Data> = {}) => {
  const store = new Map(Object.entries(docs));
  const commits: number[] = [];

  const collection = (path: string) => ({
    id: path.split('/').pop(),
    doc: (id: string) => docRef(`${path}/${id}`),
    get: async () => ({
      docs: [...store.keys()]
        .filter((key) => key.slice(0, key.lastIndexOf('/')) === path)
        .map((key) => ({
          id: key.split('/').pop(),
          data: () => store.get(key),
          ref: docRef(key),
        })),
    }),
  });
  const docRef = (path: string) => ({
    path,
    collection: (name: string) => collection(`${path}/${name}`),
    listCollections: async () => {
      const names = [...store.keys()]
        .filter((key) => key.startsWith(`${path}/`))
        .map((key) => key.slice(path.length + 1).split('/')[0]);
      return [...new Set(names)].map((name) => collection(`${path}/${name}`));
    },
  });
  const batch = () => {
    const writes: [string, Data][] = [];
    return {
      set: (ref: { path: string }, data: Data) => writes.push([ref.path, data]),
      commit: async () => {
        commits.push(writes.length);
        writes.forEach(([path, data]) => store.set(path, data));
      },
    };
  };
  return { store, commits, collection, batch } as unknown as Firestore & {
    store: typeof store;
    commits: typeof commits;
  };
};

const CONTEO = {
  id: 'a field of its own',
  fecha: '2026-12-20',
  amigosAsistieron: [{ id: 'a', nombre: 'Eva' }],
  miembrosAsistieron: { hermanos: [{ id: 'b', nombre: 'Luis' }] },
  creado: Timestamp.fromMillis(5000),
};

const roundTrip = async (docs: Record<string, Data>, name: string) => {
  const file = JSON.stringify({
    version: 2,
    collections: {
      [name]: await exportCollection(fakeDb(docs).collection(name)),
    },
  });
  const target = fakeDb();
  const count = await importCollection(
    target,
    target.collection(name),
    readBackup(JSON.parse(file))[name],
    { execute: true }
  );
  return { target, count };
};

describe('firestore backup', () => {
  it('restores documents exactly as they were', async () => {
    const docs = { 'historial/h1': CONTEO };

    const { target, count } = await roundTrip(docs, 'historial');

    expect(count).toBe(1);
    expect(Object.fromEntries(target.store)).toEqual(docs);
  });

  it('restores subcollections as subcollections', async () => {
    const docs = {
      'historial/h1': { fecha: 'x' },
      'historial/h1/notas/n1': { texto: 'y' },
    };

    const { target, count } = await roundTrip(docs, 'historial');

    expect(count).toBe(2);
    expect(Object.fromEntries(target.store)).toEqual(docs);
  });

  it('reads files from the first format without losing lists', async () => {
    const { id: _id, creado: _creado, ...fields } = CONTEO;
    const backup = readBackup({ historial: [{ id: 'h1', ...fields }] });
    const target = fakeDb();

    await importCollection(
      target,
      target.collection('historial'),
      backup.historial,
      { execute: true }
    );

    expect(Object.fromEntries(target.store)).toEqual({
      'historial/h1': fields,
    });
  });

  it('writes nothing unless told to', async () => {
    const target = fakeDb();

    const count = await importCollection(
      target,
      target.collection('amigos'),
      [{ id: 'a', data: { nombre: 'Eva' } }],
      { execute: false }
    );

    expect(count).toBe(1);
    expect(target.commits).toEqual([]);
    expect(target.store.size).toBe(0);
  });

  it('splits large collections into batches', async () => {
    const target = fakeDb();
    const docs = Array.from({ length: 301 }, (_, i) => ({
      id: `${i}`,
      data: { i },
    }));

    await importCollection(target, target.collection('amigos'), docs, {
      execute: true,
    });

    expect(target.commits).toEqual([150, 150, 1]);
    expect(target.store.size).toBe(301);
  });

  it.each([[null], [[]], [{ version: 3, collections: {} }], ['x']])(
    'refuses the unknown file %j',
    (file) => {
      expect(() => readBackup(file)).toThrow('Formato de backup');
    }
  );

  it('takes every collection, or only the named ones', () => {
    const available = ['amigos', 'historial', 'usuarios'];

    expect(pickCollections(available)).toEqual(available);
    expect(pickCollections(available, 'usuarios, amigos')).toEqual([
      'usuarios',
      'amigos',
    ]);
  });

  it.each(['amigo', 'amigos,visitas', ''])(
    'refuses the unknown collection in "%s"',
    (filter) => {
      expect(() => pickCollections(['amigos'], filter)).toThrow(
        'Colecciones no encontradas'
      );
    }
  );

  it('writes only to the named project', () => {
    expect(() => assertTargetProject('one', 'one')).not.toThrow();
    expect(() => assertTargetProject('one', 'other')).toThrow(
      'Las credenciales son del proyecto other, no de one'
    );
    expect(() => assertTargetProject(undefined, 'one')).toThrow('--project');
    expect(() => assertTargetProject('one', undefined)).toThrow();
  });
});
