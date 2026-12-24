"""Voix + minutage de chaque mot + sous-titres.   python3 engine/marionnettes/voix.py <slug> [--prise=fichier.mp3 --mots=mots.json]
episode.json : "texte" = liste de paragraphes. 12{douze} = affiché{prononcé} ; [calm] = indication de jeu, jamais affichée ; | = coupe de sous-titre imposée.
--prise / --mots : une prise faite par le connecteur ElevenLabs et sa transcription minutée (sinon appel direct avec ELEVENLABS_API_KEY ; TTS=essai pour un bip).
Les silences trop longs sont resserrés (respiration maximale : "pause" dans episode.json, 0,30 s par défaut)."""
import json, os, pathlib, re, subprocess, sys
import numpy as np, soundfile as sf
ICI = pathlib.Path(__file__).resolve().parent; RACINE = ICI.parent.parent
sys.path.insert(0, str(ICI.parent))
from tts import synth, SR
arg = lambda n: next((a.split("=", 1)[1] for a in sys.argv if a.startswith(f"--{n}=")), None)

def mots_du_texte(paras):
    res = []
    for p in paras:
        jeu, coupe = "", False
        for b in re.findall(r"\[[^\]]*\]|\||[^\s|{]+(?:\{[^}]*\}[^\s|]*)?", p):
            if b[0] == "[": jeu += b + " "; continue
            if b == "|": coupe = True; continue
            m = re.match(r"([^{]*)\{([^}]*)\}(.*)", b); aff, dit = (m[1] + m[3], m[2] + m[3]) if m else (b, b)
            if res and re.fullmatch(r"[?!:;»…]+", aff): res[-1]["aff"] += "\u00a0" + aff; res[-1]["dit"] += " " + dit; continue
            if aff == "«": jeu += "« "; ouvre = True; res.append({"aff": "«\u00a0", "dit": "« ", "jeu": jeu, "coupe": coupe, "ouvre": True}); jeu = ""; continue
            if res and res[-1].pop("ouvre", False): res[-1]["aff"] += aff; res[-1]["dit"] += dit; continue
            res.append({"aff": aff, "dit": dit, "jeu": jeu, "coupe": coupe}); jeu, coupe = "", False
    return res

def groupes(mots, maxi=19):
    """2 à 4 mots par sous-titre, coupe à la ponctuation (comme la référence)."""
    g, cur = [], []
    def clore():
        if cur: g.append({"t0": cur[0]["t0"], "t1": cur[-1]["t1"], "txt": " ".join(m["aff"] for m in cur)}); cur.clear()
    petits = set("le la les un une de du des à a au en et sa son ses ce cette se dans sur qui que ne pas est l'a plus lui".split())
    for i, m in enumerate(mots):
        if cur and (m["coupe"] or len(" ".join(x["aff"] for x in cur)) + 1 + len(m["aff"]) > maxi + (6 if len(m["aff"]) <= 5 and re.search(r"[.,?!…]$", m["aff"]) else 0)):
            reste = []
            while not m["coupe"] and len(cur) > 1 and cur[-1]["aff"].lower() in petits and len(reste) < 2: reste.insert(0, cur.pop())
            clore(); cur.extend(reste)
        cur.append(m)
        if re.search(r"[.,?!:…»]$", m["aff"]): clore()
    clore()
    for a, b in zip(g, g[1:]): a["t1"] = b["t0"] if b["t0"] - a["t1"] < .45 else a["t1"] + .25
    return g

def main():
    slug = sys.argv[1]; dossier = RACINE / "episodes" / slug; out = RACINE / "out" / slug; out.mkdir(parents=True, exist_ok=True)
    ep = json.loads((dossier / "episode.json").read_text()); cfg = json.loads((RACINE / "config.json").read_text()); cfg["tts"] = os.environ.get("TTS", cfg["tts"])
    if ep.get("voix"): cfg.update(ep["voix"])
    mots = mots_du_texte(ep["texte"])
    if arg("prise"):
        pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", arg("prise"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"], capture_output=True, check=True).stdout
        audio = np.frombuffer(pcm, dtype=np.float32).copy(); net = lambda s: re.sub(r"[^\wàâäéèêëîïôöùûüç]", "", s.lower())
        W = [w for w in json.loads(pathlib.Path(arg("mots")).read_text()) if net(w["text"]) and not w["text"].startswith("[")]; k = 0
        for m in mots:
            cible = net(m["dit"]); a = W[k]["start"]; s = ""
            while len(s) < len(cible): s += net(W[k]["text"]); b = W[k]["end"]; k += 1
            assert s == cible, f"mot attendu {cible}, entendu {s}"
            m["t0"], m["t1"] = a, b
    else:
        audio, spans = synth([m["jeu"] + m["dit"] for m in mots], cfg)
        for m, (a, b) in zip(mots, spans): m["t0"], m["t1"] = a, b
    # recale chaque mot sur l'énergie réelle, puis resserre les silences
    h = int(.01 * SR); n = len(audio) // h; e = np.sqrt((audio[:n * h].reshape(n, h) ** 2).mean(1)); seuil = max(.006, np.percentile(e, 60) * .12); parle = e > seuil
    pmax = ep.get("pause", .30); garde = np.ones(n, bool); i = 0
    while i < n:
        if parle[i]: i += 1; continue
        j = i
        while j < n and not parle[j]: j += 1
        d = (j - i) * .01; fin = next((m for m in mots if abs(m["t1"] - i * .01) < .35 and re.search(r"[.?!…]", m["aff"])), None)
        lim = pmax if fin else pmax * .6
        if i == 0: garde[:max(0, j - 6)] = False
        elif d > lim: a = i + int(lim * 60); garde[a:j - int(lim * 40)] = False
        i = j
    carte = np.concatenate([[0], np.cumsum(garde)]) * .01; tete = .12
    conv = lambda t: float(np.interp(t, np.arange(n + 1) * .01, carte)) + tete
    morceaux = []; i = 0
    while i < n:
        j = i
        while j < n and garde[j] == garde[i]: j += 1
        if garde[i]:
            s = audio[i * h:j * h].copy(); f = min(len(s) // 2, 96); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); morceaux.append(s)
        i = j
    for m in mots:
        t = m["t0"]; k0 = int(t * 100)
        i = mots.index(m); prec = mots[i - 1] if i else None
        if prec is None or re.search(r"[.?!…:]$", prec["aff"]) or m["jeu"]:  # après une ponctuation : départ réel = fin du plus long silence (les indications de jeu faussent le minutage)
            deb = int((prec["fin"] - .06) * 100) if prec else 0; z = [(k, next((q for q in range(k, -1, -1) if q == 0 or parle[q - 1]), 0)) for k in range(max(1, deb), min(n, k0 + 20)) if parle[k] and not parle[k - 1]]
            k = max(z, key=lambda x: x[0] - x[1])[0] if z else k0
        else:
            z = [k for k in range(max(0, k0 - 12), min(n, k0 + 14)) if parle[k] and not parle[max(0, k - 1)]]; k = min(z, key=lambda k: abs(k - k0)) if z else t * 100
        m["fin"] = m["t1"]; m["t0"], m["t1"] = round(conv(k * .01), 3), round(conv(m["t1"]), 3)
    for a, b in zip(mots, mots[1:]): b["t0"] = max(b["t0"], a["t0"] + .04); a["t1"] = min(max(a["t1"], a["t0"] + .04), b["t0"])
    voix = np.concatenate([np.zeros(int(tete * SR)), *morceaux, np.zeros(int(ep.get("queue", .9) * SR))]); duree = np.floor(len(voix) / SR * 30) / 30; voix = voix[:int(duree * SR)]
    sf.write(out / "voix.wav", voix, SR); n2 = int(duree * 30); f = SR // 30
    env = np.array([np.sqrt((voix[k * f:(k + 1) * f] ** 2).mean() + 1e-12) for k in range(n2)]); env = (env / np.percentile(env, 95)).clip(0, 1)
    (out / "mots.json").write_text(json.dumps({"duree": round(duree, 4), "mots": [{k: m[k] for k in ("aff", "t0", "t1")} for m in mots], "groupes": groupes(mots, ep.get("soustitre_max", 19)), "energie": [round(float(x), 3) for x in env]}, ensure_ascii=False))
    car = sum(len(m["dit"]) + 1 for m in mots); print(f"durée {duree:.1f} s, {len(mots)} mots, {car} caractères, {car / duree:.1f} car/s")

if __name__ == "__main__": main()
