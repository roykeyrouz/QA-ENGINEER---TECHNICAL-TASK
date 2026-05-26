import { Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async getValidationErrors(): Promise<string[]> {
    await this.page.locator('p.Mui-error').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    const els = this.page.locator('p.Mui-error');
    const count = await els.count();
    const texts: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = await els.nth(i).textContent();
      if (text) texts.push(text.trim().replace(/^\*\s*/, ''));
    }
    return texts;
  }
}
