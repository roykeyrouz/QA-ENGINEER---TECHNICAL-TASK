import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

// Minimal valid 1x1 pixel PNG (red pixel)
const minimalPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

const fixturesDir = join(__dirname, '..', 'fixtures');
mkdirSync(fixturesDir, { recursive: true });

writeFileSync(join(fixturesDir, 'sample-photo.png'), minimalPng);
writeFileSync(join(fixturesDir, 'sample-id.png'), minimalPng);
writeFileSync(join(fixturesDir, 'sample-passport.png'), minimalPng);

console.log('✅ Test fixture images created in ./fixtures/');
