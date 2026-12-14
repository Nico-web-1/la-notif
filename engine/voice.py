"""Voix + minutage des sous-titres.  usage: voice.py <episode_dir> <out_dir>"""
import json, os, sys, pathlib, numpy as np, soundfile as sf
from tts import synth, SR, TAG
from music import mix_episode

ROOT = pathlib.Path(__file__).resolve().parent.parent
ep_dir, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
ep = json.loads((ep_dir / "episode.json").read_text())
cfg = json.loads((ROOT / "config.json").read_text())
cfg["tts"] = os.environ.get("TTS", cfg["tts"])  # TTS=kokoro pour un essai gratuit
# un épisode peut imposer sa voix et son modèle (compte politique : Guillaume, Eleven v4)
cfg.update({k: ep[k] for k in ("elevenlabs_voice_id", "elevenlabs_model", "elevenlabs_voice_name") if k in ep})
FPS = 30

def pair(c):  # texte affiché, texte prononcé
    return (c[0], c[1]) if isinstance(c, list) else (c, c.replace("*", ""))

voice, scenes, clock = [], [], 0
# un seul appel par plan : l'intonation s'enchaîne d'une phrase à l'autre
texts = [TAG.sub("", " ".join(pair(c)[1] for sentence in sc["say"] for c in sentence)) for sc in ep["scenes"]]
for i, sc in enumerate(ep["scenes"]):
    lead = 0.12
    chunks = [pair(c) for sentence in sc["say"] for c in sentence]
    cfg["_prev"] = texts[i - 1] if i else None
    cfg["_next"] = texts[i + 1] if i + 1 < len(texts) else None
    audio, spans = synth([s for _, s in chunks], cfg)
    subs = [{"t0": round(lead + u0, 3), "t1": round(lead + u1, 3), "text": disp} for (disp, _), (u0, u1) in zip(chunks, spans)]
    parts = [np.zeros(int(lead * SR)), audio, np.zeros(int(0.12 * SR))]
    t = lead + len(audio) / SR + 0.12
    tail = 1.3 if i == len(ep["scenes"]) - 1 else 0.12
    frames = int(np.ceil((t + tail) * FPS))
    n = frames * SR // FPS
    a = np.concatenate(parts); a = np.pad(a, (0, max(0, n - len(a))))[:n]
    voice.append(a)
    scenes.append({"id": sc["id"], "frames": frames, "start": clock / FPS, "subs": subs}); clock += frames

sf.write(out / "voice.wav", np.concatenate(voice), SR)
(out / "timeline.json").write_text(json.dumps({"fps": FPS, "slug": ep["slug"], "scenes": scenes}, ensure_ascii=False, indent=1))
print(f"durée totale : {clock/FPS:.1f} s")
for s in scenes: print(f"  {s['id']:<9} {s['frames']/FPS:5.2f} s")
mix_episode(out)  # musique, bruitages et mixage -> audio.wav
