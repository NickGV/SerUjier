import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { toast } from 'sonner';

interface StoredRecord {
  id: string;
  fecha: string;
  servicio: string;
}

let mockStored: StoredRecord[] = [];
const mockReads: string[] = [];
const mockBuildPdf = jest.fn((_input: unknown) => null);
let mockFailing = false;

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
  useModulePermissions: () => ({ canView: true, canDelete: true }),
}));
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@react-pdf/renderer', () => ({
  pdf: () => ({ toBlob: async () => new Blob() }),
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
