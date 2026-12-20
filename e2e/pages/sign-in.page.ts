import type { Locator, Page } from '@playwright/test';
import type { Account } from '../data/accounts.ts';

export class SignInPage {
  readonly heading: Locator;
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;
  readonly notice: Locator;
  readonly signUpLink: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.username = page.locator('input[name="username"]');
    this.password = page.locator('input[name="password"]');
    this.submit = page.locator('form button[type="submit"]');
    this.error = page.locator('form [role="alert"]');
    this.notice = page.getByRole('status');
    this.signUpLink = page.locator('main a[href="/sign-up"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/sign-in');
    await this.username.waitFor();
  }

  async signIn({ username, password }: Pick<Account, 'username' | 'password'>): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
