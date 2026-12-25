/** @jest-environment node */
import { readFileSync } from 'fs';
import { join } from 'path';
import vm from 'vm';

type Listener = (event: Record<string, unknown>) => void;
type Store = Map<string, Response>;

const HOUR = 60 * 60 * 1000;
const source = readFileSync(join(process.cwd(), 'public/sw.js'), 'utf8');
const version = /const VERSION = "([^"]+)"/.exec(source)![1];
const runtimeCache = `serujier-runtime-v${version}`;
const staticCache = `serujier-static-v${version}`;

function loadWorker() {
  const listeners = new Map<string, Listener>();
  const stores = new Map<string, Store>();
  const fetchMock = jest.fn(async () => new Response('network'));

  const urlOf = (request: unknown) =>
    typeof request === 'string' ? request : (request as { url: string }).url;

  const openStore = (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name)!;
    return {
      match: async (request: unknown) => store.get(urlOf(request)),
      put: async (request: unknown, response: Response) => {
        store.set(urlOf(request), response);
      },
      keys: async () => [...store.keys()].map((url) => ({ url })),
      delete: async (request: unknown) => store.delete(urlOf(request)),
      addAll: async () => {},
    };
  };

  const caches = {
    open: async (name: string) => openStore(name),
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (request: unknown) => {
      for (const store of stores.values()) {
        const found = store.get(urlOf(request));
        if (found) return found;
      }
      return undefined;
    },
  };

  const self = {
    location: { hostname: 'serujier.example' },
    addEventListener: (type: string, listener: Listener) =>
      listeners.set(type, listener),
    skipWaiting: async () => {},
    clients: { claim: async () => {}, matchAll: async () => [] },
  };

  vm.runInNewContext(source, {
    self,
    caches,
    fetch: fetchMock,
    Response,
    Headers,
    URL,
    setInterval: () => 0,
    console: { ...console, error: () => {} },
  });

  const fetchEvent = (url: string, init: Record<string, unknown> = {}) => {
    let answer: Promise<Response> | undefined;
    listeners.get('fetch')!({
      request: {
        url,
        method: 'GET',
        mode: 'cors',
        destination: '',
        headers: new Headers(),
        ...init,
      },
      respondWith: (response: Promise<Response>) => {
        answer = response;
      },
    });
    return answer;
  };

  const activate = async () => {
    let pending: Promise<unknown> = Promise.resolve();
    listeners.get('activate')!({
      waitUntil: (work: Promise<unknown>) => {
        pending = work;
      },
    });
    await pending;
  };

  const cached = (name: string, url: string, body: string, ageMs: number) =>
    openStore(name).put(
      url,
      new Response(body, {
        headers: {
          'sw-cache-date': new Date(Date.now() - ageMs).toISOString(),
        },
      })
    );

  return { stores, fetchMock, fetchEvent, activate, cached, openStore };
}

const page = 'https://serujier.example/conteo';
const navigation = { mode: 'navigate', destination: 'document' };

describe('service worker', () => {
  it.each([
    ['Firestore', 'https://firestore.googleapis.com/google.firestore.v1/x'],
    ['Firebase', 'https://firebaseinstallations.googleapis.com/v1/x'],
  ])(
    'leaves the %s requests alone, so the SDK sees the real answer',
    (_n, url) => {
      const worker = loadWorker();

      expect(worker.fetchEvent(url)).toBeUndefined();
    }
  );

  it('does not keep the list of users on the device', () => {
    const worker = loadWorker();

    expect(
      worker.fetchEvent('https://serujier.example/api/usuarios')
    ).toBeUndefined();
    expect(
      worker.fetchEvent('https://serujier.example/api/usuarios/u1/permisos')
    ).toBeUndefined();
  });

  it('still leaves authentication out of the cache', () => {
    const worker = loadWorker();

    expect(
      worker.fetchEvent('https://serujier.example/api/auth/check-session')
    ).toBeUndefined();
  });

  it('serves the page from the network when there is one', async () => {
    const worker = loadWorker();
    worker.fetchMock.mockResolvedValue(new Response('new'));

    const response = await worker.fetchEvent(page, navigation)!;

    expect(await response.text()).toBe('new');
  });

  it('serves a recent copy of the page when the network fails', async () => {
    const worker = loadWorker();
    worker.fetchMock.mockRejectedValue(new Error('offline'));
    await worker.cached(runtimeCache, page, 'copy', HOUR);

    const response = await worker.fetchEvent(page, navigation)!;

    expect(await response.text()).toBe('copy');
  });

  it('does not run an old copy of the page: it shows the offline page', async () => {
    const worker = loadWorker();
    worker.fetchMock.mockRejectedValue(new Error('offline'));
    await worker.cached(runtimeCache, page, 'old copy', 25 * HOUR);
    await worker.cached(staticCache, '/offline.html', 'offline page', 0);

    const response = await worker.fetchEvent(page, navigation)!;

    expect(await response.text()).toBe('offline page');
  });

  it('removes the caches of earlier versions when it takes over', async () => {
    const worker = loadWorker();
    await worker.cached('serujier-runtime-v0.0.1', page, 'copy', HOUR);
    await worker.cached('other-app-cache', page, 'copy', HOUR);

    await worker.activate();

    expect(worker.stores.has('serujier-runtime-v0.0.1')).toBe(false);
    expect(worker.stores.has('other-app-cache')).toBe(true);
  });
});
