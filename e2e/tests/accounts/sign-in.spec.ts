import { newAccount } from '../../data/accounts.ts';
import { expect, test } from '../../fixtures/test.ts';

const SHARED_ERROR = 'Incorrect username or password.';

test('TC-1.2.1.1 Signing in opens the home page, greeted by name', async ({ app, api }) => {
  const account = await api.createAccount('Emma Wilson');
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText('Welcome, Emma Wilson');
  expect(app.path()).toBe('/');
});

test('TC-1.2.2.1 A wrong password shows the shared error', async ({ app, api }) => {
  const account = await api.createAccount();
  await app.signIn.open();
  await app.signIn.signIn({ username: account.username, password: 'not-the-password' });
  await expect(app.signIn.error).toHaveText(SHARED_ERROR);
  expect(app.path()).toBe('/sign-in');
});

test('TC-1.2.2.2 An unknown username shows the same error', async ({ app }) => {
  await app.signIn.open();
  await app.signIn.signIn({ username: newAccount().username, password: 'not-the-password' });
  await expect(app.signIn.error).toHaveText(SHARED_ERROR);
  expect(app.path()).toBe('/sign-in');
});

test('TC-1.2.3.1 After five wrong passwords the right one is refused for a while', async ({ app, api }) => {
  const account = await api.createAccount();
  await api.failSignIns(account.username, 5);
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.signIn.error).toHaveText('Too many attempts. Try again in 15 minutes.');
  expect(app.path()).toBe('/sign-in');
});

test('TC-1.2.4.1 Opening the home page signed out leads through sign-in back home', async ({ app, api }) => {
  const account = await api.createAccount();
  await app.home.open();
  await expect(app.signIn.notice).toHaveText('Sign in to continue.');
  expect(app.path()).toBe('/sign-in');
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText(`Welcome, ${account.name}`);
  expect(app.path()).toBe('/');
});
