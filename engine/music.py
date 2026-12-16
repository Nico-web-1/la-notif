"""Musique originale composée par code (aucun droit tiers, aucun coût) + mixage final.
usage : music.py <out_dir>   lit voice.wav + timeline.json, écrit music.wav (contrôle) et audio.wav (final).
La tonalité, le tempo, les accords et l'arpège changent d'un épisode à l'autre (tirés du slug)."""
import hashlib, json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
# accords en la mineur : (basse, notes de nappe) en numéros MIDI
CHORDS = {"Am9": (45, [57, 60, 64, 71]), "Am7": (45, [57, 60, 64, 67]), "Fmaj7": (41, [53, 57, 60, 64]),
          "Cmaj7": (48, [55, 59, 60, 64]), "G": (43, [55, 59, 62, 69]), "Dm7": (50, [53, 57, 60, 62])}
PROGRESSIONS = [["Am9", "Fmaj7", "Cmaj7", "G"], ["Am7", "Cmaj7", "G", "Fmaj7"], ["Am9", "Dm7", "Fmaj7", "G"]]
ARPS = [[0, 2, 1, 3, 2, 1, 3, 2], [0, 1, 2, 3, 2, 1, 0, 2], [3, 2, 0, 2, 1, 2, 0, 1]]
KEYS = [0, -2, 2, 3, -4]
TEMPOS = [92, 96, 100]

lp = lambda x, f: sosfilt(butter(2, f, "low", fs=SR, output="sos"), x, axis=0)
hp = lambda x, f: sosfilt(butter(2, f, "high", fs=SR, output="sos"), x, axis=0)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
secs = lambda d: np.arange(int(d * SR)) / SR

def add(buf, sig, at, gain=1.0, pan=0.0):
    """ajoute un signal (mono ou stéréo) dans un tampon stéréo, à l'instant `at` (peut être négatif)."""
    s = int(round(at * SR))
    if sig.ndim == 1:
        sig = np.stack([sig * min(1, 1 - pan), sig * min(1, 1 + pan)], axis=1)
    if s < 0:
        sig, s = sig[-s:], 0
    e = min(len(buf), s + len(sig))
    if e > s:
        buf[s:e] += gain * sig[: e - s]

def pad_note(n, dur):
    t = secs(dur + 0.7)
    env = np.clip(t / 0.35, 0, 1) * np.clip((dur + 0.7 - t) / 0.7, 0, 1)
    saw = lambda f, ph: 2 * ((f * t + ph) % 1) - 1
    f = hz(n)
    left = saw(f * 2 ** (-7 / 1200), 0.1) + 0.7 * saw(f, 0.6)
    right = saw(f * 2 ** (7 / 1200), 0.4) + 0.7 * saw(f, 0.9)
    return np.stack([left, right], axis=1) * env[:, None]

def pluck(n):
    t, f = secs(0.5), hz(n)
    w = 2 * np.pi * f * t
    sig = np.sin(w) + 0.35 * np.sin(2 * w) * np.exp(-t * 14) + 0.15 * np.sin(3 * w) * np.exp(-t * 20)
    return sig * np.exp(-t * 9) * np.clip(t / 0.004, 0, 1)

def bass(n, dur):
    t, f = secs(dur), hz(n)
    w = 2 * np.pi * f * t
    sig = 0.6 * np.sin(w / 2) + 0.55 * np.sin(w) + 0.16 * np.sin(2 * w)
    return sig * np.exp(-t * 1.6) * np.clip(t / 0.008, 0, 1) * np.clip((dur - t) / 0.05, 0, 1)

def kick():
    t = secs(0.3)
    return np.sin(2 * np.pi * np.cumsum(48 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 13)

def clap(rng):
    t = secs(0.25)
    env = sum(np.where(t >= d, np.exp(-(t - d).clip(0) * 28), 0) for d in (0, 0.012, 0.024)) / 2
    return lp(hp(rng.standard_normal(len(t)), 900), 3500) * env

def hat(rng):
    t = secs(0.09)
    return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t * 60)

def style(slug):
    h = hashlib.sha1(slug.encode()).digest()
    return {"key": KEYS[h[0] % len(KEYS)], "bpm": TEMPOS[h[1] % len(TEMPOS)],
            "prog": PROGRESSIONS[h[2] % len(PROGRESSIONS)], "arp": ARPS[h[3] % len(ARPS)]}

def compose(total, starts, st, seed=5):
    """starts = début de chaque scène (s). Intro légère, montée, respiration avant la fin, final."""
    rng = np.random.default_rng(seed)
    n = int(total * SR)
    pads, bassline, keys, drums = (np.zeros((n, 2)) for _ in range(4))
    pump = np.ones(n)
    beat = 60 / st["bpm"]
    bar = 4 * beat
    first = (starts[-1] % bar) - bar if starts[-1] % bar > 0.01 else 0.0  # un temps fort tombe sur le final
    scenes, k = len(starts), 0
    while first + k * bar < total:
        t0 = first + k * bar
        mid = min(total - 0.01, max(0, t0 + bar / 2))
        sc = max(i for i, s in enumerate(starts) if s <= mid)
        intro, calm, outro = sc == 0, sc == scenes - 2, sc == scenes - 1
        root, notes = CHORDS[st["prog"][k % 4]]
        root, notes = root + st["key"], [x + st["key"] for x in notes]
        for x in notes:
            add(pads, pad_note(x, bar), t0, 0.11)
        for i, step in enumerate(st["arp"]):
            if calm and i % 2:
                continue
            add(keys, pluck(notes[step] + 12), t0 + i * beat / 2, 0.2 if intro else 0.24 + 0.05 * (i % 4 == 0), pan=0.35 * (-1) ** i)
        if not intro and not calm:
            for at, dur in ((0, 1.4), (1.5, 0.45), (2.5, 1.3)):
                add(bassline, bass(root, dur * beat), t0 + at * beat, 0.42)
            for at in (0, 2):
                add(drums, kick(), t0 + at * beat, 0.55)
                a = int((t0 + at * beat) * SR)
                if 0 <= a < n:
                    d = secs(0.35)[: n - a]
                    pump[a : a + len(d)] *= 1 - 0.35 * np.exp(-d * 10)
            if sc >= 2:
                for i in range(4):
                    add(drums, hat(rng), t0 + (i + 0.5) * beat, 0.11, pan=0.25 * (-1) ** i)
            if sc >= scenes // 2 and not outro:
                for at in (1, 3):
                    add(drums, clap(rng), t0 + at * beat, 0.13)
        k += 1
    pads = lp(pads, 1500) * pump[:, None]
    bassline = bassline * pump[:, None]
    echo = keys.copy()  # écho ping-pong sur l'arpège
    d = int(0.75 * beat * SR)
    for i in range(1, 5):
        side = i % 2
        echo[i * d :, side] += keys[: n - i * d].mean(axis=1) * 0.45**i
    t = secs(1.8)
    ir = lp(rng.standard_normal((len(t), 2)) * np.exp(-t * 3.2)[:, None], 5000)
    ir /= np.sqrt((ir**2).sum(axis=0))
    send = hp(pads * 0.6 + echo + drums * 0.08, 200)
    wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:n] for c in range(2)], axis=1)
    return hp(pads + echo + bassline + drums + 0.28 * wet, 35)

def ding(key):
    t = secs(0.9)
    bell = lambda f: (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t)) * np.exp(-t * 7)
    s, s2, d = bell(hz(88 + key)), bell(hz(93 + key)), int(0.11 * SR)
    s[d:] += s2[: len(s) - d]
    return s * 0.16

def whoosh(rng):
    t = secs(0.45)
    low = np.convolve(rng.standard_normal(len(t)), np.ones(28) / 28, mode="same")
    return low * np.sin(np.pi * t / t[-1]) ** 3 * 0.13

# --- bruits de transition (variés, discrets ; le souffle « whoosh » d'origine lassait le propriétaire) ---
def tr_tic(rng, key):
    """petit tic de bois, sec."""
    t = secs(0.18)
    f = 520 + 60 * rng.random()
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + lp(rng.standard_normal(len(t)), 3500) * np.exp(-t * 90) * 0.4) * 0.25

def tr_cloche(rng, key):
    """une note de cloche douce, dans la tonalité de l'épisode."""
    t = secs(0.8)
    f = hz(76 + key + int(rng.choice([0, 3, 7, 10])))
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.76 * f * t)) * np.exp(-t * 6) * 0.09

def tr_souffle(rng, key):
    """souffle inversé : monte doucement et se coupe sur la coupe."""
    t = secs(0.55)
    n = hp(lp(rng.standard_normal(len(t)), 7000), 900)
    return n * (t / t[-1]) ** 2.2 * np.clip((t[-1] - t) / 0.03, 0, 1) * 0.09

def tr_glisse(rng, key):
    """glissando de sinus, très léger (vers le haut ou le bas)."""
    t = secs(0.4)
    sens = rng.choice([-1, 1])
    f = np.cumsum(500 * 2 ** (sens * t / t[-1] * 1.2)) / SR
    return np.sin(2 * np.pi * f) * np.sin(np.pi * t / t[-1]) ** 2 * 0.07

def tr_pouf(rng, key):
    """petit « pouf » sourd et rond, comme un coussin."""
    t = secs(0.35)
    return np.sin(2 * np.pi * np.cumsum(90 + 40 * np.exp(-t * 18)) / SR) * np.exp(-t * 11) * 0.28 * np.clip(t / 0.004, 0, 1)

def tr_pluck(rng, key):
    """pincement de corde court."""
    t = secs(0.5)
    f = hz(64 + key + int(rng.choice([0, 3, 5, 7, 10])))
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 9) * 0.1

TRANSITIONS = {"tic": tr_tic, "cloche": tr_cloche, "souffle": tr_souffle, "glisse": tr_glisse, "pouf": tr_pouf, "pluck": tr_pluck}

def impact(rng, kind="sourd"):
    """coup à poser sur un choc visible. kind : sourd (défaut), verre, metal, bois, souffle ; la hauteur varie à chaque appel."""
    d = {"sourd": 1.4, "verre": 1.0, "metal": 1.3, "bois": 0.6, "souffle": 1.2}[kind]
    t = secs(d)
    k = 0.85 + 0.35 * rng.random()  # hauteur variable
    att = np.clip(t / 0.003, 0, 1)
    if kind == "sourd":
        boom = np.sin(2 * np.pi * np.cumsum(34 * k + 70 * np.exp(-t * 9)) / SR) * np.exp(-t * 3.2)
        crack = lp(hp(rng.standard_normal(len(t)), 500), 6000) * np.exp(-t * 14) * 0.45
        return (boom + crack) * att
    if kind == "verre":
        tinte = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * dc) for f, dc in [(2300, 9), (3400, 12), (5100, 16)]) * 0.18
        eclat = hp(rng.standard_normal(len(t)), 3500) * np.exp(-t * 25) * 0.5
        return (tinte + eclat) * att
    if kind == "metal":
        r = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * dc) for f, dc in [(310, 5), (480, 6), (870, 8), (1330, 11)]) * 0.28
        return (r + hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 40) * 0.3) * att
    if kind == "bois":
        return (np.sin(2 * np.pi * 150 * k * t) * np.exp(-t * 28) + lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 45) * 0.5) * att * 0.9
    return lp(rng.standard_normal(len(t)), 600 * k) * np.exp(-t * 4) * np.sin(np.minimum(t * 40, np.pi / 2)) * 2.4  # souffle : onde de pression sourde

IMPACT_KINDS = ["sourd", "verre", "metal", "bois", "souffle"]
def riser(rng, d):
    """montée de tension de d secondes, qui se termine sur la coupe."""
    t = secs(d)
    k = t / d
    noise = hp(rng.standard_normal(len(t)), 1500) * k**2.5 * 0.5
    tone = np.sin(2 * np.pi * np.cumsum(180 + 900 * k**2) / SR) * k**3 * 0.35
    return (noise + tone) * np.clip((d - t) / 0.02, 0, 1)

def duck_curve(voice):
    """1 quand la voix parle, 0 dans les silences ; descend un peu avant elle, remonte doucement."""
    hop = SR // 100
    frames = len(voice) // hop + 1
    v = np.pad(voice, (0, frames * hop - len(voice))).reshape(frames, hop)
    on = (np.sqrt((v**2).mean(axis=1)) > 0.015).astype(float)
    on = np.array([on[i : i + 9].max() for i in range(frames)])  # 80 ms d'avance
    out, y = np.empty(frames), 0.0
    for i, x in enumerate(on):
        y += (x - y) * (0.25 if x > y else 0.035)
        out[i] = y
    return np.interp(np.arange(len(voice)), np.arange(frames) * hop, out)

def mix_episode(out_dir):
    out = pathlib.Path(out_dir)
    tl = json.loads((out / "timeline.json").read_text())
    voice, sr = sf.read(out / "voice.wav")
    voice = resample_poly(voice, SR, sr)
    n = len(voice)
    st = style(tl["slug"])
    starts = [s["start"] for s in tl["scenes"]]
    music = compose(n / SR, starts, st)[:n]
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)), mode='edge')

    duck = duck_curve(voice)
    rms = lambda x: np.sqrt(np.mean(x**2))
    speaking = rms(voice[duck > 0.8])
    music *= speaking / rms(music)
    gain_db = -9 - 7 * duck  # -9 dB sous la voix dans les silences, -16 dB quand elle parle
    t = np.arange(n) / SR
    fade = np.clip(t / 0.05, 0, 1) * np.clip((t[-1] - t) / 1.2, 0, 1)
    music *= (10 ** (gain_db / 20) * fade)[:, None]

    rng = np.random.default_rng(int(hashlib.md5(tl["slug"].encode()).hexdigest()[:8], 16))
    mix = music.copy()
    add(mix, voice, 0)
    # transitions : un bruit sur une coupe sur deux environ (jamais la première), jamais deux fois le même d'affilée, tirés au hasard de l'épisode ; les autres coupes restent silencieuses
    dernier, depuis = None, 1
    for s in starts[1:-1]:
        depuis += 1
        if depuis < 2 and rng.random() < 0.85:
            continue
        kind = str(rng.choice([k for k in TRANSITIONS if k != dernier]))
        add(mix, TRANSITIONS[kind](rng, st["key"]), s - 0.05)
        dernier, depuis = kind, 0
    # bruitages d'épisode : episode.json, par plan, "impacts": [secondes depuis le début du plan] et "montee": durée (s) d'une montée avant la coupe
    meta_file = pathlib.Path(__file__).resolve().parent.parent / "episodes" / tl["slug"] / "episode.json"
    plans = json.loads(meta_file.read_text()).get("scenes", []) if meta_file.exists() else []
    fps, n_impacts = tl.get("fps", 30), 0
    # impacts : garde-fou, 5 au plus par vidéo et 4 s au moins entre deux (un coup toutes les 5 s rendait fou) ; le type change à chaque coup
    voulus = sorted(sc["start"] + at for sc_meta, sc in zip(plans, tl["scenes"]) for at in sc_meta.get("impacts", []))
    gardes = []
    for at in voulus:
        if (not gardes or at - gardes[-1] >= 4.0) and len(gardes) < 5:
            gardes.append(at)
    precedent = None
    for at in gardes:
        kind = str(rng.choice([k for k in IMPACT_KINDS if k != precedent])); precedent = kind
        add(mix, impact(rng, kind), at, 0.3); n_impacts += 1
    for sc_meta, sc in zip(plans, tl["scenes"]):
        d = float(sc_meta.get("montee") or 0)
        if d > 0:
            fin = sc["start"] + sc["frames"] / fps
            add(mix, riser(rng, d), fin - d, 0.22)
    print(f"bruitages d'épisode : {n_impacts} impacts gardés sur {len(voulus)} demandés, {sum(1 for m in plans if m.get('montee'))} montées")
    add(mix, ding(st["key"]), starts[-1])
    sf.write(out / "music.wav", music, SR)
    sf.write(out / "audio.wav", mix / max(1.0, np.abs(mix).max() / 0.97), SR)
    db = lambda x: 20 * np.log10(rms(x) + 1e-9)
    print(f"musique : {st['bpm']} bpm, décalage {st['key']:+d} demi-tons, {' '.join(st['prog'])}")
    print(f"voix {db(voice[duck > 0.8]):.1f} dB | musique sous la voix {db(music[duck > 0.8]):.1f} dB | "
          f"dans les silences {db(music[duck < 0.2]):.1f} dB | crête {np.abs(mix).max():.2f}")

if __name__ == "__main__":
    mix_episode(sys.argv[1])
