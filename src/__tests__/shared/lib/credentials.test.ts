/** @jest-environment node */
import bcrypt from 'bcryptjs';
import { adminDb } from '@/shared/lib/firebase-admin';
import type { FakeDb } from '@/test-utils/fake-firestore';

jest.mock('@/shared/lib/firebase-admin', () => ({
  adminAuth: {},
  adminDb: jest.requireActual('@/test-utils/fake-firestore').createFakeDb(),
}));

import { checkPassword, movePasswordHashes } from '@/shared/lib/credentials';

const { store } = adminDb as unknown as FakeDb;
const hash = (password: string) => bcrypt.hashSync(password, 4);
/** What the first version of the app stored. */
const reversible = (password: string) =>
  Buffer.from(`${password}ujier_salt_2025`).toString('base64');

const addUser = (id: string, password?: string) =>
  store.set(`usuarios/${id}`, { nombre: id, ...(password && { password }) });

beforeEach(() => store.clear());

describe('checkPassword', () => {
  it('uses the stored credential', async () => {
    addUser('ana');
    store.set('credenciales/ana', { hash: hash('nueva') });

    expect(await checkPassword('ana', 'nueva')).toBe(true);
    expect(await checkPassword('ana', 'otra')).toBe(false);
  });

  it('accepts a hash that was not moved yet, without moving it', async () => {
    const old = hash('vieja');
    addUser('ana', old);

    expect(await checkPassword('ana', 'vieja', old)).toBe(true);
    expect(await checkPassword('ana', 'otra', old)).toBe(false);
    expect(store.has('credenciales/ana')).toBe(false);
  });

  it('ignores the old hash once there is a credential', async () => {
    const old = hash('vieja');
    addUser('ana', old);
    store.set('credenciales/ana', { hash: hash('nueva') });

    expect(await checkPassword('ana', 'vieja', old)).toBe(false);
  });

  it('replaces a reversible password with a real hash', async () => {
    const old = reversible('vieja');
    addUser('ana', old);

    expect(await checkPassword('ana', 'otra', old)).toBe(false);
    expect(store.has('credenciales/ana')).toBe(false);
    expect(await checkPassword('ana', 'vieja', old)).toBe(true);
    expect(store.get('credenciales/ana')).toEqual({
      hash: expect.stringMatching(/^\$2/),
      updatedAt: expect.any(String),
    });
    expect(store.get('usuarios/ana')).toEqual({ nombre: 'ana' });
    expect(await checkPassword('ana', 'vieja')).toBe(true);
  });

  it('rejects everything for a user without a password', async () => {
    addUser('ana');

    expect(await checkPassword('ana', '')).toBe(false);
    expect(await checkPassword('ana', 'undefined')).toBe(false);
  });
});

describe('movePasswordHashes', () => {
  beforeEach(() => {
    addUser('ana', 'old-ana');
    addUser('luis', 'old-luis');
    store.set('credenciales/luis', { hash: 'new-luis' });
    addUser('eva');
    store.set('credenciales/eva', { hash: 'new-eva' });
    addUser('sin');
  });
  const summary = {
    total: 4,
    toMove: 2,
    withTwo: ['luis'],
    withoutPassword: ['sin'],
  };

  it('only reports unless told to write', async () => {
    const before = structuredClone([...store]);

    expect(await movePasswordHashes({ execute: false })).toEqual(summary);
    expect([...store]).toEqual(before);
  });

  it('skips a user deleted while it runs', async () => {
    const run = adminDb.runTransaction.bind(adminDb);
    const spy = jest
      .spyOn(adminDb, 'runTransaction')
      .mockImplementationOnce((update) => {
        store.delete('usuarios/ana');
        return run(update);
      });

    expect(await movePasswordHashes({ execute: true })).toEqual({
      ...summary,
      toMove: 1,
    });
    expect(store.has('credenciales/ana')).toBe(false);
    spy.mockRestore();
  });

  it('moves the hashes and never replaces a credential', async () => {
    expect(await movePasswordHashes({ execute: true })).toEqual(summary);

    expect(Object.fromEntries(store)).toEqual({
      'usuarios/ana': { nombre: 'ana' },
      'usuarios/luis': { nombre: 'luis' },
      'usuarios/eva': { nombre: 'eva' },
      'usuarios/sin': { nombre: 'sin' },
      'credenciales/ana': { hash: 'old-ana', updatedAt: expect.any(String) },
      'credenciales/luis': { hash: 'new-luis' },
      'credenciales/eva': { hash: 'new-eva' },
    });
    expect(await movePasswordHashes({ execute: true })).toEqual({
      ...summary,
      toMove: 0,
      withTwo: [],
    });
  });
});
