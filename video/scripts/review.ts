// Builds review sheets from the rendered videos for the critic (no code needed):
//   out/review/scenes.png  one row per scene: frames at 25/50/75%
//   out/review/cuts.png    one row per transition: -0.2 s, middle, +0.2 s
//   out/review/report.md            measured facts (durations, words/s, transitions)
// Usage: npm run render && npm run review
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { storyboard } from '../src/storyboard';
import { placeScenes } from '../src/lib/timeline';

const fps = storyboard.fps;
const video = 'out/video.mp4';
fs.mkdirSync('out/review/tmp', { recursive: true });
const report: string[] = ['# Review report (measured)', ''];

const grab = (video: string, frame: number, out: string, w: number) =>
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', (frame / fps).toFixed(3), '-i', video, '-frames:v', '1', '-vf', `scale=${w}:-2`, out]);

const sheet = (rows: string[][], out: string) => {
  const rowFiles = rows.map((r, i) => {
    const f = `out/review/tmp/row-${i}.png`;
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...r.flatMap((x) => ['-i', x]), '-filter_complex', `${r.map((_, j) => `[${j}]`).join('')}hstack=${r.length}`, f]);
    return f;
  });
  if (rowFiles.length === 1) fs.copyFileSync(rowFiles[0], out);
  else execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...rowFiles.flatMap((x) => ['-i', x]), '-filter_complex', `${rowFiles.map((_, j) => `[${j}]`).join('')}vstack=${rowFiles.length}`, out]);
};

if (!fs.existsSync(video)) throw new Error(`${video} missing: render first`);
const newestSrc = Math.max(...fs.readdirSync('src', { recursive: true }).map((f) => fs.statSync(`src/${f}`).mtimeMs));
if (fs.statSync(video).mtimeMs < newestSrc) throw new Error(`${video} is older than src/: render again before reviewing`);
const { placed, total } = placeScenes(storyboard.scenes, fps);
const w = 640;
const sceneRows = placed.map((p, i) => [0.25, 0.5, 0.75].map((k, j) => {
  const f = `out/review/tmp/s${i}-${j}.png`;
  grab(video, p.start + Math.round(p.frames * k), f, w);
  return f;
}));
sheet(sceneRows, 'out/review/scenes.png');
const cutRows = placed.slice(1).filter((p) => p.inFrames >= 0).map((p, i) => [-6, Math.round(p.inFrames / 2), p.inFrames + 6].map((d, j) => {
  const f = `out/review/tmp/c${i}-${j}.png`;
  grab(video, Math.max(0, p.start + d), f, w);
  return f;
}));
if (cutRows.length) sheet(cutRows, 'out/review/cuts.png');
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString());
report.push(`- Rendered ${dur.toFixed(2)} s, storyboard ${(total / fps).toFixed(2)} s, target ${storyboard.targetS} s`, '',
  '| # | scene | start s | length s | in | words/s |', '|---|---|---|---|---|---|');
placed.forEach((p, i) => {
  const words = (p.spec.say ?? '').split(/\s+/).filter(Boolean).length;
  report.push(`| ${i + 1} | ${p.spec.id} | ${(p.start / fps).toFixed(2)} | ${(p.frames / fps).toFixed(2)} | ${p.spec.transition?.name ?? (i ? 'fade' : '-')} | ${(words / (p.frames / fps)).toFixed(2)} |`);
});
report.push('', `Scene sheet rows = scenes in order (25/50/75%). Cut sheet rows = transitions in order (before, middle, after).`, '');fs.writeFileSync('out/review/report.md', report.join('\n'));
fs.rmSync('out/review/tmp', { recursive: true, force: true });
console.log(report.join('\n'));
