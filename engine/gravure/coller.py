"""Transforme une gravure (encre noire sur fond blanc) en autocollant : papier déchiré crème + halo rouge.
texture(...) renvoie une image RGBA prémultipliée (float32 0..1), prête à être posée par rendu.py."""
import cv2, numpy as np

CREME = np.array([244, 239, 232], np.float32) / 255
ROUGE = np.array([225, 34, 26], np.float32) / 255
MARGE = 110  # place pour le halo autour du papier

def bruit(h, w, echelle, graine):
    """bruit doux 0..1 ; echelle = taille des bosses en pixels"""
    r = np.random.default_rng(graine)
    n = r.random((int(h / echelle) + 4, int(w / echelle) + 4)).astype(np.float32)
    return cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)

def silhouette(gris, seuil=0.90):
    """tout ce qui n'est pas le blanc relié aux bords de l'image"""
    clair = (cv2.GaussianBlur(gris, (0, 0), 1.2) > seuil).astype(np.uint8)
    h, w = clair.shape
    p = np.pad(clair, 1, constant_values=1)
    cv2.floodFill(p, np.zeros((h + 4, w + 4), np.uint8), (0, 0), 2)
    m = (p[1:-1, 1:-1] != 2).astype(np.uint8)
    e = round(max(h, w) / 34) | 1  # referme les contours ouverts (poignet, bas de manche laissés en hachures)
    m = cv2.morphologyEx(np.pad(m, e), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (e, e)))[e:-e, e:-e]
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m, connectivity=4)  # bouche les petits trous
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 0.012 * h * w:
            m[lab == i] = 1
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)  # on oublie les poussières
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 0.002 * h * w:
            m[lab == i] = 0
    return m

def charger(chemin):
    im = cv2.imread(str(chemin), cv2.IMREAD_UNCHANGED)
    if im is None:
        raise SystemExit(f"image introuvable : {chemin}")
    if im.ndim == 2:
        im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    a = None
    if im.shape[2] == 4:
        a = im[..., 3:4].astype(np.float32) / 255
        im = im[..., :3] * a + 255 * (1 - a)
    return im[..., :3][..., ::-1].astype(np.float32) / 255

def texture(chemin, taille, mode="detoure", couleur=False, bord=11, dechire=7, halo=1.0, graine=1, teinte=None, miroir=False):
    """taille = plus grand côté du sujet à l'écran (px).
    mode : detoure (suit le sujet) | vignette (morceau de page déchiré) | photo (tirage à bord blanc droit)"""
    rgb = charger(chemin)
    if miroir:
        rgb = rgb[:, ::-1].copy()
    if mode == "detoure":
        m = silhouette(rgb.mean(2))
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgb, m = rgb[y0:y1, x0:x1], m[y0:y1, x0:x1]
    else:
        if mode == "vignette":  # retire les marges blanches autour de la scène
            ys, xs = np.where(silhouette(rgb.mean(2)))
            rgb = rgb[max(0, ys.min() - 14):ys.max() + 14, max(0, xs.min() - 14):xs.max() + 14]
        m = np.ones(rgb.shape[:2], np.uint8)
    k = taille / max(rgb.shape[:2])
    w, h = max(2, round(rgb.shape[1] * k)), max(2, round(rgb.shape[0] * k))
    mode_int = cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC
    rgb = np.clip(cv2.resize(rgb, (w, h), interpolation=mode_int), 0, 1)
    m = cv2.resize(m.astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR)
    if not couleur:  # encre franche, blancs crème
        g = rgb.mean(2)
        g = np.clip((g - 0.06) / 0.86, 0, 1) ** 1.12
        net = cv2.GaussianBlur(g, (0, 0), 1.3)
        g = np.clip(g + 0.55 * (g - net), 0, 1)
        encre = np.array([14, 12, 13], np.float32) / 255
        rgb = encre + (CREME - encre) * g[..., None]
    P = MARGE
    H, W = h + 2 * P, w + 2 * P
    img = np.ones((H, W, 3), np.float32) * CREME
    M = np.zeros((H, W), np.float32)
    M[P:P + h, P:P + w] = m
    dedans = img.copy(); dedans[P:P + h, P:P + w] = rgb
    if mode == "photo":
        e = round(bord * 1.7)
        papier = np.zeros((H, W), np.float32); papier[P - e:P + h + e, P - e:P + w + e] = 1
        coupe = M
    else:
        plein = M > 0.5
        dist = cv2.distanceTransform((~plein).astype(np.uint8), cv2.DIST_L2, 5) - cv2.distanceTransform(plein.astype(np.uint8), cv2.DIST_L2, 5)
        # bord de papier : grosses ondulations + petites dents, comme arraché à la main
        n = 0.62 * bruit(H, W, 26, graine) + 0.38 * bruit(H, W, 7, graine + 7)
        amp = dechire * (2.0 if mode == "vignette" else 1.0)
        rayon = bord + (n - 0.5) * 2.4 * amp
        papier = np.clip(rayon - dist + 0.5, 0, 1)
        papier = cv2.GaussianBlur(papier, (0, 0), 0.8)
        # à l'intérieur : la page est mordue par un liseré blanc, pas par un trait net
        coupe = np.clip(-dist + 1.5, 0, 1) if mode == "detoure" else np.clip(-dist - 5 + (n - 0.5) * 9, 0, 1)
    grain = (bruit(H, W, 2, graine + 3) - 0.5)[..., None] * 0.05
    surf = img * (1 - coupe[..., None]) + dedans * coupe[..., None] + grain
    if teinte:  # autocollant teinté (plans « chaud »)
        surf = surf * (1 - 0.45) + 0.45 * np.array(teinte, np.float32) * (0.35 + 0.65 * surf.mean(2, keepdims=True))
    surf = np.clip(surf, 0, 1)
    # halo : un serré très vif, un large plus doux
    h1 = cv2.GaussianBlur(cv2.dilate(papier, np.ones((7, 7))), (0, 0), 9)
    h2 = cv2.GaussianBlur(cv2.dilate(papier, np.ones((15, 15))), (0, 0), 30)
    a_halo = np.clip(halo * (0.75 * h1 + 0.5 * h2), 0, 0.96)
    r_halo = ROUGE * 1.02 + np.array([0.05, 0.0, 0.0], np.float32)
    a = papier + a_halo * (1 - papier)
    pre = surf * papier[..., None] + np.clip(r_halo, 0, 1) * (a_halo * (1 - papier))[..., None]
    return np.dstack([pre, a]).astype(np.float32)

if __name__ == "__main__":  # aperçu : coller.py image.png sortie.png [taille] [mode]
    import sys
    t = texture(sys.argv[1], int(sys.argv[3]) if len(sys.argv) > 3 else 800, sys.argv[4] if len(sys.argv) > 4 else "detoure")
    fond = np.array([14, 9, 11], np.float32) / 255
    o = t[..., :3] + fond * (1 - t[..., 3:])
    cv2.imwrite(sys.argv[2], (np.clip(o, 0, 1)[..., ::-1] * 255).astype(np.uint8))
