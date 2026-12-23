"""Fabrique les gravures d'un épisode, sur la machine, sans quota ni frais (FLUX.2 klein 4B, licence Apache 2.0).
  sh engine/gravure/installer.sh                      une fois par machine (télécharge 4,2 Go)
  python3 engine/gravure/graver.py <slug> [--refaire=nom1,nom2]
Lit "gravures" dans episode.json : { "nom": "description en anglais du sujet" } ou { "nom": {"sujet": "...", "format": "carre|large|haut", "photo": true} }.
Une gravure déjà dans l'épisode ou dans la banque n'est pas refaite. Regarder ensuite out/<slug>/gravures.jpg."""
import hashlib, json, math, os, pathlib, subprocess, sys, tempfile, time
import cv2, numpy as np

ICI = pathlib.Path(__file__).resolve().parent; RACINE = ICI.parent.parent
MODELE = pathlib.Path(os.environ.get("GRAVURE_MODELE", pathlib.Path.home() / "modele-gravure"))
STYLE = ("Antique 19th-century wood engraving, steel-engraved encyclopedia illustration. {}. "
         "Dense black ink crosshatching and fine parallel hatch lines, stippled shading, very high contrast, pure black ink only, no grey wash, no color. "
         "One single isolated subject, whole subject visible and centered with margins, on a plain pure white empty background. No text, no letters, no frame, no border, no ground shadow.")
PHOTO = "Studio photograph of {}, centered, whole subject visible, on a plain pure white background, crisp detail, strong contrast, no text."
FORMATS = {"carre": (768, 768), "large": (896, 640), "haut": (640, 896)}

def lire_textes(fichier):
    """étape 1, dans un processus à part pour rendre la mémoire avant l'étape 2 : descriptions -> vecteurs"""
    import openvino as ov
    from tokenizers import Tokenizer
    textes = json.loads(pathlib.Path(fichier).read_text()); core = ov.Core()
    tok = Tokenizer.from_file(str(MODELE / "tokenizer/tokenizer.json")); vide = tok.token_to_id("<|endoftext|>")
    m = core.read_model(MODELE / "text_encoder/openvino_model.xml")
    enc = core.compile_model(ov.Model([m.output(f"hidden_states.{k}") for k in (9, 18, 27)], m.get_parameters()), "CPU"); res = []
    for t in textes:
        ids = tok.encode(f"<|im_start|>user\n{t}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n", add_special_tokens=False).ids[:512]
        n = len(ids); r = enc([np.array([ids + [vide] * (512 - n)], np.int64), (np.arange(512) < n).astype(np.int64)[None]])
        res.append(np.concatenate([np.array(r[k], np.float32) for k in range(3)], -1).astype(np.float16))
    np.save(fichier + ".npy", np.stack(res))

def fabriquer(demandes):
    """demandes : [(fichier, texte, largeur, hauteur, graine, gris)]. Pic mesuré : 6 Go de mémoire, environ 2 min par image sur 2 cœurs récents."""
    import openvino as ov
    # transformeur et décodeur ne sont jamais en mémoire ensemble (8 Go débordaient sur un processeur sans AMX) ; vecteurs et latents gardés sur disque pour la reprise
    cle = lambda *a: str(pathlib.Path(tempfile.gettempdir()) / ("gravure-" + hashlib.md5(repr(a).encode()).hexdigest()))
    vecteur = lambda d: cle(d[1]) + ".npy"; latent = lambda d: cle(d[1:5]) + ".lat.npy"
    core = ov.Core(); perf = {"PERFORMANCE_HINT": "LATENCY"}; manque = [d for d in demandes if not os.path.exists(vecteur(d))]
    if manque:
        tmp = tempfile.mktemp(suffix=".json"); pathlib.Path(tmp).write_text(json.dumps([d[1] for d in manque]))
        subprocess.run([sys.executable, __file__, "--textes", tmp], check=True)
        for d, v in zip(manque, np.load(tmp + ".npy", mmap_mode="r")): np.save(vecteur(d), v)
    if "--decoder" not in sys.argv and not all(os.path.exists(latent(d)) for d in demandes):
        tr = core.compile_model(core.read_model(MODELE / "transformer/openvino_model.xml"), "CPU", perf)
    c = json.loads((MODELE / "vae_decoder/config.json").read_text())
    moy, ect = np.array(c["bn_running_mean_data"], np.float32), np.sqrt(np.array(c["bn_running_var_data"], np.float32) + 1e-4)
    ids_txt = np.zeros((1, 512, 4), np.float32); ids_txt[0, :, 3] = np.arange(512)
    for d in demandes:
        f, _, w, h, graine, gris = d
        if "--decoder" in sys.argv or os.path.exists(latent(d)): continue
        txt = np.load(vecteur(d)); t0 = time.time(); H, W = h // 16, w // 16; L = H * W
        ids_img = np.zeros((1, L, 4), np.float32); ids_img[0, :, 1] = np.repeat(np.arange(H), W); ids_img[0, :, 2] = np.tile(np.arange(W), H)
        # calendrier de débruitage officiel (4 étapes, décalage selon la taille)
        m10, m200 = 8.73809524e-05 * L + 1.89833333, .00016927 * L + .45666666; p = (m200 - m10) / 190; mu = p * 4 + m200 - 200 * p
        s = np.linspace(1, .25, 4); s = np.r_[math.exp(mu) / (math.exp(mu) + 1 / s - 1), 0]
        x = np.random.default_rng(graine).standard_normal((1, L, 128)).astype(np.float32)
        for a, b in zip(s[:-1], s[1:]):
            v = tr({"hidden_states": x, "encoder_hidden_states": np.array(txt, np.float32), "timestep": np.array([a], np.float32), "img_ids": ids_img, "txt_ids": ids_txt})[0]
            x = x + (b - a) * np.array(v, np.float32)
        np.save(latent(d), x); print(f"{f.stem} : dessin {time.time() - t0:.0f} s", flush=True)
    if "--decoder" not in sys.argv:  # processus neuf : la mémoire du transformeur est rendue
        os.execv(sys.executable, [sys.executable, __file__, sys.argv[1], "--serie", "--decoder"])
    vae = core.compile_model(core.read_model(MODELE / "vae_decoder/openvino_model.xml"), "CPU", perf)
    for d in demandes:
        f, _, w, h, graine, gris = d
        t0 = time.time(); H, W = h // 16, w // 16; x = np.load(latent(d))
        z = (x[0] * ect + moy).T.reshape(32, 2, 2, H, W).transpose(0, 3, 1, 4, 2).reshape(1, 32, 2 * H, 2 * W).astype(np.float32)
        im = np.clip((np.array(vae([z])[0])[0].transpose(1, 2, 0) + 1) * 127.5, 0, 255).astype(np.uint8)[..., ::-1]
        cv2.imwrite(str(f), cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) if gris else im, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        print(f"{f.stem} : {time.time() - t0:.0f} s", flush=True)

def main():
    slug = sys.argv[1]; dossier = RACINE / "episodes" / slug / "gravures"; dossier.mkdir(parents=True, exist_ok=True)
    ep = json.loads((dossier.parent / "episode.json").read_text())
    refaire = next((a.split("=")[1].split(",") for a in sys.argv if a.startswith("--refaire=")), [])
    faits, demandes = [], []
    for i, (nom, g) in enumerate(ep["gravures"].items()):
        g = {"sujet": g} if isinstance(g, str) else g
        f = dossier / f"{nom}.png"
        if nom not in refaire and (f.exists() or (ICI / "banque" / f"{nom}.png").exists()):
            faits.append(f if f.exists() else ICI / "banque" / f"{nom}.png"); continue
        w, h = FORMATS[g.get("format", "carre")]
        # graine d'une image refaite : gardée dans .nom.refaite, sinon chaque processus (dessin, décodage) en tirait une autre et la reprise bouclait
        marque = dossier / f".{nom}.refaite"
        if nom in refaire: marque.write_text(str(int(time.time()) % 9999))
        graine = g.get("graine", 100 + i) + (int(marque.read_text() or 0) if marque.exists() else 0)
        demandes.append((f, (PHOTO if g.get("photo") else STYLE).format(g["sujet"]), w, h, graine, not g.get("photo"))); faits.append(f)
    if demandes and "--serie" in sys.argv:
        return fabriquer(demandes)
    if demandes:  # chaque série tourne à part : si la mémoire manque (code 137), on reprend à la première image manquante
        for nom in refaire: (dossier / f"{nom}.png").unlink(missing_ok=True)
        for _ in range(12):
            if all(d[0].exists() for d in demandes): break
            subprocess.run([sys.executable, __file__, slug, "--serie"])
        else:
            sys.exit("gravures incomplètes : relancer la commande")
    vig = []
    for f in faits:
        im = cv2.imread(str(f)); k = 300 / max(im.shape[:2]); im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        c = np.full((330, 300, 3), 255, np.uint8); c[(300 - im.shape[0]) // 2:(300 - im.shape[0]) // 2 + im.shape[0], (300 - im.shape[1]) // 2:(300 - im.shape[1]) // 2 + im.shape[1]] = im
        cv2.putText(c, f.stem, (6, 322), 0, .6, (0, 0, 220), 2); vig.append(c)
    while len(vig) % 7: vig.append(np.full((330, 300, 3), 255, np.uint8))
    out = RACINE / "out" / slug; out.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(out / "gravures.jpg"), np.vstack([np.hstack(vig[k:k + 7]) for k in range(0, len(vig), 7)])); print("à regarder :", out / "gravures.jpg")

if __name__ == "__main__":
    lire_textes(sys.argv[2]) if sys.argv[1] == "--textes" else main()
