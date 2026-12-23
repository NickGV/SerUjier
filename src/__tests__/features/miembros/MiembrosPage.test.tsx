import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { toast } from 'sonner';

const mockFetch = jest.fn();
const mockAdd = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();
let mockPermisos: Record<string, boolean>;

jest.mock('@/shared/firebase/miembros', () => ({
  fetchMiembros: (...args: unknown[]) => mockFetch(...args),
  addMiembro: (...args: unknown[]) => mockAdd(...args),
  updateMiembro: (...args: unknown[]) => mockUpdate(...args),
  deleteMiembro: (...args: unknown[]) => mockDelete(...args),
}));
jest.mock('@/shared/hooks/use-permisos', () => ({
  useModulePermissions: () => mockPermisos,
}));

import MiembrosPage from '@/app/(dashboard)/miembros/page';

const miembros = [
  {
    id: 'z',
    nombre: 'Zacarias',
    categoria: 'hermano',
    esMiembro: true,
    telefono: '555',
    notas: 'diacono',
    fechaRegistro: '2020-03-15T12:00:00.000Z',
  },
  { id: 'a', nombre: 'Ana', categoria: 'hermana', esMiembro: false },
  { id: 'n', nombre: 'Nico', categoria: 'nino', esMiembro: false },
];

const names = () =>
  screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

const open = async () => {
  render(<MiembrosPage />);
  await screen.findByText('Miembros de la Iglesia');
};

// The icon buttons of a row have no accessible name
const rowButton = (nombre: string, index: number) => {
  const card = screen.getByText(nombre).closest('.p-4') as HTMLElement;
  return within(card).getAllByRole('button')[index];
};

const pick = (trigger: HTMLElement, option: string) => {
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.click(screen.getByRole('option', { name: option }));
};

const type = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), {
    target: { value },
  });

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockPermisos = {
    canView: true,
    canCreate: true,
    canEdit: true,
    canDelete: true,
    isLoading: false,
  };
  mockFetch.mockResolvedValue(miembros);
  mockAdd.mockResolvedValue({ id: 'new' });
  mockUpdate.mockResolvedValue(undefined);
  mockDelete.mockResolvedValue(undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('miembros list page', () => {
  it('shows the loading state, then the members sorted with their data', async () => {
    render(<MiembrosPage />);
    expect(screen.getByText('Cargando miembros...')).toBeInTheDocument();

    await screen.findByText('Miembros de la Iglesia');
    expect(names()).toEqual(['Ana', 'Nico', 'Zacarias']);
    expect(screen.getByText('3 miembros')).toBeInTheDocument();
    expect(screen.getByText('555')).toBeInTheDocument();
    expect(screen.getByText('diacono')).toBeInTheDocument();
    expect(screen.getByText(/Desde: 15\/3\/2020/)).toBeInTheDocument();
    expect(screen.getAllByText(/Desde: N\/A/)).toHaveLength(2);
    expect(screen.getByText('Adolesc.').previousSibling).toHaveTextContent('0');
    expect(screen.getByText('Hermanas').previousSibling).toHaveTextContent('1');
  });

  it('keeps loading while the permissions load', async () => {
    mockPermisos.isLoading = true;
    render(<MiembrosPage />);
    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
    expect(screen.getByText('Cargando miembros...')).toBeInTheDocument();
  });

  it('denies access without the view permission', () => {
    mockPermisos.canView = false;
    const back = jest.spyOn(window.history, 'back').mockImplementation();
    render(<MiembrosPage />);
    expect(screen.getByText('Acceso Denegado')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(back).toHaveBeenCalled();
  });

  it.each([
    [new Error('sin red'), 'sin red'],
    ['boom', 'Error cargando miembros'],
  ])('shows the load error %s', async (rejection, message) => {
    mockFetch.mockRejectedValue(rejection);
    render(<MiembrosPage />);
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Intentar de nuevo' })
    ).toBeInTheDocument();
  });

  it('filters by name, category and membership', async () => {
    await open();
    const [categoria, membresia] = screen.getAllByRole('combobox');

    type('Buscar miembro...', 'an');
    expect(names()).toEqual(['Ana']);
    expect(screen.getByText('1 miembros')).toBeInTheDocument();
    type('Buscar miembro...', '');

    pick(categoria, 'Niños');
    expect(names()).toEqual(['Nico']);
    pick(categoria, 'Todos');

    pick(membresia, 'Miembros');
    expect(names()).toEqual(['Zacarias']);
    pick(membresia, 'No miembros');
    expect(names()).toEqual(['Ana', 'Nico']);

    type('Buscar miembro...', 'xyz');
    expect(
      screen.getByText('Intenta con un término de búsqueda diferente')
    ).toBeInTheDocument();
  });

  it('shows the empty registry message', async () => {
    mockFetch.mockResolvedValue([]);
    await open();
    expect(
      screen.getByText('Aún no hay miembros registrados')
    ).toBeInTheDocument();
  });

  it('creates a member and resets the form', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: /Agregar Nuevo/ }));
    const add = screen.getByRole('button', { name: 'Agregar' });
    expect(add).toBeDisabled();

    type('Nombre del miembro', 'Beto');
    type('Número de teléfono', '123');
    type('Notas adicionales', 'nuevo');
    const dialog = screen.getByRole('dialog');
    pick(within(dialog).getByRole('combobox'), 'Adolescente');
    fireEvent.click(within(dialog).getByRole('switch'));
    fireEvent.click(add);

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        'Miembro agregado exitosamente'
      )
    );
    expect(mockAdd).toHaveBeenCalledWith({
      nombre: 'Beto',
      telefono: '123',
      categoria: 'adolescente',
      esMiembro: true,
      notas: 'nuevo',
      fechaRegistro: expect.any(String),
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(names()).toEqual(['Ana', 'Beto', 'Nico', 'Zacarias']);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Agregar Nuevo/ }));
    expect(screen.getByPlaceholderText('Nombre del miembro')).toHaveValue('');
  });

  it('keeps the draft when the create dialog is cancelled', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: /Agregar Nuevo/ }));
    type('Nombre del miembro', 'Beto');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Agregar Nuevo/ }));
    expect(screen.getByPlaceholderText('Nombre del miembro')).toHaveValue(
      'Beto'
    );
  });

  it('keeps the page and the draft when creating fails', async () => {
    mockAdd.mockRejectedValue(new Error('x'));
    await open();
    fireEvent.click(screen.getByRole('button', { name: /Agregar Nuevo/ }));
    type('Nombre del miembro', 'Beto');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Error al agregar el miembro. Intente nuevamente.'
      )
    );
    expect(screen.getByPlaceholderText('Nombre del miembro')).toHaveValue(
      'Beto'
    );
    expect(console.error).toHaveBeenCalledWith(
      'Error adding miembro:',
      expect.any(Error)
    );
  });

  it('edits a member and reloads the list', async () => {
    await open();
    fireEvent.click(rowButton('Zacarias', 1));
    expect(screen.getByText('Editar Miembro')).toBeInTheDocument();
    type('Nombre del miembro', ' ');
    expect(
      screen.getByRole('button', { name: /Guardar Cambios/ })
    ).toBeDisabled();
    type('Nombre del miembro', 'Zac');
    type('Número de teléfono', '999');
    type('Notas adicionales', 'pastor');
    const form = screen.getByText('Editar Miembro').closest('.max-w-md');
    pick(within(form as HTMLElement).getByRole('combobox'), 'Hermana');
    fireEvent.click(within(form as HTMLElement).getByRole('switch'));
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/ }));
    expect(screen.getByRole('button', { name: /Guardando.../ })).toBeDisabled();

    await waitFor(() =>
      expect(screen.queryByText('Editar Miembro')).toBeNull()
    );
    expect(mockUpdate).toHaveBeenCalledWith('z', {
      nombre: 'Zac',
      categoria: 'hermana',
      esMiembro: false,
      telefono: '999',
      notas: 'pastor',
      fechaRegistro: '2020-03-15T12:00:00.000Z',
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(toast.success).toHaveBeenCalledWith(
      'Miembro actualizado exitosamente'
    );
  });

  it('keeps the edit form open when saving fails, and can cancel it', async () => {
    mockUpdate.mockRejectedValue(new Error('x'));
    await open();
    fireEvent.click(rowButton('Ana', 1));
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/ }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Error al actualizar el miembro. Intente nuevamente.'
      )
    );
    expect(console.error).toHaveBeenCalledWith(
      'Error al actualizar miembro:',
      expect.any(Error)
    );
    fireEvent.click(screen.getByRole('button', { name: /Cancelar/ }));
    expect(screen.queryByText('Editar Miembro')).toBeNull();
  });

  it('deletes a member after confirming and reloads the list', async () => {
    await open();
    fireEvent.click(rowButton('Ana', 2));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText('Confirmar Eliminación')).toBeNull();
    expect(mockDelete).not.toHaveBeenCalled();

    fireEvent.click(rowButton('Ana', 2));
    mockFetch.mockResolvedValue([miembros[0]]);
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(
      screen.getByRole('button', { name: 'Eliminando...' })
    ).toBeDisabled();

    await waitFor(() => expect(names()).toEqual(['Zacarias']));
    expect(mockDelete).toHaveBeenCalledWith('a');
    expect(screen.queryByText('Confirmar Eliminación')).toBeNull();
    expect(toast.success).toHaveBeenCalledWith(
      'Miembro eliminado exitosamente'
    );
  });

  it('keeps the confirmation open when deleting fails', async () => {
    mockDelete.mockRejectedValue(new Error('x'));
    await open();
    fireEvent.click(rowButton('Ana', 2));
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Error al eliminar el miembro. Intente nuevamente.'
      )
    );
    expect(console.error).toHaveBeenCalledWith(
      'Error al eliminar miembro:',
      expect.any(Error)
    );
    expect(screen.getByText('Confirmar Eliminación')).toBeInTheDocument();
  });

  it('offers only the profile without write permissions', async () => {
    mockPermisos.canCreate = false;
    mockPermisos.canEdit = false;
    mockPermisos.canDelete = false;
    await open();
    expect(screen.queryByRole('button', { name: /Agregar Nuevo/ })).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Ver Perfil' })).toHaveLength(
      3
    );
  });

  it('navigates to the profile with a full page load', async () => {
    await open();
    fireEvent.click(rowButton('Ana', 0));
    // jsdom reports the assignment to window.location.href
    expect(console.error).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('navigation'),
      })
    );
  });
});
