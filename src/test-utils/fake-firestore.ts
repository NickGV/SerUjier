import { FieldValue } from 'firebase-admin/firestore';

type Data = Record<string, unknown>;
type Write = () => void;

/** In-memory stand-in for the parts of the Admin SDK the server code uses. */
export const createFakeDb = () => {
  const store = new Map<string, Data>();
  let created = 0;
  let lastTransaction: Promise<unknown> = Promise.resolve();

  const docRef = (path: string) => {
    const [, id] = path.split('/');
    const get = async () => ({
      id,
      ref,
      exists: store.has(path),
      data: () => store.get(path),
    });
    const set = (data: Data) => void store.set(path, data);
    const remove = () => void store.delete(path);
    const update = (data: Data) => {
      if (!store.has(path)) {
        throw new Error(`No document to update: ${path}`);
      }
      const next = { ...store.get(path), ...data };
      for (const [key, value] of Object.entries(data)) {
        if (value instanceof FieldValue) {
          delete next[key];
        }
      }
      store.set(path, next);
    };
    const ref = {
      id,
      get,
      now: { set, update, delete: remove },
      set: async (data: Data) => set(data),
      update: async (data: Data) => update(data),
      delete: async () => remove(),
    };
    return ref;
  };
  type Ref = ReturnType<typeof docRef>;

  const query = (name: string, matches: (data: Data) => boolean) => ({
    get: async () => {
      const docs = await Promise.all(
        [...store]
          .filter(
            ([path, data]) => path.startsWith(`${name}/`) && matches(data)
          )
          .map(([path]) => docRef(path).get())
      );
      return { docs, empty: docs.length === 0, size: docs.length };
    },
  });

  const writer = (writes: Write[]) => {
    const add = (write: Write) => {
      writes.push(write);
      return api;
    };
    const api = {
      set: (ref: Ref, data: Data) => add(() => ref.now.set(data)),
      update: (ref: Ref, data: Data) => add(() => ref.now.update(data)),
      delete: (ref: Ref) => add(() => ref.now.delete()),
    };
    return api;
  };

  return {
    store,
    collection: (name: string) => ({
      ...query(name, () => true),
      doc: (id = `new-${++created}`) => docRef(`${name}/${id}`),
      where: (field: string, _operator: '==', value: unknown) =>
        query(name, (data) => data[field] === value),
    }),
    batch: () => {
      const writes: Write[] = [];
      return {
        ...writer(writes),
        commit: async () => writes.forEach((write) => write()),
      };
    },
    // One at a time: the real ones retry until they do not overlap
    runTransaction: <T>(
      run: (
        transaction: ReturnType<typeof writer> & {
          get: (ref: Ref) => ReturnType<Ref['get']>;
        }
      ) => Promise<T>
    ): Promise<T> => {
      const result = lastTransaction.then(async () => {
        const writes: Write[] = [];
        const value = await run({ ...writer(writes), get: (ref) => ref.get() });
        writes.forEach((write) => write());
        return value;
      });
      lastTransaction = result.catch(() => {});
      return result;
    },
  };
};

export type FakeDb = ReturnType<typeof createFakeDb>;
