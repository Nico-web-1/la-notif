// MODÈLE du template « chiffre » : ne pas publier. Copier, puis changer thème, chiffres et textes.
import { accroche, chiffre, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const theme = 'braise';
export const scenes = {
  hook:    accroche({ theme, kicker: 'ATTENTION', titre: 'IMPOSSIBLE\nÀ IMAGINER' }),
  chiffre: chiffre({ theme, valeur: 17, unite: 'km par seconde', note: 'et ça dure depuis 1977', etiquette: 'SA VITESSE' }),
  points:  liste({ theme, titre: 'ET POURTANT', items: ['Lancée en 1977', 'Toujours en route', 'Plus loin que tout'] }),
  cta: outro,
};
