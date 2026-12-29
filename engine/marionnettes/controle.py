"""Contrôle final : décors neufs, format, durée, image noire ou figée, niveau sonore, planche.   python3 engine/marionnettes/controle.py <slug> [--decors]
--decors : ne vérifie que les décors (à lancer AVANT le rendu). Règle de Nicolas (24 décembre 2026) : de nouveaux décors à chaque vidéo."""
import difflib, json, pathlib, re, subprocess, sys
import cv2, numpy as np
R = pathlib.Path(__file__).resolve().parent.parent.parent; slug = sys.argv[1]
PRETS = {"salon", "chambre", "cuisine", "restaurant", "ceremonie", "salleFete", "cabinet", "eglise", "parking", "palier", "bureau", "escalier"}
def lieux_de(f):
    """{nom: suite de mots du code} : couleurs, nombres et textes retirés, pour qu'un simple changement de teinte ou de taille ne compte pas comme un décor neuf"""
    t = re.sub(r"//.*", "", f.read_text()); res = {}
    for b in re.split(r"(?=^export (?:function|const) )", t, flags=re.M):
        m = re.match(r"export (?:function|const) (\w+)", b)
        if m and re.search(r"piece\(|dehors\(|film\.lieu\(|exterieurNuit\(|pieceNoire\(", b): res[m[1]] = re.findall(r"[A-Za-zÀ-ÿ_]{2,}|[(\[{]", re.sub(r"'[^']*'|`[^`]*`|-?\d*\.?\d+", " ", b))
    return res
def decors():
    d = R / "episodes" / slug; pb = []
    for f in (d / "scenes.js", d / "decors.js"):
        for noms, src in re.findall(r"import\s+(.+?)\s+from\s+'(/engine/marionnettes/(?:lieux|decors)\.js)'", f.read_text() if f.exists() else "", re.S):
            if "*" in noms: pb.append(f"{f.name} importe tout {src} : importer seulement les pièces détachées, par leur nom")
            pris = PRETS & set(re.findall(r"\w+", noms))
            if pris: pb.append(f"{f.name} reprend un lieu tout fait : {', '.join(sorted(pris))}")
    if not (d / "decors.js").exists(): return pb + ["episodes/<slug>/decors.js manque : les lieux de la vidéo se dessinent là"]
    miens = lieux_de(d / "decors.js")
    if len(miens) < 3: pb.append(f"{len(miens)} lieu(x) dans decors.js, il en faut au moins 3")
    autres = [(x.parent.name, x) for x in sorted((R / "episodes").glob("*/decors.js")) if x.parent.name != slug] + [("lieux.js", R / "engine/marionnettes/lieux.js"), ("decors.js du moteur", R / "engine/marionnettes/decors.js")]
    vus = [(o, n, c) for o, x in autres for n, c in lieux_de(x).items()] + [("cette vidéo", n, c) for n, c in miens.items()]
    for n, c in miens.items():
        for o, n2, c2 in vus:
            if o == "cette vidéo" and n2 >= n: continue
            r = difflib.SequenceMatcher(None, c, c2, autojunk=False).ratio()
            if r > .72: pb.append(f"décor « {n} » trop proche de « {n2} » ({o}) : {r:.0%}")
    if not pb: print("décors neufs :", ", ".join(miens))
    return pb
if "--decors" in sys.argv:
    pb = decors(); print("DÉCORS À REFAIRE : " + " ; ".join(pb) if pb else "décors validés"); sys.exit(bool(pb))
O = R / "out" / slug; f = O / f"la-notif-{slug}.mp4"; ep = json.loads((R / "episodes" / slug / "episode.json").read_text()); V = json.loads((O / "mots.json").read_text()); pb = [] if slug.endswith("pilote-place-douze") else decors()
p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-of", "json", "-show_streams", "-show_format", str(f)], capture_output=True, text=True).stdout); v = next(s for s in p["streams"] if s["codec_type"] == "video"); a = [s for s in p["streams"] if s["codec_type"] == "audio"]; d = float(p["format"]["duration"])
if (v["width"], v["height"]) != (1080, 1920): pb.append(f"format {v['width']}x{v['height']}")
if not a: pb.append("pas de son")
if abs(d - V["duree"]) > .15: pb.append(f"durée {d:.2f} s au lieu de {V['duree']:.2f}")
if not 25 <= d <= 180: pb.append(f"durée {d:.0f} s")
for k in ("title", "caption", "sources", "histoire"):
    if not ep.get(k): pb.append(f"episode.json : {k} manque")
if len(ep.get("title", "")) > 90: pb.append("titre de plus de 90 caractères")
legende = slug[:10] >= "2026-12-30"  # depuis le 29 décembre 2026 : des légendes qui font peur, ambiance glaçante dans chaque vidéo
if legende and ep.get("ambiance") not in ("vent", "marais", "pluie", "foret", "maison"): pb.append('episode.json : "ambiance" manque (vent, marais, pluie, foret ou maison) : sans elle, ni nappes glacées ni bruitages d’horreur')
r = subprocess.run(["ffmpeg", "-i", str(f), "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr; lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); crete = float(re.findall(r"Peak:\s+(-?[\d.]+)", r)[-1])
if not -18 <= lufs <= -11: pb.append(f"niveau {lufs} LUFS")
c = cv2.VideoCapture(str(f)); n = int(c.get(7)); av = None; fige = 0; pire = 0; ims = []; pas = max(1, n // 40); clartes = []
for i in range(n):
    ok, im = c.read()
    if not ok: pb.append(f"image {i} illisible"); break
    p2 = cv2.resize(im, (108, 192)).astype(np.float32)
    if p2.mean() < 8: pb.append(f"image noire à {i / 30:.2f} s")
    clartes.append(float(p2.mean()))
    fige = fige + 1 if av is not None and np.abs(p2 - av).mean() < .02 else 0; pire = max(pire, fige); av = p2
    if i % pas == 0 and len(ims) < 40: t = cv2.resize(im, (216, 384)); cv2.putText(t, f"{i / 30:.1f}", (5, 20), 0, .55, (0, 255, 255), 2); ims.append(t)
if pire > 45: pb.append(f"image figée {pire / 30:.1f} s")
if legende and clartes and not 18 <= np.median(clartes) <= 105: pb.append(f"clarté médiane {np.median(clartes):.0f} : une légende se passe la nuit (au plus 105) mais doit rester lisible sur un téléphone (au moins 18)")
while len(ims) % 10: ims.append(np.zeros((384, 216, 3), np.uint8))
cv2.imwrite(str(O / "controle.jpg"), np.vstack([np.hstack(ims[k:k + 10]) for k in range(0, len(ims), 10)]), [1, 88])
print(f"clarté médiane {np.median(clartes):.0f} ; {d:.1f} s, {n} images, {lufs} LUFS, crête {crete} dB, {f.stat().st_size / 1e6:.1f} Mo"); print("PROBLÈMES : " + " ; ".join(pb[:12]) if pb else "contrôle réussi"); sys.exit(bool(pb))
