// Kit « épouvante » (29 décembre 2026, demande de Nicolas : des légendes qui font peur, une ambiance glaçante dans chaque vidéo).
// Nuit, lune, brume rampante, arbres morts, eau noire, lanternes, yeux dans le noir, silhouettes qui guettent, revenants. Voir GUIDE.md « Épouvante ».
// Les visages (sansVisage, orbites, crane…), costumes et coiffures sont dans perso.js et garde-robe.js ; la musique et les bruitages dans son.py.
import { THREE, mat, plat, boite, plaque, sol, toile, tache, lueur, hasard, matiere } from '/engine/marionnettes/monde.js';
import { JOURNEE, piece } from '/engine/marionnettes/lieux.js';

// ---------- lumières ----------
export const NUIT = { ciel: 'nuit', fond: '#0a1120', soleil: { dir: [-0.45, 0.7, 0.75], c: '#a9c8ff', i: 1.9 }, ambiance: ['#7b94c9', '#1c1f33', 1.7], teinte: '#bccdf0', lisere: '#c6e6ff', ombre: { x: 0.55, z: -0.35, a: 0.5 } };
JOURNEE.epouvante = { soleil: { dir: [0.45, 0.8, 0.8], c: '#8ea6e8', i: 0.9 }, ambiance: ['#6a7ab0', '#1d1520', 1.35], teinte: '#bcc8ea', lisere: '#b8d4ff', chaud: -1 };

// Dehors la nuit : ciel chargé, brouillard, sol. { sol: false } pour le dessiner soi-même.
export function exterieurNuit(film, nom, { brume: br = { c: '#111e33', pres: 7, loin: 28 }, sol: s = { tex: 'herbe', c: '#41525f', rx: 30, rz: 26 }, ...o } = {}) {
  const L = film.lieu({ nom, ...NUIT, ...o, brume: br }); L.chaud = -1;
  if (s) L.add(sol(80, 70, mat({ map: matiere(s.tex, s.rx, s.rz), color: s.c }), 0, 0, 0));
  return L;
}
// Pièce la nuit : murs presque noirs, une seule source vive à poser soi-même (bougie, lanterne, fenêtre).
export function pieceNoire(film, nom, { mur = '#4a4660', sol: s = 'planches', solTeinte = '#6b5a5e', ...o } = {}) { return piece(film, nom, 'epouvante', { mur, sol: s, solTeinte, plinthe: '#2a1e26', ...o }); }

// ---------- ciel ----------
const texLune = toile(256, 256, (c) => { const g = c.createRadialGradient(108, 104, 8, 128, 128, 112); g.addColorStop(0, '#fbfdff'); g.addColorStop(0.72, '#dde9f7'); g.addColorStop(1, '#a9bddb'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.fillStyle = 'rgba(118,138,176,.32)'; for (const [x, y, r] of [[92, 90, 27], [152, 142, 34], [118, 182, 17], [170, 82, 14], [78, 150, 12], [140, 60, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }, 1);
export function lune(x, y, z, r = 1.2, { teinte = '#ffffff' } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: texLune, transparent: true, premultipliedAlpha: true, fog: false, color: teinte, depthWrite: false })); d.renderOrder = -6;
  const h = lueur(r * 3.6, '#7ea4e0', 0, 0, -0.05, 0.5); h.material.fog = false; h.renderOrder = -7; g.add(h, d); return g;
}

// ---------- brume rampante : des nappes qui glissent au ras du sol (en mettre 2 ou 3, à des profondeurs différentes) ----------
let texBrume;
const faireBrume = () => toile(512, 128, (c, w, h) => { const r = hasard(41); for (let i = 0; i < 110; i++) { const x = r() * w, y = h * (0.42 + r() * 0.45), rx = 28 + r() * 80, ry = 8 + r() * 22, a = 0.06 + r() * 0.13; for (const dx of [-w, 0, w]) { c.save(); c.translate(x + dx, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); } } }, 1);
export function brume(L, { x = 0, y = -0.15, z = -1, w = 16, h = 1.3, a = 0.55, v = 0.018, c = '#9db6e4' } = {}) {
  texBrume ||= faireBrume(); const t = texBrume.clone(); t.premultiplyAlpha = false; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  const o = plaque(w, h, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: a, color: c, depthWrite: false, fog: false }), x, y, z); o.receiveShadow = false; o.renderOrder = 5; L.add(o);
  L.quand((s) => { t.offset.x = (s * v + z * 0.37 + 8) % 1; }); return o;
}

// ---------- décor découpé : arbres morts, saule, roseaux ----------
const noirs = '#0a0e1a';
export function arbreMort(h, x, z, graine = 1, c = noirs) {
  const r = hasard(graine * 97 + 3);
  const T = toile(320, 400, (cx) => { cx.strokeStyle = c; const br = (x0, y0, a, l, e, n) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; cx.lineWidth = e; cx.beginPath(); cx.moveTo(x0, y0); cx.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * l * 0.5, (y0 + y1) / 2 + (r() - 0.5) * l * 0.25, x1, y1); cx.stroke(); if (n > 0) { br(x1, y1, a - 0.3 - r() * 0.55, l * (0.62 + r() * 0.16), e * 0.62, n - 1); br(x1, y1, a + 0.28 + r() * 0.55, l * (0.56 + r() * 0.2), e * 0.58, n - 1); if (r() < 0.5) br((x0 + x1) / 2, (y0 + y1) / 2, a + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.5), l * 0.48, e * 0.4, n - 1); } }; br(160, 404, -Math.PI / 2 + (r() - 0.5) * 0.22, 128, 30, 5); }, 1.6);
  const o = plaque(h * 0.8, h, plat(T), x, -0.02, z); return o;
}
export function saule(h, x, z, graine = 1, c = noirs) { // saule pleureur : les branches tombent et se balancent
  const r = hasard(graine * 53 + 11), g = new THREE.Group(); g.position.set(x, 0, z);
  const tronc = toile(200, 320, (cx) => { cx.strokeStyle = c; cx.lineCap = 'round'; cx.lineWidth = 30; cx.beginPath(); cx.moveTo(100, 322); cx.quadraticCurveTo(84, 210, 108, 110); cx.stroke(); cx.lineWidth = 14; for (const [a, b] of [[40, 66], [158, 56], [70, 30], [132, 34]]) { cx.beginPath(); cx.moveTo(104, 150); cx.quadraticCurveTo(100, b + 20, a, b); cx.stroke(); } }, 1.5);
  g.add(plaque(h * 0.62, h, plat(tronc), 0, -0.02, 0));
  const meches = []; for (let k = 0; k < 3; k++) { const T = toile(300, 220, (cx) => { cx.strokeStyle = c; for (let i = 0; i < 34; i++) { const X = 20 + r() * 260, Y = 6 + r() * 46 + Math.abs(X - 150) * 0.22, l = 70 + r() * 130; cx.lineWidth = 2.2 + r() * 1.8; cx.beginPath(); cx.moveTo(X, Y); cx.quadraticCurveTo(X + (X - 150) * 0.22, Y + l * 0.2, X + (X - 150) * 0.12 + (r() - 0.5) * 16, Y + l); cx.stroke(); for (let j = 1; j < 6; j++) { cx.fillStyle = c; cx.beginPath(); cx.ellipse(X + (X - 150) * 0.14, Y + (l * j) / 6, 2.6, 8, 0.4 * (j % 2 ? 1 : -1), 0, 7); cx.fill(); } } }, 1.5); const m = plaque(h * 0.86, h * 0.64, plat(T), (k - 1) * h * 0.06, h * 0.44, 0.02 + k * 0.03); meches.push(m); g.add(m); }
  g.userData.vent = (t) => meches.forEach((m, i) => { m.position.x = (i - 1) * h * 0.06 + Math.sin(t * 0.8 + i * 2 + x) * 0.035; m.rotation.z = Math.sin(t * 0.63 + i + x) * 0.018; }); return g;
}
export function roseaux(x, z, { n = 40, w = 1.6, h = 0.8, graine = 1, c = noirs } = {}) {
  const r = hasard(graine * 29 + 5), T = toile(300, 160, (cx) => { cx.strokeStyle = c; cx.fillStyle = c; for (let i = 0; i < n; i++) { const X = 10 + r() * 280, l = 55 + r() * 95, p = (r() - 0.5) * 50; cx.lineWidth = 2 + r() * 2.6; cx.beginPath(); cx.moveTo(X, 162); cx.quadraticCurveTo(X + p * 0.3, 162 - l * 0.6, X + p, 162 - l); cx.stroke(); if (r() < 0.22) { cx.beginPath(); cx.ellipse(X + p, 162 - l, 4, 13, p * 0.01, 0, 7); cx.fill(); } } }, 1.6);
  return plaque(w, h, plat(T), x, -0.03, z);
}
// eau noire avec des rides de lumière ; reflet : position x d'une traînée de lune
export function eau(L, w, d, x, z, { c = '#0a1526', reflet = null, y = 0.008 } = {}) {
  const T = toile(256, 256, (cx, W, H) => { cx.fillStyle = c; cx.fillRect(0, 0, W, H); const r = hasard(7); cx.lineCap = 'round'; for (let i = 0; i < 150; i++) { const Y = r() * H, X = r() * W, l = 6 + r() * 34; cx.strokeStyle = `rgba(140,184,240,${0.05 + r() * 0.16})`; cx.lineWidth = 1 + r() * 1.6; for (const dx of [-W, 0]) { cx.beginPath(); cx.moveTo(X + dx, Y); cx.lineTo(X + dx + l, Y); cx.stroke(); } } }, 1);
  T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(w / 2.6, d / 2.6); L.add(sol(w, d, new THREE.MeshBasicMaterial({ map: T }), x, y, z));
  let R; if (reflet != null) { const tr = toile(96, 256, (cx, W, H) => { const r = hasard(19); for (let i = 0; i < 70; i++) { const Y = r() * H, l = 6 + r() * 40 * (1 - Math.abs(Y / H - 0.5)); cx.fillStyle = `rgba(200,222,255,${0.18 + r() * 0.5})`; cx.beginPath(); cx.ellipse(W / 2 + (r() - 0.5) * 30, Y, l, 1.6 + r() * 1.6, 0, 0, 7); cx.fill(); } }, 1); tr.wrapT = THREE.RepeatWrapping; R = sol(0.8, d, new THREE.MeshBasicMaterial({ map: tr, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7 }), reflet, y + 0.004, z); R.renderOrder = 1; L.add(R); }
  L.quand((t) => { T.offset.x = (t * 0.014) % 1; T.offset.y = Math.sin(t * 0.5) * 0.01; if (R) R.material.map.offset.y = (t * 0.05) % 1; });
}

// ---------- lumières vivantes ----------
export const vacille = (t, g = 0) => 0.86 + 0.09 * Math.sin(t * 13.1 + g) + 0.05 * Math.sin(t * 31.7 + 1.3 * g);
let texRond; const rond = () => (texRond ||= toile(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, 1));
export function flaque(x, z, r = 1.2, c = '#ff9c4a', a = 0.5) { const o = sol(r * 2, r * 2, new THREE.MeshBasicMaterial({ map: rond(), color: c, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false }), x, 0.016, z); o.renderOrder = 1; return o; } // tache de lumière au sol
// lanterne de papier : g.userData.allume(k) (0 = éteinte, 1 = allumée) ; elle vacille toute seule si on l'ajoute avec porterLanterne(L, …)
export function lanterne(x, y, z, { c = '#ffb45a', h = 0.34, texte = '' } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const T = toile(130, 180, (cx, W, H) => { const gr = cx.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W * 0.62); gr.addColorStop(0, '#fff2c8'); gr.addColorStop(1, c); cx.fillStyle = gr; cx.beginPath(); cx.ellipse(W / 2, H / 2, W * 0.45, H * 0.4, 0, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(70,30,20,.5)'; cx.lineWidth = 2; for (let k = -3; k <= 3; k++) { cx.beginPath(); cx.ellipse(W / 2, H / 2 + k * H * 0.11, W * 0.45 * Math.sqrt(1 - (k / 4.2) ** 2), 5, 0, 0, Math.PI); cx.stroke(); } cx.fillStyle = '#140c0c'; cx.fillRect(W * 0.26, 2, W * 0.48, 20); cx.fillRect(W * 0.26, H - 22, W * 0.48, 20); if (texte) { cx.fillStyle = '#2a0f0c'; cx.font = '800 34px Outfit'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const L = [...texte]; L.forEach((l, i) => cx.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * 34)); } }, 2);
  const p = plaque(h * 0.72, h, plat(T), 0, -h / 2, 0); p.material.fog = false; const a = lueur(h * 2.4, c, 0, 0, 0.03, 0.7), b = lueur(h * 6.5, c, 0, 0, -0.04, 0.2); g.add(p, a, b);
  g.userData.allume = (k) => { a.material.opacity = 0.7 * k; b.material.opacity = 0.2 * k; p.material.color.setScalar(0.12 + 0.88 * Math.min(1, k)); }; return g;
}
export function porterLanterne(L, x, y, z, o) { const g = lanterne(x, y, z, o); L.add(g); g.userData.force = 1; L.quand((t) => g.userData.allume(g.userData.force * vacille(t, x * 7))); return g; }

// feux follets : petites flammes froides qui dérivent (g.visible pour les faire apparaître)
export function feuxFollets(L, points, { c = '#8fe6ff', r = 0.055 } = {}) {
  return points.map(([x, y, z], i) => { const g = new THREE.Group(); const halo = lueur(r * 5, c, 0, 0, -0.01, 0.34), coeur = lueur(r, '#f2ffff', 0, 0, 0.01, 0.95), queue = lueur(r * 1.7, c, 0, r * 1.5, 0, 0.5); queue.scale.set(0.6, 1.7, 1); for (const o of [halo, coeur, queue]) o.material.fog = false; g.add(halo, queue, coeur); g.position.set(x, y, z); L.add(g);
    L.quand((t) => { g.position.set(x + Math.sin(t * 0.7 + i * 2.1) * 0.16, y + Math.sin(t * 1.35 + i * 1.3) * 0.09, z); queue.position.x = -Math.cos(t * 0.7 + i * 2.1) * r; halo.material.opacity = 0.34 * vacille(t, i * 3); }); return g; });
}

// ---------- présences ----------
// paire d'yeux dans le noir : g.userData.cligne(t)
export function yeux(x, y, z, { c = '#ffd34a', e = 0.09, r = 0.02, phase = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: c, fog: false })); d.position.x = (s * e) / 2; d.scale.y = 0.65; const h = lueur(r * 4.5, c, (s * e) / 2, 0, 0.01, 0.55); h.material.fog = false; g.add(d, h); }
  g.userData.cligne = (t) => { g.scale.y = (t * 0.41 + phase) % 1 < 0.05 ? 0.06 : 1; }; return g;
}
// silhouette noire, immobile, qui guette au fond (avec ou sans yeux clairs)
export function silhouette(x, z, { h = 1.75, yeux: ye = true, c = '#04060d', cheveux = true } = {}) {
  const T = toile(160, 400, (cx) => { cx.fillStyle = c; cx.beginPath(); cx.ellipse(80, 66, 34, 42, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(56, 92); cx.quadraticCurveTo(36, 120, 30, 200); cx.lineTo(18, 398); cx.lineTo(48, 384); cx.lineTo(70, 400); cx.lineTo(96, 382); cx.lineTo(116, 400); cx.lineTo(142, 396); cx.lineTo(130, 200); cx.quadraticCurveTo(124, 120, 104, 92); cx.closePath(); cx.fill(); if (cheveux) { cx.beginPath(); cx.moveTo(46, 60); cx.quadraticCurveTo(30, 130, 42, 196); cx.lineTo(62, 100); cx.lineTo(98, 100); cx.lineTo(118, 196); cx.quadraticCurveTo(130, 130, 114, 60); cx.quadraticCurveTo(80, 6, 46, 60); cx.fill(); } if (ye) { cx.fillStyle = '#e8f4ff'; for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(80 + s * 13, 68, 4.4, 3, 0, 0, 7); cx.fill(); } } }, 1.6);
  const o = plaque(h * 0.4, h, plat(T), x, 0, z); return o;
}
// un personnage devient un revenant : translucide, pâle, sans ombre au sol, halo froid, flottement
export function spectre(p, { a = 0.82, teinte = '#e2ecff', flotte = 0, halo = 0.3 } = {}) {
  p.m.opacity = a; p.teinte = teinte; p.om.uniforms.a.value = 0; p.tache.material.opacity = 0;
  if (halo) { const g = lueur(0.95 * p.taille, '#8fb6ff', 0, 0.95 * p.taille, -0.08, halo); p.groupe.add(g); p.aura = g; }
  if (flotte) { const y0 = p.y; p.lieu.quand((t) => { p.y = y0 + flotte * (1 + Math.sin(t * 1.6 + p.x * 3)); }); }
  return p;
}
