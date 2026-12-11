import { accroche, chiffre, echelle, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":1522545167,"theme":"nuit","teinte":-0.049,"motif":"diagonales","accroche":"bande","kicker":"barres","camera":"balance","liste":"pilules","echelle":"tunnel"};
export const scenes = {
  hook:    accroche({ look: LOOK, kicker: 'KODAK', titre: 'UNE PELLICULE\nDE 500 ANS' }),
  annonce: chiffre({ look: LOOK, valeur: 8, unite: 'produits en fabrication', note: 'sortie prévue en 2027', etiquette: 'MICROFILM' }),
  duree:   echelle({ look: LOOK, titre: 'durée en années', from: 0, etapes: [
    { nom: 'UN AN', taille: '1 an', exp: 0 },
    { nom: 'DIX ANS', taille: '10 ans', exp: 1 },
    { nom: 'TOUR EIFFEL', taille: '137 ans', exp: 2.137 },
    { nom: 'MICROFILM', taille: '500 ans', exp: 2.699 },
  ] }),
  mais:    liste({ look: LOOK, titre: 'MAIS', items: ['Promesse du fabricant', 'Stockage aux normes', 'Pas de test indépendant'] }),
  pourquoi: liste({ look: LOOK, titre: 'POURQUOI', items: ['Cyberattaques', 'Pannes', 'Fournisseur parti en 2025'] }),
  cta: outro,
};
