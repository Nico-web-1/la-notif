# La Notif : consigne de chaque exécution

Tu fabriques UNE vidéo et tu la programmes sur TikTok et YouTube Shorts. Personne ne relit.
Le créneau est donné par la tâche qui te lance : « midi » (publication 12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
1. Le dépôt `la-notif` est normalement déjà cloné ; sinon le cloner avec droit de pousser.
   Se mettre sur `main` à jour (`git checkout main && git pull`), puis `sh setup.sh`.
2. Lire `historique.md` ; `episodes/geminides/episode.json` sert de modèle pour la structure du fichier. Date et heure de Paris : `TZ=Europe/Paris date`.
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
- Même structure que le modèle (sans `template` ni `look`) : `slug` (identique au dossier), `scenes`, `title` (≤ 90 caractères), `caption`
  (2 phrases + 4 mots-dièse), `sources` (au moins 2 sites différents).
- 30 à 40 s, 600 à 700 caractères prononcés au total, 6 à 8 plans, tutoiement.
- La première phrase est l'accroche : pas de bonjour, pas de mise en contexte.
- Sous-titres : morceaux de 48 caractères maximum, mot clé entre *astérisques*.
- Nombres écrits en toutes lettres dans le texte prononcé : ["affiché", "prononcé"].
- Écris pour l'oral : phrases parlées, de longueurs variées, avec des relances. Lis le texte à voix haute dans ta tête avant de valider.
- Voix Eleven v4 : dirige toujours le jeu, avec des indications en anglais entre crochets (`[amused, energetic]`, `[playful]`, `[curious, storytelling]`),
  uniquement dans la version prononcée : ["Le but :", "[playful] Le but :"]. Deux ou trois par vidéo, dont une au début de l'accroche, adaptées au sujet (ton sobre si le sujet est grave).
- Dernier plan `cta` : « Abonne-toi à *La Notif* » + une promesse liée au sujet.

## 3 bis. Direction artistique (avant d'écrire une ligne de code)
Tu as carte blanche. L'objectif : une vidéo qui tienne à côté de celles des gros médias tech (Numerama, Frandroid…) : de vraies scènes
en 3D, filmées, avec des infographies quand elles apportent quelque chose. Pas un diaporama. Il n'y a PLUS de templates ni de tirage.
- Lis les `storyboard.md` des 6 dernières vidéos (s'il y en a) pour faire AUTRE CHOSE : autre univers, autre accroche, autre type d'infographie,
  autre plan de fin. N'ouvre pas les anciens `scenes.js` pour les recopier.
- Écris `episodes/<slug>/storyboard.md` : l'idée visuelle de la vidéo en une phrase (l'univers, la palette, la lumière), puis pour chaque plan :
  le décor et les objets 3D, le mouvement de caméra, ce qui bouge, les inscriptions portées par les objets, la transition.
- **AUCUN TEXTE INCRUSTÉ (règle du propriétaire, sans exception)** : à l'écran, seulement les sous-titres et ce qui est inscrit sur les objets eux-mêmes
  (écran, étiquette, plaque, afficheur, panneau fixé ou suspendu, calendrier, document). Ni titre, ni surtitre, ni pastille de source, ni bulle,
  ni légende, ni compteur, ni lettres qui flottent, y compris sur le premier plan. Les sources vont dans la légende du post.
- Règles de qualité, pour chaque plan :
  1. Un lieu ou un plateau en 3D (sol, lumière, profondeur) avec des objets modelés. Jamais de texte seul sur un fond uni.
  2. Test « sans les sous-titres ni les inscriptions » : l'image raconte encore quelque chose du sujet.
  3. La caméra bouge et un élément bouge. Mouvement fort dès la première image.
  4. Peu d'inscriptions : un ou deux objets qui en portent, grands et lisibles. Pas de listes ni de cartes empilées.
  5. Une infographie se construit avec des objets (piles, échelle, carte, coupe, éclaté, comparaison de tailles…), inventée pour le sujet.

## 4. Les visuels : `episodes/<slug>/scenes.js`
- Lis `engine/studio/GUIDE.md` en entier, puis écris la scène à partir de ton storyboard (`export const scenes = { id: async (at, subs, dur) => shot }`,
  un plan par entrée de `episode.json`). Le dernier plan (`cta`) est une scène originale liée au sujet, qui montre « La Notif » : jamais le même écran de fin.
- ZONES SÛRES TIKTOK (obligatoire) : toute inscription et tout élément important reste entre x 120 et 900, y 250 et 1260 (image 1080x1920).
  Les sous-titres sont posés par le moteur, centrés à y=1110 : rien d'utile à lire entre y 960 et 1260.
- Logos : autorisés quand la vidéo compare ou cite des marques. Jamais dessinés à la main : icônes officielles du paquet npm `simple-icons` (CC0),
  voir `episodes/2026-12-09-soir-quitter-icloud-google/`. Pas de reproduction d'un produit précis présenté comme la vraie photo, ni personnage connu, ni visage réel.
- Pas de fausse notification au début, pas de badge « La Notif » en haut à gauche.

## 5. Fabriquer et contrôler
La clé ElevenLabs donnée par la tâche se passe en variable `ELEVENLABS_API_KEY` à la commande.
Elle ne va dans aucun fichier : le dépôt est public.

    python3 engine/voice.py episodes/<slug> out/<slug>
    node engine/render.mjs <slug> --stills     # puis REGARDE out/<slug>/storyboard.jpg
    node engine/render.mjs <slug>              # 30 à 50 min : lance-le en arrière-plan (run_in_background, timeout 7200000) et attends la fin
    python3 engine/check.py <slug>             # puis REGARDE out/<slug>/check.jpg

**Relecture exigeante, au moins deux passes sur `storyboard.jpg`** : regarde chaque image comme un directeur artistique d'un média qui
refuserait la vidéo. Note de 1 à 5 : réalisme (matières, lumière, modèles qui ne font pas jouet), composition (sujet grand, rien de coupé ni
superposé), lisibilité sur un petit écran, variété entre les plans, accroche. Tout ce qui est sous 4 est à refaire (`--only=<plan>` pour revoir).
Vérifie aussi que le visuel ne contredit ni la voix ni les chiffres.

**Heure limite** : commence le rendu final au plus tard à 11h20 (créneau midi) ou 17h00 (créneau soir). Avant, prends tout le temps nécessaire.
Si un plan résiste, simplifie ce plan plutôt que de rater la publication.

## 6. Publier
1. `sh engine/publish.sh <slug>` imprime l'URL publique de la vidéo.
2. Buffer `get_account` puis `list_channels` pour les identifiants. Buffer `create_post`, une fois par chaîne : `schedulingType: automatic`, `mode: customScheduled`,
   `dueAt` aujourd'hui à 12:30 ou 18:30 avec le décalage de Paris (voir `get_account`) ; heure dépassée = `shareNow`.
   - TikTok (chaîne `la_not1f`) : texte = titre + légende ; `metadata.tiktok.isAiGenerated: true`.
   - YouTube (chaîne `La Notif`) : texte = légende + sources ; `metadata.youtube` = {type: "short",
     title, categoryId: "28", privacy: "public", madeForKids: false, isAiGenerated: true}.
3. Buffer `get_post` : vérifie que les deux sont programmés, sans erreur.

## 7. Garder la trace
Ajoute une ligne à `historique.md` (colonne Template : « studio » ; colonne Look : l'idée visuelle en quelques mots), puis commit (episodes/, historique.md et les objets ajoutés à engine/studio/), `git pull --rebase`, `git push origin main`.
Toujours sur `main`, jamais sur une autre branche : l'exécution suivante ne lit que `main`.

## En cas de problème
Deux tentatives de correction au maximum. Si ça échoue encore (voix, quota, rendu, contrôle, publication) :
ne publie rien, ajoute « créneau sauté » et la raison dans `historique.md`, pousse, et termine en le disant.
Ne remplace jamais la voix ElevenLabs par une autre. Dans `engine/`, tu peux AJOUTER des objets et des effets réutilisables dans `engine/studio/` ; ne modifie l'existant que pour réparer une panne.
