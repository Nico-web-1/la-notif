// Templates de vidéo de La Notif. Chaque template = un thème de fond + un plan signature + des plans génériques aux mêmes couleurs.
// Usage dans episodes/<slug>/scenes.js :
//   import { duel, accroche, chiffre, liste } from '/engine/templates/index.js';
//   import { outro } from '/engine/kit.js';
//   export const scenes = { hook: accroche({ theme: 'violet', ... }), face: duel({ theme: 'violet', ... }), ..., cta: outro };
// Fiche de chaque template : engine/templates/TEMPLATES.md
export { THEMES } from '/engine/templates/base.js';
export { accroche, chiffre, liste } from '/engine/templates/plans.js';
export { duel } from '/engine/templates/duel.js';
export { echelle } from '/engine/templates/echelle.js';
export { globe } from '/engine/templates/globe.js';
export { eclate } from '/engine/templates/eclate.js';
export { courbe } from '/engine/templates/courbe.js';

// Registre : thèmes conseillés par template (le routine choisit parmi eux, en évitant ceux des dernières vidéos).
export const TEMPLATES = {
  chiffre: { plan: 'chiffre', themes: ['braise', 'cobalt', 'violet', 'foret'] },
  duel:    { plan: 'duel',    themes: ['violet', 'cobalt', 'braise', 'foret'] },
  echelle: { plan: 'echelle', themes: ['cobalt', 'violet', 'nuit'] },
  globe:   { plan: 'globe',   themes: ['nuit', 'cobalt', 'foret'] },
  eclate:  { plan: 'eclate',  themes: ['braise', 'violet', 'blueprint', 'cobalt'] },
  courbe:  { plan: 'courbe',  themes: ['blueprint', 'foret', 'braise'] },
};
