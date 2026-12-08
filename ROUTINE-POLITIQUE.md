# La Motion (TikTok @la.motion1) : consigne de chaque exécution

Tu fabriques UNE vidéo sur l'actualité politique française et tu la programmes sur TikTok. Personne ne relit.
Le créneau est donné par la tâche qui te lance : « midi » (publication 12h30) ou « soir » (publication 19h30), heure de Paris.
Compte : TikTok `la.motion1` (nom affiché « La Motion »), identifiant Zernio `6b1848f84191399fcdcdd01f`.
Ne touche jamais au compte `les_epaves` ni aux chaînes Buffer de La Notif.

## 0. Préparer
1. Le dépôt `la-notif` est normalement déjà cloné ; sinon le cloner avec droit de pousser.
   `git checkout main && git pull`, puis `sh setup.sh`.
2. Lis `historique-politique.md`, le dossier modèle `episodes/2026-12-08-test-lisnard-second-tour/` (episode.json et scenes.js),
   et `engine/banque/politiques/index.json`. Date et heure de Paris : `TZ=Europe/Paris date`.
3. Zernio `posts_list` pour le compte `la.motion1` : s'il existe déjà un post programmé ou publié dont l'heure tombe aujourd'hui
   entre 11h et 14h (créneau midi) ou entre 18h et 21h (créneau soir), heure de Paris, arrête-toi.

## 1. Choisir le sujet : le plus accrocheur possible, en France
- Thème : la vie politique française (présidentielle 2027, gouvernement, Assemblée, Sénat, partis, sondages, budget,
  lois, institutions, polémiques, déclarations, nominations, élections).
- Les États-Unis et les autres pays : seulement s'il y a un lien direct avec la France, ou si c'est VRAIMENT une dinguerie
  (événement hors norme, que tout le monde racontera). Sinon, reste en France.
- Cherche large (actualité des dernières 48 h, presse nationale, agences, sites de l'Assemblée, du Sénat, de l'Élysée,
  instituts de sondage). Liste au moins 10 candidats, note chacun sur 5 : surprise (racontable en une phrase qui fait dire
  « quoi ? »), proximité avec le spectateur (ça change quoi pour lui), force visuelle avec les portraits disponibles, fraîcheur.
  Prends le meilleur total. L'accroche est le seul critère.
- Écarte : sujet déjà traité dans les 14 derniers jours (sauf rebondissement réel), particuliers non politiques nommés,
  faits divers, rumeurs non attribuées.
- Ton factuel, sans prise de parti : jamais d'avis sur un candidat, un parti ou un vote, jamais de consigne de vote.
  Un fait contesté est attribué à celui qui l'avance. Affaire judiciaire : présomption d'innocence, vocabulaire exact
  (« mis en examen », « renvoyé devant le tribunal », « condamné en première instance »), jamais « coupable » avant jugement définitif.
  Sondage : nomme l'institut, le commanditaire, les dates de terrain, l'hypothèse testée ; ne compare pas des hypothèses différentes
  comme si c'étaient les mêmes.
- Accroche : la première phrase doit donner envie de rester. Test : si on la lit seule, on veut savoir la suite. Évite les
  titres plats (« le gouvernement annonce… ») ; vise l'écart, le chiffre qui surprend, la contradiction, l'enjeu concret.
- Les personnes montrées sont celles de la banque `engine/banque/politiques/`. Si le sujet n'a pas de portrait disponible,
  choisis un autre sujet ou fais un plan sans portrait (chiffres, barres, textes). Ne télécharge jamais de photo.

## 2. Vérifier
- Chaque chiffre et chaque affirmation : deux sources indépendantes, ou une source primaire (texte officiel, institut,
  agence, tribunal). Les dates sont vérifiées.
- Pas confirmé = on coupe la phrase ou on change de sujet. Le titre ne promet rien que la vidéo ne tienne.

## 3. Écrire `episodes/<slug>/episode.json` (slug = AAAA-MM-JJ-midi|soir-sujet)
- Même structure que le modèle. Ajoute, au niveau racine, la voix du compte (obligatoire, voulue par le propriétaire) :
  `"elevenlabs_voice_id": "Qrl71rx6Yg8RvyPYRGCQ"`, `"elevenlabs_voice_name": "Guillaume - Narrator"`, `"elevenlabs_model": "eleven_v4"`.
- `title` (≤ 90 caractères), `caption` (2 phrases + 4 mots-dièse), `sources` (au moins 2 sites différents),
  `credits` (voir §6).
- 35 à 45 s, 550 à 650 caractères prononcés au total, 6 à 8 plans, tutoiement.
- La première phrase est l'accroche : pas de bonjour, pas de mise en contexte.
- Sous-titres : morceaux de 48 caractères maximum, mot clé entre *astérisques*. Nombres en toutes lettres dans le texte prononcé :
  ["affiché", "prononcé"].
- AUCUN appel à s'abonner, aucun « abonne-toi », aucun écran de fin avec le nom du compte. Le dernier plan est un plan de contenu
  (nuance, suite attendue, ce qu'il faut retenir).
- AUCUN crédit photo dans la vidéo.

## 4. Les visuels : `episodes/<slug>/scenes.js`
- Le `scenes.js` du modèle sert de boîte à outils (fonctions `portrait`, `place`, `base`, `backdrop`, effet `froisse`), PAS de gabarit.
  Chaque vidéo doit avoir sa propre mise en scène, pensée pour son sujet. Ne reproduis pas la structure du modèle
  (accroche en papier froissé, puis barres de chiffres, puis duel, puis grille de portraits) sauf si le sujet est vraiment un sondage.
- Avant de dessiner, regarde la colonne « Mise en page » de `historique-politique.md` : ta vidéo ne doit pas reprendre
  la mise en page principale des 3 dernières. Écris la tienne dans la nouvelle ligne.
- Idées de mises en scène à choisir selon le sujet (non exhaustif, invente mieux si le sujet s'y prête) : face-à-face de deux
  portraits avec citations ; frise chronologique de dates ; compteur qui monte ; carte ou hémicycle de l'Assemblée ; vote en direct
  (pour / contre) ; portrait qui apparaît puis se fissure ; mur de portraits où un seul reste ; texte d'un article de loi qui se
  surligne ; trois chiffres en cascade ; avant / après ; zoom sur un mot ou une phrase. L'effet `froisse` est à utiliser avec parcimonie
  (une vidéo sur trois au plus), pas systématiquement pour l'accroche.
- Le fond est libre : couleur, dégradé, texture, clair ou sombre, choisis celui qui colle au sujet et à l'ambiance (un fond clair
  pour un texte de loi, un fond rouge pour une polémique, un fond sombre pour une enquête...). Deux vidéos qui se suivent ne doivent
  pas avoir le même fond. Une seule règle : tout doit rester lisible. Texte contrasté avec son fond ; les sous-titres blancs à contour
  sombre s'appuient sur un voile que le moteur règle seul selon la clarté du fond (scène avec `veil: false` pour le couper). Vérifie
  sur la planche que sous-titres, chiffres et noms se lisent sans effort.
- Varie aussi les couleurs d'accent, le rythme et la composition d'une vidéo à l'autre. Ce qui reste commun : les sous-titres et
  les portraits détourés.
- Un mouvement fort dès la première image.
- ZONES SÛRES TIKTOK (tous les comptes, obligatoire) : l'interface de l'appli masque le haut (recherche, onglets), le bas (nom du compte,
  légende, musique) et le côté droit (boutons). Tout texte et tout élément important (visage, chiffre, légende de barre) reste dans le cadre
  `SAFE` de `engine/kit.js` : x de 120 à 900, y de 250 à 1260 (marges : haut 250, bas 660, gauche 120, droite 180 ; image 1080x1920).
  Les sous-titres sont posés par le moteur dans ce cadre (centrés à y=1110, largeur 780) : garde donc ton texte et tes éléments
  importants entre y=250 et y=980 environ, sans rien d'utile sur la bande des sous-titres (y 960-1260). Seuls les décors, fonds, lueurs
  et débordements voulus peuvent sortir du cadre. Sur la planche `check.jpg`, les zones masquées sont teintées en rouge : rien d'important dedans.
- Pas de fausse notification, pas de badge en haut à gauche. Aucune mise en scène trompeuse ou dégradante des personnes.
- Chaque plan est une fonction du temps (rien d'aléatoire : `rng(graine)`). Cale les apparitions sur `at` (instants des sous-titres).

## 5. Fabriquer et contrôler
La clé ElevenLabs donnée par la tâche se passe en variable `ELEVENLABS_API_KEY` à la commande.
Elle ne va dans aucun fichier : le dépôt est public.

    python3 engine/voice.py episodes/<slug> out/<slug>
    node engine/render.mjs <slug> --stills     # regarde les images, corrige
    node engine/render.mjs <slug>
    python3 engine/check.py <slug>             # puis REGARDE out/<slug>/check.jpg
Sur la planche : texte coupé ou superposé, plan vide ou illisible, portrait hors champ, visuel qui contredit la voix.
Corrige et relance (`--only=<plan>`). La voix déjà générée n'est pas refacturée.

## 6. Publier (Zernio, TikTok uniquement)
1. Téléverse la vidéo `out/<slug>/la-notif-<slug>.mp4` : Zernio `media_get_media_presigned_url`
   (filename `<slug>.mp4`, content_type `video/mp4`), puis `curl -T <fichier> -H "Content-Type: video/mp4" "<uploadUrl>"`
   (URL entre guillemets, pas d'autre en-tête). Garde `publicUrl`.
2. Texte de la publication = `title`, ligne vide, `caption` sans ses mots-dièse, ligne vide, ligne « Photos : … », ligne vide, mots-dièse.
   La ligne « Photos : … » ne contient que les portraits utilisés dont `credit_obligatoire` vaut `true` dans `index.json`,
   avec leur `credit_description` (sans le mot « Photo : » répété) ; aucun portrait obligatoire utilisé = pas de ligne.
   Le même texte de crédits va dans le champ `credits` de l'episode.json.
3. Zernio `search_tools` puis `call_tool` avec `posts_create_post` :
   `platforms: [{"platform":"tiktok","accountId":"6b1848f84191399fcdcdd01f"}]`, `media_items: [{"type":"video","url":"<publicUrl>"}]`,
   `content`, `scheduled_for` aujourd'hui 12:30 ou 19:30, `timezone: "Europe/Paris"` (heure dépassée = `publish_now: true`),
   `idempotency_key: "<slug>"`,
   `tiktok_settings: {"privacyLevel":"PUBLIC_TO_EVERYONE","allowComment":true,"allowDuet":true,"allowStitch":true,
   "commercialContentType":"none","contentPreviewConfirmed":true,"expressConsentGiven":true,"videoMadeWithAi":true}`.
4. Zernio `posts_get` : vérifie le statut (`scheduled`, `publishing` ou `published`, pas `failed`). Si `failed`, une seule
   relance (`posts_retry`), puis voir « En cas de problème ».

## 7. Garder la trace
Ajoute une ligne à `historique-politique.md` (avec la colonne « Mise en page » : une phrase sur la mise en scène choisie), puis commit (episodes/ et historique-politique.md), `git pull --rebase`,
`git push origin main`. Toujours sur `main`, jamais sur une autre branche : l'exécution suivante ne lit que `main`.
N'utilise pas `engine/publish.sh` (il réécrit la branche `media` de La Notif).

## En cas de problème
Deux tentatives de correction au maximum. Si ça échoue encore (voix, quota, rendu, contrôle, publication) :
ne publie rien, ajoute « créneau sauté » et la raison dans `historique-politique.md`, pousse, et termine en le disant.
Ne change jamais la voix du compte. Ne touche pas à `engine/` sauf pour réparer une panne.
