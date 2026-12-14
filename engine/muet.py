"""Essai sans voix : minutage écrit à la main + musique et bruitages.  usage: muet.py <episode_dir> <out_dir>
episode.json : "muet": {"scenes": [{"id", "dur", "subs": [[t0, t1, texte], …]}], "impacts": [t absolus], "montees": [[t0, t1]]}"""
import json, pathlib, sys
import numpy as np, soundfile as sf
from music import SR, add, compose, ding, hp, lp, secs, style, whoosh

ep = json.loads((pathlib.Path(sys.argv[1]) / "episode.json").read_text())
out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
FPS, m = 30, ep["muet"]
scenes, clock = [], 0
for sc in m["scenes"]:
    frames = round(sc["dur"] * FPS)
    scenes.append({"id": sc["id"], "frames": frames, "start": clock / FPS, "subs": [{"t0": a, "t1": b, "text": c} for a, b, c in sc["subs"]]})
    clock += frames
total = clock / FPS
(out / "timeline.json").write_text(json.dumps({"fps": FPS, "slug": ep["slug"], "scenes": scenes}, ensure_ascii=False, indent=1))

rng = np.random.default_rng(11)

def impact():
    t = secs(1.6)
    boom = np.sin(2 * np.pi * np.cumsum(34 + 70 * np.exp(-t * 9)) / SR) * np.exp(-t * 3)
    crack = lp(hp(rng.standard_normal(len(t)), 500), 6000) * np.exp(-t * 14) * 0.45
    return (boom + crack) * np.clip(t / 0.003, 0, 1)

def riser(d):
    t = secs(d)
    k = t / d
    noise = hp(rng.standard_normal(len(t)), 1500) * k**2.5 * 0.5
    tone = np.sin(2 * np.pi * np.cumsum(180 + 900 * k**2) / SR) * k**3 * 0.35
    return (noise + tone) * np.clip((d - t) / 0.02, 0, 1)

st = style(ep["slug"])
starts = [s["start"] for s in scenes]
music = compose(total, starts, st)[: int(total * SR)]
music /= np.sqrt(np.mean(music**2)) / 0.13
t = np.arange(len(music)) / SR
music *= (np.clip(t / 0.05, 0, 1) * np.clip((t[-1] - t) / 1.2, 0, 1))[:, None]
mix = music.copy()
for s in starts[1:]:
    add(mix, whoosh(rng), s - 0.22, 2.2)
for at in m.get("impacts", []):
    add(mix, impact(), at, 0.55)
for a, b in m.get("montees", []):
    add(mix, riser(b - a), a, 0.3)
add(mix, ding(st["key"]), starts[-1] + 0.3, 1.4)
sf.write(out / "audio.wav", mix / max(1.0, np.abs(mix).max() / 0.95), SR)
print(f"durée {total:.1f} s, {len(scenes)} plans, crête {np.abs(mix).max():.2f}")
