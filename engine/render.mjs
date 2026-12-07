// usage : node engine/render.mjs <episode> [--stills]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ep = process.argv[2], stills = process.argv.includes('--stills');
const OUT = path.join(ROOT, 'out', ep);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:${server.address().port}/engine/index.html?ep=${ep}`);
try { await page.waitForFunction(() => window.timeline, null, { timeout: 90000 }); }
catch { console.error(errors.join('\n')); process.exit(1); }
const tl = await page.evaluate(() => window.timeline);
const frame = async (i, f) => Buffer.from(await page.evaluate(([i, f]) => window.renderFrame(i, f), [i, f]), 'base64');

if (stills) {
  for (const [i, s] of tl.scenes.entries()) {
    const t0 = Date.now();
    fs.writeFileSync(path.join(OUT, `still-${i}.jpg`), await frame(i, Math.floor(s.frames * 0.7)));
    console.log(s.id, `${Date.now() - t0} ms`);
  }
} else {
  const files = [];
  for (const [i, s] of tl.scenes.entries()) {
    const final = path.join(OUT, `scene-${i}.mp4`), tmp = path.join(OUT, `scene-${i}.tmp.mp4`);
    const only = process.argv.find((a) => a.startsWith('--only='));
    if (only && !only.slice(7).split(',').includes(s.id) && fs.existsSync(final)) { files.push(final); continue; }
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(tl.fps), '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r) => ff.on('close', r));
    for (let f = 0; f < s.frames; f++) if (!ff.stdin.write(await frame(i, f))) await new Promise((r) => ff.stdin.once('drain', r));
    ff.stdin.end(); if ((await done) !== 0) throw new Error('ffmpeg ' + s.id);
    fs.renameSync(tmp, final); files.push(final); console.log('ok', s.id);
  }
  fs.writeFileSync(path.join(OUT, 'concat.txt'), files.map((f) => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'concat.txt'), '-i', path.join(OUT, 'audio.wav'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(OUT, `la-notif-${ep}.mp4`)]);
}
// personne ne relit : la moindre erreur JavaScript doit faire échouer le rendu
if (errors.length) { console.log('ERREURS:', [...new Set(errors)].join('\n')); process.exitCode = 2; }
await browser.close(); server.close();
