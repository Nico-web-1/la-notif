"""Trois musiques originales, rapides et agressives, composées par code (aucun droit tiers, aucun coût).
genre : phonk (cloches saturées, 808), techno (grosse caisse industrielle, basse qui gronde), metal (guitares saturées, double pédale).
Structure commune : tension sur la première phrase, le rythme part au 2e temps fort, coupure d'un temps juste avant chaque chute, plein régime ensuite."""
import hashlib, pathlib, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from music import SR, add, hp, hz, lp, secs

bp = lambda x, a, b: sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x, axis=0)
sat = lambda x, g: np.tanh(x * g) / np.tanh(g)
saw = lambda f, t, ph=0: 2 * ((f * t + ph) % 1) - 1
BPM = {"phonk": 148, "techno": 150, "metal": 164}

def caisse(genre):
    t = secs(.34 if genre != "metal" else .2); haut, bas = {"phonk": (190, 46), "techno": (240, 44), "metal": (260, 58)}[genre]
    x = np.sin(2 * np.pi * np.cumsum(bas + haut * np.exp(-t * 42)) / SR) * np.exp(-t * (9 if genre != "metal" else 17))
    clic = hp(np.random.default_rng(1).standard_normal(len(t)), 2500) * np.exp(-t * 320) * (.5 if genre != "metal" else .9)
    return sat(x + clic, 4.5 if genre == "techno" else 3)
def claire(genre):
    r = np.random.default_rng(2); t = secs(.3); n = hp(r.standard_normal(len(t)), 1300) * np.exp(-t * 17)
    c = np.sin(2 * np.pi * np.cumsum(185 + 90 * np.exp(-t * 60)) / SR) * np.exp(-t * 24)
    if genre == "phonk": n *= sum(np.where(t >= d, 1, 0) for d in (0, .011, .023)) / 3
    return sat(.8 * n + (1.1 if genre == "metal" else .6) * c, 2.6)
def charley(ouvert=False):
    r = np.random.default_rng(3); t = secs(.2 if ouvert else .05)
    m = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (3170, 4190, 5280, 6410, 7930)) / 5
    return hp(.6 * r.standard_normal(len(t)) + .6 * m, 7000) * np.exp(-t * (16 if ouvert else 85))
def crash():
    r = np.random.default_rng(4); t = secs(1.6); return hp(r.standard_normal(len(t)), 4200) * np.exp(-t * 2.8)
def huit(n, d, glisse=0):
    """808 saturée, avec glissade"""
    t = secs(d); f = hz(n) * 2 ** (glisse * np.clip(t / d - .45, 0, 1) / .55 / 12)
    return sat(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t * 55))) / SR) * np.exp(-t * 1.9), 5) * np.clip((d - t) / .012, 0, 1)
def cloche(n):
    """la cowbell saturée du phonk"""
    t = secs(.3); f = hz(n); x = np.sign(np.sin(2 * np.pi * f * t)) + .8 * np.sign(np.sin(2 * np.pi * f * 1.504 * t))
    return sat(bp(x, 420, 5200) * (np.exp(-t * 26) + .45 * np.exp(-t * 9)), 3.2)
def gronde(n, d, ouverture):
    t = secs(d); f = hz(n); x = sum(saw(f * k, t, p) for k, p in ((.992, .1), (1, .5), (1.009, .8))) + 1.2 * np.sign(np.sin(np.pi * f * t))
    return sat(lp(x, ouverture), 2.8) * np.exp(-t * 5) * np.clip(t / .003, 0, 1) * np.clip((d - t) / .008, 0, 1)
_cordes = {}
def guitare(n, d, etouffe):
    """accord de puissance : cordes pincées (Karplus-Strong), ampli saturé, baffle"""
    k = (n, round(d, 3), etouffe)
    if k in _cordes: return _cordes[k]
    voies = []
    for cote in (0, 1):  # deux prises, une par oreille
        L = int(d * SR); s = np.zeros(L); r = np.random.default_rng(n * 7 + cote)
        for m, g in ((n, 1), (n + 7, .8), (n + 12, .55)):
            P = int(round(SR / (hz(m) * (1 + .0025 * (cote - .5))))); a = np.zeros(1 + P + 1); a[0] = 1; am = .972 if etouffe else .9975
            a[P] = -am * .5; a[P + 1] = -am * .5
            exc = np.zeros(L); q = min(P, L); exc[:q] = lp(r.uniform(-1, 1, q), 3800 if etouffe else 6500)
            from scipy.signal import lfilter
            s += g * lfilter([1], a, exc)
        x = sat(hp(s, 110) * 1.6, 16); x = sat(hp(lp(lp(x, 4600), 5200), 95), 1.5)
        voies.append(x * np.clip((d - np.arange(L) / SR) / .006, 0, 1) * (np.exp(-np.arange(L) / SR * 11) if etouffe else 1))
    _cordes[k] = np.stack(voies, 1); return _cordes[k]
def salle(x, d=.9, melange=.12):
    r = np.random.default_rng(9); t = secs(d); ir = np.stack([hp(r.standard_normal(len(t)), 500) * np.exp(-t * 7) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0))
    return x + melange * np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in range(2)], 1)

# mélodies en doubles croches, demi-tons au-dessus de la tonique (None = silence)
RIFFS = {"phonk": [[0, None, 0, 12, None, 10, None, 7, 8, None, 7, None, 3, None, 2, 3], [0, None, 0, 15, None, 14, None, 12, 10, None, 8, None, 7, None, 10, 11],
                   [12, None, 12, 7, None, 8, None, 12, 15, None, 14, None, 10, None, 8, 7]],
         "techno": [[0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, -2, 1], [0, 0, 12, 0, 0, 0, 1, 0, 0, 0, 12, 0, 0, 3, 1, 0]],
         "metal": [[0, 0, 0, None, 0, 0, 0, None, 0, 0, 3, None, 0, 0, 5, None], [0, None, 0, 0, 0, None, 0, 0, 1, None, 1, 1, 3, None, 5, 6]]}
BASSES = {"phonk": [0, 0, -4, -2], "techno": [0, 0, 0, 1], "metal": [0, 0, -4, -2]}

def composer(genre, duree, depart, chutes, slug):
    """depart = entrée du rythme ; chutes = instants où tout retombe plus fort (coupure d'un temps juste avant)"""
    h = hashlib.sha1((slug + genre).encode()).digest(); b = 60 / BPM[genre]; mes = 4 * b; q = b / 4
    ton = {"phonk": 37, "techno": 33, "metal": 28}[genre] + h[0] % 5; riffs = RIFFS[genre]; riff = riffs[h[1] % len(riffs)]; riff2 = riffs[(h[1] + 1) % len(riffs)]
    n = int(duree * SR); bat, grave, mel, haut = (np.zeros((n, 2)) for _ in range(4)); pompe = np.ones(n)
    K, S, CH, CO, CR = caisse(genre), claire(genre), charley(), charley(True), crash()
    # chaque chute recale la grille : elle tombe toujours pile sur l'image
    bornes = [depart] + [c for c in chutes if c > depart + 1.5] + [duree]
    def coup(at, g=1.0):
        add(bat, K, at, g); i = int(at * SR); L = int(.2 * SR); e = min(n, i + L)
        if 0 <= i < e: pompe[i:e] = np.minimum(pompe[i:e], .25 + .75 * np.linspace(0, 1, L)[:e - i] ** .8)
    # tension d'ouverture : la mélodie nue, filtrée, puis roulement
    pas0 = np.arange(depart - q, -q, -q)[::-1]
    for j, t0 in enumerate(pas0):
        k = (len(pas0) - j) % 16; m = riff[-k % 16]
        if t0 >= 0 and m is not None:
            son = {"phonk": lambda: cloche(ton + 24 + m) * .5, "techno": lambda: gronde(ton + m, q * .95, 500 + 2500 * j / len(pas0)) * .8, "metal": lambda: guitare(ton + m, q * 1.05, True) * .8}[genre]()
            add(mel, son, t0)
        if t0 > depart - 2 * b: add(haut, S, t0, .12 + .3 * (t0 - depart + 2 * b) / (2 * b))
    for z, (a, fin) in enumerate(zip(bornes[:-1], bornes[1:])):
        dernier = z == len(bornes) - 2; coupure = fin if dernier else fin - b * .9
        add(haut, CR, a, .5 if z else .35)
        i = 0
        while a + i * q < coupure - .02:
            t0 = a + i * q; mesure, p = divmod(i, 16); r = ton + BASSES[genre][mesure // (1 if genre == "metal" else 1) % 4]; R = riff2 if mesure % 4 == 3 else riff; m = R[p]
            pan = .25 * (-1) ** i
            if genre == "phonk":
                if p in (0, 6, 10) or (mesure % 2 and p == 14): coup(t0)
                if p in (0, 6, 10): add(grave, huit(r - 12 + 12, q * (5.6 if p == 0 else 3.8), -12 if p == 10 and mesure % 2 else 0), t0, .85)
                if p in (4, 12): add(bat, S, t0, .75)
                add(haut, CH, t0, .30 if p % 2 == 0 else .17, pan)
                if p in (13, 15) and mesure % 2: add(haut, CH, t0 + q / 2, .22, -pan)
                if p % 4 == 2: add(haut, CO, t0, .2)
                if m is not None: add(mel, cloche(ton + 24 + m), t0, .5, pan * .5)
                if m is not None and z: add(mel, cloche(ton + 36 + m), t0, .2, -pan)
            elif genre == "techno":
                if p % 4 == 0: coup(t0, 1.1)
                if p % 4 == 2: add(haut, CO, t0, .42)
                add(haut, CH, t0, .16, pan)
                if p in (4, 12): add(bat, S, t0, .5)
                add(grave, gronde(r + 12 * (m == 12) + (m if m not in (None, 12) else 0), q * .95, 2200 + 1600 * (z > 0) + 1100 * np.sin(i * .19)), t0, .62)
                if p in (0, 3, 6, 11) and mesure % 2: add(mel, sat(hp(cloche(ton + 36 + (1 if p == 11 else 0)), 700), 2), t0, .62, pan)
            else:
                if p % 2 == 0 or (p % 4 == 3 and z): coup(t0, .62 if p % 4 else .95)
                if p in (4, 12): add(bat, S, t0, 1.0)
                if p % 4 == 0: add(haut, CO, t0, .34)
                if m is not None:
                    tenu = p >= 8 and m != 0; add(mel, guitare(r + m, q * (2.1 if tenu else 1.0), not tenu), t0, .95)
                if p % 4 == 0: add(grave, huit(r + 12 if r < 30 else r, b * .95), t0, .4)
            i += 1
        if not dernier: # la coupure : roulement sec, puis silence avant la chute
            for j in range(3): add(bat, S, fin - b * .9 + j * q * .66, .4 + .15 * j)
    d = pompe[:, None]
    corps = grave * d + salle(mel, melange=.16) * (.35 + .65 * d)
    x = {"phonk": 1.0, "techno": 1.0, "metal": .8}[genre] * bat + corps + salle(haut, .5, .08) * .8
    # équilibre pour haut-parleur de téléphone : les basses gardent leur poids, mais l'énergie s'entend dans les médiums
    x = hp(x, 34) - {"phonk": .38, "techno": .5, "metal": .1}[genre] * lp(x, 95); x = x + {"phonk": .7, "techno": 1.3, "metal": .15}[genre] * bp(x, 350, 5200)
    x /= np.percentile(np.abs(x), 99.7)
    return sat(x, 1.9)  # compression finale : dense, collée, sans pointe
