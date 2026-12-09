// MODÈLE du template « échelle » : ne pas publier. exp = puissance de dix en mètres.
import { accroche, echelle, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
// Look de cette vidéo : sortie de `node engine/templates/tirage.mjs <slug> <template>` (à refaire pour chaque vraie vidéo).
const LOOK = {"seed": 1435007635, "theme": "foret", "teinte": 0.031, "motif": "points", "accroche": "mots", "kicker": "crochets", "camera": "avance", "liste": "barres", "echelle": "cercles"};
export const scenes = {
  hook:    accroche({ look: LOOK, kicker: 'ZOOM', titre: "L'ÉCHELLE\nDE TOUT" }),
  echelle: echelle({ look: LOOK, titre: 'taille réelle', from: 0, etapes: [
    { nom: 'ATOME', taille: '0,1 nm', exp: -10 },
    { nom: 'CHEVEU', taille: '70 µm', exp: -4.15 },
    { nom: 'HUMAIN', taille: '1,7 m', exp: 0.23 },
    { nom: 'EVEREST', taille: '8,8 km', exp: 3.95 },
    { nom: 'TERRE', taille: '12 742 km', exp: 7.1 },
    { nom: 'SOLEIL', taille: '1,4 M de km', exp: 9.15 },
  ] }),
  points:  liste({ look: LOOK, titre: 'À RETENIR', items: ['Dix-neuf zéros d’écart', 'Tout tient sur une règle'] }),
  cta: outro,
};
