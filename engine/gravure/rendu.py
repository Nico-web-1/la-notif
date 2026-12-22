"""Rendu des vidéos « gravure ».
  python3 engine/gravure/rendu.py <slug> --planche     3 images par plan sur out/<slug>/planche.jpg (rapide, à REGARDER)
  python3 engine/gravure/rendu.py <slug>               vidéo complète out/<slug>/la-notif-<slug>.mp4
Lit episodes/<slug>/episode.json (les plans) et out/<slug>/mots.json (minutage de chaque mot, écrit par voix.py)."""
import json, math, pathlib, re, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import coller

cv2.setNumThreads(1)
ICI = pathlib.Path(__file__).resolve().parent
RACINE = ICI.parent.parent
W, H, FPS = 1080, 1920, 30
CX = 540
ROUGE, BLANC, NOIR = (225, 34, 26), (244, 239, 232), (12, 9, 10)
col = lambda c: np.array(c, np.float32) / 255
sortie = lambda x: 1 - (1 - min(1, max(0, x))) ** 3

# ---------- fonds (teintes relevées au pixel sur la vidéo de référence) ----------
def _rampe(y, pts):
    ys, cs = [p[0] for p in pts], np.array([[int(p[1][i:i + 2], 16) for i in (1, 3, 5)] for p in pts], np.float32) / 255
    return np.stack([np.interp(y, ys, cs[:, k]) for k in range(3)], -1).astype(np.float32)

def fonds():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    v, u = y / H, (x - W / 2) / (W / 2)
    r = np.sqrt((u * 0.62) ** 2 + ((v - 0.42) * 1.72) ** 2)  # ovale vertical
    def sombre(bas):
        b = _rampe(v, [(0, "#040404"), (.2, "#08070a"), (.36, "#0a090c"), (.5, "#13080a"), (.65, bas[0]), (.82, bas[1]), (1, bas[2])])
        return b * (1 - 0.28 * np.abs(u)[..., None] ** 1.5 * np.clip((v - .4) * 2, 0, 1)[..., None])
    F = {"noir": sombre(("#280809", "#3b0907", "#330505")),
         "chaud": sombre(("#40100a", "#6e170b", "#651809")),
         "rouge": _rampe(r, [(0, "#d3211c"), (.3, "#cb1e19"), (.6, "#a81511"), (.85, "#720a07"), (1.15, "#3c0403")]),
         "papier": _rampe(r, [(0, "#dccba7"), (.45, "#cdbb95"), (.8, "#8f7f62"), (1.15, "#4c402e")]),
         "froid": _rampe(r, [(0, "#1e2129"), (.5, "#14171e"), (1, "#08090c")]),
         "gris": _rampe(r, [(0, "#676363"), (.5, "#474444"), (1, "#141313")])}
    F["papier"] = F["papier"] * (1 + (coller.bruit(H, W, 3, 4) - .5)[..., None] * .07 + (coller.bruit(H, W, 60, 5) - .5)[..., None] * .06)
    return F

# ---------- texte ----------
_polices = {}
def police(px):
    return _polices.setdefault(px, ImageFont.truetype(str(ICI / "Anton-Regular.ttf"), px))

def bloc(txt, px, couleur, ombre=True, degrade=False):
    """texte -> RGBA prémultiplié + marge 60 autour ; renvoie (image, largeur utile)"""
    f = police(px)
    l = f.getlength(txt)
    P, asc = 60, round(px * 1.18)
    im = Image.new("L", (math.ceil(l) + 2 * P, round(px * 1.5) + 2 * P), 0)
    ImageDraw.Draw(im).text((P, P + asc), txt, font=f, fill=255, anchor="ls")
    a = np.asarray(im, np.float32) / 255
    c = np.ones(a.shape + (3,), np.float32) * col(couleur)
    if degrade:  # les sous-titres de la référence sont un peu plus gris en haut
        c *= np.interp(np.arange(a.shape[0]), [P + asc - px * .86, P + asc], [.86, .98])[:, None, None]
    pre = c * a[..., None]
    if ombre:
        o = np.roll(cv2.GaussianBlur(a, (0, 0), 7), 5, 0) * .55
        A = a + o * (1 - a)
    else:
        A = a
    return np.dstack([pre, A]).astype(np.float32), l

def poser(img, tex, cx, cy, ech=1.0, rot=0.0, alpha=1.0, ey=None):
    """pose une texture prémultipliée centrée en (cx, cy), au sous-pixel"""
    if alpha <= 0.003 or ech <= 0.01:
        return
    h, w = tex.shape[:2]
    r = math.hypot(w, h) / 2 * max(ech, ey or 0) + 3
    x0, x1, y0, y1 = max(0, int(cx - r)), min(W, int(cx + r) + 1), max(0, int(cy - r)), min(H, int(cy + r) + 1)
    if x1 <= x0 or y1 <= y0:
        return
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    e2 = ey or ech
    M = np.array([[c * ech, -s * e2, 0], [s * ech, c * e2, 0]], np.float64)
    M[:, 2] = [cx - x0 - M[0, 0] * w / 2 - M[0, 1] * h / 2, cy - y0 - M[1, 0] * w / 2 - M[1, 1] * h / 2]
    t = cv2.warpAffine(tex, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR if ech > .7 else cv2.INTER_AREA)
    if alpha < 1:
        t = t * alpha
    z = img[y0:y1, x0:x1]
    z *= 1 - t[..., 3:]
    z += t[..., :3]

def flou(tex, s, dx=0):
    """flou de l'autocollant ; dx ajoute un filé horizontal (images dédoublées de la référence)"""
    if s > .4:
        tex = cv2.GaussianBlur(tex, (0, 0), s)
    if dx > 2:
        n = 4
        acc = np.zeros_like(tex)
        for i in range(n):
            acc += np.roll(tex, round(dx * (i / (n - 1) - .5)), 1)
        tex = acc / n
    return tex

# ---------- traits rouges, tracés en direct ----------
def trait(img, pts, ep=20, couleur=ROUGE, k=1.0, neon=False):
    pts = np.array(pts, np.float32)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    L = d[-1] * min(1, max(0, k))
    if L < 2:
        return
    u = np.linspace(0, L, max(2, int(L / 6)))
    p = np.stack([np.interp(u, d, pts[:, 0]), np.interp(u, d, pts[:, 1])], 1)
    m = np.zeros((H, W), np.uint8)
    cv2.polylines(m, [np.round(p * 16).astype(np.int32)], False, 255, ep, cv2.LINE_AA, 4)
    x0, y0 = np.maximum(0, p.min(0).astype(int) - 70); x1, y1 = p.max(0).astype(int) + 70
    a = m[y0:y1, x0:x1].astype(np.float32) / 255
    z = img[y0:y1, x0:x1]
    if neon:
        g = cv2.GaussianBlur(a, (0, 0), 14) * 2.2 + cv2.GaussianBlur(a, (0, 0), 5)
        z += np.clip(g, 0, 1)[..., None] * col((255, 40, 50)) * .75
        a, couleur = cv2.GaussianBlur(a, (0, 0), 1), (255, 150, 150)
    else:
        o = cv2.GaussianBlur(a, (0, 0), 8)[..., None] * .4
        z *= 1 - o
    z *= 1 - a[..., None]
    z += col(couleur) * a[..., None]

def rond(cx, cy, rx, ry, graine=2, tours=1.12):
    r = np.random.default_rng(graine); ph = r.random(4) * 6.28
    t = np.linspace(-2.2, -2.2 + 2 * math.pi * tours, 160)
    k = 1 + .035 * np.sin(2 * t + ph[0]) + .025 * np.sin(3 * t + ph[1]) + .03 * (t - t[0]) / 6.28
    return np.stack([cx + rx * k * np.cos(t), cy + ry * k * np.sin(t)], 1)

# ---------- effets d'image ----------
def rvb(img, d):
    d = int(round(d))
    if d:
        img[..., 0] = np.roll(img[..., 0], -d, 1); img[..., 2] = np.roll(img[..., 2], d, 1)

def glitch(img, force, graine):
    r = np.random.default_rng(graine)
    y = int(r.integers(250, 500))
    while y < 1650:
        h = int(r.integers(14, 85))
        if r.random() < .55:
            img[y:y + h] = np.roll(img[y:y + h], int(r.normal(0, 55 * force)), 1)
        y += h
    for _ in range(4):
        y = int(r.integers(200, 1700)); img[y:y + int(r.integers(30, 160)), W - int(r.integers(8, 24)):] = 0

def particules(img, t, genre, graine):
    r = np.random.default_rng(graine)
    n = {"braises": 70, "neige": 90, "poussiere": 45}[genre]
    X, Y, V, S, P = r.random(n) * W, r.random(n) * H, .4 + r.random(n), 1 + r.random(n) * 2.2, r.random(n) * 6.28
    sens = {"braises": -120, "neige": 150, "poussiere": -25}[genre]
    c = {"braises": (255, 140, 70), "neige": (235, 238, 245), "poussiere": (230, 200, 190)}[genre]
    m = np.zeros((H, W), np.float32)
    for i in range(n):
        x = (X[i] + 26 * math.sin(t * 1.4 + P[i])) % W; y = (Y[i] + sens * V[i] * t) % H
        cv2.circle(m, (int(x * 8), int(y * 8)), int(S[i] * 8), .35 + .6 * V[i] / 1.4, -1, cv2.LINE_AA, 3)
    m = np.minimum(1, m + 1.3 * cv2.GaussianBlur(m, (0, 0), 5))[..., None]
    img *= 1 - m * .9; img += m * .9 * col(c)

def lignes(img, t, cy, graine, sens=1):
    """traits de vitesse blancs, très fins"""
    r = np.random.default_rng(graine)
    for i in range(24):
        y = int(cy + (r.random() - .5) * 900); L = int(120 + r.random() * 380); v = 1500 + r.random() * 1900
        x = (r.random() * 2200 + sens * v * t) % (W + 900) - 500; e = 2 if r.random() < .7 else 3
        a, b = max(0, int(x)), min(W, int(x + L))
        if b > a and 0 < y < H - 4:
            g = np.linspace(.15, .85, L)[a - int(x):b - int(x)][None, :, None].astype(np.float32)
            img[y:y + e, a:b] = img[y:y + e, a:b] * (1 - g) + g * .95

# ---------- objets d'un plan ----------
class Objet:
    def __init__(s, o, plan, dossier, i):
        s.o, s.plan, s.i = o, plan, i
        s.t0 = plan.temps(o.get("a"), .0 if o.get("a") is None else -.05)
        s.t1 = plan.temps(o["jusqua"], -.05) if o.get("jusqua") is not None else 99
        s.x, s.y = o.get("x", CX), o.get("y", 900)
        s.rot = o.get("rot", 0)
        s.genre = next(k for k in ("img", "mot", "chiffre", "compteur", "croix", "cercle", "viseur", "barre", "fleche", "ondes") if k in o)
        if s.genre == "img":
            f = next((p for p in (dossier / "gravures" / f"{o['img']}.png", ICI / "banque" / f"{o['img']}.png", dossier / "gravures" / f"{o['img']}.jpg") if p.exists()), None)
            if f is None:
                raise SystemExit(f"gravure absente : {o['img']} (ni dans l'épisode, ni dans la banque)")
            s.tex = coller.texture(f, o.get("taille", 780), o.get("mode", "detoure"), o.get("couleur", False), graine=i * 13 + 5,
                                   halo=.75 if plan.fond in ("rouge", "papier") else 1.0, teinte=(1, .25, .2) if o.get("chaud") else None, miroir=o.get("miroir", False))
        elif s.genre == "mot":
            s.tex = texte_multi(o["mot"], o.get("px", 200), o.get("couleurs", ["rouge"]), plan.fond)
    def dessine(s, img, t):
        o, k = s.o, t - s.t0
        if k < -1e-6 or t >= s.t1:
            return
        f = k * FPS + 1e-3
        z = 1 + o.get("zoom", .035) * k
        x = s.x + o.get("vx", 0) * k; y = s.y + o.get("vy", 0) * k + 5 * math.sin(k * 2.1 + s.i)
        rot = s.rot + o.get("vr", .8 * (-1) ** s.i) * k
        if o.get("secoue"):
            e = o["secoue"]; x += e * math.sin(k * 71 + s.i); y += e * math.cos(k * 57); rot += e * .1 * math.sin(k * 63)
        if s.genre in ("img", "mot"):
            tex, al = s.tex, 1.0
            entre = o.get("entre", "claque")
            if entre == "claque" and f < 4:          # arrive de trop près, flou, puis net en 4 images
                j = int(f)
                z *= (1.24, 1.12, 1.035, 1.008)[j]; al = (.3, .78, 1, 1)[j]
                tex = flou(tex, (15, 6, 1.6, 0)[j], (70, 34, 8, 0)[j])
            elif entre in ("droite", "gauche", "bas", "haut") and f < 9:
                d = (1 - sortie(f / 9)) ** 1.5 * 1150
                x += {"droite": d, "gauche": -d}.get(entre, 0); y += {"bas": d, "haut": -d}.get(entre, 0)
                tex = flou(tex, 0, min(150, d * .3) if entre in ("droite", "gauche") else 0)
            elif entre == "pop" and f < 7:           # rebond (tampon, petit objet ajouté)
                p = f / 7; z *= 1 + 1.15 * math.exp(-5.2 * p) * math.cos(7.5 * p); al = min(1, .4 + f * .3)
            elif entre == "centre":                  # éventail de photos : part du milieu et s'étale
                p = sortie(f / 12); x = CX + (x - CX) * p; y = 900 + (y - 900) * p; z *= .55 + .45 * p; al = min(1, f / 3)
            sort = s.t1 - t
            if "sort" in o and sort < .22:           # sortie filée
                d = (1 - sort / .22) ** 2 * 1300; x += d if o["sort"] == "droite" else -d; tex = flou(tex, 0, 90)
            if "tombe" in o and t > (tt := s.plan.temps(o["tombe"], 0)):
                q = t - tt; y += 2600 * q * q; rot += 60 * q
            poser(img, tex, x, y, z, rot, al)
        elif s.genre == "chiffre":
            s.chiffre(img, k)
        elif s.genre == "compteur":
            c = o["compteur"]; p = sortie(k / c.get("duree", .8)); v = c["de"] + (c["a"] - c["de"]) * p
            tx = c.get("format", "{:.0f}").format(v)
            tex = texte_multi(tx, o.get("px", 300), o.get("couleurs", ["rouge"]), s.plan.fond)
            poser(img, tex, x, y, z, s.rot)
        elif s.genre == "croix":
            r = o.get("taille", 300); ep = o.get("ep", 24)
            s.trait(img, [(x - r, y - r), (x + r, y + r)], ep, k=f / 4)
            s.trait(img, [(x + r, y - r), (x - r, y + r)], ep, k=(f - 4) / 4)
        elif s.genre == "barre":
            r = o.get("taille", 420); s.trait(img, [(x - r, y + r * .16), (x + r, y - r * .16)], o.get("ep", 26), k=f / 5)
        elif s.genre == "cercle":
            rx, ry = o["cercle"]; s.trait(img, rond(x, y, rx, ry, s.i + 3), o.get("ep", 13), k=sortie(f / 10))
        elif s.genre == "viseur":
            r = o.get("taille", 240) * (1 + .5 * (1 - sortie(f / 6)))
            t_ = np.linspace(0, 2 * math.pi, 90); s.trait(img, np.stack([x + r * np.cos(t_), y + r * np.sin(t_)], 1), 9)
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                s.trait(img, [(x + a * r * .68, y + b * r * .68), (x + a * r * 1.34, y + b * r * 1.34)], 9)
            cv2.circle(img, (int(x), int(y)), 12, col(ROUGE).tolist(), -1, cv2.LINE_AA)
        elif s.genre == "fleche":
            r = o.get("taille", 320); e = o.get("ep", 30); p = f / 7
            pts = [(x - r, y + r * .7), (x - r * .35, y + r * .15), (x, y + r * .4), (x + r, y - r * .7)]
            s.trait(img, pts, e, k=p)
            if p > 1:
                s.trait(img, [(x + r * .55, y - r * .72), (x + r, y - r * .7), (x + r * .98, y - r * .25)], e)
        elif s.genre == "ondes":                     # néon : ondes de part et d'autre d'une cloche
            for j in range(3):
                kk = (f - 4 * j) / 8
                if kk > 0:
                    r = o["ondes"] + 78 * j
                    for sg in (-1, 1):
                        a = np.linspace(-.62, .62, 40); s.trait(img, np.stack([x + sg * r * np.cos(a), y + r * np.sin(a)], 1), 9, k=kk, neon=True)
    def chiffre(s, img, k):
        """chiffres géants un par un (le fond change à chaque chiffre), puis le nombre entier et son unité"""
        o = s.o; ch = [c for c in o["chiffre"] if c.isdigit()]; pas = o.get("pas", 4)
        f = int(k * FPS + 1e-3); j = f // pas
        if j < len(ch) and not o.get("direct"):
            c = {"rouge": BLANC, "noir": ROUGE, "gris": BLANC}[s.cycle(j)]
            tex, _ = bloc_cache(ch[j], 1080, c); e = 1.07 - .035 * min(2, f % pas)
            poser(img, tex, CX, 900, e, 0)
            return
        g = f - (0 if o.get("direct") else len(ch) * pas); z = 1 + .1 * math.exp(-g * .9) + .02 * k
        tex = texte_multi(o["chiffre"], o.get("px", 400), [o.get("couleur", "rouge")], s.plan.fond)
        u = o.get("unite"); pn, pu = o.get("px", 400), o.get("pxu", 230)
        poser(img, tex, s.x, s.y - (pu * .43 + 14 if u else 0), z, s.rot, min(1, .4 + g * .4))
        if u:
            poser(img, texte_multi(u, pu, ["blanc"], s.plan.fond), s.x, s.y + pn * .43 + 14, z, s.rot, min(1, .4 + g * .4))
    def trait(s, img, pts, ep=20, k=1.0, neon=False):
        if s.plan.fond == "rouge" and not neon: trait(img, pts, ep + 16, BLANC, k)  # rouge sur rouge : liseré papier
        trait(img, pts, ep, ROUGE, k, neon)
    def cycle(s, j):
        return ("rouge", "noir", "gris")[j % 3]
    def fond(s, t):
        """fond imposé pendant le défilé des chiffres"""
        k = t - s.t0; j = int(k * FPS + 1e-3) // s.o.get("pas", 4); n = sum(c.isdigit() for c in s.o["chiffre"])
        return s.cycle(j) if k >= 0 and j < n and not s.o.get("direct") else None

_cache = {}
def bloc_cache(*a, **k):
    key = (a, tuple(k.items()))
    if key not in _cache:
        t, l = bloc(*a, **k)
        ys = np.where(t[..., 3].max(1) > .9)[0]  # recentre sur la hauteur réelle des lettres
        m = (ys.min() + ys.max()) // 2; d = min(m, t.shape[0] - m)
        _cache[key] = (t[m - d:m + d], l)
    return _cache[key]

def texte_multi(txt, px, couleurs, fond):
    """lignes séparées par | ; une couleur par ligne"""
    key = ("multi", txt, px, tuple(couleurs), fond in ("rouge",))
    if key in _cache:
        return _cache[key]
    C = {"rouge": BLANC if fond == "rouge" else ROUGE, "blanc": BLANC, "noir": NOIR}
    ls = [bloc_cache(l, px, C[couleurs[min(i, len(couleurs) - 1)]])[0] for i, l in enumerate(txt.split("|"))]
    pas = round(px * 1.02); w = max(l.shape[1] for l in ls); h = pas * (len(ls) - 1) + max(l.shape[0] for l in ls)
    T = np.zeros((h, w, 4), np.float32)
    for i, l in enumerate(ls):
        y = i * pas; x = (w - l.shape[1]) // 2; z = T[y:y + l.shape[0], x:x + l.shape[1]]
        z *= 1 - l[..., 3:]; z += l
    _cache[key] = T
    return T

class Plan:
    def __init__(s, p, mots, debut, fin, dossier, i):
        s.p, s.mots, s.debut, s.fin, s.i = p, mots, debut, fin, i
        s.fond = p.get("fond", "noir"); s.fx = p.get("fx", [])
        s.objets = [Objet(o, s, dossier, i * 7 + j) for j, o in enumerate(p.get("objets", []))]
    def temps(s, a, d=0.0):
        """instant (depuis le début du plan) : None = début, nombre = secondes, « mot » = quand ce mot est prononcé"""
        if a is None: return 0.0
        if isinstance(a, (int, float)): return float(a)
        n = lambda x: re.sub(r"[^\wà-ÿ€]", "", x.lower())
        for m in s.mots:
            if n(m["mot"]) == n(a): return max(0.0, m["t0"] - s.debut + d)
        raise SystemExit(f"plan {s.i} : le mot « {a} » n'est pas dans « {s.p['dit']} »")
    def image(s, F, t):
        f = int(t * FPS + 1e-3)
        nom = next((c for o in s.objets if o.genre == "chiffre" and (c := o.fond(t))), s.fond)
        img = F[nom].copy()
        if "braises" in s.fx or "neige" in s.fx or "poussiere" in s.fx:
            particules(img, t, next(x for x in s.fx if x in ("braises", "neige", "poussiere")), s.i + 11)
        if "vitesse" in s.fx: lignes(img, t + 1, 900, s.i + 3)
        for o in s.objets: o.dessine(img, t)
        # secousse de caméra à la coupe : l'image se décale et découvre un bord noir
        if f < 3 and "calme" not in s.fx:
            d = (75, 26, 6)[f] * (1 if s.i % 2 else -1); n = np.zeros_like(img)
            if d > 0: n[:, d:] = img[:, :-d]
            else: n[:, :d] = img[:, -d:]
            img = n
        if "glitch" in s.fx and f < 5: glitch(img, (1.5, 1.2, .8, .5, .25)[f], s.i * 31 + f); rvb(img, (12, 9, 6, 4, 2)[f])
        elif f < 3: rvb(img, (9, 5, 2)[f])
        for m in s.mots:  # petite décharge RVB sur chaque mot rouge
            q = int((s.debut + t - m["t0"]) * FPS + 1e-3)
            if m["accent"] and 1 <= q < 5 and f > 4: rvb(img, (5, 7, 4, 2)[q - 1])
        if "flash" in s.fx and f < 9:
            a = (.86, .52, .38, .28, .2, .14, .09, .05, .02)[f]; img += (1 - img) * a
        return img

# ---------- sous-titres mot à mot ----------
PX, LARG, YS, AVANCE = 112, 960, 356, .1  # corps, largeur maximale, ligne de base, avance sur la voix (le texte change une image avant la coupe)

def groupes(mots, plans):
    """découpe la voix en petits groupes d'une ligne ; coupe à la ponctuation, au plan, au « | » et à la largeur"""
    G, cur = [], []
    larg = lambda g: police(PX).getlength(" ".join(m["aff"] for m in g))
    for i, m in enumerate(mots):
        if cur and (m["plan"] != cur[-1]["plan"] or m.get("saut") or cur[-1]["mot"][-1] in ",.?!:…»" and len(cur) > 1 or larg(cur + [m]) > LARG or len(cur) >= 5):
            G.append(cur); cur = []
        cur.append(m)
    G.append(cur)
    res = []
    for i, g in enumerate(G):
        fin = G[i + 1][0]["t0"] - AVANCE if i + 1 < len(G) else 1e9
        x = CX - larg(g) / 2; esp = police(PX).getlength(" "); ms = []
        for m in g:
            l = police(PX).getlength(m["aff"]); ms.append((m, x + l / 2, l)); x += l + esp
        res.append((g[0]["t0"] - AVANCE, fin, ms))
    return res

def sous_titres(img, t, G, fond):
    for d, f, ms in G:
        if not d <= t < f: continue
        for m, x, _ in ms:
            k = int((t - m["t0"] + AVANCE) * FPS + 1e-3)
            if t < m["t0"] - AVANCE: continue
            c = (NOIR if fond in ("rouge", "papier") else ROUGE) if m["accent"] else ((52, 40, 30) if fond == "papier" else BLANC)
            clair = fond in ("rouge", "papier") and (m["accent"] or fond == "papier")
            tex, _ = bloc(m["aff"], PX, c, ombre=not clair, degrade=not m["accent"] and fond != "papier") if (key := (m["aff"], c, clair)) not in _cache else _cache[key]
            _cache[key] = (tex, 0)
            if k < 4: tex = flou(tex, (8, 4, 1.6, .5)[k])
            cy = YS - round(PX * 1.18) - 60 + tex.shape[0] / 2
            poser(img, tex, x, cy, 1, 0, (.3, .5, .72, .9)[k] if k < 4 else 1)

def main():
    slug = sys.argv[1]; dossier = RACINE / "episodes" / slug; out = RACINE / "out" / slug
    ep = json.loads((dossier / "episode.json").read_text()); tm = json.loads((out / "mots.json").read_text())
    mots, duree = tm["mots"], tm["duree"]
    debuts = []
    for i, p in enumerate(ep["plans"]):
        ms = [m for m in mots if m["plan"] == i]
        debuts.append(0.0 if i == 0 else round((ms[0]["t0"] - .07 + p.get("decale", 0)) * FPS) / FPS)
    fins = debuts[1:] + [duree]
    F, G = fonds(), groupes(mots, ep["plans"])
    json.dump([{"debut": a, "fin": b, "fx": p.get("fx", []), "chiffres": [o["chiffre"] for o in p.get("objets", []) if "chiffre" in o]} for a, b, p in zip(debuts, fins, ep["plans"])], open(out / "coupes.json", "w"))
    lum = np.random.default_rng(1).normal(0, .007, (3, H, W, 1)).astype(np.float32)
    def rend(pl, n):
        t = n / FPS - pl.debut; img = pl.image(F, t)
        fond = next((c for o in pl.objets if o.genre == "chiffre" and (c := o.fond(t))), pl.fond)
        sous_titres(img, n / FPS, G, "noir" if fond == "gris" else fond)
        img += lum[n % 3]
        return (np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)
    faire = lambda i: Plan(ep["plans"][i], [m for m in mots if m["plan"] == i], debuts[i], fins[i], dossier, i)
    if "--planche" in sys.argv:
        seul = next((a.split("=")[1].split(",") for a in sys.argv if a.startswith("--plans=")), None)
        ims = []
        for i in range(len(debuts)):
            if seul and str(i) not in seul: continue
            pl = faire(i); a, b = round(debuts[i] * FPS), round(fins[i] * FPS)
            for q in (.3, .92):
                im = cv2.resize(rend(pl, min(b - 1, max(a + 4, int(a + (b - a) * q)))), (300, 533), interpolation=cv2.INTER_AREA)
                cv2.putText(im, str(i), (8, 26), 0, .8, (255, 255, 0), 2); ims.append(im)
        while len(ims) % 8: ims.append(np.zeros((533, 300, 3), np.uint8))
        cv2.imwrite(str(out / "planche.jpg"), np.vstack([np.hstack(ims[k:k + 8]) for k in range(0, len(ims), 8)])[..., ::-1])
        print("à regarder :", out / "planche.jpg"); return
    # vidéo : deux processus, un fichier par moitié
    if "--part" not in sys.argv:
        n = 2; ps = [subprocess.Popen([sys.executable, *sys.argv, "--part", f"{k}/{n}"]) for k in range(n)]
        if any(p.wait() for p in ps): sys.exit("rendu interrompu")
        (out / "l.txt").write_text("".join(f"file 'part{k}.mp4'\n" for k in range(n)))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(out / "l.txt"), "-i", str(out / "audio.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(out / f"la-notif-{slug}.mp4")], check=True)
        print("vidéo prête :", out / f"la-notif-{slug}.mp4"); return
    k, n = map(int, sys.argv[sys.argv.index("--part") + 1].split("/"))
    tot = round(duree * FPS); a, b = tot * k // n, tot * (k + 1) // n
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "20", "-maxrate", "9M", "-bufsize", "18M", "-preset", "medium",
                           "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-vf", "scale=out_color_matrix=bt709", str(out / f"part{k}.mp4")], stdin=subprocess.PIPE)
    pl, idx = None, -1
    for f in range(a, b):
        i = max(j for j, d in enumerate(debuts) if round(d * FPS) <= f)
        if i != idx: pl, idx = faire(i), i; _cache.clear() if len(_cache) > 150 else None
        ff.stdin.write(rend(pl, f).tobytes())
    ff.stdin.close()
    if ff.wait(): sys.exit("ffmpeg a échoué")

if __name__ == "__main__":
    main()
