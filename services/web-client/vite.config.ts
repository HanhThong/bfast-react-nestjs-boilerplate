/// <reference types="vitest/config" />
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    // In the stack, nginx serves this dev server at / and app-service at /api, on one origin. `pnpm dev` on the host
    // sends /api to that stack instead (CLIENT_PORT, 30600 by default).
    proxy: {
      '/api': process.env.API_PROXY_TARGET ?? `http://localhost:${process.env.CLIENT_PORT ?? 30600}`,
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    // Node's fetch needs an absolute URL; the browser resolves /api against the page.
    env: { VITE_API_BASE_URL: 'http://localhost/api' },
    // `pnpm test:cov`, the suite BFAST runs (tests.services in .vscode/bfast.json), writes coverage/lcov.info.
    coverage: {
      reporter: ['text-summary', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx'],
    },
  },
});
