import { expectError } from '../../api/app-api.ts';
import { newAccount } from '../../data/accounts.ts';
import { expect, test } from '../../fixtures/test.ts';
import { requestsTo } from '../../support/requests.ts';

test('TC-1.1.1.1 A new account lands on the home page, greeted by name', async ({ app }) => {
  const account = newAccount('Emma Wilson');
  await app.signUp.open();
  await app.signUp.fill(account);
  await app.signUp.submit.click();
  await expect(app.home.heading).toHaveText('Welcome, Emma Wilson');
  expect(app.path()).toBe('/');
});

test('TC-1.1.2.1 A taken username in capitals is refused', async ({ app, api }) => {
  const taken = await api.createAccount();
  await app.signUp.open();
  await app.signUp.fill({ ...newAccount(), username: taken.username.toUpperCase() });
  await app.signUp.submit.click();
  await expect(app.signUp.username).toHaveAccessibleDescription('This username is already taken.');
  expect(app.path()).toBe('/sign-up');
});

test('TC-1.1.3.1 A 2-character username is refused on the form', async ({ app, page }) => {
  const sent = requestsTo(page, '/api/auth/register');
  await app.signUp.open();
  await app.signUp.fill({ ...newAccount(), username: 'ab' });
  await app.signUp.submit.click();
  await expect(app.signUp.username).toHaveAccessibleDescription('Must be 3–32 characters.');
  expect(sent).toEqual([]);
});

test('TC-1.1.3.2 A username with a space is refused on the form', async ({ app, page }) => {
  const sent = requestsTo(page, '/api/auth/register');
  await app.signUp.open();
  await app.signUp.fill({ ...newAccount(), username: 'emma wilson' });
  await app.signUp.submit.click();
  await expect(app.signUp.username).toHaveAccessibleDescription('Use only a–z, 0–9, dots and underscores.');
  expect(sent).toEqual([]);
});

test('TC-1.1.3.3 The API refuses a username outside the rules', async ({ api }) => {
  for (const username of ['ab', 'a'.repeat(33), 'emma wilson', 'emma-wilson']) {
    await expectError(await api.register({ ...newAccount(), username }), 400, 'VALIDATION_FAILED');
  }
});

test('TC-1.1.4.1 A 7-character password is refused on the form', async ({ app, page }) => {
  const sent = requestsTo(page, '/api/auth/register');
  await app.signUp.open();
  await app.signUp.fill({ ...newAccount(), password: 'short12' });
  await app.signUp.submit.click();
  await expect(app.signUp.password).toHaveAccessibleDescription('Must be at least 8 characters.');
  expect(sent).toEqual([]);
});

test('TC-1.1.4.2 The API refuses a password outside 8–128 characters', async ({ api }) => {
  for (const password of ['short12', 'p'.repeat(129)]) {
    await expectError(await api.register({ ...newAccount(), password }), 400, 'VALIDATION_FAILED');
  }
});

test('TC-1.1.5.1 Two different passwords are refused on the form', async ({ app, page }) => {
  const sent = requestsTo(page, '/api/auth/register');
  await app.signUp.open();
  await app.signUp.fill(newAccount(), 'Sunflower2062');
  await app.signUp.submit.click();
  await expect(app.signUp.confirm).toHaveAccessibleDescription('Passwords don’t match.');
  expect(sent).toEqual([]);
});
