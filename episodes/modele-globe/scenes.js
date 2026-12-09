// MODÈLE du template « globe » : ne pas publier. lat / lon en degrés (lon positive à l'est).
import { accroche, globe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
export const scenes = {
  hook:   accroche({ theme: 'nuit', kicker: 'OÙ ÇA ?', titre: 'UN SEUL\nENDROIT' }),
  globe:  globe({ theme: 'nuit', lat: 35.68, lon: 139.69, lieu: 'TOKYO', detail: 'Japon', from: 0 }),
  points: liste({ theme: 'nuit', titre: 'À SAVOIR', items: ['Un premier fait', 'Un deuxième fait', 'Un troisième fait'] }),
  cta: outro,
};
