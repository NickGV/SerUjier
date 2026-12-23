/** @jest-environment node */
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';

const visit = async (path: string, cookie?: string) => {
  const res = await middleware(
    new NextRequest(`http://localhost${path}`, {
      headers: cookie ? { cookie } : {},
    })
  );
  return res.headers.get('location');
};

describe('middleware', () => {
  it('sends a visitor without a session to login', async () => {
    expect(await visit('/historial')).toBe(
      'http://localhost/login?next=%2Fhistorial'
    );
  });

  it('does not accept the legacy session-user cookie as a session', async () => {
    expect(await visit('/historial', 'session-user={}')).toBe(
      'http://localhost/login?next=%2Fhistorial'
    );
  });

  it('lets a visitor with a session cookie through', async () => {
    expect(await visit('/historial', 'session=abc')).toBeNull();
  });

  it('keeps login public', async () => {
    expect(await visit('/login')).toBeNull();
  });
});
