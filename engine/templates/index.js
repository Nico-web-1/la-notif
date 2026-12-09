// Templates de vidéo de La Notif. Chaque template = un thème de fond + un plan signature + des plans génériques aux mêmes couleurs.
// Usage dans episodes/<slug>/scenes.js :
//   import { duel, accroche, chiffre, liste } from '/engine/templates/index.js';
//   import { outro } from '/engine/kit.js';
//   export const scenes = { hook: accroche({ theme: 'violet', ... }), face: duel({ theme: 'violet', ... }), ..., cta: outro };
// Chaque vidéo a un « look » unique tiré par engine/templates/tirage.mjs (voir TEMPLATES.md).
// Fiche de chaque template : engine/templates/TEMPLATES.md
export { THEMES, hash, pick, look } from '/engine/templates/base.js';
export { accroche, chiffre, liste, STYLES_ACCROCHE, STYLES_KICKER, STYLES_LISTE, VARIANTES_CHIFFRE } from '/engine/templates/plans.js';
export { duel, VARIANTES_DUEL } from '/engine/templates/duel.js';
export { echelle, VARIANTES_ECHELLE } from '/engine/templates/echelle.js';
export { globe, VARIANTES_GLOBE } from '/engine/templates/globe.js';
export { eclate, VARIANTES_ECLATE } from '/engine/templates/eclate.js';
export { courbe, VARIANTES_COURBE } from '/engine/templates/courbe.js';

// Registre : thèmes conseillés par template (le routine choisit parmi eux, en évitant ceux des dernières vidéos).
export const TEMPLATES = {
  chiffre: { plan: 'chiffre', themes: ['braise', 'cobalt', 'violet', 'foret'] },
  duel:    { plan: 'duel',    themes: ['violet', 'cobalt', 'braise', 'foret'] },
  echelle: { plan: 'echelle', themes: ['cobalt', 'violet', 'nuit'] },
  globe:   { plan: 'globe',   themes: ['nuit', 'cobalt', 'foret'] },
  eclate:  { plan: 'eclate',  themes: ['braise', 'violet', 'blueprint', 'cobalt'] },
  courbe:  { plan: 'courbe',  themes: ['blueprint', 'foret', 'braise'] },
};
