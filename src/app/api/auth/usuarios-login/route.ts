import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { adminDb, adminAuth } from '@/shared/lib/firebase-admin';

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic';

const verifyPassword = (password: string, storedPassword: string): boolean => {
  try {
    // Try bcrypt first (new format)
    if (storedPassword.startsWith('$2')) {
      return bcrypt.compareSync(password, storedPassword);
    }
  } catch {
    // fall through to old format
  }

  // Fallback: old base64 format
  const salt = 'ujier_salt_2025';
  const encryptedInput = Buffer.from(password + salt, 'utf8').toString(
    'base64'
  );
  return encryptedInput === storedPassword;
};

export async function GET() {
  try {
    const usuariosSnapshot = await adminDb.collection('usuarios').get();
    const usuarios = usuariosSnapshot.docs.map((doc) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...data } = doc.data();
      return { id: doc.id, ...data };
    });

    return NextResponse.json({ usuarios });
  } catch (error) {
    console.error('Error fetching usuarios:', error);
    return NextResponse.json(
      { error: 'Error al obtener usuarios' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  // Antes de leer la contraseña: si cambia mientras tanto, esta sesión no vale
  const inicioSesion = Date.now();
  try {
    const { nombre, password } = await req.json();

    if (!nombre || !password) {
      return NextResponse.json(
        { error: 'Nombre y contraseña son requeridos' },
        { status: 400 }
      );
    }

    // Buscar usuario por nombre
    const usuariosSnapshot = await adminDb
      .collection('usuarios')
      .where('nombre', '==', nombre.trim())
      .get();

    if (usuariosSnapshot.empty) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 401 }
      );
    }

    const userDoc = usuariosSnapshot.docs[0];
    const userData = userDoc.data();

    // Verificar si el usuario está activo (los admins siempre están activos)
    if (!userData.activo && userData.rol !== 'admin') {
      return NextResponse.json({ error: 'Usuario inactivo' }, { status: 401 });
    }

    // Verificar contraseña
    const isValidPassword = verifyPassword(password, userData.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Contraseña incorrecta' },
        { status: 401 }
      );
    }

    // Si la contraseña aún está en formato base64 antiguo, migrarla a bcrypt
    if (!userData.password.startsWith('$2')) {
      try {
        const hashedPassword = bcrypt.hashSync(password, 10);
        await adminDb.collection('usuarios').doc(userDoc.id).update({
          password: hashedPassword,
        });
      } catch (migrationError) {
        console.error('Error migrating password to bcrypt:', migrationError);
        // Non-blocking: login still succeeds even if migration fails
      }
    }

    // El navegador cambia este token por una sesión en /api/auth/session
    const customToken = await adminAuth.createCustomToken(userDoc.id, {
      inicioSesion,
    });

    return NextResponse.json({ success: true, customToken });
  } catch (error) {
    console.error('Error authenticating user:', error);
    return NextResponse.json(
      { error: 'Error al autenticar usuario' },
      { status: 500 }
    );
  }
}
