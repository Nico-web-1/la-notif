"""Mixage « gravure » : voix, musique énervée (musiques.py) et bruitages.   python3 engine/gravure/son.py <slug>
"musique" dans episode.json : phonk, techno ou metal (sinon choisie d'après le slug).
Le rythme part au premier chiffre géant (ou à la 2e coupe) ; il se coupe un temps avant chaque plan « flash » et repart plus fort dessus.
Bruitages : souffles et papiers courts, tous différents, discrets ; coups graves seulement sur les plans « flash » (5 au plus, 4 s d'écart)."""
import hashlib, json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
ICI = pathlib.Path(__file__).resolve().parent; RACINE = ICI.parent.parent
sys.path.insert(0, str(ICI.parent))
from music import SR, add, duck_curve, hp, impact, lp, riser, secs
from musiques import BPM, bp, composer

rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12)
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
    ep = json.loads((RACINE / "episodes" / slug / "episode.json").read_text())
    genre = ep.get("musique") or sorted(BPM)[hashlib.sha1(slug.encode()).digest()[5] % 3]
    depart = next((c["debut"] for c in coupes if c["chiffres"] and .5 < c["debut"] < 4), coupes[min(2, len(coupes) - 1)]["debut"])
    m = composer(genre, duree, depart, flash, slug)[:len(voix)]
    d = duck_curve(voix); m = m - .42 * d[:, None] * bp(m, 1300, 4200)  # laisse passer les consonnes de la voix
    m *= rms(voix[d > .8]) / rms(m); t = np.arange(len(voix)) / SR
    m *= (10 ** ((-3.5 - 4.5 * d) / 20) * np.clip(t / .02, 0, 1) * np.clip((duree - t) / .5, 0, 1))[:, None]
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
    sf.write(out / "audio.wav", mix / max(1, np.abs(mix).max() / .97), SR)
    db = lambda x: 20 * np.log10(rms(x)); print(f"{genre}, {BPM[genre]} à la minute ; musique sous la voix : {db(m[d > .8]) - db(voix[d > .8]):.0f} dB ; départ {depart:.1f} s ; {len(garde)} coups")

if __name__ == "__main__":
    main()
