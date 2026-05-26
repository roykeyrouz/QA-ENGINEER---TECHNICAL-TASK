import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.page.goto('/');
    await this.page.getByRole('button', { name: /login/i }).waitFor({ state: 'visible', timeout: 15000 });
  }

  async clickLoginButton() {
    await this.page.getByRole('button', { name: /login/i }).first().click();
    await this.page.locator('input[name="email"]').waitFor({ state: 'visible', timeout: 10000 });
  }

  async login(email: string, password: string) {
    await this.page.locator('input[name="email"]').fill(email);
    await this.page.locator('input[name="password"]').fill(password);
    await this.uncheckSchoolCheckbox();
    await this.page.getByRole('button', { name: /login|sign in/i }).click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async isLoggedIn(): Promise<boolean> {
    return this.page.url().includes('/dashboard');
  }

  // Server-side toast errors (notistack) — wrong password / unregistered email
  async getErrorMessage(): Promise<string | null> {
    const toast = this.page.locator('.notistack-MuiContent-error #notistack-snackbar');
    try {
      await toast.waitFor({ state: 'visible', timeout: 5000 });
      const text = await toast.textContent();
      return text ? text.trim() : null;
    } catch {
      return null;
    }
  }

  private async uncheckSchoolCheckbox() {
    const checkbox = this.page.getByLabel('I am a school', { exact: false });
    if (await checkbox.isChecked().catch(() => false)) {
      await checkbox.uncheck();
    }
  }
}
