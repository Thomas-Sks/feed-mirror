// Take B: group mode. Two recorders at once (host 1440x810 @2x, phone 0 390x844 @3x)
// plus five headless phones that are not recorded.
// Run from video/: node capture/record-group.mjs   (app must be up: npm run dev in the repo)
// Writes public/capture/host.mp4 + host.events.json, phone.mp4 + phone.events.json,
// and out/capture/group-info.json (live values, rects, clock offset between the two takes).
import fs from 'node:fs';
import { chromium } from 'playwright';
import { startRecording } from './recorder.mjs';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const DIVISIVE = /they|proof|coincidence|bloc|council|vote/i;
const info = { values: {}, rects: {}, clock: {} };

// The lobby must not show the machine's LAN IPs.
const hideIps = async (page) => page.route('**/api/info', (r) => r.fulfill({ json: { ips: [], port: 5173 } }));

const [host, phone] = await Promise.all([
  startRecording({ url: BASE + '#/host', out: 'public/capture', name: 'host', width: 1440, height: 810, scale: 2, setup: hideIps }),
  startRecording({ url: BASE, out: 'public/capture', name: 'phone', width: 390, height: 844, scale: 3, setup: hideIps }),
]);
const hp = host.page, pp = phone.page;

// Same instant in both logs: lets the video align the two takes.
host.mark('sync'); phone.mark('sync');

function rectsOf(page, W, H) {
  return async (key, selectors) => {
    const out = {};
    for (const [name, sel] of Object.entries(selectors)) {
      const loc = page.locator(sel).first();
    const box = (await page.locator(sel).count()) ? await loc.boundingBox({ timeout: 1000 }).catch(() => null) : null;
      if (box) out[name] = { x: +(box.x / W).toFixed(4), y: +(box.y / H).toFixed(4), w: +(box.width / W).toFixed(4), h: +(box.height / H).toFixed(4) };
    }
    info.rects[key] = out;
  };
}
const hostRects = rectsOf(hp, 1440, 810);
const phoneRects = rectsOf(pp, 390, 844);
const text = async (page, sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();

async function swipe40(page, { slow = 0, rec } = {}) {
  await page.waitForSelector('[data-testid=like]', { timeout: 15000 });
  for (let n = 0; n < 40; n++) {
    const before = await page.locator('.post .text').textContent();
    const likes = DIVISIVE.test(before);
    if (rec && n < slow) {
      await rec.wait(1500);
      await rec.click(likes || n === 1 ? '[data-testid=like]' : '[data-testid=next]', { after: 200 });
    } else {
      await page.waitForTimeout(likes ? 1500 : 150);
      await page.click(likes ? '[data-testid=like]' : '[data-testid=next]');
    }
    if (n < 39) await page.waitForFunction((p) => document.querySelector('.post .text')?.textContent !== p, before, { timeout: 4000 });
  }
  await page.waitForSelector('.slide');
  await page.waitForTimeout(400);
  await page.click('.segments button:last-child');
  await page.waitForSelector('[data-testid=room-wait]');
}

// host-create
await hp.waitForSelector('[data-testid=create-room]');
await host.wait(1200);
host.mark('host-create');
await host.click('[data-testid=create-room]', { zoom: true });
await hp.waitForSelector('[data-testid=room-code]');
const code = (await hp.locator('[data-testid=room-code]').innerText()).trim();
info.values.roomCode = code;
await hp.waitForSelector('.lobby-qr img');
host.mark('host-lobby');
await hostRects('host-lobby', { qr: '.lobby-qr', qrImg: '.lobby-qr img', code: '[data-testid=room-code]', count: '[data-testid=count]', start: '[data-testid=start]', joinBlock: '.lobby' });
info.values.lobbyText = await text(hp, 'body');
await host.wait(2000);

// phone-join
await pp.goto(BASE + '#/join/' + code);
await pp.waitForSelector('[data-testid=join-count]');
phone.mark('phone-join');
await phoneRects('phone-join', { joinCount: '[data-testid=join-count]' });
await phone.wait(2000);

// five headless phones join, 500 ms apart
const browser = await chromium.launch();
const extras = [];
for (let i = 0; i < 5; i++) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await page.goto(BASE + '#/join/' + code);
  await page.waitForSelector('[data-testid=join-count]');
  extras.push(page);
  if (i === 0) host.mark('host-joined');
  await page.waitForTimeout(500);
}
await hp.waitForFunction(() => document.querySelector('[data-testid=count]')?.textContent?.trim() === '6');
await host.wait(1500);

host.mark('host-start');
await host.click('[data-testid=start]', { zoom: true });

// all phones swipe; phone 0 is recorded, its first 3 posts at human pace
const phone0 = (async () => {
  await pp.waitForSelector('[data-testid=like]', { timeout: 15000 });
  phone.mark('phone-swipe');
  await phoneRects('phone-swipe', { post: '.post', counter: '.swipe-head .num', like: '[data-testid=like]', next: '[data-testid=next]' });
  await swipe40(pp, { slow: 3, rec: phone });
  phone.mark('phone-wait');
})();
await hp.waitForSelector('[data-testid=done-count]');
host.mark('host-swiping');
await hostRects('host-swiping', { doneCount: '[data-testid=done-count]', count: '[data-testid=count]', reveal: '[data-testid=reveal]', waitPanel: '.lobby-wait' });
await Promise.all([phone0, ...extras.map((p) => swipe40(p))]);
await hp.waitForFunction(() => document.querySelector('[data-testid=done-count]')?.textContent?.trim() === '6', null, { timeout: 30000 });
await host.wait(1200);

host.mark('host-reveal');
await host.click('[data-testid=reveal]', { zoom: true });
await hp.waitForSelector('[data-testid=reveal-banner]', { timeout: 60000 });
info.values.revealBanner = await text(hp, '[data-testid=reveal-banner]');
await hostRects('host-reveal', { slide: '.slide', banner: '[data-testid=reveal-banner]', lede: '.slide .lede', next: '[data-testid=next]' });

// phone reveal, in parallel with the host debrief
const phoneReveal = (async () => {
  await pp.waitForSelector('text=You had the', { timeout: 60000 });
  phone.mark('phone-reveal');
  info.values.phoneReveal = await text(pp, 'body');
  await phoneRects('phone-reveal', { line: 'text=You had the', main: '.main' });
  await phone.wait(3000);
  phone.mark('phone-end');
  await phone.wait(1000);
})();

await host.wait(3500);
const debrief = {};
host.mark('host-intensity');
await host.click('[data-testid=next]');
await host.wait(400);
debrief.intensity = await text(hp, '.slide');
await hostRects('host-intensity', { slide: '.slide', headline: '.slide h2', bars: '.slide .visual' });
await host.wait(3500);

host.mark('host-city');
await host.click('[data-testid=next]');
await host.wait(400);
debrief.tunnel = await text(hp, '.slide');
await host.wait(800);
await host.click('[data-testid=next]');
await host.wait(400);
debrief.sides = await text(hp, '.slide');
await host.wait(800);
await host.click('[data-testid=next]');
await hp.waitForFunction(() => +(document.querySelector('input[type=range]')?.value ?? 0) >= 30, null, { timeout: 60000 });
debrief.city = await text(hp, '.slide');
await hostRects('host-city', { slide: '.slide', cities: '.slide .visual, .slide .cities' });
await host.wait(1500);

host.mark('host-grades');
await host.click('[data-testid=next]');
await host.wait(400);
debrief.grades = await text(hp, '.slide');
await hostRects('host-grades', { slide: '.slide', headline: '.slide h2', visual: '.slide .visual' });
await host.wait(2500);
host.mark('host-end');
info.values.debrief = debrief;

await phoneReveal;
await browser.close();
const [h, p] = await Promise.all([host.stop(), phone.stop()]);
fs.mkdirSync('out/capture', { recursive: true });
fs.writeFileSync('out/capture/group-info.json', JSON.stringify(info, null, 1));
console.log(h, p);
