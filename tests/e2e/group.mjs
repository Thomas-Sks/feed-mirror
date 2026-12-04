// E2E group mode: 1 host (desktop) + 4 phones. Two phones like some posts, two skip everything.
// Run: npm run dev (in another terminal), then: node tests/e2e/group.mjs
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const browser = await chromium.launch();
const errors = [];
const track = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
};

const host = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
track(host, 'host');
await host.goto(BASE + '#/host');
await host.click('[data-testid=create-room]');
await host.waitForSelector('[data-testid=room-code]');
const code = (await host.locator('[data-testid=room-code]').innerText()).trim();
console.log('room', code);
await host.waitForTimeout(800);
await host.screenshot({ path: 'shots/group-1-host-lobby.png' });

const phones = [];
for (let i = 0; i < 4; i++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  track(page, 'phone' + i);
  await page.goto(BASE + '#/join/' + code);
  await page.waitForSelector('[data-testid=join-count]');
  phones.push(page);
}
await host.waitForFunction(() => document.querySelector('[data-testid=count]')?.textContent?.trim() === '4');
await phones[0].screenshot({ path: 'shots/group-2-phone-lobby.png' });
await host.screenshot({ path: 'shots/group-1b-host-4-joined.png' });
await host.click('[data-testid=start]');

await Promise.all(phones.map(async (page, i) => {
  await page.waitForSelector('[data-testid=like]', { timeout: 10000 });
  for (let n = 0; n < 40; n++) {
    const before = await page.locator('.post .text').textContent();
    const likes = i < 2 && /they|proof|coincidence|bloc|council|vote|mirror|face|money/i.test(before);
    await page.waitForTimeout(likes ? 800 : 120);
    await page.click(likes ? '[data-testid=like]' : '[data-testid=next]');
    if (n < 39) await page.waitForFunction((p) => document.querySelector('.post .text')?.textContent !== p, before, { timeout: 3000 });
  }
  await page.waitForSelector('.slide');
  await page.click('.segments button:last-child');
  await page.waitForSelector('[data-testid=room-wait]');
}));
await phones[0].screenshot({ path: 'shots/group-3-phone-wait.png', fullPage: true });
await host.waitForFunction(() => document.querySelector('[data-testid=done-count]')?.textContent?.trim() === '4');
await host.screenshot({ path: 'shots/group-4-host-swiping.png' });
await host.click('[data-testid=reveal]');
await host.waitForSelector('[data-testid=reveal-banner]', { timeout: 60000 });
await host.waitForTimeout(300);
await host.screenshot({ path: 'shots/group-5a-debrief-reveal.png', fullPage: true });
const banner = (await host.locator('[data-testid=reveal-banner]').innerText()).replace(/\s+/g, ' ');
for (let i = 1; i < 6; i++) {
  await host.click('[data-testid=next]');
  await host.waitForTimeout(450);
  const step = await host.locator('.slide').getAttribute('data-step');
  if (step === 'city') { await host.fill('input[type=range]', '30'); await host.waitForTimeout(400); }
  await host.screenshot({ path: `shots/group-5${'abcdef'[i]}-debrief-${step}.png`, fullPage: true });
}
await phones[1].waitForSelector('text=You had the', { timeout: 10000 });
await phones[1].screenshot({ path: 'shots/group-6-phone-reveal.png', fullPage: true });
console.log('banner:', banner);
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
