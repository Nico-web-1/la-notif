// MODÈLE du template « éclatée » : ne pas publier. parts de bas en haut ; l = largeur, h = épaisseur.
import { accroche, eclate, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const theme = 'braise';
export const scenes = {
  hook:   accroche({ theme, kicker: 'EN COUPE', titre: "L'INTÉRIEUR\nD'UN TÉLÉPHONE" }),
  eclate: eclate({ theme, titre: 'vue éclatée', from: 0, parts: [
    { nom: 'Coque', forme: 'plaque', l: 2.5, h: 0.2 },
    { nom: 'Batterie', forme: 'plaque', l: 2.2, h: 0.32 },
    { nom: 'Carte mère', forme: 'plaque', l: 2.3, h: 0.14 },
    { nom: 'Écran', forme: 'plaque', l: 2.5, h: 0.16 },
  ] }),
  points: liste({ theme, titre: 'ENSUITE', items: ['La batterie domine', 'Le reste est minuscule'] }),
  cta: outro,
};
