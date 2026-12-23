import * as data from '@/shared/firebase';

type Fields = Record<string, unknown>;
const stored = new Map<string, Fields>();
const calls: unknown[][] = [];

jest.mock('firebase/firestore', () => {
  const snapshot = (path: string) => ({
    id: path.split('/')[1],
    exists: () => stored.has(path),
    data: () => stored.get(path),
  });
  return {
    ...jest.requireActual('firebase/firestore'),
    collection: (_db: unknown, name: string) => ({ name }),
    doc: (_db: unknown, name: string, id: string) => `${name}/${id}`,
    orderBy: (...order: unknown[]) => order,
    where: (...condition: unknown[]) => condition,
    limit: (max: number) => ['limit', max],
    query: ({ name }: { name: string }, ...parts: unknown[][]) => ({
      name,
      order: parts.flat(),
    }),
    getDocs: async ({ name, order }: { name: string; order?: unknown[] }) => {
      calls.push(['list', name, ...(order ?? [])]);
      const paths = [...stored.keys()].filter((p) => p.startsWith(`${name}/`));
      return { docs: paths.map(snapshot) };
    },
    getDoc: async (path: string) => snapshot(path),
    addDoc: async ({ name }: { name: string }, fields: Fields) => {
      calls.push(['add', name, fields]);
      return { id: 'new', path: `${name}/new` };
    },
    updateDoc: async (path: string, fields: Fields) =>
      void calls.push(['update', path, fields]),
    deleteDoc: async (path: string) => void calls.push(['delete', path]),
  };
});

const conteo = {
  fecha: '2026-03-01',
  servicio: 'Dominical',
  ujier: ['Ana'],
  hermanos: 1,
  hermanas: 0,
  ninos: 0,
  adolescentes: 0,
  amigos: 0,
  total: 1,
};

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  stored.clear();
  calls.length = 0;
});

describe.each([
  ['amigos', data.fetchAmigos, []],
  ['miembros', data.fetchMiembros, ['nombre', 'asc']],
  ['heRestauracion', data.fetchHeRestauracion, []],
  ['historial', data.fetchHistorial, ['fecha', 'desc']],
  ['usuarios', data.fetchUsuarios, ['nombre', 'asc']],
])('the list of %s', (name, list, order) => {
  it('has every document with its id, in the same order as always', async () => {
    stored.set(`${name}/a`, { nombre: 'Eva' });
    stored.set(`${name}/b`, { nombre: 'Luz' });
    stored.set('other/c', { nombre: 'Otra' });

    expect(await list()).toMatchObject([
      { id: 'a', nombre: 'Eva' },
      { id: 'b', nombre: 'Luz' },
    ]);
    expect(calls).toEqual([['list', name, ...order]]);
  });
});

describe('the records of a period', () => {
  const order = ['list', 'historial', 'fecha', 'desc'];

  it('only asks for that period', async () => {
    await data.fetchHistorialBetween('2026-01-01');
    await data.fetchHistorialBetween('2026-01-01', '2026-02-01');
    const from = ['fecha', '>=', '2026-01-01'];
    expect(calls).toEqual([
      [...order, ...from],
      [...order, ...from, 'fecha', '<', '2026-02-01'],
    ]);
  });

  it('finds the date of the record before it with one read', async () => {
    expect(await data.fetchPreviousFecha('2026-04-01')).toBeNull();
    stored.set('historial/a', conteo);
    expect(await data.fetchPreviousFecha('2026-04-01')).toBe('2026-03-01');
    expect(calls[1]).toEqual([
      ...order,
      'fecha',
      '<',
      '2026-04-01',
      'limit',
      1,
    ]);
  });
});

describe.each([
  ['amigos', data.getAmigoById, 'Amigo no encontrado'],
  ['miembros', data.getMiembroById, 'Miembro no encontrado'],
  [
    'historial',
    data.getHistorialRecordById,
    'Registro de historial no encontrado',
  ],
  ['usuarios', data.getUsuarioById, 'Usuario no encontrado'],
])('one of %s', (name, get, missing) => {
  it('is returned with its id, or refused when it does not exist', async () => {
    stored.set(`${name}/a`, { nombre: 'Eva' });

    expect(await get('a')).toMatchObject({ id: 'a', nombre: 'Eva' });
    await expect(get('z')).rejects.toThrow(missing);
  });
});

describe('writing', () => {
  it('leaves the empty fields out of a new amigo or person in restoration', async () => {
    const fields = { nombre: 'Eva', telefono: '', notas: undefined };
    const saved = { nombre: 'Eva' };

    expect(await data.addAmigo({ ...fields, migratedFrom: null })).toEqual({
      id: 'new',
    });
    expect(
      await data.addHeRestauracion({ ...fields, fechaRegistro: '' })
    ).toEqual({ id: 'new' });
    expect(calls).toEqual([
      ['add', 'amigos', saved],
      ['add', 'heRestauracion', saved],
    ]);
  });

  it('empties the fields of an amigo, and writes nothing without changes', async () => {
    await data.updateAmigo('a', { telefono: '', notas: undefined });
    await data.updateAmigo('a', { notas: undefined });

    expect(calls).toEqual([['update', 'amigos/a', { telefono: '' }]]);
  });

  it('stores miembros and counts as they come', async () => {
    const miembro = {
      nombre: 'Eva',
      categoria: 'hermana' as const,
      telefono: '',
      esMiembro: true,
    };
    await data.addMiembro(miembro);
    await data.updateMiembro('m', { telefono: '' });
    expect(await data.saveConteo(conteo)).toEqual({ id: 'new' });
    await data.updateHistorialRecord('h', { total: 0 });

    expect(calls).toEqual([
      ['add', 'miembros', miembro],
      ['update', 'miembros/m', { telefono: '' }],
      ['add', 'historial', conteo],
      ['update', 'historial/h', { total: 0 }],
    ]);
  });

  it('deletes only the document asked for', async () => {
    await data.deleteAmigo('a');
    await data.deleteMiembro('m');
    await data.deleteHistorialRecord('h');

    expect(calls).toEqual([
      ['delete', 'amigos/a'],
      ['delete', 'miembros/m'],
      ['delete', 'historial/h'],
    ]);
  });
});
