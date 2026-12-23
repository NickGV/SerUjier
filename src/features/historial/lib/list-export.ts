import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import type { ListStatsInput } from '@/shared/lib/export/types';

export function buildListCsv(filteredData: HistorialRecord[]): string {
  const headers = [
    'Fecha',
    'Servicio',
    'Ujier(es)',
    'Hermanos',
    'Hermanas',
    'Niños',
    'Adolescentes',
    'Amigos',
    'Hermanos en Restauración',
    'Hermanos Visitas',
    'Total',
    'Amigos Asistieron',
    'Hermanos Asistieron',
    'Hermanas Asistieron',
    'Niños Asistieron',
    'Adolescentes Asistieron',
    'He Restauración Asistieron',
    'Hermanos Visitas Asistieron',
  ];

  return [
    headers.join(','),
    ...filteredData.map((record) =>
      [
        record.fecha,
        `"${record.servicio}"`,
        `"${
          Array.isArray(record.ujier) ? record.ujier.join('; ') : record.ujier
        }"`,
        record.hermanos,
        record.hermanas,
        record.ninos,
        record.adolescentes,
        record.amigos,
        record.heRestauracion || 0,
        record.hermanosVisitas || 0,
        record.total,
        `"${record.amigosAsistieron?.map((a) => a.nombre).join('; ') || ''}"`,
        `"${
          record.miembrosAsistieron?.hermanos
            ?.map((m) => m.nombre)
            .join('; ') || ''
        }"`,
        `"${
          record.miembrosAsistieron?.hermanas
            ?.map((m) => m.nombre)
            .join('; ') || ''
        }"`,
        `"${
          record.miembrosAsistieron?.ninos?.map((m) => m.nombre).join('; ') ||
          ''
        }"`,
        `"${
          record.miembrosAsistieron?.adolescentes
            ?.map((m) => m.nombre)
            .join('; ') || ''
        }"`,
        `"${
          record.miembrosAsistieron?.heRestauracion
            ?.map((m) => m.nombre)
            .join('; ') || ''
        }"`,
        `"${
          record.hermanosVisitasAsistieron?.map((h) => h.nombre).join('; ') ||
          ''
        }"`,
      ].join(',')
    ),
  ].join('\n');
}

export function buildListWorkbookInput(
  filteredData: HistorialRecord[],
  stats: ListStatsInput
) {
  const {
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
  } = stats;

  const registros = filteredData.map((record) => ({
    fecha: record.fecha,
    diaSemana: new Date(record.fecha + 'T12:00:00').toLocaleDateString(
      'es-ES',
      { weekday: 'long' }
    ),
    servicio: record.servicio,
    ujieres: Array.isArray(record.ujier)
      ? record.ujier.join(', ')
      : record.ujier,
    hermanos: record.hermanos,
    hermanas: record.hermanas,
    ninos: record.ninos,
    adolescentes: record.adolescentes,
    amigos: record.amigos,
    heRestauracion: record.heRestauracion || 0,
    hermanosVisitas: record.hermanosVisitas || 0,
    totalAsistentes: record.total,
    amigosAsistieron:
      record.amigosAsistieron?.map((a) => a.nombre).join(', ') || '',
    hermanosAsistieron:
      record.miembrosAsistieron?.hermanos?.map((m) => m.nombre).join(', ') ||
      '',
    hermanasAsistieron:
      record.miembrosAsistieron?.hermanas?.map((m) => m.nombre).join(', ') ||
      '',
    ninosAsistieron:
      record.miembrosAsistieron?.ninos?.map((m) => m.nombre).join(', ') || '',
    adolescentesAsistieron:
      record.miembrosAsistieron?.adolescentes
        ?.map((m) => m.nombre)
        .join(', ') || '',
    heRestauracionAsistieron:
      record.miembrosAsistieron?.heRestauracion
        ?.map((m) => m.nombre)
        .join(', ') || '',
    hermanosVisitasAsistieron:
      record.hermanosVisitasAsistieron?.map((h) => h.nombre).join(', ') || '',
  }));

  const estadisticas = [
    { concepto: 'Total de Registros', valor: totalRegistros },
    { concepto: 'Promedio de Asistencia', valor: promedioAsistencia },
    { concepto: 'Mayor Asistencia', valor: mayorAsistencia },
    { concepto: 'Menor Asistencia', valor: menorAsistencia },
    { concepto: '', valor: '' },
    { concepto: 'TOTALES POR CATEGORÍA', valor: '' },
    { concepto: 'Total Hermanos', valor: totalHermanos },
    { concepto: 'Total Hermanas', valor: totalHermanas },
    { concepto: 'Total Niños', valor: totalNinos },
    { concepto: 'Total Adolescentes', valor: totalAdolescentes },
    { concepto: 'Total Amigos', valor: totalAmigos },
    { concepto: 'Total He. Restauración', valor: totalheRestauracion },
    { concepto: 'Total H. Visitas', valor: totalHermanosVisitas },
    { concepto: 'Gran Total', valor: granTotal },
  ];

  const categorias = [
    { categoria: 'Hermanos', cantidad: totalHermanos, porcentaje: '0%' },
    { categoria: 'Hermanas', cantidad: totalHermanas, porcentaje: '0%' },
    { categoria: 'Niños', cantidad: totalNinos, porcentaje: '0%' },
    {
      categoria: 'Adolescentes',
      cantidad: totalAdolescentes,
      porcentaje: '0%',
    },
    {
      categoria: 'Amigos',
      cantidad: totalAmigos,
      porcentaje: '0%',
    },
    {
      categoria: 'He. Restauración',
      cantidad: totalheRestauracion,
      porcentaje: '0%',
    },
    {
      categoria: 'H. Visitas',
      cantidad: totalHermanosVisitas,
      porcentaje: '0%',
    },
  ];

  return { registros, estadisticas, categorias };
}
