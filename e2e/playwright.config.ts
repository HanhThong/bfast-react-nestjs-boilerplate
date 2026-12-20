import { defineConfig, devices } from '@playwright/test';
import { SLOW, SLOW_MO_MS } from './support/slow.ts';

/** A BFAST environment publishes nginx on AGENT_CLIENT_PORT; the development stack, on CLIENT_PORT. */
const port = process.env.AGENT_CLIENT_PORT ?? process.env.CLIENT_PORT ?? '30600';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  // The evidence reporter empties evidence/ when a run begins, and every test makes its own account: one worker
  // keeps the videos in the order a reviewer reads the tickets.
  workers: 1,
  timeout: SLOW ? 180_000 : 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['./support/evidence-reporter.ts']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${port}`,
    // The app opens in the browser's language: English, unless a test asks for another (tests/languages/).
    locale: 'en-US',
    launchOptions: { slowMo: SLOW_MO_MS },
    video: {
      mode: 'on',
      size: { width: 1280, height: 720 },
      show: {
        actions: SLOW ? { duration: SLOW_MO_MS, position: 'bottom', cursor: 'pointer' } : undefined,
        test: { level: 'title', position: 'top-left', fontSize: 11 },
      },
    },
    trace: 'on',
    screenshot: 'only-on-failure',
  },
});
