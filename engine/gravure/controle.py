"""Contrôle avant publication.   python3 engine/gravure/controle.py <slug>
Sort en erreur si un critère mécanique échoue ; fabrique out/<slug>/controle.jpg (3 images par plan, zones masquées par TikTok en bleu) à REGARDER."""
import json, pathlib, re, subprocess, sys
from urllib.parse import urlparse
RACINE = pathlib.Path(__file__).resolve().parent.parent.parent
slug = sys.argv[1]; out = RACINE / "out" / slug; video = out / f"la-notif-{slug}.mp4"
ep = json.loads((RACINE / "episodes" / slug / "episode.json").read_text()); C = json.loads((out / "coupes.json").read_text()); E = []
def need(ok, m):
    if not ok: E.append(m)
def run(*c):
    r = subprocess.run(c, capture_output=True, text=True); return r.stdout + r.stderr
if not video.exists(): sys.exit("REFUSÉ : vidéo absente")
i = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)))
v = next(s for s in i["streams"] if s["codec_type"] == "video"); d = float(i["format"]["duration"])
need((v["width"], v["height"]) == (1080, 1920), "format différent de 1080x1920"); need(25 <= d <= 60, f"durée {d:.1f} s hors de 25-60 s")
need(any(s["codec_type"] == "audio" for s in i["streams"]), "pas de son")
l = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run("ffmpeg", "-hide_banner", "-i", str(video), "-af", "ebur128", "-f", "null", "-"))[-1]); need(-18.5 <= l <= -12.5, f"volume {l} LUFS anormal")
longs = [(k, round(c["fin"] - c["debut"], 1)) for k, c in enumerate(C[:-1]) if c["fin"] - c["debut"] > 2.4]; need(not longs, f"plans de plus de 2,4 s : {longs}")
moy = d / len(C); need(moy <= 1.6, f"montage trop lent : {moy:.2f} s par plan (viser 1,0 à 1,4)")
f = [p["fond"] for p in ep["plans"]]; need(not any(f[k] == f[k + 1] == f[k + 2] for k in range(len(f) - 2)), "trois fonds identiques de suite")
need(sum("flash" in p.get("fx", []) for p in ep["plans"]) <= 5, "plus de 5 flashs"); need(any("flash" in p.get("fx", []) for p in ep["plans"]), "aucun flash : il faut au moins un temps fort")
need(0 < len(ep.get("title", "")) <= 90, "titre absent ou trop long"); need(ep.get("caption", "").count("#") >= 3, "légende sans 3 mots-dièse")
need(len({urlparse(u).netloc for u in ep.get("sources", [])}) >= 2, "moins de 2 sources de sites différents")
n = [int((c["debut"] + (c["fin"] - c["debut"]) * k) * 30) for c in C for k in (.25, .6, .92)]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-vf", f"select='{'+'.join(f'eq(n,{x})'.replace(',', chr(92) + ',') for x in n)}',drawbox=x=0:y=0:w=1080:h=130:color=cyan@0.3:t=fill,drawbox=x=0:y=1500:w=1080:h=420:color=cyan@0.3:t=fill,drawbox=x=940:y=850:w=140:h=650:color=cyan@0.3:t=fill,scale=200:-2,tile=12x{-(-len(n) // 12)}:padding=4", "-frames:v", "1", "-fps_mode", "passthrough", str(out / "controle.jpg")], check=True)
if E: sys.exit("REFUSÉ :\n- " + "\n- ".join(E))
print(f"OK : {d:.1f} s, {len(C)} plans, {moy:.2f} s par plan, {l} LUFS. REGARDER {out / 'controle.jpg'}")
