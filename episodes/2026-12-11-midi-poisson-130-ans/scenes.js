import { accroche, chiffre, globe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":1944121834,"theme":"foret","teinte":0.02,"motif":"orbes","accroche":"cercle","kicker":"dessous","camera":"recule","liste":"barres","globe":"jour-cible"};
export const scenes = {
  hook:   accroche({ look: LOOK, kicker: 'RECORD', titre: 'UN POISSON\nDE 130 ANS' }),
  lieu:   globe({ look: LOOK, lat: 47.5, lon: -108.5, lieu: 'MONTANA', detail: 'haut Missouri, États-Unis', from: 0 }),
  age:    chiffre({ look: LOOK, valeur: 130, unite: 'ans environ', note: 'le plus vieux blue sucker mesuré', etiquette: 'SON ÂGE' }),
  avant:  chiffre({ look: LOOK, valeur: 40, depart: 0, unite: 'ans', note: 'ce qu’on croyait au maximum', etiquette: 'AVANT', variante: 'arc' }),
  methode: liste({ look: LOOK, titre: 'COMMENT ILS LE SAVENT', items: ['Anneaux des pierres d’oreille', 'Vérifié au carbone 14'] }),
  jeunes: liste({ look: LOOK, titre: 'LE BÉMOL', items: ['Presque aucun jeune', 'Barrages : piste, pas preuve'] }),
  cta: outro,
};
