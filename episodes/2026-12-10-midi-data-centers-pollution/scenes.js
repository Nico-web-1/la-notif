import { accroche, chiffre, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":1367945320,"theme":"cobalt","teinte":0.032,"motif":"points","accroche":"machine","kicker":"pilule","camera":"avance","liste":"numeros","chiffre":"pluie"};
export const scenes = {
  hook:    accroche({ look: LOOK, kicker: 'ÉTUDE DU MIT', titre: '650 MORTS\nPAR AN ?' }),
  chiffre: chiffre({ look: LOOK, valeur: 650, unite: 'décès prématurés estimés', note: 'États-Unis, 2023, selon le MIT', etiquette: 'DATA CENTERS', from: 1 }),
  origine: liste({ look: LOOK, titre: "D'OÙ ÇA VIENT", items: ['Centrales électriques', '513 : particules fines', '137 : smog'] }),
  lieux:   liste({ look: LOOK, titre: 'LES PLUS TOUCHÉS', items: ['Iowa, Nevada', 'Dakota du Sud, Kansas', 'Virginie : 2× moins'] }),
  bemol:   liste({ look: LOOK, titre: 'ATTENTION', items: ['Un modèle', 'Pas un comptage'] }),
  cta: outro,
};
