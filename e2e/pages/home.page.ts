import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly heading: Locator;
  readonly accountButton: Locator;
  readonly languageRow: Locator;
  readonly signOutItem: Locator;
  readonly profileName: Locator;
  readonly profileUsername: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.accountButton = page.locator('header button[aria-haspopup="menu"]');
    this.languageRow = page.locator('[role="menu"] [role="menuitem"][aria-expanded]');
    this.signOutItem = page.locator('[role="menu"] [role="menuitem"]:not([aria-expanded])');
    const profile = page.locator('section[aria-labelledby="profile-title"] dd');
    this.profileName = profile.nth(0);
    this.profileUsername = profile.nth(1);
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async signOut(): Promise<void> {
    await this.accountButton.click();
    await this.signOutItem.click();
  }

  /** By its own name (`Tiếng Việt`), which reads the same in every language. */
  async chooseLanguage(nativeName: string): Promise<void> {
    await this.accountButton.click();
    await this.languageRow.click();
    await this.page.getByRole('menuitemradio', { name: nativeName }).click();
  }
}
