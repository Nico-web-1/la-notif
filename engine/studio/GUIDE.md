# Studio 3D : mode d'emploi

## Règle du propriétaire : aucun texte incrusté
À l'écran, il n'y a QUE **les sous-titres** (posés par le moteur) et **ce qui est inscrit sur les objets eux-mêmes**.
Jamais de titre, surtitre, pastille de source, bulle, légende, compteur ni lettres en volume qui flottent. Un chiffre ou un mot important
se met sur un objet du décor, posé, suspendu ou fixé : écran d'un appareil, étiquette de prix, plaque de socle, afficheur, panneau d'allée,
page de calendrier, document, emballage. `sign(w, h, draw, { wires, lit, color })` fabrique ces objets (`userData.tick(t)` redessine la face).
Si une information n'a aucun objet crédible pour la porter, elle reste dans la voix et les sous-titres. Les sources vont dans la légende du post.

Exemple complet (pour comprendre l'API, **jamais à recopier**) : `episodes/demo-studio-telephone/scenes.js`.

## Une scène
```js
import { THREE, shot, model, surface, mat, mesh, slab, sign, floor, mirrorFloor, dust, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { phone, explodedPhone, serverRack, chip as puce, miniPhones } from '/engine/studio/devices.js';

export const scenes = {
  hook: async (at, subs, dur) => {            // at = début de chaque sous-titre du plan (s), dur = durée du plan
    const s = await shot({ hdri: 'studio_small_08', env: 0.5, bg: ['#04050a', '#0d1022', 'rgba(255,110,40,.2)'], size: 0.3, transition: 'cut' });
    s.add(objet, mirrorFloor());
    s.cam([{ k: 0, pos: [..], look: [..] }, { k: 1, pos: [..], look: [..] }]);   // k = 0..1 dans le plan
    s.on((t) => { /* tout ce qui bouge */ });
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
- **Animaux de compagnie**, pour les vidéos qui en parlent (environ une sur quatre, voir ROUTINE.md ; `engine/studio/animaux.js`, rien de tel dans la bibliothèque) : `animal('chiot'|'chaton'|'hamster'|'cochon', { at, ry, taille, humeur: 'content'|'triste'|'curieux', look })`
  renvoie un groupe en style peluche (poil suggéré, grands yeux brillants). Appelle `bête.userData.tick(t)` dans `s.on` : respiration, clignements, oreilles, queue, regard.
  `bête.userData.regard = [x, y, z]` fait regarder un point du monde (écran, gamelle, porte). `triste` : tête basse, oreilles tombantes, queue immobile (pitié) ; `curieux` : tête penchée.
  Taille réelle par défaut (chiot 0,30 m, chaton 0,24, hamster 0,075, cochon d'Inde 0,10) ; en cadre vertical, au plus 3 animaux par plan, rapprochés, caméra à hauteur des yeux (z ≈ 0,9 à 1,5 m).
  Vérifié (`essai-animaux`) : chiot et hamster très lisibles ; le cochon d'Inde est le moins réussi (reste un petit rongeur rond), garde-le au second plan. Les yeux se clignent : ne juge pas une image prise en plein clignement.
- Pour la Terre : textures de `three-globe` (`texture()` de `engine/kit.js`).
- Si Poly Haven est injoignable : éclairage et décors dessinés en code ; le signaler dans le compte rendu.

## Cadrer (image 1080×1920)
- Unités en mètres. Objectif par défaut `fov: 32` : à la distance `d`, on voit environ `0,57 d` en hauteur et `0,32 d` en largeur ;
  `3350 / d` pixels par mètre.
- Le point visé (`look`) apparaît à `y = 960 − lift` (740 par défaut). Sujet entre 300 et 1000, sous-titres à 1110 (bande 1040-1180) :
  une inscription à lire se place au-dessus de y 1000 (`lift` remonte ou descend tout le plan).
- Le sujet doit occuper au moins la moitié de la largeur sûre : gros plans, pas de petit objet perdu au milieu.
- Look PREMIUM ET SÉRIEUX obligatoire (ROUTINE.md, « LOOK PREMIUM ET SÉRIEUX ») : base neutre sombre ou pierre + une couleur d'accent, presets `studio` / `acier` / `ambre` / `glace` (fx.js), `saturation` 0.9 à 1.0, `exposure` ≈ 1.0, `vignette` ≈ 0.4, base du softbox `'#05060c'`, sol miroir ou satiné, brume dans les faisceaux. Presets `soleil` et `bonbon` abandonnés ; pas de pastel, pas d'objet à visage ou à pattes. Si l'image est écrasée, remonte `env` ou la clé du softbox plutôt que la saturation.
- `size` = rayon utile de la scène (ombres) : 0,3 pour un objet posé, 2 à 5 pour une pièce.

## Mouvement et montage
- La caméra bouge dans chaque plan (avance, orbite, grue, travelling) ET quelque chose bouge dans la scène, et vite : montage nerveux, plans de 1,5 à 3 s (ROUTINE.md, « DYNAMISME »).
- `transition` : `whip`, `zoom`, `flash`, `cut` en priorité, `fondu` presque jamais ; une transition différente de la précédente.
- Cale les apparitions sur `at[...]` (la voix).
- Le plan-choc (voir ROUTINE.md, « LE PIMENT ») : débris et poussière avec `swarm` et `sparks`, chute et casse avec `physics.js` (Rapier). Pour un ralenti, fais passer le temps de ta scène par une courbe (rapide, puis étiré autour du choc, puis reprise) ; le flou de mouvement suit.

## Pièges vus au premier essai
- Une face `DoubleSide` avec du texte se lit en miroir quand elle se retourne : texte en face avant seulement, dos uni.
- Une inscription trop large est coupée : toujours passer une largeur maximale à `fillText(texte, x, y, w * 0.9)`.
- Un panneau posé au niveau du sujet tombe sous les sous-titres : le suspendre au-dessus (`wires`).
- Un panneau au fond de la scène sort souvent du champ quand la caméra est de biais : le rapprocher et vérifier les trois images.
- Une face claire sous un soleil fort devient illisible : fond foncé et texte clair, ou `roughness` élevée.
- Un plan de plus de 4 s doit évoluer (nouvel élément, grande orbite) : sinon il paraît figé.

## Rendu poussé (obligatoire pour La Notif)
Chaque image est la moyenne de 24 à 32 sous-images : vrai flou d'objectif et de mouvement, ombres douces, ombres de contact, reflets diffus.
```js
const s = await shot({
  beauty: { samples: 24, apertureRel: 0.006, sunSize: 0.2, gloss: 0.012, shutter: 0.3 },
  sky: { color: '#c9d4ff', intensity: 0.6 },          // lumière d'ambiance qui projette les ombres de contact
  light: softbox(PRESETS.cyan, '#02030a'), env: 0.45, // voir fx.js
  ...
});
```
- `apertureRel` = ouverture proportionnelle à la distance de mise au point (le point visé par la caméra). 0,003 à 0,004 pour un décor profond ou une
  inscription loin derrière le sujet ; 0,006 à 0,009 pour un gros plan sur un objet. Un texte à lire doit rester net : vérifie-le sur `still-*.jpg`.
- `samples: 32` quand des objets détaillés passent vite (sinon ils se répètent en échos) ; préfère aussi des mouvements un peu plus lents.
- Les options `blur` et `dof` sont sans effet ici.

Outils (`engine/studio/`) :
- `fx.js` : `softbox(PRESETS…)` (éclairage et reflets), `beams()` (faisceaux), `swarm(geo, matière, n, place)` (milliers d'objets), `sparks(n, move)` (étincelles).
- `coins.js` : `struckCoin(rayon, épaisseur)` → pièces frappées en relief. Le même principe (relief et gravures dessinés sur un canvas, en `bumpMap`)
  vaut pour toute matière : c'est ce détail qui fait la différence, plus que le nombre d'échantillons.
- `physics.js` : `await rain({...})` simulation d'objets qui tombent et s'empilent (exemple : `episodes/essai-plaque/scenes.js`).
- `ocean.js` : `seabed()` (fond marin en relief, `userData.height(x, z)` pour y poser des objets), `caustics(matière)` (soleil à travers l'eau), `marineSnow()`, `godRays()`,
  `water()` (houle, `userData.height(x, z, t)` pour faire flotter), `duskSky()` (ciel de crépuscule au large), `cable(points)` (câble parcouru d'impulsions lumineuses, forme modifiable
  avec `userData.set`), `shark()`. Exemple : `episodes/2026-12-15-midi-cables-sous-marins/`.
- `sdf.js` : `sdfMesh(f, boîte, résolution, { uv })` transforme une fonction de distance (`capsule`, `ellipsoid`, `roundBox`, unions lissées `smin`) en maillage lisse : mains, moufles, aliments.
  Exemples (doigt à empreinte, main, moufle en laine, saucisse, tricot géant, neige, vapeur, arcs électriques) : `episodes/2026-12-15-soir-saucisse-ecran/objets.js`.
- `corps.js` : `await simule({ corps, fixes, dur })` physique Rapier générale (boîtes ou éclats convexes, naissance différée) : casse, dominos, avalanche. Exemple : `episodes/2026-12-16-midi-cdiscount-mot-de-passe/` (cadenas en éclats, portes, coffre, robots en essaim).
- `coins.js` accepte `signe: "€"`. Tirelire en porcelaine (entière, éclats épais, fissures ou kintsugi), combiné rouge et cordon, balance, façade de banque, plaques gravées : `episodes/2026-12-16-soir-faux-conseiller/objets.js`.
- Grillage troué, hameçon, affiches et tirages photo, éclats d'une photo crevée (`eclatsPhoto`), chiot à collier ou médaille (`toutou`), chiot en cubes (`cubes`), niche, caisse enregistreuse, palmier, quartier-jouet, lumière de plein jour sans dominante orange (`JOUR`) : `episodes/2026-12-17-soir-photo-chien-ia/objets.js`.
- Console à visage de diodes (humeurs), manette, porte-prix et étiquettes, carton éclatable, barrettes de mémoire, rayonnages, sapin, voiture-jouet, monstre-serveur à mâchoire (`glouton`) : `episodes/2026-12-18-midi-ps5-vaut-de-l-or/objets.js`. Un écran redessiné doit passer après la mise en scène (`s.fin` dans son `scenes.js`), sinon deux visages se superposent.
- Figurines expressives (`figurine`, humeurs, bras, version clone), pièce montée en deux moitiés, robot pâtissier (`batteur`), affiche qui se décolle, pop-corn, clap géant, ville en biscuit, cœur dodu : `episodes/2026-12-18-soir-ia-te-largue/objets.js` ; `jets()` (projections balistiques avec ralenti, sans Rapier) dans son `scenes.js`. Un métal (`metalness: 1`) reflète le fond sombre du softbox et devient noir : rester vers 0,5.
- Ampoule-œil à paupières (`oeil`, `foule` en instances), haie et guirlande qui écrit des mots (`haie`, `lettres`, `guirlande`), maison à toit ouvrant (`maison`, `versant`, `posesToit`), clé géante, cadenas, bouilloire de verre, nain de jardin, pions, gant de boxe : `episodes/2026-12-19-midi-lampes-je-te-vois/objets.js` ; tuyau vivant et village aux toits qui sautent (puis rejoué à l'envers) dans son `scenes.js`.
- `outils.js` : socle commun des épisodes récents, à importer au lieu de le recopier : `scene()` (plans larges, `s.fin`), `jour(haut, bas, …)` (réglages de plein jour clair : pour le look premium, préfère les réglages de « Rendu poussé » avec un preset sombre, `sky` bas et base `'#05060c'`), `sol`, `ralenti`, `secousse`, `jets`, `etinc`, `poussiere`, `saut`, `rebond`, `hz`.
- Pouce à pattes (`pouce`, humeurs, bras, marche, foule en instances), téléphone à pattes (`tel`), cartes vidéo dessinées (`cartes`), ruban-montagnes russes (dans son `scenes.js`), machine à rouleaux, piliers « pause », réveil, pièce gravée (`piece`), palmier, transat, lit : `episodes/2026-12-19-soir-amende-ton-pouce/objets.js`. Un personnage allongé à bout coloré peut prêter à confusion : garder une silhouette trapue et carrée.
- Horlogerie noire : roues dentées et mouvement de montre (`roue`, `mouvement`), enveloppe laquée à sceau de cire qui s'ouvre (`enveloppe`, `nuee` en instances), gemme en cœur, afficheur à volets (`volets`), porte de coffre, rouleaux de broyeur, cadran et ses éclats, écran de messagerie (`chat`), éclairage sombre à liseré rouge (`RUBIS`) : `episodes/2026-12-20-midi-je-t-aime-programme/objets.js`. Dans `softbox`, l'azimut 90 est du côté caméra (+z) : un panneau coloré à 90 teinte toutes les faces, le mettre vers 0 ou 180 pour un liseré.
- Papiers et contrôle : passeport qui s'ouvre (`passeport`, `nuee` en instances), copie de carte d'identité à filigrane progressif (`carte`, `pointe`), silhouette anonyme, buste lisse entier ou en bagues avec bande de scanner (`buste`, uniformes `y`, `force`, `grille`), objectif à iris (`objectif`), cryptex, tampon et son encre (`tampon`, `ancre`), logo SVG extrudé (`logo`), éclairage sombre à liseré cyan (`GIVRE`) : `episodes/2026-12-20-soir-qui-a-ton-passeport/objets.js`. Papier clair sous clé dure : assombrir la matière (`color: '#a3adb8'`), sinon il brûle.
- Carte bancaire de titane (recto gravé, verso, chiffres qui rougeoient, double lumineux, éclats qui se recomposent), porte-cartes de cuir cousu, dalles de code à deux faces, terminal de paiement et ticket qui se déroule, colis, bouton d'armoire : `episodes/2026-12-22-midi-carte-dans-son-telephone/objets.js`. Une lampe ponctuelle placée devant un écran ou une laque y laisse un point blanc : la décaler de 5 m sur le côté.
- `fusionne(groupe)` (`outils.js`) : fond un objet très détaillé et immobile (baies de serveurs) en quelques maillages. Dix `serverRack` non fondues + miroir font perdre le contexte WebGL en rendu poussé : images NOIRES sans erreur (vu le 20 décembre ; `--rapide` ne le montre pas). Toujours vérifier chaque plan en rendu poussé.
- `rng(graine)` : deux graines voisines donnent des premières valeurs presque égales (objets en tas) ; disperser la graine pour un hasard par objet.
- `engine/apercu.mjs <slug> plan:seconde,plan:seconde… sortie.jpg [--rapide]` : planche d'instants précis, plus rapide que `--stills`.
- Tout nouvel outil utile s'ajoute ici.

## Vérifier
`node engine/render.mjs <slug> --stills` écrit `out/<slug>/storyboard.jpg` (début, milieu, fin de chaque plan) ; `--only=prix,cta` pour quelques plans.
La durée affichée est celle d'une image : en rendu poussé compte 10 à 30 s ici ; au-delà de 60 s, allège (moins d'objets qui projettent des ombres,
un seul miroir, instances). Les images finales sont calculées sur des machines distantes (`engine/distant.sh`, voir ROUTINE.md).
