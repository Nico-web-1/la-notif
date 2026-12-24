# La Notif, version « histoires Reddit » : consigne de chaque exécution (PRÊTE, PAS ENCORE EN SERVICE)

Préparée le 24 décembre 2026 à la demande de Nicolas : nouvelle direction artistique (marionnettes, `engine/marionnettes/GUIDE.md`) et nouveau contenu (histoires trouvées sur Reddit).
Tant que Nicolas n'a pas validé le pilote, les tâches suivent `ROUTINE.md` (style gravure). Pour basculer : ce fichier remplace `ROUTINE.md`, l'ancien devient `ROUTINE-GRAVURE.md`.

Tu fabriques UNE vidéo et tu la programmes. Personne ne relit. Créneau donné par la tâche : « midi » (12h30) ou « soir » (18h30), heure de Paris.

## 0. Préparer
Comme `ROUTINE.md`, étape 0 (dépôt sur `main` à jour, `sh setup.sh`, historique, arrêt si un post existe déjà dans le créneau). Pas de générateur d'images à installer. Compte 30 à 45 min de rendu final sur 2 cœurs.

## 1. Choisir l'histoire
1. **D'abord `histoires.md`** : s'il y a une histoire « À faire », c'est elle, sans discussion.
2. **Sinon, trouve-la.** Reddit est fermé aux outils (WebFetch et terminal) : ne tente ni miroir, ni cache, ni archive. Passe par la presse qui raconte des histoires Reddit virales (Daily Dot, Bored Panda, Newsweek, Upworthy, GOOD, Le Tribunal du Net…) : recherches web « Reddit », « viral », le thème et le mois en cours, puis lecture de l'article en entier.
   Liste 8 candidates au moins, note chacune sur 5 : retournement (compte double), « ça pourrait m'arriver » (compte double), deux camps possibles, images faciles à jouer, fraîcheur (moins de 60 jours de préférence).
3. **Une bonne histoire** : un conflit simple entre deux ou trois personnes, une injustice qui agace, une montée, un retournement net, une fin qui satisfait ou qui divise. Voisins, patrons, collègues, couple, famille, mariage, argent, voyage, restaurant.
4. **Jamais** : mineur au centre du conflit, sexe, suicide ou automutilation, maladie grave, violence physique, drogue, alcool ou tabac, origine, religion, orientation, handicap ou physique comme ressort, personne identifiable. Pas deux fois le même domaine de suite, pas d'histoire déjà racontée (`histoires.md`).

## 2. La raconter honnêtement
- **On raconte, on ne recopie pas** : texte entièrement réécrit en français, jamais une traduction phrase à phrase. Une réplique courte peut être citée.
- Les faits du récit ne changent pas (qui fait quoi, dans quel ordre, montants, fin). On peut inventer le décor, les prénoms, l'allure : le noter dans `histoire.invente`. Ce que la source ne dit pas, la voix ne l'affirme pas.
- La légende dit toujours : histoire racontée par u/… sur Reddit (r/…), récit non vérifié, prénoms inventés. Aucune photo ni capture du fil.

## 3. Écrire (`episode.json`, slug AAAA-MM-JJ-midi|soir-sujet)
- **60 à 80 s, 1 150 à 1 500 caractères** (plus d'une minute). Présent, phrases courtes, mots de tous les jours. Une info par phrase.
- **Accroche** (8 s) : la scène la plus folle de l'histoire, au « tu » si possible (« Imagine : on embarque ta voiture… »), puis qui est le coupable ou l'enjeu, sans dire comment ça finit. Ensuite retour en arrière (« Un mois plus tôt »).
- **Montée** en trois ou quatre lieux, une réplique forte du « méchant », un silence avant le retournement, la chute, puis ce qui a changé depuis.
- **Dernière phrase** : une question au spectateur qui partage en deux camps, à laquelle on répond en un mot.
- Voix Oscar (Eleven v4) : narrateur complice, pas énervé. `[calm]` par défaut, `[intense]` sur l'accroche et le retournement, `[tense]` avant, `[serious]` sur la question.
- Relis à voix haute : jamais deux phrases de suite du même modèle, pas de commentaire sur l'histoire.

## 4. Mettre en scène, fabriquer, contrôler
Lis `engine/marionnettes/GUIDE.md` en entier, puis le modèle. 3 à 5 personnages, 4 à 7 lieux (au moins un décor nouveau par vidéo, ajouté à `decors.js`), un portique toutes les 6 à 10 s.
Ne reprends ni les personnages, ni l'ouverture, ni l'enchaînement de lieux des 4 dernières vidéos.
**Trois relectures** de toutes les planches (`--planche=0.75`) avant le rendu final, puis `controle.py`. Repères : planches validées 2 h 30 avant la publication, rendu final lancé 2 h avant.

## 5. Publier, garder la trace
Comme `ROUTINE.md`, étapes 5 et 6 (Buffer, TikTok aux deux créneaux, YouTube à midi seulement, mention contenu IA). YouTube : `categoryId: "24"` (divertissement). Colonne Template : « marionnettes » ; Sujet : `[HISTOIRE·domaine]` + résumé. Déplace l'histoire dans « Racontées » de `histoires.md`.

## En cas de problème
Comme `ROUTINE.md` : deux tentatives, sinon créneau sauté et noté. Jamais d'autre voix de remplacement, jamais de vidéo gravure à la place sans l'accord de Nicolas.
