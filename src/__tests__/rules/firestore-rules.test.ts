import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  setLogLevel,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import type { Permission } from '@/shared/types/permisos';

let env: RulesTestEnvironment;

const PERSON = { nombre: 'Eva', telefono: '300', notas: 'x' };
const MIEMBRO = { ...PERSON, categoria: 'hermana', esMiembro: true };
const CONTEO = {
  fecha: '2026-12-20',
  servicio: 'Dominical',
  ujier: ['Ana'],
  hermanos: 1,
  hermanas: 2,
  ninos: 0,
  adolescentes: 0,
  amigos: 1,
  heRestauracion: 0,
  hermanosVisitas: 0,
  total: 4,
  amigosAsistieron: [{ id: 'a', nombre: 'Eva' }],
  miembrosAsistieron: {
    hermanos: [],
    hermanas: [],
    ninos: [],
    adolescentes: [],
    heRestauracion: [],
  },
  hermanosVisitasAsistieron: [],
};

const DOCS: Record<string, object> = {
  'usuarios/ana': { nombre: 'Ana', rol: 'ujier', activo: true },
  'credenciales/one': { hash: 'x' },
  'intentosLogin/one': { total: 1 },
  'amigos/one': PERSON,
  'heRestauracion/one': PERSON,
  'miembros/one': MIEMBRO,
  'historial/one': CONTEO,
  // Shape written by earlier versions of the app
  'historial/old': { fecha: '20/12/2024', ujier: 'Ana', simpatizantes: 3 },
  'miembros/old': {
    nombre: 'Luz',
    categoria: 'hermana',
    telefono: 300,
    edad: 9,
  },
};

const as = (rol: string, permisos: Permission[] = []) => {
  const uid = `${rol}-${permisos.join('-') || 'none'}`;
  return { rol, permisos, uid };
};
type Actor = ReturnType<typeof as>;

const SIGNED_IN_AT = 1000;

const dbOf = (
  uid: string,
  token: Record<string, unknown> = { inicioSesion: SIGNED_IN_AT }
) => env.authenticatedContext(uid, token).firestore() as unknown as Firestore;

const seed = (docs: Record<string, object>) =>
  env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    await Promise.all(
      Object.entries(docs).map(([path, data]) => setDoc(doc(db, path), data))
    );
  });

/** Signs in with the role and permissions stored where the app stores them. */
const signIn = async ({ uid, rol, permisos }: Actor) => {
  await seed({
    [`usuarios/${uid}`]: { nombre: uid, rol, activo: true },
    [`permisos/${uid}`]: { userId: uid, permisos },
  });
  return dbOf(uid);
};

beforeAll(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId: 'demo-serujier-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await seed(DOCS);
});
afterAll(() => env.cleanup());

const admin = as('admin');
const directiva = as('directiva');
const ujier = as('ujier');

describe('who can do what', () => {
  const read = (name: string) => (db: Firestore) =>
    Promise.all([getDocs(collection(db, name)), getDoc(doc(db, name, 'one'))]);
  const create = (name: string, data: object) => (db: Firestore) =>
    addDoc(collection(db, name), data);
  const edit = (name: string, data: object) => (db: Firestore) =>
    updateDoc(doc(db, name, 'one'), data);
  const remove = (name: string) => (db: Firestore) =>
    deleteDoc(doc(db, name, 'one'));

  type Row = [
    string,
    (db: Firestore) => Promise<unknown>,
    { allowed: Actor[]; denied: Actor[] },
  ];
  const everyone = { allowed: [admin, directiva, ujier], denied: [] };
  const nobody = { allowed: [], denied: [admin, directiva, ujier] };
  const onlyWith = (permiso: Permission) => ({
    allowed: [admin, as('directiva', [permiso]), as('ujier', [permiso])],
    denied: [directiva, ujier],
  });

  const rows: Row[] = [
    ['read amigos', read('amigos'), everyone],
    ['create amigos', create('amigos', PERSON), everyone],
    ['edit amigos', edit('amigos', { notas: 'y' }), onlyWith('amigos.edit')],
    ['delete amigos', remove('amigos'), onlyWith('amigos.delete')],

    ['read heRestauracion', read('heRestauracion'), everyone],
    ['create heRestauracion', create('heRestauracion', PERSON), everyone],
    [
      'edit heRestauracion',
      edit('heRestauracion', { notas: 'y' }),
      onlyWith('heRestauracion.edit'),
    ],
    [
      'delete heRestauracion',
      remove('heRestauracion'),
      onlyWith('heRestauracion.delete'),
    ],

    ['read miembros', read('miembros'), everyone],
    [
      'create miembros',
      create('miembros', MIEMBRO),
      onlyWith('miembros.create'),
    ],
    [
      'edit miembros',
      edit('miembros', { notas: 'y' }),
      onlyWith('miembros.edit'),
    ],
    ['delete miembros', remove('miembros'), onlyWith('miembros.delete')],

    [
      'read historial',
      read('historial'),
      {
        allowed: [admin, directiva, as('ujier', ['historial.view'])],
        denied: [ujier, as('ujier', ['amigos.view'])],
      },
    ],
    ['save a count', create('historial', CONTEO), everyone],
    [
      'edit a count',
      edit('historial', { ...CONTEO, total: 9 }),
      {
        allowed: [admin, directiva],
        denied: [ujier, as('ujier', ['historial.view', 'historial.delete'])],
      },
    ],
    ['delete a count', remove('historial'), onlyWith('historial.delete')],

    ['read usuarios', read('usuarios'), everyone],
    ['create usuarios', create('usuarios', { rol: 'admin' }), nobody],
    [
      'edit usuarios',
      (db) => updateDoc(doc(db, 'usuarios/ana'), { rol: 'admin' }),
      nobody,
    ],
    ['delete usuarios', (db) => deleteDoc(doc(db, 'usuarios/ana')), nobody],

    [
      'read the permissions of someone else',
      (db) => getDoc(doc(db, 'permisos/someone')),
      { allowed: [admin], denied: [directiva, ujier] },
    ],
    [
      'set permissions',
      (db) => setDoc(doc(db, 'permisos/someone'), { permisos: [] }),
      nobody,
    ],
    ['read password hashes', read('credenciales'), nobody],
    ['write password hashes', edit('credenciales', { hash: 'y' }), nobody],
    ['read sign-in attempts', read('intentosLogin'), nobody],
    ['reset sign-in attempts', remove('intentosLogin'), nobody],
    ['read an unknown collection', read('conteo'), nobody],
    ['write an unknown collection', create('conteo', { a: 1 }), nobody],
  ];

  it.each(rows)('%s', async (_name, action, { allowed, denied }) => {
    for (const actor of allowed) {
      await seed(DOCS);
      await assertSucceeds(action(await signIn(actor)));
    }
    await seed(DOCS);
    for (const actor of denied) {
      await assertFails(action(await signIn(actor)));
    }
    // Neither a visitor nor a Firebase user the server never signed in
    const visitor = env.unauthenticatedContext().firestore();
    const stranger = env.authenticatedContext('x').firestore();
    await assertFails(action(visitor as unknown as Firestore));
    await assertFails(action(stranger as unknown as Firestore));
    await assertFails(action(await signIn(as('root'))));
  });
});

describe('permissions', () => {
  it('lets users read their own, even when none were ever set', async () => {
    const db = await signIn(as('ujier', ['amigos.edit']));
    await assertSucceeds(getDoc(doc(db, 'permisos/ujier-amigos.edit')));

    await seed({ 'usuarios/fresh': { rol: 'ujier', activo: true } });
    const fresh = dbOf('fresh');
    await assertSucceeds(getDoc(doc(fresh, 'permisos/fresh')));
    await assertFails(deleteDoc(doc(fresh, 'amigos/one')));
  });

  it('do not let users change their own', async () => {
    const actor = as('ujier', ['amigos.edit']);
    const db = await signIn(actor);

    await assertFails(
      setDoc(doc(db, 'permisos', actor.uid), { permisos: ['usuarios.edit'] })
    );
  });
});

describe('access follows the stored user, not the token', () => {
  const reads = (db: Firestore, name = 'amigos') =>
    getDocs(collection(db, name));

  it('a new role applies to a user already signed in', async () => {
    await seed({ 'usuarios/dora': { rol: 'directiva', activo: true } });
    const db = dbOf('dora', { inicioSesion: SIGNED_IN_AT, rol: 'admin' });
    await assertSucceeds(reads(db, 'historial'));
    await assertFails(deleteDoc(doc(db, 'amigos/one')));

    await seed({ 'usuarios/dora': { rol: 'ujier', activo: true } });
    await assertFails(reads(db, 'historial'));
    await assertSucceeds(reads(db));
  });

  it.each([
    ['is deactivated', { rol: 'directiva', activo: false }],
    ['has no status', { rol: 'directiva' }],
    ['has an empty status', { rol: 'directiva', activo: null }],
    [
      'gets a new password',
      { rol: 'admin', activo: true, sesionesDesde: SIGNED_IN_AT + 1 },
    ],
  ])('loses access when the user %s', async (_case, user) => {
    await seed({
      'usuarios/dora': { ...user, activo: true, sesionesDesde: 0 },
    });
    await assertSucceeds(reads(dbOf('dora')));

    await seed({ 'usuarios/dora': user });
    await assertFails(reads(dbOf('dora')));
  });

  it('loses access when the user is deleted', async () => {
    const db = await signIn(admin);
    await assertSucceeds(reads(db));

    await env.withSecurityRulesDisabled((context) =>
      context.firestore().doc(`usuarios/${admin.uid}`).delete()
    );
    await assertFails(reads(db));
    await assertFails(deleteDoc(doc(db, 'amigos/one')));
  });

  it('gets access back by signing in with the new password', async () => {
    await seed({
      'usuarios/dora': { rol: 'ujier', activo: true, sesionesDesde: 2000 },
    });

    await assertFails(reads(dbOf('dora', {})));
    await assertSucceeds(reads(dbOf('dora', { inicioSesion: 2000 })));
  });

  it.each([
    ['a user without a role is an ujier', { activo: true }, 'amigos'],
    ['an admin is always active', { rol: 'admin', activo: false }, 'historial'],
  ])('like the server: %s', async (_case, user, name) => {
    await seed({ 'usuarios/dora': user });

    await assertSucceeds(reads(dbOf('dora'), name));
  });
});

describe('what can be stored', () => {
  const long = 'x'.repeat(10_001);

  it.each([
    ['amigos', PERSON, { direccion: 'Calle 1', migratedFrom: 'visitas' }],
    ['heRestauracion', PERSON, { fechaRegistro: '2026-12-20' }],
    ['miembros', MIEMBRO, { fechaRegistro: '2026-12-20T10:00:00.000Z' }],
    ['historial', CONTEO, { ujier: ['Ana', 'Luis'], total: 400 }],
  ])('accepts every field the app sends to %s', async (name, base, extra) => {
    const db = await signIn(admin);

    await assertSucceeds(addDoc(collection(db, name), { ...base, ...extra }));
    await assertSucceeds(updateDoc(doc(db, name, 'one'), extra));
  });

  it.each([
    ['amigos', PERSON, { nombre: '' }],
    ['amigos', PERSON, { nombre: 5 }],
    ['amigos', PERSON, { nombre: long }],
    ['amigos', PERSON, { notas: long }],
    ['amigos', PERSON, { direccion: 5 }],
    ['amigos', PERSON, { extra: 1 }],
    ['amigos', PERSON, { migratedFrom: 'x' }],
    ['heRestauracion', PERSON, { nombre: '' }],
    ['heRestauracion', PERSON, { categoria: 'hermano' }],
    ['miembros', MIEMBRO, { categoria: 'x' }],
    ['miembros', MIEMBRO, { esMiembro: 'yes' }],
    ['miembros', MIEMBRO, { rol: 'admin' }],
    ['historial', CONTEO, { fecha: 'hoy' }],
    ['historial', CONTEO, { servicio: '' }],
    ['historial', CONTEO, { ujier: [] }],
    ['historial', CONTEO, { total: -1 }],
    ['historial', CONTEO, { total: 100001 }],
    ['historial', CONTEO, { hermanos: '3' }],
    ['historial', CONTEO, { heRestauracion: -1 }],
    ['historial', CONTEO, { amigosAsistieron: 'Eva' }],
    ['historial', CONTEO, { hermanosVisitasAsistieron: 'x' }],
    ['historial', CONTEO, { miembrosAsistieron: { otros: [] } }],
    ['historial', CONTEO, { extra: 1 }],
  ])('rejects in %s, from %j, the change %j', async (name, base, bad) => {
    const db = await signIn(admin);

    await assertFails(addDoc(collection(db, name), { ...base, ...bad }));
    await assertFails(updateDoc(doc(db, name, 'one'), bad));
  });

  it.each([
    ['amigos', { notas: 'x' }],
    ['miembros', PERSON],
    ['historial', { fecha: '2026-12-20', total: 1 }],
  ])('rejects an incomplete document in %s', async (name, data) => {
    await assertFails(addDoc(collection(await signIn(admin), name), data));
  });

  it('keeps documents from earlier versions editable', async () => {
    const db = await signIn(admin);

    await assertSucceeds(updateDoc(doc(db, 'miembros/old'), { notas: 'y' }));
    await assertSucceeds(updateDoc(doc(db, 'historial/old'), CONTEO));
  });
});

it('allows the sorted queries the app runs', async () => {
  const db = await signIn(admin);

  for (const [name, field, direction] of [
    ['usuarios', 'nombre', 'asc'],
    ['miembros', 'nombre', 'asc'],
    ['historial', 'fecha', 'desc'],
  ] as const) {
    await assertSucceeds(
      getDocs(query(collection(db, name), orderBy(field, direction)))
    );
  }
});
