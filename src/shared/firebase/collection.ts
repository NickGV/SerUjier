import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  type DocumentData,
  type OrderByDirection,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

/**
 * The only place in the browser that calls Firestore. Each collection has its
 * module next to this one; pages and hooks use those.
 */
export function collectionOf<T extends { id: string }>(
  name: string,
  {
    label = name,
    read = (id: string, data: DocumentData) => ({ ...data, id }) as T,
  } = {}
) {
  const all = () => collection(db, name);
  const one = (id: string) => doc(db, name, id);

  const find = async (id: string): Promise<T | null> => {
    const snapshot = await getDoc(one(id));
    return snapshot.exists() ? read(snapshot.id, snapshot.data()) : null;
  };

  return {
    find,

    async get(id: string): Promise<T> {
      const found = await find(id);
      if (!found) {
        throw new Error(`${label} no encontrado`);
      }
      return found;
    },

    /** The bounds apply to `field`, so they need no index of their own. */
    async list(
      field?: string,
      direction?: OrderByDirection,
      {
        from,
        before,
        max,
      }: { from?: string; before?: string; max?: number } = {}
    ): Promise<T[]> {
      const { docs } = await getDocs(
        field
          ? query(
              all(),
              orderBy(field, direction),
              ...(from ? [where(field, '>=', from)] : []),
              ...(before ? [where(field, '<', before)] : []),
              ...(max ? [limit(max)] : [])
            )
          : all()
      );
      return docs.map((snapshot) => read(snapshot.id, snapshot.data()));
    },

    async add(data: DocumentData): Promise<{ id: string }> {
      const { id } = await addDoc(all(), data);
      return { id };
    },

    async update(id: string, data: DocumentData): Promise<void> {
      if (Object.keys(data).length > 0) {
        await updateDoc(one(id), data);
      }
    },

    remove: (id: string): Promise<void> => deleteDoc(one(id)),
  };
}
