/** @jest-environment node */
import { Workbook } from 'exceljs';
import { buildListWorkbookInput } from '@/features/historial/lib/list-export';
import { computeListStats } from '@/features/historial/lib/list-stats';
import {
  buildConteoWorkbook,
  buildListWorkbook,
} from '@/shared/lib/export/excel';

/** The text of each row of a sheet, as someone opening the file reads it. */
const rowsOf = async (file: ArrayBuffer, name: string) => {
  const workbook = new Workbook();
  await workbook.xlsx.load(file);
  const rows: unknown[][] = [];
  workbook.getWorksheet(name)?.eachRow((row) => {
    rows.push([row.getCell(1).value, row.getCell(2).value]);
  });
  return rows;
};

it('writes the summary and the totals of a count', async () => {
  const file = await buildConteoWorkbook({
    fecha: '2026-12-23',
    servicio: 'Dominical',
    ujieres: 'Ana, Beto',
    totalAsistentes: 12,
    totalFaltantes: 3,
    asistentesCount: 12,
    faltantesCount: 3,
    totalesPorCategoria: [
      { label: 'Hermanos', value: 7 },
      { label: 'Niños', value: 5 },
    ],
  });
  const rows = await rowsOf(file, 'Conteo');
  expect(rows[0][0]).toBe('Conteo — 2026-12-23');
  expect(rows).toEqual(
    expect.arrayContaining([
      ['Servicio', 'Dominical'],
      ['Ujier(es)', 'Ana, Beto'],
      ['Total Asistentes', 12],
      ['Faltantes', 3],
      ['Hermanos', 7],
      ['Niños', 5],
    ])
  );
});

it('heads both columns of the statistics and names the section once', async () => {
  const stats = computeListStats([]);
  const file = await buildListWorkbook(
    buildListWorkbookInput([], stats),
    stats
  );
  const rows = await rowsOf(file, 'Estadísticas');
  expect(rows.slice(0, 2)).toEqual([
    ['Concepto', 'Valor'],
    ['Total de Registros', 0],
  ]);
  expect(
    rows.filter(([concepto]) => concepto === 'TOTALES POR CATEGORÍA')
  ).toHaveLength(1);
});
