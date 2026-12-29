# Style « marionnettes » : mode d'emploi

Demandé puis validé par Nicolas le 24 décembre 2026 (« c'est excellent », pour toutes les vidéos) : marionnettes 2D découpées (« chibi cutout ») dans des décors 3D peints.
**Depuis le 29 décembre 2026 (Nicolas) : des légendes qui font peur, avec une ambiance glaçante dans chaque vidéo.** La grammaire et la fabrication ci-dessous restent ; tout se tourne la nuit (voir « Épouvante »). Modèle : `episodes/2026-12-30-midi-visage/`.
**On reprend un style, jamais les personnages ni les images d'un autre compte** : tous les personnages, décors et objets sont les nôtres. Aucun personnage connu, aucune personne réelle, aucun logo.
Modèle de la grammaire d'origine : `episodes/2026-12-24-pilote-place-douze/` (`episode.json`, `fiches.js`, `scenes.js`).

## La grammaire (relevée image par image sur la référence)
- **Un plan-séquence** : la caméra ne coupe presque jamais. Elle glisse, fonce, s'arrête, repart. Une coupe franche au plus par minute (cachée dans un filé).
- **Portiques à panneau** : on change de lieu ou d'époque en passant sous une pancarte en bois (« UN MOIS PLUS TÔT », « LE LENDEMAIN », nom du lieu). On voit déjà le lieu suivant à travers. Un toutes les 6 à 10 s.
- **Personnages** : tête 35 % de la hauteur, contour prune épais, liseré clair, grands yeux, expressions franches. Peu de mouvements : bras, tête, marche sur place. **Demi-tour « papier »** (`angle`) pour révéler quelqu'un.
- **Une phrase = une image** : 2 à 3 s par cadrage, alterner large (tout le décor), moyen (deux personnages), gros plan (visage, objet, mot écrit).
- **Le texte vit dans le décor** : pancarte, porte, papier, facture, numéro au sol. À l'écran, seulement les sous-titres (Outfit blanc, contour sombre, y = 1335).
- **Lumière qui raconte** : `jour` (frais), `matin` (rose et or), `soir` (violet et fenêtres jaunes). `L.nuit(t)` fait passer une nuit en accéléré, `L.flash(t)` un éclair.

## Fabrication
    sh setup.sh                                                    # installe aussi la police Outfit
    ELEVENLABS_API_KEY=... python3 engine/marionnettes/voix.py <slug>   # ou --prise=voix.mp3 --mots=mots.json (prise du connecteur ElevenLabs + transcription minutée)
    python3 engine/marionnettes/controle.py <slug> --decors        # décors neufs ? à passer AVANT la première planche
    node engine/marionnettes/rendu.mjs <slug> --planche=0.75       # REGARDE toutes les out/<slug>/planche-N.jpg
    node engine/marionnettes/rendu.mjs <slug> --a=8.4,26.5 --qualite=1  # instants précis (out/<slug>/instants.jpg)
    python3 engine/marionnettes/son.py <slug>                      # après --planche (il lit infos.json : lieux et bruitages)
    node engine/marionnettes/rendu.mjs <slug>                      # vidéo finale : environ 30 min pour 70 s sur 2 cœurs (en arrière-plan, délai 7200000)
    python3 engine/marionnettes/controle.py <slug>                 # REGARDE out/<slug>/controle.jpg

## episode.json
`"style": "marionnettes"`, `slug`, `histoire` (source, lien, `verifiee`, ce qui est `invente`), `title`, `caption`, `sources`, `texte` (liste de paragraphes), `actes` (musique).
- `texte` : `12{douze}` affiché{prononcé} · `[calm]` jeu de la voix, jamais affiché · `|` coupe de sous-titre imposée. Un paragraphe = un lieu ou un moment.
- `actes` : `[[seconde, humeur], …]` avec `malice` (défaut), `tension` (tic-tac), `course` (double tempo), `sourire` (majeur), `silence` (juste avant ou après un choc).

## fiches.js (qui est qui)
- Tête : `peau`, `yeux`, `cheveux`, `coiffure` (`long`, `carre`, `queue`, `boucle`, `chignon` ; `ebouriffe`, `court`, `coiffe`, `chauve`, `casquette`), `barbe` (`courte`, `bouc`, `pleine`), `moustache`, `lunettes`, `femme`, `age` (0 à 1 : rides), `machoire`, `carrure`, `voile: true` (mariée, avec diadème).
- Tenue : `hautType` = `sweat`, `tshirt` (`motif`), `chemise` (`rayures`), `blouson`, `cardigan`, `costume` (`cravate`, `noeud`, `fleur`), `robe` (`dentelle`, `ceinture`, `collier`), `peignoir`, `blouse` (médecin), `combinaison` ; `haut`, `dessous`, `bas` ; `jupe` = `longue`, `mi`, `courte` ; `brasNus` (robes), `manchesCourtes` ; `carreaux` ; `chaussures` (`basket`, `ville`, `pantoufle`).
- Exemples prêts à copier : `episodes/essai-lieux/scenes.js` (mariée, marié, maîtresse, médecin, veuf). Une couleur forte par personnage, reconnaissable de dos.
Varie peaux, âges et allures ; le « méchant » de l'histoire n'est jamais désigné par une origine.

## scenes.js (la mise en scène)
- `mot('soulève')`, `mot('bail', 2)` : instant où le mot (sa n-ième apparition) est prononcé. **Tout se cale là-dessus.**
- `L.perso(FICHE, { x, z })` puis, dans `L.quand((t) => …)` : `p.va(x, z)`, `p.angle` (0 face, π dos), `p.visible`, `p.y`, `p.pose = { humeur, g, d, tete, regard, tourne, marche: t * 2, course, parle, sueur }`.
- `humeur` : neutre, content, ravi, narquois, colere, crie, inquiet, panique, surpris, blase, severe, attentif, honteux.
- **Bras** : `g` et `d` = gauche et droite de l'image, `a: [épaule, coude]` en degrés. Épaule 0 = le long du corps, 90 = à l'horizontale, 180 = en l'air. L'avant-bras part à (épaule − coude) : 180 = vers le haut, 90 = vers l'extérieur, −90 = devant le ventre.
  Poses vérifiées : main sur la hanche `[36, 84]` · bras croisés `[24, 112]` (les deux) · haussement d'épaules `[36, -78]` main ouverte · mains en l'air `[116, -58]` · victoire `[138, -24]` · index levé `[45, -120]` main `index` · montrer au loin `[92, 4]` index · téléphone à l'oreille `[108, -84]` · lire `[26, 134]` + papier · brandir un papier `[112, -52]`, `oy: 36`.
- `tient` : `papier` (`titre`, ou `gros: '150 $'`), `lettre`, `test` (ADN), `enveloppe`, `photo` (de couple), `carte`, `telephone`, `ordinateur` (`mot`), `bague`, `bouquet`, `collier` (`mot`), `valise` (bras le long du corps, `oy: 20`), `verre`, `micro` (`oy: 24`), `cafe`, `carton`, `cles` ; réglages `ox`, `oy`, `orot`, `oech`. Nouvel objet : une fonction de plus dans `OBJETS` (`perso.js`).
- `film.relier(A, [x, z], B, [x, z], 'TEXTE')` pose le portique (sortie de A, entrée de B). Le placer hors champ (|x| ≥ 4,5 sur un parking), entrée du lieu suivant vers z = 8,5 (extérieur) ou 4,6 (pièce). Texte court : 17 caractères au plus.
- Caméra : `cam(L, [t, [x, y, z], [vise], { coupe }], …)`. Repères : à la distance d, on voit 0,39 d en largeur et 0,69 d en hauteur ; gros plan d = 2,4 ; personnage en pied d = 4 ; deux personnages d = 5 ; voiture entière d = 10. Hauteur d'œil 1,55.
  Deux clés ne doivent jamais avoir le même instant (la fin d'un lieu et une `coupe`, par exemple) : décaler de 0,01 s.
- `film.choc(t, force)` secoue la caméra. `film.sons.push(['porte', t])` : papier, tape, toc, voiture, treuil, ferraille, pas, pointe, photo, porte, fermer, joie ; coups graves `claque`, `tampon`, `pose` (5 au plus, 4 s d'écart).

## Épouvante (toutes les vidéos)
Modèle à lire en entier : `episodes/2026-12-30-midi-visage/` (`episode.json`, `fiches.js`, `decors.js`, `scenes.js`).

### Lieux (`epouvante.js`)
- `exterieurNuit(film, nom, { sol, brume })` : ciel chargé, brouillard, lumière froide. `pieceNoire(film, nom, { mur, sol })` : pièce presque noire, puis `interieur(L)`.
- `lune(x, y, z, r)` · `brume(L, { z, y, h, a, v })` (2 ou 3 nappes à des profondeurs différentes) · `arbreMort(h, x, z, graine)` · `saule(…)` · `roseaux(x, z, …)` · `eau(L, w, d, x, z, { reflet })` · `flaque(x, z, r, couleur, a)`.
- Lumières : `porterLanterne(L, x, y, z, { c, texte })` puis `g.userData.force = 0` pour l'éteindre · `vacille(t)` · `feuxFollets(L, [[x, y, z], …])`.
- Présences : `silhouette(x, z, { h })` (la faire approcher avec la caméra, la faire disparaître en 0,1 s) · `yeux(x, y, z, { c })` (`userData.cligne(t)`) · `spectre(perso, { a, flotte, halo })`.
- Les marionnettes ne reçoivent pas la lumière de la scène : pour les assombrir, `p.teinte = new THREE.Color(…)` et `nuit` dans `film.reglages` (voir la lanterne qui s'éteint du modèle).

### Visages et costumes d'épouvante
- Sur la fiche ou le perso : `sansVisage`, `efface` (0 à 1 : les traits s'effacent), `orbites` (yeux vides), `crane`, `bouche: 'gouffre'` (dans la pose), `sansJambes`, `manchesAmples`, `p.manche` (0 à 1 : la manche levée devant le visage). Vue de dos, mettre le bras devant le visage en `derriere: true`.
- Tenues `kimono`, `linceul`, `cape` ; coiffures `rideau` (cheveux devant), `shimada`, `chonmage`, `bandeau`, `capuche`, `feutre`, `kasa` ; objets `lanterne`, `faux`, `bol`.

### Image
`film.reglages = (t, L) => ({ peur: 1, nuit, effroi, flash, ouv: 1, chaud: L.chaud || 0 })` : `peur` désature à froid, vignette et grain ; `effroi` (0 à 1,4) dédouble les couleurs sur un choc ; `flash` court (0,4) à l'apparition ; `film.choc(t)`.
Pour un choc : la caméra s'approche lentement, `montee` à (choc − 1,55), puis `apparition` + `effroi` + `flash` + `choc`.

### Son
- `episode.json` : `"ambiance"` = `vent`, `marais`, `pluie`, `foret` ou `maison` (lit sonore, réverbération de crypte, voix égalisée pour les chuchotements, musique d'horreur).
- `actes` : secondes ou mots (`"Tu"`, `"mot:2"`, `"visage-0.04"`), humeurs `glace` (défaut), `rampe` (ça monte), `fuite`, `effroi`, `silence`.
- Bruitages `film.sons.push([nom, t, durée])` : `coeur`, `grincement`, `murmure`, `sanglot`, `glas`, `hurlement`, `goutte`, `chaine`, `frappe`, `souffle_froid`, `chouette`, `roue`, `pas_lents`, `montee` ; lourds : `apparition`, `violons` (5 coups lourds au plus, 4 s d'écart).

### À vérifier
Jamais d'écran noir : on doit toujours voir qui fait quoi (`controle.py` : clarté médiane entre 18 et 105). Jamais de gore. La première image bouge et intrigue ; la dernière frappe.

## Décors : toujours neufs
**Chaque vidéo dessine ses propres lieux dans `episodes/<slug>/decors.js`** (règle de Nicolas, 24 décembre 2026). Modèle à lire : `episodes/essai-decor-neuf/decors.js` (studio sous les toits, quai de gare, laverie de nuit), planche : `node engine/marionnettes/rendu.mjs essai-decor-neuf --a=0.5,1.5,2.5`, avec un `mots.json` vide de 3 s. Ces trois lieux non plus ne se réutilisent pas.
- Une fonction exportée par lieu : `export function quaiDeGare(film, nom, options) { … return L; }`. `scenes.js` les importe par `./decors.js`.
- Intérieur : `piece(film, nom, 'jour'|'soir'|'nuit', { mur, papier, sol, solTeinte, plinthe, boiserie })` donne sol, murs et lumière (x de -2,2 à 4, mur du fond z = -3) ; finir par `interieur(L)`. Extérieur : `film.lieu({ nom, ...HEURES.matin, brume })` ou `dehors(…)`.
- Pièces détachées de `lieux.js` : `piece, dehors, tableau, couple, paysage, lampe, tableRonde, chaise, guirlande, fleurs, figurants, cyl, boule, grp, bois, uni, lum, TR` ; de `decors.js` : `interieur, fenetre, lampadaire, panneauPoteau, marquage, HEURES` ; de `monde.js` : `boite, plaque, sol, toile, plat, tache, lueur, decoupe, mat, matiere`. `plaque(w, h, m, x, y, z)` : y est le BAS.
- Largeur visible à la caméra habituelle (z = 4,4 à 5,8) : 2,5 m seulement. Un texte ou un objet clé fait 1,4 m (premier plan) à 2,1 m (mur du fond) au plus, sinon il est coupé.
- Dessin au contour `TR` sur les toiles, objets simples en volumes, 3 plans de profondeur (devant, personnages, fond), un objet qui bouge (`L.quand((t) => …)`).
- `controle.py <slug> --decors` : lieux tout faits interdits, 3 lieux au moins, moins de 72 % de ressemblance de construction avec tous les lieux déjà faits (couleurs et tailles ne comptent pas).

## Lieux déjà faits (à regarder, pas à reprendre)
`parking(film, nom, heure)` (places 11-12-13, x = ±4,93), `palier` (porte qui s'ouvre, `L.porte.rotation.y`), `bureau` (comptoir, casiers, affiche), `escalier` (`L.marche(z)` donne la hauteur). Objets : `panneauPoteau`, `marquage`, `fenetre`, `lampadaire`, `porteImmeuble`, `decoupe('arbre'|'arbre2'|'arbre3'|'buisson'|'plante')`.
Véhicules : `new Vehicule({ type: 'suv'|'citadine'|'depanneuse', couleur, teinte: L.teinte, lisere: L.lisere })`.
`lieux.js` (tous vus et validés, planche : `node engine/marionnettes/rendu.mjs essai-lieux --a=0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5`, avec un `mots.json` vide de 8 s) :
`salon(film, nom, 'jour'|'soir'|'nuit', { canape, mur, papier, photo })` (télé : `L.ecran.redessine((c, w, h) => …)`, 480 × 270) · `chambre(…, { hotel: 'CHAMBRE 214' })` · `cuisine` · `restaurant(…, { enseigne })` (dîneurs derrière la table : z = -0,9) · `ceremonie(film, nom, 'jour'|'matin'|'soir')` (mariés z = -2,4 et y = 0,16, invités de dos z = 0 à 3) · `salleFete(…, { banderole, gateau })` (convives z = -1,9 derrière la table) · `cabinet(…, { plaque, croix })` · `eglise(…, { tombe: 'NOM|dates' })`.
`figurants(L, [[x, z, { dos, pose }], …], { chic, graine })` peuple un fond. Pièces : entrée [0.4, 4.6], sortie [3.9, 0.2] ; dehors : [0, 8.5] et [5.6, 1.4]. La caméra n'y dépasse pas z = 7.
Matières dans `matieres/` ; pour en ajouter : `matieres.json`, puis `matieres.mjs` et `matieres.py` (Poly Haven, CC0, filtre « peinture »).
Une pièce fermée doit passer par `interieur(L)` (sinon le plafond bloque la lumière). Prévoir du ciel ou du mur clair en haut du cadre.

## À vérifier à chaque fois
Panneau lu en entier à chaque portique ; aucun texte utile coupé par le bord ; personne d'important hors champ quand la voix en parle ; pas de clignement au milieu d'un gros plan clé ; mains lisibles (un index levé ne doit pas ressembler à un autre doigt) ; rien d'important sous le sous-titre ni sous y 1450.
