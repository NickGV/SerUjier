import { act, renderHook } from '@testing-library/react';
import { useAsistentesDelDia } from '@/features/asistencia/hooks/use-asistentes-del-dia';
import { useConteoData } from '@/features/asistencia/hooks/use-conteo-data';
import { useConteoDialogs } from '@/features/asistencia/hooks/use-conteo-dialogs';
import { type ConteoState } from '@/features/asistencia/types';
import { fetchMiembros } from '@/shared/firebase';

jest.mock('@/shared/firebase', () => ({
  addAmigo: jest.fn(),
  addHeRestauracion: jest.fn(),
  fetchAmigos: jest.fn(async () => []),
  fetchHeRestauracion: jest.fn(async () => []),
  fetchMiembros: jest.fn(async () => []),
  fetchUsuarios: jest.fn(async () => [
    { nombre: 'Zoe', activo: true },
    { nombre: 'Baja', activo: false },
    { nombre: 'Ana', activo: true },
  ]),
}));

describe('useConteoData', () => {
  it('keeps the lists it had when a refresh fails', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(() => useConteoData());
    await act(async () => {});
    expect(result.current.ujieres).toEqual(['Ana', 'Zoe']);

    (fetchMiembros as jest.Mock).mockRejectedValueOnce(new Error('offline'));
    await act(() => result.current.refresh());

    expect(result.current.ujieres).toEqual(['Ana', 'Zoe']);
    expect(result.current.loading).toBe(false);
    expect(result.current.isRefreshing).toBe(false);
    log.mockRestore();
  });
});

describe('useConteoDialogs', () => {
  it('opens the members dialog for a member category only', () => {
    const { result } = renderHook(() => useConteoDialogs());

    act(() => result.current.handleOpenDialog('amigos'));
    expect(result.current.showAmigosDialog).toBe(true);
    expect(result.current.showMiembrosDialog).toBe(false);

    act(() => result.current.handleOpenDialog('ninos'));
    expect(result.current.showMiembrosDialog).toBe(true);
    expect(result.current.categoriaSeleccionada).toBe('ninos');
  });
});

describe('useAsistentesDelDia', () => {
  it('ignores a removal of a kind it does not know', () => {
    const updateConteo = jest.fn();
    const { result } = renderHook(() =>
      useAsistentesDelDia({
        conteoState: { hermanosDelDia: [] } as unknown as ConteoState,
        updateConteo,
        setAmigos: jest.fn(),
        setHeRestauracion: jest.fn(),
      })
    );

    result.current.removeAsistente('x', 'hermanos', 'amigo');

    expect(updateConteo).not.toHaveBeenCalled();
  });
});
