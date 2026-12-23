import { act, renderHook } from '@testing-library/react';
import { useDeleteRecord } from '@/features/historial/hooks/use-delete-record';
import { useListExport } from '@/features/historial/hooks/use-list-export';
import { useListFilters } from '@/features/historial/hooks/use-list-filters';
import { computeListStats } from '@/features/historial/lib/list-stats';
import { todayISODate } from '@/shared/lib/dates';
import { downloadBlob } from '@/shared/lib/export/utils';
import { toast } from 'sonner';

const mockBuildPdf = jest.fn((_input: unknown) => null);
const mockRender = jest.fn(async () => new Blob());

jest.mock('@/shared/lib/export/excel', () => ({
  buildListWorkbook: async () => new ArrayBuffer(0),
}));
jest.mock('@/shared/lib/export/pdf', () => ({
  buildListPdfDocument: (input: unknown) => mockBuildPdf(input),
  renderPdf: () => mockRender(),
}));
jest.mock('@/shared/lib/export/utils', () => ({
  ...jest.requireActual('@/shared/lib/export/utils'),
  loadLogoBase64: async () => null,
  downloadBlob: jest.fn(),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

describe('useListFilters', () => {
  it('accumulates weekdays and resets every filter', () => {
    const { result } = renderHook(() => useListFilters());
    act(() => {
      result.current.toggleDiaSemana(2);
      result.current.toggleDiaSemana(4);
      result.current.setFiltroServicio('Dominical');
      result.current.setSearchTerm('ana');
      result.current.setQuickDateFilter(7);
    });
    expect(result.current.filtroDiasSemana).toEqual([2, 4]);
    expect(result.current.fechaFin).toBe(todayISODate());

    act(() => result.current.clearAllFilters());
    expect(result.current).toMatchObject({
      filtroServicio: 'todos',
      fechaInicio: '',
      fechaFin: '',
      searchTerm: '',
      filtroDiasSemana: [],
    });
  });

  it('counts the quick range from the local day in the evening', () => {
    jest.useFakeTimers({ now: new Date('2026-12-23T20:30:00') });
    const { result } = renderHook(() => useListFilters());
    act(() => result.current.setQuickDateFilter(7));
    jest.useRealTimers();
    expect(result.current.fechaInicio).toBe('2026-12-16');
    expect(result.current.fechaFin).toBe('2026-12-23');
  });
});

describe('useDeleteRecord', () => {
  it('ignores an empty id', async () => {
    const remove = jest.fn();
    const { result } = renderHook(() => useDeleteRecord(remove));
    await act(() => result.current.handleDeleteRecord(''));
    expect(remove).not.toHaveBeenCalled();
  });

  it('is busy until the record is gone, then closes the dialog', async () => {
    let finish = () => {};
    const remove = jest.fn(
      () => new Promise<void>((resolve) => (finish = resolve))
    );
    const { result } = renderHook(() => useDeleteRecord(remove));
    act(() => result.current.setShowDeleteConfirm('r1'));
    act(() => void result.current.handleDeleteRecord('r1'));
    expect(result.current.isDeleting).toBe(true);
    await act(async () => finish());
    expect(result.current.isDeleting).toBe(false);
    expect(result.current.showDeleteConfirm).toBeNull();
  });
});

describe('useListExport', () => {
  const options = {
    records: [],
    stats: computeListStats([]),
    filtroServicio: 'Dominical',
    fechaInicio: '2026-01-01',
    fechaFin: '2026-02-01',
    hasMore: true,
    since: '2026-01-15',
  };

  it('labels the PDF with the service and date filters', async () => {
    const { result } = renderHook(() => useListExport(options));
    await act(() => result.current.handleExportPDF());
    expect(mockBuildPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        filtroServicio: 'Dominical',
        filtroFecha: '2026-01-01 a 2026-02-01',
      })
    );
  });

  it('names the files with the local day in the evening', async () => {
    jest.useFakeTimers({
      now: new Date('2026-12-23T20:30:00'),
      advanceTimers: true,
    });
    URL.createObjectURL = jest.fn(() => 'blob:csv');
    let csv = '';
    const anchor = jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        csv = this.download;
      });
    const { result } = renderHook(() => useListExport(options));
    await act(() => result.current.downloadCSV());
    await act(() => result.current.handleExportExcel());
    await act(() => result.current.handleExportPDF());
    anchor.mockRestore();
    jest.useRealTimers();

    expect(csv).toBe('informe_asistencia_2026-12-23.csv');
    expect(
      (downloadBlob as jest.Mock).mock.calls.map(([, name]) => name)
    ).toEqual([
      'informe_historial_2026-12-23.xlsx',
      'informe_historial_2026-12-23.pdf',
    ]);
  });

  it('reports a PDF that cannot be rendered', async () => {
    mockRender.mockRejectedValueOnce(new Error('boom'));
    const { result } = renderHook(() => useListExport(options));
    await act(() => result.current.handleExportPDF());
    expect(toast.error).toHaveBeenCalledWith('Error al generar el archivo PDF');
    expect(result.current.isExportingPDF).toBe(false);
    expect(downloadBlob).not.toHaveBeenCalled();
  });
});
