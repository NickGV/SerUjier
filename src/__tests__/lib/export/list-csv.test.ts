import type { HistorialRecord } from '@/features/historial/hooks/use-historial-records';
import { buildListCsv } from '@/features/historial/lib/list-export';

it('doubles the quotes inside a text', () => {
  const record = {
    id: 'r',
    fecha: '2026-12-23',
    servicio: 'Culto "especial"',
    ujier: ['Ana "Nena" Ruiz', 'Beto'],
    hermanos: 1,
    hermanas: 0,
    ninos: 0,
    adolescentes: 0,
    amigos: 0,
    total: 1,
    miembrosAsistieron: { hermanos: [{ id: 'h', nombre: 'Eli "Tito" Paz' }] },
  } as unknown as HistorialRecord;

  const [, row] = buildListCsv([record]).split('\n');
  expect(row).toBe(
    '2026-12-23,"Culto ""especial""","Ana ""Nena"" Ruiz; Beto",1,0,0,0,0,0,0,1,"","Eli ""Tito"" Paz","","","","",""'
  );
});
