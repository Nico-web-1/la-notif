"""Son des marionnettes : voix, musique « filature » (pizzicati, contrebasse, balais) et bruitages de l'histoire.   python3 engine/marionnettes/son.py <slug>
La musique est composée par code (aucun droit, aucun coût) ; tonalité et motif changent avec le slug. "actes" dans episode.json : [[mot ou seconde, humeur], …] avec
humeur = malice (défaut), tension (presque rien, tic-tac), course (double tempo), sourire (majeur), silence.
Bruitages : film.sons dans scenes.js ([nom, instant, durée]) + un souffle, toujours différent, à chaque portique. Coups graves : 5 au plus, 4 s d'écart (demande de Nicolas)."""
import hashlib, json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, lfilter, resample_poly
ICI = pathlib.Path(__file__).resolve().parent; RACINE = ICI.parent.parent
sys.path.insert(0, str(ICI.parent))
from music import SR, add, hp, hz, impact, lp, secs
sys.path.insert(0, str(ICI))
import epouvante_son as peur
rms = lambda x: np.sqrt(np.mean(np.square(x)) + 1e-12)
fen = lambda t, a=.004, b=.05: np.clip(t / a, 0, 1) * np.clip((t[-1] - t) / b, 0, 1)

# ---------- instruments ----------
def corde(n, d, rng, brillance=.5, amorti=.996):  # Karplus-Strong : pizzicato
    f = hz(n); N = max(2, int(SR / f)); b = lp(rng.uniform(-1, 1, N * 2), 1200 + 5200 * brillance)[N:]; x = np.zeros(int(d * SR)); x[:N] = b - b.mean()
    y = lfilter([1], np.concatenate([[1], np.zeros(N - 1), [-amorti * .5, -amorti * .5]]), x); t = np.arange(len(y)) / SR; return y / (np.abs(y).max() + 1e-9) * fen(t, .001, .08)
def contrebasse(n, d, rng): t = secs(d); y = corde(n, d, rng, .12, .997); return (.75 * y + .5 * np.sin(2 * np.pi * hz(n) * t) * np.exp(-t * 4.5)) * fen(t, .003, .06)
def balai(rng, d=.12): t = secs(d); return hp(lp(rng.standard_normal(len(t)), 9000), 2600) * np.exp(-t * 34) * np.clip(t / .008, 0, 1) * .5
def grosse(rng): t = secs(.3); return np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-t * 34)) / SR) * np.exp(-t * 13)
def claquement(rng): t = secs(.14); return hp(lp(rng.standard_normal(len(t)), 5200), 900) * (np.exp(-t * 60) + .5 * np.exp(-((t - .012) * 400) ** 2)) * .6
def bois(n): t = secs(.16); return np.sin(2 * np.pi * hz(n) * t) * np.exp(-t * 42) * .7 + np.sin(2 * np.pi * hz(n) * 2.7 * t) * np.exp(-t * 80) * .2
def celesta(n, d=1.1): t = secs(d); return (np.sin(2 * np.pi * hz(n) * t) + .28 * np.sin(2 * np.pi * hz(n) * 4 * t) * np.exp(-t * 9)) * np.exp(-t * 5) * fen(t)
def nappe(n, d): t = secs(d); return lp(sum(2 * ((hz(n) * (1 + e) * t + p) % 1) - 1 for e, p in ((-.003, .1), (.003, .6), (0, .3))), 520) * fen(t, min(1.2, d / 3), min(1.2, d / 3)) / 3

GRILLES = {"malice": [(0, 3, 7), (0, 3, 7), (5, 8, 12), (7, 11, 14)], "course": [(0, 3, 7), (-2, 2, 5), (-4, 0, 3), (7, 11, 14)], "sourire": [(3, 7, 10), (8, 12, 15), (5, 8, 12), (10, 14, 17)], "tension": [(0, 3, 7), (0, 3, 6), (0, 3, 7), (-1, 2, 5)]}
MOTIFS = [[0, None, 2, 1, None, 2, None, 0], [0, 2, None, 1, 2, None, 1, None], [2, None, 1, None, 0, None, 1, 2], [0, None, 1, 2, None, 0, 2, None]]
def composer(duree, actes, slug):
    h = hashlib.sha1(slug.encode()).digest(); rng = np.random.default_rng(int.from_bytes(h[:4], "big")); ton = 50 + [0, 2, -1, 3, -2][h[4] % 5]; bpm = [100, 104, 108][h[5] % 3]; T = 60 / bpm; mes = 4 * T; motif = MOTIFS[h[6] % 4]
    n = int(duree * SR); pz, bs, pc, ce, na = (np.zeros((n, 2)) for _ in range(5)); hum = lambda t: next((a for t0, a in reversed(actes) if t >= t0 - .02), "malice"); k = 0
    while k * mes < duree:
        for d in range(8):
            t = k * mes + d * T / 2; a = hum(t); 
            if a == "silence" or t >= duree - .05: continue
            ac = GRILLES[a][k % 4]; sw = T * .09 * (d % 2) if a != "course" else 0; t += sw
            if a == "tension":
                if d % 2 == 0: add(pc, bois(84 if d % 4 else 79), t, .22, .3 if d % 4 else -.3)
                if d == 0: add(bs, contrebasse(ton - 12 + ac[0], mes * .9, rng), t, .5); add(na, nappe(ton + ac[1], mes * 1.1), t, .2, -.3); add(na, nappe(ton + ac[2], mes * 1.1), t, .2, .3)
                continue
            m = motif[(d + 3 * (k % 2)) % 8]
            if m is not None: add(pz, corde(ton + 12 + ac[m] + (12 if k % 4 == 3 and d > 5 else 0), .5, rng, .55, .992), t, .5, -.28 if d % 2 else .22); add(pz, corde(ton + ac[(m + 1) % 3], .35, rng, .35, .99), t, .24, .35)
            if a == "course":
                add(bs, contrebasse(ton - 12 + ac[0] + (7 if d % 4 == 2 else 0), T * .45, rng), t, .62); add(pc, balai(rng), t, .3, .2); add(pc, balai(rng, .08), t + T / 4, .16, .2)
                if d % 4 == 0: add(pc, grosse(rng), t, .5)
                if d % 4 == 2: add(pc, claquement(rng), t, .34)
            else:
                if d in (0, 3, 4, 7) if a == "malice" else d in (0, 4, 6): add(bs, contrebasse(ton - 12 + ac[0 if d in (0, 7) else 2 if d == 4 else 1], T * .8, rng), t, .62)
                if d % 2: add(pc, balai(rng), t, .24, .25)
                if d in (2, 6): add(pc, claquement(rng), t, .2)
                if d == 0: add(pc, grosse(rng), t, .34)
                if a == "sourire" and m is not None and d % 2 == 0: add(ce, celesta(ton + 24 + ac[m]), t, .2, .1)
                elif k % 4 == 3 and d == 6: add(ce, celesta(ton + 24 + ac[2] + 1), t, .14, -.4)
        k += 1
    t = secs(.9); ir = lp(rng.standard_normal((len(t), 2)) * np.exp(-t * 6)[:, None], 4200); ir /= np.sqrt((ir ** 2).sum(0)); env = pz * .5 + ce + pc * .16
    return hp(pz + bs + pc + ce + na + .3 * np.stack([fftconvolve(env[:, c], ir[:, c])[:n] for c in (0, 1)], 1), 38), bpm

# ---------- bruitages ----------
def souffle(rng, d=.55): t = secs(d); c = 500 + 1900 * rng.random(); x = rng.standard_normal(len(t)); y = lp(x, c) if rng.random() < .5 else hp(lp(x, c * 2.4), c * .4); p = .35 + .4 * rng.random(); return y * np.interp(t / d, [0, p, 1], [0, 1, 0]) ** 2 * 1.2
def papier(rng, d=None): t = secs(.16 + .12 * rng.random()); x = hp(lp(rng.standard_normal(len(t)), 7000), 1500); return x * np.interp(t, np.sort(rng.random(9)) * t[-1], rng.random(9)) * np.sin(np.pi * t / t[-1]) * .8
def moteur(rng, d): t = secs(d); f = 62 + 26 * np.sin(np.pi * t / d); y = lp(2 * (np.cumsum(f) / SR % 1) - 1, 420) + .5 * lp(rng.standard_normal(len(t)), 700); fr = np.sin(2 * np.pi * np.cumsum(1150 - 260 * (t / d)) / SR) * np.clip((t - d * .72) / .05, 0, 1) * np.clip((d * .95 - t) / .06, 0, 1) * .05; return y * np.sin(np.pi * (t / d) ** .8) ** 1.2 * .9 + fr
def treuil(rng, d): t = secs(d); f = 118 + 34 * t / d; y = lp(2 * (np.cumsum(f) / SR % 1) - 1, 900) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 15 * t))); return y * fen(t, .05, .12) * .5
def pas(rng, d):
    y = np.zeros(int(d * SR) + SR // 4); k = 0
    while k * .17 < d: t = secs(.1); s = lp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 55) + .5 * np.sin(2 * np.pi * 95 * t) * np.exp(-t * 40); a = int(k * .17 * SR); y[a:a + len(s)] += s * (.8 + .4 * rng.random()); k += 1
    return y * .8
def pointe(rng, d):
    y = np.zeros(int(d * SR) + SR // 4)
    for k in range(int(d / .21)): t = secs(.07); s = np.sin(2 * np.pi * (300 + 30 * k) * t) * np.exp(-t * 60); a = int(k * .21 * SR); y[a:a + len(s)] += s
    return y * .5
def photo(rng, d=None): t = secs(.2); c = lambda t0: np.where(t >= t0, np.exp(-(t - t0).clip(0) * 160), 0); return hp(rng.standard_normal(len(t)), 1800) * (c(0) + .7 * c(.075)) * .9
def porte(rng, d=None): t = secs(.42); return np.sin(2 * np.pi * np.cumsum(340 + 130 * np.sin(2 * np.pi * 3.1 * t) + 40 * np.sin(2 * np.pi * 23 * t)) / SR) * np.sin(np.pi * t / .42) ** 2 * .1 + .25 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 30)
def joie(rng, d=None): y = np.zeros(int(.9 * SR)); [y.__setitem__(slice(int(i * .07 * SR), int(i * .07 * SR) + int(.5 * SR)), y[int(i * .07 * SR):int(i * .07 * SR) + int(.5 * SR)] + celesta(n, .5)) for i, n in enumerate((74, 78, 81, 86))]; return y * .45
def vibre(rng, d=.8): t = secs(d); return lp(2 * ((158 * t) % 1) - 1, 900) * (np.sin(2 * np.pi * 2.4 * t) > -.35) * (1 + .3 * np.sin(2 * np.pi * 31 * t)) * fen(t, .01, .05) * .5
SONS = {"vibre": (vibre, .3), "papier": (papier, .5), "tape": (lambda r, d=None: impact(r, "bois") * .6 + 0, .32), "toc": (lambda r, d=None: impact(r, "bois"), .42), "voiture": (moteur, .24), "treuil": (treuil, .2), "ferraille": (lambda r, d=None: impact(r, "metal"), .34), "pas": (pas, .34), "pointe": (pointe, .24), "photo": (photo, .5), "porte": (porte, .8), "fermer": (lambda r, d=None: impact(r, "bois"), .4), "joie": (joie, .5)}
GRAVES = {"claque": ("bois", .62), "tampon": ("sourd", .4), "pose": ("sourd", .42)}

def instant(a, V):  # "actes" : seconde, mot ("Tokyo"), ou mot et rang ("pas:2") ; un préfixe + ou - décale ("Pas-0.3")
    if not isinstance(a, str): return float(a)
    net = lambda s: "".join(c for c in s.lower() if c.isalnum() or c in "'’")
    import re
    m = re.match(r"^(.*?)(?::(\d+))?([+-]\d+(?:\.\d+)?)?$", a); mot, rang, dec = m[1], int(m[2] or 1), float(m[3] or 0); k = 0
    for w in V["mots"]:
        if net(w["aff"]) == net(mot):
            k += 1
            if k == rang: return max(0.0, w["t0"] + dec)
    raise SystemExit(f"actes : mot introuvable : {a}")

def main():
    slug = sys.argv[1]; out = RACINE / "out" / slug; V = json.loads((out / "mots.json").read_text()); I = json.loads((out / "infos.json").read_text()); ep = json.loads((RACINE / "episodes" / slug / "episode.json").read_text())
    voix, sr = sf.read(out / "voix.wav"); voix = voix.mean(1) if voix.ndim > 1 else voix
    voix = resample_poly(voix, SR // np.gcd(SR, sr), sr // np.gcd(SR, sr)); voix = hp(voix, 75); n = int(V["duree"] * SR); voix = np.pad(voix, (0, max(0, n - len(voix))))[:n]; duree = n / SR
    rng = np.random.default_rng(int(hashlib.md5(slug.encode()).hexdigest()[:8], 16)); amb = ep.get("ambiance")
    if amb: return epouvante(slug, out, V, I, ep, voix, duree, rng, amb)
    m, bpm = composer(duree, [(instant(a, V), b) for a, b in ep.get("actes", [[0, "malice"]])], slug)
    env = np.sqrt(np.maximum(1e-9, np.convolve(voix[::48] ** 2, np.ones(200) / 200, "same"))); d = np.clip(env / np.percentile(env, 85), 0, 1); d = np.interp(np.arange(n) / 48, np.arange(len(d)), d)
    parle = d > .5; m *= rms(voix[parle]) / rms(m); t = np.arange(n) / SR; m *= (10 ** ((-8.5 - 6 * d) / 20) * np.clip(t / .05, 0, 1) * np.clip((duree - t) / .35, 0, 1))[:, None]
    b = np.zeros((n, 2)); ref = rms(voix[parle]) / .12; graves = []
    for L in I["etapes"][1:]: add(b, souffle(rng, .45 + .3 * rng.random()), L[0] - .32, .3, float(rng.uniform(-.5, .5)))
    for s in I["sons"]:
        nom, t0 = s[0], s[1]
        if nom in GRAVES:
            if len(graves) < 5 and all(abs(t0 - g) >= 4 for g in graves): graves.append(t0); k, g = GRAVES[nom]; add(b, impact(rng, k), t0, g)
            continue
        f, g = SONS[nom]; add(b, f(rng, s[2]) if len(s) > 2 else f(rng), t0, g, float(rng.uniform(-.25, .25)))
    mix = m + b * ref * .8; add(mix, voix, 0); g = 10 ** (-1 / 20) / np.abs(mix).max(); cible = .135 / rms(mix); g2 = min(cible, g * 1.8); mix = np.tanh(mix * g2 * 1.05) / 1.05 if g2 > g else mix * g2
    sf.write(out / "audio.wav", mix, SR); db = lambda x: 20 * np.log10(rms(x)); print(f"musique {bpm} à la minute, {db(m[parle]) - db(voix[parle]):.0f} dB sous la voix ; {len(I['sons'])} bruitages, {len(graves)} coups graves ; crête {20 * np.log10(np.abs(mix).max()):.1f} dB")

def epouvante(slug, out, V, I, ep, voix, duree, rng, amb):  # légendes : nappes, lieu qui respire, voix proche, bruitages réverbérés
    n = len(voix); h = hashlib.sha1(slug.encode()).digest(); ton = 50 + [0, -2, 1, -1, 2][h[4] % 5]
    e = np.sqrt(np.maximum(1e-10, np.convolve(voix ** 2, np.ones(2400) / 2400, "same"))); haut = np.percentile(e, 92); parle = e > haut * .09
    voix = voix * np.where(parle, np.clip((haut * .55 / e) ** .45, 1, 2.6), 1); voix = np.tanh(voix / (haut * 4)) * haut * 4  # les chuchotements restent audibles
    ref = rms(voix[parle]); d = np.clip(np.convolve(parle.astype(float), np.ones(9600) / 9600, "same") * 1.6, 0, 1); t = np.arange(n) / SR
    m = peur.musique(duree, [(instant(a, V), b) for a, b in ep.get("actes", [[0, "glace"]])], ton, rng); m *= ref / (rms(m[np.abs(m).sum(1) > 1e-4]) + 1e-9)
    m *= (10 ** ((-7 - 7 * d) / 20) * np.clip((duree - t) / .35, 0, 1))[:, None]
    fond = peur.lit(amb, duree, rng)[:n]; fond *= ref / rms(fond) * (10 ** ((-19 - 3 * d) / 20))[:, None]
    b = np.zeros((n, 2)); graves = []
    for L in I["etapes"][1:]: add(b, peur.souffle_froid(rng, .8 + .3 * rng.random()), L[0] - .5, .45, float(rng.uniform(-.5, .5)))
    for s in I["sons"]:
        nom, t0 = s[0], s[1]
        if nom in GRAVES or nom in peur.GRAVES:
            if len(graves) < 5 and all(abs(t0 - g) >= 4 for g in graves):
                graves.append(t0)
                if nom in peur.GRAVES: f, g = peur.GRAVES[nom]; add(b, f(rng), t0, g)
                else: k, g = GRAVES[nom]; add(b, impact(rng, k), t0, g)
            continue
        f, g = peur.SONS[nom] if nom in peur.SONS else SONS[nom]; add(b, f(rng, s[2]) if len(s) > 2 else f(rng), t0, g, float(rng.uniform(-.25, .25)))
    b = peur.salle(b, rng, .32); v = np.zeros((n, 2)); add(v, voix, 0); v = peur.salle(v, rng, .075, 1.3)
    mix = m + fond + b * (ref / .12) * .8 + v; g = 10 ** (-1 / 20) / np.abs(mix).max(); cible = .125 / rms(mix); g2 = min(cible, g * 1.8); mix = np.tanh(mix * g2 * 1.05) / 1.05 if g2 > g else mix * g2
    sf.write(out / "audio.wav", mix, SR); db = lambda x: 20 * np.log10(rms(x)); print(f"épouvante, ambiance {amb} ; {len(I['sons'])} bruitages, {len(graves)} coups lourds ; niveau {db(mix):.1f} dB, crête {20 * np.log10(np.abs(mix).max()):.1f} dB")

if __name__ == "__main__": main()
