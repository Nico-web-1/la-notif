// MODÈLE du template « courbe » : ne pas publier. Les valeurs sont un exemple d'ordre de grandeur.
import { accroche, courbe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
// Look de cette vidéo : sortie de `node engine/templates/tirage.mjs <slug> <template>` (à refaire pour chaque vraie vidéo).
const LOOK = {"seed": 335774883, "theme": "cobalt", "teinte": 0.005, "motif": "diagonales", "accroche": "mots", "kicker": "pilule", "camera": "recule", "liste": "numeros", "courbe": "aire"};
export const scenes = {
  hook:   accroche({ look: LOOK, kicker: 'EFFONDREMENT', titre: 'UN PRIX\nQUI CHUTE' }),
  courbe: courbe({ look: LOOK, titre: 'prix du watt solaire ($)', valeurs: [106, 60, 30, 14, 6, 2.5, 0.8, 0.38], debut: '106 $', fin: '0,38 $', baisse: true, from: 0 }),
  points: liste({ look: LOOK, titre: 'RÉSULTAT', items: ['Le solaire devient courant', 'Tout est parti de cette courbe'] }),
  cta: outro,
};
