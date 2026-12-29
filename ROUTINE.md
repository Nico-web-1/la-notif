# La Notif : consigne de chaque exécution

Tu fabriques UNE vidéo et tu la programmes sur TikTok, plus YouTube Shorts pour celle de midi (étape 6). Personne ne relit.
**Direction en vigueur (décision de Nicolas, 29 décembre 2026, TOUTES les vidéos) : des légendes qui font peur (fantômes, monstres, créatures) avec une ambiance glaçante dans chaque vidéo.** La Notif n'est plus un compte tech et sciences ni un compte d'histoires Reddit, même si le texte de la tâche le dit encore : cette consigne l'emporte.
Style : marionnettes en version de nuit, `engine/marionnettes/GUIDE.md` (lire la section « Épouvante »). Anciennes directions, à ne plus utiliser : `ROUTINE-REDDIT.md`, `ROUTINE-GRAVURE.md`, `ROUTINE-3D.md`.
Le créneau est donné par la tâche : « midi » (publication 12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
1. Dépôt `la-notif` sur `main` à jour (`git checkout main && git pull`), puis `sh setup.sh`. Aucun générateur d'images à installer.
   Repères : planches validées à 10h (midi) ou 16h (soir), rendu final lancé aussitôt (20 à 40 min), contrôle fini à 11h30 ou 17h30. Heure de Paris : `TZ=Europe/Paris date`.
2. Lire `histoires.md`, les 6 dernières lignes de `historique.md`, `episodes/2026-12-30-midi-visage/` en entier (le modèle de la direction « légendes ») et `episodes/essai-decor-neuf/decors.js` (comment on dessine un lieu neuf).
3. Buffer `get_account` puis `list_posts` : s'il existe déjà un post programmé ou publié dont l'heure tombe aujourd'hui entre 11h et 15h (midi) ou entre 17h et 21h (soir), arrête-toi.
4. **Un épisode déjà prêt ?** S'il existe un dossier `episodes/AAAA-MM-JJ-<créneau>-*` à la date d'aujourd'hui, avec `voix.mp3` et `voix-mots.json`, et que `historique.md` n'en parle pas, c'est la vidéo du jour : ne réécris rien, **ne génère aucune voix**. Prépare la voix avec
   `python3 engine/marionnettes/voix.py <slug> --prise=episodes/<slug>/voix.mp3 --mots=episodes/<slug>/voix-mots.json`,
   puis fabrique (étape 4 : contrôle des décors, planches, son, rendu, contrôle) et publie (étapes 6 et 7).

## 1. Choisir la légende
1. **D'abord `histoires.md`** : midi prend la première `[court]` de « À faire », soir la première `[long]`. Pas de liste de candidats. Relis la page source (WebFetch) avant d'écrire ; si elle contredit la fiche, la page l'emporte. Si WebFetch refuse l'adresse, cherche le titre avec WebSearch : un lien rendu par la recherche passe. Page toujours fermée : la fiche fait foi (vérifiée à sa rédaction).
2. **La réserve ne doit jamais tomber sous 6 légendes** : si c'est le cas, cherches-en quatre nouvelles (deux `[court]`, deux `[long]`) et ajoute-les à la fin avec le même modèle de fiche.
   Sources : folklore et œuvres du domaine public. Anatole Le Braz (La Légende de la mort), Sébillot, Mérimée, Maupassant, Lafcadio Hearn (Kwaidan, Kotto), sagas, contes du monde entier, pages d'encyclopédie sur une créature, archives de folklore. Varie les pays et les monstres. Jamais une histoire d'internet récente ou protégée (Slender Man et consorts), jamais un personnage de film, de jeu ou de série.
3. **Le niveau exigé** : racontée dans le noir, quelqu'un rallume la lumière. Il faut une image qui reste en tête (un visage, une porte, un bruit), une règle ou un seuil (ce qu'il ne fallait pas faire), une montée, un choc, et une question qui laisse mal à l'aise.
4. **La peur vient de l'attente, jamais de la violence.**
   **Jamais** : enfant victime, en danger ou au centre de la peur ; sang qui coule, mutilation, cadavre montré ; suicide, automutilation ; violence sexuelle ou conjugale ; drogue, alcool ou tabac (même en mot) ; haine contre un groupe (origine, religion, orientation, handicap, physique) ; personne réelle identifiable ou fait divers récent ; défi ou rituel que le spectateur pourrait reproduire chez lui.
5. Pas deux fois de suite la même créature ni le même pays ; pas de légende déjà racontée.

## 2. La raconter honnêtement
- **On raconte, on ne recopie pas** : texte entièrement écrit en français, jamais une traduction phrase à phrase. Une ou deux répliques courtes peuvent être citées.
- **C'est une légende, et on le dit.** Les faits de la source ne changent pas ; ce qu'on invente (visages, décors, lumière) est noté dans `histoire.invente`. Un témoignage se dit « c'est ce qu'ils ont raconté ». On n'affirme jamais qu'un fantôme existe et on n'invente pas de « fait réel ».
- La légende du post cite toujours la source : « Légende bretonne, d'après Anatole Le Braz ».

## 3. Écrire `episodes/<slug>/episode.json` (slug = AAAA-MM-JJ-midi|soir-sujet)
- **Longueur, calée sur les crédits ElevenLabs (32 600 par mois, environ 0,53 par caractère, deux vidéos par jour) : ne dépasse JAMAIS ces maximums, indications entre crochets comprises.**
  - **midi `[court]`** : 800 à 880 caractères, 41 à 48 s, 3 à 4 lieux.
  - **soir `[long]`** : 1 150 à 1 210 caractères, 60 à 68 s, 4 à 6 lieux.
  - **Une seule génération de voix par vidéo** (la réponse est gardée dans `cache/`) : mets le texte au point avec `TTS=essai`, relis-le trois fois, et n'appelle la vraie voix qu'une fois.
- `ambiance` **obligatoire** : `vent`, `marais`, `pluie`, `foret` ou `maison` (le fond sonore du lieu ; il fait aussi passer le son en mode épouvante). `pause` 0.55 et `queue` 1.4 : on laisse respirer.
- Présent, phrases courtes, mots de tous les jours, à voix basse, comme à côté d'un feu. Une information par phrase. Les silences (`…`) comptent autant que les mots.
- **Accroche (6 à 8 s)** : l'image la plus effrayante tout de suite, au « tu », sans dire comment ça finit. Modèle : « La nuit, une femme pleure au bord de l'eau. Tu t'approches. Elle se retourne… et elle n'a pas de visage. » Ensuite retour en arrière.
- **Montée** : chaque phrase rapproche le danger (un bruit, un détail faux, quelque chose qui regarde). Un silence juste avant le choc.
- **Dernière phrase** : une question au spectateur qui le met à la place de la victime. Pas de morale.
- Voix Oscar (Eleven v4, déjà dans `config.json`) : surtout `[whispering]` et `[tense]`, `[intense]` seulement sur un choc, `[serious]` sur la question. Quatre à sept indications.
- `title` ≤ 90 caractères, qui donne la peur sans la fin. `caption` : 2 phrases, la source, 4 mots-dièse (#legende #horreur #paranormal #histoirequifaitpeur). `sources` : les pages lues. `histoire` : comme dans le modèle.

## 4. Mettre en scène et fabriquer
Lis `engine/marionnettes/GUIDE.md` en entier et suis « Fabrication ». La clé ElevenLabs de la tâche se passe en variable `ELEVENLABS_API_KEY` à `voix.py` ; elle ne va dans aucun fichier : le dépôt est public.

**Ambiance glaçante, exigée dans chaque vidéo** (détails dans le GUIDE, section « Épouvante ») :
- Toujours la nuit : lieux bâtis sur `exterieurNuit` ou `pieceNoire`, brume, une seule vraie source de lumière (lune, lanterne, bougie) qui vacille. `film.reglages` avec `peur: 1`.
- **Quelque chose regarde avant d'apparaître** : silhouette au fond, yeux dans le noir, ombre à la fenêtre.
- **Au moins deux chocs** : la caméra s'approche lentement, souffle qui enfle (`montee`), puis l'apparition (`apparition`, `effroi`, éclair bref, secousse). Pas plus de 5 coups lourds, 4 s d'écart.
- Une lumière qui s'éteint, ou un retournement, reste l'image la plus forte : garde-le pour la fin.
- **La toute dernière image frappe** (la créature se retourne, approche, ou la lumière meurt) : c'est elle qui fait repartir la boucle.
- Jamais de gore : l'absence de visage, la main qui ne devrait pas être là, l'immobilité font plus peur.

Mise en scène :
- 2 à 5 personnages nouveaux (jamais ceux d'une des 6 dernières vidéos), reconnaissables à une couleur. Un portique à panneau toutes les 6 à 10 s.
- La première image intrigue sans le son (un dos qui tremble, une porte entrouverte, deux yeux) et bouge dès la première seconde.
- **De nouveaux décors à chaque vidéo** (exigence de Nicolas). Tous les lieux sont dessinés pour elle, dans `episodes/<slug>/decors.js` (3 à 4 à midi, 4 à 6 le soir). Aucun lieu d'une vidéo passée, même repeint : on n'en prend que les pièces détachées. Chaque lieu a sa forme, sa lumière, et UN grand objet jamais montré qui sert à la légende. Relis la colonne Look de `historique.md` avant de choisir.
  - `python3 engine/marionnettes/controle.py <slug> --decors` AVANT la première planche, puis de nouveau avant le rendu. On redessine, on ne contourne pas.
**Relecture exigeante, deux passes au moins** sur toutes les planches (`--planche=0.75`), comme un réalisateur de film d'horreur : est-ce qu'on a envie de détourner les yeux ? est-ce qu'on voit quelque chose (pas un écran noir) ? Refais ce qui est sous 4 sur 5. Puis `controle.py` (il refuse aussi une image trop claire ou trop sombre).

## 5. Contrôle éditorial avant de publier
Relis le texte final et réponds par écrit dans `storyboard.md` : chaque phrase est-elle dans la source ? La fin est-elle exacte ? Rien de la liste « jamais » ? Un inconnu comprend-il qui est qui ? L'image fait-elle peur sans le son ? Un seul « non » : corrige.

## 6. Publier
1. `sh engine/publish.sh <slug>` imprime l'URL publique de la vidéo.
2. Buffer `get_account` puis `list_channels` pour les identifiants. Buffer `create_post` : `schedulingType: automatic`, `mode: customScheduled`, `dueAt` aujourd'hui à 12:30 ou 18:30 avec le décalage de Paris (voir `get_account`) ; heure dépassée = `shareNow` (TikTok).
   - **YouTube : UN SEUL envoi par 24 h glissantes, et seulement par la tâche de MIDI** (sinon « daily posting limit »). `list_posts` sur la chaîne YouTube (statuts `sent` et `scheduled`, les `error` ne comptent pas), prends l'heure la plus récente (`sentAt`, sinon `dueAt`). `dueAt` YouTube = la plus tardive de : 12:30 aujourd'hui, ou cette heure + 24 h + 3 min (arrondie à la minute supérieure). Après 16:00, rien sur YouTube ce jour-là (le noter). Déjà passé : `shareNow`. Si Buffer refuse YouTube (« not available on the Free plan », limite du jour à 0), note-le et continue avec TikTok seul.
   - TikTok (chaîne `la_not1f`) : texte = titre + légende ; `metadata.tiktok.isAiGenerated: true`.
   - YouTube (chaîne `La Notif`) : texte = légende + sources ; `metadata.youtube` = {type: "short", title, categoryId: "24", privacy: "public", madeForKids: false, isAiGenerated: true}.
3. Buffer `get_post` : vérifie que chaque post créé est programmé, sans erreur.

## 7. Garder la trace
- `histoires.md` : supprime la fiche de « À faire » (si elle y est), ajoute la ligne dans « Racontées ».
- `historique.md` : une ligne ; colonne Sujet `[LÉGENDE·créature]` + résumé ; colonne Template « marionnettes » ; colonne Look : chaque lieu en 3 à 6 mots avec son grand objet (la vidéo suivante s'en sert pour ne pas le refaire), personnages, idée visuelle.
- Commit (episodes/, histoires.md, historique.md, ajouts dans engine/marionnettes/), `git pull --rebase`, `git push origin main`. Toujours sur `main`.

## En cas de problème
Deux tentatives de correction au maximum. Si ça échoue encore (voix, crédits épuisés, rendu, contrôle, publication) : ne publie rien, ajoute « créneau sauté » et la raison dans `historique.md`, pousse, et dis-le clairement dans le compte rendu.
Jamais d'autre voix qu'Oscar, jamais de vidéo gravure à la place. Dans `engine/marionnettes/`, tu peux AJOUTER (coiffures, tenues, objets, pièces détachées de décor, véhicules, bruitages ; les lieux complets vont dans l'épisode) ; ne modifie l'existant que pour réparer une panne. Ne touche pas à `.github/workflows/`.
