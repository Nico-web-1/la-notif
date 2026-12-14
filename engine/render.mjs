// usage : node engine/render.mjs <episode> [--stills]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { resolve as asset } from './studio/assets.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ep = process.argv[2], stills = process.argv.includes('--stills');
const OUT = path.join(ROOT, 'out', ep);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream' };
const assetErrors = [];
const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(ROOT, url);
  if (url.startsWith('/lib/')) {
    try { file = await asset(url); } catch (e) { assetErrors.push(e.message); res.writeHead(404); return res.end(); }
  }
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
}).listen(0);

const errors = [];
async function open() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${server.address().port}/engine/index.html?ep=${ep}${process.argv.includes('--rapide') ? '&rapide=1' : ''}`);
  try { await page.waitForFunction(() => window.timeline, null, { timeout: 420000 }); }
  catch { console.error([...errors, ...assetErrors].join('\n')); process.exit(1); }
  const frame = async (i, f) => Buffer.from(await page.evaluate(([i, f]) => window.renderFrame(i, f), [i, f]), 'base64');
  return { browser, page, frame };
}
const first = await open();
const tl = await first.page.evaluate(() => window.timeline);
const frame = first.frame;

if (stills) {
  // 3 images par plan (début, milieu, fin) réunies sur out/<ep>/storyboard.jpg ; --only=<plan> pour n'en revoir qu'un
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
  for (const [i, s] of tl.scenes.entries()) {
    if (only && !only.includes(s.id)) continue;
    const t0 = Date.now();
    for (const [j, k] of [0.12, 0.55, 0.93].entries()) fs.writeFileSync(path.join(OUT, `still-${i}-${j}.jpg`), await frame(i, Math.floor(s.frames * k)));
    console.log(s.id, `${Math.round((Date.now() - t0) / 3)} ms par image (${s.frames} images à rendre)`);
  }
  const all = tl.scenes.flatMap((_, i) => [0, 1, 2].map((j) => path.join(OUT, `still-${i}-${j}.jpg`))).filter((f) => fs.existsSync(f));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...all.flatMap((f) => ['-i', f]), '-filter_complex',
    all.map((_, i) => `[${i}]scale=360:640[s${i}]`).join(';') + ';' + all.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${all.length}:fill=white:layout=` +
    all.map((_, i) => `${(i % 6) * 366}_${Math.floor(i / 6) * 646}`).join('|'), '-frames:v', '1', '-q:v', '3', path.join(OUT, 'storyboard.jpg')]);
  console.log('à regarder :', path.join(OUT, 'storyboard.jpg'));
} else {
  // plusieurs navigateurs en parallèle (--jobs=1 pour revenir à un seul) ; chacun prend le plan suivant de la file, les plus longs d'abord
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
  const files = tl.scenes.map((_, i) => path.join(OUT, `scene-${i}.mp4`));
  const queue = tl.scenes.map((s, i) => [s, i]).filter(([s, i]) => !only || only.includes(s.id) || !fs.existsSync(files[i])).sort((a, b) => b[0].frames - a[0].frames);
  // --chunk=N : chaque plan est calculé par tranches de N images (un long plan se partage entre navigateurs ; une tranche finie n'est pas refaite)
  const chunk = Number(process.argv.find((a) => a.startsWith('--chunk='))?.slice(8) ?? Infinity);
  // --tranche=k/n : cette machine ne calcule que la k-ième des n parts de chaque plan (rendu réparti, assemblé ensuite)
  const tranche = process.argv.find((a) => a.startsWith('--tranche='))?.slice(10).split('/').map(Number);
  const nav = Number(process.argv.find((a) => a.startsWith('--jobs='))?.slice(7) ?? 2);
  const cut = (a, b, k, n) => a + Math.floor(((b - a) * k) / n);
  const parts = tranche
    ? tl.scenes.flatMap((s, i) => {
        const a = cut(0, s.frames, tranche[0], tranche[1]), b = cut(0, s.frames, tranche[0] + 1, tranche[1]);
        return Array.from({ length: nav }, (_, j) => ({ s, i, from: cut(a, b, j, nav), to: cut(a, b, j + 1, nav) })).filter((p) => p.to > p.from).map((p) => ({ ...p, file: path.join(OUT, `scene-${i}.from-${String(p.from).padStart(5, '0')}.mp4`) }));
      })
    : queue.flatMap(([s, i]) => Array.from({ length: Math.ceil(s.frames / chunk) || 1 }, (_, p) => ({ s, i, from: p * chunk || 0, to: Math.min(s.frames, (p + 1) * chunk), file: chunk < s.frames ? path.join(OUT, `scene-${i}.part-${p}.mp4`) : files[i] })));
  const todo = parts.filter((p) => p.file === files[p.i] || !fs.existsSync(p.file));
  const jobs = Math.min(nav, todo.length);
  const work = async (w) => {
    while (todo.length) {
      const { s, i, from, to, file } = todo.shift(), tmp = `${file}.tmp.mp4`, t0 = Date.now();
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(tl.fps), '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((r) => ff.on('close', r));
      for (let f = from; f < to; f++) if (!ff.stdin.write(await w.frame(i, f))) await new Promise((r) => ff.stdin.once('drain', r));
      ff.stdin.end(); if ((await done) !== 0) throw new Error('ffmpeg ' + s.id);
      fs.renameSync(tmp, file); console.log('ok', s.id, `images ${from}-${to - 1}`, `${Math.round((Date.now() - t0) / 1000)} s`);
    }
  };
  const extra = await Promise.all(Array.from({ length: Math.max(0, jobs - 1) }, open));
  await Promise.all([first, ...extra].slice(0, jobs).map(work));
  await Promise.all(extra.map((w) => w.browser.close()));
  if (!tranche) {
    for (const { s, i } of parts.filter((p) => p.from === 0 && p.file !== files[p.i])) {
      const list = path.join(OUT, `scene-${i}.parts.txt`);
      fs.writeFileSync(list, parts.filter((p) => p.i === i).map((p) => `file '${p.file}'`).join('\n'));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', files[i]]);
    }
    fs.writeFileSync(path.join(OUT, 'concat.txt'), files.map((f) => `file '${f}'`).join('\n'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'concat.txt'), '-i', path.join(OUT, 'audio.wav'),
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(OUT, `la-notif-${ep}.mp4`)]);
  }
}
// personne ne relit : la moindre erreur JavaScript doit faire échouer le rendu
if (errors.length) { console.log('ERREURS:', [...new Set(errors)].join('\n')); process.exitCode = 2; }
await first.browser.close(); server.close();
