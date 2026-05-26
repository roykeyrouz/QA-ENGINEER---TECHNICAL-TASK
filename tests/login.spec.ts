import { test, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { loginCredentials } from '../utils/testData';

// ── Keyword: Login ────────────────────────────────────────────────────────────
// When expectSuccess=true  → fills credentials and waits for dashboard redirect
// When expectSuccess=false → fills credentials and submits; test asserts the error

async function Login(page: Page, email: string, password: string, expectSuccess = true) {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.clickLoginButton();
  await loginPage.login(email, password);

  if (expectSuccess) {
    await page.waitForURL(/dashboard/, { timeout: 15000 }).catch(() => {});
  }

  return loginPage;
}

// ── Test Cases ────────────────────────────────────────────────────────────────

test.describe('TC02 - Student Login', () => {

  // ── Empty / blank credentials ─────────────────────────────────────────────

  test('Verify Login With Empty Email Function Testing', async ({ page }) => {
    const loginPage = await Login(page, '', loginCredentials.password, false);
    const errors = await loginPage.getValidationErrors();

    expect(await loginPage.isLoggedIn()).toBe(false);
    expect(errors).toContain('email is a required field');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Login With Empty Password Function Testing', async ({ page }) => {
    const loginPage = await Login(page, loginCredentials.email, '', false);
    const errors = await loginPage.getValidationErrors();

    expect(await loginPage.isLoggedIn()).toBe(false);
    expect(errors).toContain('password is a required field');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Login With Empty Email And Password Function Testing', async ({ page }) => {
    const loginPage = await Login(page, '', '', false);
    const errors = await loginPage.getValidationErrors();

    expect(await loginPage.isLoggedIn()).toBe(false);
    expect(errors).toContain('email is a required field');
    expect(errors).toContain('password is a required field');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Invalid email format ───────────────────────────────────────────────────

  test('Verify Login With Invalid Email Format Function Testing', async ({ page }) => {
    const loginPage = await Login(page, 'notanemail', 'TestPass@123!', false);
    const errors = await loginPage.getValidationErrors();

    expect(await loginPage.isLoggedIn()).toBe(false);
    expect(errors).toContain('Invalid email address');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Wrong password ─────────────────────────────────────────────────────────

  test('Verify Login With Wrong Password Function Testing', async ({ page }) => {
    const loginPage = await Login(page, loginCredentials.email, 'WrongPass@999!', false);
    const error = await loginPage.getErrorMessage();

    expect(await loginPage.isLoggedIn()).toBe(false);
    expect(error).toBe('invalid credentials');
    console.log(`✅ PASS: ${error}`);
  });

  // ── Unregistered email ─────────────────────────────────────────────────────

  test('Verify Login With Unregistered Email Function Testing', async ({ page }) => {
    const loginPage = await Login(page, 'nobody@nowhere.com', 'TestPass@123!', false);
    const error = await loginPage.getErrorMessage();

    expect(await loginPage.isLoggedIn()).toBe(false);
    expect(error).toBe('invalid credentials');
    console.log(`✅ PASS: ${error}`);
  });

  // ── Valid credentials ──────────────────────────────────────────────────────
  // Pre-condition: run npm run test:registration first — it registers, verifies
  // the email automatically via Yopmail, and saves credentials for this test.

  test('Verify Login With Valid Credentials Function Testing', async ({ page }) => {
    console.log(`\n🔐 Attempting login with: ${loginCredentials.email}`);
    const loginPage = await Login(page, loginCredentials.email, loginCredentials.password, true);

    expect(await loginPage.isLoggedIn()).toBe(true);
    console.log('✅ PASS: Login successful.');
  });

});
