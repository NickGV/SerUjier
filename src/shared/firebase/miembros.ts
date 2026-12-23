import { type Miembro, type MiembroInput } from '../types';
import { collectionOf } from './collection';

// Single read boundary for miembros documents. Missing, null, or
// non-boolean `esMiembro` values default to `false` — the only place
// that default is applied (no scattered `?? false` in UI code).
export function normalizeMiembro(
  id: string,
  data: Record<string, unknown>
): Miembro {
  return { ...data, id, esMiembro: data.esMiembro === true } as Miembro;
}

const miembros = collectionOf<Miembro>('miembros', {
  label: 'Miembro',
  read: normalizeMiembro,
});

export const fetchMiembros = () => miembros.list('nombre', 'asc');

export const getMiembroById = (id: string) => miembros.get(id);

export const addMiembro = (miembro: MiembroInput) => miembros.add(miembro);

export const updateMiembro = (id: string, changes: Partial<MiembroInput>) =>
  miembros.update(id, changes);

export const deleteMiembro = (id: string) => miembros.remove(id);
