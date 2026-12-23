import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'sonner';

const mockBack = jest.fn();
const mockLogout = jest.fn();
let mockUser = { id: 'me', rol: 'admin' };
const mockPermisos = jest.fn();
const mockGet = jest.fn();
const mockUpdate = jest.fn();

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'z' }),
  useRouter: () => ({ back: mockBack, push: jest.fn() }),
}));
jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user: mockUser, isLoading: false, logout: mockLogout }),
}));
jest.mock('@/shared/firebase/permisos', () => ({
  getPermisosUsuario: (...args: unknown[]) => mockPermisos(...args),
}));
jest.mock('@/shared/firebase/usuarios', () => ({
  getUsuarioById: (...args: unknown[]) => mockGet(...args),
  updateUsuario: (...args: unknown[]) => mockUpdate(...args),
}));

import UjierPage from '@/app/(dashboard)/ujieres/[id]/page';

const zoe = {
  id: 'z',
  nombre: 'Zoe',
  rol: 'ujier',
  activo: true,
  fechaCreacion: '2025-03-10T12:00:00.000Z',
};

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  window.HTMLElement.prototype.hasPointerCapture = jest.fn(() => false);
});

beforeEach(() => {
  jest.clearAllMocks();
  mockUser = { id: 'me', rol: 'admin' };
  mockGet.mockReset().mockResolvedValue(zoe);
  mockUpdate.mockReset().mockResolvedValue(undefined);
  mockPermisos.mockReset().mockResolvedValue(null);
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

const signInWith = (...permisos: string[]) => {
  mockUser = { id: 'me', rol: 'directiva' };
  mockPermisos.mockResolvedValue({ permisos: ['usuarios.view', ...permisos] });
};

const open = async () => {
  render(<UjierPage />);
  await screen.findByText('Información del Usuario');
};

const choose = (trigger: HTMLElement, option: RegExp) => {
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.keyDown(screen.getByRole('option', { name: option }), {
    key: 'Enter',
  });
};

const name = () => screen.getByLabelText('Nombre Completo');
const password = () => screen.getByLabelText('Contraseña');
const selects = () => screen.getAllByRole('combobox');
const saveButton = () =>
  screen.getByRole('button', { name: /Guardar Cambios/ });

const changeEverything = () => {
  fireEvent.change(name(), { target: { value: 'Zoe R' } });
  fireEvent.change(password(), { target: { value: 'nueva' } });
};

describe('loading', () => {
  it('shows the spinner until the account arrives', async () => {
    mockGet.mockReturnValue(new Promise(() => {}));
    render(<UjierPage />);
    expect(
      await screen.findByText('Cargando detalles del usuario...')
    ).toBeVisible();
    expect(mockGet).toHaveBeenCalledWith('z');
  });

  it.each([
    [
      'a missing account',
      () => mockGet.mockResolvedValue(null),
      'Usuario no encontrado',
    ],
    ['a failure', () => mockGet.mockRejectedValue(new Error('boom')), 'boom'],
    [
      'an unknown failure',
      () => mockGet.mockRejectedValue('x'),
      'Error cargando detalles del usuario',
    ],
  ])('reports %s', async (_case, arrange, message) => {
    arrange();
    render(<UjierPage />);
    expect(await screen.findByText(message)).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Intentar de nuevo' })
    ).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(mockBack).toHaveBeenCalled();
  });

  it('refuses when its own permission check says no', async () => {
    mockUser = { id: 'me', rol: 'directiva' };
    mockPermisos
      .mockResolvedValueOnce({ permisos: ['usuarios.view'] })
      .mockResolvedValue({ permisos: ['miembros.view'] });
    render(<UjierPage />);
    expect(
      await screen.findByText(/No tienes permisos para ver detalles/)
    ).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(mockBack).toHaveBeenCalled();
  });
});

describe('an admin', () => {
  it('sees the account', async () => {
    await open();
    expect(name()).toHaveValue('Zoe');
    expect(password()).toHaveValue('');
    expect(screen.getByText('10 de marzo de 2025')).toBeVisible();
    expect(screen.getByText('Solo conteo y amigos')).toBeVisible();
    expect(screen.queryByText(/Permisos limitados/)).toBeNull();
  });

  it('writes every field and goes back', async () => {
    await open();
    changeEverything();
    const [rol, estado] = selects();
    choose(rol, /Directiva/);
    // Toggling follows the stored role, not the chosen one
    choose(estado, /Inactivo/);
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(mockUpdate).toHaveBeenCalledWith('z', {
      nombre: 'Zoe R',
      password: 'nueva',
      rol: 'directiva',
      activo: false,
    });
  });

  it('leaves the password alone when blank', async () => {
    await open();
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockUpdate).toHaveBeenCalled());
    expect(mockUpdate.mock.calls[0][1]).toEqual({
      nombre: 'Zoe',
      rol: 'ujier',
      activo: true,
    });
  });

  it('signs out after changing the own password', async () => {
    mockUser = { id: 'z', rol: 'admin' };
    await open();
    changeEverything();
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockLogout).toHaveBeenCalled());
    expect(mockBack).not.toHaveBeenCalled();
  });

  it('stays signed in after changing only the own name', async () => {
    mockUser = { id: 'z', rol: 'admin' };
    await open();
    fireEvent.change(name(), { target: { value: 'Zoe R' } });
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(mockLogout).not.toHaveBeenCalled();
  });

  it.each(['admin', 'directiva'])('cannot deactivate a %s', async (rol) => {
    mockGet.mockResolvedValue({ ...zoe, rol });
    await open();
    expect(selects()[1]).toBeDisabled();
    expect(
      screen.getByText(
        'Los administradores y directiva no pueden ser desactivados'
      )
    ).toBeVisible();
  });

  it.each([
    [new Error('No se puede'), 'No se puede'],
    ['x', 'Error al actualizar usuario'],
  ])(
    'reports the save failure %s and keeps the form',
    async (failure, message) => {
      mockUpdate.mockRejectedValue(failure);
      await open();
      changeEverything();
      fireEvent.click(saveButton());
      await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
      expect(name()).toHaveValue('Zoe R');
      expect(password()).toHaveValue('nueva');
      expect(console.error).toHaveBeenCalledWith(
        'Error updating usuario:',
        failure
      );
      expect(mockBack).not.toHaveBeenCalled();
    }
  );

  it.each(['Cancelar', 'Volver'])('leaves with %s', async (label) => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(mockBack).toHaveBeenCalled();
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});

describe('someone with usuarios.edit', () => {
  it('writes only the name and the password', async () => {
    signInWith('usuarios.edit');
    await open();
    expect(
      screen.getByText('Permisos limitados: Puedes editar campos específicos')
    ).toBeVisible();
    expect(selects()[0]).toBeDisabled();
    expect(selects()[1]).toBeDisabled();
    expect(
      screen.getByText('Sin permisos para cambiar el estado')
    ).toBeVisible();
    changeEverything();
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(mockUpdate).toHaveBeenCalledWith('z', {
      nombre: 'Zoe R',
      password: 'nueva',
    });
  });

  it('also writes the state with usuarios.activate', async () => {
    signInWith('usuarios.edit', 'usuarios.activate');
    await open();
    choose(selects()[1], /Inactivo/);
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockUpdate).toHaveBeenCalled());
    expect(mockUpdate.mock.calls[0][1]).toEqual({
      nombre: 'Zoe',
      activo: false,
    });
  });
});

describe('someone with only usuarios.activate', () => {
  it('writes only the state', async () => {
    signInWith('usuarios.activate');
    await open();
    expect(
      screen.getByText(
        'Permisos limitados: Solo puedes activar/desactivar usuarios'
      )
    ).toBeVisible();
    expect(name()).toBeDisabled();
    expect(password()).toBeDisabled();
    expect(selects()[0]).toBeDisabled();
    expect(screen.queryByText(/Deja en blanco/)).toBeNull();
    choose(selects()[1], /Inactivo/);
    fireEvent.click(saveButton());
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    expect(mockUpdate).toHaveBeenCalledWith('z', { activo: false });
  });
});

describe('someone with neither', () => {
  it('can change nothing', async () => {
    signInWith();
    await open();
    expect(screen.getByText('Sin permisos de edición')).toBeVisible();
    expect(name()).toBeDisabled();
    expect(password()).toBeDisabled();
    expect(selects()[0]).toBeDisabled();
    expect(selects()[1]).toBeDisabled();
    expect(saveButton()).toBeDisabled();
  });
});
