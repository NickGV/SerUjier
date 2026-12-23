import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { toast } from 'sonner';
import { todayISODate } from '@/shared/lib/dates';

interface StoredRecord {
  id: string;
  fecha: string;
  servicio: string;
}

let mockStored: StoredRecord[] = [];
const mockReads: string[] = [];
const mockBuildPdf = jest.fn((_input: unknown) => null);
let mockFailing = false;
let mockPermissions = { canView: true, canDelete: true };
const mockPush = jest.fn();
const mockBuildWorkbook = jest.fn(
  async (..._args: unknown[]) => new Uint8Array()
);

const mockFind = (from: string, before = '9999-12-31') =>
  mockStored
    .filter(({ fecha }) => fecha >= from && fecha < before)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

jest.mock('@/shared/firebase/historial', () => ({
  fetchHistorial: async () => {
    mockReads.push('all');
    return mockFind('');
  },
  fetchHistorialBetween: async (from: string, before?: string) => {
    if (mockFailing) {
      throw new Error('sin conexión');
    }
    const found = mockFind(from, before);
    mockReads.push(...found.map(({ id }) => id));
    return found;
  },
  fetchPreviousFecha: async (before: string) =>
    mockFind('', before)[0]?.fecha ?? null,
  deleteHistorialRecord: async (id: string) => {
    if (mockFailing) {
      throw new Error('sin conexión');
    }
    mockStored = mockStored.filter((record) => record.id !== id);
  },
}));
jest.mock('@/shared/components/role-guard', () => ({
  RoleGuard: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/shared/hooks/use-permisos', () => ({
  useModulePermissions: () => mockPermissions,
}));
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@react-pdf/renderer', () => ({
  pdf: () => ({ toBlob: async () => new Blob() }),
}));
jest.mock('@/shared/lib/export/excel', () => ({
  buildListWorkbook: (...args: unknown[]) => mockBuildWorkbook(...args),
}));
jest.mock('@/shared/lib/export/pdf', () => ({
  buildListPdfDocument: (input: unknown) => mockBuildPdf(input),
  renderPdf: async () => new Blob(),
}));
jest.mock('@/shared/lib/export/utils', () => ({
  ...jest.requireActual('@/shared/lib/export/utils'),
  loadLogoBase64: async () => null,
  downloadBlob: jest.fn(),
}));

import HistorialPage from '@/app/(dashboard)/historial/page';
import { downloadBlob } from '@/shared/lib/export/utils';

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
};

const store = (...days: number[]) => {
  mockStored = days.map((day) => ({
    id: `d${day}`,
    fecha: daysAgo(day),
    servicio: `Culto ${day}`,
    ujier: ['Ana'],
    hermanos: day,
    hermanas: 0,
    ninos: 0,
    adolescentes: 0,
    amigos: 0,
    total: day,
  }));
};

const shown = () =>
  screen.queryAllByText(/^Culto \d+$/).map((badge) => badge.textContent);
const more = () => screen.queryByRole('button', { name: 'Cargar más' });
const open = async (first: string) => {
  render(<HistorialPage />);
  await screen.findByText(first);
};
const setDate = (index: number, value: string) =>
  fireEvent.change(
    document.querySelectorAll('input[type="date"]')[index] as Element,
    { target: { value } }
  );

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockReads.length = 0;
  mockFailing = false;
  mockPermissions = { canView: true, canDelete: true };
});

it('opens with the last 90 days and reads nothing else', async () => {
  store(1, 90, 91, 400);
  await open('Culto 1');
  expect(shown()).toEqual(['Culto 1', 'Culto 90']);
  expect(mockReads).toEqual(['d1', 'd90']);
  expect(screen.getByText(/2 registros encontrados desde/)).toBeVisible();
});

it('loads older records on request until there are no more', async () => {
  // From 100 the next window reaches 190, and from 400 it skips the gap
  store(1, 100, 190, 400);
  await open('Culto 1');

  fireEvent.click(more() as Element);
  await screen.findByText('Culto 190');
  expect(shown()).toEqual(['Culto 1', 'Culto 100', 'Culto 190']);

  fireEvent.click(more() as Element);
  await screen.findByText('Culto 400');
  expect(mockReads).toEqual(['d1', 'd100', 'd190', 'd400']);
  expect(more()).toBeNull();
  expect(screen.getByText('4 registros encontrados')).toBeVisible();
});

it('offers the older records when the last 90 days have none', async () => {
  store(200);
  render(<HistorialPage />);
  fireEvent.click(await screen.findByRole('button', { name: 'Cargar más' }));
  expect(await screen.findByText('Culto 200')).toBeVisible();
});

it('reaches the start date of the filter by itself', async () => {
  store(1, 120, 250, 400);
  await open('Culto 1');
  setDate(0, daysAgo(300));
  await screen.findByText('Culto 250');
  expect(shown()).toEqual(['Culto 1', 'Culto 120', 'Culto 250']);
  expect(mockReads).toEqual(['d1', 'd120', 'd250']);
});

it('ignores a start date that is still being typed', async () => {
  store(1, 400);
  await open('Culto 1');
  setDate(0, '0202-01-01');
  await waitFor(() => expect(shown()).toEqual(['Culto 1']));
  expect(mockReads).toEqual(['d1']);
});

it('shows what came before an end date older than what is loaded', async () => {
  store(1, 220, 400);
  await open('Culto 1');
  setDate(1, daysAgo(200));
  await screen.findByText('Culto 220');
  expect(shown()).toEqual(['Culto 220']);
  expect(more()).toBeVisible();
});

it('refreshes everything that was loaded', async () => {
  store(1, 100);
  await open('Culto 1');
  fireEvent.click(more() as Element);
  await screen.findByText('Culto 100');
  store(0, 1, 100);
  fireEvent.click(screen.getByRole('button', { name: 'Actualizar' }));
  await screen.findByText('Culto 0');
  expect(shown()).toEqual(['Culto 0', 'Culto 1', 'Culto 100']);
});

it('removes a deleted record without reading the rest again', async () => {
  store(1, 2);
  await open('Culto 1');
  const card = screen.getByText('Culto 1').closest('[class*="shadow-md"]');
  const buttons = within(card as HTMLElement).getAllByRole('button');
  fireEvent.click(buttons[buttons.length - 1]);
  fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
  await waitFor(() => expect(shown()).toEqual(['Culto 2']));
  expect(mockStored.map(({ id }) => id)).toEqual(['d2']);
  expect(mockReads).toEqual(['d1', 'd2']);
});

it('keeps what is on screen when the older records fail to load', async () => {
  store(1, 100);
  await open('Culto 1');
  mockFailing = true;
  fireEvent.click(more() as Element);
  await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
  expect(shown()).toEqual(['Culto 1']);

  mockFailing = false;
  fireEvent.click(more() as Element);
  expect(await screen.findByText('Culto 100')).toBeVisible();
});

it.each([
  ['since when it goes', [1, 400], `Desde ${daysAgo(90)}`],
  ['that it has every record', [1, 2], 'Todos los registros'],
])('writes %s in the PDF', async (_case, days, filtroFecha) => {
  store(...days);
  await open('Culto 1');
  fireEvent.keyDown(screen.getByRole('button', { name: 'Exportar' }), {
    key: 'Enter',
  });
  fireEvent.click(await screen.findByRole('menuitem', { name: 'PDF' }));
  await waitFor(() => expect(mockBuildPdf).toHaveBeenCalledTimes(1));
  expect(mockBuildPdf).toHaveBeenCalledWith(
    expect.objectContaining({ filtroFecha })
  );
});

const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const chooseExport = async (format: string) => {
  fireEvent.keyDown(screen.getByRole('button', { name: 'Exportar' }), {
    key: 'Enter',
  });
  fireEvent.click(await screen.findByRole('menuitem', { name: format }));
};
const search = (value: string) =>
  fireEvent.change(
    screen.getByPlaceholderText('Buscar por servicio o ujier...'),
    { target: { value } }
  );
const weekday = (days: number) =>
  new Date(`${daysAgo(days)}T12:00:00`).getDay();
const readText = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsText(blob);
  });

const full = () => ({
  id: 'full',
  fecha: daysAgo(3),
  servicio: 'Culto 3',
  ujier: ['Ana', 'Beto'],
  hermanos: 1,
  hermanas: 2,
  ninos: 3,
  adolescentes: 4,
  amigos: 5,
  heRestauracion: 6,
  hermanosVisitas: 7,
  total: 28,
  amigosAsistieron: [
    { id: 'a1', nombre: 'Caro' },
    { id: 'a2', nombre: 'Dani' },
  ],
  miembrosAsistieron: {
    hermanos: [{ id: 'm1', nombre: 'Eli' }],
    hermanas: [{ id: 'm2', nombre: 'Fabi' }],
    ninos: [{ id: 'm3', nombre: 'Gabo' }],
    adolescentes: [{ id: 'm4', nombre: 'Hugo' }],
    heRestauracion: [{ id: 'm5', nombre: 'Ivo' }],
  },
  hermanosVisitasAsistieron: [{ id: 'v1', nombre: 'Juan' }],
});

it('searches by service or usher and clears every filter', async () => {
  store(1, 2);
  mockStored = [...mockStored, full()];
  await open('Culto 1');
  search('beto');
  expect(shown()).toEqual(['Culto 3']);
  search('culto 2');
  expect(shown()).toEqual(['Culto 2']);
  search('nada');
  expect(screen.getByText('No se encontraron registros')).toBeVisible();
  expect(screen.getByText('Sin resultados')).toBeVisible();
  expect(screen.queryByText('Descargar Informes')).toBeNull();

  click('Limpiar Filtros');
  expect(shown()).toEqual(['Culto 1', 'Culto 2', 'Culto 3']);
  expect(screen.queryByRole('button', { name: 'Limpiar Filtros' })).toBeNull();
});

it('filters by service and summarizes what is left', async () => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  store(1, 2);
  await open('Culto 1');
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
  fireEvent.keyDown(await screen.findByRole('option', { name: 'Culto 2' }), {
    key: 'Enter',
  });
  await waitFor(() =>
    expect(screen.getByText(/1 registros encontrados/)).toBeVisible()
  );
  for (const label of ['Promedio', 'Máximo', 'Mínimo']) {
    expect(screen.getByText(label).previousSibling).toHaveTextContent('2');
  }
  expect(screen.getByText('Registros').previousSibling).toHaveTextContent('1');
});

it('filters by weekday', async () => {
  store(1, 2, 3);
  await open('Culto 1');
  const labels: Record<number, string> = {
    0: 'Domingo',
    2: 'Martes',
    4: 'Jueves',
    6: 'Sábado',
  };
  const day = [1, 2, 3].find((days) => weekday(days) in labels) as number;
  click(labels[weekday(day)]);
  expect(shown()).toEqual([`Culto ${day}`]);
  click(labels[weekday(day)]);
  expect(shown()).toHaveLength(3);
});

it('sets and clears the date range with the quick buttons', async () => {
  store(1, 20, 60);
  await open('Culto 1');
  click('7 días');
  expect(shown()).toEqual(['Culto 1']);
  click('30 días');
  expect(shown()).toEqual(['Culto 1', 'Culto 20']);
  click('90 días');
  expect(shown()).toHaveLength(3);
  click('Limpiar');
  expect(
    document.querySelector<HTMLInputElement>('input[type="date"]')?.value
  ).toBe('');
});

it('writes every column in the CSV', async () => {
  store(1);
  mockStored = [...mockStored, full()];
  let written: Blob | undefined;
  URL.createObjectURL = jest.fn((blob: Blob) => {
    written = blob;
    return 'blob:csv';
  });
  let filename = '';
  const anchor = jest
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function (this: HTMLAnchorElement) {
      filename = this.download;
    });
  await open('Culto 1');
  await chooseExport('CSV');
  anchor.mockRestore();

  expect(filename).toBe(`informe_asistencia_${todayISODate()}.csv`);
  expect(written?.type).toBe('text/csv;charset=utf-8;');
  expect(await readText(written as Blob)).toBe(
    [
      'Fecha,Servicio,Ujier(es),Hermanos,Hermanas,Niños,Adolescentes,Amigos,Hermanos en Restauración,Hermanos Visitas,Total,Amigos Asistieron,Hermanos Asistieron,Hermanas Asistieron,Niños Asistieron,Adolescentes Asistieron,He Restauración Asistieron,Hermanos Visitas Asistieron',
      `${daysAgo(1)},"Culto 1","Ana",1,0,0,0,0,0,0,1,"","","","","","",""`,
      `${daysAgo(3)},"Culto 3","Ana; Beto",1,2,3,4,5,6,7,28,"Caro; Dani","Eli","Fabi","Gabo","Hugo","Ivo","Juan"`,
    ].join('\n')
  );
});

it('writes the rows, statistics and categories in the Excel', async () => {
  mockStored = [full()];
  await open('Culto 3');
  await chooseExport('Excel');
  await waitFor(() => expect(downloadBlob).toHaveBeenCalledTimes(1));

  const totals = {
    totalRegistros: 1,
    promedioAsistencia: 28,
    mayorAsistencia: 28,
    menorAsistencia: 28,
    totalHermanos: 1,
    totalHermanas: 2,
    totalNinos: 3,
    totalAdolescentes: 4,
    totalAmigos: 5,
    totalHeRestauracion: 6,
    totalHermanosVisitas: 7,
    granTotal: 28,
  };
  const row = (concepto: string, valor: number | string) => ({
    concepto,
    valor,
  });
  const category = (categoria: string, cantidad: number) => ({
    categoria,
    cantidad,
    porcentaje: '0%',
  });
  expect(mockBuildWorkbook).toHaveBeenCalledWith(
    {
      registros: [
        {
          fecha: daysAgo(3),
          diaSemana: new Date(`${daysAgo(3)}T12:00:00`).toLocaleDateString(
            'es-ES',
            { weekday: 'long' }
          ),
          servicio: 'Culto 3',
          ujieres: 'Ana, Beto',
          hermanos: 1,
          hermanas: 2,
          ninos: 3,
          adolescentes: 4,
          amigos: 5,
          heRestauracion: 6,
          hermanosVisitas: 7,
          totalAsistentes: 28,
          amigosAsistieron: 'Caro, Dani',
          hermanosAsistieron: 'Eli',
          hermanasAsistieron: 'Fabi',
          ninosAsistieron: 'Gabo',
          adolescentesAsistieron: 'Hugo',
          heRestauracionAsistieron: 'Ivo',
          hermanosVisitasAsistieron: 'Juan',
        },
      ],
      estadisticas: [
        row('Total de Registros', 1),
        row('Promedio de Asistencia', 28),
        row('Mayor Asistencia', 28),
        row('Menor Asistencia', 28),
        row('', ''),
        row('TOTALES POR CATEGORÍA', ''),
        row('Total Hermanos', 1),
        row('Total Hermanas', 2),
        row('Total Niños', 3),
        row('Total Adolescentes', 4),
        row('Total Amigos', 5),
        row('Total He. Restauración', 6),
        row('Total H. Visitas', 7),
        row('Gran Total', 28),
      ],
      categorias: [
        category('Hermanos', 1),
        category('Hermanas', 2),
        category('Niños', 3),
        category('Adolescentes', 4),
        category('Amigos', 5),
        category('He. Restauración', 6),
        category('H. Visitas', 7),
      ],
    },
    totals
  );
  expect(downloadBlob).toHaveBeenCalledWith(
    expect.any(Blob),
    `informe_historial_${todayISODate()}.xlsx`
  );
});

it('reports an export that fails', async () => {
  store(1);
  mockBuildWorkbook.mockRejectedValueOnce(new Error('boom'));
  await open('Culto 1');
  await chooseExport('Excel');
  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(
      'Error al generar el archivo Excel'
    )
  );
});

it('keeps the record and the dialog when the deletion fails', async () => {
  store(1);
  await open('Culto 1');
  const buttons = () =>
    within(
      screen.getByText('Culto 1').closest('[class*="shadow-md"]') as HTMLElement
    ).getAllByRole('button');
  fireEvent.click(buttons()[1]);
  click('Cancelar');
  expect(screen.queryByText('Confirmar Eliminación')).toBeNull();

  fireEvent.click(buttons()[1]);
  mockFailing = true;
  click('Eliminar');
  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(
      'Error al eliminar el registro. Intente nuevamente.'
    )
  );
  expect(shown()).toEqual(['Culto 1']);
  expect(screen.getByText('Confirmar Eliminación')).toBeVisible();
});

it('opens the detail and hides deletion without permission', async () => {
  mockPermissions = { canView: true, canDelete: false };
  store(1);
  await open('Culto 1');
  const card = screen.getByText('Culto 1').closest('[class*="shadow-md"]');
  expect(within(card as HTMLElement).getAllByRole('button')).toHaveLength(1);
  click('Ver Detalles');
  expect(mockPush).toHaveBeenCalledWith('/historial/d1');
});

it('denies access without permission to view', () => {
  mockPermissions = { canView: false, canDelete: false };
  render(<HistorialPage />);
  expect(screen.getByText('Acceso Denegado')).toBeVisible();
});

it('shows the loading state and then the error of the first load', async () => {
  mockFailing = true;
  render(<HistorialPage />);
  expect(screen.getByText('Cargando historial...')).toBeVisible();
  expect(await screen.findByText('sin conexión')).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'Intentar de nuevo' })
  ).toBeVisible();
});
