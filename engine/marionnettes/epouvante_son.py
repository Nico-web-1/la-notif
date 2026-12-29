"""Son « épouvante » (29 décembre 2026) : nappes glacées, cœur qui bat, lieux qui respirent, bruitages d'horreur. Tout est synthétisé, sans droit ni coût.
Branché par son.py quand episode.json contient "ambiance": "vent" | "marais" | "pluie" | "foret" | "maison".
Humeurs ("actes") : glace (défaut), rampe (le cœur accélère, les cordes montent), fuite (course paniquée), effroi (accord qui glace, après l'apparition), silence."""
import numpy as np
from scipy.signal import iirpeak, lfilter, fftconvolve
from music import SR, add, hp, hz, lp, secs

saw = lambda f, t, p=0.0: 2 * ((f * t + p) % 1) - 1
bp = lambda x, a, b: lp(hp(x, a), b)
env = lambda t, a=.02, r=.1: np.clip(t / a, 0, 1) * np.clip((t[-1] - t) / r, 0, 1)
norm = lambda x: x / (np.abs(x).max() + 1e-9)
bruit = lambda rng, n: rng.standard_normal(n)

# ---------- lits d'ambiance (stéréo, toute la vidéo) ----------
def _vent(rng, n, fort=1.0):
    t = np.arange(n) / SR; y = np.zeros((n, 2))
    for c in (0, 1):
        x = bruit(rng, n); a = lp(x, 260); b = bp(x, 320, 900); b2, a2 = iirpeak(560 + 130 * c, 22, fs=SR); s = lfilter(b2, a2, x)
        p = rng.random() * 6
        y[:, c] = a * (1.6 + .7 * np.sin(2 * np.pi * .11 * t + p)) + b * (.35 + .3 * np.sin(2 * np.pi * .17 * t + p * 2) ** 2) + s * .55 * np.clip(np.sin(2 * np.pi * .083 * t + p * 3), 0, 1) ** 3
    return y * fort

def lit(nom, duree, rng):
    n = int(duree * SR); t = np.arange(n) / SR
    y = _vent(rng, n, {"vent": 1.0, "foret": .7, "marais": .35, "pluie": .3, "maison": .12}.get(nom, .5))
    def semer(sig_fn, premier, pas, gain):
        x = premier
        while x < duree - .4:
            add(y, sig_fn(rng), x, gain * (.6 + .6 * rng.random()), float(rng.uniform(-.7, .7))); x += pas * (.6 + .9 * rng.random())
    if nom == "marais":
        semer(lambda r: (lambda u: lp(bruit(r, len(u)), 520) * np.sin(np.pi * u / u[-1]) ** 2 * 2.2)(secs(.5 + .5 * r.random())), .4, 1.3, .7)  # clapotis
        semer(goutte, 1.2, 3.1, .35); semer(chouette, 6.0, 14, .28)
        y += (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .42 * t) > .1) * .012)[:, None]  # grillon lointain
    if nom == "foret": semer(chouette, 2.5, 9, .4); semer(lambda r: grincement(r, .7), 4.0, 7, .14)
    if nom == "pluie":
        for c in (0, 1): y[:, c] += bp(bruit(rng, n), 1400, 8000) * .55
        semer(goutte, .3, .7, .25)
    if nom == "maison":
        k = .5
        while k < duree: u = secs(.05); add(y, np.sin(2 * np.pi * (1900 if int(k) % 2 else 1500) * u) * np.exp(-u * 160), k, .5, .2); k += 1.0
        semer(lambda r: grincement(r, .9), 2.0, 6, .16)
    return y * np.clip(t / .25, 0, 1)[:, None] * np.clip((duree - t) / .3, 0, 1)[:, None]

# ---------- musique ----------
def _battement(rng):
    y = np.zeros(int(.5 * SR))
    for t0, g in ((0, 1.0), (.19, .62)):
        u = secs(.22); s = np.sin(2 * np.pi * np.cumsum(46 + 40 * np.exp(-u * 40)) / SR) * np.exp(-u * 20) * np.clip(u / .004, 0, 1); a = int(t0 * SR); y[a:a + len(s)] += g * s
    return y

def musique(duree, actes, ton, rng):
    n = int(duree * SR); out = np.zeros((n, 2))
    bornes = [(t0, m, actes[i + 1][0] if i + 1 < len(actes) else duree) for i, (t0, m) in enumerate(actes)]
    if not bornes or bornes[0][0] > 0: bornes.insert(0, (0, "glace", bornes[0][0] if bornes else duree))
    for t0, m, t1 in bornes:
        d = t1 - t0
        if m == "silence" or d < .15: continue
        u = secs(d + .5); f = env(u, min(.6, d / 3), .5); st = np.zeros((len(u), 2))
        if m in ("glace", "rampe", "fuite"):
            sub = np.sin(2 * np.pi * hz(ton - 24) * u) * (.75 + .25 * np.sin(2 * np.pi * .13 * u))
            for c, e in ((0, .997), (1, 1.003)):
                st[:, c] = (.55 * sub + .5 * lp(saw(hz(ton - 12) * e, u) + saw(hz(ton - 12) * e * 1.004, u, .4), 240) + .09 * lp(saw(hz(ton - 11) * e, u), 330) * (.5 + .5 * np.sin(2 * np.pi * .07 * u + c))) * f
        if m == "glace":  # verre frotté (triton) et boîte à musique déréglée
            v = 1 + .004 * np.sin(2 * np.pi * 4.7 * u)
            for c, note, ph in ((0, ton + 36, 0.0), (1, ton + 42, 2.1)):
                st[:, c] += .06 * np.sin(2 * np.pi * np.cumsum(hz(note) * v) / SR) * np.clip(np.sin(2 * np.pi * .19 * (u + t0) + ph), 0, 1) ** 2 * f
            x = .7; k = 0
            while x < d - .3:
                nt = ton + 24 + (0, 6, 3, -1, 7, 1)[k % 6]; w = secs(1.6); s = (np.sin(2 * np.pi * hz(nt) * w) + .35 * np.sin(2 * np.pi * hz(nt) * 2.76 * w) * np.exp(-w * 6)) * np.exp(-w * 3.4) * env(w, .003, .1)
                add(st, s, x, .17, (-.45, .4)[k % 2]); x += (1.7, 1.25, 2.3)[k % 3]; k += 1
        if m in ("rampe", "fuite"):
            x = .05; p0, p1 = (.95, .52) if m == "rampe" else (.46, .36)
            while x < d - .1: add(st, _battement(rng), x, 1.25); x += p0 + (p1 - p0) * x / d
        if m == "rampe":
            m_ = np.clip(u / d, 0, 1) ** 1.6 * env(u, .2, .25); gliss = 2 ** (np.clip(u / d, 0, 1) * .7 / 12)
            for c, note in ((0, ton + 12), (1, ton + 13)): st[:, c] += .5 * lp(2 * ((np.cumsum(hz(note) * gliss) / SR) % 1) - 1, 1500) * m_
        if m == "fuite":
            x = 0; k = 0
            while x < d - .1:
                nt = ton - 12 + (0, 0, 1, 0, 6, 0, 1, 3)[k % 8]; w = secs(.2); add(st, lp(saw(hz(nt), w) + saw(hz(nt) * 1.006, w), 900) * np.exp(-w * 14) * env(w, .004, .04), x, .45, (-.3, .3)[k % 2]); x += .19; k += 1
        if m == "effroi":
            g = env(u, .006, .5) * (.35 + .65 * np.exp(-u * 1.3))
            for c, notes in ((0, (ton + 12, ton + 18, ton + 25)), (1, (ton + 13, ton + 19, ton + 30))):
                st[:, c] = sum(lp(saw(hz(nt) * (1 + .003 * np.sin(2 * np.pi * 5.3 * u + nt)), u, nt * .13), 2600) for nt in notes) / 3 * g + .35 * np.sin(2 * np.pi * hz(ton - 24) * u) * g
        add(out, st, t0, 1.0)
    return out

# ---------- bruitages ----------
def coeur(rng, d=2.0):
    y = np.zeros(int((d + .5) * SR)); x = 0.0
    while x < d: s = _battement(rng); a = int(x * SR); y[a:a + len(s)] += s; x += .78 - .26 * x / max(d, 1)
    return y
def grincement(rng, d=1.1):
    t = secs(d); f = 190 + 260 * np.interp(t / d, np.linspace(0, 1, 6), rng.random(6)); x = saw(1, np.cumsum(f) / SR); y = bp(x, 350, 2600) * (.4 + .6 * np.interp(t / d, np.linspace(0, 1, 40), rng.random(40)))
    return norm(y) * env(t, .08, .2) * .7
def murmure(rng, d=1.6):
    t = secs(d); x = bruit(rng, len(t)); y = np.zeros(len(t))
    for f, q in ((720, 7), (1500, 9), (2700, 10)):
        b, a = iirpeak(f * (.9 + .2 * rng.random()), q, fs=SR); y += lfilter(b, a, x) * np.interp(t / d, np.linspace(0, 1, 22), rng.random(22))
    syl = np.clip(np.sin(2 * np.pi * 4.3 * t + 3 * np.sin(2 * np.pi * .9 * t)), 0, 1) ** 1.5
    return norm(y * syl) * env(t, .15, .3)
def sanglot(rng, d=2.6):
    y = np.zeros(int(d * SR)); x = 0.05
    while x < d - .4:
        long = rng.random() < .35; u = secs(.62 if long else .24); f0 = 470 - 90 * u / u[-1] + 12 * np.sin(2 * np.pi * 6.5 * u) + rng.uniform(-30, 30)
        ph = np.cumsum(f0) / SR; src = sum(np.sin(2 * np.pi * k * ph) / k ** 1.3 for k in range(1, 9)) + .5 * bruit(rng, len(u)); v = np.zeros(len(u))
        for f, q, g in ((760, 6, 1.0), (1180, 8, .55), (2800, 10, .15)): b, a = iirpeak(f, q, fs=SR); v += g * lfilter(b, a, src)
        s = norm(v) * np.sin(np.pi * u / u[-1]) ** 1.4; i = int(x * SR); y[i:i + len(s)] += s[: len(y) - i] * (.9 if long else .65); x += len(u) / SR + (rng.uniform(.3, .55) if long else rng.uniform(.04, .16))
    return y
def glas(rng, d=None):
    t = secs(3.2); f = 196.0
    y = sum(g * np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t * a) for k, g, a in ((.5, .6, .8), (1, 1, 1.1), (1.19, .7, 1.4), (1.5, .4, 1.8), (2, .6, 2.0), (2.51, .3, 3.0), (3.01, .2, 3.6)))
    return norm(y) * env(t, .003, .3)
def hurlement(rng, d=2.4):
    t = secs(d); k = t / d; f = np.interp(k, [0, .18, .45, .8, 1], [260, 560, 620, 540, 300]) * (1 + .012 * np.sin(2 * np.pi * 5.5 * t)); ph = np.cumsum(f) / SR
    y = np.sin(2 * np.pi * ph) + .35 * np.sin(4 * np.pi * ph) + .12 * np.sin(6 * np.pi * ph) + .06 * lp(bruit(rng, len(t)), 2000)
    return norm(lp(y, 1500)) * np.sin(np.pi * np.clip(k, 0, 1)) ** .7 * .8
def goutte(rng, d=None):
    t = secs(.13); f = (900 + 500 * rng.random()) * (1 + 1.3 * t / .13); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 38) * env(t, .002, .02)
def chaine(rng, d=1.0):
    y = np.zeros(int((d + .3) * SR)); x = 0.0
    while x < d:
        u = secs(.09); s = sum(np.sin(2 * np.pi * f * u) for f in rng.uniform(1700, 5200, 4)) * np.exp(-u * 55) / 4; i = int(x * SR); y[i:i + len(s)] += s * (.4 + .6 * rng.random()); x += rng.uniform(.04, .17)
    return norm(y) * .7
def frappe(rng, d=None):
    y = np.zeros(int(1.3 * SR))
    for k, x in enumerate((0, .36, .72)):
        u = secs(.2); s = (np.sin(2 * np.pi * 130 * u) + .6 * lp(bruit(rng, len(u)), 700)) * np.exp(-u * 34); i = int(x * SR); y[i:i + len(s)] += s * (1 - .1 * k)
    return norm(y)
def souffle_froid(rng, d=1.1):
    t = secs(d); y = bp(bruit(rng, len(t)), 500, 3200) * np.sin(np.pi * t / d) ** 2; return norm(y) * .8
def chouette(rng, d=None):
    y = np.zeros(int(1.2 * SR))
    for x, dur, f in ((0, .24, 410), (.42, .6, 380)):
        u = secs(dur); s = np.sin(2 * np.pi * f * u + 1.4 * np.sin(2 * np.pi * 7 * u)) * np.sin(np.pi * u / dur) ** 1.5; i = int(x * SR); y[i:i + len(s)] += s
    return y * .6
def roue(rng, d=2.5):  # roue de charrette mal graissée
    y = np.zeros(int((d + .6) * SR)); x = 0.0
    while x < d:
        u = secs(.34); f = 880 + 320 * np.sin(np.pi * u / .34) + rng.uniform(-40, 40); s = lp(saw(1, np.cumsum(f) / SR), 3200) * np.sin(np.pi * u / .34) ** 2; i = int(x * SR); y[i:i + len(s)] += s * .5
        u2 = secs(.18); b = lp(bruit(rng, len(u2)), 260) * np.exp(-u2 * 18); j = int((x + .4) * SR); y[j:j + len(b)] += b[: max(0, len(y) - j)] * 2.2; x += .78
    return norm(y) * .7
def pas_lents(rng, d=2.4):
    y = np.zeros(int((d + .4) * SR)); x = 0.0
    while x < d:
        u = secs(.25); s = lp(bruit(rng, len(u)), 650) * np.exp(-u * 26) + .7 * np.sin(2 * np.pi * 70 * u) * np.exp(-u * 22); i = int(x * SR); y[i:i + len(s)] += s * (.8 + .3 * rng.random()); x += .66
    return norm(y)
def montee(rng, d=1.6):  # souffle aspiré qui enfle puis coupe net : à poser à (instant de l'apparition - d)
    t = secs(d); k = t / d; x = bruit(rng, len(t)); y = hp(x, 800) * k ** 3 + .5 * np.sin(2 * np.pi * np.cumsum(180 + 900 * k ** 2) / SR) * k ** 2
    return norm(y) * np.clip((d - t) / .012, 0, 1) * .8
def apparition(rng, d=None):
    t = secs(1.5); c = sum(saw(f, t, rng.random()) for f in (622, 659, 932, 988, 1397)) / 5; s = hp(c, 300) * np.exp(-t * 3.2) + .9 * np.sin(2 * np.pi * np.cumsum(40 + 110 * np.exp(-t * 16)) / SR) * np.exp(-t * 4) + .6 * hp(bruit(rng, len(t)), 2000) * np.exp(-t * 22)
    return norm(s) * env(t, .002, .25)
def violons(rng, d=None):
    t = secs(1.2); y = np.zeros(len(t))
    for f in (880, 932, 1245, 1319): y += lp(saw(1, np.cumsum(f * (1 + .009 * np.sin(2 * np.pi * (6 + 2 * rng.random()) * t))) / SR), 5200)
    return norm(hp(y, 500)) * (.3 + .7 * np.abs(np.sin(2 * np.pi * 5.5 * t))) * np.exp(-t * 2.2) * env(t, .004, .2)

SONS = {"coeur": (coeur, .6), "grincement": (grincement, .4), "murmure": (murmure, .34), "sanglot": (sanglot, .36), "glas": (glas, .36), "hurlement": (hurlement, .3), "goutte": (goutte, .4), "chaine": (chaine, .28),
        "frappe": (frappe, .55), "souffle_froid": (souffle_froid, .4), "chouette": (chouette, .3), "roue": (roue, .34), "pas_lents": (pas_lents, .45), "montee": (montee, .34)}
GRAVES = {"apparition": (apparition, .6), "violons": (violons, .34)}  # comptent dans les 5 coups lourds, 4 s d'écart

def salle(x, rng, mouille=.3, d=1.8):  # réverbération de crypte
    t = secs(d); ir = lp(rng.standard_normal((len(t), 2)) * np.exp(-t * 3.6)[:, None], 3600); ir /= np.sqrt((ir ** 2).sum(0))
    return x + mouille * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
