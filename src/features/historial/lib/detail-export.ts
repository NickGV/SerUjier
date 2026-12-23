import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import type {
  AsistenteInfo,
  Faltante,
} from '@/features/historial/lib/detail-attendance';
import type { DetailExportRow } from '@/shared/lib/export/types';

export function totalesPorCategoria(record: HistorialRecord) {
  return [
    { label: 'Hermanos', value: record.hermanos },
    { label: 'Hermanas', value: record.hermanas },
    { label: 'Niños', value: record.ninos },
    { label: 'Adolescentes', value: record.adolescentes },
    { label: 'Amigos', value: record.amigos },
    { label: 'He. Restauración', value: record.heRestauracion || 0 },
    { label: 'H. Visitas', value: record.hermanosVisitas || 0 },
  ];
}

export const joinUjieres = (ujier: string | string[]) =>
  Array.isArray(ujier) ? ujier.join(', ') : ujier;

export const toAsistentesRows = (
  asistentes: AsistenteInfo[]
): DetailExportRow[] =>
  asistentes.map((a) => ({
    nombre: a.nombre,
    categoria: a.categoria,
    tipo: a.tipo,
    estado: 'Asistió',
  }));

export const toFaltantesRows = (faltantes: Faltante[]): DetailExportRow[] =>
  faltantes.map((f) => ({
    nombre: f.nombre,
    categoria: f.categoria_display,
    tipo: f.tipo,
    estado: 'Faltó',
  }));
