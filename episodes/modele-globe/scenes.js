// MODÈLE du template « globe » : ne pas publier. lat / lon en degrés (lon positive à l'est).
import { accroche, globe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
// Look de cette vidéo : sortie de `node engine/templates/tirage.mjs <slug> <template>` (à refaire pour chaque vraie vidéo).
const LOOK = {"seed": 715391006, "theme": "cobalt", "teinte": 0.01, "motif": "points", "accroche": "zoom", "kicker": "crochets", "camera": "avance", "liste": "barres", "globe": "nuit-cible"};
export const scenes = {
  hook:   accroche({ look: LOOK, kicker: 'OÙ ÇA ?', titre: 'UN SEUL\nENDROIT' }),
  globe:  globe({ look: LOOK, lat: 35.68, lon: 139.69, lieu: 'TOKYO', detail: 'Japon', from: 0 }),
  points: liste({ look: LOOK, titre: 'À SAVOIR', items: ['Un premier fait', 'Un deuxième fait', 'Un troisième fait'] }),
  cta: outro,
};
