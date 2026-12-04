// E2E group mode: 1 host (desktop) + 4 phones. Two phones like some posts, two skip everything.
// Run: npm run dev (in another terminal), then: node tests/e2e/group.mjs
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const browser = await chromium.launch();
const errors = [];
const overflows = [];
const leaks = [];
let revealed = false;
async function checkFit(page, label) {
  await page.waitForTimeout(450);
  const r = await page.evaluate(() => {
    const slide = document.querySelector('.slide');
    const main = document.querySelector('.main');
    return {
      page: document.documentElement.scrollHeight - window.innerHeight,
      main: main ? main.scrollHeight - main.clientHeight : 0,
      slide: slide ? slide.scrollHeight - slide.clientHeight : 0,
    };
  });
  if (r.page > 2 || r.main > 2 || r.slide > 2) overflows.push(`${label}: page +${r.page}, main +${r.main}, slide +${r.slide}`);
}
const track = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
};

const host = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
track(host, 'host');
await host.goto(BASE + '#/host');
await host.waitForSelector('[data-testid=create-room]');
await host.screenshot({ path: 'shots/group-0-host-create.png' });
await checkFit(host, 'host create');
await host.click('[data-testid=create-room]');
await host.waitForSelector('[data-testid=room-code]');
const code = (await host.locator('[data-testid=room-code]').innerText()).trim();
console.log('room', code);
await host.waitForTimeout(800);
await host.screenshot({ path: 'shots/group-1-host-lobby.png' });
await checkFit(host, 'host lobby');

const phones = [];
for (let i = 0; i < 4; i++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  track(page, 'phone' + i);
  // Until the reveal, no API response a phone receives may name its feed.
  page.on('response', async (r) => {
    if (!r.url().includes('/api/') || r.url().includes('/events') || revealed) return;
    const body = await r.text().catch(() => '');
    if (/engagement|remedies|"mode"/.test(body)) leaks.push(`phone${i} ${r.url().replace(/.*\/api/, '/api')}`);
  });
  await page.goto(BASE + '#/join/' + code);
  await page.waitForSelector('[data-testid=join-count]');
  phones.push(page);
}
await host.waitForFunction(() => document.querySelector('[data-testid=count]')?.textContent?.trim() === '4');
await checkFit(phones[0], 'phone lobby');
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
await checkFit(phones[0], 'phone wait');
await phones[0].screenshot({ path: 'shots/group-3-phone-wait.png', fullPage: true });
await host.waitForFunction(() => document.querySelector('[data-testid=done-count]')?.textContent?.trim() === '4');
await checkFit(host, 'host swiping');
await host.screenshot({ path: 'shots/group-4-host-swiping.png' });
revealed = true;
await host.click('[data-testid=reveal]');
await host.waitForSelector('[data-testid=reveal-banner]', { timeout: 60000 });
await host.waitForTimeout(300);
await checkFit(host, 'debrief reveal');
await host.screenshot({ path: 'shots/group-5a-debrief-reveal.png', fullPage: true });
const banner = (await host.locator('[data-testid=reveal-banner]').innerText()).replace(/\s+/g, ' ');
for (let i = 1; i < 6; i++) {
  await host.click('[data-testid=next]');
  await host.waitForTimeout(450);
  const step = await host.locator('.slide').getAttribute('data-step');
  if (step === 'city') { await host.waitForTimeout(400); await host.locator('[data-step=city] .btn.primary').click(); await host.fill('input[type=range]', '30'); await host.waitForTimeout(400); }
  await checkFit(host, `debrief ${step}`);
  await host.screenshot({ path: `shots/group-5${'abcdef'[i]}-debrief-${step}.png`, fullPage: true });
}
await phones[1].waitForSelector('text=You had the', { timeout: 10000 });
await checkFit(phones[1], 'phone reveal');
await phones[1].screenshot({ path: 'shots/group-6-phone-reveal.png', fullPage: true });
console.log('banner:', banner);
console.log('errors:', errors.length ? errors : 'none');
console.log('feed leaks before reveal:', leaks.length ? leaks : 'none');
if (leaks.length) process.exitCode = 1;
console.log('overflows:', overflows.length ? '\n  ' + overflows.join('\n  ') : 'none');
if (overflows.length) process.exitCode = 1;
await browser.close();
