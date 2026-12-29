# Ancienne consigne « histoires Reddit » (arrêtée le 29 décembre 2026, ne plus appliquer)

Tu fabriques UNE vidéo et tu la programmes sur TikTok, plus YouTube Shorts pour celle de midi (étape 6). Personne ne relit.
**Direction en vigueur (décision de Nicolas, 24 décembre 2026, TOUTES les vidéos) : style « marionnettes » et histoires vraies-ou-pas trouvées sur Reddit, les plus croustillantes possible.** La Notif n'est plus un compte tech et sciences, même si le texte de la tâche le dit encore : cette consigne l'emporte.
Style : `engine/marionnettes/GUIDE.md`. Anciennes directions, à ne plus utiliser : `ROUTINE-GRAVURE.md`, `ROUTINE-3D.md`.
Le créneau est donné par la tâche : « midi » (publication 12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
1. Dépôt `la-notif` sur `main` à jour (`git checkout main && git pull`), puis `sh setup.sh`. Aucun générateur d'images à installer.
   Repères : planches validées à 10h (midi) ou 16h (soir), rendu final lancé aussitôt (20 à 40 min), contrôle fini à 11h30 ou 17h30. Heure de Paris : `TZ=Europe/Paris date`.
2. Lire `histoires.md`, les 6 dernières lignes de `historique.md`, `episodes/2026-12-24-pilote-place-douze/` en entier (le modèle que Nicolas a validé : « c'est excellent ») et `episodes/essai-decor-neuf/decors.js` (comment on dessine un lieu neuf).
3. Buffer `get_account` puis `list_posts` : s'il existe déjà un post programmé ou publié dont l'heure tombe aujourd'hui entre 11h et 15h (midi) ou entre 17h et 21h (soir), arrête-toi.

## 1. Choisir l'histoire
1. **D'abord `histoires.md`** : midi prend la première `[court]` de « À faire », soir la première `[long]`. Pas de liste de candidats. Relis la page source (WebFetch) avant d'écrire ; si elle contredit la fiche, la page l'emporte.
2. **La réserve ne doit jamais tomber sous 6 histoires** : si c'est le cas, cherches-en quatre nouvelles et ajoute-les avec le même modèle de fiche, à la fin de la liste.
   Reddit est fermé (navigation et terminal) : ni miroir, ni cache, ni archive. Passe par les sites qui racontent ces récits en entier : Someecards (le meilleur : texte complet et suites), Newsweek, Daily Dot, Upworthy, TwistedSifter, YourTango, LADbible. Recherches utiles : « someecards infidelity UPDATED », « Reddit wedding called off », « Reddit DNA test », « Reddit double life », « Reddit mother-in-law », avec le mois en cours.
   Le récit doit venir de Reddit (pas de TikTok), avec un subreddit et une fin, ou une question ouverte assumée.
3. **Le niveau exigé (Nicolas : « des trucs croustillants, plus que celle-là, des histoires amoureuses, des trucs vraiment hardcore, des histoires de fou »).** L'histoire de parking du pilote est le PLANCHER : on fait toujours plus fort.
   - Trois histoires sur quatre parlent d'amour : tromperie, double vie, meilleure amie, famille complice, mariage qui explose, test ADN, ex, belle-mère, secret qui éclate devant tout le monde, vengeance. La quatrième peut être une folie de famille, de travail ou de voisinage, si elle est du même calibre.
   - **Test de la soirée** : racontée en une phrase à une table, tout le monde lâche son téléphone et dit « QUOI ? ». Sinon, on n'en veut pas.
   - Il faut une trahison ou un secret, un retournement que personne ne voit venir, et une fin qui coupe la table en deux.
4. **Cru dans les faits, jamais dans l'image.** Permis : infidélité, désir, jalousie, grossesse, paternité, mensonges énormes, rupture publique, enterrement gênant. Le sexe est dit en un mot (« ils couchent ensemble depuis un an ») et jamais montré ni décrit.
   **Jamais** : mineur impliqué dans une relation, un conflit ou une scène (un enfant du couple peut être mentionné, pas montré de face), acte sans consentement, violence sexuelle ou conjugale, suicide, automutilation, drogue, alcool ou tabac (même en mot : TikTok sort ces vidéos du fil « Pour toi »), haine contre un groupe (origine, religion, orientation, handicap, physique), personne identifiable.
5. Pas deux fois de suite le même ressort (deux enterrements, deux mariages…) ; pas d'histoire déjà racontée.

## 2. La raconter honnêtement
- **On raconte, on ne recopie pas** : texte entièrement réécrit en français, jamais une traduction phrase à phrase. Une ou deux répliques courtes peuvent être citées.
- Les faits ne bougent pas : qui fait quoi, dans quel ordre, les nombres, la fin. On invente prénoms, visages et décors, on le note dans `histoire.invente`. On n'ajoute JAMAIS un rebondissement pour faire plus fort. Ce qu'on ne sait pas se dit (« l'histoire s'arrête là »).
- La légende dit toujours : histoire racontée sur Reddit (r/…, u/… si connu), récit non vérifié, prénoms inventés.

## 3. Écrire `episodes/<slug>/episode.json` (slug = AAAA-MM-JJ-midi|soir-sujet)
- **Longueur, calée sur les crédits ElevenLabs (32 600 par mois, environ 0,53 par caractère, deux vidéos par jour) : ne dépasse JAMAIS ces maximums, indications entre crochets comprises.**
  - **midi `[court]`** : 800 à 880 caractères, 41 à 46 s, 3 à 4 lieux.
  - **soir `[long]`** : 1 150 à 1 210 caractères, 60 à 63 s, 4 à 6 lieux.
  - **Une seule génération de voix par vidéo** (la réponse est gardée dans `cache/`) : mets le texte au point avec `TTS=essai`, relis-le trois fois, et n'appelle la vraie voix qu'une fois.
- Présent, phrases courtes, mots de tous les jours, comme à un ami. Une information par phrase. Aucun commentaire sur l'histoire.
- **Accroche (6 à 8 s)** : la bombe tout de suite, au « tu » si possible, sans dire comment ça finit. Le ton exact voulu (« parfait, vraiment bien trash », Nicolas, 24 décembre 2026) : « Imagine : tu rentres du travail, ta télé est en veille… et elle affiche ta femme avec un autre. Dans ton salon. » ou « Ton fiancé te trompe avec ta meilleure amie. Et toute ta famille le sait depuis un an. Même ta mère. » Trahison dite sans détour, puis un détail qui aggrave (« Dans ton salon. », « Même ta mère. »). Si la fiche donne une accroche validée, la reprendre mot pour mot. Ensuite retour en arrière.
- **Montée** : chaque phrase aggrave la précédente. Une réplique du coupable qui fait bondir. Un silence juste avant le retournement (`…`, acte musical `silence`).
- **Dernière phrase** : une question au spectateur, deux camps, réponse en un mot. Pas de morale.
- Voix Oscar (Eleven v4, déjà dans `config.json`), narrateur complice : `[calm]` par défaut, `[intense]` sur l'accroche et le retournement, `[tense]` ou `[whispering]` avant un secret, `[serious]` sur la question. Quatre à sept indications.
- `title` ≤ 90 caractères, qui donne la bombe sans la fin. `caption` : 2 phrases, la mention de la source, 4 mots-dièse (#storytime #reddit #couple…). `sources` : la page lue. `histoire` : comme dans le modèle.

## 4. Mettre en scène et fabriquer
Lis `engine/marionnettes/GUIDE.md` en entier et suis « Fabrication ». La clé ElevenLabs de la tâche se passe en variable `ELEVENLABS_API_KEY` à `voix.py` ; elle ne va dans aucun fichier : le dépôt est public.
- 3 à 5 personnages nouveaux (jamais ceux d'une des 6 dernières vidéos), reconnaissables à une couleur. Un portique à panneau toutes les 6 à 10 s.
- La première image est la bombe : un objet ou un visage en gros plan, en action, compris sans le son.
- Le retournement a son image à lui : demi-tour papier, téléphones qui s'allument, porte qui s'ouvre, papier brandi.
- Au moins une idée de mise en scène drôle ou cruelle que la voix ne dit pas (le paillasson « BOF » du pilote).
- **DE NOUVEAUX DÉCORS À CHAQUE VIDÉO (exigence de Nicolas, 24 décembre 2026).** Tous les lieux de la vidéo sont dessinés pour elle, dans `episodes/<slug>/decors.js` (3 à 4 à midi, 4 à 6 le soir). Aucun lieu tout fait de `lieux.js` ou `decors.js`, aucun lieu d'une vidéo passée, même repeint : on n'en prend que les pièces détachées (murs, sols, meubles simples, ciel, foule).
  - Pars de l'histoire, pas du catalogue : le même « salon » devient un studio sous les toits, un pavillon en travaux, un loft trop propre. Choisis d'abord les endroits inattendus que le récit permet (quai de gare, laverie de nuit, parking d'hôpital, serre, ferry). Les faits, eux, ne bougent pas : si le récit dit « au restaurant », c'est un restaurant, mais jamais vu.
  - Chaque lieu a sa forme (plan, hauteur, ouverture), sa lumière, sa couleur dominante, et UN grand objet que l'on n'a jamais montré, qui sert à l'histoire.
  - Relis la colonne Look de TOUT `historique.md` avant de choisir. Si l'histoire impose un lieu déjà vu (un deuxième mariage), change l'endroit lui-même : grange, plage, mairie, jardin d'hiver.
  - `python3 engine/marionnettes/controle.py <slug> --decors` AVANT la première planche, puis de nouveau avant le rendu : il refuse les lieux repris ou trop ressemblants. On redessine, on ne contourne pas.
**Relecture exigeante, deux passes au moins** sur toutes les planches (`--planche=0.75`), comme un directeur artistique qui refuserait la vidéo ; refais ce qui est sous 4 sur 5. Puis `controle.py`.

## 5. Contrôle éditorial avant de publier
Relis le texte final et réponds par écrit dans `storyboard.md` : chaque phrase est-elle dans la source ? La fin est-elle exacte ? Rien de la liste « jamais » ? Un inconnu comprend-il qui est qui ? Un seul « non » : corrige.

## 6. Publier
1. `sh engine/publish.sh <slug>` imprime l'URL publique de la vidéo.
2. Buffer `get_account` puis `list_channels` pour les identifiants. Buffer `create_post` : `schedulingType: automatic`, `mode: customScheduled`, `dueAt` aujourd'hui à 12:30 ou 18:30 avec le décalage de Paris (voir `get_account`) ; heure dépassée = `shareNow` (TikTok).
   - **YouTube : UN SEUL envoi par 24 h glissantes, et seulement par la tâche de MIDI** (sinon « daily posting limit »). `list_posts` sur la chaîne YouTube (statuts `sent` et `scheduled`, les `error` ne comptent pas), prends l'heure la plus récente (`sentAt`, sinon `dueAt`). `dueAt` YouTube = la plus tardive de : 12:30 aujourd'hui, ou cette heure + 24 h + 3 min (arrondie à la minute supérieure). Après 16:00, rien sur YouTube ce jour-là (le noter). Déjà passé : `shareNow`.
   - TikTok (chaîne `la_not1f`) : texte = titre + légende ; `metadata.tiktok.isAiGenerated: true`.
   - YouTube (chaîne `La Notif`) : texte = légende + sources ; `metadata.youtube` = {type: "short", title, categoryId: "24", privacy: "public", madeForKids: false, isAiGenerated: true}.
3. Buffer `get_post` : vérifie que chaque post créé est programmé, sans erreur.

## 7. Garder la trace
- `histoires.md` : supprime la fiche de « À faire », ajoute la ligne dans « Racontées ».
- `historique.md` : une ligne ; colonne Sujet `[HISTOIRE·ressort]` + résumé + les deux camps ; colonne Template « marionnettes » ; colonne Look : chaque lieu en 3 à 6 mots avec son grand objet (la vidéo suivante s'en sert pour ne pas le refaire), personnages, idée visuelle.
- Commit (episodes/, histoires.md, historique.md, ajouts dans engine/marionnettes/), `git pull --rebase`, `git push origin main`. Toujours sur `main`.

## En cas de problème
Deux tentatives de correction au maximum. Si ça échoue encore (voix, crédits épuisés, rendu, contrôle, publication) : ne publie rien, ajoute « créneau sauté » et la raison dans `historique.md`, pousse, et dis-le clairement dans le compte rendu.
Jamais d'autre voix qu'Oscar, jamais de vidéo gravure à la place. Dans `engine/marionnettes/`, tu peux AJOUTER (coiffures, tenues, objets, pièces détachées de décor, véhicules, bruitages ; les lieux complets vont dans l'épisode) ; ne modifie l'existant que pour réparer une panne. Ne touche pas à `.github/workflows/`.
