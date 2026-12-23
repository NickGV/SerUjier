import type { Config } from 'jest';
import nextJest from 'next/jest';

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
      branches: 28,
      functions: 27,
      lines: 31,
      statements: 31,
    },
  },
};

export default createJestConfig(config);
