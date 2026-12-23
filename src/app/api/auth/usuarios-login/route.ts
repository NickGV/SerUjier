import { NextResponse } from 'next/server';
import { isActive } from '@/shared/lib/auth';
import { checkPassword } from '@/shared/lib/credentials';
import { adminAuth } from '@/shared/lib/firebase-admin';
import { countAttempt, forgetAttempts } from '@/shared/lib/login-attempts';
import {
  HttpError,
  parseNombre,
  parsePassword,
  readBody,
  respond,
  usuariosCollection,
} from '@/shared/lib/usuarios-server';

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic';

/** Public: the login page offers these names. */
export const GET = () =>
  respond(async () => {
    const { docs } = await usuariosCollection().get();
    const usuarios = docs
      .filter((doc) => isActive(doc.data()))
      .map((doc) => ({ id: doc.id, nombre: doc.data().nombre }));

    return NextResponse.json({ usuarios });
  });

// The same for every reason, so it does not tell which part was wrong
const refused = () => new HttpError(401, 'Usuario o contraseña incorrectos');

export const POST = (req: Request) =>
  respond(async () => {
    // Before reading the password: if it changes meanwhile, this sign-in is old
    const inicioSesion = Date.now();
    const body = await readBody(req);
    const nombre = parseNombre(body.nombre);
    const password = parsePassword(body.password);

    const { docs } = await usuariosCollection()
      .where('nombre', '==', nombre)
      .get();
    const user = docs[0];
    if (!user || !isActive(user.data())) {
      throw refused();
    }

    // Vercel sets this header, so a visitor cannot choose its value
    const address =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    const minutes = await countAttempt(user.id, address);
    if (minutes > 0) {
      throw new HttpError(
        429,
        `Demasiados intentos. Intente nuevamente en ${minutes} min.`
      );
    }
    if (!(await checkPassword(user.id, password, user.data().password))) {
      throw refused();
    }
    await forgetAttempts(user.id, address);

    // The browser exchanges this token for a session in /api/auth/session
    const customToken = await adminAuth.createCustomToken(user.id, {
      inicioSesion,
    });
    return NextResponse.json({ success: true, customToken });
  });
