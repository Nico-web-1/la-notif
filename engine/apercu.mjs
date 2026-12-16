import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { resolve as asset } from './studio/assets.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ep = process.argv[2];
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

// aperçu : node engine/apercu.mjs <episode> <plan:seconde,plan:seconde…> <sortie.jpg> [--rapide] — planche de moments précis
const list = process.argv[3].split(',').map((x) => x.split(':')), files = [];
for (const [j, [id, t]] of list.entries()) {
  const i = tl.scenes.findIndex((s) => s.id === id), f = path.join(OUT, `apercu-${process.pid}-${j}.jpg`);
  fs.writeFileSync(f, await frame(i, Math.min(tl.scenes[i].frames - 1, Math.round(Number(t) * tl.fps)))); files.push(f);
}
const n = files.length, col = Math.min(n, 5);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=432:768[s${i}]`).join(';') + (n > 1 ? ';' + files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${n}:fill=white:layout=` + files.map((_, i) => `${(i % col) * 436}_${Math.floor(i / col) * 772}`).join('|') : ';[s0]null'), '-frames:v', '1', '-q:v', '3', process.argv[4]]);
files.forEach((f) => fs.unlinkSync(f));
// personne ne relit : la moindre erreur JavaScript doit faire échouer le rendu
if (errors.length) { console.log('ERREURS:', [...new Set(errors)].join('\n')); process.exitCode = 2; }
await first.browser.close(); server.close();
