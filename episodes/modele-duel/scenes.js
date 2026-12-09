// MODÈLE du template « duel » : ne pas publier. Les valeurs sont des ordres de grandeur d'exemple.
import { accroche, duel, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
// Look de cette vidéo : sortie de `node engine/templates/tirage.mjs <slug> <template>` (à refaire pour chaque vraie vidéo).
const LOOK = {"seed": 1022743365, "theme": "violet", "teinte": -0.01, "motif": "anneaux", "accroche": "rideau", "kicker": "dessous", "camera": "avance", "liste": "barres", "duel": "vertical-boite"};
export const scenes = {
  hook:   accroche({ look: LOOK, kicker: 'DUEL', titre: 'GUÉPARD\nCONTRE BOLT' }),
  duel:   duel({ look: LOOK, titre: 'vitesse de pointe', a: { nom: 'Guépard', valeur: 110, unite: 'km/h' }, b: { nom: 'Usain Bolt', valeur: 45, unite: 'km/h' }, from: 0 }),
  points: liste({ look: LOOK, titre: 'LE HIC', items: ['Quelques secondes seulement', 'Puis il doit récupérer'] }),
  cta: outro,
};
