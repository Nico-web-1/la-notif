"""Musique et bruitages « gravure ».   python3 engine/gravure/son.py <slug>
Musique originale (aucun droit tiers) : pulsation sombre à 126 à-la-minute, comme la référence : début retenu, basse qui tombe au premier plan « flash »,
respiration au milieu, retour. Bruitages : souffles et papiers courts, tous différents, discrets ; coups graves seulement sur les plans « flash » (5 au plus, 4 s d'écart)."""
import hashlib, json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
ICI = pathlib.Path(__file__).resolve().parent; RACINE = ICI.parent.parent
sys.path.insert(0, str(ICI.parent))
from music import SR, add, bass, duck_curve, hat, hp, hz, impact, kick, lp, pad_note, riser, secs

rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12)
LIGNES = [[0, 0, 0, 0, -4, -4, -2, -2], [0, 0, 3, 3, -4, -4, -2, -2], [0, 0, -4, -4, 3, 3, -2, -5]]  # basse par mesure, en demi-tons

def cloche_sombre(n):
    t = secs(1.6); f = hz(n)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, 1, 2.6), (2, .4, 4), (3.01, .22, 6), (4.2, .1, 9))) * np.clip(t / .004, 0, 1)

def musique(duree, chute, calme, reprise, slug):
    h = hashlib.sha1(slug.encode()).digest(); rng = np.random.default_rng(h[0])
    ton = 38 + [0, 1, 2, -2, 3][h[1] % 5]; ligne = LIGNES[h[2] % 3]; b = 60 / 126; mes = 4 * b
    n = int(duree * SR); nappe, grave, perc, notes = (np.zeros((n, 2)) for _ in range(4))
    depart = chute % mes - mes  # un premier temps tombe pile sur la chute
    k = 0
    while depart + k * mes < duree:
        t0 = depart + k * mes; r = ton + ligne[k % 8]
        plein = (t0 >= chute - .01 and t0 < calme - .01) or t0 >= reprise - .01
        for x in (12, 19, 24, 27): add(nappe, pad_note(r + x, mes), t0, .05)
        motif = [24, 31, 27, 31, 24, 34, 31, 27] if k % 2 == 0 else [24, 31, 27, 31, 36, 34, 31, 27]
        for i, m in enumerate(motif):
            add(notes, cloche_sombre(ton + m + 12) * (.055 if plein else .1), t0 + i * b / 2 * (1 if plein else 1), 1, .3 * (-1) ** i)
        for i in range(8):  # pulsation de croches
            add(grave, lp(bass(r + (12 if plein else 12), .22), 900 if plein else 380), t0 + i * b / 2, (.34 if i % 2 == 0 else .22) * (1 if plein else .55))
        if plein:
            add(grave, bass(r, mes * .95), t0, .5)
            for i in range(4): add(perc, kick(), t0 + i * b, .42)
            for i in range(8): add(perc, hat(rng), t0 + (i + .5) * b / 2, .05 if i % 2 else .09, .3 * (-1) ** i)
        else:
            for i in range(8): add(perc, hat(rng), t0 + i * b / 2, .035, .3 * (-1) ** i)
        k += 1
    return hp(lp(nappe, 1100) + grave + perc + notes, 28)

# petits sons de coupe : brefs, doux, jamais deux fois le même de suite
def papier(rng):
    t = secs(.2 + .1 * rng.random()); x = hp(lp(rng.standard_normal(len(t)), 6500), 1400)
    g = np.interp(t, np.sort(rng.random(9)) * t[-1], rng.random(9)); return x * g * np.sin(np.pi * t / t[-1]) * .5
def file(rng):
    d = .24 + .12 * rng.random(); t = secs(d); c = lp(rng.standard_normal(len(t)), 900 + 1500 * rng.random()); return c * np.sin(np.pi * (t / d) ** 1.6) ** 2 * 1.1
def declic(rng):
    t = secs(.07); return hp(rng.standard_normal(len(t)), 2200) * np.exp(-t * 130) * .55 + np.sin(2 * np.pi * (700 + 500 * rng.random()) * t) * np.exp(-t * 110) * .3
def sourdine(rng):
    t = secs(.22); return np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t * 30)) / SR) * np.exp(-t * 17) * .7
def gresille(rng):
    t = secs(.16); q = np.repeat(rng.random(len(t) // 420 + 1) > .45, 420)[:len(t)]; return hp(np.sign(np.sin(2 * np.pi * 95 * t)) * rng.random(len(t)), 700) * q * .16

def main():
    slug = sys.argv[1]; out = RACINE / "out" / slug
    voix, sr = sf.read(out / "voix.wav"); voix = voix.mean(1) if voix.ndim > 1 else voix
    if sr != SR: voix = resample_poly(voix, SR // np.gcd(SR, sr), sr // np.gcd(SR, sr))
    coupes = json.loads((out / "coupes.json").read_text()); duree = len(voix) / SR
    flash = [c["debut"] for c in coupes if "flash" in c["fx"]] or [duree * .35]
    chute = flash[0]
    apres = [c["debut"] for c in coupes if c["debut"] > chute + 3.5]; calme = next((d for d in apres if d > duree * .45), duree)
    reprise = next((f for f in flash if f > calme + 2), duree * .75)
    m = musique(duree, chute, calme, reprise, slug)[:len(voix)]
    d = duck_curve(voix); m *= rms(voix[d > .8]) / rms(m)
    t = np.arange(len(voix)) / SR
    m *= (10 ** ((-5 - 5 * d) / 20) * np.clip(t / .03, 0, 1) * np.clip((duree - t) / .8, 0, 1))[:, None]
    rng = np.random.default_rng(int(hashlib.md5(slug.encode()).hexdigest()[:8], 16)); mix = m.copy(); add(mix, voix, 0)
    sons = [papier, file, declic, sourdine]; dernier = None
    for i, c in enumerate(coupes[1:], 1):
        if "flash" in c["fx"]: continue
        s = gresille if "glitch" in c["fx"] else sons[int(rng.integers(4))]
        if s is dernier: s = sons[(sons.index(s) + 1) % 4] if s in sons else papier
        add(mix, s(rng), c["debut"] - .04, .2 if i % 2 else .13, float(rng.uniform(-.4, .4))); dernier = s
        for ch in c["chiffres"]:
            for j in range(sum(x.isdigit() for x in ch) + 1): add(mix, declic(rng), c["debut"] + j * 4 / 30, .2)
    garde = []
    for f in flash:
        if len(garde) < 5 and (not garde or f - garde[-1] >= 4): garde.append(f)
    for f in garde: add(mix, impact(rng, "sourd"), f, .26)
    add(mix, riser(rng, .9), chute - .9, .16); add(mix, riser(rng, .7), reprise - .7, .12)
    sf.write(out / "audio.wav", mix / max(1, np.abs(mix).max() / .97), SR)
    db = lambda x: 20 * np.log10(rms(x)); print(f"musique sous la voix : {db(m[d > .8]) - db(voix[d > .8]):.0f} dB ; chute {chute:.1f} s, calme {calme:.1f} s, reprise {reprise:.1f} s ; {len(garde)} coups")

if __name__ == "__main__":
    main()
