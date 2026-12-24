"""Effet « peint » : filtre de Kuwahara (touches de pinceau) sur les matières et les ciels.   python3 -I engine/marionnettes/matieres.py"""
import json, os
os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
import cv2, numpy as np
D = "engine/marionnettes/matieres/"
def kuwahara(im, r):
    f = im.astype(np.float32) / 255; g = f.mean(2); n = r + 1; best = None
    k = np.ones((n, n), np.float32) / n ** 2
    for ax in (0, r):
        for ay in (0, r):
            a = (r - ax if ax else 0, r - ay if ay else 0); anc = (0 if ax == 0 else r, 0 if ay == 0 else r)
            m = cv2.filter2D(f, -1, k, anchor=anc, borderType=cv2.BORDER_REFLECT); mg = cv2.filter2D(g, -1, k, anchor=anc, borderType=cv2.BORDER_REFLECT); v = cv2.filter2D(g * g, -1, k, anchor=anc, borderType=cv2.BORDER_REFLECT) - mg ** 2
            if best is None: best, bv = m, v
            else: c = v < bv; best = np.where(c[..., None], m, best); bv = np.where(c, v, bv)
    return (best * 255).clip(0, 255).astype(np.uint8)
def couleur(im, sat, gain):
    h = im.astype(np.float32); l = h.mean(2, keepdims=True); return ((l + (h - l) * sat) * gain).clip(0, 255).astype(np.uint8)
if __name__ == "__main__":
    S = json.load(open("cache/matieres-sources.json"))
    for n, d in S["tex"].items():
        im = cv2.resize(cv2.imread(d["fichier"]), (d["px"],) * 2, interpolation=cv2.INTER_AREA)
        cv2.imwrite(D + n + ".jpg", couleur(kuwahara(kuwahara(im, d["r"]), max(2, d["r"] - 1)), d["sat"], d["gain"]), [1, 84])
    for n, d in S["ciel"].items():
        h = cv2.imread(d["fichier"], cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR); H, W = h.shape[:2]
        lum = h[: H // 2].sum(2); az0 = np.unravel_index(cv2.GaussianBlur(lum, (0, 0), 9).argmax(), lum.shape)[1] / W * 360  # azimut du soleil
        X, Y = np.meshgrid(np.linspace(-55, 55, 1100), np.linspace(62, d["bas"], 1024)); az = (az0 + d["az"] + X) % 360
        c = cv2.remap(h, (az / 360 * W).astype(np.float32), ((90 - Y) / 180 * H).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP).clip(0)
        c = c * d["expo"] * .42 / np.median(c.mean(2)); c = c / (1 + c * .55); im = ((c ** (1 / 2.2)) * 255).clip(0, 255).astype(np.uint8)
        cv2.imwrite(D + "ciel-" + n + ".jpg", couleur(kuwahara(kuwahara(im, 6), 5), 1.25, 1.0), [1, 88])
    ims = [cv2.resize(cv2.imread(D + f), (256, 256)) for f in sorted(os.listdir(D)) if f.endswith(".jpg")]
    while len(ims) % 6: ims.append(np.zeros((256, 256, 3), np.uint8))
    cv2.imwrite("out/essais/matieres.jpg", np.vstack([np.hstack(ims[i:i + 6]) for i in range(0, len(ims), 6)]))
