// Studio La Notif : de vraies scènes 3D (éclairage HDR, matières, ombres, profondeur de champ, caméra animée) + habillage 2D.
// Unités : mètres (les modèles Poly Haven et les appareils de devices.js sont à l'échelle réelle).
// Une scène : const s = await shot({...}); s.scene.add(...); s.cam([...]); s.on((t,p,dur)=>{}); return s;
// Aucun texte incrusté : à l'écran il n'y a que les sous-titres (posés par le moteur) et ce qui est inscrit sur les objets.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { W, H, SAFE, rng, clamp, easeOut, back, glow } from '/engine/kit.js';
export { THREE, W, H, SAFE, rng, clamp, easeOut, back, glow };

export const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lerp = (a, b, k) => a + (b - a) * k;
/** progression 0..1 qui démarre à l'instant `t0` et dure `d` secondes */
export const ramp = (t, t0, d = 0.5, ease = easeOut) => ease(clamp((t - t0) / d));

// ---------- chargement ----------
const once = (map, key, make) => map.get(key) ?? map.set(key, make()).get(key);
const hdrs = new Map(), models = new Map(), texs = new Map();
export const hdri = (id) => once(hdrs, id, async () => { const t = await new HDRLoader().loadAsync(`/lib/hdri/${id}.hdr`); t.mapping = THREE.EquirectangularReflectionMapping; return t; });
const texture = (url, srgb) => once(texs, url, async () => { const t = await new THREE.TextureLoader().loadAsync(url); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });

/** Matière photo Poly Haven (diffuse, relief, rugosité). ex. await surface('wood_table_001', { repeat: 2 }) */
export async function surface(id, { repeat = 1, color = '#ffffff', roughness = 1, metalness = 0 } = {}) {
  const [map, normalMap, roughnessMap] = await Promise.all(['diff', 'nor', 'rough'].map(async (k) => {
    const t = (await texture(`/lib/tex/${id}/${k}.jpg`, k === 'diff')).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.needsUpdate = true; return t;
  }));
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, color, roughness, metalness });
}

/** Modèle réaliste Poly Haven, posé sur y=0 et centré en x/z. `height` (m) force la hauteur. */
export async function model(id, { at = [0, 0, 0], ry = 0, height, scale } = {}) {
  const gltf = await once(models, id, () => new GLTFLoader().loadAsync(`/lib/model/${id}/model.gltf`));
  const obj = gltf.scene.clone(true), g = new THREE.Group();
  const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  obj.position.set(-c.x, -box.min.y, -c.z);
  obj.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.add(obj); g.scale.setScalar(scale ?? (height ? height / size.y : 1)); g.position.set(...at); g.rotation.y = ry;
  g.userData.size = size.multiplyScalar(g.scale.x);
  return g;
}

// ---------- matières toutes prêtes ----------
export const mat = {
  metal: (color = '#c9ccd4', roughness = 0.28) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness }),
  plastic: (color, roughness = 0.45) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  matte: (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness }),
  glass: (color = '#ffffff', opacity = 0.25) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.03, metalness: 0, transparent: true, opacity, clearcoat: 1, depthWrite: false }),
  light: (color, intensity = 3) => new THREE.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: intensity }),
};
export const mesh = (geo, material, at = [0, 0, 0], shadows = true) => { const m = new THREE.Mesh(geo, material); m.position.set(...at); m.castShadow = m.receiveShadow = shadows; return m; };

/** Boîte aux coins arrondis en façade (w×h), épaisseur d, avec chanfrein. Centrée. */
export function slab(w, h, d, r = Math.min(w, h) * 0.12, bevel = Math.min(d * 0.25, r * 0.5)) {
  const x = w / 2 - bevel, y = h / 2 - bevel, q = Math.max(r - bevel, 1e-4), s = new THREE.Shape();
  s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y);
  s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(d - 2 * bevel) / 2); return g;
}

/** Texture dessinée en 2D (écran, étiquette, affiche). redraw(...) la met à jour. */
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.redraw = (...a) => { g.clearRect(0, 0, w, h); g.save(); draw(g, ...a); g.restore(); t.needsUpdate = true; };
  t.redraw(0); return t;
}

// ---------- inscriptions sur les objets ----------
/** Objet plat qui PORTE une inscription (étiquette, plaque, panneau fixé). `draw(g, t, w, h)` dessine la face ; userData.tick(t) la redessine.
 *  L'objet doit être posé, suspendu ou fixé dans la scène : jamais un panneau flottant qui ferait office de titre. */
export function sign(w, h, draw, { depth = Math.min(w, h) * 0.08, color = '#1a1d26', lit = 0, roughness = 0.5, wires = 0 } = {}) {
  const px = 640, py = Math.round(px * h / w), tex = canvasTexture(px, py, (g, t = 0) => draw(g, t, px, py));
  const face = new THREE.MeshStandardMaterial(lit ? { color: '#000000', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: lit, roughness } : { map: tex, roughness });
  const g = new THREE.Group();
  g.add(mesh(slab(w, h, depth, Math.min(w, h) * 0.08), mat.plastic(color, 0.45)), mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.9), face, [0, 0, depth / 2 + depth * 0.03], false));
  // wires : longueur des deux câbles de suspension (panneau accroché au plafond)
  if (wires) for (const x of [-w * 0.36, w * 0.36]) g.add(mesh(new THREE.CylinderGeometry(w * 0.004, w * 0.004, wires, 8), mat.metal('#aab0c0', 0.35), [x, h / 2 + wires / 2, 0], false));
  g.userData.tick = (t) => tex.redraw(t);
  return g;
}

// ---------- décors ----------
function gradient(top, bottom, spot) {
  return canvasTexture(270, 480, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 480); l.addColorStop(0, top); l.addColorStop(1, bottom); g.fillStyle = l; g.fillRect(0, 0, 270, 480);
    if (spot) { const r = g.createRadialGradient(135, 190, 0, 135, 190, 230); r.addColorStop(0, spot); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 270, 480); }
  });
}
/** Sol brillant avec reflets (studio produit). */
export function mirrorFloor({ size = 4, tint = '#05070d', reflect = 0.3, y = 0, res = 540 } = {}) {
  const g = new THREE.Group();
  const mirror = new Reflector(new THREE.PlaneGeometry(size, size), { textureWidth: res, textureHeight: Math.round(res * 16 / 9), color: 0x9a9a9a }); mirror.rotation.x = -Math.PI / 2; mirror.position.y = y - 0.0002;
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: tint, roughness: 0.6, transparent: true, opacity: 1 - reflect, envMapIntensity: 0.2 }));
  veil.rotation.x = -Math.PI / 2; veil.position.y = y; veil.receiveShadow = true; g.add(mirror, veil);
  // le rendu poussé incline le miroir d'un angle infime à chaque sous-image (reflets diffus)
  const tilt = g.userData.tilt = new THREE.Matrix4(), flat = new THREE.Matrix4(), back_ = new THREE.Matrix4(), reflect_ = mirror.onBeforeRender;
  mirror.onBeforeRender = function (...a) {
    flat.copy(this.matrixWorld); this.matrixWorld.multiply(tilt); reflect_.apply(this, a);
    this.material.uniforms.textureMatrix.value.multiply(back_.copy(tilt).invert()); this.matrixWorld.copy(flat);
  };
  return g;
}
export function floor(material, { size = 4, y = 0 } = {}) { const m = mesh(new THREE.PlaneGeometry(size, size), material, [0, y, 0]); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; }
/** Poussières en suspension : donnent de la profondeur à l'image. */
export function dust({ n = 140, box = [1.5, 1.2, 1.5], at = [0, 0.4, 0], size = 0.006, color = '#bcd2ff', seed = 9 } = {}) {
  const R = rng(seed), g = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) { const s = glow(color, size * (0.4 + R()), 0.15 + R() * 0.4); const p = [at[0] + (R() - 0.5) * box[0], at[1] + (R() - 0.5) * box[1], at[2] + (R() - 0.5) * box[2]]; s.position.set(...p); g.add(s); list.push({ s, p, f: R() * 6.28 }); }
  g.userData.update = (t) => list.forEach(({ s, p, f }) => s.position.set(p[0] + Math.sin(t * 0.3 + f) * 0.02, p[1] + ((t * 0.012 + f) % 0.1), p[2] + Math.cos(t * 0.25 + f) * 0.02));
  return g;
}

// ---------- le plan ----------
/**
 * @param hdri       éclairage photo (id Poly Haven)        @param env intensité de cet éclairage
 * @param bg         [haut, bas, halo?] dégradé, ou 'hdri' (le lieu photo lui-même, flouté avec bgBlur)
 * @param size       rayon utile de la scène en mètres (cadre les ombres)
 * @param bloom      [force, rayon, seuil]                   @param dof force du flou d'arrière-plan (0 = net)
 * @param lift       décale le sujet visé vers le haut de l'image (pixels) pour laisser la place aux sous-titres
 * @param transition 'whip' | 'zoom' | 'flash' | 'fondu' | 'cut' (entrée du plan)
 */
export async function shot({ hdri: h = 'studio_small_08', env = 0.5, envRotation = 0, bg = ['#0b1020', '#04060c'], bgBlur = 0.35, bgIntensity = 0.6, exposure = 1,
  size = 0.6, fov = 32, lift = 220, sun = { pos: [1, 1.8, 1], color: '#fff1de', intensity: 2.2 }, rim = { pos: [-1.2, 0.8, -1], color: '#5f8dff', intensity: 2 },
  bloom = [0.28, 0.45, 0.88], dof = 1, vignette = 0.35, grain = 0.025, saturation = 1.06, transition = 'fondu', fog, accent,
  light, blur = 1, streak = 0, aberration = 0, sharpen = 0, beauty, sky } = {}) {
  const scene = new THREE.Scene();
  const map = light ?? await hdri(h); // light : environnement fabriqué (voir softbox() de fx.js)
  scene.environment = map; scene.environmentIntensity = env; scene.environmentRotation.y = envRotation;
  if (bg === 'hdri') { scene.background = map; scene.backgroundBlurriness = bgBlur; scene.backgroundIntensity = bgIntensity; scene.backgroundRotation.y = envRotation; }
  else scene.background = gradient(...bg);
  if (fog) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.01, 200);
  camera.setViewOffset(W, H, 0, lift, W, H);
  let key, fill;
  if (sun) {
    const l = new THREE.DirectionalLight(sun.color, sun.intensity); l.position.set(...sun.pos).multiplyScalar(size * 2); l.castShadow = true;
    l.shadow.mapSize.set(beauty ? 2048 : 1024, beauty ? 2048 : 1024); l.shadow.radius = beauty ? 2 : 5; key = l; l.shadow.bias = -0.0002; l.shadow.normalBias = size * 0.004;
    Object.assign(l.shadow.camera, { left: -size * 1.5, right: size * 1.5, top: size * 1.5, bottom: -size * 1.5, near: 0.01, far: size * 12 }); scene.add(l);
  }
  // ciel (rendu poussé seulement) : lumière d'ambiance qui projette des ombres, sa direction change à chaque sous-image
  if (beauty && sky) {
    const l = new THREE.DirectionalLight(sky.color, sky.intensity); l.position.set(0, size * 4, 0); l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 2; l.shadow.bias = -0.0003; l.shadow.normalBias = size * 0.004;
    Object.assign(l.shadow.camera, { left: -size * 1.5, right: size * 1.5, top: size * 1.5, bottom: -size * 1.5, near: 0.01, far: size * 12 }); scene.add(l); fill = l;
  }
  if (rim) { const l = new THREE.DirectionalLight(rim.color, rim.intensity); l.position.set(...rim.pos).multiplyScalar(size * 2); scene.add(l); }

  const updates = [], look = new THREE.Vector3();
  let keys = [{ k: 0, pos: [0, size * 0.6, size * 2.2], look: [0, size * 0.25, 0] }], shake = 0.0025;
  const s = {
    scene, camera, post: { exposure, bloom, dof, vignette, grain, saturation, focus: size, blur, streak, aberration, sharpen, lift, beauty }, transition, accent, veil: true,
    sun: key, sunHome: key?.position.clone(), sky: fill, skyDistance: size * 4, mirror: null,
    add: (...o) => { scene.add(...o); s.mirror ??= o.find((x) => x.userData.tilt) ?? null; return s; },
    /** caméra : [{k: 0..1 (moment dans le plan), pos, look, fov?, roll?, ease?}], tremblé = respiration d'une caméra portée */
    cam(list, { tremble = 0.0025 } = {}) { keys = list; shake = tremble; return s; },
    on: (f) => (updates.push(f), s),
    update(t, p, dur) {
      updates.forEach((f) => f(t, p, dur));
      let i = keys.findIndex((key) => key.k > p); if (i === -1) i = keys.length - 1;
      const a = keys[Math.max(0, i - 1)], b = keys[i], span = b.k - a.k;
      const u = span > 0 ? (b.ease ?? inOut)(clamp((p - a.k) / span)) : 1;
      for (let j = 0; j < 3; j++) { camera.position.setComponent(j, lerp(a.pos[j], b.pos[j], u)); look.setComponent(j, lerp(a.look[j], b.look[j], u)); }
      camera.fov = lerp(a.fov ?? fov, b.fov ?? fov, u);
      const d = camera.position.distanceTo(look);
      camera.position.x += Math.sin(t * 1.7) * d * shake; camera.position.y += Math.sin(t * 2.3 + 1) * d * shake;
      camera.lookAt(look); camera.rotateZ(lerp(a.roll ?? 0, b.roll ?? 0, u)); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      s.post.focus = d;
    },
  };
  return s;
}
