// Test Les Épaves : « Gérard rentre bourré » (histoire inventée). Personnages 2D de engine/perso.js, décors dessinés au canvas.
import { W, H, SAFE, clamp, easeOut, back } from '/engine/kit.js';
import { perso, parole, onoma, signe, camera2d, fond3d, DECOR, INK } from '/engine/perso.js';

const FOOT = 1010, SOL = 1030; // pieds des personnages et sol du décor (texte utile entre y=250 et 980 : les têtes restent au-dessus des sous-titres)
const lerp = (a, b, k) => a + (b - a) * clamp(k);
const ramp = (t, t0, d) => clamp((t - t0) / d);

// 1. la rue puis le palier : Gérard titube, puis monte à quatre pattes
function hook(at, subs) {
  const f = fond3d('#0e1235');
  return { ...f, update() {}, overlay(g, t) {
    const dehors = t < at[3] - 0.05;
    if (dehors) {
      DECOR.ruelle(g, t, { sol: SOL });
      const x = lerp(-140, 520, easeOut(ramp(t, 0, at[2] + 0.2)));
      perso(g, 'gerard', { x, foot: FOOT, s: 1.08, t, mood: 'bourre', wobble: 1, marche: t * 0.9, tient: 'bouteille', brasD: 2.5, talk: 0 });
      signe(g, 'HIC', 770, 520, t, { delay: at[1] + 0.1, size: 130 });
    } else {
      DECOR.palier(g, t, { porteX: null, sol: SOL });
      const k = ramp(t, at[3], 1.6), s = 1.0;
      const x = lerp(140, 500, k), tilt = 1.0 + Math.sin(t * 4) * 0.04;
      perso(g, 'gerard', { x, foot: FOOT, s, t, mood: 'bourre', tilt, brasD: tilt, brasG: -tilt, wobble: 0.3, headTilt: -0.9, marche: null });
      signe(g, '…', 760, 560, t, { delay: at[4], size: 130 });
    }
  } };
}

// 2. la porte : la clé ne rentre pas, il l'enfonce à l'épaule
function porte(at, subs) {
  const f = fond3d('#c8a46a');
  const th = at[2] + 0.55;
  return { ...f, update() {}, overlay(g, t) {
    const p = ramp(t, th, 0.9), choc = t > th ? Math.max(0, 1 - (t - th) / 0.7) : 0;
    g.save(); camera2d(g, { zoom: 1 + 0.06 * easeOut(ramp(t, th - 0.4, 0.4)) * (1 - ramp(t, th + 0.6, 0.6)), cx: 560, cy: 700, shake: choc * 1.8, t });
    DECOR.palier(g, t, { porteX: null, sol: SOL });
    // encadrement + porte
    const px = 650, w = 230, h = 560;
    g.fillStyle = '#16121c'; g.fillRect(px - w / 2 - 14, FOOT - h - 14, w + 28, h + 14);
    if (t > th) { const gl = g.createLinearGradient(0, FOOT - h, 0, FOOT); gl.addColorStop(0, '#6e4a2a'); gl.addColorStop(1, '#f0b860'); g.fillStyle = gl; g.fillRect(px - w / 2, FOOT - h, w, h); }
    if (t < th) DECOR.porte(g, px, FOOT, { numero: '3' });
    else { g.save(); g.globalAlpha = 1 - p * 0.9; g.translate(px + p * 380, FOOT - h / 2 - p * 180); g.rotate(p * 1.1); g.scale(1 + p * 0.5, 1 + p * 0.5); g.translate(-px, -(FOOT - h / 2)); DECOR.porte(g, px, FOOT - h / 2 + h / 2, { numero: '3' }); g.restore(); }
    // Gérard : tâtonne avec la clé, puis fonce
    const x = t < th ? 360 + Math.sin(t * 7) * 6 : lerp(360, 580, easeOut(ramp(t, th, 0.35)));
    const ram = t >= th - 0.35 && t < th + 0.5;
    perso(g, 'gerard', { x, foot: FOOT, s: 1.08, t, mood: ram ? 'furax' : 'bourre', wobble: ram ? 0 : 1, tient: t < th ? 'cle' : null, brasD: t < th ? 1.75 + Math.sin(t * 9) * 0.12 : 1.5, tilt: ram ? 0.35 : 0, brasG: ram ? 1.4 : undefined, headTilt: ram ? 0.2 : undefined });
    onoma(g, 'BAM !', 360, 470, t, { delay: th, size: 120, rot: -0.12 });
    g.restore();
  } };
}

// 3. le salon : Patrick, la poêle, Gérard qui s'étonne
function salon(at, subs) {
  const f = fond3d('#2f8a8c');
  return { ...f, update() {}, overlay(g, t) {
    g.save(); camera2d(g, { zoom: 1 + 0.07 * ramp(t, 0, 5), cx: 540, cy: 640, t });
    DECOR.salon(g, t, { sol: SOL });
    const entree = easeOut(ramp(t, 0, 0.5));
    perso(g, 'patrick', { x: 720, foot: FOOT, s: 1.04, flip: true, t, mood: t < at[3] ? 'furax' : 'choc', tient: 'poele', brasD: 2.35 + Math.sin(t * 5) * 0.05, brasG: 0.4, talk: 0 });
    perso(g, 'gerard', { x: lerp(-80, 280, entree), foot: FOOT, s: 1.06, t, mood: 'bourre', wobble: 0.8, talk: parole(subs, t, [4]), brasD: 0.35 });
    signe(g, '?', 280, 380, t, { delay: at[4], size: 130 });
    g.restore();
  } };
}

// 4. l'étage : « tu habites au quatrième »
function etage(at, subs) {
  const f = fond3d('#c8a46a');
  return { ...f, update() {}, overlay(g, t) {
    g.save(); camera2d(g, { zoom: 1 + 0.05 * ramp(t, 0, 4), cx: 540, cy: 640, t });
    DECOR.salon(g, t, { sol: SOL, mur: '#9a4a6a' });
    perso(g, 'patrick', { x: 710, foot: FOOT, s: 1.04, t, mood: 'neutre', brasG: 2.9 + Math.sin(t * 6) * 0.05, brasD: 0.35, talk: parole(subs, t, [1, 2, 3]), tient: null });
    perso(g, 'gerard', { x: 285, foot: FOOT, s: 1.04, t, mood: t < at[3] ? 'bourre' : 'choc', wobble: t < at[3] ? 0.8 : 0.2, look: -0.6, brasD: 0.35, headTilt: -0.2 });
    // plaque d'étage
    const k = back((t - at[2]) / 0.35);
    if (t > at[2]) { g.save(); g.translate(500, 300); g.rotate(-0.05); g.scale(k * 0.85, k * 0.85); g.beginPath(); g.roundRect(-190, -62, 380, 124, 28); g.fillStyle = '#fff3c4'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = '900 78px M'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4e étage', 0, 6); g.restore(); }
    onoma(g, '12 ANS', 300, 560, t, { delay: at[3], size: 76, rot: -0.14, color: '#ff8a8a' });
    g.restore();
  } };
}

// 5. Gérard réfléchit, demande où est Josiane ; Patrick montre le canapé
function josiane(at, subs) {
  const f = fond3d('#2f8a8c');
  return { ...f, update() {}, overlay(g, t) {
    const pan = easeOut(ramp(t, at[4] - 0.1, 0.5));
    g.save(); camera2d(g, { zoom: 1 + 0.06 * ramp(t, 0, 3) , cx: lerp(540, 600, pan), cy: 700, t });
    DECOR.salon(g, t, { sol: SOL });
    perso(g, 'patrick', { x: 720, foot: FOOT, s: 1.0, t, mood: 'neutre', tient: null, brasG: t > at[4] ? 1.7 : 0.4, brasD: 0.35, look: -0.8 });
    // Josiane endormie sur le canapé
    perso(g, 'josiane', { x: 380, foot: 925, s: 0.5, t, mood: 'blase', tilt: 1.46, brasD: 0.5, brasG: 0.2, headTilt: -0.15 });
    perso(g, 'gerard', { x: 280, foot: FOOT, s: 1.0, t, mood: t < at[2] ? 'neutre' : 'bourre', wobble: t < at[2] ? 0.2 : 0.8, look: 0.4, talk: parole(subs, t, [3]), brasD: 0.35, headTilt: t < at[2] ? -0.12 : 0 });
    if (t < at[2]) signe(g, '…', 280, 380, t, { delay: 0.3, size: 140 });
    else signe(g, 'zzz', 650, 760, t, { delay: at[4], size: 90, color: '#fff' });
    g.restore();
  } };
}

// 6. la chute : « t'as mis le temps », l'apéro de dix-neuf heures
function fin(at, subs) {
  const f = fond3d('#2f8a8c');
  return { ...f, update() {}, overlay(g, t) {
    g.save(); camera2d(g, { zoom: 1 + 0.05 * ramp(t, 0, 4), cx: 540, cy: 640, t });
    DECOR.salon(g, t, { sol: SOL });
    const assise = easeOut(ramp(t, 0.15, 0.4));
    perso(g, 'josiane', { x: lerp(470, 510, assise), foot: lerp(925, FOOT, assise), s: lerp(0.5, 0.95, assise), t, mood: 'blase', tilt: lerp(1.46, 0, assise), talk: parole(subs, t, [1]), brasD: 0.3, brasG: 0.3 });
    perso(g, 'gerard', { x: 275, foot: FOOT, s: 0.82, t, mood: 'bourre', wobble: 0.8, brasD: 0.35 });
    perso(g, 'patrick', { x: 745, foot: FOOT, s: 0.82, t, mood: 'content', brasG: 0.4, brasD: 0.35 });
    // l'horloge : 19:00 -> 3:00
    const k = back((t - at[3]) / 0.35);
    if (t > at[3] - 0.05) {
      g.save(); g.translate(790, 370); g.scale(k * 0.72, k * 0.72); g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.fillStyle = '#fffbea'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(Math.sin(a) * 124, -Math.cos(a) * 124); g.lineTo(Math.sin(a) * 140, -Math.cos(a) * 140); g.lineWidth = 7; g.stroke(); }
      const run = easeOut(ramp(t, at[3] + 0.2, 1.4)), hh = 19 + run * 8, mm = run * 8 * 60;
      const hand = (a, l, w) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
      hand(((hh % 12) / 12) * Math.PI * 2, 78, 14); hand(((mm % 60) / 60) * Math.PI * 2, 112, 9);
      g.fillStyle = INK; g.font = '900 40px M'; g.textAlign = 'center'; g.fillText(run < 0.5 ? '19 h' : '3 h', 0, 70);
      g.restore();
    }
    g.restore();
  } };
}

export const scenes = { hook, porte, salon, etage, josiane, fin };
