# La Notif : consigne de chaque exécution

Tu fabriques UNE vidéo et tu la programmes sur TikTok, plus YouTube Shorts pour celle de midi (voir étape 5). Personne ne relit.
**Direction artistique de la chaîne (décision de Nicolas du 22 décembre 2026, pour TOUTES les vidéos) : style « gravure », voix OSCAR, musique PHONK.** Le style est décrit dans `engine/gravure/GUIDE.md`. L'ancien style 3D est archivé dans `ROUTINE-3D.md` : ne t'en sers pas.
Le créneau est donné par la tâche qui te lance : « midi » (publication 12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
1. Le dépôt `la-notif` est normalement déjà cloné ; sinon le cloner avec droit de pousser.
   Se mettre sur `main` à jour (`git checkout main && git pull`), puis `sh setup.sh` et `sh engine/gravure/installer.sh`.
   **Une vidéo demande environ deux heures** : publication à 12h30 ou 18h30, départ environ six heures avant. Regarde l'heure à chaque étape.
2. Lire `historique.md` ; `episodes/essai-gravure-courrier/episode.json` sert de modèle pour la structure du fichier. Date et heure de Paris : `TZ=Europe/Paris date`.
3. Buffer `get_account` puis `list_posts` : s'il existe déjà un post programmé ou publié dont l'heure tombe
   aujourd'hui entre 11h et 15h (créneau midi) ou entre 17h et 21h (créneau soir), heure de Paris, arrête-toi.

## 1. Choisir le sujet : le plus accrocheur possible
- D'abord, lis `sujets-imposes.md` : s'il y a un sujet « À faire », c'est CE sujet-là (demande du propriétaire), sans liste de candidats. Écris l'épisode dessus, vérifie-le (étape 2) et déplace-le dans « Fait » avec la date et le dossier. Si la vérification échoue, ne publie rien et note la raison dans `historique.md`. Sinon, choix libre ci-dessous.
- **LIGNE ÉDITORIALE : DES SUJETS CLIVANTS QUI TOUCHENT N'IMPORTE QUI (décision de Nicolas du 23 décembre 2026, toutes les vidéos ; la DA ne change pas).** En cas de contradiction avec la suite, cette règle l'emporte.
  1. **Filtre « ça me touche »** (éliminatoire, avant tout le reste) : le spectateur est concerné dans SA vie, sans être passionné de tech. Complète la phrase « demain, ça change ton/ta/tes… » : argent, travail, couple, enfants, parents, école, téléphone, voiture, logement, vie privée. Si tu n'y arrives pas avec un fait vrai, ou si le sujet ne touche que les clients d'un service peu répandu, écarte-le. Une histoire étonnante qui n'arrive qu'à d'autres (un labo, une entreprise, un pays lointain) ne passe pas.
  2. **Filtre « deux camps »** : la question partage une tablée en deux, et chaque camp a un vrai argument. Écris les deux camps en une ligne chacun dans `storyboard.md` ; si l'un des deux est ridicule ou vide, change de sujet ou d'angle.
  3. **Construction** : l'accroche met le spectateur dans un camp (« Ton patron te remplacerait par une IA ? ») ; un fait vérifié donne raison au camp A ; un autre, vérifié aussi, donne raison au camp B ; la fin NE TRANCHE PAS et demande son camp au spectateur, en une question à deux réponses courtes qu'il peut écrire en commentaire, avec l'abonnement dans la même phrase.
  4. **Loyal** : les deux camps ont un temps comparable et leur meilleur argument, pas une caricature. C'est la question qui pique, jamais un fait gonflé. Pas d'insulte envers un camp.
  5. **On clive sur** les usages, l'argent, le couple, le travail, l'école, les générations, la vie privée. **Jamais sur** l'origine, la religion, le genre, l'orientation sexuelle, le handicap ou le physique des gens. Une loi ou une mesure politique : ce qu'elle change pour le spectateur, les arguments des deux côtés, sans parti ni consigne de vote.
  6. **Exemples de questions** (pistes, à relier chacune à un fait récent et à deux sources ; varie, ne les enchaîne pas dans l'ordre) : fouiller le téléphone de l'autre, amour ou trahison ? parler à une IA amoureuse, est-ce tromper ? ton patron te remplacerait par une IA ? un collègue qui fait tout avec ChatGPT, tricheur ou malin ? un smartphone à 8 ans ? les réseaux interdits avant 15 ans ? garder sa voiture essence ? un téléphone à plus de 1 000 € ? des caméras à IA dans la rue ? faire reparler un mort avec une IA ? ChatGPT à l'école ?
  Ne reprends pas la même question à moins de 30 jours, ni le même domaine (couple, travail, école…) deux vidéos de suite.
- Thème : tech et sciences, au sens large, avec un tri voulu par Nicolas : MOINS D'ESPACE (pas plus d'un sujet spatial sur cinq vidéos), PLUS de sujets qui parlent au plus grand nombre (téléphone, internet, argent du quotidien côté tech, vie privée, objets, corps, animaux, records). Au moins un sujet très grand public sur deux. Tech et sciences, au sens large (espace, IA, téléphones et objets, internet, jeux vidéo côté technique,
  physique, animaux, corps humain, ingénierie, records, histoire des inventions).
- **PRIORITÉ (demande du propriétaire du 15 décembre) : les sujets d'actualité tendance qui parlent au plus grand monde.** Ce dont tout le monde parle aujourd'hui
  en tech et sciences (géants du numérique, téléphones, applications utilisées par des millions de gens, IA grand public, pannes, prix, jeux très attendus, événements
  scientifiques médiatisés). Repère-les d'abord : recherches web sur l'actualité du jour (français puis anglais), ce qui domine les sites généralistes et les réseaux.
  Un sujet de niche, même fascinant, passe après une actu que des millions de gens ont vue passer. Les faits intemporels ne servent que si aucune actu tendance ne tient.
  Lien avec les chiffres TikTok (36 vidéos, nov.-déc.) : les mieux regardées étaient des questions concrètes ou de gros chiffres sur des objets connus de tous.
- **TOUTES LES VIDÉOS SONT « ÉMOTION » (décision du propriétaire du 15 décembre, pour tester à fond) : trois thèmes, LA PEUR, L'ARGENT, L'AMOUR.**
  Chaque vidéo prend l'actualité tendance (règle ci-dessus) sous l'angle d'un de ces trois thèmes. Thème (depuis le 23 décembre, la rotation ne fait que départager deux sujets clivants de même force) : prends celui des trois qui n'a pas servi depuis le plus longtemps
  (regarde les `[ÉMOTION·PEUR]`, `[ÉMOTION·ARGENT]`, `[ÉMOTION·AMOUR]` de `historique.md` ; au tout début, ordre PEUR, ARGENT, AMOUR). Si aucune actu tendance ne tient pour ce thème,
  prends le suivant dans l'ordre plutôt que de forcer un sujet faible. Le thème est l'émotion, le sujet reste la technologie.
  Mêmes règles que toutes les vidéos : accroche en 8 mots, temps forts.
  - **PEUR** : arnaques par SMS ou appel, faux sites, clonage de voix, fuites de données, piratage, « mon téléphone m'écoute-t-il ? », ce que savent vos applications.
    Ton factuel, jamais alarmiste. Donne l'état des faits et ce que recommandent les organismes officiels (en les citant) ; n'explique JAMAIS à un spectateur comment réaliser
    une arnaque ou une intrusion.
  - **ARGENT** : abonnements qui s'accumulent, prix cachés ou en hausse, frais, comment les applications poussent à dépenser, paris en ligne, achats dans les jeux.
    Règle déjà en vigueur : aucun conseil de placement, on ne dit pas où mettre son argent.
  - **AMOUR** : applications de rencontre et leurs algorithmes, ghosting, jalousie et notifications, IA « compagnon », ce que le téléphone fait aux couples.
  - Il faut un **fait récent et vérifiable** (étude, rapport, mise à jour d'une appli, loi, chiffre officiel, décision d'une plateforme) : jamais une opinion ou une généralité présentée comme un fait.
    Deux sources indépendantes, comme pour tout sujet.
  - **N'évoque JAMAIS la drogue, l'alcool ni le tabac, ni en mot ni en image**, même par comparaison (« comme une drogue », « shoot de dopamine » compris). TikTok réserve ce contenu
    aux plus de 18 ans et le sort du fil « Pour toi », donc de la diffusion. Dis « dépendance », « habitude », « boucle de récompense ».
  - Ton factuel et bienveillant : aucun conseil de santé, aucun diagnostic, rien qui culpabilise ; pas de généralité sur les hommes ou les femmes ; pas de particulier nommé
    (une victime d'arnaque non plus) ; pas de scène de violence conjugale ; pas de mineur à l'image. Une étude se présente comme une étude (qui, combien de personnes).
  - Dans `historique.md`, commence la colonne Sujet par `[ÉMOTION·PEUR]`, `[ÉMOTION·ARGENT]` ou `[ÉMOTION·AMOUR]` : ajoute `[CLIVANT·domaine]` juste après (ex. `[ÉMOTION·AMOUR] [CLIVANT·couple]`) et finis la colonne par les deux camps. C'est ce qui permet de comparer les thèmes entre eux
    et aux vidéos d'avant le 16 décembre (le propriétaire suit les statistiques TikTok).
- Vidéos avec animaux : suspendues depuis le 19 décembre, tant que le propriétaire ne les réautorise pas (règles gardées dans `ROUTINE-3D.md`).
- Cherche large (actualité du jour en français et en anglais, découvertes, faits intemporels étonnants).
  Liste au moins 10 candidats qui passent les deux filtres de la ligne éditoriale, note chacun sur 5 : impact sur la vie du spectateur (compte double), force du clivage (compte double), surprise (racontable en une phrase qui fait dire « quoi ? »),
  proximité avec le spectateur, force visuelle en gravures (objets, gestes, personnages, symboles faciles à dessiner), fraîcheur. Prends le meilleur total. 
- Politique, guerre, faits divers avec victimes, santé, argent, rumeurs et fuites : autorisés dès qu'ils touchent
  à la tech ou aux sciences (choix du propriétaire). Ton factuel, sans prise de parti ni image choquante.
  Une rumeur est annoncée comme rumeur, avec qui la rapporte. On rapporte les faits, sans dire au spectateur
  quoi prendre pour sa santé ni où mettre son argent.
- Écarte : sujet déjà traité (historique, 60 jours), particuliers nommés.

## 2. Vérifier
- Chaque chiffre et chaque affirmation : deux sources indépendantes, ou une source primaire (agence, revue, fabricant).
- Pas confirmé = on coupe la phrase ou on change de sujet (sauf rumeur présentée comme telle). Le titre ne promet rien que la vidéo ne tienne.

## 3. Écrire `episodes/<slug>/episode.json` (slug = AAAA-MM-JJ-midi|soir-sujet)
- Même structure que le modèle : `slug` (identique au dossier), `style` (« gravure »), `musique` (toujours « phonk »), `plans`, `gravures`, `title` (≤ 90 caractères), `caption`
  (2 phrases + 4 mots-dièse), `sources` (au moins 2 sites différents).
- **Durée selon le créneau (test lancé le 21 décembre 2026, voir `analyse-stats.md`) :**
  - **midi = format COURT** : 26 à 31 s, 530 à 600 caractères prononcés (Oscar dit environ 20 caractères par seconde, sans compter les indications entre crochets), 24 à 32 plans. Une seule idée, un seul rebondissement : garde l'accroche, le fait qui renverse, la chute. Jamais sous 26 s (`controle.py` refuse sous 25 s) ; vérifie la « durée totale » affichée par `voix.py`.
  - **soir = format habituel** : 40 à 48 s, 800 à 930 caractères prononcés, 36 à 46 plans.
  Les deux : tutoiement, chaque plan porte un morceau de phrase de 2 à 5 mots. Tout le reste de cette consigne (sources, temps forts, accroche, chute) est identique.
- **Parle au spectateur, au « tu », le plus possible (demande du propriétaire du 15 décembre).** Chaque fait est ramené à LUI : « ta connexion internet », « ton téléphone »,
  « ton forfait », « tes données », « ta batterie », « ta facture », « tu paies », « tu reçois », « ça te concerne ». Exemple : pas « 99 % du trafic Internet passe par des câbles »
  mais « 99 % de ta connexion passe par des câbles au fond de l'océan ». Pas « les utilisateurs d'iPhone », mais « toi qui as un iPhone ». Pas de « on » ni de « les gens » quand
  « tu » est possible. Au moins une phrase sur deux contient « tu », « ton », « ta » ou « tes », accroche et dernière phrase comprises. Si le sujet semble lointain
  (une sonde, un satellite), trouve le lien avec lui : ce que ça change pour son téléphone, son argent, son quotidien, et dis-le. Reste exact : ne prétends pas qu'un fait le touche s'il ne le touche pas.
- **Attise l'émotion du spectateur (demande du propriétaire du 15 décembre).** Une vidéo qui informe sans faire ressentir est refusée.
  1. **Choisis UNE émotion cible** avant d'écrire, une seule : peur, inquiétude, surprise, indignation, émerveillement, fierté, amusement, soulagement, curiosité brûlante.
     Écris-la en tête de `storyboard.md` (« émotion : … ») ; tout (texte, voix, image, son) sert cette émotion.
  2. **Dessine l'arc en trois temps** : (a) un enjeu personnel dès la première phrase, ce que le spectateur risque ou gagne ; (b) la tension qui monte, avec un fait qui aggrave
     ou renverse l'attente ; (c) le dénouement, chute ou révélation, dans la TOUTE dernière phrase (le dernier fait qui remet tout en balance, puis la question « t'es dans quel camp ? » : on ne tranche pas). Pas de plateau.
  3. **Le concret frappe plus que l'abstrait** : un chiffre ramené à un objet ou à une somme de sa vie (« 682 dollars, c'est ton prochain téléphone »), un détail précis et visuel,
     jamais une généralité.
  4. **Joue la voix** : trois à cinq indications entre crochets par vidéo (`[whispering]`, `[tense]`, `[shocked]`, `[calm]`, `[serious]`, `[grave]`) ; pas de `[playful]` ni `[amused]` (ton sérieux), une pour chaque changement d'émotion ;
     ponctuation orale pour les silences (`…`, `—`) juste avant la révélation. Phrases courtes dans la tension, un peu plus longues dans le soulagement.
  5. **Image et son au service du moment** : le `flash` le plus fort tombe sur le sommet émotionnel ; impact sonore sur la révélation, montée juste avant, calme visuel et sonore juste avant le choc
     pour le faire ressortir.
  6. **Reste vrai** : l'émotion vient des faits, jamais d'une exagération. Pas de fausse urgence, pas de catastrophisme, pas de promesse que la vidéo ne tient pas, pas de culpabilisation.
     Un fait incertain reste annoncé comme incertain, même si cela refroidit le moment.
- **Accroche (règle du propriétaire du 15 décembre, appuyée sur les statistiques TikTok : les spectateurs décrochent en moyenne vers 5 s) :**
  1. La première phrase fait 8 mots au plus (environ 2 s) : un **chiffre énorme** ou une **question concrète** (« Pourquoi… », « Combien… »), jamais un contexte
     (pas de « Le cabinet X prévoit… », « Selon une étude… » : le chiffre d'abord, la source ensuite).
  2. Pose dans les 5 premières secondes une **question ouverte** (les deux camps sont posés, le fait le plus fort n'arrive qu'à la fin) ; la dernière phrase la renvoie au spectateur.
  3. **Test des 5 secondes** avant de valider : « si je ne voyais que ces 5 secondes (voix, image, son), est-ce que je resterais ? » Sinon, réécris l'accroche.
  4. **Test du 21 décembre (les deux créneaux) : un objet que le spectateur possède, et un paradoxe.** La première phrase nomme un objet ou un geste de sa vie (téléphone, courrier, console, câble, message, chargeur…)
     et lui colle quelque chose qui cloche ou un prix ; la toute première image montre CET objet en gros plan, en action. Pas de marque peu connue ni de menace abstraite en ouverture.
     Choisis de préférence un sujet qui permet cette ouverture.
- La première phrase est l'accroche : pas de bonjour, pas de mise en contexte.
- Nombres : 36{trente-six} (affiché{prononcé}). Mot fort entre *astérisques*, un par groupe au plus.
- Écris pour l'oral : phrases parlées, de longueurs variées, avec des relances. Lis le texte à voix haute dans ta tête avant de valider.
- Voix Oscar en Eleven v4 (déjà réglée dans `config.json`, ne mets pas d'autre voix dans l'épisode) : dirige toujours le jeu, avec des indications en anglais entre crochets (`[intense]`, `[fast-paced]`, `[angry]`, `[serious]`, `[tense]` : ce qui a été validé avec Oscar est `[intense]` sur l'accroche, `[fast-paced]` sur les faits, `[angry]` sur le retournement),
  écrites dans `dit`, jamais affichées. Trois à cinq par vidéo, dont une au début de l'accroche, une par changement d'émotion, adaptées au sujet (ton énervé mais crédible, débit soutenu).
- Derniers mots : « Abonne-toi à *La~Notif* » glissé dans la toute dernière phrase, moins de 3 s, sur une gravure forte liée au sujet ou la cloche.
- **Boucle, seulement si le sujet s'y prête** (jamais forcée) : quand la fin peut se raccorder à l'accroche, fais en sorte que la dernière phrase se prolonge naturellement
  sur la première et que la dernière image rejoigne le plan d'ouverture. Dans le storyboard, note « boucle : oui » ou « boucle : non ».
- Bruitages : posés automatiquement par `son.py`. Un coup grave accompagne chaque `flash` (3 à 5 par vidéo, au moins 4 s d'écart, demande de Nicolas du 16 décembre) ; ne rien ajouter d'autre.

## 3 bis. Mettre en images (le style « gravure »)
Lis `engine/gravure/GUIDE.md` en entier, puis découpe le texte en `plans`. Tu es le monteur : chaque syntagme a SON image.
- **Trouve l'image juste ou drôle, pas l'image évidente** : prends l'expression au pied de la lettre, fais un raccourci, un détournement (une tête remplacée par un objet, un objet qui en poursuit un autre). Au moins cinq plans doivent surprendre.
- **Accroche** : la première image est l'objet du spectateur en gros plan, posé avec un `glitch` ; un `chiffre` géant ou un `flash` dans les 3 premières secondes.
- **Montage** : alterne fond noir et rouge, grand et petit objet, objet seul, chiffre et trait rouge. Une même gravure ne revient que si elle est le fil rouge.
- **Texte à l'écran** : les sous-titres, les chiffres et de rares mots géants (`mot`), qui répètent ou contredisent la voix. Jamais de phrase, jamais de source à l'écran.
- **Ne te répète pas** : lis les `episode.json` des 4 dernières vidéos gravure ; ne reprends ni leur ouverture, ni leur fil rouge, ni plus de deux de leurs gravures.
- Interdits qui restent : fausse notification au début, badge « La Notif », logos dessinés, visage ou personnage réel, personnage de fiction connu, animal ou personne blessée, images copiées d'un autre compte.
- Écris l'idée visuelle, le fil rouge et les cinq plans surprenants dans `episodes/<slug>/storyboard.md` (10 lignes).

## 4. Fabriquer et contrôler
Suis « Fabrication » dans `engine/gravure/GUIDE.md`. La clé ElevenLabs donnée par la tâche se passe en variable `ELEVENLABS_API_KEY` à la commande `voix.py` ; elle ne va dans aucun fichier : le dépôt est public.
**Relecture exigeante, deux passes au moins**, comme un directeur artistique qui refuserait la vidéo : chaque gravure est-elle nette, entière, sans main ratée ni faux texte ? Se comprend-elle en une seconde ? Le sous-titre est-il lisible, rien ne le recouvre ? Le visuel contredit-il la voix ou un chiffre ? Refais ce qui est sous 4 sur 5.
Repères : gravures finies à 10h (midi) ou 16h (soir), vidéo contrôlée à 11h30 ou 17h30.
**Secours** si le générateur ne marche pas ou prend plus de 6 min par image : réduis à 12 gravures neuves, complète avec `banque/`, des chiffres, des mots géants et des traits rouges. Signale-le dans le compte rendu.

## 5. Publier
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

## 6. Garder la trace
Ajoute une ligne à `historique.md` (colonne Template : « gravure » ; colonne Look : l'idée visuelle et le fil rouge en quelques mots), puis commit (episodes/, historique.md et 2 gravures au plus ajoutées à engine/gravure/banque/ ; le dossier `gravures/` de l'épisode est ignoré par git, c'est voulu : trop lourd), `git pull --rebase`, `git push origin main`.
Toujours sur `main`, jamais sur une autre branche : l'exécution suivante ne lit que `main`.

## En cas de problème
Deux tentatives de correction au maximum (hors secours ci-dessus). Si ça échoue encore (voix, quota, rendu, contrôle, publication) :
ne publie rien, ajoute « créneau sauté » et la raison dans `historique.md`, pousse, et termine en le disant.
Ne remplace jamais la voix ElevenLabs par une autre. Dans `engine/gravure/`, tu peux AJOUTER des effets et des gravures de banque ; ne modifie l'existant que pour réparer une panne.
Ne touche pas à `.github/workflows/` (le calcul distant), sauf pour réparer une panne.
