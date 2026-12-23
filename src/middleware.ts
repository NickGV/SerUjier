import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/shared/lib/session-cookie';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Permitir recursos estáticos y API
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/public') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Permitir acceso a login
  if (pathname.startsWith('/login')) {
    return NextResponse.next();
  }

  // Solo redirige a quien no tiene cookie. La sesión se verifica en el servidor
  // (getCurrentUser), porque firebase-admin no corre en este runtime.
  if (!req.cookies.has(SESSION_COOKIE_NAME)) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // El control de roles específicos se maneja en los componentes RoleGuard
  // para evitar problemas con imports dinámicos en el middleware
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|.*\\..*|api).*)'],
};
