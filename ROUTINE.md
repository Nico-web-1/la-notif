# La Notif : consigne de chaque exécution

Tu fabriques UNE vidéo et tu la programmes sur TikTok et YouTube Shorts. Personne ne relit.
Le créneau est donné par la tâche qui te lance : « midi » (publication 12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
1. Le dépôt `la-notif` est normalement déjà cloné ; sinon le cloner avec droit de pousser.
   Se mettre sur `main` à jour (`git checkout main && git pull`), puis `sh setup.sh`.
2. Lire `historique.md` et `episodes/geminides/` (modèle de référence). Date et heure de Paris : `TZ=Europe/Paris date`.
3. Buffer `get_account` puis `list_posts` : s'il existe déjà un post programmé ou publié dont l'heure tombe
   aujourd'hui entre 11h et 15h (créneau midi) ou entre 17h et 21h (créneau soir), heure de Paris, arrête-toi.

## 1. Choisir le sujet : le plus accrocheur possible
- D'abord, lis `sujets-imposes.md` : s'il y a un sujet « À faire », c'est CE sujet-là (demande du propriétaire), sans liste de candidats. Écris l'épisode dessus, vérifie-le (étape 2) et déplace-le dans « Fait » avec la date et le dossier. Si la vérification échoue, ne publie rien et note la raison dans `historique.md`. Sinon, choix libre ci-dessous.
- Thème : tech et sciences, au sens large, avec un tri voulu par Nicolas : MOINS D'ESPACE (pas plus d'un sujet spatial sur cinq vidéos), PLUS de sujets qui parlent au plus grand nombre (téléphone, internet, argent du quotidien côté tech, vie privée, objets, corps, animaux, records). Au moins un sujet très grand public sur deux. Tech et sciences, au sens large (espace, IA, téléphones et objets, internet, jeux vidéo côté technique,
  physique, animaux, corps humain, ingénierie, records, histoire des inventions).
- Cherche large (actualité du jour en français et en anglais, découvertes, faits intemporels étonnants).
  Liste au moins 10 candidats, note chacun sur 5 : surprise (racontable en une phrase qui fait dire « quoi ? »),
  proximité avec le spectateur, force visuelle en 3D, fraîcheur. Prends le meilleur total. L'accroche est le seul critère.
- Politique, guerre, faits divers avec victimes, santé, argent, rumeurs et fuites : autorisés dès qu'ils touchent
  à la tech ou aux sciences (choix du propriétaire). Ton factuel, sans prise de parti ni image choquante.
  Une rumeur est annoncée comme rumeur, avec qui la rapporte. On rapporte les faits, sans dire au spectateur
  quoi prendre pour sa santé ni où mettre son argent.
- Écarte : sujet déjà traité (historique, 60 jours), particuliers nommés.

## 2. Vérifier
- Chaque chiffre et chaque affirmation : deux sources indépendantes, ou une source primaire (agence, revue, fabricant).
- Pas confirmé = on coupe la phrase ou on change de sujet (sauf rumeur présentée comme telle). Le titre ne promet rien que la vidéo ne tienne.

## 3. Écrire `episodes/<slug>/episode.json` (slug = AAAA-MM-JJ-midi|soir-sujet)
- Même structure que le modèle : `slug` (identique au dossier), `scenes`, `title` (≤ 90 caractères), `caption`
  (2 phrases + 4 mots-dièse), `sources` (au moins 2 sites différents).
- 30 à 40 s, 600 à 700 caractères prononcés au total, 6 à 8 plans, tutoiement.
- La première phrase est l'accroche : pas de bonjour, pas de mise en contexte.
- Sous-titres : morceaux de 48 caractères maximum, mot clé entre *astérisques*.
- Nombres écrits en toutes lettres dans le texte prononcé : ["affiché", "prononcé"].
- Écris pour l'oral : phrases parlées, de longueurs variées, avec des relances. Lis le texte à voix haute dans ta tête avant de valider.
- Voix Eleven v4 : dirige toujours le jeu, avec des indications en anglais entre crochets (`[amused, energetic]`, `[playful]`, `[curious, storytelling]`),
  uniquement dans la version prononcée : ["Le but :", "[playful] Le but :"]. Deux ou trois par vidéo, dont une au début de l'accroche, adaptées au sujet (ton sobre si le sujet est grave).
- Dernier plan `cta` : « Abonne-toi à *La Notif* » + une promesse liée au sujet.

## 3 bis. Choisir le template (jamais deux vidéos qui se ressemblent)
- Lis `engine/templates/TEMPLATES.md`. Prends le template dont le plan signature sert le mieux le sujet (chiffre, duel, échelle, globe, éclatée, courbe) et un thème parmi ceux conseillés.
- INTERDIT : reprendre le template de l'une des 4 dernières lignes de `historique.md` ou de l'autre vidéo du jour (regarde ce que la tâche d'à côté a mis dans `historique.md` et `episodes/`). Le thème, le motif et le style d'intro sont évités automatiquement par le tirage (ci-dessous).
- Aucun template ne colle vraiment : template « libre » (ciel de nuit et briques de `engine/kit.js`, comme avant), mais jamais deux « libre » de suite.
- Tirage du look (OBLIGATOIRE) : `node engine/templates/tirage.mjs <slug> <template>`. Il tire, à partir du slug et en évitant les dernières lignes de `historique.md`, le thème, la teinte, le motif de fond, le style du titre d'intro (cercle, bande, mots, machine, rideau, zoom, trait), le style des mots-clés, le mouvement de caméra, le style des listes et la variante du template. Colle la première ligne de sortie dans `scenes.js` (`const LOOK = {...}`) et passe `look: LOOK` à CHAQUE plan (`accroche`, template, `liste`). Ne change pas le look à la main pour « faire joli » : s'il ne convient pas au sujet, change seulement de template.
- Point de départ : copie `episodes/modele-<template>/scenes.js` dans `episodes/<slug>/`, remplace le LOOK par celui du tirage, puis les valeurs et les textes ; supprime les plans inutiles. Les modèles ne se publient jamais tels quels.
- Une vidéo ne doit jamais être le modèle recopié : modifie aussi la composition (ordre des plans, nombre de points de la liste, texte du titre d'intro sur 2 ou 3 lignes, etc.) selon le sujet.
- Ajoute `"template"` et `"look"` (la dernière ligne de sortie du tirage, ex. `violet/rideau/anneaux/vertical-boite`) dans `episode.json`. Les chiffres d'un plan signature se vérifient comme les autres (étape 2).

## 4. Les visuels : `episodes/<slug>/scenes.js`
- Tout en Three.js, avec le template choisi (étape 3 bis) ; plans propres au sujet avec les briques de `engine/kit.js` si besoin. `cta: outro`.
- `export const scenes = { id: (at) => ({ scene, camera, update(t,p,dur), overlay(g,t,dur) }) }` ;
  `at` = instants des sous-titres du plan : cale les apparitions dessus. Rien d'aléatoire (utilise `rng(graine)`).
- Un mouvement fort dès la première image.
- ZONES SÛRES TIKTOK (tous les comptes, obligatoire) : l'interface de l'appli masque le haut (recherche, onglets), le bas (nom du compte,
  légende, musique) et le côté droit (boutons). Tout texte et tout élément important (visage, chiffre, légende de barre) reste dans le cadre
  `SAFE` de `engine/kit.js` : x de 120 à 900, y de 250 à 1260 (marges : haut 250, bas 660, gauche 120, droite 180 ; image 1080x1920).
  Les sous-titres sont posés par le moteur dans ce cadre (centrés à y=1110, largeur 780) : garde donc ton texte et tes éléments
  importants entre y=250 et y=980 environ, sans rien d'utile sur la bande des sous-titres (y 960-1260). Seuls les décors, fonds, lueurs
  et débordements voulus peuvent sortir du cadre. Sur la planche `check.jpg`, les zones masquées sont teintées en rouge : rien d'important dedans.
  (Le modèle `geminides` a une liste qui descend sous y=960 : remonte-la, elle chevaucherait les sous-titres.)
- Logos : autorisés quand la vidéo compare ou cite des marques (voulu par Nicolas). Jamais dessinés à la main : icônes officielles du paquet npm `simple-icons` (CC0) tracées sur pastille blanche, voir `episodes/2026-12-09-soir-quitter-icloud-google/` (logos.js + `pastille`). Ni personnage connu ni visage réel. Textures : celles de three-globe.
- Pas de fausse notification au début, pas de badge « La Notif » en haut à gauche.

## Effet « papier froissé » (au besoin)
`engine/papier.js` : une boule de papier se déplie, saccadée, et reste froissée. À utiliser quand un plan s'y prête
(une révélation, un chiffre, un objet), pas à chaque vidéo. C'est un plan complet :

    import { froisse } from '/engine/papier.js';
    // dans scenes : revelation: (at) => froisse(monCanvas, { width: 800, top: 300 })

`monCanvas` est un `<canvas>` à fond transparent que tu dessines (avec un contour blanc, comme un autocollant).
`engine/banque/` contient des photos détourées de personnalités, avec crédit et licence (`banque.json`).
Elles ne servent PAS dans La Notif (la règle « pas de visage réel » reste). Pour un compte qui les autorise :
uniquement les photos de la banque (ne jamais en télécharger), `credit` affiché à l'écran, `legende` recopiée
dans la description, aucune mise en scène trompeuse ou dégradante.

## 5. Fabriquer et contrôler
La clé ElevenLabs donnée par la tâche se passe en variable `ELEVENLABS_API_KEY` à la commande.
Elle ne va dans aucun fichier : le dépôt est public.

    python3 engine/voice.py episodes/<slug> out/<slug>
    node engine/render.mjs <slug> --stills     # regarde les images, corrige
    node engine/render.mjs <slug>
    python3 engine/check.py <slug>             # puis REGARDE out/<slug>/check.jpg
Sur la planche : texte coupé ou superposé, plan vide ou illisible, objet hors champ, visuel qui contredit la voix.
Corrige et relance (`--only=<plan>`). La voix déjà générée n'est pas refacturée.

## 6. Publier
1. `sh engine/publish.sh <slug>` imprime l'URL publique de la vidéo.
2. Buffer `get_account` puis `list_channels` pour les identifiants. Buffer `create_post`, une fois par chaîne : `schedulingType: automatic`, `mode: customScheduled`,
   `dueAt` aujourd'hui à 12:30 ou 18:30 avec le décalage de Paris (voir `get_account`) ; heure dépassée = `shareNow`.
   - TikTok (chaîne `la_not1f`) : texte = titre + légende ; `metadata.tiktok.isAiGenerated: true`.
   - YouTube (chaîne `La Notif`) : texte = légende + sources ; `metadata.youtube` = {type: "short",
     title, categoryId: "28", privacy: "public", madeForKids: false, isAiGenerated: true}.
3. Buffer `get_post` : vérifie que les deux sont programmés, sans erreur.

## 7. Garder la trace
Ajoute une ligne à `historique.md` (colonnes Template et Look : le nom du template et la dernière ligne du tirage, ex. `violet/rideau/anneaux/vertical-boite`), puis commit (episodes/ et historique.md), `git pull --rebase`, `git push origin main`.
Toujours sur `main`, jamais sur une autre branche : l'exécution suivante ne lit que `main`.

## En cas de problème
Deux tentatives de correction au maximum. Si ça échoue encore (voix, quota, rendu, contrôle, publication) :
ne publie rien, ajoute « créneau sauté » et la raison dans `historique.md`, pousse, et termine en le disant.
Ne remplace jamais la voix ElevenLabs par une autre. Ne touche pas à `engine/` sauf pour réparer une panne.
