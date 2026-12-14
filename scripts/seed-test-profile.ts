/**
 * Writes screenshots/testProfile.json from fixtures/testProfile.ts so the
 * design-shot harness can seed the web build's storage ("seed" action).
 *
 * Run: npx tsx scripts/seed-test-profile.ts
 */
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { testProfile } from '../fixtures/testProfile';

const out = join(__dirname, '..', 'screenshots');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'testProfile.json'), JSON.stringify(testProfile));
console.log('wrote screenshots/testProfile.json');
