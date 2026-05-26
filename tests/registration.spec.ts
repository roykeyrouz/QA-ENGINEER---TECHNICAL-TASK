import { test, expect, Page } from '@playwright/test';
import { RegistrationPage, StudentData } from '../pages/RegistrationPage';
import { studentData, saveLoginCredentials } from '../utils/testData';
import { waitForVerificationLink } from '../utils/emailVerifier';

// ── Keyword: Register Student ─────────────────────────────────────────────────
// When expectSuccess=true  → completes all 3 steps and waits for confirmation
// When expectSuccess=false → submits step 1 only so the test can assert the error

async function RegisterStudent(page: Page, overrides: Partial<StudentData> = {}, expectSuccess = true) {
  const data: StudentData = { ...studentData, ...overrides };
  const reg = new RegistrationPage(page);

  await reg.navigate();
  await reg.fillStep1(data);

  if (expectSuccess) {
    await page.waitForTimeout(1000);
    await reg.clickNext();
    await reg.fillStep2(data);
    await reg.clickNext();
    await reg.submitForm();
  } else {
    await reg.clickNext();
  }

  return reg;
}

// ── Keyword: Register Student Step 2 ─────────────────────────────────────────
// Completes step 1 with valid data, advances to step 2, fills with overrides,
// then clicks Next so the test can assert step 2 validation errors.

async function RegisterStudentStep2(page: Page, overrides: Partial<StudentData> = {}) {
  const data: StudentData = { ...studentData, ...overrides };
  const reg = new RegistrationPage(page);

  await reg.navigate();
  await reg.fillStep1(studentData);
  await page.waitForTimeout(1000);
  await reg.clickNext();

  await reg.fillStep2(data);
  await reg.clickNext();

  return reg;
}

// ── Test Cases ────────────────────────────────────────────────────────────────

test.describe('TC01 - Student Registration (Egypt)', () => {

  // ── Valid registration ─────────────────────────────────────────────────────
  test('Verify Register With Valid Credentials Function Testing', async ({ page }) => {
    test.setTimeout(120000);
    console.log(`\n📋 Registering with email: ${studentData.email}`);

    const reg = await RegisterStudent(page, {}, true);
    const confirmed = await reg.isConfirmationVisible();
    expect(confirmed, 'Should show confirmation and verification email sent').toBe(true);

    const emailUsername = studentData.email.split('@')[0];
    console.log(`📬 Waiting for verification email at ${studentData.email}...`);
    const verificationLink = await waitForVerificationLink(emailUsername);
    await page.goto(verificationLink);
    await page.waitForLoadState('domcontentloaded');

    saveLoginCredentials(studentData.email, studentData.password);
    console.log('✅ PASS: Registration complete — email verified automatically.');
    console.log(`📧 Email: ${studentData.email}`);
    console.log('💾 Credentials saved for login tests.');
  });

  // ── Email validation ───────────────────────────────────────────────────────
  test('Verify Register With Invalid Email Format Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { email: 'notanemail' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('email must be a valid email');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Empty Email Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { email: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors.length, 'Should show at least one error').toBeGreaterThan(0);
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Email Confirm Mismatch Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { emailConfirm: 'different@gmail.com' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Email does not match');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Name validation ────────────────────────────────────────────────────────
  test('Verify Register With Empty Name Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { name: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors.length, 'Should show at least one error').toBeGreaterThan(0);
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Password validation ────────────────────────────────────────────────────
  test('Verify Register With Password Under 10 Characters Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { password: 'Short@1', passwordConfirm: 'Short@1' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('password must be at least 10 characters');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Password Confirm Mismatch Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { passwordConfirm: 'DifferentPass@999!' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Password does not match');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Nationality validation ─────────────────────────────────────────────────
  test('Verify Register With Empty Nationality Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { nationality: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Enter your nationality');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Date of Birth validation ───────────────────────────────────────────────
  test('Verify Register With Empty Date Of Birth Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { dateOfBirth: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Enter your date of birth');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Date Of Birth Under 15 Years Old Function Testing', async ({ page }) => {
    // DOB 2013-01-01 = 13 years old; national ID encodes the same date to avoid ID-mismatch error
    const reg = await RegisterStudent(page, {
      dateOfBirth: '01/01/2013',
      nationalIdNumber: '31301010100014',
    }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Please enter a valid date (Above 15 years old)');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Date Of Birth In The Future Function Testing', async ({ page }) => {
    // Future date; national ID encodes same date to avoid ID-mismatch error
    const reg = await RegisterStudent(page, {
      dateOfBirth: '01/01/2028',
      nationalIdNumber: '32801010100014',
    }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Please enter a valid date (Above 15 years old)');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Mobile validation ──────────────────────────────────────────────────────
  test('Verify Register With Empty Mobile Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { mobile: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Enter your mobile number');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Address validation ─────────────────────────────────────────────────────
  test('Verify Register With Empty Country Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { country: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('country is a required field');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Empty City Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { city: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Enter your city');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Empty Address Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { address: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Enter your address');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── National ID validation ─────────────────────────────────────────────────
  test('Verify Register With Empty National ID Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { nationalIdNumber: '' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Enter your ID number');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With National ID Under 14 Characters Function Testing', async ({ page }) => {
    const reg = await RegisterStudent(page, { nationalIdNumber: '1234567890' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('ID number should be 14 numbers');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With National ID Not Matching Date Of Birth Function Testing', async ({ page }) => {
    // ID encodes day 16 but DOB is day 15 — date portion mismatch
    const reg = await RegisterStudent(page, { nationalIdNumber: '30001160100014' }, false);
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('Id number must match the date of birth');
    console.log(`✅ PASS: ${errors}`);
  });

  // ── Step 2 validation ──────────────────────────────────────────────────────

  test('Verify Register With Empty School Function Testing', async ({ page }) => {
    const reg = await RegisterStudentStep2(page, { skipSchool: true });
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('choose a school!');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Empty Grade Function Testing', async ({ page }) => {
    const reg = await RegisterStudentStep2(page, { skipGrade: true });
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('choose a grade!');
    console.log(`✅ PASS: ${errors}`);
  });

  test('Verify Register With Empty Graduation Year Function Testing', async ({ page }) => {
    const reg = await RegisterStudentStep2(page, { skipGraduationYear: true });
    const errors = await reg.getValidationErrors();
    expect(errors).toContain('choose a graduation year!');
    console.log(`✅ PASS: ${errors}`);
  });

});
