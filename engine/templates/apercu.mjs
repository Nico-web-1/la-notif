// Aperçu SANS voix d'un épisode (pour tester un template sans clé ElevenLabs) :
// fabrique out/<ep>/timeline.json (minutage estimé) et un audio.wav silencieux, puis on lance le rendu normal.
// usage : node engine/templates/apercu.mjs <ep>   puis   node engine/render.mjs <ep> --stills   (ou sans --stills pour la vidéo)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const ep = process.argv[2];
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'episodes', ep, 'episode.json'), 'utf8'));
const out = path.join(ROOT, 'out', ep); fs.mkdirSync(out, { recursive: true });
const FPS = 30, scenes = []; let clock = 0;
spec.scenes.forEach((sc, i) => {
  let t = 0.12; const subs = [];
  for (const sentence of sc.say) {
    for (const c of sentence) {
      const disp = Array.isArray(c) ? c[0] : c, spoken = Array.isArray(c) ? c[1] : c.replace(/\*/g, '');
      const d = 0.3 + 0.062 * spoken.length;
      subs.push({ t0: +t.toFixed(3), t1: +(t + d).toFixed(3), text: disp }); t += d;
    }
    t += 0.12;
  }
  const frames = Math.ceil((t + (i === spec.scenes.length - 1 ? 1.3 : 0.12)) * FPS);
  scenes.push({ id: sc.id, frames, start: clock / FPS, subs }); clock += frames;
});
fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify({ fps: FPS, slug: spec.slug, scenes }, null, 1));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(clock / FPS), path.join(out, 'audio.wav')]);
console.log(`aperçu prêt : ${(clock / FPS).toFixed(1)} s, ${scenes.length} plans (voix remplacée par du silence)`);
