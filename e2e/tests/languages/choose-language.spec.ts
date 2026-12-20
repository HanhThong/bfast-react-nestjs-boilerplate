import { newAccount } from '../../data/accounts.ts';
import { expect, test } from '../../fixtures/test.ts';

test('TC-2.1.1.1 Switching to Vietnamese translates the page and its error', async ({ app, page }) => {
  await app.signIn.open();
  await app.signIn.signIn({ username: newAccount().username, password: 'not-the-password' });
  await expect(app.signIn.error).toHaveText('Incorrect username or password.');

  await app.languageMenu.choose('Tiếng Việt');
  await expect(app.signIn.heading).toHaveText('Đăng nhập');
  await expect(app.signIn.error).toHaveText('Sai tên đăng nhập hoặc mật khẩu.');
  await expect(page).toHaveTitle(/^Đăng nhập · /);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
});

test('TC-2.1.1.2 Choosing a language in the account menu translates the home page', async ({ app, api }) => {
  const account = await api.createAccount('Emma Wilson');
  await app.signIn.open();
  await app.signIn.signIn(account);
  await expect(app.home.heading).toHaveText('Welcome, Emma Wilson');

  await app.home.chooseLanguage('Tiếng Việt');
  await expect(app.home.heading).toHaveText('Chào mừng, Emma Wilson');
});

test('TC-2.1.2.1 Japanese is still chosen after a reload', async ({ app, page }) => {
  await app.signIn.open();
  await app.languageMenu.choose('日本語');
  await expect(app.signIn.heading).toHaveText('ログイン');
  await page.reload();
  await expect(app.signIn.heading).toHaveText('ログイン');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
});

test.describe('on a French browser', () => {
  test.use({ locale: 'fr-FR' });

  test('TC-2.1.3.1 A French browser opens the app in French', async ({ app }) => {
    await app.signIn.open();
    await expect(app.signIn.heading).toHaveText('Se connecter');
  });
});

test.describe('on a German browser', () => {
  test.use({ locale: 'de-DE' });

  test('TC-2.1.4.1 A German browser opens the app in Vietnamese', async ({ app }) => {
    await app.signIn.open();
    await expect(app.signIn.heading).toHaveText('Đăng nhập');
  });
});
