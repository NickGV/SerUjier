import { act, renderHook } from '@testing-library/react';
import { toast } from 'sonner';

const mockRequest = jest.fn();
jest.mock('@/shared/firebase/miembros', () => ({
  addMiembro: (...args: unknown[]) => mockRequest('addMiembro', ...args),
  updateMiembro: (...args: unknown[]) => mockRequest('updateMiembro', ...args),
  deleteMiembro: (...args: unknown[]) => mockRequest('deleteMiembro', ...args),
  fetchMiembros: (...args: unknown[]) => mockRequest('fetchMiembros', ...args),
}));

import { useAddMiembro } from '@/features/miembros/hooks/use-add-miembro';
import { useDeleteMiembro } from '@/features/miembros/hooks/use-delete-miembro';
import { useEditMiembro } from '@/features/miembros/hooks/use-edit-miembro';
import { type Miembro } from '@/shared/types';

const ana: Miembro = {
  id: 'a',
  nombre: 'Ana',
  categoria: 'hermana',
  esMiembro: false,
};

const expectNoRequests = () => expect(mockRequest).not.toHaveBeenCalled();

beforeEach(() => jest.clearAllMocks());

describe('miembros hooks guards', () => {
  const renderAdd = (canCreate: boolean) =>
    renderHook(() =>
      useAddMiembro({
        canCreate,
        miembros: [],
        setMiembros: jest.fn(),
        setError: jest.fn(),
      })
    );

  it('rejects creating without permission', async () => {
    const { result } = renderAdd(false);
    await act(() => result.current.addNewMiembro());
    expect(toast.error).toHaveBeenCalledWith(
      'No tienes permiso para crear miembros'
    );
    expectNoRequests();
  });

  it('ignores a blank name', async () => {
    const { result } = renderAdd(true);
    act(() =>
      result.current.setNewMiembro({
        ...result.current.newMiembro,
        nombre: '   ',
      })
    );
    await act(() => result.current.addNewMiembro());
    expectNoRequests();
  });

  it('rejects editing and saving without permission', async () => {
    const { result } = renderHook(() => useEditMiembro(false, jest.fn()));
    act(() => result.current.handleEditMiembro(ana));
    expect(result.current.editingMiembro).toBeNull();

    act(() => result.current.setEditingMiembro(ana));
    await act(() => result.current.handleSaveMiembro());
    expect(toast.error).toHaveBeenCalledTimes(2);
    expect(toast.error).toHaveBeenLastCalledWith(
      'No tienes permiso para editar miembros'
    );
    expectNoRequests();
  });

  it('rejects deleting without permission or id', async () => {
    const { result } = renderHook(() => useDeleteMiembro(false, jest.fn()));
    await act(() => result.current.handleDeleteMiembro(''));
    expect(toast.error).not.toHaveBeenCalled();

    await act(() => result.current.handleDeleteMiembro('a'));
    expect(toast.error).toHaveBeenCalledWith(
      'No tienes permiso para eliminar miembros'
    );
    expectNoRequests();
  });
});
