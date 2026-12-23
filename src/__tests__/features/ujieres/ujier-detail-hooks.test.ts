import { act, renderHook } from '@testing-library/react';
import { useSaveUsuarioDetail } from '@/features/ujieres/hooks/use-save-usuario-detail';
import { useUsuarioDetail } from '@/features/ujieres/hooks/use-usuario-detail';
import * as data from '@/shared/firebase/usuarios';

jest.mock('@/shared/firebase/usuarios', () => ({
  getUsuarioById: jest.fn(),
  updateUsuario: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

it('requests no account without an id', () => {
  renderHook(() => useUsuarioDetail(''));
  expect(data.getUsuarioById).not.toHaveBeenCalled();
});

it('saves nothing without an account', async () => {
  const onSaved = jest.fn();
  const { result } = renderHook(() =>
    useSaveUsuarioDetail({
      ujier: null,
      editedUsuario: {
        nombre: '',
        password: '',
        rol: 'ujier',
        activo: true,
      },
      canEditFullProfile: true,
      canEditLimitedFields: false,
      canToggleStatus: true,
      currentUserId: 'me',
      logout: jest.fn(),
      onSaved,
    })
  );
  await act(() => result.current.handleSave());
  expect(data.updateUsuario).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});
