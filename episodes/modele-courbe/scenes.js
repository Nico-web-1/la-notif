// MODÈLE du template « courbe » : ne pas publier. Les valeurs sont un exemple d'ordre de grandeur.
import { accroche, courbe, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
export const scenes = {
  hook:   accroche({ theme: 'blueprint', kicker: 'EFFONDREMENT', titre: 'UN PRIX\nQUI CHUTE' }),
  courbe: courbe({ theme: 'blueprint', titre: 'prix du watt solaire ($)', valeurs: [106, 60, 30, 14, 6, 2.5, 0.8, 0.38], debut: '106 $', fin: '0,38 $', baisse: true, from: 0 }),
  points: liste({ theme: 'blueprint', titre: 'RÉSULTAT', items: ['Le solaire devient courant', 'Tout est parti de cette courbe'] }),
  cta: outro,
};
