import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { toast } from 'sonner';

const mockLogout = jest.fn();
let mockUser = { id: 'me', rol: 'admin' };
const mockPermisos = jest.fn();
const mockFetch = jest.fn();
const mockAdd = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user: mockUser, logout: mockLogout, isLoading: false }),
}));
jest.mock('@/shared/firebase/permisos', () => ({
  getPermisosUsuario: (...args: unknown[]) => mockPermisos(...args),
  setPermisosUsuario: jest.fn(),
}));
jest.mock('@/shared/firebase/usuarios', () => ({
  fetchUsuarios: () => mockFetch(),
  addUsuario: (...args: unknown[]) => mockAdd(...args),
  updateUsuario: (...args: unknown[]) => mockUpdate(...args),
  deleteUsuario: (...args: unknown[]) => mockDelete(...args),
}));

import UjieresPage from '@/app/(dashboard)/ujieres/page';

const usuario = (id: string, nombre: string, rol: string, activo = true) => ({
  id,
  nombre,
  rol,
  activo,
  fechaCreacion: '2025-03-10T12:00:00.000Z',
});
const people = [
  usuario('z', 'Zoe', 'ujier'),
  usuario('me', 'Yo', 'admin'),
  usuario('b', 'Beto', 'ujier', false),
  usuario('d', 'Dana', 'directiva'),
];

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  window.HTMLElement.prototype.hasPointerCapture = jest.fn(() => false);
});

beforeEach(() => {
  jest.clearAllMocks();
  mockUser = { id: 'me', rol: 'admin' };
  mockFetch.mockReset().mockResolvedValue(people);
  mockAdd.mockReset().mockResolvedValue({ id: 'new' });
  mockUpdate.mockReset().mockResolvedValue(undefined);
  mockDelete.mockReset().mockResolvedValue(undefined);
  mockPermisos.mockReset().mockResolvedValue(null);
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

const signInWith = (...permisos: string[]) => {
  mockUser = { id: 'me', rol: 'directiva' };
  mockPermisos.mockResolvedValue({ permisos: ['usuarios.view', ...permisos] });
};

const open = async () => {
  render(<UjieresPage />);
  await screen.findByText('Zoe');
};

const names = () =>
  screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

const row = (nombre: string) =>
  within(
    screen
      .getByRole('heading', { name: nombre })
      .closest('.justify-between') as HTMLElement
  );

const deleteButton = (nombre: string) =>
  row(nombre).getAllByRole('button').at(-1) as HTMLElement;

const choose = (trigger: HTMLElement, option: RegExp) => {
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.keyDown(screen.getByRole('option', { name: option }), {
    key: 'Enter',
  });
};

const button = (name: string | RegExp) =>
  screen.queryByRole('button', { name });

describe('loading', () => {
  it('shows the spinner until the accounts arrive', async () => {
    mockFetch.mockReturnValue(new Promise(() => {}));
    render(<UjieresPage />);
    expect(await screen.findByText('Cargando usuarios...')).toBeVisible();
  });

  it.each([
    [new Error('boom'), 'boom'],
    ['boom', 'Error cargando usuarios'],
  ])('shows the failure %s', async (failure, message) => {
    mockFetch.mockRejectedValue(failure);
    render(<UjieresPage />);
    expect(await screen.findByText(message)).toBeVisible();
    expect(button('Intentar de nuevo')).toBeVisible();
  });

  it('refuses someone without usuarios.view', async () => {
    mockUser = { id: 'me', rol: 'ujier' };
    render(<UjieresPage />);
    expect(await screen.findByText('Acceso Denegado')).toBeVisible();
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe('list', () => {
  it('sorts by name and counts by role and state', async () => {
    await open();
    expect(names()).toEqual(['Beto', 'Dana', 'Yo', 'Zoe']);
    const count = (label: string) =>
      screen.getByText(label).previousSibling?.textContent;
    expect(count('Administradores')).toBe('1');
    expect(count('Ujieres')).toBe('2');
    expect(count('Activos')).toBe('3');
    expect(count('Inactivos')).toBe('1');
    expect(row('Zoe').getByText('Creado: 10 de marzo de 2025')).toBeVisible();
  });

  it('filters by name and by role', async () => {
    await open();
    const search = screen.getByPlaceholderText('Buscar usuarios por nombre...');
    fireEvent.change(search, { target: { value: 'O' } });
    expect(names()).toEqual(['Beto', 'Yo', 'Zoe']);

    fireEvent.change(search, { target: { value: '' } });
    choose(screen.getByRole('combobox'), /Solo Directiva/);
    expect(names()).toEqual(['Dana']);

    fireEvent.change(search, { target: { value: 'zzz' } });
    expect(names()).toEqual(['No se encontraron usuarios']);
    expect(
      screen.getByText('Intente ajustar los filtros de búsqueda')
    ).toBeVisible();
  });

  it('says when there are no accounts', async () => {
    mockFetch.mockResolvedValue([]);
    render(<UjieresPage />);
    expect(
      await screen.findByText('No hay usuarios registrados en el sistema')
    ).toBeVisible();
  });
});

describe('what each person sees', () => {
  it('gives an admin every action', async () => {
    await open();
    expect(button('Agregar Nuevo Usuario')).toBeVisible();
    expect(row('Zoe').getByTitle('Gestionar permisos')).toBeVisible();
    expect(
      row('Zoe').getByRole('button', { name: 'Desactivar' })
    ).toBeEnabled();
    expect(row('Beto').getByRole('button', { name: 'Activar' })).toBeEnabled();
    expect(
      row('Yo').getByRole('button', { name: 'Desactivar' })
    ).toBeDisabled();
    expect(
      row('Dana').getByRole('button', { name: 'Desactivar' })
    ).toBeDisabled();
    expect(row('Zoe').getAllByRole('button')).toHaveLength(4);
    expect(screen.queryByText('Permisos limitados')).toBeNull();
    expect(screen.queryByText('Permisos del usuario')).toBeNull();
  });

  it.each([
    [
      'usuarios.edit',
      ['Editar a Zoe'],
      [
        '• No puedes crear nuevos usuarios',
        '• No puedes eliminar usuarios',
        '• No puedes activar/desactivar usuarios',
        'Contacta al administrador para solicitar permisos adicionales.',
      ],
    ],
    [
      'usuarios.activate',
      ['Desactivar'],
      [
        '• No puedes crear nuevos usuarios',
        '• No puedes editar usuarios',
        '• No puedes eliminar usuarios',
        'Contacta al administrador para solicitar permisos adicionales.',
      ],
    ],
    [
      'nothing else',
      [],
      [
        '• No puedes crear nuevos usuarios',
        '• No puedes editar usuarios',
        '• No puedes eliminar usuarios',
        '• No puedes activar/desactivar usuarios',
      ],
    ],
  ])('limits someone with %s', async (permiso, actions, notices) => {
    signInWith(...(permiso.startsWith('usuarios.') ? [permiso] : []));
    await open();
    const buttons = row('Zoe').queryAllByRole('button');
    expect(
      buttons.map((b) => b.getAttribute('aria-label') ?? b.textContent)
    ).toEqual(actions);
    expect(button('Agregar Nuevo Usuario')).toBeNull();
    expect(screen.getByText('Permisos limitados')).toBeVisible();
    const info = screen.getByText('Permisos del usuario').parentElement!;
    expect(
      Array.from(info.querySelectorAll('p'), (p) => p.textContent)
    ).toEqual(notices);
  });
});

describe('creating', () => {
  const openForm = async () => {
    await open();
    fireEvent.click(button('Agregar Nuevo Usuario')!);
  };
  const fill = () => {
    fireEvent.change(screen.getByPlaceholderText(/^Ej: Ana/), {
      target: { value: 'Nia' },
    });
    fireEvent.change(screen.getByPlaceholderText('Contraseña segura'), {
      target: { value: 'secreta' },
    });
  };

  it('writes the account, reloads and empties the form', async () => {
    await openForm();
    expect(button('Crear Usuario')).toBeDisabled();
    fill();
    mockFetch.mockResolvedValue([...people, usuario('n', 'Nia', 'directiva')]);
    choose(
      within(screen.getByRole('dialog')).getByRole('combobox'),
      /Directiva/
    );
    fireEvent.click(button('Crear Usuario')!);

    expect(await screen.findByText('Nia')).toBeVisible();
    expect(mockAdd).toHaveBeenCalledWith({
      nombre: 'Nia',
      password: 'secreta',
      rol: 'directiva',
    });
    expect(toast.success).toHaveBeenCalledWith('Usuario agregado exitosamente');
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(button('Agregar Nuevo Usuario')!);
    expect(screen.getByPlaceholderText(/^Ej: Ana/)).toHaveValue('');
  });

  it('keeps the form when the server refuses', async () => {
    mockAdd.mockRejectedValue(new Error('Ya existe'));
    await openForm();
    fill();
    fireEvent.click(button('Crear Usuario')!);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Ya existe'));
    expect(console.error).toHaveBeenCalledWith(
      'Error adding usuario:',
      expect.any(Error)
    );
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('closes with Cancelar', async () => {
    await openForm();
    fireEvent.click(button('Cancelar')!);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mockAdd).not.toHaveBeenCalled();
  });

  it('does not let someone who is not an admin choose the role', async () => {
    signInWith('usuarios.create');
    await openForm();
    expect(
      within(screen.getByRole('dialog')).getByRole('combobox')
    ).toBeDisabled();
  });
});

describe('activating', () => {
  it.each([
    ['Zoe', 'Desactivar', 'z', false, 'Usuario desactivado exitosamente'],
    ['Beto', 'Activar', 'b', true, 'Usuario activado exitosamente'],
  ])('switches %s', async (nombre, action, id, activo, message) => {
    signInWith('usuarios.activate');
    await open();
    fireEvent.click(row(nombre).getByRole('button', { name: action }));
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(message));
    expect(mockUpdate).toHaveBeenCalledWith(id, { activo });
    expect(row(nombre).getByText(activo ? 'Activo' : 'Inactivo')).toBeVisible();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('reports a refusal', async () => {
    mockUpdate.mockRejectedValue('nope');
    await open();
    fireEvent.click(row('Zoe').getByRole('button', { name: 'Desactivar' }));
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Error del servidor')
    );
    expect(row('Zoe').getByText('Activo')).toBeVisible();
  });
});

describe('deleting', () => {
  const ask = async () => {
    await open();
    fireEvent.click(deleteButton('Zoe'));
  };

  it('asks first and can be cancelled', async () => {
    await ask();
    expect(screen.getByText('Confirmar Eliminación')).toBeVisible();
    fireEvent.click(button('Cancelar')!);
    expect(screen.queryByText('Confirmar Eliminación')).toBeNull();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it('deletes and reloads', async () => {
    signInWith('usuarios.delete');
    await ask();
    mockFetch.mockResolvedValue(people.slice(1));
    fireEvent.click(button('Eliminar')!);
    expect(button('Eliminando...')).toBeDisabled();
    await waitFor(() => expect(screen.queryByText('Zoe')).toBeNull());
    expect(mockDelete).toHaveBeenCalledWith('z');
    expect(toast.success).toHaveBeenCalledWith(
      'Usuario eliminado exitosamente'
    );
  });

  it('stays open when the server refuses', async () => {
    mockDelete.mockRejectedValue(new Error('No se puede'));
    await ask();
    fireEvent.click(button('Eliminar')!);
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('No se puede')
    );
    expect(button('Eliminar')).toBeEnabled();
  });
});

describe('editing', () => {
  const edit = async (nombre: string) => {
    await open();
    fireEvent.click(button(`Editar a ${nombre}`)!);
  };
  const selects = () => screen.getAllByRole('combobox').slice(1);

  it('writes every field and reloads', async () => {
    await edit('Zoe');
    fireEvent.change(screen.getByPlaceholderText('Nombre del usuario'), {
      target: { value: 'Zoe R' },
    });
    const [rol, estado] = selects();
    choose(rol, /Directiva/);
    choose(estado, /Inactivo/);
    fireEvent.click(button(/Guardar Cambios/)!);

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        'Usuario actualizado exitosamente'
      )
    );
    expect(mockUpdate).toHaveBeenCalledWith('z', {
      nombre: 'Zoe R',
      rol: 'directiva',
      activo: false,
      password: undefined,
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('Editar Usuario')).toBeNull();
  });

  it('lets someone with usuarios.edit change all but the role', async () => {
    signInWith('usuarios.edit');
    await edit('Zoe');
    const [rol, estado] = selects();
    expect(rol).toBeDisabled();
    expect(estado).toBeEnabled();
    expect(screen.queryByText(/iniciar sesión de nuevo/)).toBeNull();
  });

  it('cannot save an empty name and can be cancelled', async () => {
    await edit('Zoe');
    fireEvent.change(screen.getByPlaceholderText('Nombre del usuario'), {
      target: { value: '  ' },
    });
    expect(button(/Guardar Cambios/)).toBeDisabled();
    fireEvent.click(button(/Cancelar/)!);
    expect(screen.queryByText('Editar Usuario')).toBeNull();
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('stays open when the server refuses', async () => {
    mockUpdate.mockRejectedValue(new Error('No se puede'));
    await edit('Zoe');
    fireEvent.click(button(/Guardar Cambios/)!);
    expect(button(/Guardando/)).toBeDisabled();
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('No se puede')
    );
    expect(button(/Guardar Cambios/)).toBeEnabled();
    expect(mockLogout).not.toHaveBeenCalled();
  });

  it('sends you to the login after your own new password', async () => {
    signInWith('usuarios.edit');
    mockFetch.mockResolvedValue([...people.slice(0, 1), people[1]]);
    await edit('Yo');
    fireEvent.change(screen.getByPlaceholderText('Nueva contraseña'), {
      target: { value: 'nueva' },
    });
    fireEvent.click(button(/Guardar Cambios/)!);
    await waitFor(() => expect(mockLogout).toHaveBeenCalledTimes(1));
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(toast.success).not.toHaveBeenCalled();
  });
});

describe('permissions dialog', () => {
  it('opens for the chosen account', async () => {
    await open();
    fireEvent.click(row('Zoe').getByTitle('Gestionar permisos'));
    expect(await screen.findByText('Gestionar Permisos')).toBeVisible();
    await waitFor(() => expect(mockPermisos).toHaveBeenCalledWith('z'));
  });
});
