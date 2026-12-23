import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockAuth = {};
const mockSignIn = jest.fn();
const mockSignOut = jest.fn(async () => {});

jest.mock('@/shared/lib/firebase', () => ({
  get firebaseAuth() {
    return mockAuth;
  },
}));
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: () => () => {},
  signInWithCustomToken: (...args: unknown[]) => mockSignIn(...args),
  signOut: () => mockSignOut(),
}));

import LoginPage from '@/app/(auth)/login/page';

const fetchMock = jest.fn();
const reply = (status: number, body: unknown) => ({
  ok: status < 400,
  status,
  json: async () => body,
});

const submit = () => {
  render(<LoginPage />);
  const nombre = screen.getByPlaceholderText('Escriba o seleccione su nombre');
  const password = screen.getByPlaceholderText('Ingrese su contraseña');
  fireEvent.change(nombre, { target: { value: 'Ana' } });
  fireEvent.change(password, { target: { value: 'secreta' } });
  fireEvent.submit(password.closest('form')!);
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockSignIn.mockResolvedValue({ user: { getIdToken: async () => 'id:u1' } });
  global.fetch = fetchMock;
});

const respond = (login: unknown, session: unknown = reply(200, {})) =>
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (url === '/api/auth/session') {
      return session;
    }
    return init?.method === 'POST' ? login : reply(200, { usuarios: [] });
  });

describe('login page', () => {
  it('offers every name the server lists', async () => {
    fetchMock.mockResolvedValue(
      reply(200, { usuarios: [{ id: 'u1', nombre: 'Ana' }] })
    );
    render(<LoginPage />);

    fireEvent.click(
      await screen.findByRole('button', { name: /lista de usuarios/i })
    );
    fireEvent.click(await screen.findByRole('option', { name: /Ana/ }));

    expect(
      screen.getByPlaceholderText('Escriba o seleccione su nombre')
    ).toHaveValue('Ana');
  });

  it('signs in to Firebase and sends the ID token to the server', async () => {
    respond(reply(200, { success: true, customToken: 'custom:u1' }));
    submit();

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/auth/session',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ idToken: 'id:u1' }),
        })
      )
    );
    expect(mockSignIn).toHaveBeenCalledWith(mockAuth, 'custom:u1');
  });

  it('shows the server error for wrong credentials', async () => {
    respond(reply(401, { error: 'Usuario o contraseña incorrectos' }));
    submit();

    expect(
      await screen.findByText('Usuario o contraseña incorrectos')
    ).toBeVisible();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('signs back out of Firebase when the server refuses the session', async () => {
    respond(
      reply(200, { success: true, customToken: 'custom:u1' }),
      reply(500, { error: 'x' })
    );
    submit();

    await waitFor(() => expect(mockSignOut).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Intente nuevamente/)).toBeVisible();
  });
});
