import type { Config } from 'jest';
import nextJest from 'next/jest';

// Needs the Firestore emulator: run it with `pnpm test:rules`
const config: Config = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/__tests__/rules/**/*.test.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};

export default nextJest({ dir: './' })(config);
