import fs from 'fs';
import path from 'path';

const uniqueId = Date.now();

// Egyptian NID: 3(century) + 00(yr) + 01(mo) + 15(day) + 01(Cairo) + seq(4) + check(1)
// Only the sequence varies per run; date portion must match dateOfBirth (01/15/2000)
const seq = String(uniqueId % 9000 + 1000); // 4-digit number 1000–9999
const nationalId = `300011501${seq}0`; // 14 digits total

export const studentData = {
  name: 'Test Student QA Testing',
  arabicName: 'اختبار ضمان الجودة للطلاب',
  email: `testqa${uniqueId}@yopmail.com`,
  password: 'TestPass@123!',

  // MUI Select options — must match visible text in the dropdown
  nationality: 'Egypt',
  gender: 'Male',
  country: 'Egypt',

  // Date in MM/DD/YYYY format (matches the site's placeholder)
  dateOfBirth: '01/15/2000',

  // Egyptian mobile number (without country code — +20 is already shown)
  mobile: '01111111112',
  landline: '223456789',

  city: 'Cairo',
  address: '123 Test Street, Maadi',
  address2: 'Building 5',

  // Egyptian National ID: 3(century) + 000115(YYMMDD) + 01(Cairo) + 0001(seq) + 4(check) = 14 digits
  // Must match dateOfBirth — the site validates the embedded date portion
  nationalIdNumber: nationalId,
  passportNumber: 'A12345678',

  yearOfGraduation: '2024',
  schoolName: 'Test School Cairo',
};

// ── Credentials persistence ───────────────────────────────────────────────────
// TC01 saves credentials after a successful registration so TC02 can read them
// in a separate run without needing to set env vars manually.

const credentialsFile = path.resolve(__dirname, '../playwright/.auth/credentials.json');

export function saveLoginCredentials(email: string, password: string): void {
  fs.mkdirSync(path.dirname(credentialsFile), { recursive: true });
  fs.writeFileSync(credentialsFile, JSON.stringify({ email, password }, null, 2));
}

function loadSavedCredentials(): { email: string; password: string } | null {
  try {
    return JSON.parse(fs.readFileSync(credentialsFile, 'utf-8'));
  } catch {
    return null;
  }
}

const saved = loadSavedCredentials();

// Priority: env vars → saved from TC01 → current run's studentData
export const loginCredentials = {
  email: process.env.TEST_EMAIL || saved?.email || studentData.email,
  password: process.env.TEST_PASSWORD || saved?.password || studentData.password,
};
