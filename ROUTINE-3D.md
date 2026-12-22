# La Notif : consigne de chaque exécution

Tu fabriques UNE vidéo et tu la programmes sur TikTok, plus YouTube Shorts pour celle de midi (voir étape 6). Personne ne relit.
Le créneau est donné par la tâche qui te lance : « midi » (publication 12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
1. Le dépôt `la-notif` est normalement déjà cloné ; sinon le cloner avec droit de pousser.
   Se mettre sur `main` à jour (`git checkout main && git pull`), puis `sh setup.sh`.
   **Une vidéo demande plusieurs heures** : publication à 12h30 ou 18h30, départ environ six heures avant. Regarde l'heure à chaque étape.
2. Lire `historique.md` ; `episodes/geminides/episode.json` sert de modèle pour la structure du fichier. Date et heure de Paris : `TZ=Europe/Paris date`.
3. Buffer `get_account` puis `list_posts` : s'il existe déjà un post programmé ou publié dont l'heure tombe
   aujourd'hui entre 11h et 15h (créneau midi) ou entre 17h et 21h (créneau soir), heure de Paris, arrête-toi.

## 1. Choisir le sujet : le plus accrocheur possible
- D'abord, lis `sujets-imposes.md` : s'il y a un sujet « À faire », c'est CE sujet-là (demande du propriétaire), sans liste de candidats. Écris l'épisode dessus, vérifie-le (étape 2) et déplace-le dans « Fait » avec la date et le dossier. Si la vérification échoue, ne publie rien et note la raison dans `historique.md`. Sinon, choix libre ci-dessous.
- Thème : tech et sciences, au sens large, avec un tri voulu par Nicolas : MOINS D'ESPACE (pas plus d'un sujet spatial sur cinq vidéos), PLUS de sujets qui parlent au plus grand nombre (téléphone, internet, argent du quotidien côté tech, vie privée, objets, corps, animaux, records). Au moins un sujet très grand public sur deux. Tech et sciences, au sens large (espace, IA, téléphones et objets, internet, jeux vidéo côté technique,
  physique, animaux, corps humain, ingénierie, records, histoire des inventions).
- **PRIORITÉ (demande du propriétaire du 15 décembre) : les sujets d'actualité tendance qui parlent au plus grand monde.** Ce dont tout le monde parle aujourd'hui
  en tech et sciences (géants du numérique, téléphones, applications utilisées par des millions de gens, IA grand public, pannes, prix, jeux très attendus, événements
  scientifiques médiatisés). Repère-les d'abord : recherches web sur l'actualité du jour (français puis anglais), ce qui domine les sites généralistes et les réseaux.
  Un sujet de niche, même fascinant, passe après une actu que des millions de gens ont vue passer. Les faits intemporels ne servent que si aucune actu tendance ne tient.
  Lien avec les chiffres TikTok (36 vidéos, nov.-déc.) : les mieux regardées étaient des questions concrètes ou de gros chiffres sur des objets connus de tous.
- **TOUTES LES VIDÉOS SONT « ÉMOTION » (décision du propriétaire du 15 décembre, pour tester à fond) : trois thèmes, LA PEUR, L'ARGENT, L'AMOUR.**
  Chaque vidéo prend l'actualité tendance (règle ci-dessus) sous l'angle d'un de ces trois thèmes. Thème : prends celui des trois qui n'a pas servi depuis le plus longtemps
  (regarde les `[ÉMOTION·PEUR]`, `[ÉMOTION·ARGENT]`, `[ÉMOTION·AMOUR]` de `historique.md` ; au tout début, ordre PEUR, ARGENT, AMOUR). Si aucune actu tendance ne tient pour ce thème,
  prends le suivant dans l'ordre plutôt que de forcer un sujet faible. Le thème est l'émotion, le sujet reste la technologie.
  Mêmes règles que toutes les vidéos : accroche en 8 mots, plan-choc, bruitages.
  - **PEUR** : arnaques par SMS ou appel, faux sites, clonage de voix, fuites de données, piratage, « mon téléphone m'écoute-t-il ? », ce que savent vos applications.
    Ton factuel, jamais alarmiste. Donne l'état des faits et ce que recommandent les organismes officiels (en les citant) ; n'explique JAMAIS à un spectateur comment réaliser
    une arnaque ou une intrusion.
  - **ARGENT** : abonnements qui s'accumulent, prix cachés ou en hausse, frais, comment les applications poussent à dépenser, paris en ligne, achats dans les jeux.
    Règle déjà en vigueur : aucun conseil de placement, on ne dit pas où mettre son argent.
  - **AMOUR** : applications de rencontre et leurs algorithmes, ghosting, jalousie et notifications, IA « compagnon », ce que le téléphone fait aux couples.
  - Il faut un **fait récent et vérifiable** (étude, rapport, mise à jour d'une appli, loi, chiffre officiel, décision d'une plateforme) : pas d'opinion ni de généralité.
    Deux sources indépendantes, comme pour tout sujet.
  - **N'évoque JAMAIS la drogue, l'alcool ni le tabac, ni en mot ni en image**, même par comparaison (« comme une drogue », « shoot de dopamine » compris). TikTok réserve ce contenu
    aux plus de 18 ans et le sort du fil « Pour toi », donc de la diffusion. Dis « dépendance », « habitude », « boucle de récompense ».
  - Ton factuel et bienveillant : aucun conseil de santé, aucun diagnostic, rien qui culpabilise ; pas de généralité sur les hommes ou les femmes ; pas de particulier nommé
    (une victime d'arnaque non plus) ; pas de scène de violence conjugale ; pas de mineur à l'image. Une étude se présente comme une étude (qui, combien de personnes).
  - Dans `historique.md`, commence la colonne Sujet par `[ÉMOTION·PEUR]`, `[ÉMOTION·ARGENT]` ou `[ÉMOTION·AMOUR]` : c'est ce qui permet de comparer les thèmes entre eux
    et aux vidéos d'avant le 16 décembre (le propriétaire suit les statistiques TikTok).
- **[SUSPENDU depuis le 19 décembre : look premium et sérieux, voir « LOOK PREMIUM ET SÉRIEUX » ; ne fais plus de vidéo avec animaux tant que le propriétaire ne les réautorise pas.]**
- **DE TEMPS EN TEMPS, UNE VIDÉO AVEC DES ANIMAUX MIGNONS (demande du propriétaire du 15 décembre, précisée à 14 h 18 : PAS dans chaque vidéo).** Uniquement des animaux qu'on a chez soi :
  chien/chiot, chat/chaton, hamster, cochon d'Inde (le lapin, le furet ou d'autres se modélisent à la main, sur le même modèle). On les voit à l'image, en 3D, jamais en photo ni en vidéo réelle.
  0. **Fréquence : environ une vidéo sur quatre.** Compte les `+ANIMAL` de `historique.md` : s'il y en a eu dans les 3 dernières vidéos, il n'y en a PAS cette fois. Sinon, fais-en une seulement si une actu
     tech × animaux vraie et forte existe (voir 2) ; à défaut, pas d'animal, on ne force rien. Les autres vidéos n'en contiennent pas.
  1. **Fabrication** : `import { animal } from '/engine/studio/animaux.js'` (voir « Animaux » dans `engine/studio/GUIDE.md`) : `animal('chiot'|'chaton'|'hamster'|'cochon', { at, ry, humeur, taille })`,
     puis `s.on((t) => bête.userData.tick(t))`. Style peluche volontaire. Lis le GUIDE avant : cadre vertical étroit (au plus 3 animaux par plan, serrés), animal regardant l'objet ou l'écran du sujet.
  2. **Le lien avec le sujet doit être vrai.** Priorité aux vrais sujets « tech × animaux » quand l'actualité en offre : IA qui décode les sons d'animaux, puces et traceurs pour animaux perdus,
     gamelles, caméras et colliers connectés et leurs abonnements, fuites de données de ces applis, fausses annonces de chiots (arnaque), faux vétérinaires en ligne, vidéos d'animaux générées par IA.
     Sans actu animale qui tienne, on ne met pas d'animal : jamais de lien inventé ni forcé, jamais d'animal posé dans le décor pour faire joli.
  3. **La PITIÉ est autorisée comme émotion cible**, surtout dans ces vidéos d'animaux (en plus de la peur, l'argent, l'amour), sous ces garde-fous :
     - elle vient d'un **fait vrai et vérifiable** (abandon, animal perdu, arnaque qui ruine des familles, données volées) ; on la dit comme un fait, sans l'embellir ;
     - **jamais** de cruauté, de blessure, de sang, de maladie visible ni de mort d'animal, en image comme en mot. La pitié passe par l'**implicite** : gamelle vide, laisse qui attend, roue de hamster arrêtée, coussin vide, regard vers la porte ;
     - **aucun appel aux dons**, aucun lien ni nom de collecte, aucune demande d'argent ; pas de conseil vétérinaire ni de santé ;
     - la vidéo finit par un **soulagement** (une solution concrète, une bonne nouvelle, un geste simple), pas sur la détresse ;
     - elle ne vise pas des personnes fragiles (deuil, solitude) et ne sert pas à culpabiliser le spectateur ;
     - TikTok peut limiter les contenus sur la maltraitance animale : en cas de doute sur une scène, change-la (la règle précise de TikTok n'a pas été vérifiée).
  4. Dans `historique.md`, ajoute `+ANIMAL` juste après la balise du thème, hors des crochets (ex. `[ÉMOTION·PEUR] +ANIMAL`), et `+PITIÉ` quand la pitié est l'émotion cible ; la balise `[ÉMOTION·…]` reste intacte, la rotation des thèmes la lit.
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
- **Durée selon le créneau (test lancé le 21 décembre 2026, voir `analyse-stats.md`) :**
  - **midi = format COURT** : 26 à 31 s, 420 à 470 caractères prononcés, 8 à 12 plans. Une seule idée, un seul rebondissement : coupe le contexte et le deuxième fait, garde l'accroche, le fait qui renverse, la chute. Jamais sous 26 s (`check.py` refuse sous 25 s) ; vérifie la « durée totale » affichée par `voice.py`.
  - **soir = format habituel** : 40 à 48 s, 620 à 750 caractères prononcés, 12 à 18 plans.
  Les deux : tutoiement, montage NERVEUX (voir « DYNAMISME »), chaque plan porte une phrase courte ou un morceau de phrase. Tout le reste de cette consigne (sources, plan-choc, accroche, chute) est identique.
- **Parle au spectateur, au « tu », le plus possible (demande du propriétaire du 15 décembre).** Chaque fait est ramené à LUI : « ta connexion internet », « ton téléphone »,
  « ton forfait », « tes données », « ta batterie », « ta facture », « tu paies », « tu reçois », « ça te concerne ». Exemple : pas « 99 % du trafic Internet passe par des câbles »
  mais « 99 % de ta connexion passe par des câbles au fond de l'océan ». Pas « les utilisateurs d'iPhone », mais « toi qui as un iPhone ». Pas de « on » ni de « les gens » quand
  « tu » est possible. Au moins une phrase sur deux contient « tu », « ton », « ta » ou « tes », accroche et dernière phrase comprises. Si le sujet semble lointain
  (une sonde, un satellite), trouve le lien avec lui : ce que ça change pour son téléphone, son argent, son quotidien, et dis-le. Reste exact : ne prétends pas qu'un fait le touche s'il ne le touche pas.
- **Attise l'émotion du spectateur (demande du propriétaire du 15 décembre).** Une vidéo qui informe sans faire ressentir est refusée.
  1. **Choisis UNE émotion cible** avant d'écrire, une seule : peur, inquiétude, surprise, indignation, émerveillement, fierté, amusement, soulagement, curiosité brûlante.
     Écris-la en tête de `storyboard.md` (« émotion : … ») ; tout (texte, voix, image, son) sert cette émotion.
  2. **Dessine l'arc en trois temps** : (a) un enjeu personnel dès la première phrase, ce que le spectateur risque ou gagne ; (b) la tension qui monte, avec un fait qui aggrave
     ou renverse l'attente ; (c) le dénouement, chute ou révélation, dans la TOUTE dernière phrase (c'est la réponse à la question ouverte de l'accroche). Pas de plateau.
  3. **Le concret frappe plus que l'abstrait** : un chiffre ramené à un objet ou à une somme de sa vie (« 682 dollars, c'est ton prochain téléphone »), un détail précis et visuel,
     jamais une généralité.
  4. **Joue la voix** : trois à cinq indications entre crochets par vidéo (`[whispering]`, `[tense]`, `[shocked]`, `[calm]`, `[serious]`, `[grave]`) ; pas de `[playful]` ni `[amused]` (ton sérieux), une pour chaque changement d'émotion ;
     ponctuation orale pour les silences (`…`, `—`) juste avant la révélation. Phrases courtes dans la tension, un peu plus longues dans le soulagement.
  5. **Image et son au service du moment** : le plan-choc tombe sur le sommet émotionnel ; impact sonore sur la révélation, montée juste avant, calme visuel et sonore juste avant le choc
     pour le faire ressortir.
  6. **Reste vrai** : l'émotion vient des faits, jamais d'une exagération. Pas de fausse urgence, pas de catastrophisme, pas de promesse que la vidéo ne tient pas, pas de culpabilisation.
     Un fait incertain reste annoncé comme incertain, même si cela refroidit le moment.
- **Accroche (règle du propriétaire du 15 décembre, appuyée sur les statistiques TikTok : les spectateurs décrochent en moyenne vers 5 s) :**
  1. La première phrase fait 8 mots au plus (environ 2 s) : un **chiffre énorme** ou une **question concrète** (« Pourquoi… », « Combien… »), jamais un contexte
     (pas de « Le cabinet X prévoit… », « Selon une étude… » : le chiffre d'abord, la source ensuite).
  2. Pose dans les 5 premières secondes une **question ouverte** (une promesse dont la réponse n'arrive qu'à la toute fin) ; la dernière phrase y répond.
  3. **Test des 5 secondes** avant de valider : « si je ne voyais que ces 5 secondes (voix, image, son), est-ce que je resterais ? » Sinon, réécris l'accroche.
  4. **Test du 21 décembre (les deux créneaux) : un objet que le spectateur possède, et un paradoxe.** La première phrase nomme un objet ou un geste de sa vie (téléphone, courrier, console, câble, message, chargeur…)
     et lui colle quelque chose qui cloche ou un prix ; la toute première image montre CET objet en gros plan, en action. Pas de marque peu connue ni de menace abstraite en ouverture.
     Choisis de préférence un sujet qui permet cette ouverture.
- La première phrase est l'accroche : pas de bonjour, pas de mise en contexte.
- Sous-titres : morceaux de 48 caractères maximum, mot clé entre *astérisques*.
- Nombres écrits en toutes lettres dans le texte prononcé : ["affiché", "prononcé"].
- Écris pour l'oral : phrases parlées, de longueurs variées, avec des relances. Lis le texte à voix haute dans ta tête avant de valider.
- Voix Eleven v4 : dirige toujours le jeu, avec des indications en anglais entre crochets (`[serious]`, `[tense]`, `[calm, authoritative]`, `[curious, storytelling]`),
  uniquement dans la version prononcée : ["Le but :", "[serious] Le but :"]. Trois à cinq par vidéo, dont une au début de l'accroche, une par changement d'émotion, adaptées au sujet (ton sobre et posé, un débit soutenu).
- Dernier plan `cta` : « Abonne-toi à *La Notif* » + une promesse liée au sujet, **sans tunnel** : la phrase d'abonnement est glissée dans la toute dernière phrase,
  sur une image forte et en mouvement, et ce plan reste court (moins de 3 s de parole en tout). Le plan d'abonnement est le moment où l'on décroche : ne le fais pas durer.
- **Boucle, seulement si le sujet s'y prête** (jamais forcée) : quand la fin peut se raccorder à l'accroche, fais en sorte que la dernière phrase se prolonge naturellement
  sur la première et que la dernière image rejoigne le plan d'ouverture. Dans le storyboard, note « boucle : oui » ou « boucle : non ».
- Bruitages (rareté voulue : le propriétaire a trouvé « insupportable » un coup toutes les 5 s, le 16 décembre) : `"impacts": [secondes depuis le début du plan]` UNIQUEMENT pour les 3 à 5 vrais temps forts de la vidéo
  (le plan-choc, la révélation, le sommet émotionnel), jamais pour chaque contact entre deux objets ; au moins 4 s entre deux. Avant une coupe forte, `"montee": 0.8` (durée d'une montée de tension, 1 ou 2 par vidéo).
  Le mixage garde de toute façon 5 impacts au plus, espacés de 4 s, et varie le son (sourd, verre, métal, bois, souffle) ; les bruits de transition sont aussi variés et ne marquent qu'une coupe sur deux environ. Ne touche pas à ces réglages. Pose-les APRÈS `voice.py` en lisant le minutage dans `out/<slug>/timeline.json`, puis relance seulement le mixage :
  `cd engine && python3 music.py ../out/<slug>` (aucun nouvel appel à la voix).

## 3 bis. Direction artistique : tu réalises un court métrage (avant d'écrire une ligne de code)
Tu es réalisateur, chef décorateur et chef opérateur à la fois, avec une **liberté d'action immense**. Demande du propriétaire : des vidéos
magnifiques, qui provoquent un « waouw », aux scènes propres à chacune, presque comme un court métrage, aussi crédibles que celles de Numerama ou Frandroid.
Le temps de calcul n'est pas un problème. Rien n'est imposé : ni univers, ni structure, ni type d'infographie, ni plan de fin ; seul le cadre « LOOK PREMIUM ET SÉRIEUX » ci-dessous et le « DYNAMISME » s'appliquent à toutes les vidéos.
- **LOOK PREMIUM ET SÉRIEUX (instruction du propriétaire, 19 décembre, valable pour TOUTES les vidéos ; il REMPLACE le look « joyeux » du 16 décembre, abandonné).**
  Fini le style mignon et coloré : l'image doit ressembler à un reportage ou à une publicité haut de gamme (Apple, Bloomberg, Numerama, Frandroid). Le ton est sérieux, l'émotion vient
  de la lumière, de l'échelle et du rythme, jamais de la mignonnerie ni de l'humour.
  - **Palette** : une base neutre (noir profond, anthracite, graphite, bleu nuit, gris pierre, blanc cassé) et UNE couleur d'accent franche (deux au plus) qui porte le sujet :
    ambre, cuivre, cyan glacé, rouge sang pour une menace, vert signal pour un soulagement. Contraste fort, noirs profonds permis (l'interdiction des fonds noirs est levée),
    `saturation` 0.9 à 1.0, `exposure` ≈ 1.0, `vignette` ≈ 0.4. Les fonds clairs sobres (béton, pierre, blanc de galerie) restent permis pour varier, jamais saturés.
  - **Matières et lumière** : métal brossé, verre, béton, pierre, cuir, bois sombre, laque, carbone ; lumière de studio contrastée (clé dure + contre-jour de couleur), reflets nets,
    sol miroir ou satiné, brume ou poussière dans les faisceaux (`beams()`), vraie profondeur de champ, grain fin. Presets d'éclairage dans `engine/studio/fx.js` : `studio`, `acier`, `ambre`, `glace`
    (et `keynote`, `or`, `cyan`) ; base du softbox sombre (`'#05060c'`).
  - **INTERDIT** : pastel, rose bonbon, jaune soleil, turquoise, arc-en-ciel, dégradés vifs, presets `soleil` et `bonbon`, sol coloré, ciel d'été ; et tout ce qui fait jouet ou dessin animé :
    figurines et personnages à visage, objets à pattes ou à yeux, peluches, cubes empilés, quartier-jouet, formes dodues, émoticônes, humour visuel. Les objets sont réalistes, à l'échelle, bien modelés.
  - **Animaux de compagnie : SUSPENDUS** tant qu'aucun rendu sobre n'existe (`animaux.js` fabrique des peluches). Ne fais plus de vidéo `+ANIMAL` ; la règle plus haut reste là pour une reprise éventuelle.
  - Le sujet reste honnête : une menace n'est ni minimisée ni rendue ludique.
  - Mention dans `storyboard.md` : écris la palette (base + accent) sur la ligne d'ambiance.
- **Invente.** Un fil visuel propre au sujet, qui traverse la vidéo : un voyage d'échelle, une maquette qui se construit, un plan-séquence à travers
  des décors, un monde miniature, une coupe géante d'un objet, une ville, un océan, un laboratoire, un théâtre d'objets… Ces exemples ne sont pas une liste
  dans laquelle piocher : trouve mieux.
- **Construis.** Modélise les objets et les décors qu'il faut (formes juste, chanfreins, matières, détails), même si cela demande beaucoup de code.
  Tu peux écrire de nouveaux outils : shaders, particules, fluides simulés, physique (Rapier), matières procédurales, éclairages.
- **Ne te répète pas.** Lis les `storyboard.md` des 6 dernières vidéos pour faire AUTRE CHOSE. N'ouvre leurs `scenes.js` que pour comprendre une technique,
  jamais pour recopier un plan, un décor ou une mise en scène. Les épisodes `test-45s*` et `essai-*` sont des essais : mêmes règles.
- Écris `episodes/<slug>/storyboard.md` : l'idée de la vidéo en une phrase (univers, palette, lumière), puis pour chaque plan le décor, les objets 3D,
  le mouvement de caméra, ce qui bouge, les inscriptions portées par les objets, la transition. Note ce qui fera le « waouw » de chaque plan ;
  un plan qui n'en a pas est à repenser.
- **AUCUN TEXTE INCRUSTÉ (règle du propriétaire, sans exception)** : à l'écran, seulement les sous-titres et ce qui est inscrit sur les objets eux-mêmes
  (écran, étiquette, plaque, afficheur, panneau fixé ou suspendu, calendrier, document). Ni titre, ni surtitre, ni pastille de source, ni bulle,
  ni légende, ni compteur, ni lettres qui flottent, y compris sur le premier plan. Les sources vont dans la légende du post.
- **DYNAMISME (demande du propriétaire du 19 décembre : « beaucoup plus dynamique »).** Le montage et la caméra sont nerveux ; le look sérieux n'est pas un look lent.
  1. **Plans courts** : 1,5 à 3 s en moyenne, jamais plus de 3 s sans coupe ou sans nouvel événement à l'image (plus strict que la règle des 4 s du « piment »). Seule exception : le plan-choc (4 à 6 s), qui enchaîne lui-même casse, débris et ralenti. Un plan = une phrase courte
     ou un morceau de phrase, donc beaucoup de plans (voir point 3). Coupe sur le mot fort, pas à la fin de la phrase.
  2. **Caméra toujours en mouvement rapide** : poussée, travelling latéral, orbite, chute, arrachement (whip) ; jamais une caméra qui dérive doucement. Au moins un plan sur trois commence en plein mouvement.
  3. **Transitions** : `whip`, `zoom` et `flash` en priorité, `cut` sec sur les temps forts, `fondu` presque jamais. Varie-les, une transition différente de la précédente.
  4. **Variation d'échelle et d'axe à chaque coupe** : gros plan, puis très large, puis plongée ; deux plans qui se suivent ne partagent ni cadrage ni direction de mouvement.
  5. **Rampes de vitesse** : accélération vers le choc, ralenti sur le choc, reprise (le temps de la scène passe par une courbe, voir GUIDE, « Mouvement et montage »).
  6. **Le dynamisme vient de l'image, pas du bruit** : on n'ajoute AUCUN impact sonore de plus (le propriétaire les a trouvés insupportables si fréquents, voir « Bruitages ») ; ce sont les coupes, la caméra
     et les rampes qui font le rythme. Voix posée mais débit soutenu, sans blancs inutiles entre les phrases.
- **LE PIMENT (demande du propriétaire du 15 décembre : « pas assez spectaculaire, ça manque de piment »).** Une vidéo belle mais calme est refusée.
  1. **Un plan-choc par vidéo** : un événement violent ou démesuré, filmé en gros plan et qui dure (4 à 6 s) : casse, explosion, effondrement, collision, déferlante,
     chute d'un objet géant, surcharge. C'est le sommet de la vidéo : il a le meilleur décor, le plus de matière (débris, étincelles, poussière, onde de choc),
     la physique simulée (Rapier) et, quand c'est possible, un ralenti (étire le temps de la scène autour du choc ; `shutter` donne le flou de mouvement). Ne le raccourcis pas.
  2. **Accroche violente** : les 1,5 premières secondes contiennent déjà un événement (choc, surgissement, rupture), jamais une approche douce ou un plan de présentation.
  3. **Rythme** : voir « DYNAMISME » (aucun plan ne dépasse 3 s sans coupe ou événement nouveau) ; coupes calées sur les mots forts de la voix ; alterne grand et petit, calme et choc.
  4. **Enjeu à chaque plan** : quelque chose est menacé, casse, grandit, bascule ou explose. Un plan où l'on ne fait que montrer un objet est à repenser.
  5. **Contrastes d'échelle** : passe du minuscule au gigantesque (ou l'inverse) d'un plan à l'autre ; l'infini ou l'énorme se montre, pas se dit.
  6. **Le son frappe, mais rarement** : impact sur le plan-choc et 2 ou 3 autres temps forts seulement, montée avant la coupe forte (voir « Bruitages » au point 3). Le silence entre deux coups fait leur force.
  7. **Fin en crescendo** : le plan avant `cta` ne retombe pas ; le `cta` garde du mouvement et une dernière image forte.
  Dans `storyboard.md`, nomme explicitement le plan-choc et l'accroche violente. S'il manque, la vidéo n'est pas prête.
- Règles de qualité, pour chaque plan :
  1. Un lieu ou un plateau en 3D (sol, lumière, profondeur) avec des objets modelés. Jamais de texte seul sur un fond uni.
  2. Test « sans les sous-titres ni les inscriptions » : l'image raconte encore quelque chose du sujet.
  3. La caméra bouge et un élément bouge. Mouvement fort dès la première image.
  4. Peu d'inscriptions : un ou deux objets qui en portent, grands et lisibles. Pas de listes ni de cartes empilées.
  5. Une infographie se construit avec des objets (piles, échelle, carte, coupe, éclaté, comparaison de tailles…), inventée pour le sujet.

## 4. Les visuels : `episodes/<slug>/scenes.js`
- Lis `engine/studio/GUIDE.md` en entier (dont « Rendu poussé »), puis écris les scènes à partir de ton storyboard
  (`export const scenes = { id: async (at, subs, dur) => shot }`, un plan par entrée de `episode.json`). Tu peux ajouter des fichiers dans le dossier de l'épisode.
- **Tous les plans sont en rendu poussé** (`beauty` et `sky` dans `shot()`).
- Le dernier plan (`cta`) est une scène originale liée au sujet, qui montre « La Notif » : jamais le même écran de fin.
- ZONES SÛRES TIKTOK (obligatoire) : toute inscription et tout élément important reste entre x 120 et 900, y 250 et 1260 (image 1080x1920).
  Les sous-titres sont posés par le moteur, centrés à y=1110 : rien d'utile à lire entre y 960 et 1260.
- Logos : autorisés quand la vidéo compare ou cite des marques. Jamais dessinés à la main : icônes officielles du paquet npm `simple-icons` (CC0),
  voir `episodes/2026-12-09-soir-quitter-icloud-google/`. Pas de reproduction d'un produit précis présenté comme la vraie photo, ni personnage connu, ni visage réel.
- Pas de fausse notification au début, pas de badge « La Notif » en haut à gauche.
- Un paquet npm de plus : `npm install --save` (les machines de calcul installent seulement ce que `package.json` liste).

## 5. Fabriquer et contrôler
La clé ElevenLabs donnée par la tâche se passe en variable `ELEVENLABS_API_KEY` à la commande.
Elle ne va dans aucun fichier : le dépôt est public.

    python3 engine/voice.py episodes/<slug> out/<slug>
    node engine/render.mjs <slug> --stills     # puis REGARDE out/<slug>/storyboard.jpg et les images en grand (still-*.jpg)

**Relecture exigeante, au moins trois passes** : regarde chaque image comme un directeur artistique d'un média qui
refuserait la vidéo. Note de 1 à 5 : effet « waouw », réalisme (matières, lumière, modèles qui ne font pas jouet), composition (sujet grand, rien de coupé ni
superposé), lisibilité sur un petit écran, variété entre les plans, accroche. Tout ce qui est sous 4 est à refaire (`--only=<plan>` pour revoir).
Vérifie aussi que le visuel ne contredit ni la voix ni les chiffres. Le calcul distant coûte des heures : ne le lance qu'après une relecture complète.

**Calcul des images sur GitHub Actions** (36 machines, 1 à 2 h 30), à lancer **au plus tard à 8h30 (midi) ou 14h30 (soir)** :

    sh engine/distant.sh <slug> <midi|soir>              # envoie (commit + push sur main)
    sh engine/distant.sh <slug> <midi|soir> --attendre   # au premier plan, timeout 600000 ; code 3 = relancer la même commande
    python3 engine/check.py <slug>                       # puis REGARDE out/<slug>/check.jpg

Pendant le calcul, ne termine pas ton tour : relance `--attendre` jusqu'à la vidéo.
**Secours** : si le calcul distant échoue (code 1) et qu'une correction relancée ne peut plus finir à temps, ou s'il n'a rien rendu à 10h30 (midi)
ou 16h30 (soir), calcule ici sans le mode poussé, en arrière-plan (`run_in_background`, timeout 7200000), environ 1 h 30 :

    node engine/render.mjs <slug> --rapide

Signale dans le compte rendu que le secours a servi.

## 6. Publier
1. `sh engine/publish.sh <slug>` imprime l'URL publique de la vidéo.
2. Buffer `get_account` puis `list_channels` pour les identifiants. Buffer `create_post` : `schedulingType: automatic`, `mode: customScheduled`,
   `dueAt` aujourd'hui à 12:30 ou 18:30 avec le décalage de Paris (voir `get_account`) ; heure dépassée = `shareNow` (TikTok).
   - **YouTube : UN SEUL envoi par 24 h glissantes, et seulement par la tâche de MIDI.** La tâche du soir publie sur TikTok uniquement (constaté du 15 au 20 décembre : tout envoi à moins de 24 h du précédent échoue avec « daily posting limit », même à quelques secondes près).
     Tâche de midi : `list_posts` sur la chaîne YouTube (statuts `sent` et `scheduled`, les `error` ne comptent pas), prends l'heure la plus récente (`sentAt`, sinon `dueAt`).
     `dueAt` YouTube = la plus tardive de : 12:30 aujourd'hui, ou cette heure + 24 h + 3 min (arrondie à la minute supérieure). L'heure glisse donc de quelques minutes par jour : c'est voulu.
     Si le résultat dépasse 16:00, ne mets rien sur YouTube ce jour-là et note-le dans `historique.md` (le lendemain repart à 12:30).
     Si ce `dueAt` est déjà passé, utilise `shareNow`.
   - TikTok (chaîne `la_not1f`) : texte = titre + légende ; `metadata.tiktok.isAiGenerated: true`.
   - YouTube (chaîne `La Notif`) : texte = légende + sources ; `metadata.youtube` = {type: "short",
     title, categoryId: "28", privacy: "public", madeForKids: false, isAiGenerated: true}.
3. Buffer `get_post` : vérifie que chaque post créé est programmé, sans erreur (midi : TikTok et YouTube ; soir : TikTok).

## 7. Garder la trace
Ajoute une ligne à `historique.md` (colonne Template : « studio » ; colonne Look : l'idée visuelle en quelques mots), puis commit (episodes/, historique.md et les objets ajoutés à engine/studio/), `git pull --rebase`, `git push origin main`.
Toujours sur `main`, jamais sur une autre branche : l'exécution suivante ne lit que `main`.

## En cas de problème
Deux tentatives de correction au maximum (hors secours ci-dessus). Si ça échoue encore (voix, quota, rendu, contrôle, publication) :
ne publie rien, ajoute « créneau sauté » et la raison dans `historique.md`, pousse, et termine en le disant.
Ne remplace jamais la voix ElevenLabs par une autre. Dans `engine/`, tu peux AJOUTER des objets, des effets et des outils réutilisables dans `engine/studio/` ; ne modifie l'existant que pour réparer une panne.
Ne touche pas à `.github/workflows/` (le calcul distant), sauf pour réparer une panne.
