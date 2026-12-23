import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import type { ListStatsInput } from '@/shared/lib/export/types';

export function computeListStats(
  filteredData: HistorialRecord[]
): ListStatsInput {
  const totalRegistros = filteredData.length;
  const promedioAsistencia =
    filteredData.length > 0
      ? Math.round(
          filteredData.reduce((sum, record) => sum + record.total, 0) /
            filteredData.length
        )
      : 0;
  const mayorAsistencia =
    filteredData.length > 0 ? Math.max(...filteredData.map((r) => r.total)) : 0;
  const nonZeroRecords = filteredData.filter((r) => r.total > 0);
  const menorAsistencia =
    nonZeroRecords.length > 0
      ? Math.min(...nonZeroRecords.map((r) => r.total))
      : 0;

  // Estadísticas adicionales por categoría
  const totalHermanos = filteredData.reduce(
    (sum, record) => sum + record.hermanos,
    0
  );
  const totalHermanas = filteredData.reduce(
    (sum, record) => sum + record.hermanas,
    0
  );
  const totalNinos = filteredData.reduce(
    (sum, record) => sum + record.ninos,
    0
  );
  const totalAdolescentes = filteredData.reduce(
    (sum, record) => sum + record.adolescentes,
    0
  );
  const totalAmigos = filteredData.reduce(
    (sum, record) => sum + record.amigos,
    0
  );
  const totalheRestauracion = filteredData.reduce(
    (sum, record) => sum + (record.heRestauracion || 0),
    0
  );
  const totalHermanosVisitas = filteredData.reduce(
    (sum, record) => sum + (record.hermanosVisitas || 0),
    0
  );
  const granTotal =
    totalHermanos +
    totalHermanas +
    totalNinos +
    totalAdolescentes +
    totalAmigos +
    totalheRestauracion +
    totalHermanosVisitas;

  return {
    totalRegistros,
    promedioAsistencia,
    mayorAsistencia,
    menorAsistencia,
    totalHermanos,
    totalHermanas,
    totalNinos,
    totalAdolescentes,
    totalAmigos,
    totalHeRestauracion: totalheRestauracion,
    totalHermanosVisitas,
    granTotal,
  };
}
