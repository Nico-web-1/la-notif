import { accroche, eclate } from '/engine/templates/index.js';
import { decor, plan, inkText, clamp, back, easeOut, pill, W } from '/engine/templates/base.js';
import { outro } from '/engine/kit.js';
import { LOGOS } from '/episodes/2026-12-12-midi-whatsapp-iphone/logos.js';
const LOOK = {"seed":899798062,"theme":"violet","teinte":-0.008,"motif":"anneaux","accroche":"mots","kicker":"pilule","camera":"recule","liste":"cartes","eclate":"incline-disques"};
const VERT = '#25D366', ROUGE = '#ff4d3d';

// Pastille blanche avec le logo officiel de la marque.
function pastille(g, cle, cx, cy, taille, t, t0) {
  if (t < t0) return; const k = Math.max(0.001, back((t - t0) / 0.4)), L = LOGOS[cle], s = taille * k;
  g.save(); g.translate(cx, cy); g.globalAlpha = clamp((t - t0) / 0.2);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, Math.max(0, s * 0.24)); g.fill();
  const u = (s * 0.62) / 24; g.scale(u, u); g.translate(-12, -12); g.fillStyle = L.hex; g.fill(new Path2D(L.path)); g.restore();
}
const avec = (p0, dessin) => (at) => { const p = p0(at), o = p.overlay; p.overlay = (g, t, d) => { o(g, t, d); dessin(g, t, at); }; return p; };
// Plan 2D propre à cet épisode, sur le même décor que le reste.
const libre = (sel, draw) => (at) => {
  const b = decor(LOOK.theme, LOOK.seed + sel, LOOK), T = inkText(b.th);
  return plan(b, { update(t) { b.tick(t); }, overlay(g, t) { draw(g, t, at, T, b.th); } });
};
const pop = (g, cx, cy, t, t0, f) => { if (t < t0) return; const k = Math.max(0.001, back((t - t0) / 0.4)); g.save(); g.translate(cx, cy); g.scale(k, k); g.globalAlpha = clamp((t - t0) / 0.2); f(); g.restore(); };

const couches = eclate({ look: LOOK, titre: 'OÙ EST LA FAILLE ?', from: 0, parts: [
  { nom: 'iPhone', l: 2.5, h: 0.3, couleur: 0x8fa3d9 },
  { nom: 'Vieil iOS', l: 2.4, h: 0.34, couleur: 0xff4d3d },
  { nom: 'WhatsApp', l: 2.2, h: 0.3, couleur: 0x25d366 },
] });

export const scenes = {
  hook: avec(accroche({ look: LOOK, kicker: 'IPHONE', titre: 'WHATSAPP\n   PEUT TE   \nDÉCONNECTER' }), (g, t) => {
    const b = 1 + Math.sin(t * 7) * 0.04;
    pastille(g, 'whatsapp', 510, 865, 170 * b, t, 0.05);
  }),
  // ordre d'apparition des étiquettes : WhatsApp (sous-titre 0), puis Vieil iOS (sous-titre 1), puis iPhone.
  couches: (at) => couches([at[0], at[2] ?? 3, (at[1] ?? 1.8) + 0.4, (at[0] ?? 0) + 0.7]),
  piege: libre(21, (g, t, at, T, th) => {
    // fenêtre de navigateur piégée
    pop(g, 510, 440, t, 0.05, () => {
      pill(g, -340, -180, 680, 360, 'rgba(10,14,34,.92)', 30);
      g.strokeStyle = ROUGE; g.lineWidth = 6 + Math.sin(t * 8) * 3; g.beginPath(); g.roundRect(-340, -180, 680, 360, 30); g.stroke();
      pill(g, -300, -148, 600, 60, 'rgba(255,255,255,.14)');
      T(g, 'site-piege.example', 0, -116, { size: 32, weight: 600, color: th.soft, shadow: false });
      g.fillStyle = ROUGE; g.beginPath(); g.moveTo(0, -55); g.lineTo(82, 80); g.lineTo(-82, 80); g.closePath(); g.fill();
      T(g, '!', 0, 36, { size: 82, weight: 900, color: '#fff', shadow: false });
      T(g, 'SITE PIÉGÉ', 0, 130, { size: 48, weight: 900, shadow: false });
    });
    // le piratage atteint les applis, une par une
    const t2 = at[2] ?? 4;
    for (let i = 0; i < 4; i++) {
      const x = 240 + i * 180, rouge = t >= t2 + i * 0.25;
      pop(g, x, 775, t, 0.5 + i * 0.12, () => {
        pill(g, -68, -68, 136, 136, rouge ? ROUGE : (i === 1 ? VERT : '#dfe4f5'), 32);
        if (i === 1) { g.save(); g.scale(3.5, 3.5); g.translate(-12, -12); g.fillStyle = '#fff'; g.fill(new Path2D(LOGOS.whatsapp.path)); g.restore(); }
        else { g.fillStyle = rouge ? '#fff' : '#57657f'; for (let k = 0; k < 4; k++) pill(g, -38 + (k % 2) * 42, -38 + Math.floor(k / 2) * 42, 34, 34, g.fillStyle, 9); }
      });
      if (rouge) { g.save(); g.strokeStyle = ROUGE; g.globalAlpha = 0.8; g.lineWidth = 6; g.beginPath(); g.moveTo(510, 630); g.lineTo(x, 700); g.stroke(); g.restore(); }
    }
    pop(g, 510, 895, t, at[1] ?? 2, () => T(g, t >= t2 ? 'tes applis exposées' : 'rien à installer', 0, 0, { size: 44, weight: 800 }));
  }),
  reaction: libre(33, (g, t, at, T, th) => {
    pastille(g, 'whatsapp', 510, 330, 140, t, 0.05);
    const carte = (y, t0, t1, haut, bas, col) => pop(g, 510, y, t, t0, () => {
      pill(g, -360, -110, 720, 220, 'rgba(10,14,34,.9)', 28);
      g.fillStyle = col; g.fillRect(-360, -70, 14, 140);
      T(g, haut, 0, -45, { size: 40, weight: 700, color: th.soft, shadow: false });
      if (t >= t1) T(g, bas, 0, 40, { size: 52, weight: 900, color: col, shadow: false });
      else T(g, '. . .', 0, 40, { size: 52, weight: 900, color: th.soft, shadow: false });
    });
    carte(540, (at[0] ?? 0) + 0.35, at[2] ?? 3, 'Signes de piratage', 'DÉCONNECTÉ', ROUGE);
    carte(810, at[3] ?? 5, at[5] ?? 7, 'iOS vulnérable', 'MISE À JOUR EXIGÉE', '#ffd54a');
  }),
  reglages: libre(47, (g, t, at, T, th) => {
    pop(g, 510, 290, t, 0.02, () => { pill(g, -230, -44, 460, 88, th.accent, 20); T(g, 'VÉRIFIE', 0, 3, { size: 46, weight: 900, color: '#14172b', shadow: false }); });
    ['Réglages', 'Général', 'Mise à jour logicielle'].forEach((label, i) => {
      const y = 430 + i * 175, t0 = [0.15, at[1] ?? 1.5, at[2] ?? 2.5][i], actif = t >= t0 && t < ([at[1], at[2], 1e9][i] ?? 1e9);
      pop(g, 510, y, t, 0.1 + i * 0.1, () => {
        const on = t >= t0;
        pill(g, -340, -62, 680, 124, on ? '#ffffff' : 'rgba(255,255,255,.16)', 30);
        T(g, label, 0, 3, { size: 46, weight: 800, color: on ? '#14172b' : '#ffffff', shadow: false });
        if (actif) { g.strokeStyle = th.accent; g.lineWidth = 8; g.beginPath(); g.roundRect(-352, -74, 704, 148, 40); g.stroke(); }
      });
      if (i < 2 && t > t0) { const a = easeOut((t - t0) / 0.3); g.save(); g.globalAlpha = a; g.fillStyle = th.accent; g.beginPath(); g.moveTo(480, y + 72); g.lineTo(540, y + 72); g.lineTo(510, y + 104); g.fill(); g.restore(); }
    });
    pastille(g, 'apple', 510, 915, 100, t, at[3] ?? 4);
  }),
  cta: outro,
};
