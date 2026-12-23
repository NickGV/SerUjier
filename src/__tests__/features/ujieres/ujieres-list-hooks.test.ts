import { act, renderHook } from '@testing-library/react';
import { toast } from 'sonner';
import { useCreateUsuario } from '@/features/ujieres/hooks/use-create-usuario';
import { useDeleteUsuario } from '@/features/ujieres/hooks/use-delete-usuario';
import { useEditUsuario } from '@/features/ujieres/hooks/use-edit-usuario';
import { useUsuarioFilters } from '@/features/ujieres/hooks/use-usuario-filters';
import { useUsuarioStatus } from '@/features/ujieres/hooks/use-usuario-status';
import type { Ujier } from '@/features/ujieres/lib/types';
import * as data from '@/shared/firebase/usuarios';

jest.mock('@/shared/firebase/usuarios', () => ({
  fetchUsuarios: jest.fn(),
  addUsuario: jest.fn(),
  updateUsuario: jest.fn(),
  deleteUsuario: jest.fn(),
}));

const zoe: Ujier = {
  id: 'z',
  nombre: 'Zoe',
  rol: 'ujier',
  activo: true,
  fechaCreacion: '2025-03-10T12:00:00.000Z',
};
const boss: Ujier = { ...zoe, id: 'd', nombre: 'Dana', rol: 'directiva' };

beforeEach(() => jest.clearAllMocks());

// The buttons are hidden without permission; the hooks refuse on their own too
describe('without permission', () => {
  it('does not create', async () => {
    const { result } = renderHook(() => useCreateUsuario(false, jest.fn()));
    act(() =>
      result.current.setNewUsuario({
        nombre: 'Nia',
        password: 'x',
        rol: 'ujier',
      })
    );
    await act(() => result.current.handleAddUsuario());
    expect(data.addUsuario).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      'No tienes permiso para crear usuarios'
    );
  });

  it('does not delete', async () => {
    const { result } = renderHook(() => useDeleteUsuario(false, jest.fn()));
    await act(() => result.current.handleDeleteUsuario('z'));
    expect(data.deleteUsuario).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      'No tienes permiso para eliminar usuarios'
    );
  });

  it('does not change the state', async () => {
    const { result } = renderHook(() =>
      useUsuarioStatus(false, [zoe], jest.fn())
    );
    await act(() => result.current.toggleUsuarioStatus(zoe));
    expect(data.updateUsuario).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      'No tienes permiso para activar/desactivar usuarios'
    );
  });

  it('does not open the editor nor save a permission lost while open', async () => {
    const { result, rerender } = renderHook(
      ({ canEdit }) =>
        useEditUsuario({
          canEdit,
          currentUserId: 'me',
          logout: jest.fn(),
          setUjieres: jest.fn(),
        }),
      { initialProps: { canEdit: false } }
    );
    act(() => result.current.handleEditUsuario(zoe));
    expect(result.current.editingUsuario).toBeNull();

    rerender({ canEdit: true });
    act(() => result.current.handleEditUsuario(zoe));
    expect(result.current.editingUsuario).toEqual({ ...zoe, password: '' });

    rerender({ canEdit: false });
    await act(() => result.current.handleSaveUsuario());
    expect(data.updateUsuario).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledTimes(2);
  });
});

it('never changes the state of a directiva', async () => {
  const { result } = renderHook(() =>
    useUsuarioStatus(true, [boss], jest.fn())
  );
  await act(() => result.current.toggleUsuarioStatus(boss));
  expect(data.updateUsuario).not.toHaveBeenCalled();
});

it('combines the name and role filters', () => {
  const { result } = renderHook(() => useUsuarioFilters([zoe, boss]));
  act(() => {
    result.current.setSearchTerm('a');
    result.current.setFilterRole('ujier');
  });
  expect(result.current.sortedUsuarios).toEqual([]);
});
