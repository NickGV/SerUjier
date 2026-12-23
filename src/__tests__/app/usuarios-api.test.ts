/** @jest-environment node */
import bcrypt from 'bcryptjs';

type Data = Record<string, unknown>;
const store = new Map<string, Data>();
const revoked: string[] = [];
let sessionUid: string | null = null;

const mockDoc = (path: string) => ({
  id: path.split('/')[1],
  get: async () => ({ exists: store.has(path), data: () => store.get(path) }),
  set: async (data: Data) => void store.set(path, data),
  update: async (data: Data) =>
    void store.set(path, { ...store.get(path), ...data }),
  delete: async () => void store.delete(path),
});

jest.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (sessionUid ? { value: sessionUid } : undefined),
  }),
}));

jest.mock('@/shared/lib/firebase-admin', () => ({
  adminAuth: {
    verifySessionCookie: async (uid: string) => ({ uid }),
    revokeRefreshTokens: async (uid: string) => {
      if (uid === 'never-signed-in') {
        throw Object.assign(new Error('x'), { code: 'auth/user-not-found' });
      }
      revoked.push(uid);
    },
  },
  adminDb: {
    collection: (name: string) => ({
      doc: (id: string) => mockDoc(`${name}/${id}`),
      add: async (data: Data) => {
        store.set(`${name}/new-id`, data);
        return { id: 'new-id' };
      },
    }),
  },
}));

import { POST } from '@/app/api/usuarios/route';
import { DELETE, PATCH } from '@/app/api/usuarios/[id]/route';
import { PUT } from '@/app/api/usuarios/[id]/permisos/route';
import { ALL_PERMISSIONS } from '@/shared/types/permisos';

const request = (method: string, body?: unknown) =>
  new Request('http://localhost/api/usuarios', {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const at = (id: string) => ({ params: Promise.resolve({ id }) });

const create = (body: unknown) => POST(request('POST', body));
const update = (id: string, body: unknown) =>
  PATCH(request('PATCH', body), at(id));
const remove = (id: string) => DELETE(request('DELETE'), at(id));
const setPermisos = (id: string, permisos: unknown) =>
  PUT(request('PUT', { permisos }), at(id));

const user = (id: string, rol: string, permisos: string[] = []) => {
  store.set(`usuarios/${id}`, {
    nombre: id,
    rol,
    activo: true,
    password: 'old-hash',
  });
  store.set(`permisos/${id}`, { userId: id, permisos });
};
const stored = (id: string) => store.get(`usuarios/${id}`);

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  store.clear();
  revoked.length = 0;
  user('root', 'admin');
  user('manager', 'directiva', [
    'usuarios.create',
    'usuarios.edit',
    'usuarios.delete',
    'usuarios.activate',
  ]);
  user('plain', 'ujier');
  user('stronger', 'ujier', ['historial.delete']);
  sessionUid = 'root';
});

describe('access', () => {
  const calls: [string, () => Promise<Response>][] = [
    ['create', () => create({ nombre: 'N', password: 'p', rol: 'ujier' })],
    ['update', () => update('plain', { nombre: 'Nuevo' })],
    ['delete', () => remove('plain')],
    ['set permissions', () => setPermisos('plain', ['amigos.view'])],
  ];

  it.each(calls)('refuses to %s without a session', async (_name, call) => {
    sessionUid = null;
    const before = structuredClone([...store]);

    expect((await call()).status).toBe(401);
    expect([...store]).toEqual(before);
  });

  it.each(calls)('refuses to %s without the permission', async (_n, call) => {
    sessionUid = 'plain';
    const before = structuredClone([...store]);

    expect((await call()).status).toBe(403);
    expect([...store]).toEqual(before);
  });
});

describe('POST /api/usuarios', () => {
  it('creates an active user with a bcrypt hash', async () => {
    const res = await create({ nombre: ' Eva ', password: 'p1', rol: 'admin' });

    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ id: 'new-id' });
    expect(stored('new-id')).toEqual({
      nombre: 'Eva',
      rol: 'admin',
      activo: true,
      fechaCreacion: expect.any(String),
      password: expect.stringMatching(/^\$2/),
    });
    expect(bcrypt.compareSync('p1', stored('new-id')?.password as string)).toBe(
      true
    );
  });

  it('lets a manager create an ujier but not a higher role', async () => {
    sessionUid = 'manager';

    const data = { nombre: 'Eva', password: 'p1' };
    expect((await create({ ...data, rol: 'directiva' })).status).toBe(403);
    expect((await create({ ...data, rol: 'admin' })).status).toBe(403);
    expect(stored('new-id')).toBeUndefined();
    expect((await create({ ...data, rol: 'ujier' })).status).toBe(201);
  });

  it.each([
    [{ password: 'p', rol: 'ujier' }],
    [{ nombre: '  ', password: 'p', rol: 'ujier' }],
    [{ nombre: 'Eva', password: '', rol: 'ujier' }],
    [{ nombre: 'Eva', password: { $ne: 1 }, rol: 'ujier' }],
    [{ nombre: 'Eva', password: 'p', rol: 'root' }],
    [null],
  ])('rejects the invalid body %j', async (body) => {
    expect((await create(body)).status).toBe(400);
    expect(stored('new-id')).toBeUndefined();
  });
});

describe('PATCH /api/usuarios/[id]', () => {
  it('lets an admin change every field and ignores unknown ones', async () => {
    const res = await update('plain', {
      nombre: 'Nuevo',
      rol: 'directiva',
      activo: false,
      fechaCreacion: 'x',
      permisos: ['usuarios.edit'],
    });

    expect(res.status).toBe(200);
    expect(stored('plain')).toEqual({
      nombre: 'Nuevo',
      rol: 'directiva',
      activo: false,
      password: 'old-hash',
    });
  });

  it.each([
    ['the password', { password: 'x' }, ['plain']],
    ['the role', { rol: 'directiva' }, ['plain']],
    ['the status to inactive', { activo: false }, ['plain']],
    ['only the name', { nombre: 'x' }, []],
    ['nothing', { rol: 'ujier', activo: true }, []],
  ])('after changing %s, ends the right sessions', async (_n, body, ended) => {
    expect((await update('plain', body)).status).toBe(200);
    expect(revoked).toEqual(ended);
  });

  it('keeps the password exactly as typed', async () => {
    await update('plain', { password: ' con espacios ' });

    expect(
      bcrypt.compareSync(' con espacios ', stored('plain')?.password as string)
    ).toBe(true);
  });

  it('hashes a new password', async () => {
    expect((await update('plain', { password: 'nueva' })).status).toBe(200);
    expect(
      bcrypt.compareSync('nueva', stored('plain')?.password as string)
    ).toBe(true);
  });

  it('changes the password of a user who never signed in', async () => {
    user('never-signed-in', 'ujier');

    expect((await update('never-signed-in', { password: 'n' })).status).toBe(
      200
    );
  });

  it('lets a manager edit an ujier, sending the role unchanged', async () => {
    sessionUid = 'manager';

    const res = await update('plain', {
      nombre: 'Nuevo',
      rol: 'ujier',
      activo: true,
    });

    expect(res.status).toBe(200);
    expect(stored('plain')?.nombre).toBe('Nuevo');
  });

  it('lets a manager rename or deactivate someone with more permissions', async () => {
    sessionUid = 'manager';

    const res = await update('stronger', { nombre: 'Otro', activo: false });

    expect(res.status).toBe(200);
    expect(stored('stronger')).toMatchObject({ nombre: 'Otro', activo: false });
  });

  it('protects admins from a non-admin holding every permission', async () => {
    user('full', 'directiva', [...ALL_PERMISSIONS]);
    sessionUid = 'full';
    const before = stored('root');

    expect((await update('root', { password: 'x' })).status).toBe(403);
    expect((await update('root', { nombre: 'x' })).status).toBe(403);
    expect((await update('root', { activo: false })).status).toBe(403);
    expect((await remove('root')).status).toBe(403);
    expect(stored('root')).toEqual(before);
  });

  it.each([
    ['change a role', 'plain', { rol: 'directiva' }],
    ['promote itself', 'manager', { rol: 'admin' }],
    ['set the password of an admin', 'root', { password: 'x' }],
    ['rename an admin', 'root', { nombre: 'x' }],
    [
      'set the password of someone with more permissions',
      'stronger',
      { password: 'x' },
    ],
  ])('does not let a manager %s', async (_case, id, body) => {
    sessionUid = 'manager';
    const before = stored(id);

    expect((await update(id, body)).status).toBe(403);
    expect(stored(id)).toEqual(before);
    expect(revoked).toEqual([]);
  });

  it('needs the activate permission to change the status', async () => {
    user('editor', 'directiva', ['usuarios.edit']);
    user('activator', 'directiva', ['usuarios.activate']);
    user('other-board', 'directiva');

    sessionUid = 'editor';
    expect((await update('plain', { activo: false })).status).toBe(403);
    sessionUid = 'activator';
    expect((await update('plain', { nombre: 'x' })).status).toBe(403);
    expect((await update('other-board', { activo: false })).status).toBe(403);
    expect((await update('plain', { activo: false })).status).toBe(200);
    expect(stored('plain')).toMatchObject({ nombre: 'plain', activo: false });
  });

  it.each([
    [{ rol: 'root' }],
    [{ activo: 'no' }],
    [{ nombre: '' }],
    [{ password: 5 }],
    [[]],
  ])('rejects the invalid body %j', async (body) => {
    expect((await update('plain', body)).status).toBe(400);
  });

  it('answers 404 for a user that does not exist', async () => {
    expect((await update('ghost', { nombre: 'x' })).status).toBe(404);
    expect(stored('ghost')).toBeUndefined();
  });
});

describe('DELETE /api/usuarios/[id]', () => {
  it('lets a manager delete an ujier but not an admin', async () => {
    sessionUid = 'manager';

    expect((await remove('root')).status).toBe(403);
    expect(stored('root')).toBeDefined();
    expect(revoked).toEqual([]);
    expect((await remove('plain')).status).toBe(200);
    expect(stored('plain')).toBeUndefined();
    expect(revoked).toEqual(['plain']);
  });

  it('answers 404 for a user that does not exist', async () => {
    expect((await remove('ghost')).status).toBe(404);
  });
});

describe('PUT /api/usuarios/[id]/permisos', () => {
  it('stores the permissions and who set them', async () => {
    const res = await setPermisos('plain', ['amigos.view', 'amigos.view']);

    expect(res.status).toBe(200);
    expect(store.get('permisos/plain')).toEqual({
      userId: 'plain',
      permisos: ['amigos.view'],
      updatedAt: expect.any(String),
      updatedBy: 'root',
    });
  });

  it('is only for admins', async () => {
    sessionUid = 'manager';

    expect((await setPermisos('manager', ['historial.view'])).status).toBe(403);
  });

  it.each([[['amigos.fly']], ['amigos.view'], [undefined]])(
    'rejects the invalid list %j',
    async (permisos) => {
      expect((await setPermisos('plain', permisos)).status).toBe(400);
    }
  );

  it('answers 404 for a user that does not exist', async () => {
    expect((await setPermisos('ghost', [])).status).toBe(404);
    expect(store.has('permisos/ghost')).toBe(false);
  });
});
