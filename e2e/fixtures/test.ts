import { test as base } from '@playwright/test';
import { AppApi } from '../api/app-api.ts';
import { WebApp } from '../pages/web-app.ts';
import { HOLD_LAST_FRAME_MS } from '../support/slow.ts';

export { expect } from '@playwright/test';

type Fixtures = {
  app: WebApp;
  api: AppApi;
  holdLastFrame: void;
};

export const test = base.extend<Fixtures>({
  app: async ({ page }, use) => {
    await use(new WebApp(page));
  },
  api: async ({ request }, use) => {
    await use(new AppApi(request));
  },
  // In slow mode the page waits a moment after the test before its context closes: a video otherwise stops on the
  // very frame the last assertion passed. It asks for the context, not the page, so a test of the API alone opens no
  // page and records no empty video.
  holdLastFrame: [
    async ({ context }, use) => {
      await use();
      const page = context.pages()[0];
      if (HOLD_LAST_FRAME_MS > 0 && page && !page.isClosed()) await page.waitForTimeout(HOLD_LAST_FRAME_MS);
    },
    { auto: true },
  ],
});
