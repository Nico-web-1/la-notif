# Studio 3D : mode d'emploi

Exemple complet (pour comprendre l'API, **jamais à recopier**) : `episodes/demo-studio-telephone/scenes.js`.

## Une scène
```js
import { THREE, shot, model, surface, mat, mesh, slab, text3d, floor, mirrorFloor, dust, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { headline, kicker, source, counter, chip, callout } from '/engine/studio/ui.js';
import { phone, explodedPhone, serverRack, chip as puce, miniPhones } from '/engine/studio/devices.js';

export const scenes = {
  hook: async (at, subs, dur) => {            // at = début de chaque sous-titre du plan (s), dur = durée du plan
    const s = await shot({ hdri: 'studio_small_08', env: 0.5, bg: ['#04050a', '#0d1022', 'rgba(255,110,40,.2)'], size: 0.3, transition: 'cut' });
    s.add(objet, mirrorFloor());
    s.cam([{ k: 0, pos: [..], look: [..] }, { k: 1, pos: [..], look: [..] }]);   // k = 0..1 dans le plan
    s.on((t) => { /* tout ce qui bouge */ });
    s.ui((g, t) => { headline(g, [['MOT FORT', '#fff']], { t }); });
    return s;
  },
};
```
Tout est fonction de `t` (rendu image par image) : jamais de `Math.random` (utilise `rng(graine)`), jamais d'état qui s'accumule.

## Décors et objets
- **Bibliothèque photoréaliste gratuite** (Poly Haven, CC0) : ~500 modèles, ~1000 éclairages/lieux HDR, ~870 matières.
  `node engine/studio/assets.mjs chercher server desk` · `--type=hdris` (lieux : `night`, `studio`, `indoor`, `urban`) · `--type=textures`.
  Puis `await model('potted_plant_01', { at, ry, height })`, `await surface('wood_table_001', { repeat: 2 })`, `shot({ hdri: 'shanghai_bund', bg: 'hdri' })`.
- **Ce que la bibliothèque n'a pas, modélise-le** (appareils modernes, puces, satellites, organes, animaux, véhicules, machines…) :
  `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, `slab()`, instances, `MeshPhysicalMaterial` (métal, verre, vernis). Vise la silhouette juste
  et les détails (chanfreins, joints, vis, gravures) ; des sphères et des cylindres empilés font jouet. Mets-le dans `episodes/<slug>/objets.js` ;
  s'il resservira, dans `engine/studio/` (ajout seulement).
- Pour la Terre : textures de `three-globe` (`texture()` de `engine/kit.js`).
- Si Poly Haven est injoignable : éclairage et décors dessinés en code ; le signaler dans le compte rendu.

## Cadrer (image 1080×1920)
- Unités en mètres. Objectif par défaut `fov: 32` : à la distance `d`, on voit environ `0,57 d` en hauteur et `0,32 d` en largeur ;
  `3350 / d` pixels par mètre.
- Le point visé (`look`) apparaît à `y = 960 − lift` (740 par défaut). Titres entre y 250 et 560, sujet entre 500 et 1100, sous-titres à 1110.
- Le sujet doit occuper au moins la moitié de la largeur sûre : gros plans, pas de petit objet perdu au milieu.
- Fonds clairs + objets brillants = image délavée : préfère des fonds sombres ou colorés ; `dof`, `bloom`, `env` se baissent si l'image est laiteuse.
- `size` = rayon utile de la scène (ombres) : 0,3 pour un objet posé, 2 à 5 pour une pièce.

## Mouvement et montage
- La caméra bouge dans chaque plan (avance, orbite, grue, travelling) ET quelque chose bouge dans la scène.
- `transition` : `whip`, `zoom`, `flash`, `fondu`, `cut` : varie-les.
- Cale les apparitions sur `at[...]` (la voix).

## Pièges vus au premier essai
- Une face `DoubleSide` avec du texte se lit en miroir quand elle se retourne : texte en face avant seulement, dos uni.
- `callout` est borné à la zone sûre : avec un `dy` trop grand il vient recouvrir le surtitre ; vise `dy` vers -170.
- Étiquettes 2D accrochées à une pile qui pousse : attendre qu'elle ait un peu de hauteur avant d'afficher le chiffre.
- Un plan de plus de 4 s doit évoluer (nouvel élément, grande orbite) : sinon il paraît figé.

## Vérifier
`node engine/render.mjs <slug> --stills` écrit `out/<slug>/storyboard.jpg` (début, milieu, fin de chaque plan) ; `--only=prix,cta` pour quelques plans.
Compte environ 2 à 3 s par image au rendu final, deux plans en parallèle : 30 à 50 minutes pour 40 s de vidéo.
Un plan trop lourd (> 4 s par image) : moins d'objets qui projettent des ombres, pas de second miroir, instances.
