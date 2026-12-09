// MODÈLE du template « duel » : ne pas publier. Les valeurs sont des ordres de grandeur d'exemple.
import { accroche, duel, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const theme = 'violet';
export const scenes = {
  hook:   accroche({ theme, kicker: 'DUEL', titre: 'GUÉPARD\nCONTRE BOLT' }),
  duel:   duel({ theme, titre: 'vitesse de pointe', a: { nom: 'Guépard', valeur: 110, unite: 'km/h' }, b: { nom: 'Usain Bolt', valeur: 45, unite: 'km/h' }, from: 0 }),
  points: liste({ theme, titre: 'LE HIC', items: ['Quelques secondes seulement', 'Puis il doit récupérer'] }),
  cta: outro,
};
