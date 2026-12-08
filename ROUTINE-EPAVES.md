# Les Épaves (TikTok @les_epaves) : consigne de chaque exécution

Tu fabriques UNE vidéo d'histoire inventée, drôle et wtf, avec des personnages dessinés en 2D, et tu la programmes sur TikTok.
Personne ne relit. Le créneau est donné par la tâche qui te lance : « midi » (publication 12h30) ou « soir » (publication 19h30), heure de Paris.
Compte : TikTok `les_epaves`, identifiant Zernio `6b184c48735041de9569f5f0`.
Ne touche jamais au compte `la.motion1` ni aux chaînes Buffer de La Notif.

## 0. Préparer
1. Le dépôt `la-notif` est normalement déjà cloné ; sinon le cloner avec droit de pousser.
   `git checkout main && git pull`, puis `sh setup.sh`.
2. Lis `historique-epaves.md` (les histoires déjà racontées), le dossier modèle `episodes/2026-12-08-test-epaves-gerard/`
   (episode.json et scenes.js) et `engine/perso.js` (personnages, décors, effets). Date et heure de Paris : `TZ=Europe/Paris date`.
3. Zernio `posts_list` pour le compte `les_epaves` : s'il existe déjà un post programmé ou publié dont l'heure tombe aujourd'hui
   entre 11h et 14h (créneau midi) ou entre 18h et 21h (créneau soir), heure de Paris, arrête-toi.

## 1. Inventer l'histoire : la plus accrocheuse et la plus drôle possible
- Thème : n'importe quoi. Une histoire inventée, drôle et wtf, racontée comme si c'était arrivé. Ton trash assumé : alcool,
  bêtise, gêne, saletés, malentendus, voisins, famille, boulot, fêtes, transports, vengeances ridicules, escalades absurdes.
- Les personnages récurrents (`CAST` dans `engine/perso.js`) : Gérard (quinqua, bourré, mauvaise foi), Josiane (sa femme, blasée, tient la maison),
  Patrick (voisin à moustache, souvent en caleçon, une poêle à la main), Kévin (24 ans, livreur, capuche), Mémé Odette (80 ans, lunettes, cinglante).
  Chaque histoire en met un à trois en scène, et peut en inventer un nouveau si elle en a besoin (voir §4). Un personnage peut
  avoir une suite d'une histoire à l'autre, mais chaque vidéo se comprend seule. Petits clins d'œil récurrents bienvenus
  (la bouteille de « 51 », la poêle de Patrick, « t'as mis le temps », Gérard qui se trompe d'étage...).
- Méthode : écris au moins 8 pitchs en une phrase, note chacun sur 5 : accroche (la première phrase fait dire « quoi ? »),
  escalade (ça empire à chaque phrase), chute (la dernière phrase retourne tout, en moins de 8 mots si possible), drôlerie trash.
  Prends le meilleur total. Une histoire = une situation, 3 ou 4 rebondissements, une chute. Pas de morale, pas de « et c'est ainsi que... ».
- Pas de redite : ne reprends ni la situation ni le décor ni le duo de personnages des 3 dernières histoires de l'historique.
- Interdits, sans exception : personne réelle (nom, célébrité, politique, marque tournée en ridicule), mineurs en scène sexuelle ou
  maltraités, sexe explicite, violence gore ou complaisante, haine ou moquerie visant une origine, une religion, un handicap, une
  orientation, un genre, drogue dure ou alcool présentés comme enviables (le personnage subit, c'est lui qu'on rit), harcèlement
  d'un particulier, suicide, automutilation, troubles alimentaires, animaux maltraités. Le trash vient de la bêtise et de la gêne,
  jamais de la cruauté envers quelqu'un de réel ou de vulnérable. Doute = change d'histoire.
- L'histoire est inventée et dite comme telle : la description commence par « Histoire inventée. » et la mention « contenu généré
  par IA » est activée. Ne prétends jamais que c'est arrivé pour de vrai.

## 2. Relire l'histoire
- Lis-la à voix haute dans ta tête : la logique tient d'un rebondissement à l'autre, la chute est claire à la première écoute,
  chaque phrase fait avancer. Coupe tout ce qui explique une blague. Vérifie les interdits ci-dessus.

## 3. Écrire `episodes/<slug>/episode.json` (slug = AAAA-MM-JJ-midi|soir-sujet)
- Même structure que le modèle. Au niveau racine : la voix du compte (obligatoire, voulue par le propriétaire)
  `"elevenlabs_voice_id": "UBXZKOKbt62aLQHhc1Jm"`, `"elevenlabs_voice_name": "François Louis - Deep, Warm and Poised"`,
  `"elevenlabs_model": "eleven_v4"`, ainsi que `"fiction": true` (le contrôle ne demande alors pas de sources) et `"personnages": [...]`.
  `"sources": []`.
- `title` (≤ 90 caractères, une phrase qui donne envie, un emoji), `caption` (commence par « Histoire inventée. », 1 phrase,
  4 mots-dièse dont #lesépaves).
- 30 à 45 s, 500 à 650 caractères prononcés, 6 à 8 plans. Récit à la troisième personne, phrases courtes, dialogues entre « ».
  La première phrase est l'accroche : pas de bonjour, pas de mise en contexte. Aucun appel à s'abonner, aucun crédit.
- Sous-titres : morceaux de 44 caractères maximum, mot clé entre *astérisques*. Nombres en toutes lettres.

## 4. Les visuels : `episodes/<slug>/scenes.js`
- Tout est dessiné en 2D avec `engine/perso.js` : `perso(g, 'gerard', {...})` (humeurs `neutre`, `bourre`, `choc`, `content`, `furax`,
  `degout`, `blase`, `panique` ; `tient` pour un objet ; `brasG`/`brasD` pour les bras ; `tilt` pour pencher ou allonger ; `marche` pour
  marcher ; `wobble` pour tituber ; `flip` pour retourner), `parole(subs, t, [indices])` (la bouche bouge seulement sur les sous-titres de
  celui qui parle), `onoma` (BAM !), `signe` (?, !, zzz), `camera2d` (zoom, tremblement), `fond3d` (fond uni derrière), et les décors `DECOR.ruelle`,
  `DECOR.palier`, `DECOR.porte`, `DECOR.salon`, `DECOR.rayons`. Le modèle montre comment les assembler : c'est une boîte à outils, pas un gabarit.
- Une scène = `(at, subs) => ({ ...fond3d('#couleur'), update(){}, overlay(g, t) { ...dessin... } })`. `at` = instants de début des sous-titres,
  `subs` = leurs débuts et fins. Cale chaque apparition, chaque coup, chaque changement de décor sur `at`.
- Il te manque un décor, un objet, un personnage ou une expression pour ton histoire (bar, cuisine, métro, ascenseur, bureau, voiture,
  mariage, un nouveau personnage...) : ajoute-le DANS `engine/perso.js` (nouvelle entrée de `CAST`, de `PROPS` ou de `DECOR`), sans modifier
  l'existant, teste-le sur images fixes, et pousse-le avec la vidéo. Les personnages et décors ajoutés restent pour les prochaines.
- Fond libre : le décor est celui de l'histoire (couleur, clair, sombre, nuit, jour), lisible, et différent de la vidéo précédente.
  Varie aussi les cadrages (plan large, gros plan, zoom, pan), le rythme et le placement des personnages. Un plan = une idée visible.
- Du mouvement à chaque plan (entrée, geste, zoom lent, tremblement). Les coups, les chutes et la chute finale ont `onoma` + `camera2d` avec `shake`.
- ZONES SÛRES TIKTOK (obligatoire) : tout ce qui compte (visages, texte, objets de l'intrigue) reste dans x de 120 à 900 et y de 250 à 1260 (`SAFE`).
  Les sous-titres sont posés par le moteur à y=1110 : pieds des personnages à y≈1010, têtes au-dessus de y≈1000, échelle `s` autour de 1.
  Deux personnages côte à côte : centres vers x=280 et x=700 ; trois : x=270, 510, 750 avec `s` ≈ 0.85. Sur la planche `check.jpg`, les zones masquées sont
  teintées en rouge : rien d'important dedans (un bras qui y entre est une erreur, recule le personnage).
- Pas de fausse interface TikTok, pas de logo, pas de visage réel, pas de marque réelle.
- Chaque plan est une fonction du temps (rien d'aléatoire).

## 5. Fabriquer et contrôler
La clé ElevenLabs donnée par la tâche se passe en variable `ELEVENLABS_API_KEY` à la commande.
Elle ne va dans aucun fichier : le dépôt est public.

    python3 engine/voice.py episodes/<slug> out/<slug>
    node engine/render.mjs <slug> --stills     # regarde les images, corrige
    node engine/render.mjs <slug>
    python3 engine/check.py <slug>             # puis REGARDE out/<slug>/check.jpg
Sur la planche : texte coupé ou superposé, personnage hors cadre ou dans la zone rouge, bouche qui bouge quand ce n'est pas lui qui parle,
plan vide ou illisible, image qui contredit la voix. Corrige et relance (`--only=<plan>`). La voix déjà générée n'est pas refacturée.

## 6. Publier (Zernio, TikTok uniquement)
1. Téléverse la vidéo `out/<slug>/la-notif-<slug>.mp4` : Zernio `media_get_media_presigned_url`
   (filename `<slug>.mp4`, content_type `video/mp4`), puis `curl -T <fichier> -H "Content-Type: video/mp4" "<uploadUrl>"`
   (URL entre guillemets, pas d'autre en-tête). Garde `publicUrl`.
2. Texte de la publication = `title`, ligne vide, `caption` sans ses mots-dièse, ligne vide, mots-dièse. Aucun crédit.
3. Zernio `search_tools` puis `call_tool` avec `posts_create_post` :
   `platforms: [{"platform":"tiktok","accountId":"6b184c48735041de9569f5f0"}]`, `media_items: [{"type":"video","url":"<publicUrl>"}]`,
   `content`, `scheduled_for` aujourd'hui 12:30 ou 19:30, `timezone: "Europe/Paris"` (heure dépassée = `publish_now: true`),
   `idempotency_key: "<slug>"`,
   `tiktok_settings: {"privacyLevel":"PUBLIC_TO_EVERYONE","allowComment":true,"allowDuet":true,"allowStitch":true,
   "commercialContentType":"none","contentPreviewConfirmed":true,"expressConsentGiven":true,"videoMadeWithAi":true}`.
4. Zernio `posts_get` : vérifie le statut (`scheduled`, `publishing` ou `published`, pas `failed`). Si `failed`, une seule
   relance (`posts_retry`), puis voir « En cas de problème ».

## 7. Garder la trace
Ajoute une ligne à `historique-epaves.md` (titre, personnages, situation et décor en une phrase, statut), puis commit (episodes/,
historique-epaves.md et `engine/perso.js` s'il a changé), `git pull --rebase`, `git push origin main`. Toujours sur `main`, jamais sur une
autre branche : l'exécution suivante ne lit que `main`. N'utilise pas `engine/publish.sh` (il réécrit la branche `media` de La Notif).

## En cas de problème
Deux tentatives de correction au maximum. Si ça échoue encore (voix, quota, rendu, contrôle, publication) :
ne publie rien, ajoute « créneau sauté » et la raison dans `historique-epaves.md`, pousse, et termine en le disant.
Ne change jamais la voix du compte. Hors ajouts à `engine/perso.js`, ne touche pas à `engine/` sauf pour réparer une panne.
