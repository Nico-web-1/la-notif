import { accroche, duel, chiffre, globe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":857352836,"theme":"braise","teinte":-0.041,"motif":"anneaux","accroche":"trait","kicker":"barres","camera":"recule","liste":"barres","duel":"vertical-cylindre"};
export const scenes = {
  hook:  accroche({ look: LOOK, kicker: 'TON CLOUD', titre: 'TU PAIES\nTROP CHER' }),
  prix:  duel({ look: LOOK, titre: '200 Go, prix par mois (€)', decimales: 2, a: { nom: 'iCloud+', valeur: 2.99, unite: '€' }, b: { nom: 'Filen', valeur: 1.99, unite: '€' }, from: 0 }),
  dix:   chiffre({ look: { ...LOOK, chiffre: 'slot' }, valeur: 120, suffixe: ' €', unite: "d'écart sur dix ans", etiquette: 'ÉCONOMIE' }),
  cles:  liste({ look: LOOK, titre: 'PAR DÉFAUT', items: ['Apple garde la clé', 'Google aussi', 'Ils peuvent lire'] }),
  filen: globe({ look: { ...LOOK, globe: 'nuit-cible' }, lat: 51, lon: 10, lieu: 'ALLEMAGNE', detail: 'Filen : chiffré sur ton appareil', from: 0 }),
  bemol: liste({ look: LOOK, titre: 'LE BÉMOL', items: ['Il faut migrer', 'Moins intégré à iOS'] }),
  cta: outro,
};
