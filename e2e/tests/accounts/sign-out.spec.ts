import { expectError } from '../../api/app-api.ts';
import { expect, test } from '../../fixtures/test.ts';

test('TC-1.4.1.1 Signing out from the account menu opens sign-in', async ({ app, api }) => {
  const account = await api.createAccount();
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);

  await app.home.signOut();
  await expect(app.signIn.notice).toHaveText('You’ve been signed out.');
  expect(app.path()).toBe('/sign-in');
});

test('TC-1.4.2.1 Back after signing out does not show the home page', async ({ app, api, page }) => {
  const account = await api.createAccount();
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);
  await app.home.signOut();
  await expect(app.signIn.notice).toHaveText('You’ve been signed out.');

  // Signing in and out replace their history entries, so Back leaves the app rather than reopening the home page.
  await page.goBack();
  await page.waitForLoadState();
  await expect(page.getByRole('heading', { name: `Welcome, ${account.name}` })).toHaveCount(0);
  expect(app.path()).not.toBe('/');
});

test('TC-1.4.2.2 Reloading after signing out stays on sign-in', async ({ app, api, page }) => {
  const account = await api.createAccount();
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);
  await app.home.signOut();
  await expect(app.signIn.notice).toHaveText('You’ve been signed out.');

  await page.reload();
  await expect(app.signIn.heading).toHaveText('Sign in');
  expect(app.path()).toBe('/sign-in');
  await app.home.open();
  await expect(app.signIn.notice).toHaveText('Sign in to continue.');
  expect(app.path()).toBe('/sign-in');
});

test('TC-1.4.3.1 A signed-out session’s renewal token is refused', async ({ api }) => {
  const account = await api.createAccount();
  const tokens = await api.signIn(account);
  const signedOut = await api.logOut(tokens.refreshToken);
  expect(signedOut.status(), await signedOut.text()).toBe(204);
  await expectError(await api.refresh(tokens.refreshToken), 401, 'INVALID_REFRESH_TOKEN');
});
