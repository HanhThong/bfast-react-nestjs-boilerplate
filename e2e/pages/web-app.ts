import type { Page } from '@playwright/test';
import { HomePage } from './home.page.ts';
import { LanguageMenu } from './language-menu.ts';
import { SignInPage } from './sign-in.page.ts';
import { SignUpPage } from './sign-up.page.ts';

export class WebApp {
  readonly signIn: SignInPage;
  readonly signUp: SignUpPage;
  readonly home: HomePage;
  readonly languageMenu: LanguageMenu;
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.signIn = new SignInPage(page);
    this.signUp = new SignUpPage(page);
    this.home = new HomePage(page);
    this.languageMenu = new LanguageMenu(page);
  }

  path(): string {
    return new URL(this.page.url()).pathname;
  }
}
