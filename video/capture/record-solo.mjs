// Take A: the solo flow (home -> swipe -> mirror -> simulation -> report).
// Run from video/: node capture/record-solo.mjs   (app must be up: npm run dev in the repo)
// Writes public/capture/solo.mp4 + solo.events.json, and out/capture/solo-info.json
// (live values and normalized rects of key UI elements per mark).
import fs from 'node:fs';
import { startRecording } from './recorder.mjs';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const W = 1440, H = 810;
const info = { values: {}, rects: {} };

const rec = await startRecording({ url: BASE, out: 'public/capture', name: 'solo', width: W, height: H, scale: 2 });
const page = rec.page;

// Normalized rects (0..1 of the viewport) of the first match of each selector.
async function rects(key, selectors) {
  const out = {};
  for (const [name, sel] of Object.entries(selectors)) {
    const loc = page.locator(sel).first();
    const box = (await page.locator(sel).count()) ? await loc.boundingBox({ timeout: 1000 }).catch(() => null) : null;
    if (box) out[name] = { x: +(box.x / W).toFixed(4), y: +(box.y / H).toFixed(4), w: +(box.width / W).toFixed(4), h: +(box.height / H).toFixed(4) };
  }
  info.rects[key] = out;
}
const slideText = async () => (await page.locator('.slide').first().innerText()).replace(/\s+/g, ' ').trim();
const step = () => page.locator('.slide').first().getAttribute('data-step');
const DIVISIVE = /they|proof|coincidence|bloc|council|vote/i;

async function waitAdvance(before) {
  await page.waitForFunction((p) => document.querySelector('.post .text')?.textContent !== p, before, { timeout: 3000 });
}

// home
await page.waitForFunction(() => document.querySelector('[data-testid=start-solo]') && !document.querySelector('[data-testid=start-solo]').disabled);
await rec.wait(300);
rec.mark('home');
await rects('home', { hero: 'h1', start: '[data-testid=start-solo]' });
await rec.wait(5500);

rec.mark('start');
await rec.click('[data-testid=start-solo]', { zoom: true, nav: true });
await page.waitForSelector('[data-testid=like]');
await rec.wait(600);

// swipe: posts 1-3 at human pace
rec.mark('swipe');
await rects('swipe', { post: '.post', counter: '.swipe-head .num', note: '.swipe-note', like: '[data-testid=like]', share: '[data-testid=share]', next: '[data-testid=next]' });
const posts = [];
for (let i = 0; i < 3; i++) {
  const before = await page.locator('.post .text').textContent();
  posts.push(before);
  await rec.wait(1800);
  if (i === 0) await rec.click('[data-testid=next]', { after: 300 });
  if (i === 1) await rec.click('[data-testid=like]', { zoom: true, hold: 1.5, after: 300 });
  if (i === 2) {
    await rec.click('[data-testid=share]', { zoom: true, hold: 2, after: 1200 });
    info.values.shareNote = (await page.locator('body').innerText()).match(/[^\n]*fake[^\n]*/i)?.[0] ?? null;
    // the share press may or may not advance; continue with next if still on the same post
    if ((await page.locator('.post .text').textContent()) === before) await rec.click('[data-testid=next]', { after: 300 });
  }
  await waitAdvance(before);
}

// swipe-fast: posts 4-40 with the persona logic
rec.mark('swipe-fast');
for (let i = 3; i < 40; i++) {
  if (i === 19) rec.mark('post-20');
  const before = await page.locator('.post .text').textContent();
  posts.push(before);
  const likes = DIVISIVE.test(before);
  await rec.wait(likes ? 2500 : 300);
  await rec.click(likes ? '[data-testid=like]' : '[data-testid=next]', { after: 150 });
  if (i < 39) await waitAdvance(before);
}
rec.mark('swipe-end');
await page.waitForSelector('.slide');
await rec.wait(600);
info.values.posts = posts;

// mirror deck
const mirror = {};
rec.mark('mirror-learned');
mirror[await step()] = await slideText();
await rects('mirror-learned', { slide: '.slide', next: '[data-testid=next]' });
await rec.wait(2500);

rec.mark('mirror-lockin');
await rec.click('[data-testid=next]');
await rec.wait(400);
mirror[await step()] = await slideText();
await rects('mirror-lockin', { slide: '.slide', headline: '.slide h2', chart: '.slide svg', marker: '.slide svg line[stroke-dasharray], .slide svg [stroke-dasharray]', markerLabel: '.slide svg text:has-text("no longer neutral")', figures: '.slide .fig' });
await rec.moveTo('.slide svg');
await rec.wait(3500);

rec.mark('mirror-narrowing');
await rec.click('[data-testid=next]');
mirror[await step()] = await slideText();
await rec.wait(800);

rec.mark('mirror-tunnel');
await rec.click('[data-testid=next]');
await rec.wait(400);
mirror[await step()] = await slideText();
await rects('mirror-tunnel', { slide: '.slide', headline: '.slide h2', figures: '.slide .fig' });
await rec.wait(3000);

rec.mark('mirror-sides');
await rec.click('[data-testid=next]');
await rec.wait(400);
mirror[await step()] = await slideText();
await rects('mirror-sides', { slide: '.slide', headline: '.slide h2', bar: '.slide .bar, .slide .lean, .slide svg' });
await rec.wait(3500);

rec.mark('mirror-end');
await rec.click('.segments button:last-child', { after: 600 });
mirror[await step()] = await slideText();
await rec.click('[data-testid=finish]', { nav: true });
info.values.mirror = mirror;

rec.mark('sim-loading');
await page.waitForSelector('[data-testid=city-0] canvas', { timeout: 60000 });
rec.mark('sim-ready');
await rects('sim-ready', { controls: '.controls', city0: '[data-testid=city-0]', city1: '[data-testid=city-1]', city2: '[data-testid=city-2]', canvas0: '[data-testid=city-0] canvas', canvas1: '[data-testid=city-1] canvas', canvas2: '[data-testid=city-2] canvas', toReport: '[data-testid=to-report]' });
await page.waitForFunction(() => /Day 30/.test(document.querySelector('.controls .day')?.textContent ?? ''), null, { timeout: 60000 });
rec.mark('sim-day30');
info.values.simDay30 = (await page.locator('.sim-layout').innerText()).replace(/\s+/g, ' ');
await rec.wait(2000);

rec.mark('sim-chrono');
await page.selectOption('[data-testid=city-1] select', 'chronological');
await rec.wait(2500);
info.values.simChrono = (await page.locator('[data-testid=city-1]').innerText()).replace(/\s+/g, ' ');

rec.mark('to-report');
await rec.click('[data-testid=to-report]', { zoom: true, nav: true });
await page.waitForSelector('[data-testid=grade-infinite]', { timeout: 60000 });
await rec.wait(300);

const report = {};
rec.mark('report-grades');
report.grades = await slideText();
info.values.grades = await page.locator('.grade').allInnerTexts();
await rects('report-grades', { slide: '.slide', grades: '.grades', gradeInfinite: '[data-testid=grade-infinite]', gradeRemedies: '[data-testid=grade-remedies]', gradeChrono: '[data-testid=grade-chronological]' });
await rec.wait(1500);
await rec.moveTo('.grades');
await rec.wait(2000);

rec.mark('report-extremes');
await rec.click('[data-testid=next]');
await rec.wait(400);
report[await step()] = await slideText();
await rects('report-extremes', { slide: '.slide', headline: '.slide h2', visual: '.slide .visual' });
await rec.wait(3500);

rec.mark('report-caveat');
await rec.click('.segments [aria-label="Step 9"]', { after: 600 });
await rec.moveTo('.slide', { durationMs: 500 }); // off the segment bar: no hover tint on the progress
report[await step()] = await slideText();
await rects('report-caveat', { slide: '.slide', headline: '.slide h2', lede: '.slide p' });
await rec.wait(11500);

rec.mark('report-addictive');
await rec.click('.segments [aria-label="Step 12"]', { after: 600 });
await rec.moveTo('.slide', { durationMs: 500 }); // off the segment bar: no hover tint on the progress
report[await step()] = await slideText();
await rects('report-addictive', { slide: '.slide', headline: '.slide h2', caveat: '.slide .caveat', source: '.slide .how' });
await rec.wait(3500);

rec.mark('report-profiling');
await rec.click('.segments [aria-label="Step 13"]', { after: 600 });
await rec.moveTo('.slide', { durationMs: 500 }); // off the segment bar: no hover tint on the progress
report[await step()] = await slideText();
await rects('report-profiling', { slide: '.slide', headline: '.slide h2' });
await rec.wait(3000);
info.values.report = report;

rec.mark('solo-end');
const res = await rec.stop();
fs.mkdirSync('out/capture', { recursive: true });
fs.writeFileSync('out/capture/solo-info.json', JSON.stringify(info, null, 1));
console.log(res);
