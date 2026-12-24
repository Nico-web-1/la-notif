"""Contrôle final : format, durée, image noire ou figée, niveau sonore, planche.   python3 engine/marionnettes/controle.py <slug>"""
import json, pathlib, re, subprocess, sys
import cv2, numpy as np
R = pathlib.Path(__file__).resolve().parent.parent.parent; slug = sys.argv[1]; O = R / "out" / slug; f = O / f"la-notif-{slug}.mp4"; ep = json.loads((R / "episodes" / slug / "episode.json").read_text()); V = json.loads((O / "mots.json").read_text()); pb = []
p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-of", "json", "-show_streams", "-show_format", str(f)], capture_output=True, text=True).stdout); v = next(s for s in p["streams"] if s["codec_type"] == "video"); a = [s for s in p["streams"] if s["codec_type"] == "audio"]; d = float(p["format"]["duration"])
if (v["width"], v["height"]) != (1080, 1920): pb.append(f"format {v['width']}x{v['height']}")
if not a: pb.append("pas de son")
if abs(d - V["duree"]) > .15: pb.append(f"durée {d:.2f} s au lieu de {V['duree']:.2f}")
if not 25 <= d <= 180: pb.append(f"durée {d:.0f} s")
for k in ("title", "caption", "sources", "histoire"):
    if not ep.get(k): pb.append(f"episode.json : {k} manque")
if len(ep.get("title", "")) > 90: pb.append("titre de plus de 90 caractères")
r = subprocess.run(["ffmpeg", "-i", str(f), "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr; lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); crete = float(re.findall(r"Peak:\s+(-?[\d.]+)", r)[-1])
if not -18 <= lufs <= -11: pb.append(f"niveau {lufs} LUFS")
c = cv2.VideoCapture(str(f)); n = int(c.get(7)); av = None; fige = 0; pire = 0; ims = []; pas = max(1, n // 40)
for i in range(n):
    ok, im = c.read()
    if not ok: pb.append(f"image {i} illisible"); break
    p2 = cv2.resize(im, (108, 192)).astype(np.float32)
    if p2.mean() < 8: pb.append(f"image noire à {i / 30:.2f} s")
    fige = fige + 1 if av is not None and np.abs(p2 - av).mean() < .02 else 0; pire = max(pire, fige); av = p2
    if i % pas == 0 and len(ims) < 40: t = cv2.resize(im, (216, 384)); cv2.putText(t, f"{i / 30:.1f}", (5, 20), 0, .55, (0, 255, 255), 2); ims.append(t)
if pire > 45: pb.append(f"image figée {pire / 30:.1f} s")
while len(ims) % 10: ims.append(np.zeros((384, 216, 3), np.uint8))
cv2.imwrite(str(O / "controle.jpg"), np.vstack([np.hstack(ims[k:k + 10]) for k in range(0, len(ims), 10)]), [1, 88])
print(f"{d:.1f} s, {n} images, {lufs} LUFS, crête {crete} dB, {f.stat().st_size / 1e6:.1f} Mo"); print("PROBLÈMES : " + " ; ".join(pb[:12]) if pb else "contrôle réussi"); sys.exit(bool(pb))
