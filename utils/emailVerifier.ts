import { chromium, Page } from '@playwright/test';

async function findEstestsLink(page: Page): Promise<string | null> {
  // frame.content() reads raw HTML via CDP — works even on sandboxed iframes
  for (const frame of page.frames()) {
    try {
      const html = await frame.content();
      const match = html.match(/https:\/\/egypt\.estests\.com\/[^\s<>"'\n\r]+/);
      if (match) return match[0].trim();
    } catch { /* frame not accessible */ }
  }
  return null;
}

async function clickFirstEmail(page: Page): Promise<boolean> {
  const rowSelectors = ['.mail', '.lm', '.m', 'div[onclick]', 'li[onclick]'];
  for (const frame of page.frames()) {
    for (const sel of rowSelectors) {
      try {
        const items = await frame.locator(sel).all();
        if (items.length > 0) {
          await items[0].click({ timeout: 3000 });
          return true;
        }
      } catch { /* not found in this frame */ }
    }
  }
  return false;
}

// Set HEADLESS=true in env to hide the Yopmail browser window.
export async function waitForVerificationLink(emailUsername: string, timeoutMs = 90000): Promise<string> {
  const browser = await chromium.launch({ headless: process.env.HEADLESS === 'true' });
  const page = await browser.newPage();

  try {
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      await page.goto(`https://yopmail.com/en/?login=${emailUsername}`, {
        waitUntil: 'domcontentloaded',
      });
      await page.waitForTimeout(2000);

      const earlyLink = await findEstestsLink(page);
      if (earlyLink) return earlyLink;

      const clicked = await clickFirstEmail(page);
      if (clicked) {
        await page.waitForTimeout(3000);
        const link = await findEstestsLink(page);
        if (link) return link;
      }

      await page.waitForTimeout(5000);
    }

    throw new Error(
      `No verification email received for ${emailUsername}@yopmail.com within ${timeoutMs / 1000}s`
    );
  } finally {
    await browser.close();
  }
}
