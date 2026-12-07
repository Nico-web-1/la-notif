// Moteur : rendu 3D d'une scène + sous-titres sur un canvas 1080x1920.
import { THREE, W, H, C, pending, back, clamp } from '/engine/kit.js';

const params = new URLSearchParams(location.search);
const episode = await import(`/episodes/${params.get('ep')}/scenes.js`);
const timeline = await (await fetch(`/out/${params.get('ep')}/timeline.json`)).json();

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping;
const out = document.getElementById('out'), g = out.getContext('2d');
const built = {};

function subtitles(g, subs, t) {
  const s = subs.findLast((s) => t >= s.t0 - 0.02 && t < s.t1 + 0.1) ; if (!s) return;
  const size = 76, lineH = 98, max = 880;
  g.save(); g.font = `900 ${size}px M`; g.textBaseline = 'middle'; g.textAlign = 'left';
  let hot = false;
  const words = s.text.split(' ').map((raw) => {
    const opens = raw.startsWith('*'), stars = (raw.match(/\*/g) || []).length;
    if (opens) hot = true; const w = { str: raw.replace(/\*/g, ''), hot };
    if (stars >= 2 || (stars === 1 && !opens)) hot = false; return w;
  });
  const space = g.measureText(' ').width, lines = [[]]; let lw = 0;
  for (const w of words) {
    w.w = g.measureText(w.str).width;
    if (/^[:!?;]$/.test(w.str)) { lines.at(-1).push(w); lw += space + w.w; continue; } // pas de ponctuation orpheline
    if (lw + w.w > max && lines.at(-1).length) { lines.push([]); lw = 0; }
    lines.at(-1).push(w); lw += w.w + space;
  }
  if (lines.length === 2) {
    const width = (l) => l.reduce((a, w) => a + w.w + space, -space);
    let best = null;
    for (let c = 1; c < words.length; c++) {
      if (/^[:!?;]$/.test(words[c].str)) continue;
      const pairL = [words.slice(0, c), words.slice(c)], m = Math.max(...pairL.map(width));
      if (!best || m < best.m) best = { m, pairL };
    }
    lines.splice(0, 2, ...best.pairL);
  }
  const k = 0.86 + 0.14 * back((t - s.t0) / 0.18);
  g.translate(W / 2, 1360); g.scale(k, k);
  lines.forEach((line, i) => {
    const total = line.reduce((a, w) => a + w.w, 0) + space * (line.length - 1);
    let x = -total / 2; const y = (i - (lines.length - 1) / 2) * lineH;
    for (const w of line) {
      g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = 'rgba(5,7,18,.92)'; g.strokeText(w.str, x, y);
      g.fillStyle = w.hot ? C.yellow : C.white; g.fillText(w.str, x, y); x += w.w + space;
    }
  });
  g.restore();
}

window.renderFrame = (index, frame, quality = 0.92) => {
  const meta = timeline.scenes[index], t = frame / timeline.fps, dur = meta.frames / timeline.fps;
  const sc = built[index];
  sc.update(t, t / dur, dur);
  renderer.setClearColor(sc.background ?? C.night); renderer.render(sc.scene, sc.camera);
  g.drawImage(renderer.domElement, 0, 0);
  // voile bas pour la lisibilité des sous-titres
  const veil = g.createLinearGradient(0, 1050, 0, H); veil.addColorStop(0, 'rgba(4,6,16,0)'); veil.addColorStop(0.3, 'rgba(4,6,16,.2)'); veil.addColorStop(1, 'rgba(4,6,16,.45)');
  g.fillStyle = veil; g.fillRect(0, 1050, W, H - 1050);
  sc.overlay?.(g, t, dur);
  subtitles(g, meta.subs, t);
  if (index > 0) { const f = 1 - clamp(t / 0.2); if (f > 0) { g.fillStyle = `rgba(6,9,24,${f})`; g.fillRect(0, 0, W, H); } }
  return out.toDataURL('image/jpeg', quality).slice(23);
};
timeline.scenes.forEach((s, i) => (built[i] = episode.scenes[s.id](s.subs.map((x) => x.t0))));
await Promise.all(pending);
await Promise.all([600, 800, 900].map((w) => document.fonts.load(`${w} 40px M`)));
window.timeline = timeline;
