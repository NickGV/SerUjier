import { requestJson } from '../lib/request-json';
import type { UserRole } from '../types/permisos';
import { collectionOf } from './collection';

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

const usuarios = collectionOf<Usuario>('usuarios', {
  label: 'Usuario',
  // An old password hash never leaves this module
  read: (id, { nombre, rol, activo, fechaCreacion }) => ({
    id,
    nombre,
    rol,
    activo,
    fechaCreacion,
  }),
});

export const fetchUsuarios = () => usuarios.list('nombre', 'asc');

export const getUsuarioById = (id: string) => usuarios.get(id);

// Writes go through the server, which checks who is asking

export const addUsuario = (ujier: Omit<UsuarioInput, 'activo'>) =>
  requestJson<{ id: string }>('/api/usuarios', 'POST', ujier);

export const updateUsuario = (id: string, changes: Partial<UsuarioInput>) =>
  requestJson(`/api/usuarios/${encodeURIComponent(id)}`, 'PATCH', changes);

export const deleteUsuario = (id: string) =>
  requestJson(`/api/usuarios/${encodeURIComponent(id)}`, 'DELETE');
