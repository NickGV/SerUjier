import { type MiembroSimplificado, type MiembrosAsistieron } from '../types';
import { collectionOf } from './collection';

export interface HistorialRecord {
  id: string;
  fecha: string;
  servicio: string;
  ujier: string | string[];
  hermanos: number;
  hermanas: number;
  ninos: number;
  adolescentes: number;
  amigos: number;
  heRestauracion?: number;
  hermanosVisitas?: number;
  total: number;
  amigosAsistieron?: MiembroSimplificado[];
  miembrosAsistieron?: MiembrosAsistieron;
  hermanosVisitasAsistieron?: Array<{
    id: string;
    nombre: string;
    iglesia?: string;
  }>;
}

const historial = collectionOf<HistorialRecord>('historial', {
  label: 'Registro de historial',
});

export const fetchHistorial = () => historial.list('fecha', 'desc');

export const getHistorialRecordById = (id: string) => historial.get(id);

export const saveConteo = (conteo: Omit<HistorialRecord, 'id'>) =>
  historial.add(conteo);

export const updateHistorialRecord = (
  id: string,
  changes: Partial<HistorialRecord>
) => historial.update(id, changes);

export const deleteHistorialRecord = (id: string) => historial.remove(id);
