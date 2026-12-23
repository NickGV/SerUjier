/** @jest-environment node */
import { readdirSync } from 'node:fs';
import path from 'node:path';

const API_DIR = path.join(process.cwd(), 'src/app/api');

const listRoutes = () =>
  readdirSync(API_DIR, { recursive: true, encoding: 'utf8' })
    .filter((file) => /(^|[\\/])route\.(ts|tsx|js|jsx)$/.test(file))
    .map((file) => `/api/${path.dirname(file).split(path.sep).join('/')}`)
    .sort();

describe('API route inventory', () => {
  // Every handler here is reachable without going through the middleware,
  // which skips /api. Add a route to this list only after checking its access.
  it('exposes only the reviewed routes', () => {
    expect(listRoutes()).toEqual([
      '/api/auth/check-session',
      '/api/auth/session',
      '/api/auth/usuarios-login',
      '/api/health',
      '/api/usuarios',
      '/api/usuarios/[id]',
      '/api/usuarios/[id]/permisos',
    ]);
  });
});
