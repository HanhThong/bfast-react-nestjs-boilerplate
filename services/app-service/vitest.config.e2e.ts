import { defineConfig } from 'vitest/config';

/**
 * End-to-end API tests: the real app over HTTP, on a real PostgreSQL that test/support/global-setup.ts starts with
 * Testcontainers (Docker must be running) and migrates.
 */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['test/support/global-setup.ts'],
    hookTimeout: 120_000,
    testTimeout: 30_000,
    // For `pnpm test:e2e:cov`. The app runs in the tests' own process, so the code a request reaches is counted.
    coverage: {
      reporter: ['text-summary', 'lcov'],
      reportsDirectory: 'coverage/e2e',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts', 'src/database/migrations/**'],
    },
  },
});
