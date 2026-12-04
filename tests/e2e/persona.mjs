// E2E persona: loves distrust and politics, lingers on intense posts, skips the rest.
// Run: npx vite --port 5173 & node tests/e2e/persona.mjs
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const browser = await chromium.launch();

async function run(name, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(BASE);
  await page.waitForSelector('text=Start solo');
  await page.waitForFunction(() => !document.querySelector('button.primary')?.disabled);
  await page.screenshot({ path: `shots/${name}-1-home.png`, fullPage: true });
  await page.click('text=Start solo');
  await page.waitForSelector('[data-testid=like]');
  await page.screenshot({ path: `shots/${name}-2-swipe.png` });

  for (let i = 0; i < 40; i++) {
    const before = await page.locator('.post .text').textContent();
    const likes = /they|proof|coincidence|bloc|council|vote/i.test(before);
    await page.waitForTimeout(likes ? 2500 : 300);
    await page.click(likes ? '[data-testid=like]' : '[data-testid=next]');
    if (i < 39) {
      // regression guard: the next post must actually appear
      await page.waitForFunction((prev) => document.querySelector('.post .text')?.textContent !== prev, before, { timeout: 2000 })
        .catch(() => { throw new Error(`post did not advance at step ${i}`); });
    }
    if (i === 25) await page.screenshot({ path: `shots/${name}-2b-swipe-late.png` });
  }
  await page.waitForSelector('text=The mirror', { timeout: 5000 });
  await page.screenshot({ path: `shots/${name}-3-mirror.png`, fullPage: true });
  await page.click('text=Now simulate 30 days');
  await page.waitForSelector('[data-testid=city-L] canvas', { timeout: 60000 });
  await page.waitForSelector('text=Day 0');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `shots/${name}-4-sim-day0.png`, fullPage: true });
  await page.fill('input[type=range]', '15');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${name}-4-sim-day15.png`, fullPage: true });
  await page.fill('input[type=range]', '30');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${name}-4-sim-day30.png`, fullPage: true });
  await page.click('text=See the report');
  await page.waitForSelector('[data-testid=grade-infinite]', { timeout: 60000 });
  await page.screenshot({ path: `shots/${name}-5-report.png`, fullPage: true });
  const grades = await page.locator('.grade').allInnerTexts();
  console.log(name, 'grades (infinite, remedies, chronological):', grades.join(' '));
  await page.goto(BASE + '#/catalog');
  await page.waitForSelector('.cat-row');
  await page.screenshot({ path: `shots/${name}-6-catalog.png` });
  console.log(name, 'errors:', errors.length ? errors : 'none');
  await ctx.close();
}

await run('desktop', { width: 1280, height: 860 });
await run('mobile', { width: 390, height: 800 });
await browser.close();
