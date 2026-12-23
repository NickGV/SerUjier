import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { toast } from 'sonner';

const mockGet = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();
let mockRol: string;

jest.mock('@/shared/firebase/miembros', () => ({
  getMiembroById: (...args: unknown[]) => mockGet(...args),
  updateMiembro: (...args: unknown[]) => mockUpdate(...args),
  deleteMiembro: (...args: unknown[]) => mockDelete(...args),
}));
jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user: { id: 'me', rol: mockRol } }),
}));
jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'z' }),
  useRouter: () => ({ push: mockPush, back: mockBack }),
}));

import MiembroDetail from '@/app/(dashboard)/miembros/[id]/page';

const miembro = {
  id: 'z',
  nombre: 'Zacarias',
  categoria: 'hermano',
  esMiembro: true,
  telefono: '555',
  notas: 'diacono',
  fechaRegistro: '2020-03-15T12:00:00.000Z',
};

const open = async () => {
  render(<MiembroDetail />);
  await screen.findByText('Detalle del Miembro');
};

const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }));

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
  mockRol = 'admin';
  mockGet.mockResolvedValue(miembro);
  mockUpdate.mockResolvedValue(undefined);
  mockDelete.mockResolvedValue(undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('miembro detail page', () => {
  it('shows the loading state, then the member', async () => {
    render(<MiembroDetail />);
    expect(
      screen.getByText('Cargando información del miembro...')
    ).toBeInTheDocument();

    await screen.findByText('Zacarias');
    expect(mockGet).toHaveBeenCalledWith('z');
    expect(screen.getByText('Hermano')).toBeInTheDocument();
    expect(screen.getByText('Miembro')).toBeInTheDocument();
    expect(screen.getByText('555')).toBeInTheDocument();
    expect(screen.getByText('diacono')).toBeInTheDocument();
    expect(screen.getByText('15 de marzo de 2020')).toBeInTheDocument();
    expect(
      screen.getByText('Días como miembro').previousSibling?.textContent
    ).toMatch(/^\d+$/);
  });

  it('omits the missing data', async () => {
    mockGet.mockResolvedValue({
      id: 'z',
      nombre: 'Ana',
      categoria: 'hermana',
      esMiembro: false,
    });
    await open();
    expect(screen.queryByText('Teléfono')).toBeNull();
    expect(screen.queryByText('Notas')).toBeNull();
    expect(screen.queryByText('Miembro')).toBeNull();
    expect(screen.getAllByText('N/A')).toHaveLength(2);
  });

  it.each([
    [new Error('sin red'), 'sin red'],
    ['boom', 'Error desconocido'],
  ])('shows the load error %s', async (rejection, message) => {
    mockGet.mockRejectedValue(rejection);
    render(<MiembroDetail />);
    expect(await screen.findByText(message)).toBeInTheDocument();
    click('Volver');
    expect(mockBack).toHaveBeenCalled();
  });

  it('says when the member does not exist', async () => {
    mockGet.mockResolvedValue(null);
    render(<MiembroDetail />);
    expect(
      await screen.findByText('Miembro no encontrado')
    ).toBeInTheDocument();
    click('Volver');
    expect(mockBack).toHaveBeenCalled();
  });

  it('goes back from the header and from the actions', async () => {
    await open();
    fireEvent.click(screen.getAllByRole('button')[0]);
    click('Volver a la Lista');
    expect(mockBack).toHaveBeenCalledTimes(2);
  });

  it('hides editing and deletion from a non admin', async () => {
    mockRol = 'ujier';
    await open();
    expect(screen.queryByRole('button', { name: /Editar/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Eliminar/ })).toBeNull();
  });

  it('edits the member without reloading it', async () => {
    await open();
    click(/Editar/);
    type('Nombre del miembro', ' ');
    expect(
      screen.getByRole('button', { name: /Guardar Cambios/ })
    ).toBeDisabled();
    type('Nombre del miembro', 'Zac');
    type('Número de teléfono', '999');
    type('Notas adicionales', 'pastor');
    const form = screen
      .getByText('Editar Miembro')
      .closest('.max-w-md') as HTMLElement;
    fireEvent.keyDown(within(form).getByRole('combobox'), { key: 'Enter' });
    fireEvent.click(screen.getByRole('option', { name: 'Niño' }));
    fireEvent.click(within(form).getByRole('switch'));
    click(/Guardar Cambios/);
    expect(screen.getByRole('button', { name: /Guardando.../ })).toBeDisabled();

    await waitFor(() =>
      expect(screen.queryByText('Editar Miembro')).toBeNull()
    );
    expect(mockUpdate).toHaveBeenCalledWith('z', {
      nombre: 'Zac',
      categoria: 'nino',
      esMiembro: false,
      telefono: '999',
      notas: 'pastor',
    });
    expect(screen.getByText('Zac')).toBeInTheDocument();
    expect(screen.getByText('999')).toBeInTheDocument();
    expect(mockGet).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith(
      'Miembro actualizado exitosamente'
    );
  });

  it('keeps the edit form open when saving fails, and can cancel it', async () => {
    mockUpdate.mockRejectedValue(new Error('x'));
    await open();
    click(/Editar/);
    click(/Guardar Cambios/);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Error al actualizar el miembro. Intente nuevamente.'
      )
    );
    expect(console.error).toHaveBeenCalledWith(
      'Error al actualizar miembro:',
      expect.any(Error)
    );
    click(/Cancelar/);
    expect(screen.queryByText('Editar Miembro')).toBeNull();
  });

  it('deletes after confirming and returns to the list', async () => {
    await open();
    click(/Eliminar/);
    click('Cancelar');
    expect(screen.queryByText('Confirmar Eliminación')).toBeNull();
    expect(mockDelete).not.toHaveBeenCalled();

    click(/Eliminar/);
    const confirm = screen
      .getByText('Confirmar Eliminación')
      .closest('.max-w-md') as HTMLElement;
    expect(confirm).toHaveTextContent('eliminar a Zacarias?');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Eliminar' }));
    expect(
      screen.getByRole('button', { name: 'Eliminando...' })
    ).toBeDisabled();

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/miembros'));
    expect(mockDelete).toHaveBeenCalledWith('z');
    expect(toast.success).toHaveBeenCalledWith(
      'Miembro eliminado exitosamente'
    );
  });

  it('closes the confirmation when deleting fails', async () => {
    mockDelete.mockRejectedValue(new Error('x'));
    await open();
    click(/Eliminar/);
    const confirm = screen
      .getByText('Confirmar Eliminación')
      .closest('.max-w-md') as HTMLElement;
    fireEvent.click(within(confirm).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() =>
      expect(screen.queryByText('Confirmar Eliminación')).toBeNull()
    );
    expect(toast.error).toHaveBeenCalledWith(
      'Error al eliminar el miembro. Intente nuevamente.'
    );
    expect(console.error).toHaveBeenCalledWith(
      'Error al eliminar miembro:',
      expect.any(Error)
    );
    expect(mockPush).not.toHaveBeenCalled();
  });
});
