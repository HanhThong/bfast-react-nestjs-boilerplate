import { expect, test } from '../../fixtures/test.ts';

test('TC-1.5.1.1 The home page shows the display name and the username', async ({ app, api }) => {
  const account = await api.createAccount('Emma Wilson');
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText('Welcome, Emma Wilson');
  await expect(app.home.profileName).toHaveText('Emma Wilson');
  await expect(app.home.profileUsername).toHaveText(account.username);
});

test('TC-1.5.2.1 A new display name is kept', async ({ api }) => {
  const account = await api.createAccount('Emma Wilson');
  const { accessToken } = await api.signIn(account);

  const updated = await api.updateMe(accessToken, 'Emma W.');
  expect(updated.status(), await updated.text()).toBe(200);
  expect(await updated.json()).toMatchObject({ username: account.username, name: 'Emma W.' });

  const me = await api.getMe(accessToken);
  expect(await me.json()).toMatchObject({ username: account.username, name: 'Emma W.' });
});

test('TC-1.5.3.1 The profile has the id, username and name, nothing more', async ({ api }) => {
  const account = await api.createAccount('Emma Wilson');
  const { accessToken } = await api.signIn(account);

  const me = await api.getMe(accessToken);
  expect(me.status(), await me.text()).toBe(200);
  const body = (await me.json()) as Record<string, unknown>;
  expect(Object.keys(body).sort()).toEqual(['id', 'name', 'username']);
  expect(body).toMatchObject({ username: account.username, name: 'Emma Wilson' });
  expect(body.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
});
