import { expectError } from '../../api/app-api.ts';
import { expect, test } from '../../fixtures/test.ts';
import { requestsTo } from '../../support/requests.ts';

test('TC-1.3.1.1 Reloading the home page keeps the user signed in', async ({ app, api, page }) => {
  const account = await api.createAccount();
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);
  await page.reload();
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);
  expect(app.path()).toBe('/');
});

test('TC-1.3.2.1 An expired access token is renewed without asking to sign in', async ({ app, api, page }) => {
  const account = await api.createAccount();
  // An access token lives 15 minutes: the test answers the first profile request itself, the way the API answers
  // one whose access token has expired. Everything after it, the renewal included, is the real API.
  let expired = false;
  await page.route('**/api/users/me', async (route) => {
    if (expired || route.request().method() !== 'GET') return route.continue();
    expired = true;
    await route.fulfill({
      status: 401,
      json: { statusCode: 401, code: 'UNAUTHORIZED', message: 'The access token has expired' },
    });
  });
  await app.signIn.open();
  // From here on: opening the page already tried to restore a session, which is not what this test counts.
  const renewals = requestsTo(page, '/api/auth/refresh');
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);
  expect(expired).toBe(true);
  expect(renewals).toHaveLength(1);
  expect(app.path()).toBe('/');
});

test('TC-1.3.3.1 A reused renewal token is refused and ends the session', async ({ api }) => {
  const account = await api.createAccount();
  const first = await api.signIn(account);

  const renewed = await api.refresh(first.refreshToken);
  expect(renewed.status(), await renewed.text()).toBe(200);
  const second = (await renewed.json()) as { refreshToken: string };

  await expectError(await api.refresh(first.refreshToken), 401, 'INVALID_REFRESH_TOKEN');
  await expectError(await api.refresh(second.refreshToken), 401, 'INVALID_REFRESH_TOKEN');
});
