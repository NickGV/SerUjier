import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { toast } from 'sonner';
import ConteoPage from '@/features/asistencia/pages/ConteoPage';
import {
  addAmigo,
  addHeRestauracion,
  fetchAmigos,
  fetchHeRestauracion,
  fetchMiembros,
  fetchUsuarios,
  getHistorialRecordById,
  saveConteo,
} from '@/shared/firebase';

let editId: string | null = null;
const push = jest.fn();
const router = { push };
const user = { id: 'u1', nombre: 'Ujier Uno' };

jest.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(editId ? { editId } : {}),
}));

jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user }),
}));

jest.mock('@/shared/firebase', () => ({
  addAmigo: jest.fn(),
  addHeRestauracion: jest.fn(),
  fetchAmigos: jest.fn(),
  fetchHeRestauracion: jest.fn(),
  fetchMiembros: jest.fn(),
  fetchUsuarios: jest.fn(),
  getHistorialRecordById: jest.fn(),
  saveConteo: jest.fn(),
  updateHistorialRecord: jest.fn(),
}));

const loaders = [
  fetchAmigos,
  fetchMiembros,
  fetchUsuarios,
  fetchHeRestauracion,
] as jest.Mock[];
const [amigosMock, miembrosMock, usuariosMock, restauracionMock] = loaders;
const save = saveConteo as jest.Mock;

const SUNDAY = '2026-03-01';
const MONDAY = '2026-03-02';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));
const pressAndWait = async (name: string | RegExp) => {
  await act(async () => press(name));
};
const type = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), {
    target: { value },
  });
const total = () =>
  screen.getByText('Total de Asistentes').previousElementSibling?.textContent;
const stored = () =>
  JSON.parse(localStorage.getItem('conteo-persistente') ?? '{}');
const closeDialog = () => press('Close');
const dialog = () => within(screen.getByRole('dialog'));

/** The row of an already added person, in any of the selection dialogs. */
const row = (nombre: string) =>
  within(dialog().getByText(nombre, { selector: 'span' }).parentElement!);

// The second "Limpiar" empties the added people; the first one, the selection.
const clearAdded = () =>
  fireEvent.click(dialog().getAllByRole('button', { name: 'Limpiar' }).at(-1)!);

async function open(date = MONDAY) {
  jest.setSystemTime(new Date(`${date}T10:00:00`));
  const view = render(<ConteoPage />);
  await screen.findByText('Total de Asistentes');
  return view;
}

function pick(label: string, nombre: string, itemsName: string) {
  press(`Agregar ${label}`);
  fireEvent.click(dialog().getByText(nombre));
  press(`Agregar 1 ${itemsName}`);
}

function addVisitor(nombre: string, iglesia = '') {
  press('Agregar Hermano Visita');
  type('Nombre del hermano visitante', nombre);
  type('IPUC del hermano visitante', iglesia);
  press('Agregar');
}

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
  Element.prototype.hasPointerCapture = jest.fn(() => false);
});

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.clearAllMocks();
  localStorage.clear();
  editId = null;
  amigosMock.mockResolvedValue([{ id: 'a1', nombre: 'Amigo Uno' }]);
  miembrosMock.mockResolvedValue([
    { id: 'm1', nombre: 'Hermano Uno', categoria: 'hermano' },
    { id: 'm2', nombre: 'Hermano Dos', categoria: 'hermano' },
  ]);
  usuariosMock.mockResolvedValue([]);
  restauracionMock.mockResolvedValue([
    { id: 'h1', nombre: 'Restaurado Uno', telefono: '1' },
  ]);
  (addAmigo as jest.Mock).mockResolvedValue({ id: 'a2' });
  (addHeRestauracion as jest.Mock).mockResolvedValue({ id: 'h2' });
  save.mockResolvedValue({ id: 'new' });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('loading the lists', () => {
  it('asks for the four lists in order and shows a loading text', async () => {
    jest.setSystemTime(new Date(`${MONDAY}T10:00:00`));
    render(<ConteoPage />);
    expect(screen.getByText('Cargando datos...')).toBeInTheDocument();
    await screen.findByText('Total de Asistentes');

    const order = loaders.map((l) => l.mock.invocationCallOrder[0]);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    loaders.forEach((l) => expect(l).toHaveBeenCalledTimes(1));
  });

  it('logs a failed load and still opens the count', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('offline');
    miembrosMock.mockRejectedValue(error);
    await open();

    expect(log).toHaveBeenCalledWith('Error loading data:', error);
    expect(total()).toBe('0');
  });

  it('loads them again on demand, with the count on screen', async () => {
    await open();
    press('Incrementar Hermanos');
    amigosMock.mockResolvedValue([{ id: 'a9', nombre: 'Amigo Nuevo' }]);
    press(/Actualizar Datos/);
    expect(button(/Actualizando/)).toBeDisabled();
    expect(total()).toBe('1');
    await act(async () => {});

    loaders.forEach((l) => expect(l).toHaveBeenCalledTimes(2));
    press('Agregar Amigos');
    expect(dialog().getByText('Amigo Nuevo')).toBeInTheDocument();
  });
});

describe('friends dialog', () => {
  it('adds a new friend to an open count, then removes and clears', async () => {
    await open();
    press('Incrementar Amigos');
    pick('Amigos', 'Amigo Uno', 'amigos');
    press('Agregar Amigos');
    press('Agregar Nuevo');
    type('Nombre del amigo', 'Amigo Dos');
    await pressAndWait('Agregar');

    expect(addAmigo).toHaveBeenCalledWith({
      nombre: 'Amigo Dos',
      telefono: '',
      notas: '',
      fechaRegistro: MONDAY,
      migratedFrom: null,
    });
    expect(stored().amigosDelDia.map((a: { id: string }) => a.id)).toEqual([
      'a1',
      'a2',
    ]);
    expect(stored().amigosCount).toBe(1);
    press('Volver');

    fireEvent.click(row('Amigo Uno').getByRole('button'));
    expect(total()).toBe('2');
    expect(
      dialog().getByText('Amigo Uno', { selector: 'h3' })
    ).toBeInTheDocument();

    clearAdded();
    closeDialog();
    expect(total()).toBe('1');

    press('Agregar Amigos');
    expect(
      dialog().getByText('Amigo Dos', { selector: 'h3' })
    ).toBeInTheDocument();
  });

  it('keeps who was added while a new friend was being saved', async () => {
    let finish = (_saved: { id: string }) => {};
    (addAmigo as jest.Mock).mockReturnValue(
      new Promise((resolve) => (finish = resolve))
    );
    await open();
    press('Agregar Amigos');
    press('Agregar Nuevo');
    type('Nombre del amigo', 'Amigo Dos');
    press('Agregar');
    closeDialog();
    pick('Amigos', 'Amigo Uno', 'amigos');
    await act(async () => finish({ id: 'a2' }));

    expect(stored().amigosDelDia.map((a: { id: string }) => a.id)).toEqual([
      'a1',
      'a2',
    ]);
  });

  it('registers a new friend with the local day in the evening', async () => {
    await open();
    jest.setSystemTime(new Date(`${MONDAY}T20:30:00`));
    press('Agregar Amigos');
    press('Agregar Nuevo');
    type('Nombre del amigo', 'Amigo Dos');
    await pressAndWait('Agregar');

    expect(addAmigo).toHaveBeenCalledWith(
      expect.objectContaining({ fechaRegistro: MONDAY })
    );
  });

  it('adds nobody when the new friend cannot be saved', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    (addAmigo as jest.Mock).mockRejectedValue(new Error('offline'));
    await open();
    press('Agregar Amigos');
    press('Agregar Nuevo');
    type('Nombre del amigo', 'Amigo Dos');
    await pressAndWait('Agregar');

    expect(toast.error).toHaveBeenCalledWith('Error al agregar amigo');
    expect(stored().amigosDelDia).toEqual([]);
  });
});

describe('restoration dialog', () => {
  const label = 'Hermanos en Restauración';

  it('adds from the list and a new one, then removes and clears', async () => {
    await open();
    pick(label, 'Restaurado Uno', 'hermanos en restauración');
    expect(stored().heRestauracionDelDia).toEqual([
      { id: 'h1', nombre: 'Restaurado Uno' },
    ]);

    press(`Agregar ${label}`);
    press('Agregar Nuevo');
    type('Nombre del hermano', 'Restaurado Dos');
    await pressAndWait('Agregar');

    expect(addHeRestauracion).toHaveBeenCalledWith({
      nombre: 'Restaurado Dos',
      telefono: '',
      notas: '',
      fechaRegistro: MONDAY,
    });
    expect(stored().heRestauracionDelDia).toEqual([
      { id: 'h1', nombre: 'Restaurado Uno' },
      { id: 'h2', nombre: 'Restaurado Dos' },
    ]);
    press('Volver');

    fireEvent.click(row('Restaurado Uno').getByRole('button'));
    expect(total()).toBe('1');
    clearAdded();
    expect(total()).toBe('0');
    expect(
      dialog().getByText('Restaurado Dos', { selector: 'h3' })
    ).toBeInTheDocument();
  });
});

describe('members dialog', () => {
  it('removes one and clears the category', async () => {
    await open();
    pick('Hermanos', 'Hermano Uno', 'hermanos');
    pick('Hermanos', 'Hermano Dos', 'hermanos');
    press('Agregar Hermanos');

    fireEvent.click(row('Hermano Uno').getByRole('button'));
    expect(total()).toBe('1');
    clearAdded();
    expect(total()).toBe('0');
  });
});

describe('visitors dialog', () => {
  it('adds with and without church, and removes one', async () => {
    await open();
    press('Agregar Hermanos Visitas');
    addVisitor('Visita Uno', 'Central');
    addVisitor('Visita Dos');

    expect(stored().hermanosVisitasDelDia).toEqual([
      {
        id: expect.stringMatching(/^hv-/),
        nombre: 'Visita Uno',
        iglesia: 'Central',
      },
      { id: expect.stringMatching(/^hv-/), nombre: 'Visita Dos' },
    ]);
    expect(dialog().getByText('IPUC: Central')).toBeInTheDocument();
    const card = dialog()
      .getByText('Visita Uno')
      .closest('div.justify-between');
    fireEvent.click(within(card as HTMLElement).getByRole('button'));
    expect(total()).toBe('1');
  });

  it('removes everyone on "Limpiar Todo"', async () => {
    await open();
    press('Agregar Hermanos Visitas');
    addVisitor('Visita Uno');
    addVisitor('Visita Dos');
    press('Limpiar Todo');

    expect(stored().hermanosVisitasDelDia).toEqual([]);
    expect(total()).toBe('0');
  });
});

describe('attendees list', () => {
  it('removes a person of every kind', async () => {
    await open();
    pick('Hermanos', 'Hermano Uno', 'hermanos');
    pick('Amigos', 'Amigo Uno', 'amigos');
    pick(
      'Hermanos en Restauración',
      'Restaurado Uno',
      'hermanos en restauración'
    );
    press('Agregar Hermanos Visitas');
    addVisitor('Visita Uno');
    press('Cerrar');

    press('Ver lista completa de asistentes');
    for (const nombre of [
      'Hermano Uno',
      'Amigo Uno',
      'Restaurado Uno',
      'Visita Uno',
    ]) {
      const card = dialog().getByText(nombre).closest('div.justify-between');
      fireEvent.click(within(card as HTMLElement).getByRole('button'));
      expect(dialog().queryByText(nombre)).not.toBeInTheDocument();
    }
    expect(total()).toBe('0');
  });
});

describe('consecutive service', () => {
  it('offers the first service as a base that is not offered again', async () => {
    await open(SUNDAY);
    pick('Hermanos', 'Hermano Uno', 'hermanos');
    pick('Amigos', 'Amigo Uno', 'amigos');
    pick(
      'Hermanos en Restauración',
      'Restaurado Uno',
      'hermanos en restauración'
    );
    await pressAndWait('Guardar conteo de asistencia');
    expect(screen.getByText('Servicio Consecutivo')).toBeInTheDocument();
    press('Sí, Continuar con Dominical');
    expect(screen.getByText(/Modo Consecutivo:/)).toBeInTheDocument();

    for (const [label, nombre] of [
      ['Hermanos', 'Hermano Uno'],
      ['Amigos', 'Amigo Uno'],
      ['Hermanos en Restauración', 'Restaurado Uno'],
    ]) {
      press(`Agregar ${label}`);
      expect(
        dialog().getByText('Base del servicio anterior (1)')
      ).toBeInTheDocument();
      expect(
        dialog().queryByText(nombre, { selector: 'h3' })
      ).not.toBeInTheDocument();
      closeDialog();
    }
  });

  it('shows the visitors of the first service, without removing them', async () => {
    await open(SUNDAY);
    press('Agregar Hermanos Visitas');
    addVisitor('Visita Uno', 'Central');
    press('Cerrar');
    await pressAndWait('Guardar conteo de asistencia');
    press('Sí, Continuar con Dominical');

    press('Agregar Hermanos Visitas');
    expect(
      dialog().getByText('Base del servicio anterior (1)')
    ).toBeInTheDocument();
    expect(dialog().getByText('Visita Uno')).toBeInTheDocument();
    expect(dialog().getByText('IPUC: Central')).toBeInTheDocument();
    expect(dialog().getByText('0 agregados')).toBeInTheDocument();
    expect(
      dialog().queryByRole('button', { name: 'Limpiar Todo' })
    ).not.toBeInTheDocument();

    addVisitor('Visita Dos');
    press('Limpiar Todo');
    expect(dialog().getByText('Visita Uno')).toBeInTheDocument();
    expect(total()).toBe('1');
  });
});

describe('date and service', () => {
  const setDate = (value: string) =>
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value } });

  it('follows the date until the usher chooses a service', async () => {
    await open();
    setDate('2026-03-05');
    expect(stored()).toMatchObject({
      fecha: '2026-03-05',
      tipoServicio: 'oracion',
      servicioElegidoManualmente: false,
    });

    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Servicio' }), {
      key: 'Enter',
    });
    fireEvent.click(screen.getByRole('option', { name: 'Misionero' }));
    setDate('2026-03-07');

    expect(stored()).toMatchObject({
      fecha: '2026-03-07',
      tipoServicio: 'misionero',
      servicioElegidoManualmente: true,
    });
  });
});

describe('leaving the page', () => {
  it('leaves the stored count as it was', async () => {
    const view = await open();
    press('Incrementar Hermanos');
    const before = localStorage.getItem('conteo-persistente');
    view.unmount();

    expect(localStorage.getItem('conteo-persistente')).toBe(before);
  });
});

describe('edit mode', () => {
  const getRecord = getHistorialRecordById as jest.Mock;

  it('goes back to the history when the record cannot be read', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    getRecord.mockRejectedValue(new Error('missing'));
    editId = 'r1';
    await open();
    await act(async () => {});

    expect(toast.error).toHaveBeenCalledWith(
      'Error al cargar el registro para edición'
    );
    expect(push).toHaveBeenCalledWith('/historial');
  });

  it('cancels only after the usher confirms', async () => {
    getRecord.mockResolvedValue({
      id: 'r1',
      fecha: MONDAY,
      servicio: 'Dominical',
      ujier: ['Ujier Uno'],
      hermanos: 2,
      hermanas: 0,
      ninos: 0,
      adolescentes: 0,
      amigos: 0,
    });
    editId = 'r1';
    await open();
    await screen.findByText('Modo Edición');

    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    press('Cancelar');
    expect(total()).toBe('2');
    expect(push).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    press('Cancelar');
    expect(total()).toBe('0');
    expect(push).toHaveBeenCalledWith('/historial');
  });
});
