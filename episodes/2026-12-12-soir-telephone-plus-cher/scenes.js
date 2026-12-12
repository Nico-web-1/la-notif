// Prix des téléphones : prévision IDC du 2 décembre 2026 (template « duel »).
import { accroche, chiffre, duel, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":370562978,"theme":"braise","teinte":-0.032,"motif":"points","accroche":"rideau","kicker":"barres","camera":"recule","liste":"barres","duel":"horizontal-boite"};
export const scenes = {
  hook:    accroche({ look: LOOK, kicker: 'SMARTPHONES', titre: 'TON PROCHAIN  \nTÉLÉPHONE  \nPLUS CHER ?  ' }),
  prix:    chiffre({ look: LOOK, variante: 'ondes', from: 0, depart: 586, valeur: 682, suffixe: ' $', etiquette: 'PRIX MOYEN 2027', unite: '+16,5 % sur un an', note: 'Prévision IDC, marché mondial' }),
  duel:    duel({ look: LOOK, variante: 'vertical-boite', titre: 'à moins de 200 $ (millions)', a: { nom: '2025', valeur: 533, unite: 'M' }, b: { nom: '2027 prévu', valeur: 180, unite: 'M' }, from: 0 }),
  cause:   liste({ look: LOOK, titre: 'POURQUOI', items: ['La mémoire manque', 'L’IA en avale toujours plus'] }),
  marques: chiffre({ look: LOOK, variante: 'ondes', from: 0, depart: 10, valeur: 30, prefixe: '+10 à ', suffixe: ' %', etiquette: 'HAUSSES ATTENDUES', unite: 'par grande marque', note: 'Selon IDC' }),
  repit:   accroche({ look: LOOK, style: 'zoom', kicker: 'PAS DE RÉPIT', titre: 'AVANT\nMI-2028', sous: 'selon les prévisions' }),
  cta: outro,
};
