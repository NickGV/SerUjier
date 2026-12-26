import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { toast } from 'sonner';
import ConteoPage from '@/features/asistencia/pages/ConteoPage';
import { servicios } from '@/features/asistencia/constants';
import {
  getHistorialRecordById,
  saveConteo,
  updateHistorialRecord,
  type HistorialRecord,
} from '@/shared/firebase';

let editId: string | null = null;
let user: { id: string; nombre: string } | null;
const push = jest.fn();
const router = { push };

jest.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(editId ? { editId } : {}),
}));

jest.mock('@/shared/contexts/user-context', () => ({
  useUser: () => ({ user }),
}));

jest.mock('@/shared/firebase', () => ({
  addAmigo: jest.fn(),
  fetchAmigos: async () => [{ id: 'a1', nombre: 'Amigo Uno' }],
  addHeRestauracion: jest.fn(),
  fetchHeRestauracion: async () => [],
  fetchMiembros: async () => [
    { id: 'm1', nombre: 'Hermano Uno', categoria: 'hermano' },
    { id: 'm2', nombre: 'Hermano Dos', categoria: 'hermano' },
    { id: 'm3', nombre: 'Hermana Uno', categoria: 'hermana' },
  ],
  fetchUsuarios: async () => [{ id: 'u1', nombre: 'Ujier Uno', activo: true }],
  getHistorialRecordById: jest.fn(),
  saveConteo: jest.fn(),
  updateHistorialRecord: jest.fn(),
}));

const save = saveConteo as jest.Mock;
const update = updateHistorialRecord as jest.Mock;
const getRecord = getHistorialRecordById as jest.Mock;

const SUNDAY = '2026-03-01';
const MONDAY = '2026-03-02';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp, times = 1) => {
  for (let i = 0; i < times; i++) fireEvent.click(button(name));
};
const pressAndWait = async (name: string | RegExp) => {
  await act(async () => press(name));
};
const total = () =>
  screen.getByText('Total de Asistentes').previousElementSibling?.textContent;

async function open(date = MONDAY) {
  jest.setSystemTime(new Date(`${date}T10:00:00`));
  const view = render(<ConteoPage />);
  await screen.findByText('Total de Asistentes');
  return view;
}

function addFromList(label: string, nombre: string, itemsName: string) {
  press(`Agregar ${label}`);
  const dialog = within(screen.getByRole('dialog'));
  fireEvent.click(dialog.getByText(nombre));
  fireEvent.click(
    dialog.getByRole('button', { name: `Agregar 1 ${itemsName}` })
  );
  const close = screen.queryByRole('button', { name: 'Close' });
  if (close) fireEvent.click(close);
}

function addVisitor(nombre: string) {
  press('Agregar Hermanos Visitas');
  press('Agregar Hermano Visita');
  fireEvent.change(
    screen.getByPlaceholderText('Nombre del hermano visitante'),
    { target: { value: nombre } }
  );
  press('Agregar');
  press('Cerrar');
}

function multipleCount(hermanos: string, hermanas: string) {
  press('Conteo Múltiple');
  const dialog = within(screen.getByRole('dialog'));
  const inputs = dialog.getAllByPlaceholderText('0');
  fireEvent.change(inputs[0], { target: { value: hermanos } });
  fireEvent.change(inputs[1], { target: { value: hermanas } });
  fireEvent.click(dialog.getByRole('button', { name: 'Agregar' }));
}

const attendees = () =>
  screen
    .queryByRole('button', { name: 'Ver lista completa de asistentes' })
    ?.textContent?.replace('Ver Lista de Asistentes', '');

function setCounter(label: string, value: string) {
  press(`Editar ${label}`);
  fireEvent.change(
    screen.getByRole('spinbutton', { name: `Editar ${label}` }),
    {
      target: { value },
    }
  );
  press('Guardar cambios');
}

const emptyLists = {
  amigosAsistieron: [],
  miembrosAsistieron: {
    hermanos: [],
    hermanas: [],
    ninos: [],
    adolescentes: [],
    heRestauracion: [],
  },
  hermanosVisitasAsistieron: [],
};

const record = (changes: Partial<HistorialRecord> = {}): HistorialRecord => ({
  id: 'r1',
  fecha: '2026-02-10',
  servicio: 'Dominical',
  ujier: ['Ujier Dos', 'Ujier Tres'],
  hermanos: 3,
  hermanas: 1,
  ninos: 0,
  adolescentes: 0,
  amigos: 1,
  heRestauracion: 0,
  hermanosVisitas: 2,
  total: 7,
  amigosAsistieron: [{ id: 'a1', nombre: 'Amigo Uno' }],
  miembrosAsistieron: {
    ...emptyLists.miembrosAsistieron,
    hermanos: [{ id: 'm1', nombre: 'Hermano Uno' }],
  },
  hermanosVisitasAsistieron: [
    { id: 'v1', nombre: 'Visita Uno', iglesia: 'Central' },
  ],
  ...changes,
});

beforeEach(() => {
  jest.useFakeTimers({ advanceTimers: true });
  jest.clearAllMocks();
  localStorage.clear();
  editId = null;
  user = { id: 'u1', nombre: 'Ujier Uno' };
  save.mockResolvedValue({ id: 'new' });
  update.mockResolvedValue(undefined);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('counting', () => {
  it('adds counters and people by name, and saves what the screen shows', async () => {
    await open();
    press('Incrementar Hermanos', 3);
    press('Decrementar Hermanos');
    setCounter('Niños', '4');
    addFromList('Hermanos', 'Hermano Uno', 'hermanos');
    addFromList('Amigos', 'Amigo Uno', 'amigos');

    expect(total()).toBe('8');
    await pressAndWait('Guardar conteo de asistencia');

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({
      fecha: MONDAY,
      servicio: 'Dominical',
      ujier: ['Ujier Uno'],
      hermanos: 3,
      hermanas: 0,
      ninos: 4,
      adolescentes: 0,
      amigos: 1,
      heRestauracion: 0,
      hermanosVisitas: 0,
      total: 8,
      ...emptyLists,
      amigosAsistieron: [{ id: 'a1', nombre: 'Amigo Uno' }],
      miembrosAsistieron: {
        ...emptyLists.miembrosAsistieron,
        hermanos: [{ id: 'm1', nombre: 'Hermano Uno' }],
      },
    });
    expect(total()).toBe('0');
  });

  it('adds a multiple count to what was already counted', async () => {
    await open();
    press('Incrementar Hermanos', 2);
    multipleCount('10', '5');

    expect(total()).toBe('17');
  });

  it('never goes below zero', async () => {
    await open();
    press('Decrementar Hermanos');
    expect(total()).toBe('0');

    setCounter('Hermanas', '-5');
    expect(total()).toBe('0');

    multipleCount('-3', '4');
    expect(total()).toBe('4');
  });

  it('saves nothing without an usher', async () => {
    user = null;
    await open();
    press('Incrementar Hermanos');
    await pressAndWait('Guardar conteo de asistencia');

    expect(save).not.toHaveBeenCalled();
    expect(toast.info).toHaveBeenCalledWith(
      'Por favor seleccione al menos un ujier'
    );
    expect(total()).toBe('1');
  });

  it('lists everyone added by name, visitors included', async () => {
    await open();
    addVisitor('Visita Uno');
    expect(attendees()).toBe('1');

    addFromList('Hermanos', 'Hermano Uno', 'hermanos');
    expect(attendees()).toBe('2');
  });

  it('keeps the count when saving fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    save.mockRejectedValueOnce(new Error('offline'));
    await open();
    press('Incrementar Hermanos', 2);
    await pressAndWait('Guardar conteo de asistencia');

    expect(toast.error).toHaveBeenCalledWith(
      'Error al guardar el conteo. Intente nuevamente.'
    );
    expect(total()).toBe('2');

    await pressAndWait('Guardar conteo de asistencia');
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({ total: 2 })
    );
    expect(total()).toBe('0');
  });
});

describe('a count that is not saved yet', () => {
  it('is still there when the page opens again on the same day', async () => {
    const view = await open();
    press('Incrementar Hermanos', 2);
    addFromList('Hermanas', 'Hermana Uno', 'hermanas');
    view.unmount();

    await open();
    expect(total()).toBe('3');
  });

  it('starts again on another day', async () => {
    const view = await open(MONDAY);
    press('Incrementar Hermanos', 2);
    view.unmount();

    await open('2026-03-03');
    expect(total()).toBe('0');
  });
});

describe('two services in a row', () => {
  async function saveEvangelismo() {
    await open(SUNDAY);
    press('Incrementar Hermanos', 2);
    addFromList('Hermanos', 'Hermano Uno', 'hermanos');
    await pressAndWait('Guardar conteo de asistencia');
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        servicio: 'Evangelismo',
        hermanos: 3,
        total: 3,
      })
    );
  }

  it('adds the first service to the Sunday one', async () => {
    await saveEvangelismo();
    press('Sí, Continuar con Dominical');
    expect(total()).toBe('3');

    press('Incrementar Hermanos');
    addFromList('Hermanos', 'Hermano Dos', 'hermanos');
    addFromList('Hermanas', 'Hermana Uno', 'hermanas');
    expect(total()).toBe('6');
    await pressAndWait('Guardar conteo de asistencia');

    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fecha: SUNDAY,
        servicio: 'Dominical',
        hermanos: 5,
        hermanas: 1,
        total: 6,
        miembrosAsistieron: {
          ...emptyLists.miembrosAsistieron,
          hermanos: [
            { id: 'm1', nombre: 'Hermano Uno' },
            { id: 'm2', nombre: 'Hermano Dos' },
          ],
          hermanas: [{ id: 'm3', nombre: 'Hermana Uno' }],
        },
      })
    );
    expect(total()).toBe('0');
  });

  it('lists the visitors of the first service too', async () => {
    await open(SUNDAY);
    addVisitor('Visita Uno');
    await pressAndWait('Guardar conteo de asistencia');
    press('Sí, Continuar con Dominical');

    expect(attendees()).toBe('1');
    press('Ver lista completa de asistentes');
    expect(screen.getByText('Visita Uno')).toBeInTheDocument();
  });

  it('starts from zero when the usher does not continue', async () => {
    await saveEvangelismo();
    press('No, Solo Evangelismo');

    expect(total()).toBe('0');
    expect(save).toHaveBeenCalledTimes(1);
  });
});

describe('editing a saved record', () => {
  async function openRecord(changes: Partial<HistorialRecord> = {}) {
    editId = 'r1';
    getRecord.mockResolvedValue(record(changes));
    await open();
    await screen.findByRole('button', { name: 'Actualizar registro' });
  }

  it('changes only what was edited', async () => {
    await openRecord();
    expect(total()).toBe('7');
    press('Incrementar Niños');
    await pressAndWait('Actualizar registro');

    const { id, ...saved } = record({ ninos: 1, total: 8 });
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith(id, saved);
    expect(save).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith('/historial');
  });

  it('keeps the friends of a record saved before they were called that', async () => {
    const legacy = {
      amigos: undefined,
      amigosAsistieron: undefined,
      simpatizantes: 2,
      simpatizantesAsistieron: [{ id: 'a1', nombre: 'Amigo Uno' }],
      total: 8,
    } as unknown as Partial<HistorialRecord>;
    await openRecord(legacy);
    expect(total()).toBe('8');
    await pressAndWait('Actualizar registro');

    expect(update).toHaveBeenCalledWith(
      'r1',
      expect.objectContaining({
        amigos: 2,
        amigosAsistieron: [{ id: 'a1', nombre: 'Amigo Uno' }],
        total: 8,
      })
    );
  });

  it('is over once it is saved', async () => {
    await openRecord({ fecha: MONDAY });
    await pressAndWait('Actualizar registro');

    expect(getRecord).toHaveBeenCalledTimes(1);
    expect(total()).toBe('0');
    expect(button('Guardar conteo de asistencia')).toBeInTheDocument();
  });

  it('opens the record that was asked for, not an earlier unsaved edit', async () => {
    editId = 'r1';
    getRecord.mockResolvedValue(record({ fecha: MONDAY }));
    const view = await open();
    await screen.findByRole('button', { name: 'Actualizar registro' });
    view.unmount();

    editId = 'r2';
    getRecord.mockResolvedValue(record({ id: 'r2', hermanos: 20, total: 24 }));
    await open();
    await act(async () => {});
    expect(total()).toBe('24');
    await pressAndWait('Actualizar registro');
    expect(update).toHaveBeenCalledWith(
      'r2',
      expect.objectContaining({ hermanos: 20, total: 24 })
    );
  });

  it('keeps unsaved changes when the page is reloaded', async () => {
    editId = 'r1';
    getRecord.mockResolvedValue(record({ fecha: MONDAY }));
    const view = await open();
    await screen.findByRole('button', { name: 'Actualizar registro' });
    press('Incrementar Niños');
    view.unmount();

    await open();
    await act(async () => {});
    expect(total()).toBe('8');
  });

  it.each([...servicios.map((s) => s.label), 'Vigilia Especial'])(
    'keeps the service name "%s"',
    async (servicio) => {
      await openRecord({ servicio });
      await pressAndWait('Actualizar registro');

      expect(update.mock.calls[0][1].servicio).toBe(servicio);
    }
  );

  it('gives back the name to a record saved in lower case', async () => {
    await openRecord({ servicio: 'oración y enseñanza' });
    await pressAndWait('Actualizar registro');

    expect(update.mock.calls[0][1].servicio).toBe('Oración y Enseñanza');
  });

  it('keeps the changes on screen when the update fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    update.mockRejectedValueOnce(new Error('offline'));
    await openRecord();
    press('Incrementar Niños');
    await pressAndWait('Actualizar registro');

    expect(total()).toBe('8');
    expect(push).not.toHaveBeenCalled();
  });
});
