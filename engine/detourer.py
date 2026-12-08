"""Ajoute une photo à la banque : détourage + contour blanc.
usage : python3 engine/detourer.py photo.jpg nom   (puis compléter engine/banque/banque.json : crédit, licence, visage)
Dépendance à la demande : pip install --break-system-packages rembg onnxruntime"""
import sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from rembg import remove, new_session

src = Image.open(sys.argv[1]).convert('RGB')
cut = remove(src, session=new_session('isnet-general-use')).convert('RGBA')
a = np.array(cut)[:, :, 3]
_, lab, stats, _ = cv2.connectedComponentsWithStats((a > 127).astype(np.uint8))
keep = cv2.dilate((lab == 1 + stats[1:, 4].argmax()).astype(np.uint8), np.ones((7, 7), np.uint8))
cut.putalpha(Image.fromarray((a * keep).astype(np.uint8)))
P, R = 60, 18
W, H = src.size
pad = np.zeros((H + P, W + 2 * P), np.uint8); pad[P:, P:P + W] = np.array(cut)[:, :, 3]
ext = np.vstack([pad, np.repeat(pad[-1:], P, 0)])
d = cv2.distanceTransform((ext < 128).astype(np.uint8), cv2.DIST_L2, 5)
out = Image.new('RGBA', (W + 2 * P, H + P), (255, 255, 255, 255))
out.putalpha(Image.fromarray((np.clip(R - d + 0.5, 0, 1) * 255).astype(np.uint8)[:H + P]))
fg = Image.new('RGBA', out.size, (0, 0, 0, 0)); fg.paste(cut, (P, P))
out.alpha_composite(fg)
dest = Path(__file__).parent / 'banque' / f'{sys.argv[2]}.png'
out.save(dest); print(dest)
