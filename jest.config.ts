import type { Config } from 'jest';
import nextJest from 'next/jest';

// The users' time zone: a date bug behind UTC does not show in a UTC runner.
process.env.TZ = 'America/Bogota';

const createJestConfig = nextJest({
  dir: './',
});

const config: Config = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/features/(.*)$': '<rootDir>/src/features/$1',
    '^@/shared/(.*)$': '<rootDir>/src/shared/$1',
  },
  transformIgnorePatterns: ['/node_modules/(?!(exceljs)/)'],
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/.next/',
    // Need the emulator: pnpm test:rules
    '<rootDir>/src/__tests__/rules/',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
    '!src/app/layout.tsx',
  ],
  // Floor measured on 2026-12-23. Raise it as tests are added, never lower it.
  coverageThreshold: {
    global: {
      branches: 68,
      functions: 70,
      lines: 74,
      statements: 73,
    },
  },
};

export default createJestConfig(config);
