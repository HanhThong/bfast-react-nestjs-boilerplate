import type { Locator, Page } from '@playwright/test';

export class LanguageMenu {
  readonly button: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.button = page.locator('header button[aria-haspopup="menu"]');
  }

  /** By its own name (`Tiếng Việt`), which reads the same in every language. */
  async choose(nativeName: string): Promise<void> {
    await this.button.click();
    await this.page.getByRole('menuitemradio', { name: nativeName }).click();
  }
}
