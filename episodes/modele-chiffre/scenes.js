// MODÈLE du template « chiffre » : ne pas publier. Copier, puis changer thème, chiffres et textes.
import { accroche, chiffre, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
// Look de cette vidéo : sortie de `node engine/templates/tirage.mjs <slug> <template>` (à refaire pour chaque vraie vidéo).
const LOOK = {"seed": 231801690, "theme": "cobalt", "teinte": 0.021, "motif": "diagonales", "accroche": "cercle", "kicker": "crochets", "camera": "recule", "liste": "barres", "chiffre": "ondes"};
export const scenes = {
  hook:    accroche({ look: LOOK, kicker: 'ATTENTION', titre: 'IMPOSSIBLE\nÀ IMAGINER' }),
  chiffre: chiffre({ look: LOOK, valeur: 17, unite: 'km par seconde', note: 'et ça dure depuis 1977', etiquette: 'SA VITESSE' }),
  points:  liste({ look: LOOK, titre: 'ET POURTANT', items: ['Lancée en 1977', 'Toujours en route', 'Plus loin que tout'] }),
  cta: outro,
};
