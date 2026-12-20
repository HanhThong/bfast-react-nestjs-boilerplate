import type { Locator, Page } from '@playwright/test';
import type { Account } from '../data/accounts.ts';

/** A field's hint or error is its accessible description: `expect(field).toHaveAccessibleDescription()`. */
export class SignUpPage {
  readonly heading: Locator;
  readonly username: Locator;
  readonly name: Locator;
  readonly password: Locator;
  readonly confirm: Locator;
  readonly submit: Locator;
  readonly error: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.username = page.locator('input[name="username"]');
    this.name = page.locator('input[name="name"]');
    this.password = page.locator('input[name="password"]');
    this.confirm = page.locator('input[name="confirm"]');
    this.submit = page.locator('form button[type="submit"]');
    this.error = page.locator('form [role="alert"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/sign-up');
    await this.username.waitFor();
  }

  async fill(account: Account, confirm = account.password): Promise<void> {
    await this.username.fill(account.username);
    await this.name.fill(account.name);
    await this.password.fill(account.password);
    await this.confirm.fill(confirm);
  }
}
