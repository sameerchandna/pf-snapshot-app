// Screenshot harness for the Expo web build (design-refresh verification loop).
// Prereqs: `npm i --no-save playwright-core` and the Expo web server running:
//   CI=1 npx expo start --web --port 8090
// Usage: node scripts/design-shot.js <name> [actions...]
//   tap:<visible text>  — taps the first element containing the text
//   scroll:<pixels>     — scrolls the tallest scrollable container by N pixels
//   seed                — pre-load the test profile (see scripts/seed-test-profile.ts)
//   dark                — emulate prefers-color-scheme: dark
// Output: screenshots/<name>.png (git-ignored)
const { chromium } = require('playwright-core');
const path = require('path');

const OUT = path.join(__dirname, '..', 'screenshots');
const URL = process.env.SHOT_URL || 'http://localhost:8090';

(async () => {
  const name = process.argv[2] || 'home';
  const actions = process.argv.slice(3);
  const browser = await chromium.launch({
    executablePath: ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome'].find((p) => require('fs').existsSync(p)),
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: actions.includes('dark') ? 'dark' : 'light' });
  if (actions.includes('seed')) {
    // Seed the test profile (run scripts/seed-test-profile.ts first): web Alert.alert is a no-op,
    // so Settings → "Load Test Profile" can't be driven from here.
    const seed = require('fs').readFileSync(path.join(OUT, 'testProfile.json'), 'utf8');
    await page.addInitScript((json) => window.localStorage.setItem('@profiles_state', json), seed);
  }
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  page.on('dialog', d => d.accept());
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(4000);
  for (const a of actions) {
    if (a.startsWith('tap:')) {
      const text = a.slice(4);
      await page.locator(`text=${text}`).first().click({ timeout: 10000 });
      await page.waitForTimeout(1500);
    } else if (a.startsWith('scroll:')) {
      const px = parseInt(a.slice(7), 10);
      await page.evaluate((dy) => {
        const scrollers = Array.from(document.querySelectorAll('div'))
          .filter(el => el.scrollHeight > el.clientHeight + 10);
        scrollers.sort((a, b) => (b.scrollHeight - b.clientHeight) - (a.scrollHeight - a.clientHeight));
        if (scrollers[0]) scrollers[0].scrollTop += dy;
      }, px);
      await page.waitForTimeout(600);
    }
  }
  const fs = require('fs');
  fs.mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  console.log('saved', `${name}.png`);
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
