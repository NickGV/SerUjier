import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  type DocumentSnapshot,
} from 'firebase/firestore';
import { requestJson } from '../lib/request-json';
import { db } from '../lib/firebase';
import type { UserRole } from '../types/permisos';

export interface Usuario {
  id: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  fechaCreacion: string;
}

export interface UsuarioInput {
  nombre: string;
  password: string;
  rol: UserRole;
  activo: boolean;
}

// The password hash never leaves this module
const toUsuario = (snapshot: DocumentSnapshot): Usuario => {
  const { nombre, rol, activo, fechaCreacion } = snapshot.data() as Usuario;
  return { id: snapshot.id, nombre, rol, activo, fechaCreacion };
};

export async function fetchUjieres(): Promise<Usuario[]> {
  const snapshot = await getDocs(
    query(collection(db, 'usuarios'), orderBy('nombre', 'asc'))
  );
  return snapshot.docs.map(toUsuario);
}

export async function getUjierById(id: string): Promise<Usuario> {
  const snapshot = await getDoc(doc(db, 'usuarios', id));
  if (!snapshot.exists()) {
    throw new Error('Usuario no encontrado');
  }
  return toUsuario(snapshot);
}

// Writes go through the server, which checks who is asking

export const addUjier = (ujier: Omit<UsuarioInput, 'activo'>) =>
  requestJson<{ id: string }>('/api/usuarios', 'POST', ujier);

export const updateUjier = (id: string, changes: Partial<UsuarioInput>) =>
  requestJson(`/api/usuarios/${encodeURIComponent(id)}`, 'PATCH', changes);

export const deleteUjier = (id: string) =>
  requestJson(`/api/usuarios/${encodeURIComponent(id)}`, 'DELETE');
