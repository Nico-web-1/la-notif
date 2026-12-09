import { accroche, duel, chiffre, globe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
import { LOGOS } from '/episodes/2026-12-09-soir-quitter-icloud-google/logos.js';
const LOOK = {"seed":857352836,"theme":"braise","teinte":-0.041,"motif":"anneaux","accroche":"trait","kicker":"barres","camera":"recule","liste":"barres","duel":"vertical-cylindre"};

// Pastille blanche arrondie avec le logo de la marque dedans (apparition en rebond léger).
const back = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function pastille(g, cle, cx, cy, taille, t, t0) {
  if (t < t0) return; const k = Math.max(0.001, back((t - t0) / 0.4)), L = LOGOS[cle], s = taille * k;
  g.save(); g.translate(cx, cy); g.globalAlpha = Math.min(1, (t - t0) / 0.2);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, Math.max(0, s * 0.24)); g.fill();
  const u = (s * 0.62) / 24; g.scale(u, u); g.translate(-12, -12); g.fillStyle = L.hex; g.fill(new Path2D(L.path)); g.restore();
}
const avec = (plan, dessin) => (at) => { const p = plan(at), o = p.overlay; p.overlay = (g, t, d) => { o(g, t, d); dessin(g, t, at); }; return p; };

export const scenes = {
  hook:  avec(accroche({ look: LOOK, kicker: 'TON CLOUD', titre: 'TU PAIES\nTROP CHER' }), (g, t) => { pastille(g, 'icloud', 400, 860, 170, t, 0.5); pastille(g, 'googledrive', 680, 860, 170, t, 0.8); }),
  prix:  avec(duel({ look: LOOK, titre: '200 Go, prix par mois (€)', decimales: 2, a: { nom: 'iCloud+', valeur: 2.99, unite: '€' }, b: { nom: 'Filen', valeur: 1.99, unite: '€' }, from: 0 }), (g, t, at) => { pastille(g, 'icloud', 330, 385, 84, t, at[0] ?? 0); pastille(g, 'filen', 750, 495, 84, t, (at[2] ?? at[0] ?? 0)); }),
  dix:   chiffre({ look: { ...LOOK, chiffre: 'slot' }, valeur: 120, suffixe: ' €', unite: "d'écart sur dix ans", etiquette: 'ÉCONOMIE' }),
  cles:  avec(liste({ look: LOOK, titre: 'PAR DÉFAUT', items: ['Apple garde la clé', 'Google aussi', 'Ils peuvent lire'] }), (g, t, at) => { pastille(g, 'apple', 400, 880, 160, t, at[2] ?? 1); pastille(g, 'google', 680, 880, 160, t, (at[2] ?? 1) + 0.25); }),
  filen: avec(globe({ look: { ...LOOK, globe: 'nuit-cible' }, lat: 51, lon: 10, lieu: 'ALLEMAGNE', detail: 'Filen : chiffré sur ton appareil', from: 0 }), (g, t) => pastille(g, 'filen', 540, 1000, 84, t, 0.3)),
  bemol: liste({ look: LOOK, titre: 'LE BÉMOL', items: ['Il faut migrer', 'Moins intégré à iOS'] }),
  cta: outro,
};
