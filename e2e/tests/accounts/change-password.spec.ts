import { expectError } from '../../api/app-api.ts';
import { expect, test } from '../../fixtures/test.ts';

const NEW_PASSWORD = 'Lotus-Pond-2027';

test('TC-1.6.1.1 The new password works and the old one does not', async ({ api }) => {
  const account = await api.createAccount();
  const { accessToken } = await api.signIn(account);

  const changed = await api.changePassword(accessToken, account.password, NEW_PASSWORD);
  expect(changed.status(), await changed.text()).toBe(204);

  expect((await api.logIn({ ...account, password: NEW_PASSWORD })).status()).toBe(200);
  await expectError(await api.logIn(account), 401, 'INVALID_CREDENTIALS');
});

test('TC-1.6.2.1 A wrong current password is refused', async ({ api }) => {
  const account = await api.createAccount();
  const { accessToken } = await api.signIn(account);

  await expectError(await api.changePassword(accessToken, 'not-the-password', NEW_PASSWORD), 400, 'WRONG_PASSWORD');
  expect((await api.logIn(account)).status()).toBe(200);
});

test('TC-1.6.3.1 Changing the password ends the other sessions only', async ({ api }) => {
  const account = await api.createAccount();
  const thisDevice = await api.signIn(account);
  const otherDevice = await api.signIn(account);

  const changed = await api.changePassword(thisDevice.accessToken, account.password, NEW_PASSWORD);
  expect(changed.status(), await changed.text()).toBe(204);

  await expectError(await api.refresh(otherDevice.refreshToken), 401, 'INVALID_REFRESH_TOKEN');
  const renewed = await api.refresh(thisDevice.refreshToken);
  expect(renewed.status(), await renewed.text()).toBe(200);
  const { accessToken } = (await renewed.json()) as { accessToken: string };
  expect((await api.getMe(accessToken)).status()).toBe(200);
});
