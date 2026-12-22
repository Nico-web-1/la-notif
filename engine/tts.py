"""Synthèse d'un texte découpé en morceaux de sous-titres -> (audio mono 24 kHz, [(t0, t1) par morceau])."""
import base64, hashlib, json, os, pathlib, re, subprocess
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 24000
API = "https://api.elevenlabs.io"
_kokoro = None
TAG = re.compile(r"\[[^\]]*\]\s*")  # indication de jeu (Eleven v3 et v4), jamais affichée

def bounds(a):  # début et fin utiles (sans les silences)
    idx = np.where(np.abs(a) > 0.012)[0]
    return max(0, idx[0] - 300), min(len(a), idx[-1] + 900)

def curl(url, payload):
    cmd = ["curl", "-sS", "--fail-with-body", "--max-time", "420", url, "-H", "content-type: application/json", "--data-binary", "@-"]
    if os.environ.get("ELEVENLABS_API_KEY"):  # inutile si la clé est ajoutée par un secret réseau
        cmd += ["-H", "xi-api-key: " + os.environ["ELEVENLABS_API_KEY"]]
    r = subprocess.run(cmd, input=json.dumps(payload).encode(), capture_output=True)
    if r.returncode:
        raise RuntimeError(f"ElevenLabs a échoué : {r.stderr.decode().strip()} {r.stdout.decode()[:300]}")
    return json.loads(r.stdout)

def elevenlabs(spoken, cfg):
    voice = cfg["elevenlabs_voice_id"]
    if not voice:
        raise RuntimeError("config.json : elevenlabs_voice_id est vide")
    text = " ".join(spoken)
    payload = {"text": text, "model_id": cfg["elevenlabs_model"],
               **{k: v for k, v in (("previous_text", cfg.get("_prev")), ("next_text", cfg.get("_next"))) if v}}
    # réponse gardée sur disque : relancer le montage ne reconsomme pas de crédits
    cached = ROOT / "cache" / (hashlib.sha1(json.dumps([voice, payload], sort_keys=True).encode()).hexdigest() + ".json")
    if cached.exists():
        data = json.loads(cached.read_text())
    else:
        data = curl(f"{API}/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", payload)
        cached.parent.mkdir(exist_ok=True)
        cached.write_text(json.dumps(data))
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                         input=base64.b64decode(data["audio_base64"]), capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, dtype=np.float32).copy()
    al = data["alignment"]
    start, end = al["character_start_times_seconds"], al["character_end_times_seconds"]
    if len(al["characters"]) != len(text):
        raise RuntimeError("alignement ElevenLabs incohérent avec le texte")
    lo, hi = bounds(audio)
    spans, off = [], 0
    for s in spoken:
        skip = re.match(rf"(?:{TAG.pattern})*", s).end()  # le sous-titre part au premier mot, pas à l'indication
        spans.append((max(0.0, start[off + skip] - lo / SR), max(0.0, end[off + len(s) - 1] - lo / SR)))
        off += len(s) + 1
    return audio[lo:hi], spans

def kokoro(spoken, cfg):  # voix gratuite locale, pour les essais uniquement
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(str(ROOT / "models/kokoro-v1.0.onnx"), str(ROOT / "models/voices-v1.0.bin"))
    audio, _ = _kokoro.create(" ".join(spoken), voice="ff_siwis", speed=1.12, lang="fr-fr")
    lo, hi = bounds(audio); audio = audio[lo:hi]
    d = len(audio) / SR
    weights = [len(s) + (4 if s.rstrip()[-1] in ",:." else 0) for s in spoken]
    spans, u = [], 0.0
    for w in weights:
        spans.append((u, u + d * w / sum(weights))); u += d * w / sum(weights)
    return audio, spans

def essai(spoken, cfg):  # TTS=essai : bip minuté sur la longueur du texte, pour tester la chaîne sans crédits
    weights = [len(s) for s in spoken]
    t = np.arange(int(sum(weights) / 17 * SR)) / SR
    spans, u = [], 0.0
    for w in weights:
        spans.append((u, u + w / 17)); u += w / 17
    return (0.1 * np.sin(2 * np.pi * 220 * t)).astype(np.float32), spans

def synth(spoken, cfg):
    if cfg["tts"] != "elevenlabs" or cfg["elevenlabs_model"] not in ("eleven_v3", "eleven_v4"):
        spoken = [TAG.sub("", s) for s in spoken]  # les autres voix liraient les indications à haute voix
    return {"elevenlabs": elevenlabs, "kokoro": kokoro, "essai": essai}[cfg["tts"]](spoken, cfg)
