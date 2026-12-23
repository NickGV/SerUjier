import { act, render, screen, waitFor } from '@testing-library/react';

const mockFirebaseAuth = {
  currentUser: null as { uid: string } | null,
  authStateReady: jest.fn(async () => {}),
};
const mockSignOut = jest.fn(async () => {
  mockFirebaseAuth.currentUser = null;
});

jest.mock('@/shared/lib/firebase', () => ({
  get firebaseAuth() {
    return mockFirebaseAuth;
  },
}));
jest.mock('firebase/auth', () => ({
  signInWithCustomToken: jest.fn(),
  signOut: () => mockSignOut(),
}));

import { UserProvider, useUser } from '@/shared/contexts/user-context';

const sessionUser = { id: 'u1', nombre: 'Ana', rol: 'ujier', activo: true };
const fetchMock = jest.fn();

function Probe() {
  const { user, isLoading, logout } = useUser();
  return (
    <>
      <p>{isLoading ? 'loading' : (user?.nombre ?? 'signed out')}</p>
      <button onClick={logout}>logout</button>
    </>
  );
}

const renderProbe = () =>
  render(
    <UserProvider>
      <Probe />
    </UserProvider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockFirebaseAuth.currentUser = null;
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ user: sessionUser }),
  });
  global.fetch = fetchMock;
});

describe('UserProvider', () => {
  it('exposes the user when the server and Firebase sessions match', async () => {
    mockFirebaseAuth.currentUser = { uid: 'u1' };
    renderProbe();

    expect(await screen.findByText('Ana')).toBeInTheDocument();
  });

  it.each([
    ['is signed out of Firebase', null],
    ['is signed in to Firebase as someone else', { uid: 'u2' }],
  ])('treats a browser that %s as signed out', async (_case, current) => {
    mockFirebaseAuth.currentUser = current;
    renderProbe();

    expect(await screen.findByText('signed out')).toBeInTheDocument();
  });

  it('ends both sessions on logout, even if the server call fails', async () => {
    mockFirebaseAuth.currentUser = { uid: 'u1' };
    renderProbe();
    await screen.findByText('Ana');
    fetchMock.mockRejectedValue(new Error('offline'));

    await act(async () => screen.getByText('logout').click());

    await waitFor(() => expect(mockSignOut).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenLastCalledWith('/api/auth/session', {
      method: 'DELETE',
    });
    expect(screen.getByText('signed out')).toBeInTheDocument();
  });
});
