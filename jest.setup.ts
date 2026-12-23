import '@testing-library/jest-dom';

// The Firebase client module throws at import time without these. Placeholders
// keep the suite independent of any local .env and away from a real project.
Object.assign(process.env, {
  NEXT_PUBLIC_FIREBASE_API_KEY: 'test',
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: 'test.invalid',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'demo-test',
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: 'test.invalid',
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '0',
  NEXT_PUBLIC_FIREBASE_APP_ID: 'test',
});

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}));

// Mock sonner toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
  },
}));
