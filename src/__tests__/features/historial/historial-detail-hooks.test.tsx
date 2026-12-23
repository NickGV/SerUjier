import { act, renderHook, waitFor } from '@testing-library/react';
import { useDetailExport } from '@/features/historial/hooks/use-detail-export';
import { useHistorialDetail } from '@/features/historial/hooks/use-historial-detail';
import { usePersonaFilters } from '@/features/historial/hooks/use-persona-filters';
import { getHistorialRecordById } from '@/shared/firebase/historial';
import { downloadBlob } from '@/shared/lib/export/utils';

jest.mock('@/shared/firebase/historial', () => ({
  getHistorialRecordById: jest.fn(),
}));
jest.mock('@/shared/firebase/miembros', () => ({ fetchMiembros: jest.fn() }));
jest.mock('@/shared/firebase/amigos', () => ({ fetchAmigos: jest.fn() }));
jest.mock('@/shared/lib/export/utils', () => ({
  ...jest.requireActual('@/shared/lib/export/utils'),
  downloadBlob: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

describe('usePersonaFilters', () => {
  it('goes back to showing everyone', () => {
    const { result } = renderHook(() => usePersonaFilters());
    act(() => {
      result.current.setSearchTerm('a');
      result.current.setFilterType('faltantes');
      result.current.setFilterCategoria('amigos');
    });
    act(() => result.current.clearFilters());
    expect(result.current).toMatchObject({
      searchTerm: '',
      filterType: 'all',
      filterCategoria: 'all',
    });
  });
});

describe('useDetailExport', () => {
  it('exports nothing without a record', async () => {
    const { result } = renderHook(() => useDetailExport(null, [], []));
    await act(async () => {
      await result.current.handleConteoExport('csv');
      await result.current.handleDetailExport('completa', 'excel');
    });
    expect(downloadBlob).not.toHaveBeenCalled();
  });
});

describe('useHistorialDetail', () => {
  it('reads nothing without an id', async () => {
    const { result } = renderHook(() => useHistorialDetail(''));
    await waitFor(() => expect(result.current.loading).toBe(true));
    expect(getHistorialRecordById).not.toHaveBeenCalled();
  });
});
