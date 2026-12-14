// Bibliothèque d'assets réalistes (Poly Haven : modèles, éclairages HDR, matières), téléchargés à la demande et gardés dans cache/polyhaven/.
// Les assets sont CC0 (aucun crédit dans les vidéos). API : https://polyhaven.com/our-api (« Powered by Poly Haven »).
// Chercher : node engine/studio/assets.mjs chercher <mots anglais…> [--type=models|hdris|textures]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CACHE = path.join(ROOT, 'cache', 'polyhaven');
const UA = { 'User-Agent': 'la-notif-video-engine/2.0' };

async function get(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (i >= 2) throw new Error(`Poly Haven injoignable (${url}) : ${e.message}`); }
  }
}
const api = async (u) => JSON.parse(await get('https://api.polyhaven.com/' + u));
async function store(url, file) {
  if (fs.existsSync(file)) return;
  const data = await get(url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.part', data); fs.renameSync(file + '.part', file);
}

// /lib/model/<id>/<fichier>.gltf | /lib/hdri/<id>.hdr | /lib/tex/<id>/<diff|nor|rough>.jpg  -> chemin local
export async function resolve(url) {
  const m = url.match(/^\/lib\/(model|hdri|tex)\/([A-Za-z0-9_]+)(?:\/(.+)|\.hdr)$/);
  if (!m || url.includes('..')) throw new Error('asset inconnu ' + url);
  const [, kind, id, rest] = m;
  if (kind === 'hdri') {
    const file = path.join(CACHE, 'hdri', id + '.hdr');
    if (!fs.existsSync(file)) await store((await api(`files/${id}`)).hdri['1k'].hdr.url, file);
    return file;
  }
  if (kind === 'model') {
    const dir = path.join(CACHE, 'model', id), main = path.join(dir, 'model.gltf');
    if (!fs.existsSync(main)) {
      const g = (await api(`files/${id}`)).gltf['1k'].gltf;
      for (const [rel, d] of Object.entries(g.include)) await store(d.url, path.join(dir, rel));
      await store(g.url, main);
    }
    return path.join(dir, rest);
  }
  const file = path.join(CACHE, 'tex', id, rest);
  if (!fs.existsSync(file)) {
    const f = await api(`files/${id}`), key = { 'diff.jpg': 'Diffuse', 'nor.jpg': 'nor_gl', 'rough.jpg': 'Rough' }[rest];
    await store(f[key]['1k'].jpg.url, file);
  }
  return file;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2);
  const type = args.find((a) => a.startsWith('--type='))?.slice(7) || 'models';
  const words = args.filter((a) => !a.startsWith('--')).map((w) => w.toLowerCase());
  if (cmd !== 'chercher') { console.log('usage : node engine/studio/assets.mjs chercher <mots anglais…> [--type=models|hdris|textures]'); process.exit(1); }
  const all = await api(`assets?t=${type}`);
  const found = Object.entries(all)
    .map(([id, a]) => ({ id, a, n: words.filter((w) => [id, a.name, ...(a.tags || []), ...(a.categories || [])].join(' ').toLowerCase().includes(w)).length }))
    .filter((x) => !words.length || x.n).sort((x, y) => y.n - x.n || y.a.download_count - x.a.download_count).slice(0, 40);
  for (const { id, a } of found) console.log(id.padEnd(34), (a.categories || []).join(', ') + (a.dimensions ? `  [${a.dimensions.map((d) => Math.round(d / 10)).join('×')} cm]` : ''));
}
