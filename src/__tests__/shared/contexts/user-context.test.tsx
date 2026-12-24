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
const mockUnsubscribe = jest.fn();
let mockNotify: (user: unknown) => void = () => {};

jest.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, notify: typeof mockNotify) => {
    mockNotify = notify;
    return mockUnsubscribe;
  },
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

  it('keeps nothing about the user in the browser storage', async () => {
    localStorage.setItem('currentUser', '{"id":"u1","nombre":"Old"}');
    mockFirebaseAuth.currentUser = { uid: 'u1' };
    renderProbe();
    await screen.findByText('Ana');

    expect(localStorage.getItem('currentUser')).toBeNull();
  });

  it.each([
    ['is signed out of Firebase', null],
    ['is signed in to Firebase as someone else', { uid: 'u2' }],
  ])('treats a browser that %s as signed out', async (_case, current) => {
    mockFirebaseAuth.currentUser = current;
    renderProbe();

    expect(await screen.findByText('signed out')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/auth/session', {
      method: 'DELETE',
    });
  });

  it('signs out when another tab does', async () => {
    mockFirebaseAuth.currentUser = { uid: 'u1' };
    const { unmount } = renderProbe();
    await screen.findByText('Ana');

    act(() => mockNotify({ uid: 'u1' }));
    expect(screen.getByText('Ana')).toBeInTheDocument();
    act(() => mockNotify(null));
    expect(screen.getByText('signed out')).toBeInTheDocument();

    unmount();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it('reports a logout the server refused', async () => {
    mockFirebaseAuth.currentUser = { uid: 'u1' };
    renderProbe();
    await screen.findByText('Ana');
    fetchMock.mockResolvedValue({ ok: false, status: 500 });

    await act(async () => screen.getByText('logout').click());

    expect(console.error).toHaveBeenCalledWith(
      expect.any(String),
      new Error('Session request failed: 500')
    );
    expect(screen.getByText('signed out')).toBeInTheDocument();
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
