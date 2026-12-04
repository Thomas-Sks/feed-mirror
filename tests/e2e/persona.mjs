// E2E persona: likes distrust and politics posts, lingers on them, skips the rest.
// Run with a server up: node tests/e2e/persona.mjs   (BASE_URL to override)
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const browser = await chromium.launch();
const overflows = [];
// Every app screen must fit the viewport: no page scroll, no scroll inside a slide.
async function checkFit(page, label) {
  const r = await page.evaluate(() => {
    const slide = document.querySelector('.slide');
    const main = document.querySelector('.main');
    const nav = document.querySelector('[data-testid=next], [data-testid=finish], [data-testid=to-report], [data-testid=like]');
    return {
      page: document.documentElement.scrollHeight - window.innerHeight,
      main: main ? main.scrollHeight - main.clientHeight : 0,
      slide: slide ? slide.scrollHeight - slide.clientHeight : 0,
      navHidden: nav ? Math.round(nav.getBoundingClientRect().bottom - window.innerHeight) : 0,
    };
  });
  if (r.page > 2 || r.main > 2 || r.slide > 2 || r.navHidden > 0)
    overflows.push(`${label}: page +${r.page}, main +${r.main}, slide +${r.slide}, button below fold +${r.navHidden}`);
}

async function walkDeck(page, prefix) {
  const n = await page.locator('.segments button').count();
  for (let i = 0; i < n; i++) {
    await page.waitForTimeout(450); // let the slide transition finish
    const step = await page.locator('.slide').getAttribute('data-step');
    await page.screenshot({ path: `${prefix}-${String(i + 1).padStart(2, '0')}-${step}.png`, fullPage: true });
    await checkFit(page, `${prefix.split('/').pop()} ${step}`);
    if (i < n - 1) await page.click('[data-testid=next]');
  }
}

async function run(name, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(BASE);
  await page.waitForFunction(() => !document.querySelector('[data-testid=start-solo]')?.disabled);
  await page.screenshot({ path: `shots/${name}-1-home.png`, fullPage: true });
  await page.click('[data-testid=start-solo]');
  await page.waitForSelector('[data-testid=like]');
  await page.screenshot({ path: `shots/${name}-2-swipe.png`, fullPage: true });
  await checkFit(page, `${name} swipe`);
  for (let i = 0; i < 40; i++) {
    const before = await page.locator('.post .text').textContent();
    const likes = /they|proof|coincidence|bloc|council|vote/i.test(before);
    await page.waitForTimeout(likes ? 2500 : 300);
    await page.click(likes ? '[data-testid=like]' : '[data-testid=next]');
    if (i < 39) await page.waitForFunction((p) => document.querySelector('.post .text')?.textContent !== p, before, { timeout: 2000 })
      .catch(() => { throw new Error(`post did not advance at step ${i}`); });
  }
  await page.waitForSelector('.slide');
  await walkDeck(page, `shots/${name}-3-mirror`);
  await page.click('[data-testid=finish]');
  await page.waitForSelector('[data-testid=city-0] canvas', { timeout: 60000 });
  await page.fill('input[type=range]', '30');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${name}-4-sim-day30.png`, fullPage: true });
  await checkFit(page, `${name} simulation`);
  await page.click('[data-testid=to-report]');
  await page.waitForSelector('[data-testid=grade-infinite]', { timeout: 60000 });
  console.log(name, 'grades:', (await page.locator('.grade').allInnerTexts()).join(' '));
  await walkDeck(page, `shots/${name}-5-report`);
  console.log(name, 'errors:', errors.length ? errors : 'none');
  await ctx.close();
}

await run('desktop', { width: 1280, height: 800 });
await run('laptop', { width: 1366, height: 680 });
await run('mobile', { width: 390, height: 760 });
await browser.close();
console.log('overflows:', overflows.length ? '\n  ' + overflows.join('\n  ') : 'none');
if (overflows.length) process.exitCode = 1;
