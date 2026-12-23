/** @jest-environment node */
import bcrypt from 'bcryptjs';

const cookieJar = new Map<string, string>();

const mockAuth = {
  createCustomToken: jest.fn(async (uid: string) => `custom:${uid}`),
  createSessionCookie: jest.fn(async (idToken: string) => `signed:${idToken}`),
  verifyIdToken: jest.fn(),
  verifySessionCookie: jest.fn(),
};

jest.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined,
  }),
}));

jest.mock('@/shared/lib/firebase-admin', () => ({
  get adminAuth() {
    return mockAuth;
  },
  adminDb: jest.requireActual('@/test-utils/fake-firestore').createFakeDb(),
}));

import { GET as checkSession } from '@/app/api/auth/check-session/route';
import {
  DELETE as deleteSession,
  POST as postSession,
} from '@/app/api/auth/session/route';
import {
  GET as listUsers,
  POST as login,
} from '@/app/api/auth/usuarios-login/route';
import { adminDb } from '@/shared/lib/firebase-admin';
import type { FakeDb } from '@/test-utils/fake-firestore';

const { store } = adminDb as unknown as FakeDb;
const usuarios = {
  get: (id: string) => store.get(`usuarios/${id}`),
  set: (id: string, data: Record<string, unknown>) =>
    store.set(`usuarios/${id}`, data),
};

const post = (body: unknown, address = '10.0.0.1') =>
  new Request('http://localhost/api', {
    method: 'POST',
    headers: { 'x-forwarded-for': address },
    body: JSON.stringify(body),
  });

const nowInSeconds = () => Math.floor(Date.now() / 1000);

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  cookieJar.clear();
  store.clear();
  usuarios.set('u1', {
    nombre: 'Ana',
    rol: 'ujier',
    activo: true,
  });
  store.set('credenciales/u1', { hash: bcrypt.hashSync('secreta', 4) });
  usuarios.set('u2', { nombre: 'Luis', rol: 'ujier', activo: false });
  mockAuth.verifyIdToken.mockImplementation(async (token: string) => {
    if (!token.startsWith('id:')) {
      throw new Error('invalid token');
    }
    return { uid: token.slice(3), auth_time: nowInSeconds() };
  });
  mockAuth.verifySessionCookie.mockImplementation(async (cookie: string) => {
    if (!cookie.startsWith('signed:id:')) {
      throw new Error('invalid cookie');
    }
    return { uid: cookie.slice('signed:id:'.length) };
  });
});

describe('POST /api/auth/usuarios-login', () => {
  it('returns a custom token and sets no cookie', async () => {
    const res = await login(post({ nombre: 'Ana', password: 'secreta' }));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      success: true,
      customToken: 'custom:u1',
    });
    expect(res.headers.getSetCookie()).toEqual([]);
    expect(mockAuth.createCustomToken).toHaveBeenCalledWith('u1', {
      inicioSesion: expect.any(Number),
    });
  });

  it('rejects a wrong password without issuing a token', async () => {
    const res = await login(post({ nombre: 'Ana', password: 'otra' }));

    expect(res.status).toBe(401);
    expect(await res.json()).not.toHaveProperty('customToken');
    expect(mockAuth.createCustomToken).not.toHaveBeenCalled();
  });

  it('accepts a password stored with the user by earlier versions', async () => {
    store.delete('credenciales/u1');
    usuarios.set('u1', {
      ...usuarios.get('u1'),
      password: bcrypt.hashSync('secreta', 4),
    });

    const right = await login(post({ nombre: 'Ana', password: 'secreta' }));
    const wrong = await login(post({ nombre: 'Ana', password: 'otra' }));

    expect([right.status, wrong.status]).toEqual([200, 401]);
  });
});

describe('login answers', () => {
  it.each([
    ['a wrong password', { nombre: 'Ana', password: 'otra' }],
    ['an unknown name', { nombre: 'Nadie', password: 'secreta' }],
    ['an inactive user', { nombre: 'Luis', password: 'secreta' }],
    ['a user without a password', { nombre: 'Sin', password: 'secreta' }],
  ])('are the same for %s', async (_case, body) => {
    usuarios.set('u3', { nombre: 'Sin', rol: 'ujier', activo: true });
    store.set('credenciales/u2', { hash: bcrypt.hashSync('secreta', 4) });

    const res = await login(post(body));

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({
      error: 'Usuario o contraseña incorrectos',
    });
    expect(mockAuth.createCustomToken).not.toHaveBeenCalled();
  });

  it.each([
    [null],
    [{}],
    [{ nombre: 'Ana' }],
    [{ nombre: 5, password: 'x' }],
    [{ nombre: 'Ana', password: 5 }],
  ])('refuse the invalid body %j', async (body) => {
    expect((await login(post(body))).status).toBe(400);
  });
});

describe('a user whose status is not stored as active', () => {
  it.each([undefined, null, 0, 'false'])(
    'cannot sign in (%p)',
    async (activo) => {
      usuarios.set('u1', { ...usuarios.get('u1'), activo });

      const res = await login(post({ nombre: 'Ana', password: 'secreta' }));
      expect(res.status).toBe(401);
      expect(await (await listUsers()).json()).toEqual({ usuarios: [] });
    }
  );
});

describe('login attempts', () => {
  const attempt = async (password: string, address?: string, nombre = 'Ana') =>
    (await login(post({ nombre, password }, address))).status;
  const fail = async (times: number, address?: string) => {
    for (let i = 0; i < times; i++) {
      expect(await attempt('otra', address)).toBe(401);
    }
  };

  it('stop after five failures, even with the right password', async () => {
    await fail(5);

    const res = await login(post({ nombre: 'Ana', password: 'secreta' }));
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe(
      'Demasiados intentos. Intente nuevamente en 15 min.'
    );
  });

  it('are counted for each account and each address', async () => {
    usuarios.set('u3', { nombre: 'Eva', rol: 'ujier', activo: true });
    store.set('credenciales/u3', { hash: bcrypt.hashSync('secreta', 4) });
    await fail(5);

    expect(await attempt('secreta', undefined, 'Eva')).toBe(200);
    expect(await attempt('secreta', '10.0.0.2')).toBe(200);
  });

  it('start again after 15 minutes', async () => {
    await fail(5);
    const now = Date.now();
    const clock = jest.spyOn(Date, 'now');

    clock.mockReturnValue(now + 14 * 60_000);
    expect(await attempt('secreta')).toBe(429);
    clock.mockReturnValue(now + 15 * 60_000);
    expect(await attempt('secreta')).toBe(200);
    clock.mockRestore();
  });

  it('start again after signing in', async () => {
    await fail(4);
    expect(await attempt('secreta')).toBe(200);
    await fail(5);
  });

  it('from other addresses stay counted after signing in', async () => {
    for (let i = 0; i < 9; i++) {
      await fail(5, `10.0.1.${i}`);
    }
    expect(await attempt('secreta', '10.0.2.1')).toBe(200);

    expect(await attempt('secreta', '10.0.1.0')).toBe(429);
    await fail(5, '10.0.2.2');
    expect(await attempt('secreta', '10.0.2.3')).toBe(429);
  });

  it.each(['constructor', '__proto__', '__x__', 'x'.repeat(3000)])(
    'are limited for any address (%#)',
    async (address) => {
      await fail(5, address);
      expect(await attempt('secreta', address)).toBe(429);
    }
  );

  it('are refused, not failed, when too many arrive at once', async () => {
    const busy = Object.assign(new Error('Transaction lock timeout'), {
      code: 10,
    });
    jest.spyOn(adminDb, 'runTransaction').mockRejectedValueOnce(busy);

    expect(await attempt('secreta')).toBe(429);
    expect(await attempt('secreta')).toBe(200);
  });

  it('stop at 50 for one account, from any address', async () => {
    for (let i = 0; i < 10; i++) {
      await fail(5, `10.0.1.${i}`);
    }

    expect(await attempt('secreta', '10.0.2.1')).toBe(429);
  });

  it('cannot go over the limit in parallel', async () => {
    const results = await Promise.all(
      Array.from({ length: 12 }, () => attempt('otra'))
    );

    expect(results.filter((status) => status === 401)).toHaveLength(5);
  });
});

describe('GET /api/auth/usuarios-login', () => {
  it('lists only the id and name of the users who can sign in', async () => {
    usuarios.set('a1', { nombre: 'Root', rol: 'admin', activo: false });

    expect(await (await listUsers()).json()).toEqual({
      usuarios: [
        { id: 'u1', nombre: 'Ana' },
        { id: 'a1', nombre: 'Root' },
      ],
    });
  });
});

describe('POST /api/auth/session', () => {
  it('exchanges a verified ID token for a signed cookie', async () => {
    const res = await postSession(post({ idToken: 'id:u1' }));

    expect(res.status).toBe(200);
    const [session] = res.headers.getSetCookie();
    expect(session).toMatch(/^session=signed(:|%3A)id(:|%3A)u1;/);
    expect(session).toMatch(/HttpOnly/i);
    expect(session).toMatch(/SameSite=lax/i);
    expect(session).toMatch(/Max-Age=604800/i);
  });

  it.each([
    ['a missing token', {}, 400],
    ['a token that is not a string', { idToken: { uid: 'u1' } }, 400],
    ['an unverifiable token', { idToken: 'forged' }, 401],
    ['an inactive user', { idToken: 'id:u2' }, 403],
    ['a user that does not exist', { idToken: 'id:nobody' }, 403],
    ['name and password', { nombre: 'Ana', password: 'secreta' }, 400],
  ])('rejects %s without a cookie', async (_case, body, status) => {
    const res = await postSession(post(body));

    expect(res.status).toBe(status);
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it('checks that the ID token was not revoked', async () => {
    await postSession(post({ idToken: 'id:u1' }));

    expect(mockAuth.verifyIdToken).toHaveBeenCalledWith('id:u1', true);
  });

  it('rejects a sign-in made before the password changed', async () => {
    usuarios.set('u1', { ...usuarios.get('u1'), sesionesDesde: 2000 });
    const signedInAt = async (inicioSesion?: number) => {
      mockAuth.verifyIdToken.mockResolvedValueOnce({
        uid: 'u1',
        auth_time: nowInSeconds(),
        inicioSesion,
      });
      return (await postSession(post({ idToken: 'id:u1' }))).status;
    };

    expect(await signedInAt(1999)).toBe(403);
    expect(await signedInAt(undefined)).toBe(403);
    expect(await signedInAt(2000)).toBe(200);
  });

  it('lets an admin in even when marked inactive', async () => {
    usuarios.set('a1', { nombre: 'Root', rol: 'admin', activo: false });

    const res = await postSession(post({ idToken: 'id:a1' }));

    expect(res.status).toBe(200);
  });

  it('rejects an ID token from an old sign-in', async () => {
    mockAuth.verifyIdToken.mockResolvedValue({
      uid: 'u1',
      auth_time: nowInSeconds() - 3600,
    });

    const res = await postSession(post({ idToken: 'id:u1' }));

    expect(res.status).toBe(401);
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it('does not leak internal error messages', async () => {
    mockAuth.createSessionCookie.mockRejectedValueOnce(
      new Error('service account detail')
    );

    const res = await postSession(post({ idToken: 'id:u1' }));

    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain('service account');
  });
});

describe('GET /api/auth/check-session', () => {
  const currentUser = async () => (await (await checkSession()).json()).user;

  it('returns the user of a valid session, with the role from Firestore', async () => {
    cookieJar.set('session', 'signed:id:u1');
    usuarios.set('u1', { ...usuarios.get('u1'), rol: 'directiva' });

    expect(await currentUser()).toEqual({
      id: 'u1',
      nombre: 'Ana',
      rol: 'directiva',
      email: 'Ana@ujier.local',
      activo: true,
    });
    expect(mockAuth.verifySessionCookie).toHaveBeenCalledWith(
      'signed:id:u1',
      true
    );
  });

  it('ignores a hand-written session-user cookie', async () => {
    cookieJar.set(
      'session-user',
      JSON.stringify({ id: 'u1', nombre: 'Ana', rol: 'admin' })
    );

    expect(await currentUser()).toBeNull();
  });

  it.each([
    ['a forged session cookie', 'forged'],
    ['a custom token used as a cookie', 'custom:u1'],
    ['the session of an inactive user', 'signed:id:u2'],
    ['the session of a deleted user', 'signed:id:nobody'],
  ])('rejects %s', async (_case, value) => {
    cookieJar.set('session', value);

    expect(await currentUser()).toBeNull();
  });

  it('returns no user without a cookie', async () => {
    expect(await currentUser()).toBeNull();
  });
});

it('ends an open session when the password changes', async () => {
  cookieJar.set('session', 'signed:id:u1');
  mockAuth.verifySessionCookie.mockResolvedValue({
    uid: 'u1',
    inicioSesion: 1999,
  });
  const currentUser = async () => (await (await checkSession()).json()).user;

  expect(await currentUser()).not.toBeNull();
  usuarios.set('u1', { ...usuarios.get('u1'), sesionesDesde: 2000 });
  expect(await currentUser()).toBeNull();
});

describe('DELETE /api/auth/session', () => {
  it('leaves the browser without a session', async () => {
    cookieJar.set('session', 'signed:id:u1');
    expect((await (await checkSession()).json()).user).not.toBeNull();

    for (const cookie of (await deleteSession()).headers.getSetCookie()) {
      if (/Max-Age=0/i.test(cookie)) {
        cookieJar.delete(cookie.split('=')[0]);
      }
    }

    expect(await (await checkSession()).json()).toEqual({ user: null });
  });

  it('expires both the session and the legacy cookie', async () => {
    const res = await deleteSession();

    const expired = res.headers
      .getSetCookie()
      .filter((cookie) => /Max-Age=0/i.test(cookie))
      .map((cookie) => cookie.split('=')[0])
      .sort();
    expect(expired).toEqual(['session', 'session-user']);
  });
});
