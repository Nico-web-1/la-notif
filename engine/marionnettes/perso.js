import garnir from '/engine/marionnettes/garde-robe.js';
// Marionnettes découpées : personnages dessinés en vecteurs (Canvas 2D), articulés, de face ou de dos.
// Unités : pieds à y = 0, sommet du crâne vers y = -540, largeur utile x de -230 à 230.
// dessiner(ctx, fiche, pose) : la fiche décrit QUI (peau, cheveux, vêtements), la pose décrit CE QU'IL FAIT à cet instant.
const TR = '#1f111d', EP = 4.6, LIS = 2.6;
const P = (d) => new Path2D(d);
const RAD = Math.PI / 180;
export const BOITE = { x: -230, y: -640, w: 460, h: 665 };

// ---------- couleurs ----------
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mele = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const fonce = (c, k = 0.25) => mele(c, '#1d0c26', k), clair = (c, k = 0.25) => mele(c, '#fff3dc', k);
const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;

// ---------- pile de pièces : chaque pièce a une silhouette (contour + liseré) et un dessin intérieur ----------
class Pile {
  constructor(ctx, liseré) { this.c = ctx; this.l = []; this.m = new DOMMatrix(); this.s = []; this.lis = liseré; }
  push() { this.s.push(new DOMMatrix(this.m)); } pop() { this.m = this.s.pop(); }
  move(x, y) { this.m = this.m.translate(x, y); } rot(d) { this.m = this.m.rotate(d); } ech(x, y = x) { this.m = this.m.scale(x, y); }
  forme(path, fond, interieur, o = {}) { this.l.push({ m: new DOMMatrix(this.m), path, fond, interieur, ...o }); }
  membre(pts, larg, fond, interieur, o = {}) { // tige épaisse à bouts ronds (bras) : contour continu quelle que soit la pliure
    const p = new Path2D(); p.moveTo(...pts[0]);
    if (pts.length === 3) { const [a, b, c] = pts, k = 0.45, u = [a[0] + (b[0] - a[0]) * (1 - k * 0.5), a[1] + (b[1] - a[1]) * (1 - k * 0.5)], v = [b[0] + (c[0] - b[0]) * k * 0.5, b[1] + (c[1] - b[1]) * k * 0.5]; p.lineTo(...u); p.quadraticCurveTo(...b, ...v); p.lineTo(...c); } else for (const q of pts.slice(1)) p.lineTo(...q);
    this.l.push({ m: new DOMMatrix(this.m), path: p, larg, fond, interieur, ...o });
  }
  trait(fn) { this.l.push({ m: new DOMMatrix(this.m), libre: fn }); }
  rendre(base) {
    const c = this.c; c.lineJoin = c.lineCap = 'round';
    const pose = (e) => c.setTransform(base.multiply(e.m));
    for (const e of this.l) { if (!e.path || e.sansLis) continue; pose(e); c.lineCap = e.larg ? (e.bout || 'round') : 'round'; c.strokeStyle = this.lis; c.lineWidth = (e.larg || 0) + EP * (e.larg ? 2 : 1) + LIS * 2; c.stroke(e.path); }
    for (const e of this.l) {
      pose(e);
      if (e.libre) { c.save(); c.lineCap = 'round'; e.libre(c); c.restore(); continue; }
      if (e.larg) {
        c.lineCap = e.bout || 'round';
        c.strokeStyle = TR; c.lineWidth = e.larg + EP * 2; c.stroke(e.path);
        c.strokeStyle = e.fond; c.lineWidth = e.larg; c.stroke(e.path);
        c.save(); c.globalAlpha = 0.22; c.strokeStyle = '#1d0c26'; c.lineWidth = e.larg * 0.3; c.translate(e.larg * 0.3, 0); c.lineCap = 'butt'; c.stroke(e.path); c.restore();
        c.save(); c.globalAlpha = 0.16; c.strokeStyle = '#fff3dc'; c.lineWidth = e.larg * 0.18; c.translate(-e.larg * 0.3, 0); c.lineCap = 'butt'; c.stroke(e.path); c.restore();
        c.lineCap = 'round'; if (e.interieur) { c.save(); e.interieur(c); c.restore(); }
        continue;
      }
      c.fillStyle = typeof e.fond === 'function' ? e.fond(c) : e.fond; c.fill(e.path);
      if (e.interieur) { c.save(); c.clip(e.path); e.interieur(c); c.restore(); }
      if (!e.sansTrait) { c.strokeStyle = e.trait || TR; c.lineWidth = e.ep || EP; c.stroke(e.path); }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
}
// ombrage en aplat doux : côté droit et bas plus sombres, lumière à gauche
const volume = (c, x0, y0, x1, y1, k = 1) => {
  let g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(255,238,205,${0.13 * k})`); g.addColorStop(0.42, 'rgba(255,238,205,0)'); g.addColorStop(0.62, 'rgba(38,10,48,0)'); g.addColorStop(1, `rgba(38,10,48,${0.34 * k})`);
  c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0.45, 'rgba(38,10,48,0)'); g.addColorStop(1, `rgba(38,10,48,${0.3 * k})`); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
};
const plis = (c, d, a = 0.45, l = 2.2) => { c.strokeStyle = `rgba(31,17,29,${a})`; c.lineWidth = l; c.stroke(P(d)); };
const halo = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

// ---------- expressions ----------
// sa : pente des sourcils (+ = colère, - = inquiétude), sh : hauteur, ph/pb : paupières haut/bas (0 ouvert, 1 fermé), b : bouche, o : ouverture 0..1
export const HUMEURS = {
  neutre: { sa: 4, sh: 0, ph: 0.2, pb: 0.08, b: 'neutre' },
  content: { sa: -4, sh: -4, ph: 0.12, pb: 0.3, b: 'sourire' },
  ravi: { sa: -8, sh: -9, ph: 0.02, pb: 0.22, b: 'rire' },
  narquois: { sa: 13, sh: 2, ph: 0.5, pb: 0.3, b: 'rictus', sd: -9 },
  colere: { sa: 21, sh: 5, ph: 0.24, pb: 0.2, b: 'moue' },
  crie: { sa: 23, sh: 5, ph: 0.16, pb: 0.22, b: 'crie' },
  inquiet: { sa: -15, sh: -3, ph: 0.06, pb: 0.04, b: 'moue' },
  panique: { sa: -19, sh: -11, ph: -0.16, pb: -0.1, b: 'crie', iris: 0.82 },
  surpris: { sa: -8, sh: -13, ph: -0.12, pb: -0.06, b: 'oh', iris: 0.88 },
  blase: { sa: 0, sh: 2, ph: 0.5, pb: 0.14, b: 'neutre' },
  severe: { sa: 12, sh: 3, ph: 0.28, pb: 0.12, b: 'moue' },
  attentif: { sa: 7, sh: -2, ph: 0.16, pb: 0.1, b: 'neutre', sd: -5 },
  honteux: { sa: -13, sh: 0, ph: 0.4, pb: 0.06, b: 'grimace' },
};

function oeil(c, f, x, cote, e, regard) {
  const rx = 20, ry = 14.5, { ph = 0.15, pb = 0.08 } = e;
  const haut = -ry * (1 - ph * 1.25), bas = ry * (1 - pb * 1.3);
  c.save(); c.translate(x, -444);
  const incl = (cote * (e.sa || 0)) / 12; // le coin intérieur suit le sourcil
  const o = P(`M${-rx},${1} C${-rx * 0.6},${haut - incl} ${rx * 0.6},${haut + incl} ${rx},${1} C${rx * 0.55},${bas} ${-rx * 0.55},${bas} ${-rx},${1}Z`);
  c.fillStyle = 'rgba(60,18,40,.16)'; c.beginPath(); c.ellipse(0, 4, rx + 6, ry + 7, 0, 0, 7); c.fill();
  c.fillStyle = '#f7f1e6'; c.fill(o);
  c.save(); c.clip(o);
  c.fillStyle = 'rgba(60,25,60,.24)'; c.fillRect(-rx, haut - 6, rx * 2, 9.5);
  const r = 10.6 * (e.iris || 1), ix = regard[0] * 8, iy = regard[1] * 5 + 0.5;
  const g = c.createRadialGradient(ix, iy + 3, 1, ix, iy, r); g.addColorStop(0, clair(f.yeux, 0.42)); g.addColorStop(0.62, f.yeux); g.addColorStop(1, fonce(f.yeux, 0.55));
  c.fillStyle = g; c.beginPath(); c.arc(ix, iy, r, 0, 7); c.fill(); c.lineWidth = 1.7; c.strokeStyle = TR; c.stroke();
  c.fillStyle = '#150a14'; c.beginPath(); c.arc(ix, iy, r * 0.46, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - 3.6, iy - 4, 2.9, 0, 7); c.fill(); c.globalAlpha = 0.6; c.beginPath(); c.arc(ix + 3.6, iy + 4.2, 1.5, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = TR; c.lineWidth = f.femme ? 5 : 4.2; c.stroke(P(`M${-rx - 1.5},${2} C${-rx * 0.6},${haut - 1 - incl} ${rx * 0.6},${haut - 1 + incl} ${rx + 1.5},${2}`));
  if (f.femme) { c.lineWidth = 3; c.stroke(P(cote < 0 ? `M${-rx},0 l-6,-5 M${-rx + 4},-5 l-5,-6` : `M${rx},0 l6,-5 M${rx - 4},-5 l5,-6`)); }
  c.lineWidth = 1.9; c.globalAlpha = 0.75; c.stroke(P(`M${-rx + 2},${4} C${-rx * 0.5},${bas + 1} ${rx * 0.5},${bas + 1} ${rx - 2},${4}`));
  if (f.age > 0.25) { c.globalAlpha = 0.18 + 0.35 * f.age; c.lineWidth = 1.7; c.strokeStyle = fonce(f.peau, 0.5); c.stroke(P(`M-14,${bas + 5} Q0,${bas + 11} 14,${bas + 4}`)); if (f.age > 0.5) c.stroke(P(cote < 0 ? `M${-rx - 6},1 l-7,-3 M${-rx - 6},5 l-7,3` : `M${rx + 6},1 l7,-3 M${rx + 6},5 l7,3`)); }
  c.restore();
}
function sourcil(c, f, x, cote, e) {
  c.save(); c.translate(x, -468 + (e.sh || 0) + (cote > 0 ? e.sd || 0 : 0)); c.rotate(-cote * (e.sa || 0) * RAD * -1 * -1);
  const h = f.femme ? 6 : 9.5, col = f.sourcils || fonce(f.cheveux, 0.35);
  const p = P(cote < 0 ? `M-25,2 Q-14,${-h} 21,${-h * 0.35} L22,${h * 0.55} Q-6,${h * 0.1} -25,2Z` : `M25,2 Q14,${-h} -21,${-h * 0.35} L-22,${h * 0.55} Q6,${h * 0.1} 25,2Z`);
  c.fillStyle = col; c.fill(p); c.lineWidth = 2.6; c.strokeStyle = TR; c.stroke(p);
  if (!f.femme) { c.clip(p); c.strokeStyle = rgba(clair(col, 0.3), 0.55); c.lineWidth = 1.4; c.stroke(P('M-16,0 l10,-5 M-6,1 l10,-5 M4,2 l10,-5 M12,1 l7,-4')); }
  c.restore();
}
function bouche(c, f, type, o) {
  const lev = f.levres || mele(f.peau, '#a8413f', 0.42); c.save(); c.translate(0, -386); c.lineCap = 'round';
  const ligne = (d, l = 3.6) => { c.strokeStyle = TR; c.lineWidth = l; c.stroke(P(d)); };
  const ouvre = (p, h, dents = true, langue = true) => { c.fillStyle = '#4a1220'; c.fill(p); c.save(); c.clip(p); if (dents) { c.fillStyle = '#f3ebdc'; c.fillRect(-40, -h - 8, 80, 8 + h * 0.42); } if (langue) { c.fillStyle = '#b84a4e'; c.beginPath(); c.ellipse(0, h + 2, 15, h * 0.72, 0, 0, 7); c.fill(); } c.restore(); c.strokeStyle = TR; c.lineWidth = 3.6; c.stroke(p); };
  if (o > 0.06) { const h = 3 + 13 * o, w = (type === 'oh' ? 11 : type === 'rire' || type === 'crie' ? 24 : 19) - 3 * o; ouvre(P(`M${-w},-2 Q0,${-h * 0.9 - 2} ${w},-2 Q${w * 0.8},${h} 0,${h} Q${-w * 0.8},${h} ${-w},-2Z`), h); c.restore(); return; }
  if (type === 'neutre') { c.fillStyle = rgba(lev, 0.65); c.fill(P('M-15,1 Q0,9 15,1Z')); ligne('M-19,0 Q0,2 19,0'); }
  if (type === 'moue') { c.fillStyle = rgba(lev, 0.65); c.fill(P('M-13,0 Q0,8 13,0Z')); ligne('M-19,5 Q-9,-3 0,-3 Q9,-3 19,5'); }
  if (type === 'sourire') { ligne('M-24,-5 Q0,13 24,-5'); ligne('M-27,-8 l4,5 M27,-8 l-4,5', 2.6); }
  if (type === 'rictus') { ligne('M-17,3 Q6,7 25,-8'); ligne('M27,-13 q4,5 0,10', 2.6); c.fillStyle = rgba(lev, 0.5); c.fill(P('M-10,5 Q4,12 14,4Z')); }
  if (type === 'grimace') { const p = P('M-20,-5 Q0,-9 20,-5 Q23,4 18,8 Q0,5 -18,8 Q-23,4 -20,-5Z'); c.fillStyle = '#f3ebdc'; c.fill(p); ligne('M-19,1 L19,1 M-9,-7 V7 M0,-7 V7 M9,-7 V7', 1.8); c.strokeStyle = TR; c.lineWidth = 3.4; c.stroke(p); }
  if (type === 'rire') ouvre(P('M-25,-6 Q0,-1 25,-6 Q20,16 0,17 Q-20,16 -25,-6Z'), 14);
  if (type === 'crie') ouvre(P('M-19,-8 Q0,-15 19,-8 Q22,10 12,15 Q0,18 -12,15 Q-22,10 -19,-8Z'), 14);
  if (type === 'oh') ouvre(P('M-9,-4 Q0,-11 9,-4 Q12,8 0,11 Q-12,8 -9,-4Z'), 9, false);
  c.restore();
}

// ---------- têtes ----------
const CRANE = (j) => `M-58,-529 Q0,-545 58,-529 Q77,-521 78,-490 L77,-428 Q75,-398 ${60 * j},-376 Q${42 * j},-351 0,-350 Q${-42 * j},-351 ${-60 * j},-376 Q-75,-398 -77,-428 L-78,-490 Q-77,-521 -58,-529Z`;
// visages d'épouvante : f.sansVisage / p.sansVisage (lisse comme un œuf), p.efface 0..1 (les traits disparaissent de haut en bas), f.orbites / p.orbites (yeux vides), f.crane (tête de mort), p.bouche 'gouffre'
function lisse(c, f) {
  const g = c.createRadialGradient(-20, -482, 6, 0, -440, 108); g.addColorStop(0, rgba(clair(f.peau, 0.65), 0.9)); g.addColorStop(0.5, rgba(clair(f.peau, 0.15), 0.2)); g.addColorStop(1, rgba(fonce(f.peau, 0.5), 0.45)); c.fillStyle = g; c.fillRect(-82, -548, 164, 202);
  for (const s of [-1, 1]) halo(c, s * 33, -444, 25, fonce(f.peau, 0.55), 0.3); halo(c, 0, -384, 22, fonce(f.peau, 0.55), 0.18);
  c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(-30, -498, 11, 21, 0.55, 0, 7); c.fill();
}
function orbite(c, f, x) {
  const g = c.createRadialGradient(x, -444, 3, x, -443, 25); g.addColorStop(0, '#030208'); g.addColorStop(0.72, '#0c0716'); g.addColorStop(1, 'rgba(20,8,30,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, -443, 25, 21, 0, 0, 7); c.fill();
  const l = f.lueurYeux || '#d8f0ff'; halo(c, x, -442, 13, l, 0.75); c.fillStyle = l; c.beginPath(); c.arc(x, -442, 3.6, 0, 7); c.fill();
}
function gouffre(c, o) { c.fillStyle = '#08040e'; c.strokeStyle = TR; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, -380 + 4 * o, 13 + 3 * o, 11 + 15 * o, 0, 0, 7); c.fill(); c.stroke(); }
function teteDeMort(c, f, p) {
  for (const s of [-1, 1]) orbite(c, f, s * 33);
  c.fillStyle = '#170c1c'; c.fill(P('M0,-424 L-11,-402 Q-5,-398 0,-405 Q5,-398 11,-402Z'));
  const o = (p.parle || 0) * 10, d = P(`M-38,-388 Q0,-392 38,-388 Q36,${-362 + o} 0,${-360 + o} Q-36,${-362 + o} -38,-388Z`); c.fill(d); c.save(); c.clip(d); c.fillStyle = '#efe8d4'; c.fillRect(-40, -390, 80, 10); c.fillRect(-40, -370 + o, 80, 10); c.strokeStyle = '#170c1c'; c.lineWidth = 2.4; for (let x = -32; x <= 32; x += 10.6) { c.beginPath(); c.moveTo(x, -392); c.lineTo(x, -355 + o); c.stroke(); } c.restore();
  c.strokeStyle = rgba(fonce(f.peau, 0.6), 0.7); c.lineWidth = 2.6; c.stroke(P('M-12,-540 l8,18 l-6,12 M58,-416 Q48,-398 50,-380 M-58,-416 Q-48,-398 -50,-380'));
}

function visage(T, f, p, e) {
  const dx = (p.tourne || 0) * 9, j = f.machoire || 1, regard = p.regard || [0, 0], vide = p.sansVisage || f.sansVisage, nu = vide || f.crane;
  for (const s of [-1, 1]) { const ox = s * 80 - dx * 0.5; T.forme(P(`M${ox},-464 C${ox + s * 19},-474 ${ox + s * 23},-440 ${ox + s * 12},-424 C${ox + s * 5},-414 ${ox - s * 3},-420 ${ox - s * 4},-430Z`), f.peau, (c) => { volume(c, -110, -480, 110, -410, 0.8); c.fillStyle = rgba(fonce(f.peau, 0.5), 0.35); c.fill(P(`M${ox + s * 3},-456 q${s * 11},0 ${s * 7},22 q${-s * 5},6 ${-s * 7},-2Z`)); }); }
  T.forme(P(CRANE(j)), f.peau, (c) => {
    volume(c, -80, -545, 80, -345, 1);
    c.fillStyle = rgba(fonce(f.peau, 0.4), 0.3); c.fill(P(`M78,-540 L78,-340 L20,-340 Q58,-372 60,-420 Q62,-470 52,-500Z`)); // joue à l'ombre
    if (!nu) { halo(c, -46 + dx, -414, 30, '#d8452f', 0.3 * (f.rose ?? 1)); halo(c, 48 + dx, -414, 30, '#c33a2c', 0.32 * (f.rose ?? 1)); halo(c, dx, -422, 17, '#d8452f', 0.26 * (f.rose ?? 1)); }
    c.fillStyle = rgba(clair(f.peau, 0.5), 0.35); c.fill(P(`M${-40 + dx},-520 Q${dx},-530 ${36 + dx},-518 Q${dx},-508 ${-40 + dx},-520Z`));
    if (f.barbe === 'courte' || f.barbe === 'bouc') { // ombre de barbe et poils
      if (f.barbe === 'courte') { c.fillStyle = rgba(fonce(f.cheveux, 0.2), 0.34); c.fill(P(`M-78,-436 Q-62,-402 ${-34 + dx},-402 Q${dx},-412 ${34 + dx},-402 Q62,-402 78,-436 L78,-340 L-78,-340Z`)); c.strokeStyle = rgba(fonce(f.cheveux, 0.45), 0.6); c.lineWidth = 1.7; let d = ''; for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 8 + 9.3 * Math.sqrt(i), x = Math.cos(a) * r * 0.98, y = -372 + Math.sin(a) * r * 0.42; if (Math.abs(x) < 22 && y < -374) continue; d += `M${x.toFixed(1)},${y.toFixed(1)} l${(x * 0.02).toFixed(1)},5 `; } c.stroke(P(d)); }
    }
    if (f.age > 0.3 && !nu) { c.strokeStyle = rgba(fonce(f.peau, 0.5), 0.25 + 0.4 * f.age); c.lineWidth = 2; c.stroke(P(`M${-34 + dx},-497 Q${dx},-503 ${34 + dx},-496 M${-26 + dx},-508 Q${dx},-513 ${27 + dx},-507`)); c.stroke(P(`M${-24 + dx},-410 Q${-33 + dx},-398 ${-31 + dx},-388 M${24 + dx},-410 Q${33 + dx},-398 ${31 + dx},-388`)); }
    if ((e.sa || 0) > 11 && !nu) { c.strokeStyle = rgba(fonce(f.peau, 0.55), 0.7); c.lineWidth = 2.4; c.stroke(P(`M${-6 + dx},-472 l2,10 M${6 + dx},-472 l-2,10`)); }
    // nez
    if (nu) return;
    c.fillStyle = rgba(clair(f.peau, 0.55), 0.5); c.fill(P(`M${-3 + dx},-446 L${3 + dx},-446 L${5 + dx},-418 Q${dx},-413 ${-6 + dx},-418Z`));
    c.strokeStyle = rgba(TR, 0.8); c.lineWidth = 2.7; c.stroke(P(`M${7 + dx},-441 Q${11 + dx},-424 ${11 + dx},-417 M${-9 + dx},-412 Q${dx},-405 ${10 + dx},-412`));
    if (p.larmes) { const k = p.larmes % 1; c.strokeStyle = 'rgba(150,212,240,.85)'; c.lineWidth = 7; c.lineCap = 'round'; for (const s of [-1, 1]) c.stroke(P(`M${s * 37 + dx},-426 Q${s * 45 + dx},-404 ${s * 41 + dx},-378`)); c.fillStyle = '#d9f1fb'; c.strokeStyle = 'rgba(40,60,90,.75)'; c.lineWidth = 2; for (const [s, d] of [[-1, 0], [1, 0.5]]) { const y = -420 + ((k + d) % 1) * 62, x = s * 43 + dx, r = 7.5, g = P(`M${x},${y - r * 1.9} Q${x + r * 1.3},${y} ${x},${y + r} Q${x - r * 1.3},${y} ${x},${y - r * 1.9}Z`); c.fill(g); c.stroke(g); } } // larmes: phase 0..1 (ex. t * 0.9)
    if (p.sueur) { c.fillStyle = '#cfeaf6'; c.strokeStyle = 'rgba(40,60,90,.7)'; c.lineWidth = 1.8; for (const [x, y, r] of [[-54, -488, 5], [50, -500, 6], [62, -462, 4.5], [-63, -455, 4]]) { const g = P(`M${x},${y - r * 1.9} Q${x + r * 1.3},${y} ${x},${y + r} Q${x - r * 1.3},${y} ${x},${y - r * 1.9}Z`); c.fill(g); c.stroke(g); } }
  });
  T.trait((c) => {
    if (vide) { c.clip(P(CRANE(j))); lisse(c, f); return; }
    c.translate(dx, 0);
    if (f.crane) return teteDeMort(c, f, p);
    const cl = p.cligne ? { ...e, ph: 0.92, pb: 0.12 } : e, creux = f.orbites || p.orbites;
    if (creux) { orbite(c, f, -34); orbite(c, f, 34); } else { oeil(c, f, -34, -1, cl, regard); oeil(c, f, 34, 1, cl, regard); }
    if (f.barbe === 'pleine') { const col = f.cheveux, g = P('M-77,-440 Q-68,-408 -38,-405 Q0,-416 38,-405 Q68,-408 77,-440 L77,-418 Q74,-390 58,-368 Q40,-338 0,-336 Q-40,-338 -58,-368 Q-74,-390 -77,-418Z M-23,-388 Q-22,-374 0,-373 Q22,-374 23,-388 Q0,-398 -23,-388Z'); c.save(); c.translate(-dx * 0.6, 0); c.fillStyle = col; c.fill(g, 'evenodd'); c.save(); c.clip(g, 'evenodd'); volume(c, -80, -440, 80, -334, 1); let d = ''; for (let i = -9; i <= 9; i++) d += `M${i * 8},${-398 + Math.abs(i) * -2} q${i * 0.6},14 ${-i * 0.4},34 `; meches(c, col, d, 2); c.restore(); c.strokeStyle = TR; c.lineWidth = 3; c.stroke(g); c.restore(); }
    if (f.barbe === 'bouc') { const col = fonce(f.cheveux, 0.05), g = P('M-26,-398 Q0,-407 26,-398 Q31,-376 24,-362 Q0,-346 -24,-362 Q-31,-376 -26,-398 M-17,-390 Q-19,-376 -14,-374 Q0,-371 14,-374 Q19,-376 17,-390 Q0,-396 -17,-390Z'); c.fillStyle = col; c.fill(g, 'evenodd'); c.strokeStyle = TR; c.lineWidth = 2.6; c.stroke(g); c.strokeStyle = rgba(clair(col, 0.4), 0.5); c.lineWidth = 1.4; c.stroke(P('M-12,-360 l1,6 M-3,-359 l0,7 M6,-359 l0,7 M14,-361 l-1,6')); }
    if (p.bouche === 'gouffre') gouffre(c, p.parle || 0); else bouche(c, f, p.bouche || e.b, p.parle || 0);
    if (f.moustache) { const col = f.moustache === true ? f.cheveux : f.moustache, g = P('M0,-407 Q-14,-412 -27,-402 Q-39,-392 -45,-380 Q-30,-384 -20,-386 Q-8,-388 0,-394 Q8,-388 20,-386 Q30,-384 45,-380 Q39,-392 27,-402 Q14,-412 0,-407Z'); c.fillStyle = col; c.fill(g); c.strokeStyle = TR; c.lineWidth = 3.4; c.stroke(g); c.strokeStyle = rgba(clair(col, 0.4), 0.55); c.lineWidth = 1.7; c.stroke(P('M-30,-391 l10,-9 M-20,-391 l10,-10 M-9,-395 l5,-7 M30,-391 l-10,-9 M20,-391 l-10,-10 M9,-395 l-5,-7')); }
    if (!creux) { sourcil(c, f, -34, -1, e); sourcil(c, f, 34, 1, e); }
    if (f.lunettes) { c.strokeStyle = f.lunettes; c.lineWidth = 4.6; for (const s of [-1, 1]) { const g = P(`M${s * 34 - 25},-458 h50 q3,0 3,4 q-1,28 -28,28 q-27,0 -28,-28 q0,-4 3,-4Z`); c.fillStyle = 'rgba(225,240,255,.16)'; c.fill(g); c.stroke(g); c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(P(`M${s * 34 - 16},-441 l9,-11`)); c.restore(); } c.stroke(P('M-7,-452 q7,-5 14,0 M-62,-454 l-14,-3 M62,-454 l14,-3')); }
  });
  if (p.efface > 0 && !nu) T.trait((c) => { c.clip(P(CRANE(j))); const y = -548 + 202 * Math.min(1, p.efface); c.beginPath(); c.rect(-90, -560, 180, y + 560); c.clip(); c.fillStyle = f.peau; c.fillRect(-90, -560, 180, 230); volume(c, -80, -545, 80, -345, 1); lisse(c, f); });
}

const meches = (c, col, d, l = 2.4) => { c.strokeStyle = rgba(fonce(col, 0.6), 0.8); c.lineWidth = l; c.stroke(P(d)); };
const brillant = (c, col, d) => { c.fillStyle = rgba(clair(col, 0.55), 0.32); c.fill(P(d)); };
const CHEVEUX = {
  ebouriffe: {
    face(T, f) {
      const k = f.cheveux;
      T.forme(P('M-83,-452 Q-94,-520 -70,-548 L-78,-566 L-50,-560 L-44,-582 L-18,-566 L2,-590 L18,-566 L46,-578 L48,-556 L76,-560 L70,-542 Q92,-516 84,-452 L76,-462 Q78,-492 66,-502 L52,-486 L44,-508 L22,-488 L10,-510 L-14,-490 L-26,-510 L-46,-484 L-58,-502 Q-78,-490 -76,-460Z'), k, (c) => { volume(c, -90, -590, 90, -440, 1); brillant(c, k, 'M-60,-552 Q-10,-572 34,-556 Q0,-548 -52,-532Z'); meches(c, k, 'M-44,-575 Q-52,-540 -46,-500 M-16,-560 Q-24,-530 -18,-505 M4,-582 Q-2,-545 8,-520 M20,-560 Q24,-530 34,-505 M48,-560 Q56,-535 56,-505 M-70,-545 Q-80,-510 -74,-480 M70,-540 Q80,-510 76,-480'); });
    },
    dos(T, f) { const k = f.cheveux; T.forme(P('M-84,-430 Q-96,-520 -70,-548 L-78,-566 L-50,-560 L-44,-582 L-18,-566 L2,-590 L18,-566 L46,-578 L48,-556 L76,-560 L70,-542 Q94,-516 84,-430 L74,-392 L60,-404 L46,-382 L30,-398 L14,-378 L-2,-396 L-18,-378 L-34,-398 L-48,-382 L-62,-404 L-76,-392Z'), k, (c) => { volume(c, -90, -590, 90, -380, 1); let d = ''; for (let i = -6; i <= 6; i++) d += `M${i * 11},${-556 + Math.abs(i) * 3} Q${i * 13},-470 ${i * 11.5},${-408 + (i % 2) * 8} `; meches(c, k, d); }); },
  },
  court: {
    face(T, f) { const k = f.cheveux; T.forme(P('M-81,-468 Q-88,-528 -62,-547 Q0,-566 62,-547 Q88,-528 81,-468 L74,-476 Q76,-500 62,-512 Q0,-524 -62,-512 Q-76,-500 -74,-476Z'), k, (c) => { volume(c, -90, -570, 90, -460, 1); brillant(c, k, 'M-52,-541 Q0,-556 40,-543 Q0,-540 -48,-530Z'); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 9},-552 l${i * 0.5},34 `; meches(c, k, d, 1.8); }); },
    dos(T, f) { const k = f.cheveux; T.forme(P('M-81,-440 Q-92,-528 -62,-547 Q0,-566 62,-547 Q92,-528 81,-440 Q76,-404 60,-398 Q0,-388 -60,-398 Q-76,-404 -81,-440Z'), k, (c) => { volume(c, -90, -570, 90, -390, 1); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 10},-545 Q${i * 11},-470 ${i * 10},-402 `; meches(c, k, d, 1.9); }); },
  },
  chignon: {
    derriere(T, f) { const k = f.cheveux; T.forme(P('M-30,-548 Q-42,-590 0,-596 Q42,-590 30,-548Z'), k, (c) => { volume(c, -36, -598, 36, -545, 1); meches(c, k, 'M-22,-556 Q-20,-584 4,-588 M-6,-552 Q0,-574 22,-578 M14,-552 Q20,-566 28,-566'); }); },
    face(T, f) { const k = f.cheveux; T.forme(P('M-82,-440 Q-94,-520 -64,-545 Q0,-566 64,-545 Q94,-520 82,-440 L75,-452 Q76,-486 58,-504 Q22,-520 -6,-522 Q-42,-512 -60,-496 Q-76,-480 -75,-450Z'), k, (c) => { volume(c, -90, -570, 90, -440, 1); brillant(c, k, 'M-52,-534 Q-10,-556 34,-546 Q0,-538 -46,-518Z'); meches(c, k, 'M-6,-556 Q-46,-540 -68,-500 M-2,-558 Q-30,-545 -50,-508 M6,-558 Q42,-545 62,-506 M10,-557 Q56,-540 74,-498 M-72,-500 Q-80,-476 -78,-452 M74,-498 Q82,-476 79,-452'); }); },
    dos(T, f) { const k = f.cheveux; T.forme(P('M-82,-440 Q-94,-520 -64,-545 Q0,-566 64,-545 Q94,-520 82,-440 Q78,-400 58,-396 Q0,-388 -58,-396 Q-78,-400 -82,-440Z'), k, (c) => { volume(c, -90, -570, 90, -390, 1); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 11},-402 Q${i * 9},-490 ${i * 2},-552 `; meches(c, k, d); }); },
  },
  casquette: {
    face(T, f) {
      const k = f.cheveux, q = f.casquette;
      T.forme(P('M-81,-436 Q-86,-490 -76,-504 L-60,-500 Q-74,-480 -74,-440Z M81,-436 Q86,-490 76,-504 L60,-500 Q74,-480 74,-440Z'), k, (c) => volume(c, -90, -505, 90, -436, 1));
      T.forme(P('M-84,-494 Q-88,-552 -52,-568 Q0,-584 52,-568 Q88,-552 84,-494 Q0,-514 -84,-494Z'), q, (c) => { volume(c, -90, -585, 90, -490, 1); c.strokeStyle = rgba(TR, 0.45); c.lineWidth = 2.2; c.stroke(P('M-34,-574 Q-46,-540 -44,-500 M34,-574 Q46,-540 44,-500')); c.fillStyle = clair(q, 0.8); const g = P('M-25,-552 h50 q4,0 4,4 v24 q0,4 -4,4 h-50 q-4,0 -4,-4 v-24 q0,-4 4,-4Z'); c.fill(g); c.lineWidth = 2.6; c.strokeStyle = TR; c.stroke(g); c.fillStyle = q; c.font = '800 21px Outfit'; c.textAlign = 'center'; c.fillText(f.ecusson || 'SOS', 0, -528); });
      T.forme(P('M-90,-490 Q-60,-512 0,-513 Q60,-512 90,-490 Q96,-476 80,-478 Q0,-500 -80,-478 Q-96,-476 -90,-490Z'), fonce(q, 0.3), (c) => volume(c, -95, -515, 95, -474, 1));
    },
    dos(T, f) { const k = f.cheveux, q = f.casquette; T.forme(P('M-81,-440 Q-88,-500 -70,-520 L70,-520 Q88,-500 81,-440 Q76,-402 60,-398 Q0,-390 -60,-398 Q-76,-402 -81,-440Z'), k, (c) => { volume(c, -90, -530, 90, -390, 1); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 10},-510 Q${i * 11},-460 ${i * 10},-404 `; meches(c, k, d, 1.9); }); T.forme(P('M-84,-476 Q-90,-552 -52,-568 Q0,-584 52,-568 Q90,-552 84,-476 Q0,-466 -84,-476Z'), q, (c) => { volume(c, -90, -585, 90, -466, 1); c.strokeStyle = rgba(TR, 0.45); c.lineWidth = 2.2; c.stroke(P('M0,-578 V-506')); c.fillStyle = k; const g = P('M-26,-470 Q-24,-504 0,-506 Q24,-504 26,-470Z'); c.fill(g); c.strokeStyle = TR; c.lineWidth = 3; c.stroke(g); }); },
  },
};

// ---------- vêtements ----------
const TORSE = 'M-44,-350 Q0,-358 44,-350 Q56,-346 57,-326 L53,-214 Q0,-206 -53,-214 L-57,-326 Q-56,-346 -44,-350Z';
const HAUTS = {
  sweat(T, f, dos) {
    const k = f.haut;
    T.forme(P(TORSE), k, (c) => { volume(c, -58, -356, 58, -206, 1);
      if (dos) { plis(c, 'M-40,-250 Q-10,-244 10,-248 M38,-262 Q16,-252 4,-256'); }
      else { plis(c, 'M-34,-268 L-27,-232 Q0,-226 27,-232 L34,-268 Q0,-278 -34,-268Z', 0.75, 3); plis(c, 'M-44,-300 Q-36,-294 -30,-296 M44,-306 Q36,-298 28,-300 M-40,-224 l12,4 M40,-224 l-12,4'); if (f.motif) { c.fillStyle = f.motif; c.fillRect(-60, -318, 120, 15); } }
      c.fillStyle = rgba(fonce(k, 0.4), 0.5); c.fillRect(-60, -222, 120, 20); let d = ''; for (let i = -9; i < 10; i++) d += `M${i * 6},-221 v14 `; plis(c, d, 0.35, 1.6); });
    if (dos) T.forme(P('M-42,-352 Q-50,-318 0,-302 Q50,-318 42,-352Z'), fonce(k, 0.12), (c) => volume(c, -50, -356, 50, -300, 1));
    else { T.forme(P('M-46,-360 Q-54,-338 -22,-326 Q0,-320 22,-326 Q54,-338 46,-360 Q20,-342 0,-342 Q-20,-342 -46,-360Z'), fonce(k, 0.1), (c) => volume(c, -50, -360, 50, -318, 1)); T.trait((c) => { c.strokeStyle = TR; c.lineWidth = 5; c.stroke(P('M-13,-326 Q-15,-306 -13,-294 M13,-326 Q16,-308 13,-298')); c.strokeStyle = clair(k, 0.75); c.lineWidth = 2.4; c.stroke(P('M-13,-326 Q-15,-306 -13,-294 M13,-326 Q16,-308 13,-298')); }); }
  },
  blouson(T, f, dos) {
    const k = f.haut, t = f.dessous || '#e8e0d0';
    T.forme(P(TORSE), dos ? k : t, (c) => { volume(c, -58, -356, 58, -206, 1);
      if (dos) { plis(c, 'M-50,-318 H50 M0,-318 V-226', 0.4); }
      else { if (f.chaine) { c.strokeStyle = TR; c.lineWidth = 7.4; c.stroke(P('M-21,-350 Q0,-288 21,-350')); c.strokeStyle = '#e2b13c'; c.lineWidth = 4.2; c.setLineDash([5, 2.6]); c.stroke(P('M-21,-350 Q0,-288 21,-350')); c.setLineDash([]); }
        for (const s of [-1, 1]) { const g = P(`M${s * 62},-356 L${s * 20},-354 Q${s * 13},-300 ${s * 17},-206 L${s * 62},-206Z`); c.fillStyle = k; c.fill(g); c.save(); c.clip(g); volume(c, -58, -356, 58, -206, 1.1); if (f.bande) { c.fillStyle = f.bande; c.fillRect(-62, -322, 124, 9); c.fillRect(-62, -308, 124, 4); } c.restore(); c.strokeStyle = TR; c.lineWidth = 3.8; c.stroke(P(`M${s * 20},-354 Q${s * 13},-300 ${s * 17},-206`)); }
        plis(c, 'M-46,-262 l16,-5 M46,-262 l-16,-5 M-44,-290 q8,5 14,3 M44,-292 q-8,5 -14,3', 0.55); }
      c.fillStyle = rgba(fonce(k, 0.4), 0.55); if (dos) c.fillRect(-60, -224, 120, 20); });
    T.forme(P(dos ? 'M-36,-362 Q0,-348 36,-362 L38,-342 Q0,-330 -38,-342Z' : 'M-38,-362 L-18,-352 L-24,-326 L-46,-340Z M38,-362 L18,-352 L24,-326 L46,-340Z'), fonce(k, 0.15), (c) => volume(c, -48, -362, 48, -324, 1));
  },
  cardigan(T, f, dos) {
    const k = f.haut, t = f.dessous || '#efe3cf';
    T.forme(P(TORSE), dos ? k : t, (c) => { volume(c, -58, -356, 58, -206, 1);
      if (!dos) { c.strokeStyle = rgba(TR, 0.5); c.lineWidth = 2; c.stroke(P('M0,-344 V-206')); c.fillStyle = fonce(t, 0.45); for (let y = -326; y < -210; y += 22) { c.beginPath(); c.arc(0, y, 2.8, 0, 7); c.fill(); }
        for (const s of [-1, 1]) { const g = P(`M${s * 62},-356 L${s * 30},-354 L${s * 12},-280 L${s * 14},-206 L${s * 62},-206Z`); c.fillStyle = k; c.fill(g); c.save(); c.clip(g); volume(c, -58, -356, 58, -206, 1.1); let d = ''; for (let i = 0; i < 8; i++) d += `M${s * (22 + i * 6)},-350 V-206 `; plis(c, d, 0.16, 2); c.restore(); c.strokeStyle = TR; c.lineWidth = 3.8; c.stroke(P(`M${s * 30},-354 L${s * 12},-280 L${s * 14},-206`)); } }
      if (f.cles && !dos) { c.strokeStyle = '#8a1f2d'; c.lineWidth = 3.4; c.stroke(P('M-18,-352 L0,-284 L18,-352')); c.fillStyle = '#d9b04a'; c.strokeStyle = TR; c.lineWidth = 2.2; for (const a of [-16, 6, 26]) { c.save(); c.translate(0, -282); c.rotate(a * RAD); const g = P('M-4,0 a5,5 0 1 1 8,0 L2,24 h-4Z'); c.fill(g); c.stroke(g); c.restore(); } } });
    if (!dos) T.forme(P('M-24,-360 L0,-344 L24,-360 L30,-342 L8,-330 L0,-342 L-8,-330 L-30,-342Z'), t, (c) => volume(c, -30, -360, 30, -328, 1));
  },
  combinaison(T, f, dos) {
    const k = f.haut, b = f.bande || '#e9c95a';
    T.forme(P(TORSE), k, (c) => { volume(c, -58, -356, 58, -206, 1); if (!dos) { c.strokeStyle = TR; c.lineWidth = 3; c.stroke(P('M0,-346 V-206')); plis(c, 'M-40,-318 h24 v22 h-24Z M18,-318 h22 v22 h-22Z', 0.7, 2.6); c.fillStyle = '#e8432e'; c.fillRect(21, -315, 16, 7); }
      c.fillStyle = b; c.fillRect(-62, -270, 124, 17); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-62, -265, 124, 6); c.strokeStyle = rgba(TR, 0.7); c.lineWidth = 2; c.strokeRect(-62, -270, 124, 17); if (dos) { c.fillStyle = clair(k, 0.85); c.font = '800 19px Outfit'; c.textAlign = 'center'; c.fillText('DÉPANNAGE', 0, -290, 92); } });
    T.forme(P(dos ? 'M-32,-360 Q0,-348 32,-360 L34,-342 Q0,-332 -34,-342Z' : 'M-34,-362 L0,-340 L-22,-324 L-42,-342Z M34,-362 L0,-340 L22,-324 L42,-342Z'), fonce(k, 0.12), (c) => volume(c, -44, -362, 44, -322, 1));
  },
};
function jambes(T, f, p, dos) {
  if (f.sansJambes) return;
  const pas = p.marche == null ? [0, 0] : [Math.max(0, Math.sin(p.marche * Math.PI * 2)), Math.max(0, -Math.sin(p.marche * Math.PI * 2))];
  const amp = p.course ? 0.3 : 0.17;
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const l = pas[i], ech = 1 - amp * l, a = p.ecart ? s * p.ecart : 0, ch = f.chaussures || { type: 'ville', c: '#33222a' }, yb = -16;
    T.push(); T.move(s * 24, -216); T.rot(-a); T.ech(1, ech);
    const shoe = () => {
      if (ch.type === 'pantoufle') { T.forme(P('M-29,194 Q-32,176 -16,170 Q0,165 16,170 Q32,176 29,194 L29,210 Q0,220 -29,210Z'), ch.c, (c) => { volume(c, -32, 165, 32, 218, 1); c.fillStyle = clair(ch.c, 0.75); c.fillRect(-34, 205, 68, 14); c.strokeStyle = TR; c.lineWidth = 2.4; c.stroke(P('M-30,204 H30')); let d = ''; for (let y = 172; y < 204; y += 8) for (let x = -28; x < 30; x += 9) d += `M${x},${y} l5,4 l4,-4 `; plis(c, d, 0.25, 1.6); }); }
      else if (ch.type === 'basket') T.forme(P('M-26,196 Q-27,176 -16,172 L16,172 Q27,176 26,196 L27,211 Q0,218 -27,211Z'), ch.c, (c) => { volume(c, -30, 170, 30, 216, 1); c.fillStyle = '#f2ebdd'; c.fillRect(-32, 203, 64, 14); c.strokeStyle = TR; c.lineWidth = 2.2; c.stroke(P('M-30,203 H30 M-9,178 h18 M-10,186 h20 M-10,194 h20')); });
      else T.forme(P('M-23,196 Q-25,178 -16,174 L16,174 Q25,178 23,196 L24,212 Q0,217 -24,212Z'), ch.c, (c) => { volume(c, -26, 170, 26, 216, 1); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-30, 208, 60, 8); });
    };
    if (!f.jupe) { shoe(); T.forme(P('M-25,-6 L25,-6 Q26,90 23,186 Q0,192 -23,186 Q-26,90 -25,-6Z'), f.bas, (c) => { if (f.carreaux) { c.fillStyle = rgba(f.carreaux, 0.5); for (let x = -26; x < 26; x += 17) c.fillRect(x, -10, 7, 210); for (let y = 4; y < 200; y += 22) c.fillRect(-30, y, 60, 7); } volume(c, -26, -10, 26, 192, 1); plis(c, s < 0 ? 'M-22,86 Q-10,92 -2,88 M-20,98 Q-8,102 4,96 M20,150 Q8,156 0,152' : 'M22,84 Q10,92 2,88 M20,97 Q8,102 -4,96 M-20,152 Q-8,157 0,153'); if (f.bandeBas) { c.fillStyle = f.bandeBas; c.fillRect(-30, 140, 60, 14); } }); if (ch.type === 'pantoufle' && !dos) T.forme(P('M-10,196 q-7,-3 -5,-9 q2,-7 9,-5 q2,-6 9,-4 q6,2 4,8 q7,1 5,8 q-2,6 -9,4 q-3,5 -8,2 q-3,2 -5,-4Z'), '#f4ead8', null, { ep: 3 }); }
    else { T.forme(P(f.jupe === 'courte' ? 'M-11,56 H11 V186 H-11Z' : 'M-10,120 H10 V186 H-10Z'), mele(f.peau, '#3a2030', 0.25), null); shoe(); }
    T.pop();
  }
  if (f.jupe) { const long = f.jupe === 'longue', yb = long ? -12 : f.jupe === 'courte' ? -122 : -72, lb = long ? 92 : f.jupe === 'courte' ? 62 : 68, k = f.bas || f.haut; T.forme(P(`M-50,-222 L50,-222 Q${lb - 6},${(yb - 222) / 2} ${lb},${yb} Q0,${yb + 14} ${-lb},${yb} Q${-lb + 6},${(yb - 222) / 2} -50,-222Z`), k, (c) => { volume(c, -lb, -222, lb, yb + 12, 1); let d = ''; for (let i = -4; i <= 4; i++) d += `M${i * 10},-214 L${(i * lb) / 4.6},${yb + 6} `; plis(c, d, 0.36, 2.4); if (f.dentelle) { c.strokeStyle = rgba(fonce(k, 0.4), 0.5); c.lineWidth = 2.2; let e = ''; for (const y of [yb - 6, yb - 20]) for (let x = -lb; x < lb; x += 14) e += `M${x},${y} q7,-10 14,0 `; c.stroke(P(e)); } }); }
}

// ---------- mains et objets tenus ----------
const MAINS = {
  repos: 'M-12,-4 Q-14,10 -13,20 Q-12,30 -6,33 Q2,36 8,32 Q14,28 13,16 Q17,12 15,4 L11,-4Z',
  poing: 'M-14,-3 Q-18,10 -14,22 Q-6,30 6,28 Q17,24 16,10 Q16,0 11,-4Z',
  ouverte: 'M-10,-4 L-13,10 L-24,6 Q-29,8 -26,14 L-13,25 L-15,42 Q-11,47 -7,42 L-4,30 L-2,46 Q2,50 5,45 L5,30 L10,42 Q15,45 17,39 L13,25 L22,32 Q27,32 25,26 L15,10 L11,-4Z',
  index: 'M-12,-4 L-20,8 Q-24,16 -19,20 Q-15,21 -13,16 L-12,46 Q-7,53 -2,46 L-2,27 Q3,31 6,27 Q11,30 13,24 Q18,23 17,14 Q16,2 11,-4Z',
};
const DETAIL = { repos: 'M-4,18 L-4,32 M4,18 L4,32', poing: 'M-9,16 L-8,25 M-1,18 L0,28 M7,16 L8,25', ouverte: 'M-6,14 Q2,18 10,13', index: 'M-2,27 L-2,15 M6,27 L5,15 M12,24 L11,14 M-2,15 Q6,11 12,14' };
export const OBJETS = { // dessinés dans le repère de la main (doigts vers +y)
  papier: (T, o) => T.forme(P('M-40,-58 L36,-64 L42,40 L-34,46Z'), '#f6efdf', (c) => { volume(c, -40, -64, 42, 46, 0.5); c.strokeStyle = 'rgba(60,40,60,.55)'; c.lineWidth = 3; let d = ''; for (let i = 0; i < 6; i++) d += `M-28,${-28 + i * 12} L${i % 3 === 2 ? 6 : 30},${-32 + i * 12} `; c.stroke(P(d)); c.fillStyle = o.couleur || '#8a1f2d'; c.font = '800 17px Outfit'; c.textAlign = 'center'; c.rotate(-4 * RAD); if (o.gros) { c.fillStyle = '#f6efdf'; c.fillRect(-36, -58, 74, 96); c.fillStyle = o.couleur || '#8a1f2d'; c.font = '800 19px Outfit'; c.fillText('FACTURE', 3, -34, 62); c.font = '800 38px Outfit'; c.fillText(o.gros, 3, 14, 66); c.fillRect(-26, 22, 58, 5); } else c.fillText(o.titre || 'BAIL', 3, -42, 66); }),
  carte: (T, o) => T.forme(P('M-34,-26 h62 q5,0 5,5 v40 q0,5 -5,5 h-62 q-5,0 -5,-5 v-40 q0,-5 5,-5Z'), '#bcd7e2', (c) => { volume(c, -40, -26, 34, 24, 0.5); c.fillStyle = '#8b6a5a'; c.fillRect(-32, -14, 20, 26); c.fillStyle = '#f0c9a4'; c.beginPath(); c.arc(-22, -4, 7, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,50,80,.7)'; c.lineWidth = 3; c.stroke(P('M-4,-12 h28 M-4,-2 h22 M-4,8 h26')); c.fillStyle = '#28517e'; c.fillRect(-40, -27, 76, 7); }),
  telephone: (T, o) => { T.push(); T.rot(o.rot || 0); T.forme(P('M-17,-34 h34 q6,0 6,6 v60 q0,6 -6,6 h-34 q-6,0 -6,-6 v-60 q0,-6 6,-6Z'), '#2a2734', (c) => { if (o.dosTel) { c.fillStyle = '#4a4658'; c.fillRect(-14, -26, 14, 20); c.fillStyle = '#151019'; c.beginPath(); c.arc(-7, -20, 4, 0, 7); c.arc(-7, -11, 4, 0, 7); c.fill(); } else { c.fillStyle = '#bfe6f5'; c.fillRect(-18, -28, 36, 54); c.fillStyle = '#5da7c9'; c.fillRect(-14, -22, 28, 9); c.fillRect(-14, -9, 20, 5); c.fillRect(-14, 0, 24, 5); } }); T.pop(); },
  cafe: (T) => T.forme(P('M-19,-32 h38 l-4,58 q-15,6 -30,0Z'), '#f2e9d8', (c) => { volume(c, -20, -32, 20, 30, 1); c.fillStyle = '#7c4a2c'; c.fillRect(-20, -14, 40, 22); c.fillStyle = '#4a2c1c'; c.fillRect(-22, -34, 44, 8); }),
  carton: (T) => T.forme(P('M-78,-58 h132 v88 h-132Z'), '#c8935a', (c) => { volume(c, -78, -58, 54, 30, 1); c.fillStyle = 'rgba(240,220,170,.75)'; c.fillRect(-20, -58, 18, 88); c.strokeStyle = rgba(TR, 0.5); c.lineWidth = 2.6; c.stroke(P('M-78,-38 h132')); }),
  cles: (T) => { T.forme(P('M-3,20 h6 v36 h9 v7 h-9 v5 h-6Z'), '#d9b04a', null, { ep: 3 }); T.forme(P('M0,4 a11,11 0 1 1 -0.1,0Z M0,11 a4,4 0 1 0 0.1,0Z'), '#d9b04a', null, { ep: 3 }); },
};
// bras : [épaule, coude] en degrés. 0 = le long du corps, 90 = à l'horizontale vers l'extérieur, 180 = en l'air. Coude : + plie vers l'intérieur.
function bras(T, f, s, b, partie, dos) {
  const [ep, co] = b.a, L1 = 50, L2 = 46, x0 = s * 49, y0 = -329, a1 = ep * RAD, a2 = (ep - co) * RAD;
  const ex = x0 + s * Math.sin(a1) * L1, ey = y0 + Math.cos(a1) * L1, wx = ex + s * Math.sin(a2) * L2, wy = ey + Math.cos(a2) * L2;
  const nu = f.brasNus || f.manchesCourtes, L0 = f.femme ? 29 : 33, k = nu ? f.peau : f.manches || f.haut, ang = Math.atan2(wx - ex, wy - ey);
  T.push(); T.move(wx, wy); T.rot(-ang / RAD + (b.poignet || 0) * s); T.ech(s * 1.16, 1.16);
  if (b.tient && OBJETS[b.tient]) { T.push(); T.move(b.ox || 0, (b.oy ?? 14)); T.rot((b.orot || 0) + (ang / RAD) * s * (b.droit === false ? 0 : 1)); T.ech(s * (b.oech || 1), b.oech || 1); OBJETS[b.tient](T, b); T.pop(); }
  const m = b.main || (b.tient ? 'poing' : 'repos');
  T.forme(P(MAINS[m]), f.peau, (c) => { volume(c, -20, -4, 20, 48, 0.9); }, { ep: 3.8 });
  T.trait((c) => { c.strokeStyle = rgba(TR, 0.75); c.lineWidth = 2.2; c.stroke(P(DETAIL[m])); });
  T.pop();
  T.membre([[x0, y0], [ex, ey], [wx, wy]], L0, k, (c) => { if (f.bandeManche) { c.strokeStyle = f.bandeManche; c.lineWidth = 6; c.lineCap = 'butt'; c.stroke(P(`M${ex + (wx - ex) * 0.35 - Math.cos(ang) * 16.5},${ey + (wy - ey) * 0.35 + Math.sin(ang) * 16.5} L${ex + (wx - ex) * 0.35 + Math.cos(ang) * 16.5},${ey + (wy - ey) * 0.35 - Math.sin(ang) * 16.5}`)); }
    c.strokeStyle = 'rgba(31,17,29,.5)'; c.lineWidth = 2.2; const n = [Math.cos(ang) * 1, -Math.sin(ang) * 1]; c.stroke(P(`M${ex - n[0] * 13},${ey - n[1] * 13} q${n[0] * 7 + 2},${n[1] * 7 + 5} ${n[0] * 13},${n[1] * 13} M${ex - n[0] * 11 + (wx - ex) * 0.2},${ey - n[1] * 11 + (wy - ey) * 0.2} l${n[0] * 9},${n[1] * 9}`)); }, { bout: 'round' });
  if (f.manchesAmples) { const mx = ex + (wx - ex) * 0.8, my = ey + (wy - ey) * 0.8; T.forme(P(`M${ex - 16},${ey - 12} Q${(ex + mx) / 2},${(ey + my) / 2 - 20} ${mx},${my - 8} L${mx + s * 8},${my + 56} Q${(ex + mx) / 2 + s * 6},${Math.max(ey, my) + 74} ${ex - s * 18},${ey + 40}Z`), f.manches || f.haut, (c) => { volume(c, ex - 70, ey - 30, ex + 70, ey + 100, 1); }); }
  if (f.manchesCourtes) T.membre([[x0, y0], [x0 + (ex - x0) * 0.62, y0 + (ey - y0) * 0.62]], L0 + 5, f.haut, null);
  if (!nu) { T.push(); T.move(wx, wy); T.rot(-ang / RAD); T.forme(P('M-17.5,-9 Q0,-12 17.5,-9 L16.5,4 Q0,7 -16.5,4Z'), f.poignets || fonce(k, 0.22), null, { ep: 3.6 }); T.pop(); }
}

garnir({ P, volume, plis, meches, brillant, halo, rgba, fonce, clair, TR, CHEVEUX, HAUTS, OBJETS, TORSE });

// ---------- personnage complet ----------
export function dessiner(ctx, f, pose, ech, liseré = '#f0c08a') {
  const p = pose, e = { ...(HUMEURS[p.humeur] || HUMEURS.neutre), ...(p.visage || {}) }, dos = !!p.dos, T = new Pile(ctx, liseré);
  const m = p.marche == null ? 0 : p.marche * Math.PI * 2, bob = p.marche == null ? 0 : Math.abs(Math.sin(m)) * (p.course ? 11 : 5);
  jambes(T, f, p, dos);
  T.move(0, -bob + (p.dy || 0)); T.move(0, -214); T.rot((p.penche || 0) + (p.marche == null ? 0 : Math.sin(m) * (p.course ? 3.4 : 1.8))); T.move(0, 214);
  T.push(); T.move(0, -214); T.ech(f.carrure || 1, 1 + (p.souffle || 0) * 0.008); T.move(0, 214);
  const G = { a: [9, 4], ...(p.g || {}) }, D = { a: [9, 4], ...(p.d || {}) };
  if (p.marche != null) { const b = Math.sin(m) * (p.course ? 26 : 13); if (!p.g) G.a = [10 + Math.max(0, b), 6 + Math.max(0, b) * 1.6]; if (!p.d) D.a = [10 + Math.max(0, -b), 6 + Math.max(0, -b) * 1.6]; }
  const cotes = [[-1, dos ? D : G], [1, dos ? G : D]]; // g et d = gauche et droite de l'IMAGE quand il est de face
  for (const [s, b] of cotes) if (b.derriere) bras(T, f, s, b, 0, dos);
  if (!dos) { const h = CHEVEUX[f.coiffure || 'court']; if (h.fond || f.voile) { T.push(); T.move(0, -352 + (p.hoche || 0)); T.rot(p.tete || 0); T.ech(f.tete || 1); T.move(0, 352); if (f.voile) T.forme(P('M-70,-540 Q-128,-440 -112,-236 Q0,-214 112,-236 Q128,-440 70,-540Z'), rgba('#fbf6ee', 0.62), (c) => { plis(c, 'M-84,-500 Q-108,-380 -92,-236 M84,-500 Q108,-380 92,-236', 0.18); }, { ep: 3 }); h.fond?.(T, f); T.pop(); } }
  if (['robe', 'peignoir'].includes(f.hautType)) T.forme(P('M-42,-352 Q0,-360 42,-352 Q52,-346 50,-318 L-50,-318 Q-52,-346 -42,-352Z'), f.peau, (c) => volume(c, -54, -360, 54, -316, 1));
  T.forme(P('M-19,-366 H19 L22,-340 Q0,-328 -22,-340Z'), fonce(f.peau, 0.18), null, { ep: 3.6 });
  if (f.hautType === 'sweat' && !dos) T.forme(P('M-50,-348 Q-58,-388 0,-392 Q58,-388 50,-348Z'), fonce(f.haut, 0.35), null); // capuche derrière la nuque
  HAUTS[f.hautType || 'sweat'](T, f, dos);
  T.pop();
  const tete = () => { T.push(); T.move(0, -352 + (p.hoche || 0)); T.rot(p.tete || 0); T.ech(f.tete || 1); T.move(0, 352);
    const h = CHEVEUX[f.coiffure || 'court'];
    if (h.derriere && !dos) h.derriere(T, f);
    if (dos) { for (const s of [-1, 1]) T.forme(P(`M${s * 78},-462 C${s * 99},-474 ${s * 103},-440 ${s * 92},-424 C${s * 85},-414 ${s * 77},-420 ${s * 76},-430Z`), f.peau, (c) => volume(c, -110, -480, 110, -410, 0.8)); T.forme(P(CRANE(f.machoire || 1)), f.peau, (c) => volume(c, -80, -545, 80, -345, 1.4)); h.dos(T, f); if (h.derriere) h.derriere(T, f); }
    else { visage(T, f, p, e); h.face(T, f); if (f.voile) T.forme(P('M-52,-546 L-36,-566 L-22,-552 L-10,-576 L0,-556 L10,-576 L22,-552 L36,-566 L52,-546 Q0,-562 -52,-546Z'), '#f1e3bd', null, { ep: 3 }); }
    if (dos && f.voile) T.forme(P('M-66,-556 Q0,-586 66,-556 Q124,-420 108,-150 Q0,-126 -108,-150 Q-124,-420 -66,-556Z'), rgba('#fbf6ee', 0.72), (c) => plis(c, 'M-40,-540 Q-76,-340 -64,-150 M40,-540 Q76,-340 64,-150 M0,-560 V-140', 0.2), { ep: 3 });
    T.pop(); };
  if (p.teteDevant) { for (const [s, b] of cotes) if (!b.derriere) { T.push(); bras(T, f, s, b, 1, dos); T.pop(); } tete(); }
  else { tete(); T.push(); T.move(0, -214); T.ech(f.carrure || 1, 1); T.move(0, 214); for (const [s, b] of cotes) if (!b.derriere) bras(T, f, s, b, 1, dos); T.pop(); }
  // p.manche 0..1 : la longue manche levée devant le visage (1 = il est caché, 0 = baissée)
  if (p.manche > 0 && !dos) { const k = Math.min(1, p.manche), col = f.manches || f.haut; T.push(); T.move(0, -352 + (p.hoche || 0)); T.rot(p.tete || 0); T.move(0, 352); T.move((1 - k) * 46, (1 - k) * 132);
    T.forme(P('M-74,-452 Q-40,-470 -4,-458 Q40,-446 78,-462 Q112,-430 118,-352 Q122,-300 98,-262 Q62,-292 24,-300 Q-34,-308 -58,-348 Q-86,-396 -74,-452Z'), col, (c) => { volume(c, -90, -470, 122, -260, 1); plis(c, 'M-52,-430 Q-20,-384 44,-366 M-30,-452 Q10,-412 70,-396 M-56,-390 Q-14,-330 60,-326 M96,-420 Q90,-350 96,-290', 0.45, 3); if (f.col) { c.strokeStyle = f.col; c.lineWidth = 8; c.stroke(P('M-72,-448 Q-40,-466 -4,-454 Q40,-442 76,-458')); } });
    T.pop(); }
  T.rendre(new DOMMatrix([ech, 0, 0, ech, -BOITE.x * ech, -BOITE.y * ech]));
}
