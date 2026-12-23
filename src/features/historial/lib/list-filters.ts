import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';

export interface ListFilters {
  filtroServicio: string;
  fechaInicio: string;
  fechaFin: string;
  searchTerm: string;
  /** getDay() values (0=Sunday..6=Saturday). Empty means every day. */
  filtroDiasSemana: number[];
}

export function uniqueServicios(historial: HistorialRecord[]) {
  return Array.from(new Set(historial.map((record) => record.servicio))).sort(
    (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })
  );
}

export function filterRecords(
  historial: HistorialRecord[],
  {
    filtroServicio,
    fechaInicio,
    fechaFin,
    searchTerm,
    filtroDiasSemana,
  }: ListFilters
) {
  return historial.filter((record) => {
    // Filtro por servicio (comparación exacta)
    const servicioMatch =
      filtroServicio === 'todos' || record.servicio === filtroServicio;

    // Búsqueda general (busca en servicio y en ujieres)
    const ujierArray = Array.isArray(record.ujier)
      ? record.ujier
      : [record.ujier];
    const searchTermMatch =
      searchTerm === '' ||
      record.servicio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ujierArray.some((ujier: string) =>
        ujier.toLowerCase().includes(searchTerm.toLowerCase())
      );

    // Filtro por rango de fechas
    let fechaMatch = true;
    if (fechaInicio || fechaFin) {
      const recordDate = new Date(record.fecha + 'T12:00:00');
      if (fechaInicio) {
        const startDate = new Date(fechaInicio + 'T00:00:00');
        fechaMatch = fechaMatch && recordDate >= startDate;
      }
      if (fechaFin) {
        const endDate = new Date(fechaFin + 'T23:59:59');
        fechaMatch = fechaMatch && recordDate <= endDate;
      }
    }

    // Filtro por día de la semana (chips)
    const recordDay = new Date(record.fecha + 'T12:00:00').getDay();
    const diaSemanaMatch =
      filtroDiasSemana.length === 0 || filtroDiasSemana.includes(recordDay);

    return servicioMatch && fechaMatch && searchTermMatch && diaSemanaMatch;
  });
}
