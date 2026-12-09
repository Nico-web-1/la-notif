// Base commune des templates : thèmes de fond, motifs, teintes, tirage des variantes, repères en pixels, formats.
// Un template = un thème (fond + couleurs) + un motif de fond + un plan signature, et CHAQUE vidéo a son « look » :
// un tirage (engine/templates/tirage.mjs) qui combine thème, teinte, motif, style d'accroche et variante du template.
import { THREE, W, H, C, SAFE, rng, clamp, easeOut, back, glow, glowTexture, camera, text, pill, tag } from '/engine/kit.js';
export { THREE, W, H, C, SAFE, rng, clamp, easeOut, back, glow, glowTexture, camera, text, pill, tag };

// bg : fond ; ink : texte ; soft : texte discret ; accent/accent2 : couleurs fortes ; glow : lueurs ; fade : fondu d'entrée (r,g,b)
export const THEMES = {
  nuit:      { bg: '#060918', ink: '#ffffff', soft: '#9aa3bd', accent: '#ffd54a', accent2: '#ff4d3d', glow: 0x4aa8ff, light: false },
  blueprint: { bg: '#e8eef8', ink: '#13214a', soft: '#5b6a96', accent: '#1f5eff', accent2: '#ff4d3d', glow: 0xffffff, light: true, line: 0x9db2e0 },
  braise:    { bg: '#1c0709', ink: '#ffffff', soft: '#d9a39a', accent: '#ffb02e', accent2: '#ff4d3d', glow: 0xff5a3a, light: false },
  foret:     { bg: '#03201a', ink: '#ffffff', soft: '#8fcfb6', accent: '#7dffb2', accent2: '#ffd54a', glow: 0x2ee6a0, light: false },
  violet:    { bg: '#1a0b3b', ink: '#ffffff', soft: '#b9a6f0', accent: '#ff7ad9', accent2: '#ffd54a', glow: 0x9b6bff, light: false },
  cobalt:    { bg: '#0a2468', ink: '#ffffff', soft: '#9db8ff', accent: '#ffd54a', accent2: '#ff6b5a', glow: 0x3d8bff, light: false },
};
export const MOTIFS_SOMBRES = ['orbes', 'points', 'diagonales', 'anneaux'];
export const MOTIFS_CLAIRS = ['grille', 'points', 'diagonales'];

// ---- tirage déterministe : même graine => mêmes choix ----
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 2147483646) + 1; };
export const r01 = (seed, salt = 0) => { let x = (seed ^ Math.imul(salt + 1, 2654435761)) >>> 0; x = Math.imul(x ^ (x >>> 15), 2246822519); x = Math.imul(x ^ (x >>> 13), 3266489917); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const pick = (seed, list, salt = 0) => list[Math.floor(r01(seed, salt) * list.length)];

// Le « look » d'une vidéo : { theme, teinte, motif, accroche, kicker, camera, seed, <template>: variante }.
// Chaque plan lit son look : directement (look) ou champ par champ (theme, seed, motif…) pour les essais.
export function look(o = {}) {
  const l = o.look ?? {}, seed = o.seed ?? l.seed ?? 1;
  return { ...l, seed, theme: o.theme ?? l.theme ?? 'braise', teinte: o.teinte ?? l.teinte ?? 0, motif: o.motif ?? l.motif };
}

// Décale la teinte (±0.05 au plus) pour que deux vidéos du même thème ne soient pas identiques.
function teinte(th, d) {
  if (!d) return { ...th, fade: fadeOf(th.bg) };
  const sh = (col) => { const c = new THREE.Color(col), h = {}; c.getHSL(h, THREE.SRGBColorSpace); c.setHSL((h.h + d + 1) % 1, h.s, h.l, THREE.SRGBColorSpace); return c; };
  const bg = '#' + sh(th.bg).getHexString(THREE.SRGBColorSpace);
  return { ...th, bg, accent: '#' + sh(th.accent).getHexString(THREE.SRGBColorSpace), accent2: '#' + sh(th.accent2).getHexString(THREE.SRGBColorSpace), glow: sh(th.glow).getHex(THREE.SRGBColorSpace), fade: fadeOf(bg) };
}
function fadeOf(hex) { const n = parseInt(hex.slice(1), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; }

// À z = 14 (caméra standard, fov 50) : unités 3D par pixel. Sert à poser un objet 3D à un endroit précis de l'image.
export const U = (2 * 14 * Math.tan((25 * Math.PI) / 180)) / H;
export const toX = (px) => (px - W / 2) * U;
export const toY = (py) => (H / 2 - py) * U;
// Projection d'un point 3D vers l'image (à appeler dans overlay : la caméra est alors à jour).
export function proj(v, cam) { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H }; }

// Nombre à la française : 12 345,6
export const fr = (n, d = 0) => {
  const [i, f] = Math.abs(n).toFixed(d).split('.');
  return (n < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? ',' + f : '');
};
// Couleur de texte lisible sur un fond de cette couleur.
export function inkOn(col) { const c = new THREE.Color(col); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.3 ? '#14172b' : '#ffffff'; }

// Texte aux couleurs du thème.
export const inkText = (th) => (g, str, x, y, o = {}) => text(g, str, x, y, { color: th.ink, shadow: !th.light, ...o });

const DOT = glowTexture();

// Décor : un motif de fond animé, au choix (orbes + poussière, points, diagonales, anneaux, grille « plan technique »).
export function decor(name, seed = 1, o = {}) {
  const base = THEMES[name]; if (!base) throw new Error('thème inconnu : ' + name);
  const th = teinte(base, o.teinte ?? 0);
  const motifs = th.light ? MOTIFS_CLAIRS : MOTIFS_SOMBRES;
  const motif = motifs.includes(o.motif) ? o.motif : (th.light && o.motif === 'orbes') || (!th.light && o.motif === 'grille') ? motifs[0] : pick(seed, motifs, 2);
  const scene = new THREE.Scene(), cam = camera(50, 14), R = rng(seed + 5), moving = [];
  const mat = (opacity) => new THREE.LineBasicMaterial({ color: th.light ? (th.line ?? 0x9db2e0) : th.glow, transparent: true, opacity });
  if (motif === 'grille') {
    const pts = [], step = 70 * U;
    for (let i = -8; i <= 8; i++) pts.push(i * step, -9, -1, i * step, 9, -1);
    for (let j = -14; j <= 14; j++) pts.push(-6, j * step, -1, 6, j * step, -1);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const grid = new THREE.LineSegments(geo, mat(0.55)); scene.add(grid);
    moving.push((t) => { grid.position.y = Math.sin(t * 0.25) * 0.12; grid.position.x = Math.cos(t * 0.2) * 0.1; });
  } else if (motif === 'points') {
    const sp = 0.52, nx = 16, ny = 30, pos = new Float32Array(nx * ny * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: DOT, color: th.light ? 0x6f86c8 : th.glow, size: 7, sizeAttenuation: false, transparent: true, opacity: th.light ? 0.5 : 0.42, depthWrite: false, blending: th.light ? THREE.NormalBlending : THREE.AdditiveBlending })));
    const dir = r01(seed, 9) > 0.5 ? 1 : -1;
    moving.push((t) => { let i = 0; const off = (t * 0.22 * dir) % sp; for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) pos.set([(x - nx / 2) * sp + (y % 2) * sp * 0.5, (y - ny / 2) * sp + off, -2], i++ * 3); geo.attributes.position.needsUpdate = true; });
  } else if (motif === 'diagonales') {
    const pts = [], sp = 0.8, n = 40;
    for (let i = -n; i <= n; i++) pts.push(i * sp, -30, -2, i * sp, 30, -2);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(geo, mat(th.light ? 0.5 : 0.22)); lines.rotation.z = 0.6 + r01(seed, 4) * 0.5; scene.add(lines);
    moving.push((t) => { lines.position.x = Math.cos(lines.rotation.z) * ((t * 0.18) % sp); lines.position.y = Math.sin(lines.rotation.z) * ((t * 0.18) % sp); });
  } else if (motif === 'anneaux') {
    const N = 7, rings = Array.from({ length: N }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 128), new THREE.MeshBasicMaterial({ color: th.glow, transparent: true, opacity: 0.4, depthWrite: false })); m.position.set(0, toY(560), -3); scene.add(m); return m; });
    moving.push((t) => rings.forEach((m, i) => { const u = ((i / N + t * 0.05) % 1); m.scale.setScalar(0.6 + u * 9); m.material.opacity = 0.5 * (1 - u); }));
  } else {
    for (let i = 0; i < 3; i++) {
      const s = glow(th.glow, 9 + R() * 7, 0.3), x0 = (R() - 0.5) * 7, y0 = (R() - 0.5) * 13, ph = R() * 6, sp = 0.12 + R() * 0.18;
      scene.add(s); moving.push((t) => s.position.set(x0 + Math.sin(t * sp + ph) * 1.6, y0 + Math.cos(t * sp * 1.3 + ph) * 1.8, -7));
    }
    const N = 140, pos = new Float32Array(N * 3), seeds = Array.from({ length: N }, () => ({ x: (R() - 0.5) * 8, y: R() * 16, z: -4 + R() * 6, v: 0.15 + R() * 0.4 }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: DOT, color: th.glow, size: 5, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })));
    moving.push((t) => { seeds.forEach((s, i) => pos.set([s.x + Math.sin(t * 0.3 + i) * 0.2, ((s.y + t * s.v) % 16) - 8, s.z], i * 3)); geo.attributes.position.needsUpdate = true; });
  }
  return { scene, cam, th, motif, tick: (t) => moving.forEach((f) => f(t)) };
}

// Habillage commun d'un plan : décor + paramètres de fond et de fondu lus par le moteur (stage.js).
export function plan(b, { update, overlay, veil }) {
  return { scene: b.scene, camera: b.cam, background: b.th.bg, fade: b.th.fade, veil: veil ?? (b.th.light ? false : undefined), update, overlay };
}
