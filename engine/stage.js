// Moteur : rendu 3D d'une scène + sous-titres sur un canvas 1080x1920.
import { THREE, W, H, C, SAFE, pending, back, clamp } from '/engine/kit.js';
import { createPost } from '/engine/studio/post.js';

const params = new URLSearchParams(location.search);
// les polices doivent être prêtes avant de construire les scènes (textures dessinées, écrans)
await Promise.all([600, 800, 900].map((w) => document.fonts.load(`${w} 40px M`)));
const episode = await import(`/episodes/${params.get('ep')}/scenes.js`);
const timeline = await (await fetch(`/out/${params.get('ep')}/timeline.json`)).json();

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping;
const out = document.getElementById('out'), g = out.getContext('2d');
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const post = createPost(renderer);
const built = {};

function subtitles(g, subs, t, accent = C.yellow) {
  const s = subs.findLast((s) => t >= s.t0 - 0.02 && t < s.t1 + 0.1) ; if (!s) return;
  const size = 72, lineH = 92, max = SAFE.right - SAFE.left;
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
  g.translate(SAFE.cx, SAFE.sub); g.scale(k, k);
  lines.forEach((line, i) => {
    const total = line.reduce((a, w) => a + w.w, 0) + space * (line.length - 1);
    let x = -total / 2; const y = (i - (lines.length - 1) / 2) * lineH;
    for (const w of line) {
      g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = 'rgba(5,7,18,.92)'; g.strokeText(w.str, x, y);
      g.fillStyle = w.hot ? accent : C.white; g.fillText(w.str, x, y); x += w.w + space;
    }
  });
  g.restore();
}

// Voile derrière les sous-titres : sa force s'adapte à la clarté du fond (fond clair => voile plus dense), pour que le texte reste lisible.
// Une scène peut le couper avec `veil: false`.
const probe = document.createElement('canvas'); probe.width = 54; probe.height = 18;
const pg = probe.getContext('2d', { willReadFrequently: true });
function veil(g, sc) {
  if (sc.veil === false) return;
  const y0 = SAFE.sub - 150, y1 = SAFE.sub + 150;
  pg.drawImage(out, 0, y0, W, y1 - y0, 0, 0, 54, 18);
  const d = pg.getImageData(0, 0, 54, 18).data, lum = [];
  for (let i = 0; i < d.length; i += 4) lum.push((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255);
  lum.sort((a, b) => b - a);
  const L = lum.slice(0, Math.ceil(lum.length / 4)).reduce((a, b) => a + b, 0) / Math.ceil(lum.length / 4);
  const a = Math.min(0.42, Math.max(0.15, (L - 0.45) / (L - 0.02)));
  const v = g.createLinearGradient(0, y0 - 200, 0, y1 + 200);
  const c = (x) => `rgba(4,6,16,${(a * x).toFixed(3)})`;
  v.addColorStop(0, c(0)); v.addColorStop(0.4, c(1)); v.addColorStop(0.6, c(1)); v.addColorStop(1, c(0));
  g.fillStyle = v; g.fillRect(0, y0 - 200, W, y1 - y0 + 400);
}

// Entrée d'un plan « studio » : coup de fouet latéral, poussée de zoom, flash ou fondu.
// Flou de mouvement : plusieurs instants rendus puis moyennés, caméra décalée d'une fraction de pixel (anticrénelage au passage).
const acc = document.createElement('canvas'); acc.width = W; acc.height = H;
const ag = acc.getContext('2d');
const JITTER = [[-0.125, -0.375], [0.375, -0.125], [-0.375, 0.125], [0.125, 0.375], [-0.25, 0.25], [0.25, -0.25], [0, 0], [-0.05, -0.2]];
// Rendu « poussé » (option beauty du plan) : à chaque sous-image on bouge un peu l'instant, l'objectif, les lumières et le miroir.
// Leur moyenne donne le flou de mouvement, la profondeur de champ d'un vrai objectif, les ombres douces et les ombres de contact.
const halton = (i, base) => { let f = 1, r = 0; for (let k = i + 1; k > 0; k = Math.floor(k / base)) { f /= base; r += f * (k % base); } return r; };
const coprime = (n, k) => { const gcd = (a, b) => (b ? gcd(b, a % b) : a); while (gcd(n, k) !== 1) k++; return k; };
const right = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3(), top = new THREE.Vector3(), axis = new THREE.Vector3(), tilt = new THREE.Matrix4();
function renderBeauty(sc, frame, t, dur) {
  const o = sc.post.beauty, n = o.samples ?? 24, lensStep = coprime(n, 7), sunStep = coprime(n, 11), skyStep = coprime(n, 5);
  post.accumulate(sc, frame, n, (k) => {
    const tk = Math.max(0, t + (((k + 0.5) / n - 0.5) * (o.shutter ?? 0.5)) / timeline.fps);
    sc.update(tk, tk / dur, dur);
    const cam = sc.camera, focus = sc.post.focus;
    // objectif : disque d'ouverture, le plan de mise au point reste immobile
    const li = (k * lensStep) % n, lr = (o.apertureRel ? o.apertureRel * focus : o.aperture ?? 0.007) * Math.sqrt((li + 0.5) / n), la = li * 2.39996, dx = lr * Math.cos(la), dy = lr * Math.sin(la);
    right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1);
    cam.position.addScaledVector(right, dx).addScaledVector(up, dy); cam.updateMatrixWorld();
    const ppm = H / (2 * focus * Math.tan((cam.fov * Math.PI) / 360));
    cam.setViewOffset(W, H, halton(k, 2) - 0.5 - dx * ppm, sc.post.lift + halton(k, 3) - 0.5 + dy * ppm, W, H);
    // soleil : un disque au lieu d'un point → pénombres
    if (sc.sun) {
      const si = (k * sunStep) % n, sr = (o.sunSize ?? 0.16) * Math.sqrt((si + 0.5) / n), sa = si * 2.39996, base = sc.sunHome, len = base.length();
      side.set(0, 1, 0).cross(base).normalize(); top.copy(base).cross(side).normalize();
      sc.sun.position.copy(base).addScaledVector(side, Math.cos(sa) * sr * len).addScaledVector(top, Math.sin(sa) * sr * len);
    }
    // ciel : une direction différente à chaque sous-image sur la demi-sphère → ombres de contact (occlusion)
    if (sc.sky) {
      const si = (k * skyStep) % n, y = Math.sqrt(1 - (si + 0.5) / n), r = Math.sqrt(1 - y * y), a = si * 2.39996;
      sc.sky.position.set(Math.cos(a) * r, Math.max(y, 0.25), Math.sin(a) * r).normalize().multiplyScalar(sc.skyDistance);
    }
    // miroir : très légèrement incliné → reflets d'autant plus flous que l'objet reflété est loin
    if (sc.mirror) {
      const rr = (o.gloss ?? 0.012) * Math.sqrt(((k * lensStep + 3) % n + 0.5) / n), ra = k * 2.39996;
      tilt.makeRotationAxis(axis.set(Math.cos(ra), 0, Math.sin(ra)), rr); sc.mirror.userData.tilt.copy(tilt);
    }
  });
  return renderer.domElement;
}
function renderShot(sc, frame, t, dur) {
  // ?rapide=1 (secours quand le calcul distant échoue) : le plan est rendu sans le mode poussé
  if (sc.post.beauty && !params.has('rapide')) return renderBeauty(sc, frame, t, dur);
  const n = sc.post.beauty ? 5 : typeof sc.post.blur === 'function' ? sc.post.blur(t) : sc.post.blur; // plus d'instants quand ça bouge vite
  if (!(n > 1)) { sc.update(t, t / dur, dur); post.render(sc, frame, 1); return renderer.domElement; }
  for (let k = 0; k < n; k++) {
    const tk = Math.max(0, t + (((k + 0.5) / n - 0.5) * 0.6) / timeline.fps), [jx, jy] = JITTER[k % JITTER.length];
    sc.update(tk, tk / dur, dur);
    sc.camera.setViewOffset(W, H, jx, sc.post.lift + jy, W, H);
    post.render(sc, frame, n);
    ag.globalAlpha = 1 / (k + 1); ag.drawImage(renderer.domElement, 0, 0);
  }
  return acc;
}
function drawShot(sc, t, img) {
  const u = 1 - clamp(t / 0.28), e = u * u;
  if (sc.transition === 'whip' && e > 0.01) for (let i = 0; i < 5; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(img, e * (650 - i * 70), 0); }
  else if (sc.transition === 'zoom' && e > 0.01) for (let i = 0; i < 5; i++) { const z = 1 + e * (0.45 - i * 0.05); g.globalAlpha = 1 / (i + 1); g.drawImage(img, W / 2 - W * z / 2, H * 0.4 - H * z * 0.4, W * z, H * z); }
  else g.drawImage(img, 0, 0);
  g.globalAlpha = 1;
}

window.renderFrame = (index, frame, quality = 0.92) => {
  const meta = timeline.scenes[index], t = frame / timeline.fps, dur = meta.frames / timeline.fps;
  const sc = built[index];
  const img = sc.post ? renderShot(sc, frame, t, dur) : (sc.update(t, t / dur, dur), null);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (sc.post) drawShot(sc, t, img);
  else { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.setRenderTarget(null); renderer.setClearColor(sc.background ?? C.night); renderer.render(sc.scene, sc.camera); g.drawImage(renderer.domElement, 0, 0); }
  if (!sc.post) sc.overlay?.(g, t, dur); // plans studio : aucun texte incrusté, seuls les sous-titres
  veil(g, sc);
  subtitles(g, meta.subs, t, sc.accent);
  const tr = sc.post ? sc.transition : 'fondu';
  if (index > 0 && (tr === 'fondu' || tr === 'flash')) { const f = 1 - clamp(t / 0.2); if (f > 0) { g.fillStyle = tr === 'flash' ? `rgba(255,255,255,${f * f})` : `rgba(${sc.fade ?? '6,9,24'},${f})`; g.fillRect(0, 0, W, H); } }
  return out.toDataURL('image/jpeg', quality).slice(23);
};
for (const [i, s] of timeline.scenes.entries()) {
  if (!episode.scenes[s.id]) throw new Error(`plan « ${s.id} » absent de scenes.js`);
  built[i] = await episode.scenes[s.id](s.subs.map((x) => x.t0), s.subs, s.frames / timeline.fps);
}
await Promise.all(pending);
window.timeline = timeline;
