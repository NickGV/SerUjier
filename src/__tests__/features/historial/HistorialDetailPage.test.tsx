import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'sonner';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockGetRecord = jest.fn();
const mockBuildDetailWorkbook = jest.fn(
  async (_input: unknown) => new Uint8Array()
);
const mockBuildConteoWorkbook = jest.fn(
  async (_input: unknown) => new Uint8Array()
);
const mockBuildDetailPdf = jest.fn((_input: unknown) => null);
const mockBuildConteoPdf = jest.fn((_input: unknown) => null);
let mockUser = { rol: 'admin' };

jest.mock('@/shared/firebase/historial', () => ({
  getHistorialRecordById: (id: string) => mockGetRecord(id),
}));
jest.mock('@/shared/firebase/miembros', () => ({
  fetchMiembros: async () => [
    { id: 'm1', nombre: 'Eli', categoria: 'hermano' },
    { id: 'm2', nombre: 'Fabi', categoria: 'hermana' },
    { id: 'm3', nombre: 'Gabo', categoria: 'nino' },
    { id: 'm4', nombre: 'Hugo', categoria: 'adolescente' },
    { id: 'm5', nombre: 'Ivo', categoria: 'heRestauracion' },
  ],
}));
jest.mock('@/shared/firebase/amigos', () => ({
  fetchAmigos: async () => [
    { id: 'a1', nombre: 'Caro' },
    { id: 'a2', nombre: 'Dani' },
  ],
}));
jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user: mockUser }),
}));
jest.mock('@/shared/components/role-guard', () => ({
  RoleGuard: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, back: mockBack }),
  useParams: () => ({ id: 'r1' }),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@/shared/lib/export/excel', () => ({
  buildDetailWorkbook: (input: unknown) => mockBuildDetailWorkbook(input),
  buildConteoWorkbook: (input: unknown) => mockBuildConteoWorkbook(input),
}));
jest.mock('@/shared/lib/export/pdf', () => ({
  buildDetailPdfDocument: (input: unknown) => mockBuildDetailPdf(input),
  buildConteoPdfDocument: (input: unknown) => mockBuildConteoPdf(input),
  renderPdf: async () => new Blob(),
}));
jest.mock('@/shared/lib/export/utils', () => ({
  ...jest.requireActual('@/shared/lib/export/utils'),
  loadLogoBase64: async () => 'logo',
  downloadBlob: jest.fn(),
}));

import DetailPage from '@/app/(dashboard)/historial/[id]/page';
import { downloadBlob } from '@/shared/lib/export/utils';

const record = {
  id: 'r1',
  fecha: '2026-03-15',
  servicio: 'Dominical',
  ujier: ['Ana', 'Beto'],
  hermanos: 1,
  hermanas: 0,
  ninos: 1,
  adolescentes: 0,
  simpatizantes: 1,
  total: 4,
  simpatizantesAsistieron: [{ id: 'a1', nombre: 'Caro' }],
  miembrosAsistieron: {
    hermanos: [{ id: 'm1', nombre: 'Eli' }],
    ninos: [{ id: 'm3', nombre: 'Gabo' }],
  },
  hermanosVisitasAsistieron: [{ id: 'v1', nombre: 'Juan' }],
};

const totalesPorCategoria = [
  { label: 'Hermanos', value: 1 },
  { label: 'Hermanas', value: 0 },
  { label: 'Niños', value: 1 },
  { label: 'Adolescentes', value: 0 },
  { label: 'Amigos', value: 1 },
  { label: 'He. Restauración', value: 0 },
  { label: 'H. Visitas', value: 0 },
];

const row = (
  nombre: string,
  categoria: string,
  tipo: string,
  estado: string
) => ({ nombre, categoria, tipo, estado });
const asistentes = [
  row('Caro', 'Amigos', 'amigo', 'Asistió'),
  row('Eli', 'Hermanos', 'miembro', 'Asistió'),
  row('Gabo', 'Niños', 'miembro', 'Asistió'),
  row('Juan', 'Hermanos Visitas', 'miembro', 'Asistió'),
];
const faltantes = [
  row('Fabi', 'Hermanas', 'miembro', 'Faltó'),
  row('Hugo', 'Adolescentes', 'miembro', 'Faltó'),
  row('Ivo', 'HeRestauracion', 'miembro', 'Faltó'),
  row('Dani', 'Amigos', 'amigo', 'Faltó'),
];

const shown = () =>
  screen
    .queryAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)
    .filter((text) => text !== 'Error');
const open = async () => {
  render(<DetailPage />);
  await screen.findByText('Eli');
};
const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const search = (value: string) =>
  fireEvent.change(screen.getByPlaceholderText('Buscar por nombre...'), {
    target: { value },
  });
const select = async (index: number, name: string) => {
  fireEvent.keyDown(screen.getAllByRole('combobox')[index], { key: 'Enter' });
  fireEvent.keyDown(await screen.findByRole('option', { name }), {
    key: 'Enter',
  });
  await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
};
/** The menu repeats Excel and PDF once per section, in order. */
const chooseExport = async (format: string, section: number) => {
  fireEvent.keyDown(screen.getByRole('button', { name: 'Exportar' }), {
    key: 'Enter',
  });
  const items = await screen.findAllByRole('menuitem', { name: format });
  fireEvent.click(items[section]);
  await waitFor(() => expect(downloadBlob).toHaveBeenCalledTimes(1));
};
const readText = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsText(blob);
  });

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  mockUser = { rol: 'admin' };
  mockGetRecord.mockResolvedValue(record);
});

it('shows the loading state and then the service', async () => {
  render(<DetailPage />);
  expect(screen.getByText('Cargando detalles del servicio...')).toBeVisible();
  await screen.findByText('Eli');
  expect(mockGetRecord).toHaveBeenCalledWith('r1');
  expect(screen.getByText('Ana, Beto')).toBeVisible();
  expect(shown()).toEqual([
    'Caro',
    'Eli',
    'Gabo',
    'Juan',
    'Fabi',
    'Hugo',
    'Ivo',
    'Dani',
  ]);
  expect(screen.getByText('8 encontrados')).toBeVisible();
});

it.each([
  [new Error('sin conexión'), 'sin conexión'],
  ['raro', 'Error cargando datos'],
])('shows the error %p and goes back to the list', async (error, text) => {
  mockGetRecord.mockRejectedValue(error);
  render(<DetailPage />);
  expect(await screen.findByText(text)).toBeVisible();
  click('Volver al Historial');
  expect(mockPush).toHaveBeenCalledWith('/historial');
});

it('denies access to an usher', () => {
  mockUser = { rol: 'ujier' };
  render(<DetailPage />);
  expect(screen.getByText('Acceso Denegado')).toBeVisible();
  click('Volver');
  expect(mockBack).toHaveBeenCalled();
});

it('navigates to the list and to the count editor', async () => {
  await open();
  click('Volver al Historial');
  click('Editar en Conteo');
  expect(mockPush.mock.calls).toEqual([['/historial'], ['/conteo?editId=r1']]);
});

it('filters by name, attendance and category, and clears', async () => {
  await open();
  search('a');
  expect(shown()).toEqual(['Caro', 'Gabo', 'Juan', 'Fabi', 'Dani']);
  await select(0, 'Solo Faltantes');
  expect(shown()).toEqual(['Fabi', 'Dani']);
  await select(1, 'Amigos');
  expect(shown()).toEqual(['Dani']);
  await select(0, 'Solo Asistentes');
  expect(shown()).toEqual(['Caro']);
  search('zzz');
  expect(screen.getByText('No se encontraron resultados')).toBeVisible();

  click('Limpiar Filtros');
  expect(shown()).toHaveLength(8);
});

it.each([
  ['came', [{ id: 'm3', nombre: 'Gabo' }]],
  ['did not come', []],
])('filters a child who %s', async (_when, ninos) => {
  mockGetRecord.mockResolvedValue({
    ...record,
    miembrosAsistieron: { ...record.miembrosAsistieron, ninos },
  });
  await open();
  await select(1, 'Niños');
  expect(shown()).toEqual(['Gabo']);
});

it.each([
  ['completa', 0, 'completo'],
  ['asistentes', 1, 'asistentes'],
  ['faltantes', 2, 'faltantes'],
])('exports the %s detail to Excel and PDF', async (action, section, name) => {
  await open();
  await chooseExport('Excel', section);
  expect(mockBuildDetailWorkbook).toHaveBeenCalledWith({
    asistentes,
    faltantes,
    action,
  });
  expect(downloadBlob).toHaveBeenLastCalledWith(
    expect.any(Blob),
    `informe_2026-03-15_${name}.xlsx`
  );

  jest.mocked(downloadBlob).mockClear();
  await chooseExport('PDF', section);
  expect(mockBuildDetailPdf).toHaveBeenCalledWith({
    logoBase64: 'logo',
    fecha: '2026-03-15',
    servicio: 'Dominical',
    ujieres: 'Ana, Beto',
    totalAsistentes: 4,
    faltantesCount: 4,
    totalesPorCategoria,
    asistentes,
    faltantes,
    action,
  });
  expect(downloadBlob).toHaveBeenLastCalledWith(
    expect.any(Blob),
    `informe_2026-03-15_${name}.pdf`
  );
});

const conteo = {
  fecha: '2026-03-15',
  servicio: 'Dominical',
  ujieres: 'Ana, Beto',
  totalesPorCategoria,
  totalAsistentes: 4,
  totalFaltantes: 4,
  asistentesCount: 4,
  faltantesCount: 4,
};

it('exports the count to CSV', async () => {
  await open();
  await chooseExport('CSV', 0);
  const [blob, filename] = jest.mocked(downloadBlob).mock.calls[0];
  expect(filename).toBe('informe_conteo_2026-03-15.csv');
  expect(await readText(blob)).toBe(
    'Concepto,Valor\nHermanos,1\nHermanas,0\nNiños,1\nAdolescentes,0\nAmigos,1\nHe. Restauración,0\nH. Visitas,0\nAsistentes,4\nFaltantes,4'
  );
});

it.each([
  ['Excel', mockBuildConteoWorkbook, 'xlsx'],
  ['PDF', mockBuildConteoPdf, 'pdf'],
])('exports the count to %s', async (format, build, extension) => {
  await open();
  await chooseExport(format, 3);
  expect(build).toHaveBeenCalledWith(conteo);
  expect(downloadBlob).toHaveBeenCalledWith(
    expect.any(Blob),
    `informe_conteo_2026-03-15.${extension}`
  );
});

describe('with attendees entered only as a number', () => {
  beforeEach(() =>
    mockGetRecord.mockResolvedValue({ ...record, simpatizantes: 6, total: 9 })
  );

  it('counts them in the attendees figure and lists only the names', async () => {
    await open();
    const label = screen.getByText('Asistentes');
    expect(label.parentElement?.nextElementSibling).toHaveTextContent(/^9$/);
    expect(shown()).toHaveLength(8);
  });

  it('counts them in the CSV', async () => {
    await open();
    await chooseExport('CSV', 0);
    const [blob] = jest.mocked(downloadBlob).mock.calls[0];
    expect(await readText(blob)).toContain('\nAsistentes,9\nFaltantes,4');
  });

  it('counts them in the PDF', async () => {
    await open();
    await chooseExport('PDF', 3);
    expect(mockBuildConteoPdf).toHaveBeenCalledWith(
      expect.objectContaining({ asistentesCount: 9, faltantesCount: 4 })
    );
  });
});

it.each([
  [0, mockBuildDetailWorkbook, 'Error al generar el archivo'],
  [3, mockBuildConteoWorkbook, 'Error al generar el archivo de conteo'],
])('reports a failed export of section %i', async (section, build, message) => {
  build.mockRejectedValueOnce(new Error('boom'));
  await open();
  fireEvent.keyDown(screen.getByRole('button', { name: 'Exportar' }), {
    key: 'Enter',
  });
  const items = await screen.findAllByRole('menuitem', { name: 'Excel' });
  fireEvent.click(items[section]);
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
  expect(screen.getByRole('button', { name: 'Exportar' })).toBeEnabled();
});
