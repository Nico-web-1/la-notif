import { accroche, globe, liste } from '/engine/templates/index.js';
import { decor, plan, inkText, clamp, back, pill } from '/engine/templates/base.js';
import { outro } from '/engine/kit.js';
import { LOGOS } from '/episodes/2026-12-14-midi-panne-meta/logos.js';
const LOOK = {"seed":54644048,"theme":"foret","teinte":-0.03,"motif":"orbes","accroche":"cercle","kicker":"dessous","camera":"avance","liste":"numeros","globe":"nuit-cible"};
const ROUGE = '#ff4d3d', VERT = '#25D366', SOMBRE = '#14172b';

const pop = (g, cx, cy, t, t0, f) => { if (t < t0) return; const k = Math.max(0.001, back((t - t0) / 0.4)); g.save(); g.translate(cx, cy); g.scale(k, k); g.globalAlpha = clamp((t - t0) / 0.2); f(); g.restore(); };
function icone(g, cle, cx, cy, s, couleur) { const u = s / 24; g.save(); g.translate(cx, cy); g.scale(u, u); g.translate(-12, -12); g.fillStyle = couleur; g.fill(new Path2D(LOGOS[cle].path)); g.restore(); }
const pastille = (g, cle, cx, cy, taille, t, t0) => pop(g, cx, cy, t, t0, () => { pill(g, -taille / 2, -taille / 2, taille, taille, '#ffffff', taille * 0.24); icone(g, cle, 0, 0, taille * 0.62, LOGOS[cle].hex); });
// Rond rouge « échec » avec point d'exclamation.
const echec = (g, T, x, y, t, t0) => pop(g, x, y, t, t0, () => { g.fillStyle = ROUGE; g.beginPath(); g.arc(0, 0, 38, 0, 6.2832); g.fill(); T(g, '!', 0, 3, { size: 52, weight: 900, color: '#fff', shadow: false }); });
const avec = (p0, dessin) => (at) => { const p = p0(at), o = p.overlay; p.overlay = (g, t, d) => { o(g, t, d); dessin(g, t, at); }; return p; };
const libre = (sel, draw) => (at) => {
  const b = decor(LOOK.theme, LOOK.seed + sel, LOOK), T = inkText(b.th);
  return plan(b, { update(t) { b.tick(t); }, overlay(g, t) { draw(g, t, at, T, b.th); } });
};

export const scenes = {
  hook: avec(accroche({ look: LOOK, kicker: 'CETTE NUIT', titre: 'PANNE\nGÉANTE' }), (g, t) => {
    ['instagram', 'whatsapp', 'facebook'].forEach((c, i) => {
      const x = 290 + i * 220, y = 312 + Math.sin(t * 9 + i * 2) * 6;
      pastille(g, c, x, y, 120, t, 0.05 + i * 0.12);
      pop(g, x + 60, y - 50, t, 0.8 + i * 0.25, () => { g.fillStyle = ROUGE; g.beginPath(); g.arc(0, 0, 32, 0, 6.2832); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(-12, -12); g.lineTo(12, 12); g.moveTo(12, -12); g.lineTo(-12, 12); g.stroke(); });
    });
  }),
  globe: avec(globe({ look: LOOK, lat: 39, lon: -98, lieu: 'ÉTATS-UNIS', detail: 'signalements Instagram', from: 0 }), (g, t, at) => {
    const T = inkText({ ink: '#fff', soft: '#fff' });
    const t0 = at[1] ?? 1.8;
    pop(g, 510, 880, t, t0, () => { pill(g, -270, -70, 540, 140, '#ffffff', 34); const n = Math.round(32900 * clamp((t - t0) / 1.0) / 100) * 100; T(g, '+ de ' + (n >= 32900 ? '32 000' : n.toLocaleString('fr-FR')), 0, 4, { size: 70, weight: 900, color: SOMBRE, shadow: false }); });
  }),
  whatsapp: libre(21, (g, t, at, T) => {
    pastille(g, 'whatsapp', 510, 320, 130, t, 0.02);
    const bulle = (y, t0, texte, ok, tx) => {
      pop(g, 470, y, t, t0, () => { pill(g, -310, -52, 620, 104, ok ? '#d9fdd3' : '#ffffff', 34); T(g, texte, 0, 3, { size: 44, weight: 800, color: SOMBRE, shadow: false }); });
      if (ok) pop(g, 845, y, t, tx, () => { g.fillStyle = VERT; g.beginPath(); g.arc(0, 0, 38, 0, 6.2832); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(-17, 1); g.lineTo(-5, 14); g.lineTo(18, -12); g.stroke(); });
      else echec(g, T, 845, y, t, tx);
    };
    const t1 = at[1] ?? 1.8, t2 = at[2] ?? 3;
    bulle(470, 0.25, 'Texte : « Salut ! »', true, 0.8);
    bulle(605, 0.45, 'Photo', false, t1 + 0.15);
    bulle(740, 0.65, 'Vidéo', false, t2);
    bulle(875, 0.85, 'Message vocal', false, t2 + 0.7);
  }),
  autres: libre(33, (g, t, at, T, th) => {
    pastille(g, 'instagram', 510, 310, 120, t, 0.02);
    pop(g, 510, 560, t, 0.1, () => {
      pill(g, -330, -165, 660, 330, 'rgba(8,18,14,.92)', 36);
      g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(0, -55, 52, t * 6, t * 6 + 4.4); g.stroke();
      T(g, 'Une erreur est survenue', 0, 65, { size: 46, weight: 800, shadow: false });
      T(g, 'le fil ne charge pas', 0, 120, { size: 36, weight: 600, color: th.soft, shadow: false });
    });
    pastille(g, 'facebook', 330, 840, 150, t, at[1] ?? 2);
    pastille(g, 'meta', 690, 840, 150, t, at[2] ?? 3.5);
    echec(g, T, 402, 772, t, (at[1] ?? 2) + 0.35);
    echec(g, T, 762, 772, t, (at[2] ?? 3.5) + 0.35);
    pop(g, 690, 945, t, (at[2] ?? 3.5) + 0.2, () => T(g, 'IA de Meta', 0, 0, { size: 38, weight: 800 }));
  }),
  reponse: libre(47, (g, t, at, T, th) => {
    pastille(g, 'meta', 510, 320, 130, t, 0.02);
    const carte = (y, t0, haut, bas, col) => pop(g, 510, y, t, t0, () => {
      pill(g, -360, -88, 720, 176, 'rgba(8,18,14,.92)', 28); g.fillStyle = col; g.fillRect(-360, -52, 14, 104);
      T(g, haut, 0, -34, { size: 38, weight: 700, color: th.soft, shadow: false });
      T(g, bas, 0, 34, { size: 52, weight: 900, color: col, shadow: false });
    });
    carte(500, 0.3, 'Meta', 'EXCUSES', '#ffffff');
    carte(700, at[1] ?? 2, 'Les services', 'RETOUR PROGRESSIF', VERT);
    carte(900, at[4] ?? 5, 'Cause officielle', 'PAS ENCORE DONNÉE', '#ffd54a');
  }),
  toi: liste({ look: LOOK, titre: 'ÇA A BUGGÉ ?', items: ['Panne côté Meta', 'Pas ton téléphone', "Garde l'appli"] }),
  cta: outro,
};
