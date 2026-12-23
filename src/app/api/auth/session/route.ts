import { NextResponse } from 'next/server';
import { getActiveUser } from '@/shared/lib/auth';
import { adminAuth } from '@/shared/lib/firebase-admin';
import {
  LEGACY_USER_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from '@/shared/lib/session-cookie';

const SESSION_EXPIRES_MS = 1000 * 60 * 60 * 24 * 7; // 7 días
const MAX_SIGN_IN_AGE_SECONDS = 5 * 60;

const verifyRecentSignIn = async (idToken: string) => {
  try {
    const signIn = await adminAuth.verifyIdToken(idToken, true);
    const age = Date.now() / 1000 - signIn.auth_time;
    return age <= MAX_SIGN_IN_AGE_SECONDS ? signIn : null;
  } catch {
    return null;
  }
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const idToken: unknown = body?.idToken;

  if (typeof idToken !== 'string' || !idToken) {
    return NextResponse.json({ error: 'Token requerido' }, { status: 400 });
  }

  const signIn = await verifyRecentSignIn(idToken);
  if (!signIn) {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
  }

  try {
    if (!(await getActiveUser(signIn))) {
      return NextResponse.json(
        { error: 'El usuario no está activo. Contacte al administrador.' },
        { status: 403 }
      );
    }

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRES_MS,
    });

    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_EXPIRES_MS / 1000,
    });
    return res;
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Error al crear sesión' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  for (const name of [SESSION_COOKIE_NAME, LEGACY_USER_COOKIE_NAME]) {
    res.cookies.set(name, '', { path: '/', maxAge: 0 });
  }
  return res;
}
