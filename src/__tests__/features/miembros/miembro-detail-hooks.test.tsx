import { act, renderHook } from '@testing-library/react';

const mockRequest = jest.fn();
jest.mock('@/shared/firebase/miembros', () => ({
  updateMiembro: (...args: unknown[]) => mockRequest('updateMiembro', ...args),
  deleteMiembro: (...args: unknown[]) => mockRequest('deleteMiembro', ...args),
  getMiembroById: (...args: unknown[]) =>
    mockRequest('getMiembroById', ...args),
}));

import { useDeleteMiembroDetail } from '@/features/miembros/hooks/use-delete-miembro-detail';
import { useEditMiembroDetail } from '@/features/miembros/hooks/use-edit-miembro-detail';
import { useMiembro } from '@/features/miembros/hooks/use-miembro';

const expectNoRequests = () => expect(mockRequest).not.toHaveBeenCalled();

beforeEach(() => jest.clearAllMocks());

describe('miembro detail hooks guards', () => {
  it('does nothing in the detail actions without a member', async () => {
    const edit = renderHook(() => useEditMiembroDetail(null, jest.fn()));
    const remove = renderHook(() => useDeleteMiembroDetail(null));
    act(() => edit.result.current.handleEditMiembro());
    await act(() => edit.result.current.handleSaveMiembro());
    await act(() => remove.result.current.handleDeleteMiembro());
    expect(edit.result.current.editingMiembro).toBeNull();
    expectNoRequests();
  });

  it('keeps loading without an id', () => {
    const { result } = renderHook(() => useMiembro(''));
    expect(result.current.loading).toBe(true);
    expectNoRequests();
  });
});
