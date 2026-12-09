# La Notif : templates de vidéo

Un template = un **thème de fond** (couleurs, décor) + un **plan signature** (le visuel qui porte la vidéo) + des plans génériques aux mêmes couleurs.
Le ciel de nuit de `engine/kit.js` n'est plus qu'un thème parmi d'autres. Chaque template a un modèle prêt à copier : `episodes/modele-<template>/`
(`scenes.js` + `episode.json`, jamais à publier tels quels). Aperçu sans voix : `node engine/templates/apercu.mjs modele-<template>` puis `node engine/render.mjs modele-<template>`.

## Thèmes (`THEMES` dans `engine/templates/base.js`)
| Thème | Fond | Ambiance |
|---|---|---|
| `nuit` | bleu nuit | le classique (à réserver aux sujets d'espace, de nuit) |
| `blueprint` | clair, quadrillage « plan technique » | chiffres, courbes, objets, ingénierie |
| `braise` | brun-rouge | records, danger, énergie, chocs |
| `foret` | vert très sombre | nature, animaux, corps, environnement |
| `violet` | violet profond | IA, internet, jeux, culture tech |
| `cobalt` | bleu roi | science, espace proche, tailles, comparaisons |

## Les 6 templates
| Template | Plan signature | À utiliser quand… | Thèmes conseillés |
|---|---|---|---|
| `chiffre` | un chiffre géant qui défile ou chute, ondes autour | le sujet tient en UN nombre qui choque | braise, cobalt, violet, foret |
| `duel` | deux barres 3D face à face, écart « × N » | deux choses se comparent sur une même mesure (`log: true` si l'écart est énorme) | violet, cobalt, braise, foret |
| `echelle` | zoom du minuscule au gigantesque, règle logarithmique | le sujet joue sur les tailles ou les distances (3 à 6 étapes) | cobalt, violet, nuit |
| `globe` | la Terre tourne et s'arrête sur un lieu | un lieu précis porte l'actu (lat/lon en degrés) | nuit, cobalt, foret |
| `eclate` | objet en couches qui se sépare, chaque couche nommée | on explique l'intérieur d'un objet (3 à 5 couches) | braise, violet, blueprint, cobalt |
| `courbe` | courbe qui se trace sur plan technique, monte ou s'effondre | une évolution dans le temps (≥ 5 valeurs réelles, sourcées) | blueprint, foret, braise |

Plans génériques, aux couleurs du thème, pour remplir le reste de la vidéo : `accroche` (titre qui claque), `chiffre`, `liste` (3 points maximum, sous y = 900).

## Utilisation
```js
import { accroche, duel, liste } from '/engine/templates/index.js';
import { outro } from '/engine/kit.js';
const theme = 'violet';
export const scenes = {
  hook: accroche({ theme, kicker: 'DUEL', titre: 'GUÉPARD\nCONTRE BOLT' }),
  face: duel({ theme, a: { nom: 'Guépard', valeur: 110, unite: 'km/h' }, b: { nom: 'Usain Bolt', valeur: 45, unite: 'km/h' } }),
  ...
  cta: outro,
};
```
- `from` : numéro du sous-titre du plan sur lequel le visuel démarre (`at[from]`). `echelle` et `eclate` utilisent les sous-titres suivants pour faire apparaître les étapes une par une.
- Même thème dans tous les plans de la vidéo (sauf `cta: outro`, qui reste la signature de La Notif).
- `episode.json` : ajouter `"template": "<nom>"` et `"theme": "<nom>"` (notés ensuite dans `historique.md`).
- Zones sûres TikTok respectées : titres à y ≈ 270-350, visuels entre y = 300 et 950, sous-titres posés par le moteur. Thèmes clairs : le voile des sous-titres est coupé automatiquement.
- Pas de visage réel ni de logo, comme toujours. Les valeurs des modèles sont des exemples : vérifier chaque chiffre d'une vraie vidéo (ROUTINE.md, étape 2).

## À venir (si Nicolas valide ceux-ci)
Frise chronologique, vrai ou faux, dossier de papiers froissés (`engine/papier.js`).
