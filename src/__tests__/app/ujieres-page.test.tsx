import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockLogout = jest.fn();
const mockUpdate = jest.fn(async (..._args: unknown[]) => undefined);

jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user: { id: 'me', rol: 'admin' }, logout: mockLogout }),
}));
jest.mock('@/shared/components/role-guard', () => ({
  RoleGuard: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/shared/hooks/use-permisos', () => ({
  useModulePermissions: () => ({ canEdit: true, isAdmin: true }),
}));
jest.mock('@/features/ujieres/components/PermisosDialog', () => ({
  PermisosDialog: () => null,
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@/shared/firebase/usuarios', () => ({
  fetchUsuarios: async () => [
    { id: 'me', nombre: 'Yo', rol: 'admin', activo: true },
    { id: 'other', nombre: 'Zoe', rol: 'ujier', activo: true },
  ],
  updateUsuario: (...args: unknown[]) => mockUpdate(...args),
}));

import UjieresPage from '@/app/(dashboard)/ujieres/page';

const save = async (nombre: string, password: string) => {
  render(<UjieresPage />);
  await screen.findByText('Zoe');
  fireEvent.click(screen.getByRole('button', { name: `Editar a ${nombre}` }));
  fireEvent.change(screen.getByPlaceholderText('Nueva contraseña'), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole('button', { name: /Guardar/ }));
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledTimes(1));
};

beforeEach(() => jest.clearAllMocks());

// A new password ends the sessions of that user, including this one
it('goes to the login after changing your own password', async () => {
  await save('Yo', 'nueva');
  expect(screen.getByText(/iniciar sesión de nuevo/)).toBeVisible();
  await waitFor(() => expect(mockLogout).toHaveBeenCalledTimes(1));
});

it.each([
  ['the password of someone else', 'Zoe', 'nueva'],
  ['your own data without a password', 'Yo', ''],
])('stays on the page after changing %s', async (_case, nombre, password) => {
  await save(nombre, password);
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: /Guardar/ })).toBeNull()
  );
  expect(mockLogout).not.toHaveBeenCalled();
});
