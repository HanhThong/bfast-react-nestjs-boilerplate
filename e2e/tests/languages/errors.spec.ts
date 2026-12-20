import { newAccount } from '../../data/accounts.ts';
import { expect, test } from '../../fixtures/test.ts';

test('TC-2.2.1.1 A wrong password in Vietnamese shows the error in Vietnamese', async ({ app, api }) => {
  const account = await api.createAccount();
  await app.signIn.open();
  await app.languageMenu.choose('Tiếng Việt');
  await expect(app.signIn.heading).toHaveText('Đăng nhập');

  await app.signIn.signIn({ username: account.username, password: 'not-the-password' });
  await expect(app.signIn.error).toHaveText('Sai tên đăng nhập hoặc mật khẩu.');
});

test('TC-2.2.3.1 An error code the web does not know shows the general message', async ({ app, page }) => {
  // No backend answers a code outside the contract, so the test answers the sign-in itself, as a newer backend might.
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({ status: 400, json: { statusCode: 400, code: 'SOMETHING_NEW', message: 'A code from the future' } }),
  );
  await app.signIn.open();
  await app.languageMenu.choose('Tiếng Việt');
  await app.signIn.signIn({ username: newAccount().username, password: 'Sunflower2026' });
  await expect(app.signIn.error).toHaveText('Đã có lỗi xảy ra. Vui lòng thử lại.');
});
