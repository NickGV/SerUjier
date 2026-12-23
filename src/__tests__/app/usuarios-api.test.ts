/** @jest-environment node */
import bcrypt from 'bcryptjs';

let sessionUid: string | null = null;

jest.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (sessionUid ? { value: sessionUid } : undefined),
  }),
}));

jest.mock('@/shared/lib/firebase-admin', () => ({
  adminAuth: {
    verifySessionCookie: async (uid: string) => ({ uid, inicioSesion: 1000 }),
  },
  adminDb: jest.requireActual('@/test-utils/fake-firestore').createFakeDb(),
}));

import { POST } from '@/app/api/usuarios/route';
import { DELETE, PATCH } from '@/app/api/usuarios/[id]/route';
import { PUT } from '@/app/api/usuarios/[id]/permisos/route';
import { adminDb } from '@/shared/lib/firebase-admin';
import { ALL_PERMISSIONS } from '@/shared/types/permisos';
import type { FakeDb } from '@/test-utils/fake-firestore';

const { store } = adminDb as unknown as FakeDb;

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
const opens = (id: string, password: string) =>
  bcrypt.compareSync(
    password,
    (store.get(`credenciales/${id}`)?.hash as string) ?? ''
  );

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  store.clear();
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
  it('creates an active user and keeps the hash apart', async () => {
    const res = await create({ nombre: ' Eva ', password: 'p1', rol: 'admin' });

    expect(res.status).toBe(201);
    const { id } = await res.json();
    expect(stored(id)).toEqual({
      nombre: 'Eva',
      rol: 'admin',
      activo: true,
      fechaCreacion: expect.any(String),
    });
    expect(opens(id, 'p1')).toBe(true);
  });

  it('lets a manager create an ujier but not a higher role', async () => {
    sessionUid = 'manager';

    const { size } = store;
    const data = { nombre: 'Eva', password: 'p1' };
    expect((await create({ ...data, rol: 'directiva' })).status).toBe(403);
    expect((await create({ ...data, rol: 'admin' })).status).toBe(403);
    expect(store.size).toBe(size);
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
    const { size } = store;

    expect((await create(body)).status).toBe(400);
    expect(store.size).toBe(size);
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

  it('hashes a new password, without the spaces the login ignores', async () => {
    expect((await update('plain', { password: ' nueva ' })).status).toBe(200);
    expect(opens('plain', 'nueva')).toBe(true);
    expect(stored('plain')).not.toHaveProperty('password');
  });

  it('ends the sessions started before a new password', async () => {
    sessionUid = 'manager';
    expect((await update('plain', { nombre: 'P' })).status).toBe(200);

    sessionUid = 'root';
    const before = Date.now();
    await update('manager', { password: 'nueva' });
    expect(stored('manager')?.sesionesDesde).toBeGreaterThanOrEqual(before);

    sessionUid = 'manager';
    expect((await update('plain', { nombre: 'Q' })).status).toBe(401);
  });

  it('lets in a user who was blocked for too many attempts', async () => {
    store.set('intentosLogin/plain', { total: 50 });

    await update('plain', { nombre: 'x' });
    expect(store.has('intentosLogin/plain')).toBe(true);
    await update('plain', { password: 'nueva' });
    expect(store.has('intentosLogin/plain')).toBe(false);
  });

  it('keeps the sessions after any other change', async () => {
    await update('plain', { nombre: 'x', rol: 'directiva', activo: false });

    expect(stored('plain')).not.toHaveProperty('sesionesDesde');
  });

  it('activates a user that had no status', async () => {
    store.set('usuarios/old', { nombre: 'old', rol: 'ujier' });

    expect((await update('old', { activo: true })).status).toBe(200);
    expect(stored('old')?.activo).toBe(true);
  });

  it('stores the role of a user that had none', async () => {
    store.set('usuarios/old', { nombre: 'old', activo: true });

    expect((await update('old', { rol: 'ujier' })).status).toBe(200);
    expect(stored('old')?.rol).toBe('ujier');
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

  it('does not let an ujier set the password of a higher role', async () => {
    user('lead', 'ujier', ['usuarios.edit']);
    user('board', 'directiva');
    sessionUid = 'lead';

    expect((await update('board', { password: 'x' })).status).toBe(403);
    expect(stored('board')?.password).toBe('old-hash');
    expect((await update('plain', { password: 'x' })).status).toBe(200);
  });

  it('lets an admin set the password of any role', async () => {
    user('root2', 'admin');

    for (const id of ['root2', 'manager', 'stronger']) {
      expect((await update(id, { password: 'x' })).status).toBe(200);
    }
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

describe('repeated names', () => {
  // The login finds the account by name
  it('are refused when creating or renaming', async () => {
    const { size } = store;

    const created = await create({
      nombre: ' root ',
      password: 'p',
      rol: 'ujier',
    });
    expect(created.status).toBe(409);
    expect(store.size).toBe(size);
    expect((await update('plain', { nombre: 'root' })).status).toBe(409);
    expect(stored('plain')?.nombre).toBe('plain');
  });

  it('do not block other changes of users who already share one', async () => {
    store.set('usuarios/twin', { ...stored('plain') });

    const res = await update('twin', { nombre: 'plain', activo: false });

    expect(res.status).toBe(200);
    expect(stored('twin')?.activo).toBe(false);
  });
});

describe('DELETE /api/usuarios/[id]', () => {
  it('lets a manager delete an ujier but not an admin', async () => {
    sessionUid = 'manager';

    expect((await remove('root')).status).toBe(403);
    expect(stored('root')).toBeDefined();
    store.set('credenciales/plain', { hash: 'x' });
    expect((await remove('plain')).status).toBe(200);
    expect(stored('plain')).toBeUndefined();
    expect(store.has('credenciales/plain')).toBe(false);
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
