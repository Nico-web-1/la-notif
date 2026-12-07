# La Notif : essai technique du 7 décembre 2026

Session neuve lancée par une tâche programmée. Rien n'a été publié ; aucun post Buffer créé, modifié ou supprimé.

**Bilan : la chaîne de fabrication fonctionne de bout en bout avec la voix factice.** La voix ElevenLabs et la publication n'ont pas été testées.

| Étape | Résultat | Détail |
|---|---|---|
| 1. Dépôt (`add_repo` + clone) | OK, avec un écart | L'outil `add_repo` n'existait pas dans la session. Le dépôt était déjà rattaché et cloné, sur `main`. |
| 2. `sh setup.sh` | OK | Code 0, 5 s. Seul message : l'avertissement `WARNING: Running pip as the 'root' user…`. |
| 3a. Voix factice (`voice.py`) | OK | Code 0, 5 s. Durée totale 43,4 s, 8 plans. |
| 3b. Rendu (`render.mjs`) | OK | Code 0, **207 s** sur 2 cœurs. Vidéo 1080×1920, H.264 + AAC, 43,4 s, 7,5 Mo. |
| 3c. Contrôle (`check.py`) | OK | Code 0, 7 s : « OK mécanique ». |
| 3d. Planche `check.jpg` | OK | Regardée, voir ci-dessous. |
| 4a. Buffer `list_channels` | OK | 2 canaux (YouTube, TikTok), ni déconnectés ni verrouillés. `get_account` appelé avant pour l'identifiant requis. Lecture seule. |
| 4b. Recherche web | OK | Une requête sur les Géminides 2026, résultats obtenus. |
| 4c. ElevenLabs | Joignable, code inattendu | **404** au lieu de 401, voir ci-dessous. |
| 5. Envoi sur la branche `essai` | Voir la branche | La présence de ce fichier sur `essai` prouve que l'envoi fonctionne. |

## Planche de contrôle
- Les 8 plans sont remplis et lisibles ; aucun texte coupé.
- Les sous-titres passent par-dessus le décor (Terre, bas de l'astéroïde, bas de l'orbite) mais restent lisibles.
- Le compteur affiche 59 sur une image avant d'atteindre 150 : c'est l'animation.
- Le son n'a pas été écouté (bip factice).

## ElevenLabs
`GET /v1/models` sans clé répond 404, depuis le serveur d'ElevenLabs :

    {"detail":{"type":"not_found","code":"workspace_not_found","message":"Workspace 1anonymous1 not found.", ...}}

Le site n'est donc pas bloqué (pas de 403). Pour comparaison : `/v1/user` répond 401 et `/v1/voices` répond 200, toujours sans clé.

## Approbations et refus
Aucune demande d'approbation, aucune action refusée.

## Non testé
- Synthèse avec une vraie clé ElevenLabs.
- `engine/publish.sh` (envoi forcé sur la branche `media`).
- Envoi sur `main` (étape 7 de `ROUTINE.md`).
- Création de posts Buffer.

## À noter
- La vidéo d'essai dure 43,4 s : acceptée par `check.py` (25 à 50 s), mais au-dessus des 30 à 40 s visées par `ROUTINE.md`. La durée avec la vraie voix peut différer.
