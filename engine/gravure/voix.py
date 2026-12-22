"""Voix ElevenLabs + minutage de chaque mot.   python3 engine/gravure/voix.py <slug>
Un seul appel pour tout le texte (l'intonation s'enchaîne), réponse gardée dans cache/ : relancer ne consomme pas de crédits.
Dans "dit" : *mot* = mot rouge ; 36{trente-six} = affiché{prononcé} ; [tense] = indication de jeu, jamais affichée ; | = nouvelle ligne de sous-titre ; ~ = espace qui garde deux mots ensemble."""
import json, os, pathlib, re, sys
import numpy as np, soundfile as sf
ICI = pathlib.Path(__file__).resolve().parent; RACINE = ICI.parent.parent
sys.path.insert(0, str(ICI.parent))

def decouper(plans):
    """-> liste de mots {mot, aff, dit, plan, accent, saut}"""
    res = []
    for i, p in enumerate(plans):
        jeu, saut = "", False
        for b in re.findall(r"\[[^\]]*\]|\||[^\s|{]+(?:\{[^}]*\}[^\s|]*)?", p["dit"]):
            if b[0] == "[": jeu = b + " "; continue
            if b == "|": saut = True; continue
            m = re.match(r"([^{]*)\{([^}]*)\}(.*)", b)
            aff, dit = (m[1] + m[3], m[2] + m[3]) if m else (b, b)
            net = lambda x: x.replace("*", "").replace("~", " ")
            if res and re.fullmatch(r"[?!:;»…]+", net(aff)):  # ponctuation seule : collée au mot d'avant
                res[-1]["aff"] += " " + net(aff); res[-1]["dit"] += " " + net(dit) if net(dit) != "»" else ""; res[-1]["mot"] += net(aff); continue
            if net(aff) == "«": p["_g"] = True; continue
            a = net(aff).upper()
            if p.pop("_g", False): a = "« " + a
            res.append({"mot": net(aff), "aff": a, "dit": jeu + net(dit), "plan": i, "accent": "*" in aff, "saut": saut}); jeu, saut = "", False
    for m in res: m["aff"] = m["aff"].upper()
    return res

def main():
    from tts import synth, SR
    slug = sys.argv[1]; dossier = RACINE / "episodes" / slug; out = RACINE / "out" / slug; out.mkdir(parents=True, exist_ok=True)
    ep = json.loads((dossier / "episode.json").read_text()); cfg = json.loads((RACINE / "config.json").read_text()); cfg["tts"] = os.environ.get("TTS", cfg["tts"])  # TTS=essai : bip, sans crédits
    mots = decouper(ep["plans"])
    audio, spans = synth([m["dit"] for m in mots], cfg)
    tete, queue = .1, 1.0
    for m, (a, b) in zip(mots, spans): m["t0"], m["t1"] = round(a + tete, 3), round(b + tete, 3)
    voix = np.concatenate([np.zeros(int(tete * SR)), audio, np.zeros(int(queue * SR))])
    duree = round(np.floor(len(voix) / SR * 30) / 30, 4)
    sf.write(out / "voix.wav", voix[:int(duree * SR)], SR)
    (out / "mots.json").write_text(json.dumps({"duree": duree, "mots": mots}, ensure_ascii=False, indent=0))
    print(f"durée {duree:.1f} s, {len(mots)} mots, {len(ep['plans'])} plans, {duree / len(ep['plans']):.2f} s par plan")

if __name__ == "__main__":
    main()
