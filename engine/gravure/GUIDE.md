# Style « gravure » : mode d'emploi

Reproduit le langage visuel choisi par Nicolas le 21 décembre 2026 (collage de gravures anciennes, papier déchiré, noir et rouge), avec nos sujets et nos propres images.
**On reprend un style, jamais les images d'un autre compte** : aucune capture, aucune gravure, aucun personnage récurrent copié d'une vidéo existante.

## La grammaire (mesurée image par image sur la référence)
- **Un plan = un syntagme**, 1,0 à 1,3 s en moyenne, coupe 2 images avant le premier mot. Jamais plus de 2,4 s sur la même image.
- **Une seule idée visible à la fois** : le sous-titre en haut, un objet au centre. Deux objets au plus, trois pour un effet (éventail, empilement).
- **Fonds** : `noir` (noir en haut, bordeaux en bas) environ 60 %, `rouge` environ 35 %, alternés. Une exception de temps en temps : `papier` (théorie, promesse, citation), `froid` (hiver, calme), `chaud` (danger, chaleur). Jamais trois fonds identiques de suite.
- **Sous-titres** : Anton, capitales, mot à mot (flou, gris, puis blanc en 4 images), un mot rouge au plus par groupe, toujours le mot fort. Sur fond rouge ou papier, le mot fort passe en noir (le rouge sur rouge de la référence est illisible).
- **Entrée d'objet** : arrive de trop près et flou, net en 4 images, avec une secousse de caméra qui découvre un bord noir. Puis il ne s'arrête jamais (zoom lent, légère rotation).
- **Chiffres** : `chiffre` fait défiler chaque chiffre en géant (rouge, noir, gris), puis le nombre entier avec son unité. Un ou deux par vidéo.
- **Traits rouges** tracés en direct (croix, cercle, viseur, barre, flèche) : ils commentent l'image, un plan sur cinq environ.
- **Humour par l'image** : littéral ou décalé (« Orange » = une orange). C'est ce qui fait la personnalité du style.
- **Flash blanc + coup grave** : 3 à 5 par vidéo, sur les vrais retournements, au moins 4 s d'écart. **Glitch** : 3 à 5, ailleurs.
- **Fil rouge** : un même personnage ou objet revient 3 à 5 fois ; la dernière image répond à la première.

## episode.json
`"style": "gravure"`, `"musique": "phonk"` (choix de Nicolas ; techno et metal existent mais ne servent pas), `slug`, `title`, `caption`, `sources`, puis `plans` et `gravures`. Modèle complet : `episodes/essai-gravure-courrier/episode.json`.

Plan : `{"dit": "...", "fond": "noir", "fx": [], "objets": [...]}`
- `dit` : `*mot*` mot fort · `36{trente-six}` affiché{prononcé} · `[tense]` jeu de la voix, jamais affiché · `|` force une nouvelle ligne de sous-titre · `~` colle deux mots (`La~Notif`). Tous les `dit` mis bout à bout font le texte de la vidéo.
- `fx` : `flash`, `glitch`, `vitesse` (traits blancs), `neige`, `braises`, `poussiere`, `calme` (pas de secousse).

Objets (centre par défaut x 540, y 900) :
| Clé | Effet |
|---|---|
| `img` + `taille` | une gravure ; `mode` : `detoure` (défaut), `vignette` (scène entière sur papier déchiré), `photo` (tirage à bord blanc) ; `couleur: true` pour une photo en couleur, `miroir: true` |
| `mot` + `px` | mot géant, lignes séparées par un trait vertical, `couleurs` : rouge, blanc, noir |
| `chiffre` + `unite` | défilé de chiffres géants |
| `compteur` | `{"de": 0, "a": 36, "duree": 0.8, "format": "{:.0f} €"}` |
| `croix`, `barre`, `viseur`, `fleche` (= 1), `cercle` (= [rx, ry]), `ondes` (= rayon) | traits tracés en direct, `taille` |

Réglages communs : `x`, `y`, `rot`, `a` (le mot qui déclenche l'apparition, ou des secondes), `jusqua`, `entre` (`claque`, `gauche`, `droite`, `haut`, `bas`, `pop`, `centre`), `vx` `vy` `vr` (glissement et rotation par seconde), `zoom`, `secoue`, `sort` (`gauche`/`droite`), `tombe` (le mot qui le fait chuter).

Cadre utile : tout l'important entre y 250 et 1450, x 60 à 1020 en haut et x 60 à 930 sous y 850 (boutons TikTok à droite, légende en bas).

## Gravures
`"gravures": {"nom": "sujet en anglais"}` ou `{"sujet": "...", "format": "carre|large|haut", "photo": true}`. Environ 2 min par image (2 cœurs, processeur récent), aucun quota. Sans AMX (`lscpu | grep amx` vide), compte 5 à 6 min par image : lance `graver.py` dès le texte écrit, 18 à 24 gravures au plus ; les images n'apparaissent qu'à la fin, le journal affiche « dessin » pour chacune.
- Décris **un seul sujet, entier**, son orientation et son geste. Pas de texte dans l'image (les lettres générées sont fausses) : les mots se posent avec `mot`.
- Personnages : inventés, jamais ressemblants à une personne réelle, jamais de marque ni de logo, pas de mineur.
- 18 à 27 gravures par vidéo ; réutilise-en une ou deux de `banque/` au plus par vidéo, pour garder des vidéos différentes.
- Regarde `out/<slug>/gravures.jpg` et refais les ratées : `--refaire=nom1,nom2` (mains à six doigts, texte parasite, sujet coupé, fond gris).
- Une gravure réussie et générale (sablier, balance, main…) peut être copiée dans `banque/`.

## Fabrication (sur la machine, pas de calcul distant)
    sh engine/gravure/installer.sh                          # 2 à 4 min
    python3 engine/gravure/graver.py <slug>                 # 45 à 75 min, en arrière-plan (run_in_background, timeout 7200000) ; reprend où il s'est arrêté
    python3 engine/gravure/voix.py <slug>                   # un seul appel ElevenLabs
    python3 engine/gravure/rendu.py <slug> --planche        # REGARDE out/<slug>/planche.jpg ; --plans=3,7 pour n'en revoir que certains
    python3 engine/gravure/son.py <slug>                    # après --planche (il lit les coupes)
    python3 engine/gravure/rendu.py <slug>                  # 5 à 10 min
    python3 engine/gravure/controle.py <slug>               # REGARDE out/<slug>/controle.jpg
Ne lance pas `graver.py` en même temps que le rendu final : la mémoire (8 Go) ne suffit pas.
