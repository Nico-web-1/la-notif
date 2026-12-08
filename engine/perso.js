// Personnages 2D des Épaves : dessinés au canvas, animés (respiration, titubement, bouche calée sur la voix, bras, expressions).
// Tout est une fonction du temps : rien d'aléatoire. Les scènes dessinent dans `overlay(g, t, dur)` ; leur fond 3D peut rester uni (`fond3d`).
import { THREE, W, H, clamp, easeOut, back } from '/engine/kit.js';

export const INK = '#1a1220';
const LW = 9; // épaisseur du contour

// ---------------------------------------------------------------- la distribution (personnages récurrents)
// peau, joue (rougeur), cheveux {style, couleur}, torse (haut), bas (pantalon/caleçon), jambes (couleur visible), taille, ventre, nez, accessoires
export const CAST = {
  gerard: { nom: 'Gérard', peau: '#f1b38c', joue: '#e5736a', cheveux: { style: 'chauve', couleur: '#6a5546' }, torse: '#ece7d6', taches: true, bas: '#3d4a7c', jambes: '#3d4a7c', taille: 1, ventre: 1.3, nez: 1.45, barbe: true, sourcils: '#6a5546' },
  josiane: { nom: 'Josiane', peau: '#f4c6a6', joue: '#ec8a7f', cheveux: { style: 'crepe', couleur: '#d9552e' }, torse: '#d4519a', bas: '#2a2433', jambes: '#2a2433', taille: 0.96, ventre: 1.05, nez: 1, rouge: '#c2123a', sourcils: '#8a3a1e', boucles: true },
  patrick: { nom: 'Patrick', peau: '#f0b48e', joue: '#e58a78', cheveux: { style: 'court', couleur: '#3a2a1f' }, torse: '#f4f4f0', bas: '#e2453c', jambes: '#f0b48e', taille: 1.03, ventre: 1.1, nez: 1.1, moustache: '#3a2a1f', sourcils: '#3a2a1f', caleçon: true },
  kevin: { nom: 'Kévin', peau: '#e8b08a', joue: '#e0867a', cheveux: { style: 'capuche', couleur: '#2f3a52' }, torse: '#3f6fd8', bas: '#222a3a', jambes: '#222a3a', taille: 1.02, ventre: 0.85, nez: 0.9, sourcils: '#2b1f1a' },
  odette: { nom: 'Mémé Odette', peau: '#f2cdb0', joue: '#ee9a90', cheveux: { style: 'chignon', couleur: '#c9ccd4' }, torse: '#7b5aa6', bas: '#4a3a66', jambes: '#4a3a66', taille: 0.86, ventre: 1.1, nez: 1.05, lunettes: true, sourcils: '#9a9ca8', rouge: '#d06a7a' },
};

// ---------------------------------------------------------------- humeurs
// lid : paupière (0 ouvert, 1 fermé) ; brow : hauteur des sourcils ; ang : inclinaison (+ = colère) ; eye : taille des yeux ;
// pup : taille des pupilles ; smile : -1 triste, 1 grand sourire ; o : bouche ronde ; teeth : dents ; blush : rougeur des joues
export const MOODS = {
  neutre: { lid: 0.05, brow: 0, ang: 0, eye: 1, pup: 1, smile: 0.15, o: 0, blush: 0 },
  bourre: { lid: 0.52, brow: 4, ang: -0.25, eye: 1, pup: 1.1, smile: 0.7, o: 0, blush: 1, wob: 1, teeth: true },
  choc: { lid: 0, brow: -26, ang: -0.3, eye: 1.28, pup: 0.45, smile: -0.1, o: 1, blush: 0 },
  content: { lid: 0.35, brow: -8, ang: -0.15, eye: 1, pup: 1, smile: 1, o: 0, blush: 0.4, joy: true },
  furax: { lid: 0.2, brow: 8, ang: 1, eye: 0.95, pup: 0.85, smile: -0.7, o: 0, blush: 0.6, teeth: true },
  degout: { lid: 0.4, brow: 0, ang: 0.45, eye: 0.9, pup: 0.9, smile: -0.8, o: 0, blush: 0 },
  blase: { lid: 0.55, brow: 6, ang: 0.1, eye: 1, pup: 1, smile: -0.05, o: 0, blush: 0 },
  panique: { lid: 0, brow: -30, ang: -0.6, eye: 1.2, pup: 0.55, smile: -0.5, o: 0.7, blush: 0.2 },
};

// ---------------------------------------------------------------- briques de dessin
function limb(g, x0, y0, x1, y1, w, col) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = w + LW * 1.8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
}
function fillStroke(g, fill) { g.fillStyle = fill; g.fill(); g.lineWidth = LW; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
const ell = (g, x, y, rx, ry, fill, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); fillStroke(g, fill); };

// objets tenus (origine = la main, orientés vers le haut)
const PROPS = {
  bouteille(g) { g.save(); g.translate(0, -70); g.beginPath(); g.roundRect(-24, -20, 48, 110, 12); fillStroke(g, '#3c9a4f'); g.beginPath(); g.roundRect(-11, -78, 22, 64, 8); fillStroke(g, '#3c9a4f'); g.fillStyle = '#f2e9c9'; g.fillRect(-24, 22, 48, 36); g.fillStyle = INK; g.font = '900 20px M'; g.textAlign = 'center'; g.fillText('51', 0, 48); g.restore(); },
  poele(g) { g.save(); g.translate(0, -20); limb(g, 0, 10, 0, -90, 18, '#4a3b32'); ell(g, 0, -150, 78, 78, '#2c2c34'); ell(g, 0, -150, 52, 52, '#43434e'); g.restore(); },
  cle(g) { g.save(); g.translate(0, -50); ell(g, 0, -34, 22, 22, '#e8c34a'); limb(g, 0, -12, 0, 60, 12, '#e8c34a'); g.fillStyle = '#e8c34a'; g.fillRect(0, 36, 22, 10); g.restore(); },
  verre(g) { g.save(); g.translate(0, -40); g.beginPath(); g.moveTo(-34, -86); g.lineTo(34, -86); g.lineTo(26, 30); g.lineTo(-26, 30); g.closePath(); fillStroke(g, 'rgba(255,214,90,.85)'); g.restore(); },
  telephone(g) { g.save(); g.translate(0, -40); g.beginPath(); g.roundRect(-30, -62, 60, 110, 10); fillStroke(g, '#232736'); g.fillStyle = '#7fd0ff'; g.fillRect(-23, -52, 46, 86); g.restore(); },
  sac(g) { g.save(); g.translate(0, 20); g.beginPath(); g.roundRect(-52, -10, 104, 110, 14); fillStroke(g, '#c86a3a'); g.beginPath(); g.arc(0, -10, 30, Math.PI, 0); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(); g.restore(); },
};

// ---------------------------------------------------------------- cheveux
function hairBack(g, c, h) {
  const col = h.couleur;
  if (h.style === 'crepe') { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.92 + i * 0.145); ell(g, Math.cos(a) * 128, -26 + Math.sin(a) * 118 + 20, 52, 52, col); } }
  if (h.style === 'chignon') { ell(g, 0, -128, 52, 52, col); }
  if (h.style === 'capuche') { g.beginPath(); g.ellipse(0, -2, 152, 148, 0, 0, Math.PI * 2); fillStroke(g, col); }
}
function hairFront(g, c, h, t) {
  const col = h.couleur;
  if (h.style === 'chauve') { g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 26, -112); g.quadraticCurveTo(i * 30 + 14, -146 + Math.abs(i) * 8, i * 40 + 26, -124); g.stroke(); } }
  if (h.style === 'court') { g.beginPath(); g.moveTo(-122, -22); g.bezierCurveTo(-134, -140, 134, -140, 122, -22); g.bezierCurveTo(100, -78, 50, -90, 0, -72); g.bezierCurveTo(-50, -90, -100, -78, -122, -22); fillStroke(g, col); }
  if (h.style === 'crepe') { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.06 + i * 0.145); ell(g, Math.cos(a) * 82, -50 + Math.sin(a) * 74, 46, 40, col); } if (c.boucles) { for (const s of [-1, 1]) ell(g, s * 104, -92, 20, 36, '#9fd7e8', s * 0.5); } }
  if (h.style === 'chignon') { g.beginPath(); g.moveTo(-122, -14); g.bezierCurveTo(-130, -128, 130, -128, 122, -14); g.bezierCurveTo(90, -70, 40, -76, 0, -62); g.bezierCurveTo(-40, -76, -90, -70, -122, -14); fillStroke(g, col); }
  if (h.style === 'capuche') { g.beginPath(); g.moveTo(-124, -30); g.bezierCurveTo(-110, -126, 110, -126, 124, -30); g.bezierCurveTo(90, -64, 40, -70, 0, -62); g.bezierCurveTo(-40, -70, -90, -64, -124, -30); fillStroke(g, col); }
}

// ---------------------------------------------------------------- visage
function visage(g, c, m, o, t) {
  const { talk = 0, look = 0, mood = 'neutre' } = o;
  const M = MOODS[mood] ?? MOODS.neutre;
  const wob = M.wob ? 1 : 0;
  // joues et nez
  if (M.blush) { g.globalAlpha = 0.5 + 0.5 * clamp(M.blush); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 78, 36, 28, 18, 0, 0, Math.PI * 2); g.fillStyle = c.joue; g.fill(); } g.globalAlpha = 1; }
  const nz = 24 * c.nez;
  ell(g, 0, 28, nz, nz * 0.92, wob ? '#e9695e' : c.peau);
  // barbe de trois jours
  if (c.barbe) { g.fillStyle = 'rgba(70,52,40,.45)'; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.12 + i * 0.03), r = 96 + (i % 3) * 6; g.beginPath(); g.arc(Math.cos(a) * r * 0.92, 10 + Math.sin(a) * r * 0.9, 3.2, 0, Math.PI * 2); g.fill(); } }
  // yeux
  const blink = (t % 3.3) < 0.12 ? 1 : 0;
  for (const s of [-1, 1]) {
    const ex = s * 47, ey = -16, rx = 31 * M.eye, ry = 36 * M.eye;
    ell(g, ex, ey, rx, ry, '#fff');
    const jit = wob ? Math.sin(t * 3.1 + s) * 8 : Math.sin(t * 1.3 + s * 2) * 2.5;
    const px = ex + clamp(look, -1, 1) * 11 + jit, py = ey + (wob ? Math.cos(t * 2.3 + s) * 7 : 0) + 2;
    g.beginPath(); g.arc(px, py, 12.5 * M.pup * (M.eye > 1.1 ? 1 : 1.05), 0, Math.PI * 2); g.fillStyle = INK; g.fill();
    g.beginPath(); g.arc(px - 4, py - 5, 3.4, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    const lid = Math.max(M.lid, blink);
    if (lid > 0.02) { g.save(); g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = c.peau; g.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, ry * 2 * lid + 4); g.restore();
      g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - rx, ey - ry + ry * 2 * lid); g.lineTo(ex + rx, ey - ry + ry * 2 * lid - M.ang * 7 * -s * 0); g.stroke(); }
    if (M.joy) { g.save(); g.beginPath(); g.ellipse(ex, ey, rx + 3, ry + 3, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = c.peau; g.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, ry * 1.25); g.restore(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey + 6, rx * 0.8, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    // lunettes
    if (c.lunettes) { g.lineWidth = 7; g.strokeStyle = '#2a2130'; g.beginPath(); g.ellipse(ex, ey, rx + 12, ry + 10, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = 'rgba(190,230,255,.22)'; g.fill(); }
    // sourcils
    const by = ey - ry - 18 + M.brow, ang = M.ang;
    g.strokeStyle = c.sourcils; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - s * 32, by + ang * 20); g.lineTo(ex + s * 32, by - ang * 20 - 2); g.stroke();
  }
  if (c.lunettes) { g.strokeStyle = '#2a2130'; g.lineWidth = 7; g.beginPath(); g.moveTo(-47 + 43, -16); g.lineTo(47 - 43, -16); g.stroke(); }
  // moustache
  if (c.moustache) { g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-26, 34, -70, 42, -78, 62); g.bezierCurveTo(-54, 66, -22, 62, 0, 58); g.bezierCurveTo(22, 62, 54, 66, 78, 62); g.bezierCurveTo(70, 42, 26, 34, 0, 46); fillStroke(g, c.moustache); }
  // bouche
  const my = c.moustache ? 86 : 70;
  const open = clamp(talk) * (0.35 + 0.65 * Math.abs(Math.sin(t * 13.5 + Math.sin(t * 4.2) * 2)));
  g.save(); g.translate(0, my);
  if (M.o > 0 && talk < 0.1) { ell(g, 0, 8, 22 * M.o + 6, 28 * M.o + 6, '#5a1e2a'); }
  else if (open > 0.06 || M.smile > 0.55) {
    const w = 44 + M.smile * 16, h = 8 + open * 38 + Math.max(0, M.smile) * 10;
    g.beginPath(); g.moveTo(-w, -4 - M.smile * 8); g.quadraticCurveTo(0, -6 - M.smile * 12 + (M.smile < 0 ? 10 : 0), w, -4 - M.smile * 8); g.quadraticCurveTo(w * 0.9, h * 1.4, 0, h * 1.25 + 6); g.quadraticCurveTo(-w * 0.9, h * 1.4, -w, -4 - M.smile * 8);
    fillStroke(g, '#5a1e2a');
    g.save(); g.clip(); if (M.teeth) { g.fillStyle = '#f7f1e2'; g.fillRect(-w, -8, w * 2, 15); } g.beginPath(); g.ellipse(0, h * 1.25 + 4, w * 0.55, h * 0.45 + 4, 0, 0, Math.PI * 2); g.fillStyle = '#e0657a'; g.fill(); g.restore();
  } else {
    g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(0, M.smile * 40, 40, 0); g.stroke();
  }
  if (c.rouge) { g.strokeStyle = c.rouge; g.lineWidth = 5; g.beginPath(); g.moveTo(-34, -2); g.quadraticCurveTo(0, -12, 34, -2); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- le personnage
// o : x, foot (y des pieds), s (échelle), flip, mood, talk (0..1), t, wobble (titubement 0..1), marche (phase de marche, nombre qui augmente),
// brasG, brasD (angles en radians : 0 = le long du corps, 1.5 = à l'horizontale, 3 = en l'air), tient (nom d'un objet, main droite), alpha, tilt, squash, look, hop
export function perso(g, who, o = {}) {
  const c = typeof who === 'string' ? CAST[who] : who;
  const { x = W / 2, foot = 980, s = 1, flip = false, t = 0, wobble = 0, marche = null, tient = null, alpha = 1, tilt = 0, squash = 0, hop = 0 } = o;
  const k = s * c.taille;
  const mood = MOODS[o.mood] ?? MOODS.neutre;
  const idle = Math.sin(t * 3.2) * 3 + (o.talk ? Math.abs(Math.sin(t * 6.4)) * -3 : 0);
  const sway = wobble ? Math.sin(t * 2.1) * 0.15 * wobble + Math.sin(t * 5.3) * 0.04 * wobble : 0;
  const walk = marche === null ? 0 : Math.sin(marche * 6.3);
  const bounce = marche === null ? 0 : -Math.abs(walk) * 14;
  const brasG = o.brasG ?? (0.28 + (marche === null ? Math.sin(t * 2.4) * 0.05 : -walk * 0.5));
  const brasD = o.brasD ?? (0.28 + (marche === null ? Math.cos(t * 2.4) * 0.05 : walk * 0.5));
  g.save(); g.globalAlpha *= alpha; g.translate(x, foot); g.scale(flip ? -k : k, k * (1 - squash * 0.25));
  // ombre
  g.beginPath(); g.ellipse(0, 6, 120 + squash * 20, 20, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill();
  g.translate(0, -hop + bounce);
  g.rotate(tilt + sway);
  // jambes
  const leg = (sx, a) => { const hx = sx * 52, hy = -150, fx = hx + Math.sin(a) * 70, fy = -8 - (a > 0 ? Math.abs(a) * 30 : 0); limb(g, hx, hy, fx, fy, 50, c.jambes); ell(g, fx + sx * 6, fy + 4, 46, 24, '#2a2230'); };
  leg(-1, walk * 0.55 + (wobble ? Math.sin(t * 2.1 + 1) * 0.08 : 0)); leg(1, -walk * 0.55 + (wobble ? Math.sin(t * 2.1) * 0.08 : 0));
  // caleçon / bas
  if (c.caleçon) { g.beginPath(); g.roundRect(-96, -200, 192, 80, 22); fillStroke(g, c.bas); }
  // bras gauche (derrière) puis corps
  const arm = (side, a, hold) => {
    const sx = side * 104, sy = -352, L = 150, hx = sx + side * Math.sin(a) * L, hy = sy + Math.cos(a) * L;
    limb(g, sx, sy, hx, hy, 42, c.caleçon ? c.peau : c.torse);
    if (hold) { g.save(); g.translate(hx, hy); g.rotate(side * (a - Math.PI) * 0.0 + (a > 2 ? 0 : -side * a * 0.35)); PROPS[hold]?.(g); g.restore(); }
    ell(g, hx, hy, 29, 29, c.peau);
  };
  arm(-1, brasG, null);
  // corps
  const bw = 100 * c.ventre;
  g.beginPath(); g.roundRect(-bw - 6, -400, bw * 2 + 12, 270, 64); fillStroke(g, c.torse);
  if (c.taches) { g.fillStyle = 'rgba(160,90,40,.45)'; ell(g, -30, -240, 22, 14, 'rgba(160,90,40,.5)'); ell(g, 40, -290, 14, 18, 'rgba(160,90,40,.5)'); }
  if (c.caleçon) { g.fillStyle = 'rgba(240,180,140,0)'; }
  arm(1, brasD, tient);
  // cou + tête
  const headTilt = (o.headTilt ?? 0) + (wobble ? Math.sin(t * 2.1 - 0.7) * 0.12 * wobble : 0) + (mood.joy ? Math.sin(t * 4) * 0.03 : 0);
  g.save(); g.translate(0, -470 - idle); g.rotate(headTilt);
  hairBack(g, c, c.cheveux);
  g.beginPath(); g.ellipse(0, 0, 126, 116, 0, 0, Math.PI * 2); fillStroke(g, c.peau);
  for (const sd of [-1, 1]) { ell(g, sd * 124, 8, 22, 28, c.peau); }
  g.beginPath(); g.ellipse(0, 0, 123, 113, 0, 0, Math.PI * 2); g.fillStyle = c.peau; g.fill();
  visage(g, c, mood, o, t);
  hairFront(g, c, c.cheveux, t);
  g.restore();
  g.restore();
}

// ---------------------------------------------------------------- effets et aides de scène
// parole : 1 pendant qu'un sous-titre est dit, sinon 0 (la bouche bouge sur la voix)
// `only` : liste d'indices de sous-titres (qui parle quand : le personnage ne bouge la bouche que sur ces sous-titres)
export const parole = (subs, t, only = null) => (subs?.some((s, i) => (!only || only.includes(i)) && t >= s.t0 - 0.03 && t < s.t1 + 0.05) ? 1 : 0);

// onomatopée de bande dessinée : éclat jaune + mot
export function onoma(g, str, x, y, t, { color = '#ffd54a', ink = INK, rot = -0.1, size = 110, delay = 0 } = {}) {
  const k = back((t - delay) / 0.3); if (t < delay || k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot + Math.sin(t * 18) * 0.015); g.scale(k, k);
  const n = 14; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = (i % 2 ? 0.74 : 1) * (size * 1.5 + (i % 4 === 0 ? 14 : 0)); g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.82); }
  g.closePath(); fillStroke(g, color);
  g.font = `900 ${size}px M`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(str, 0, 6); g.fillStyle = ink; g.fillText(str, 0, 6);
  g.restore();
}

// petits signes au-dessus d'une tête : '?', '!', 'zzz', 'cœur'
export function signe(g, str, x, y, t, { size = 120, color = '#ffd54a', delay = 0 } = {}) {
  const k = back((t - delay) / 0.25); if (t < delay) return;
  g.save(); g.translate(x, y + Math.sin(t * 6) * 4); g.scale(k, k); g.font = `900 ${size}px M`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(str, 0, 0); g.fillStyle = color; g.fillText(str, 0, 0); g.restore();
}

// caméra 2D : zoom et tremblement autour d'un point (à utiliser entre g.save() et g.restore())
export function camera2d(g, { zoom = 1, cx = W / 2, cy = 700, shake = 0, t = 0 } = {}) {
  g.translate(cx + Math.sin(t * 61) * shake * 10, cy + Math.cos(t * 53) * shake * 10); g.scale(zoom, zoom); g.translate(-cx, -cy);
}

// décor uni pour le fond 3D (le dessin se fait ensuite en 2D)
export function fond3d(couleur = '#101022') {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(couleur);
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000); cam.position.z = 10;
  return { scene, camera: cam };
}

// ---------------------------------------------------------------- décors (plein cadre, dessinés au canvas)
function degrade(g, y0, y1, c0, c1) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, c0); l.addColorStop(1, c1); g.fillStyle = l; g.fillRect(0, y0, W, y1 - y0); }

export const DECOR = {
  // rue la nuit, lampadaire, fenêtres allumées
  ruelle(g, t, { sol = 1000 } = {}) {
    degrade(g, 0, sol, '#0e1235', '#3a2a63');
    g.fillStyle = '#f6efc8'; g.beginPath(); g.arc(790, 380, 74, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(190,180,140,.5)'; for (const [dx, dy, r] of [[-20, -10, 14], [24, 18, 10], [8, -30, 8]]) { g.beginPath(); g.arc(790 + dx, 380 + dy, r, 0, Math.PI * 2); g.fill(); }
    const bats = [[-20, 520, 300], [250, 380, 260], [520, 560, 280], [800, 440, 340]];
    bats.forEach(([bx, by, bw], i) => { g.fillStyle = i % 2 ? '#1b1a3c' : '#15152f'; g.fillRect(bx, by, bw, sol - by);
      for (let r = 0; r < 6; r++) for (let q = 0; q < Math.floor(bw / 70); q++) { const on = ((r * 7 + q * 3 + i * 5) % 4) < 2; g.fillStyle = on ? (((r + q + i) % 3 === 0 && Math.sin(t * 9 + r + q) > 0.9) ? '#8a7a40' : '#ffcf6b') : '#2a2950'; g.fillRect(bx + 26 + q * 70, by + 40 + r * 70, 34, 42); } });
    degrade(g, sol, H, '#26263f', '#12121f'); g.fillStyle = '#3a3a58'; g.fillRect(0, sol, W, 18);
    // lampadaire
    const fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7);
    const gl = g.createRadialGradient(150, 470, 10, 150, 470, 420); gl.addColorStop(0, `rgba(255,220,130,${0.65 * fl})`); gl.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = gl; g.fillRect(0, 100, 700, 900);
    g.fillStyle = '#23243f'; g.fillRect(138, 480, 24, sol - 480); g.fillRect(138, 470, 120, 18); g.fillStyle = '#ffe49a'; g.beginPath(); g.ellipse(236, 496, 38, 14, 0, 0, Math.PI * 2); g.fill();
  },
  // palier d'immeuble : papier peint, rampe, porte
  palier(g, t, { sol = 1000, numero = '3', porteX = 650 } = {}) {
    g.fillStyle = '#c8a46a'; g.fillRect(0, 0, W, sol); g.fillStyle = 'rgba(120,80,40,.18)'; for (let x = 0; x < W; x += 90) g.fillRect(x, 0, 44, sol);
    g.fillStyle = '#a87c48'; g.fillRect(0, sol - 160, W, 160); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, sol - 166, W, 8);
    degrade(g, sol, H, '#5a3d28', '#2a1c14'); for (let x = 0; x < W; x += 180) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, sol, 4, H - sol); }
    // rampe
    g.fillStyle = '#4a2f20'; g.fillRect(0, 580, 300, 22); for (let i = 0; i < 6; i++) g.fillRect(14 + i * 48, 600, 14, 400);
    // ampoule
    const fl = 0.9 + 0.1 * Math.sin(t * 17); const gl = g.createRadialGradient(540, 260, 6, 540, 260, 520); gl.addColorStop(0, `rgba(255,236,160,${0.55 * fl})`); gl.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, 900);
    g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(540, 270, 22, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(540, 0); g.lineTo(540, 248); g.stroke();
    if (porteX != null) DECOR.porte(g, porteX, sol, { numero });
  },
  // porte fermée (ouv : 0 fermée .. 1 grande ouverte), numéro sur plaque
  porte(g, x, foot, { numero = '3', ouv = 0, couleur = '#5b7ba8', w = 230, h = 560 } = {}) {
    g.save(); g.translate(x - w / 2, foot - h);
    g.beginPath(); g.rect(-14, -14, w + 28, h + 14); fillStroke(g, '#6a4a30');
    g.fillStyle = '#16121c'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(0, 0); g.scale(Math.max(0.04, 1 - ouv * 0.92), 1);
    g.beginPath(); g.rect(0, 0, w, h); fillStroke(g, couleur);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(24, 34, w - 48, 200); g.fillRect(24, 270, w - 48, 240);
    ell(g, w - 40, h * 0.55, 16, 16, '#e8c34a'); ell(g, w / 2, 110, 28, 20, '#f2e9c9'); g.fillStyle = INK; g.font = '900 30px M'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(numero, w / 2, 112);
    g.restore(); g.restore();
  },
  // salon : mur, fenêtre, canapé, lampe, cadre, tapis
  salon(g, t, { sol = 1000, mur = '#2f8a8c', canapeX = 560, canape = '#a15a3a' } = {}) {
    g.fillStyle = mur; g.fillRect(0, 0, W, sol); g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 90; y < sol; y += 180) g.fillRect(0, y, W, 70);
    degrade(g, sol, H, '#6e4a30', '#3a261a'); for (let y = sol + 90; y < H; y += 120) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y, W, 5); }
    g.fillStyle = '#3a2a1c'; g.fillRect(0, sol - 12, W, 18);
    // fenêtre nuit
    g.beginPath(); g.rect(110, 330, 270, 340); fillStroke(g, '#0e1235'); g.fillStyle = '#f6efc8'; g.beginPath(); g.arc(280, 450, 30, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = LW; g.beginPath(); g.moveTo(245, 330); g.lineTo(245, 670); g.moveTo(110, 500); g.lineTo(380, 500); g.stroke();
    g.fillStyle = '#c9435a'; g.fillRect(82, 316, 70, 370); g.fillRect(340, 316, 70, 370);
    // cadre (canard)
    g.beginPath(); g.rect(640, 360, 210, 150); fillStroke(g, '#e8d9a8'); g.fillStyle = '#8fc4e6'; g.fillRect(660, 380, 170, 110); ell(g, 745, 450, 34, 22, '#f2d24a'); ell(g, 782, 428, 14, 14, '#f2d24a'); g.fillStyle = '#e8863a'; g.fillRect(794, 428, 16, 7);
    // canapé
    g.beginPath(); g.roundRect(canapeX - 290, sol - 250, 580, 250, 42); fillStroke(g, canape); g.beginPath(); g.roundRect(canapeX - 330, sol - 170, 120, 170, 30); fillStroke(g, canape); g.beginPath(); g.roundRect(canapeX + 210, sol - 170, 120, 170, 30); fillStroke(g, canape);
    g.beginPath(); g.roundRect(canapeX - 220, sol - 135, 440, 120, 26); fillStroke(g, 'rgba(255,255,255,.12)');
    // lampe
    g.fillStyle = '#3a2a1c'; g.fillRect(912, sol - 360, 14, 360); g.beginPath(); g.moveTo(880, sol - 360); g.lineTo(958, sol - 360); g.lineTo(940, sol - 440); g.lineTo(898, sol - 440); g.closePath(); fillStroke(g, '#f4d78a');
    const gl = g.createRadialGradient(919, sol - 400, 10, 919, sol - 400, 380); gl.addColorStop(0, 'rgba(255,225,140,.4)'); gl.addColorStop(1, 'rgba(255,225,140,0)'); g.fillStyle = gl; g.fillRect(540, 100, 540, 900);
  },
  // fond de couleur avec rayons (punchline, transition)
  rayons(g, t, { a = '#ff4d6d', b = '#ffb347', n = 18, vitesse = 0.12 } = {}) {
    g.fillStyle = a; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, 700); g.rotate(t * vitesse); g.fillStyle = b;
    for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * 1800, Math.sin(a0) * 1800); g.lineTo(Math.cos(a1) * 1800, Math.sin(a1) * 1800); g.closePath(); g.fill(); }
    g.restore();
  },
};
