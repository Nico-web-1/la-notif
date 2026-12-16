"""Contrôle avant publication (personne ne relit).  usage : python3 engine/check.py <ep>
Sort en erreur si un critère mécanique échoue, et fabrique out/<ep>/check.jpg (3 images par plan) à REGARDER."""
import json, pathlib, re, subprocess, sys
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1]
out = ROOT / "out" / ep
video = out / f"la-notif-{ep}.mp4"
meta = json.loads((ROOT / "episodes" / ep / "episode.json").read_text())
tl = json.loads((out / "timeline.json").read_text())
errors = []

def need(ok, message):
    if not ok:
        errors.append(message)

def run(*cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.stdout + r.stderr

# zones masquées par l'interface TikTok (voir SAFE dans engine/kit.js) : teintées en rouge sur la planche à regarder
UNSAFE = ",".join(f"drawbox=x={x}:y={y}:w={w}:h={h}:color=red@0.2:t=fill" for x, y, w, h in
                  [(0, 0, 1080, 250), (0, 1260, 1080, 660), (0, 250, 120, 1010), (900, 250, 180, 1010)])

need(video.exists(), "vidéo absente")
if video.exists():
    info = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)))
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    dur = float(info["format"]["duration"])
    need((v["width"], v["height"]) == (1080, 1920), "format différent de 1080x1920")
    need(25 <= dur <= 50, f"durée {dur:.1f} s hors de 25-50 s")
    need(any(s["codec_type"] == "audio" for s in info["streams"]), "pas de son")
    loud = run("ffmpeg", "-hide_banner", "-i", str(video), "-af", "ebur128", "-f", "null", "-")
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", loud)[-1])
    need(-18.5 <= lufs <= -12.5, f"volume {lufs} LUFS anormal")
    black = run("ffmpeg", "-hide_banner", "-i", str(video), "-vf", "blackdetect=d=0.6:pix_th=0.03", "-an", "-f", "null", "-")
    need("black_start" not in black, "écran noir détecté")

    picks, clock = [], 0
    for s in tl["scenes"]:
        picks += [clock + int(s["frames"] * k) for k in (0.15, 0.55, 0.92)]
        clock += s["frames"]
    expr = "+".join(f"eq(n\\,{n})" for n in picks)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-vf",
                    f"select='{expr}',{UNSAFE},scale=270:480,tile=6x{-(-len(picks) // 6)}:padding=6:color=white",
                    "-frames:v", "1", "-q:v", "3", str(out / "check.jpg")], check=True)

if not meta.get("fiction"):  # règle du propriétaire : seuls les sous-titres et les inscriptions des objets
    code = "".join(p.read_text() for p in (ROOT / "episodes" / ep).glob("*.js"))
    need(not re.search(r"\boverlay\b|\.ui\(", code), "texte incrusté interdit : retirer overlay / ui de la scène")

for s in tl["scenes"]:
    for sub in s["subs"]:
        need(len(sub["text"].replace("*", "")) <= 44, f"sous-titre trop long : {sub['text']}")
        need(sub["t1"] - sub["t0"] >= 0.2, f"sous-titre trop bref : {sub['text']}")
need(0 < len(meta.get("title", "")) <= 90, "titre absent ou de plus de 90 caractères")
need(meta.get("caption", "").count("#") >= 3, "légende sans au moins 3 mots-dièse")
if not meta.get("fiction"):  # histoire inventée (Les Épaves) : pas de sources à recouper
    domains = {urlparse(u).netloc for u in meta.get("sources", [])}
    need(len(domains) >= 2, "moins de 2 sources de sites différents")

nb_impacts = sum(len(m.get("impacts", [])) for m in meta.get("scenes", []))
if nb_impacts < 2 or nb_impacts > 6:
    print(f"ATTENTION : {nb_impacts} impact(s) sonore(s) déclaré(s) dans episode.json (3 à 5 voulus, seulement sur les temps forts : voir ROUTINE.md, « Bruitages »)")
if "plan-choc" not in (ROOT / "episodes" / ep / "storyboard.md").read_text().lower() if (ROOT / "episodes" / ep / "storyboard.md").exists() else True:
    print("ATTENTION : le storyboard ne nomme pas de « plan-choc » (voir ROUTINE.md, « LE PIMENT »)")

if errors:
    print("REFUSÉ :\n- " + "\n- ".join(errors))
    sys.exit(1)
print(f"OK mécanique. Regarder maintenant {out / 'check.jpg'}")
