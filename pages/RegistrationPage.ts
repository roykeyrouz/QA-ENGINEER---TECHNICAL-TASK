import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface StudentData {
  name: string;
  arabicName: string;
  email: string;
  emailConfirm?: string;    // defaults to email if omitted
  password: string;
  passwordConfirm?: string; // defaults to password if omitted
  nationality: string;
  dateOfBirth: string;      // MM/DD/YYYY — empty string skips the picker
  gender: string;
  mobile: string;
  landline: string;
  country: string;
  city: string;
  address: string;
  address2: string;
  nationalIdNumber: string;
  passportNumber: string;
  yearOfGraduation: string;
  schoolName: string;
  skipSchool?: boolean;
  skipGrade?: boolean;
  skipGraduationYear?: boolean;
}

export class RegistrationPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.page.goto('/registration/student');
    await this.page.locator('input[name="name"]').waitFor({ state: 'visible', timeout: 15000 });
  }

  // ── Step 1: Fill all personal information ────────────────────────────────────

  async fillStep1(data: StudentData) {
    await this.page.locator('input[name="name"]').fill(data.name);
    await this.page.locator('input[name="namear"]').fill(data.arabicName);
    await this.page.locator('input[name="email"]').fill(data.email);
    await this.page.locator('input[name="emailconfirm"]').fill(data.emailConfirm ?? data.email);
    await this.page.locator('input[name="password"]').fill(data.password);
    await this.page.locator('input[name="passwordconfirm"]').fill(data.passwordConfirm ?? data.password);

    if (data.nationality) {
      await this.selectMuiDropdown('#nationality', data.nationality);
    }

    if (data.dateOfBirth) {
      await this.fillDateOfBirth(data.dateOfBirth);
    }

    if (data.gender) {
      await this.selectMuiDropdown('#gender', data.gender);
    }

    await this.page.locator('input[name="phone"]').fill(data.mobile);
    await this.page.locator('input[name="landline"]').fill(data.landline);

    if (data.country) {
      await this.selectMuiDropdown('#mui-component-select-country', data.country);
    }

    await this.page.locator('input[name="addresses.city"]').fill(data.city);
    await this.page.locator('input[name="addresses.address1"]').fill(data.address);
    await this.page.locator('input[name="addresses.address2"]').fill(data.address2);

    await this.page.locator('input[name="profilePicture"]').setInputFiles('./fixtures/sample-photo.png');

    await this.page.locator('input[name="id.number"]').fill(data.nationalIdNumber);
    await this.page.locator('input[name="photo"]').setInputFiles('./fixtures/sample-id.png');
    await this.page.locator('input[name="id.passportNumber"]').fill(data.passportNumber);
    await this.page.locator('input[name="passportPhoto"]').setInputFiles('./fixtures/sample-passport.png');
  }

  // ── Step 2: School and academic information ───────────────────────────────────

  async fillStep2(data: StudentData) {
    await this.page.locator('[id="education.school"]').waitFor({ state: 'visible', timeout: 15000 });

    if (!data.skipSchool) {
      await this.selectMuiOptionByIndex('[id="education.school"]', 1);

      const otherSchoolInput = this.page.locator('input[name="otherSchool"]');
      if (await otherSchoolInput.isVisible().catch(() => false)) {
        await otherSchoolInput.fill(data.schoolName);
      }
    }

    if (!data.skipGrade) {
      await this.selectMuiOptionByIndex('[id="education.grade"]', 0);
    }

    if (!data.skipGraduationYear) {
      await this.selectMuiDropdown('[id="education.schoolGraduationDate"]', data.yearOfGraduation);
    }
  }

  // ── Navigation ───────────────────────────────────────────────────────────────

  async clickNext() {
    await this.page.locator('button[type="submit"]:has-text("Next")').click();
    await this.page.waitForTimeout(1500);
  }

  async submitForm() {
    await this.page.locator('button[type="submit"]:has-text("Submit")').click();
    await this.page.waitForTimeout(2000);
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  async isConfirmationVisible(): Promise<boolean> {
    const selectors = [
      'text=/check your email/i',
      'text=/email sent/i',
      'text=/registered successfully/i',
      'text=/verify/i',
      'text=/confirmation/i',
      '.alert-success',
      '[class*="success"]',
      '.swal2-container',
    ];

    for (const selector of selectors) {
      const el = this.page.locator(selector).first();
      if (await el.isVisible().catch(() => false)) {
        return true;
      }
    }
    return false;
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  private async selectMuiDropdown(comboboxId: string, optionLabel: string) {
    await this.page.locator(comboboxId).click();
    const listbox = this.page.locator('ul[role="listbox"]');
    await listbox.waitFor({ state: 'visible', timeout: 5000 });
    await listbox.locator('li[role="option"]').filter({ hasText: optionLabel }).first().click();
  }

  private async selectMuiOptionByIndex(comboboxSelector: string, index: number) {
    await this.page.locator(comboboxSelector).click();
    const listbox = this.page.locator('ul[role="listbox"]');
    await listbox.waitFor({ state: 'visible', timeout: 5000 });
    const option = listbox.locator('li[role="option"]').nth(index);
    await option.waitFor({ state: 'visible', timeout: 10000 });
    await option.click();
  }

  private async fillDateOfBirth(date: string) {
    const [monthStr, dayStr, yearStr] = date.split('/');
    const targetMonth = parseInt(monthStr);

    await this.page.locator('input[name="dob"]').click();
    await this.page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
    await this.page.waitForTimeout(300);

    await this.page.locator('button.MuiPickersCalendarHeader-switchViewButton').click();
    await this.page.waitForTimeout(300);

    await this.page.getByRole('radio', { name: yearStr }).click();
    await this.page.waitForTimeout(300);

    const MONTHS = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
    const label = await this.page.locator('.MuiPickersCalendarHeader-label').textContent() ?? '';
    const currentMonth = MONTHS.findIndex(m => label.includes(m)) + 1;
    const diff = targetMonth - currentMonth;

    const navBtn = diff >= 0
      ? 'button[aria-label="Next month"]'
      : 'button[aria-label="Previous month"]';

    for (let i = 0; i < Math.abs(diff); i++) {
      await this.page.locator(navBtn).click();
      await this.page.waitForTimeout(150);
    }

    const targetTimestamp = new Date(
      parseInt(yearStr),
      parseInt(monthStr) - 1,
      parseInt(dayStr)
    ).getTime();
    await this.page.locator(`button[role="gridcell"][data-timestamp="${targetTimestamp}"]`).click();

    await this.page.locator('.MuiDialogActions-root button:has-text("OK")').click();
  }
}
