# Analyses La Notif

## 21 décembre 2026 (premier passage)

### Chiffres clés (TikTok, médianes par vidéo)
| Période | Vidéos | Vues | Temps regardé | YouTube (vues, nb) |
|---|---|---|---|---|
| 8 au 14 déc. | 14 | 682 | 4,6 s | 1 004 (12) |
| 15 déc. | 2 | 380 | 14,5 s | aucune (limite) |
| 16 au 19 déc. | 8 | 251 | 8,4 s | 728 (3) |

- Total Buffer du 8 au 21 déc. : 42 posts, 27 550 vues, 450 likes, 21 commentaires.
- Abonnés : non mesuré (TikTok refuse la lecture automatique, la page YouTube ne les affiche pas).

### Enseignements (indices, pas des causes prouvées)
- TikTok est passé d'environ 650-700 vues à environ 250 à partir du 15 décembre, alors que le temps regardé montait. Studio 3D, « piment », thèmes émotion et durée de 40 s et plus ont changé presque en même temps : impossible de désigner un responsable.
- Depuis le 15 (12 vidéos, 15 au 20 déc.), vues et temps regardé vont ensemble (corrélation de rang 0,92). Les derniers points ont peu de recul. La rétention est le levier à travailler.
- Temps regardé : 6 à 18 s sur 41 à 49 s. La grande majorité ne va pas au bout.
- YouTube fait nettement plus de vues que TikTok (environ 1 000, avec un raté à 18 vues le 17).
- Midi et soir : pas d'écart exploitable. Thèmes peur / argent / amour et hashtags : moins de 8 vidéos par groupe, aucune conclusion.
- Meilleurs temps regardés depuis le 15 : PS5 (18,2 s, 13 commentaires), « je t'aime » programmé (17,8 s, peu de recul), câbles (15,0 s), saucisse (14,1 s). Hypothèse à tester : un objet connu du spectateur et un paradoxe dès la première phrase.

### YouTube : cause des envois manquants
- Jusqu'au 14 déc., deux envois par jour passaient. Depuis le 15, tout envoi à moins de 24 h du précédent est refusé (« daily posting limit »), y compris à une minute près. Les 5 erreurs collent à cette règle, et les envois réussis depuis le 14 au soir sont tous espacés d'au moins 24 h. Les 3 soirs manquants ont été refusés à la programmation pour la même limite (voir `historique.md`).
- La page d'aide Buffer (copie du 26 octobre) annonce 10 Shorts par 24 h pour un compte non vérifié : cela ne correspond pas à ce qu'on observe. Un témoignage tiers parle de 1 par 24 h en offre gratuite.
- Le post du 21 à midi aurait échoué (12 s trop tôt) : reprogrammé à 12h40 (YouTube seulement).
- Les 5 posts en erreur sont laissés tels quels : les republier prendrait la place d'une vidéo neuve.

### Changements faits dans ROUTINE.md
1. Durée : « 30 à 45 s, 600 à 750 caractères » pour tous → midi **26 à 31 s** (420 à 470 caractères, 8 à 12 plans), soir **40 à 48 s** (620 à 750 caractères, 12 à 18 plans). Plancher de 26 s car `check.py` refuse sous 25 s.
2. Accroche (les deux créneaux) : ajout « un objet que le spectateur possède, et un paradoxe » dès la première phrase et la première image.
- Correctif (hors test) : YouTube n'est plus envoyé que par la tâche de midi, à au moins 24 h + 3 min du précédent ; la tâche du soir publie sur TikTok seulement.

### À vérifier au prochain passage
- Le YouTube du 21 (12h40) est-il parti ? Ceux des jours suivants aussi, sans erreur ?
- Midi court contre soir long : pourcentage regardé, temps regardé et vues (au moins 8 vidéos par côté avec 3 jours de recul, donc pas avant le passage d'environ le 1er janvier). D'ici là, ne pas changer la durée.
- Effet de l'accroche « objet + paradoxe » : comparer au temps regardé des 15 au 20 déc.
- YouTube ne reçoit plus que les vidéos courtes : comparer à la référence d'environ 1 000 vues.
- Si les vues TikTok restent vers 250 : tester ensuite le look ou les thèmes émotion, un à la fois.

### Détail par vidéo
Métriques Buffer rafraîchies le 21 à 5h53. * = moins de 3 jours de recul, à ne pas juger. « — » = pas de post YouTube publié.

| Date | Créneau | Sujet (thème) | Durée s | Vues TT | Regardé s (%) | Likes | Com. | Part. | Vues YT |
|---|---|---|---|---|---|---|---|---|---|
| 12-08 | midi | geminides | 41 | 1787 | 4,26 (10) | 47 | 0 | 2 | 1450 |
| 12-08 | soir | robot-rubiks-cube | 36 | 711 | 7,57 (21) | 16 | 0 | 0 | 1396 |
| 12-09 | midi | voyager-jour-lumiere | 37 | 770 | 6,95 (19) | 16 | 2 | 0 | 1219 |
| 12-09 | soir | quitter-icloud-google | 47 | 685 | 3,94 (8) | 6 | 1 | 0 | 293 |
| 12-10 | midi | data-centers-pollution | 38 | 666 | 3,47 (9) | 3 | 0 | 0 | 265 |
| 12-10 | soir | gaia-trous-noirs | 39 | 680 | 3,99 (10) | 10 | 0 | 0 | 1052 |
| 12-11 | midi | poisson-130-ans | 38 | 670 | 4,58 (12) | 2 | 0 | 0 | 1033 |
| 12-11 | soir | kodak-microfilm | 36 | 607 | 3,72 (10) | 7 | 0 | 2 | 1005 |
| 12-12 | midi | whatsapp-iphone | 37 | 861 | 4,62 (13) | 10 | 0 | 1 | 976 |
| 12-12 | soir | telephone-plus-cher | 40 | 610 | 3,88 (10) | 6 | 0 | 0 | 1004 |
| 12-13 | midi | gorilles-echelle | 37 | 612 | 6,18 (17) | 7 | 0 | 0 | 553 |
| 12-13 | soir | telecommande-serveur | 37 | 635 | 6,05 (16) | 1 | 0 | 0 | — |
| 12-14 | midi | panne-meta | 39 | 785 | 6,26 (16) | 13 | 0 | 0 | — |
| 12-14 | soir | dunkin-extraterrestres | 39 | 735 | 5,92 (15) | 8 | 0 | 0 | 194 |
| 12-15 | midi | cables-sous-marins | 42 | 488 | 14,98 (36) | 29 | 0 | 0 | — |
| 12-15 | soir | saucisse-ecran | 41 | 273 | 14,09 (34) | 6 | 0 | 0 | — |
| 12-16 | midi | cdiscount-mot-de-passe (peur) | 44 | 240 | 7,9 (18) | 2 | 0 | 0 | 728 |
| 12-16 | soir | faux-conseiller (argent) | 46 | 230 | 5,59 (12) | 3 | 0 | 0 | — |
| 12-17 | midi | match-robot (amour) | 47 | 233 | 7,35 (16) | 2 | 0 | 0 | 18 |
| 12-17 | soir | photo-chien-ia (peur) | 44 | 263 | 11,29 (26) | 2 | 0 | 0 | — |
| 12-18 | midi | ps5-vaut-de-l-or (argent) | 49 | 346 | 18,18 (37) | 3 | 13 | 0 | — |
| 12-18 | soir | ia-te-largue (amour) | 43 | 262 | 8,99 (21) | 3 | 0 | 0 | 1064 |
| 12-19* | midi | lampes-je-te-vois (peur) | 47 | 237 | 6,63 (14) | 1 | 0 | 0 | — |
| 12-19* | soir | amende-ton-pouce (argent) | 46 | 282 | 11,64 (25) | 4 | 0 | 0 | — |
| 12-20* | midi | je-t-aime-programme (amour) | 41 | 463 | 17,77 (43) | 11 | 0 | 0 | 920 |
| 12-20* | soir | qui-a-ton-passeport (peur) | 47 | 249 | 6,06 (13) | 1 | 0 | 0 | — |
