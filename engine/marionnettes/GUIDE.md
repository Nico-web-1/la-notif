# Style « marionnettes » : mode d'emploi

Demandé par Nicolas le 24 décembre 2026 : marionnettes 2D découpées (« chibi cutout ») dans des décors 3D peints, pour raconter des histoires trouvées sur Reddit.
**On reprend un style, jamais les personnages ni les images d'un autre compte** : tous les personnages, décors et objets sont les nôtres. Aucun personnage connu, aucune personne réelle, aucun logo.
Modèle complet, à lire en entier avant d'écrire : `episodes/2026-12-24-pilote-place-douze/` (`episode.json`, `fiches.js`, `scenes.js`).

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
`peau`, `yeux`, `cheveux`, `coiffure` (`ebouriffe`, `court`, `chignon`, `casquette`), `barbe` (`courte`, `bouc`), `moustache`, `lunettes`, `femme`, `age` (0 à 1 : rides), `machoire`, `carrure`,
`hautType` (`sweat`, `blouson`, `cardigan`, `combinaison`) + `haut`, `dessous`, `bas`, `jupe`, `carreaux`, `chaussures` (`basket`, `ville`, `pantoufle`). Une couleur forte par personnage, reconnaissable de dos.
Varie peaux, âges et allures ; le « méchant » de l'histoire n'est jamais désigné par une origine.

## scenes.js (la mise en scène)
- `mot('soulève')`, `mot('bail', 2)` : instant où le mot (sa n-ième apparition) est prononcé. **Tout se cale là-dessus.**
- `L.perso(FICHE, { x, z })` puis, dans `L.quand((t) => …)` : `p.va(x, z)`, `p.angle` (0 face, π dos), `p.visible`, `p.y`, `p.pose = { humeur, g, d, tete, regard, tourne, marche: t * 2, course, parle, sueur }`.
- `humeur` : neutre, content, ravi, narquois, colere, crie, inquiet, panique, surpris, blase, severe, attentif, honteux.
- **Bras** : `g` et `d` = gauche et droite de l'image, `a: [épaule, coude]` en degrés. Épaule 0 = le long du corps, 90 = à l'horizontale, 180 = en l'air. L'avant-bras part à (épaule − coude) : 180 = vers le haut, 90 = vers l'extérieur, −90 = devant le ventre.
  Poses vérifiées : main sur la hanche `[36, 84]` · bras croisés `[24, 112]` (les deux) · haussement d'épaules `[36, -78]` main ouverte · mains en l'air `[116, -58]` · victoire `[138, -24]` · index levé `[45, -120]` main `index` · montrer au loin `[92, 4]` index · téléphone à l'oreille `[108, -84]` · lire `[26, 134]` + papier · brandir un papier `[112, -52]`, `oy: 36`.
- `tient` : `papier` (`titre`, ou `gros: '150 $'`), `carte`, `telephone`, `cafe`, `carton`, `cles` ; réglages `ox`, `oy`, `orot`, `oech`. Nouvel objet : une fonction de plus dans `OBJETS` (`perso.js`).
- `film.relier(A, [x, z], B, [x, z], 'TEXTE')` pose le portique (sortie de A, entrée de B). Le placer hors champ (|x| ≥ 4,5 sur un parking), entrée du lieu suivant vers z = 8,5 (extérieur) ou 4,6 (pièce). Texte court : 17 caractères au plus.
- Caméra : `cam(L, [t, [x, y, z], [vise], { coupe }], …)`. Repères : à la distance d, on voit 0,39 d en largeur et 0,69 d en hauteur ; gros plan d = 2,4 ; personnage en pied d = 4 ; deux personnages d = 5 ; voiture entière d = 10. Hauteur d'œil 1,55.
  Deux clés ne doivent jamais avoir le même instant (la fin d'un lieu et une `coupe`, par exemple) : décaler de 0,01 s.
- `film.choc(t, force)` secoue la caméra. `film.sons.push(['porte', t])` : papier, tape, toc, voiture, treuil, ferraille, pas, pointe, photo, porte, fermer, joie ; coups graves `claque`, `tampon`, `pose` (5 au plus, 4 s d'écart).

## Décors prêts
`parking(film, nom, heure)` (places 11-12-13, x = ±4,93), `palier` (porte qui s'ouvre, `L.porte.rotation.y`), `bureau` (comptoir, casiers, affiche), `escalier` (`L.marche(z)` donne la hauteur). Objets : `panneauPoteau`, `marquage`, `fenetre`, `lampadaire`, `porteImmeuble`, `decoupe('arbre'|'arbre2'|'arbre3'|'buisson'|'plante')`.
Véhicules : `new Vehicule({ type: 'suv'|'citadine'|'depanneuse', couleur, teinte: L.teinte, lisere: L.lisere })`.
**Un lieu manque (salon, cuisine, restaurant, mairie, avion…) : ajoute une fonction dans `decors.js`**, sur le modèle de `bureau`. Matières dans `matieres/` ; pour en ajouter : `matieres.json`, puis `matieres.mjs` et `matieres.py` (Poly Haven, CC0, filtre « peinture »).
Une pièce fermée doit passer par `interieur(L)` (sinon le plafond bloque la lumière). Prévoir du ciel ou du mur clair en haut du cadre.

## À vérifier à chaque fois
Panneau lu en entier à chaque portique ; aucun texte utile coupé par le bord ; personne d'important hors champ quand la voix en parle ; pas de clignement au milieu d'un gros plan clé ; mains lisibles (un index levé ne doit pas ressembler à un autre doigt) ; rien d'important sous le sous-titre ni sous y 1450.
