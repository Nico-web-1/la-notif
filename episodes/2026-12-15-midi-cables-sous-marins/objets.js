// Objets modelés pour l'épisode : robot sous-marin, tuyau d'arrosage, satellite, fils de lumière, câble épluché, Lune, ancre, chaîne, chalut, navire câblier, bouteille.
import { THREE, mat, mesh, slab, canvasTexture, rng, clamp, lerp } from '/engine/studio/index.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise, fbm } from '/engine/studio/ocean.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : V(...p))), false, 'centripetal');
const tube = (pts, r, material, segs = 60, sides = 12) => mesh(new THREE.TubeGeometry(curve(pts), segs, r, sides), material);
const cyl = (r1, r2, h, m, at, rot = [0, 0, 0], n = 40) => { const o = mesh(new THREE.CylinderGeometry(r1, r2, h, n), m, at); o.rotation.set(...rot); return o; };
const box = (w, h, d, m, at, r = 0.02) => mesh(slab(w, h, d, Math.min(w, h) * r * 5, Math.min(w, h, d) * 0.08), m, at);
const X = [0, 0, Math.PI / 2], Z = [Math.PI / 2, 0, 0];

/** Fils de lumière : courbes fusionnées, impulsions décalées. show(0..1) les fait pousser. */
export function strands(curves, { r = 0.002, color = '#ffab45', segs = 70, power = 1, base = 0.25, speed = 0.5, freq = 2, width = 0.12, stagger = 0.4 } = {}) {
  const R = rng(19), geos = curves.map((c, i) => { const g = new THREE.TubeGeometry(c, segs, r, 6), n = g.attributes.position.count, a = new Float32Array(n * 2), f = R(), o = curves.length > 1 ? i / (curves.length - 1) : 0; for (let k = 0; k < n; k++) { a[k * 2] = f; a[k * 2 + 1] = o; } g.setAttribute('info', new THREE.BufferAttribute(a, 2)); return g; });
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, c: { value: new THREE.Color(color) }, power: { value: power }, base: { value: base }, speed: { value: speed }, freq: { value: freq }, w: { value: width }, show: { value: 1 }, st: { value: stagger } },
    vertexShader: 'attribute vec2 info; varying vec2 i; varying float u; void main(){ i = info; u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 i; varying float u; uniform float t, power, base, speed, freq, w, show, st; uniform vec3 c; void main(){ float k = clamp(show * (1. + st) - i.y * st, 0., 1.); if (u > k) discard; float x = fract(u * freq - t * speed * (.7 + i.x * .6) + i.x * 7.); float p = exp(-(1. - x) / w); float head = exp(-(k - u) * 60.) * step(k, .999); gl_FragColor = vec4(c * (base + p * 2.2 + head * 3.) * power, 1.); }' });
  const o = new THREE.Mesh(mergeGeometries(geos), m); o.frustumCulled = false; geos.forEach((g) => g.dispose());
  o.userData = { tick: (t) => (m.uniforms.t.value = t), show: (k) => (m.uniforms.show.value = k), m }; return o;
}

/** Robot sous-marin (ROV) : flotteur jaune, châssis, propulseurs, projecteurs, bras. ~1,5 m. */
export function rov() {
  const g = new THREE.Group(), yellow = new THREE.MeshPhysicalMaterial({ color: '#f2a900', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }), black = mat.plastic('#14171b', 0.5), steel = mat.metal('#a9b1ba', 0.32), dark = mat.metal('#2a2f36', 0.45);
  const top = box(1.0, 0.34, 1.4, yellow, [0, 0.42, 0], 0.05); g.add(top);
  for (const z of [-0.4, 0.0, 0.4]) g.add(box(1.012, 0.02, 0.012, black, [0, 0.42, z]));
  for (const x of [-0.24, 0.24]) for (const z of [-0.36, 0.34]) { const ring = mesh(new THREE.TorusGeometry(0.11, 0.02, 12, 40), black, [x, 0.595, z]); ring.rotation.x = Math.PI / 2; g.add(ring, cyl(0.1, 0.1, 0.02, dark, [x, 0.585, z])); }
  for (const x of [-0.46, 0.46]) { g.add(tube([[x, 0.24, 0.66], [x, -0.18, 0.68], [x, -0.25, 0.6], [x, -0.25, -0.6], [x, -0.18, -0.68], [x, 0.24, -0.66]], 0.028, black, 80)); g.add(tube([[x, 0.24, 0.1], [x, -0.24, 0.1]], 0.022, black, 8)); g.add(box(0.05, 0.05, 1.3, black, [x, -0.27, 0])); }
  for (const [y, z] of [[0.2, 0.62], [-0.2, 0.62], [-0.22, 0], [0.2, -0.62]]) g.add(cyl(0.022, 0.022, 0.92, black, [0, y, z], X));
  g.add(cyl(0.13, 0.13, 0.9, steel, [-0.16, 0.06, -0.06], Z), cyl(0.1, 0.1, 0.8, dark, [0.18, 0.06, -0.06], Z), cyl(0.07, 0.07, 0.6, steel, [0.04, -0.12, -0.1], Z));
  for (const x of [-0.16, 0.18]) for (const z of [-0.45, 0.3]) g.add(cyl(0.137, 0.137, 0.03, black, [x, 0.06, z], Z));
  for (const [x, y, z] of [[-0.3, -0.08, -0.5], [0.3, -0.08, -0.5]]) { const duct = mesh(new THREE.TorusGeometry(0.12, 0.022, 12, 40), black, [x, y, z]); duct.rotation.y = x > 0 ? -0.6 : 0.6; g.add(duct); }
  const lampMat = mat.light('#fff3d6', 5); g.userData.lamps = [];
  for (const [x, y] of [[-0.36, 0.18], [-0.12, 0.2], [0.12, 0.2], [0.36, 0.18]]) { g.add(cyl(0.062, 0.045, 0.1, dark, [x, y, 0.7], Z), cyl(0.05, 0.05, 0.012, lampMat, [x, y, 0.755], Z)); g.userData.lamps.push(V(x, y, 0.77)); }
  const dome = mesh(new THREE.SphereGeometry(0.07, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#05080c', roughness: 0.03, clearcoat: 1 }), [0, 0.02, 0.66]); g.add(dome);
  for (const s of [-1, 1]) { g.add(tube([[s * 0.3, -0.12, 0.55], [s * 0.36, -0.02, 0.78], [s * 0.26, -0.2, 1.0]], 0.026, steel, 24)); g.add(mesh(new THREE.SphereGeometry(0.042, 20, 16), dark, [s * 0.36, -0.02, 0.78])); for (const q of [-1, 1]) { const f = box(0.02, 0.1, 0.03, dark, [s * 0.26 + q * 0.022, -0.255, 1.02]); f.rotation.z = q * 0.25; g.add(f); } }
  const ve = mesh(new THREE.TubeGeometry(curve([[0, 0.6, -0.3], [0.05, 1.3, -0.6], [-0.2, 2.6, -1.1], [0.1, 4.5, -1.6]]), 80, 0.014, 8), mat.plastic('#d8d04a', 0.5)); g.add(ve);
  return g;
}

/** Cône de lumière de projecteur dans l'eau, pointe à l'origine, vers +z. */
export function cone(length = 2.4, r = 0.5, color = '#d8f2ff', k = 0.25) {
  const geo = new THREE.ConeGeometry(r, length, 48, 1, true); geo.translate(0, -length / 2, 0); geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: k }, L: { value: length } },
    vertexShader: 'varying float d; varying vec3 n, v; uniform float L; void main(){ d = position.z / L; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying float d; varying vec3 n, v; uniform vec3 c; uniform float k; void main(){ float a = pow(abs(dot(normalize(n), normalize(v))), 2.) * pow(1. - d, 1.6) / (.15 + d * 1.4); gl_FragColor = vec4(c * a * k, 1.); }' }));
}

/** Tuyau d'arrosage vert strié + raccord en laiton à l'extrémité (premier point). */
export function hose(pts, r = 0.0108) {
  const g = new THREE.Group(), c = curve(pts);
  const tex = (bump) => { const t = canvasTexture(256, 256, (q) => { q.fillStyle = bump ? '#666' : '#1d8a3e'; q.fillRect(0, 0, 256, 256); if (bump) for (let i = 0; i < 24; i++) { q.fillStyle = '#eee'; q.fillRect(0, i * 10.67, 256, 5); } else { q.fillStyle = '#e9c81f'; for (const y of [30, 158]) q.fillRect(0, y, 256, 20); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 1); return t; };
  g.add(mesh(new THREE.TubeGeometry(c, 260, r, 28), new THREE.MeshPhysicalMaterial({ map: tex(false), bumpMap: tex(true), bumpScale: 1.6, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.25 })));
  const brass = new THREE.MeshPhysicalMaterial({ color: '#d9a441', metalness: 1, roughness: 0.22 }), f = new THREE.Group();
  const prof = [[0.0065, 0.05], [0.0095, 0.05], [0.0098, 0.047], [0.0098, 0.038], [0.012, 0.037], [0.012, 0.035], [0.0145, 0.034], [0.0148, 0.03], [0.0148, 0.014], [0.0143, 0.011], [0.0125, 0.01], [0.0125, 0], [0.0115, -0.002]].map(([x, y]) => new THREE.Vector2(x * r / 0.0108, y * r / 0.0108));
  f.add(mesh(new THREE.LatheGeometry(prof.slice().reverse(), 64), brass));
  for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283, k = mesh(new THREE.BoxGeometry(0.0012, 0.013, 0.0012), brass, [Math.cos(a) * 0.0149 * r / 0.0108, 0.022 * r / 0.0108, Math.sin(a) * 0.0149 * r / 0.0108]); k.rotation.y = -a; f.add(k); }
  for (let i = 0; i < 3; i++) { const th = mesh(new THREE.TorusGeometry(0.0099 * r / 0.0108, 0.0007, 8, 48), brass, [0, 0.041 + i * 0.0028, 0]); th.rotation.x = Math.PI / 2; f.add(th); }
  f.add(cyl(0.0066, 0.0066, 0.002, mat.matte('#050505'), [0, 0.044, 0]));
  f.position.copy(c.getPoint(0)); f.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangent(0).negate()); g.add(f); return g;
}

/** Satellite de télécoms : corps en feuille d'or, panneaux solaires, deux paraboles. Envergure ~1. */
export function satellite() {
  const g = new THREE.Group(), crumple = canvasTexture(512, 512, (q) => { const im = q.createImageData(512, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const a = Math.abs(fbm(x / 70, y / 70, 3) - 0.45) * 2.4 + Math.abs(noise(x / 34 + 9, y / 38) - 0.5) * 0.5, v = clamp(a) * 255, i = (y * 512 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); });
  const gold = new THREE.MeshPhysicalMaterial({ color: '#f0a83a', metalness: 1, roughness: 0.24, bumpMap: crumple, bumpScale: 5 }), white = mat.plastic('#e9edf2', 0.4), steel = mat.metal('#b8c0ca', 0.3), dark = mat.metal('#272c36', 0.4);
  g.add(mesh(new THREE.BoxGeometry(0.17, 0.24, 0.17, 1, 1, 1), gold), box(0.178, 0.014, 0.178, steel, [0, 0.12, 0]), box(0.178, 0.014, 0.178, steel, [0, -0.12, 0]));
  const cells = canvasTexture(512, 256, (q) => { q.fillStyle = '#0a1a4e'; q.fillRect(0, 0, 512, 256); for (let x = 0; x < 16; x++) for (let y = 0; y < 8; y++) { const l = q.createLinearGradient(x * 32, y * 32, x * 32 + 32, y * 32 + 32); l.addColorStop(0, '#1c3f9e'); l.addColorStop(1, '#0a1c58'); q.fillStyle = l; q.fillRect(x * 32 + 1.5, y * 32 + 1.5, 29, 29); q.fillStyle = 'rgba(210,225,255,.5)'; q.fillRect(x * 32 + 10, y * 32, 1, 32); q.fillRect(x * 32 + 21, y * 32, 1, 32); } });
  const solar = new THREE.MeshPhysicalMaterial({ map: cells, metalness: 0.5, roughness: 0.2, clearcoat: 1, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { g.add(cyl(0.006, 0.006, 0.09, steel, [s * 0.125, 0, 0], X)); for (let i = 0; i < 3; i++) { const x = s * (0.235 + i * 0.137); g.add(mesh(new THREE.BoxGeometry(0.13, 0.16, 0.005), [dark, dark, dark, dark, solar, solar], [x, 0, 0]), box(0.134, 0.006, 0.009, steel, [x, 0.081, 0]), box(0.134, 0.006, 0.009, steel, [x, -0.081, 0])); } }
  const bowl = () => { const pts = Array.from({ length: 16 }, (_, i) => { const r = (i / 15) * 0.085; return new THREE.Vector2(r, r * r * 3.4); }); const d = new THREE.Group(); d.add(mesh(new THREE.LatheGeometry(pts, 56), new THREE.MeshPhysicalMaterial({ color: '#f2f4f7', roughness: 0.35, side: THREE.DoubleSide, clearcoat: 0.4 })), cyl(0.0022, 0.0022, 0.06, steel, [0, 0.03, 0]), cyl(0.009, 0.005, 0.014, dark, [0, 0.06, 0])); return d; };
  for (const [x, z, rx, rz] of [[-0.065, 0.11, 2.2, 0.3], [0.075, 0.11, 2.3, -0.35]]) { const d = bowl(); d.position.set(x, -0.15, z); d.rotation.set(rx, 0, rz); g.add(d, tube([[x * 0.6, -0.11, 0.06], [x, -0.15, z]], 0.005, steel, 8)); }
  g.add(cyl(0.02, 0.034, 0.04, dark, [0, 0.145, 0])); return g;
}

/** Île miniature : rocher en relief, herbe, station blanche avec parabole. */
export function station(win = '#ffc873') {
  const g = new THREE.Group(), white = mat.plastic('#e8ebe8', 0.6), dark = mat.plastic('#39424c', 0.6);
  g.add(box(0.07, 0.034, 0.05, white, [0, 0.017, 0]), box(0.078, 0.006, 0.058, dark, [0, 0.037, 0]), box(0.03, 0.05, 0.036, white, [-0.045, 0.025, 0.004]));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(0.009, 0.01, 0.001), mat.light(win, 3), [-0.022 + i * 0.0155, 0.018, 0.0256], false));
  const pts = Array.from({ length: 12 }, (_, i) => { const r = (i / 11) * 0.026; return new THREE.Vector2(r, r * r * 11); }), d = mesh(new THREE.LatheGeometry(pts, 36), new THREE.MeshPhysicalMaterial({ color: '#f5f7f9', side: THREE.DoubleSide, roughness: 0.4 }), [0.014, 0.056, 0]); d.rotation.z = 0; g.userData.dish = d; g.add(d, cyl(0.003, 0.005, 0.02, dark, [0.014, 0.047, 0])); return g;
}

/** Câble dressé, épluché couche par couche. userData.open(k 0..1) fait coulisser les couches ; userData.tips = sommets des fibres. */
export function peeled(jacket) {
  const g = new THREE.Group(), layers = [];
  const rings = (r, n, m, rw, h, turn) => { const geos = []; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, c = curve(Array.from({ length: 26 }, (_, k) => { const u = k / 25, q = a + u * turn; return V(Math.cos(q) * r, u * h, Math.sin(q) * r); })); geos.push(new THREE.TubeGeometry(c, 90, rw, 10)); const cap = new THREE.SphereGeometry(rw, 10, 8); const e = c.getPoint(1); cap.translate(e.x, e.y, e.z); geos.push(cap); } return mesh(mergeGeometries(geos), m); };
  const tubeLayer = (r, h, m, inner = r * 0.8) => { const o = new THREE.Group(), p = [[r, 0], [r, h - 0.003], [r - 0.003, h], [inner + 0.002, h], [inner, h - 0.002], [inner, h - 0.05]].map(([x, y]) => new THREE.Vector2(x, y)); o.add(mesh(new THREE.LatheGeometry(p, 96), m)); return o; };
  const steel = new THREE.MeshPhysicalMaterial({ color: '#c3cad3', metalness: 1, roughness: 0.2 }), steel2 = new THREE.MeshPhysicalMaterial({ color: '#9aa6b4', metalness: 1, roughness: 0.26 }), copper = new THREE.MeshPhysicalMaterial({ color: '#f08a50', metalness: 1, roughness: 0.36, clearcoat: 0.2 }), poly = new THREE.MeshPhysicalMaterial({ color: '#0c0e12', roughness: 0.3, clearcoat: 0.7 }), gel = new THREE.MeshPhysicalMaterial({ color: '#dfeaf2', roughness: 0.2, clearcoat: 0.8 });
  const add = (o, rise) => { layers.push({ o, rise }); g.add(o); };
  add(tubeLayer(0.1, 0.3, jacket, 0.089), 0);
  add(tubeLayer(0.087, 0.36, poly, 0.074), 0.0);
  add(rings(0.0655, 22, steel, 0.0085, 0.52, 2.4), 0);
  add(rings(0.048, 18, steel2, 0.0078, 0.62, -2.6), 0);
  add(tubeLayer(0.037, 0.74, copper, 0.031), 0);
  add(tubeLayer(0.0285, 0.83, gel, 0.02), 0);
  const heads = [0.3, 0.36, 0.52, 0.62, 0.74, 0.83];
  g.userData = { open: (k) => layers.forEach(({ o }, i) => { const q = clamp(k * 1.5 - i * 0.1); const e = q * q * (3 - 2 * q); o.position.y = -(heads[i] - 0.295) * (1 - e); }) };
  return g;
}

/** Textures de la Lune : mers sombres et cratères (couleur + relief). */
export function moon(radius = 0.27) {
  const W = 1024, H = 512, R = rng(23), h = new Float32Array(W * H), al = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const la = (y / H - 0.5) * Math.PI, lo = (x / W) * 6.283, X = Math.cos(la) * Math.cos(lo), Y = Math.sin(la), Z = Math.cos(la) * Math.sin(lo); const m = fbm(X * 1.7 + 5 + Z, Y * 1.7 + 3 - Z * 0.8, 4), f = fbm(X * 9 + Z * 7 + 20, Y * 9 + Z * 4, 4); h[y * W + x] = f * 0.25; al[y * W + x] = 0.62 - clamp((m - 0.46) * 5) * 0.3 + (f - 0.45) * 0.22; }
  for (let i = 0; i < 520; i++) { const cy = H * (0.06 + R() * 0.88), cx = R() * W, r = 2.5 + Math.pow(R(), 5) * 34, sx = 1 / Math.max(0.25, Math.cos((cy / H - 0.5) * Math.PI)), ray = r > 14 && R() > 0.5;
    const q = r * (ray ? 4 : 1.6); for (let y = Math.max(0, cy - q | 0); y < Math.min(H, cy + q); y++) for (let x = cx - q * sx | 0; x < cx + q * sx; x++) { const d = Math.hypot((x - cx) / sx, y - cy) / r, j = y * W + ((x % W) + W) % W; if (d < 1) { h[j] += (d * d - 0.75) * 0.45 * Math.min(1, r / 9); al[j] -= 0.05 * (1 - d); } else if (d < 1.6) { const e = (1.6 - d) / 0.6; h[j] += 0.11 * e * e * Math.min(1, r / 9); al[j] += 0.07 * e; } if (ray && d > 1) al[j] += 0.1 * Math.max(0, 1 - d / 4) * Math.pow(Math.abs(Math.sin(Math.atan2(y - cy, (x - cx) / sx) * 6.5 + i)), 6); } }
  const tex = (a, k, o, tint) => canvasTexture(W, H, (g) => { const im = g.createImageData(W, H); for (let i = 0; i < W * H; i++) { const v = clamp(a[i] * k + o) * 255; im.data[i * 4] = v * tint[0]; im.data[i * 4 + 1] = v * tint[1]; im.data[i * 4 + 2] = v * tint[2]; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
  return mesh(new THREE.SphereGeometry(radius, 128, 96), new THREE.MeshStandardMaterial({ map: tex(al, 1.15, 0, [1, 0.97, 0.92]), bumpMap: tex(h, 0.8, 0.45, [1, 1, 1]), bumpScale: 5, roughness: 0.95 }));
}

/** Ancre de navire à pattes articulées (~1,5 m), organeau en haut, origine au diamant (bas). */
export function anchor() {
  const g = new THREE.Group(), rust = canvasTexture(512, 512, (q) => { const im = q.createImageData(512, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const a = fbm(x / 60, y / 60, 5), b = fbm(x / 13 + 40, y / 13, 3), r = clamp((a - 0.42) * 6 + (b - 0.5)), i = (y * 512 + x) * 4; im.data[i] = lerp(52, 138, r) * (0.75 + b * 0.5); im.data[i + 1] = lerp(58, 70, r) * (0.75 + b * 0.5); im.data[i + 2] = lerp(64, 36, r) * (0.75 + b * 0.5); im.data[i + 3] = 255; } q.putImageData(im, 0, 0); });
  rust.wrapS = rust.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshPhysicalMaterial({ map: rust, bumpMap: rust, bumpScale: 4, roughness: 0.6, metalness: 0.55 });
  const ext = (pts, d, bevel = 0.02) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6 }); e.translate(0, 0, -d / 2); return e; };
  g.add(mesh(ext([[-0.075, 0], [0.075, 0], [0.05, 1.28], [0.0, 1.36], [-0.05, 1.28]], 0.09), m));
  const head = new THREE.Group(); head.add(mesh(ext([[-0.36, -0.1], [0.36, -0.1], [0.42, 0.02], [0.3, 0.12], [-0.3, 0.12], [-0.42, 0.02]], 0.2, 0.06), m));
  for (const s of [-1, 1]) { const f = mesh(ext([[0, 0], [0.16 * s, 0.02], [0.2 * s, 0.32], [0.08 * s, 0.78], [0.0, 0.5]], 0.06, 0.05), m, [s * 0.22, 0.05, 0.08]); f.rotation.x = 0.12; f.rotation.z = -s * 0.1; head.add(f); }
  head.rotation.x = 0.55; g.add(head); const ring = mesh(new THREE.TorusGeometry(0.11, 0.03, 16, 48), m, [0, 1.46, 0]); ring.rotation.y = Math.PI / 2; g.add(ring); g.userData.mat = m; return g;
}
/** Chaîne : maillons le long d'une droite de a vers b. */
export function chain(n, m, size = 0.13) {
  const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.283, s = Math.sin(a), c = Math.cos(a); pts.push(V(c * 0.32 * size, s * 0.32 * size + Math.sign(s) * 0.3 * size, 0)); }
  const link = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, 40), true), 48, size * 0.12, 10), im = new THREE.InstancedMesh(link, m, n), o = new THREE.Object3D(), up = V(0, 1, 0), q = new THREE.Quaternion(), tw = new THREE.Quaternion(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  im.userData.set = (a, dir) => { q.setFromUnitVectors(up, dir); for (let i = 0; i < n; i++) { o.position.copy(a).addScaledVector(dir, i * size * 0.98); o.quaternion.copy(q).multiply(tw.setFromAxisAngle(up, i % 2 ? Math.PI / 2 : 0)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; };
  return im;
}
/** Chalut : poche de filet (texture de mailles), flotteurs. Ouverture vers +x, longueur ~3. */
export function trawl() {
  const g = new THREE.Group(), tex = canvasTexture(256, 256, (q) => { q.strokeStyle = '#fff'; q.lineWidth = 11; for (let i = -4; i < 8; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64 + 256, 256); q.moveTo(i * 64 + 256, 0); q.lineTo(i * 64, 256); q.stroke(); } }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 9);
  const prof = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return new THREE.Vector2(0.14 + 0.78 * Math.pow(1 - u, 1.5) + 0.05 * Math.sin(u * 9), u * 3); }); const geo = new THREE.LatheGeometry(prof, 72); geo.rotateZ(Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) * 0.72 + 0.05 * noise(p.getX(i) * 3, p.getZ(i) * 3)); }
  g.add(mesh(geo, new THREE.MeshStandardMaterial({ color: '#3fb79a', alphaMap: tex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8 })));
  const orange = mat.plastic('#ff6a1f', 0.4); for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i / 12 - 0.5) * 2.6; g.add(mesh(new THREE.SphereGeometry(0.06, 20, 16), orange, [0, -Math.sin(a) * 0.92 * 0.72 + 0.03, Math.cos(a) * 0.95])); }
  return g;
}

/** Navire câblier ~6 unités de long (échelle 1/20), étrave vers +x, flottaison à y=0. userData.sheave = point du davier d'étrave. */
export function cableShip() {
  const g = new THREE.Group(), L = 6, N = 90, M = 22, pos = [], idx = [], red = new THREE.Color('#7c1f17'), navy = new THREE.Color('#0d3a5c'), whiteC = new THREE.Color('#e6eaec');
  const hy = []; const half = (u) => 0.62 * Math.pow(clamp((1 - u) / 0.34), 0.62) * (0.82 + 0.18 * clamp(u / 0.12)), sheer = (u) => 0.62 + 0.36 * Math.pow(clamp((u - 0.55) / 0.45), 2);
  for (const s of [-1, 1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M, top = sheer(u), y = -0.34 + v * (top + 0.34), flare = Math.pow(clamp((y + 0.34) / (top + 0.34)), 0.42 + 0.9 * clamp((u - 0.6) / 0.4)); pos.push(-L / 2 + u * L + (u > 0.7 ? Math.pow((u - 0.7) / 0.3, 2) * 0.3 * v : 0), y, s * Math.max(half(u) * flare, 0.004)); hy.push([y, top]); }
  const K = (N + 1) * (M + 1); for (let s = 0; s < 2; s++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = s * K + i * (M + 1) + j, b = a + M + 1; s ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hull.setAttribute('hy', new THREE.Float32BufferAttribute(hy.flat(), 2)); hull.setIndex(idx); hull.computeVertexNormals();
  const hm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.42, clearcoat: 0.5, side: THREE.DoubleSide }), hc = { cr: { value: red }, cn: { value: navy }, cw: { value: whiteC } };
  hm.onBeforeCompile = (s) => { Object.assign(s.uniforms, hc); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 hy; varying vec2 vh; varying float vx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvh = hy; vx = position.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vh; varying float vx; uniform vec3 cr, cn, cw;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vh.x < .05 ? cr : vh.x < .075 ? cw : vh.x < vh.y - .13 ? cn : cw; diffuseColor.rgb *= 1. - .22 * smoothstep(.96, 1., sin(vx * 14.)) - .1 * smoothstep(.95, 1., sin(vh.x * 26.));'); };
  g.add(mesh(hull, hm));
  const deck = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const u = i / 60, x = -L / 2 + u * L + (u > 0.7 ? Math.pow((u - 0.7) / 0.3, 2) * 0.3 : 0); i ? deck.lineTo(x, half(u) * 0.97) : deck.moveTo(x, half(u) * 0.97); } for (let i = 60; i >= 0; i--) { const u = i / 60, x = -L / 2 + u * L + (u > 0.7 ? Math.pow((u - 0.7) / 0.3, 2) * 0.3 : 0); deck.lineTo(x, -half(u) * 0.97); }
  const dg = new THREE.ShapeGeometry(deck); dg.rotateX(-Math.PI / 2); const dp = dg.attributes.position; for (let i = 0; i < dp.count; i++) dp.setY(i, sheer(clamp((dp.getX(i) + L / 2) / L)) - 0.07); dg.computeVertexNormals(); g.add(mesh(dg, new THREE.MeshStandardMaterial({ color: '#35583f', roughness: 0.8, side: THREE.DoubleSide })));
  const white = mat.plastic('#eef1f2', 0.45), glass = new THREE.MeshPhysicalMaterial({ color: '#0a1218', roughness: 0.06, clearcoat: 1 }), warm = mat.light('#ffcf87', 1.5), steel = mat.metal('#c4cbd2', 0.35), orange = mat.plastic('#f26a1b', 0.45), yellow = mat.plastic('#f0b010', 0.45);
  const cube = (w, h, d, m, at) => mesh(slab(w, h, d, 0.03, 0.012), m, at), R = rng(5);
  // château à l'avant du milieu, quatre ponts, passerelle vitrée
  for (const [w, h, d, x, y] of [[1.75, 0.26, 1.04, 0.5, 0.71], [1.6, 0.24, 1.0, 0.52, 0.96], [1.4, 0.24, 0.96, 0.6, 1.2], [1.05, 0.24, 1.1, 0.72, 1.44]]) { g.add(cube(w, h, d, white, [x, y, 0])); g.add(cube(w + 0.05, 0.018, d + 0.06, steel, [x, y + h / 2, 0]));
    if (y < 1.4) for (const s of [-1, 1]) for (let i = 0; i < Math.floor(w / 0.14); i++) g.add(mesh(new THREE.BoxGeometry(0.065, 0.075, 0.008), R() > 0.35 ? warm : glass, [x - w / 2 + 0.12 + i * 0.14, y + 0.01, s * (d / 2 + 0.002)], false)); }
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(1.0, 0.1, 0.01), warm, [0.72, 1.48, s * 0.553], false)); g.add(mesh(new THREE.BoxGeometry(0.01, 0.1, 1.04), warm, [1.248, 1.48, 0], false)); for (let i = 0; i < 9; i++) g.add(mesh(new THREE.BoxGeometry(0.016, 0.1, 0.014), white, [1.25, 1.48, -0.5 + i * 0.125], false)); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) g.add(mesh(new THREE.BoxGeometry(0.014, 0.1, 0.016), white, [0.24 + i * 0.12, 1.48, s * 0.554], false));
  // mât radar, cheminées, canots, cuves à câble, grue, portique
  g.add(cyl(0.03, 0.045, 0.6, white, [0.6, 1.85, 0]), box(0.04, 0.03, 0.5, steel, [0.62, 2.05, 0]), mesh(new THREE.SphereGeometry(0.1, 24, 18), white, [0.3, 1.68, 0.3]), mesh(new THREE.SphereGeometry(0.1, 24, 18), white, [0.3, 1.68, -0.3]));
  for (const z of [-0.24, 0.24]) { g.add(cube(0.34, 0.6, 0.2, mat.plastic('#0d3a5c', 0.5), [-0.5, 1.1, z]), cube(0.36, 0.08, 0.22, orange, [-0.5, 1.28, z])); }
  for (const s of [-1, 1]) { const b = mesh(new THREE.CapsuleGeometry(0.075, 0.28, 8, 20), orange, [0.1, 0.93, s * 0.6]); b.rotation.z = Math.PI / 2; g.add(b, box(0.02, 0.2, 0.02, steel, [-0.04, 1.0, s * 0.56]), box(0.02, 0.2, 0.02, steel, [0.24, 1.0, s * 0.56])); }
  for (const x of [-1.15, -1.85]) g.add(cyl(0.4, 0.4, 0.12, steel, [x, 0.6, 0], [0, 0, 0], 56), cyl(0.3, 0.3, 0.14, mat.matte('#111'), [x, 0.6, 0], [0, 0, 0], 56));
  const crane = new THREE.Group(); crane.add(cyl(0.07, 0.09, 0.5, yellow, [0, 0.25, 0])); const arm = box(1.0, 0.07, 0.07, yellow, [0.42, 0.66, 0]); arm.rotation.z = 0.35; crane.add(arm, cyl(0.006, 0.006, 0.5, steel, [0.86, 0.58, 0])); crane.position.set(-1.5, 0.55, 0.36); crane.rotation.y = 2.4; g.add(crane);
  const gan = new THREE.Group(); for (const z of [-0.4, 0.4]) { const a = box(0.06, 0.75, 0.06, yellow, [0, 0.36, z]); gan.add(a); } gan.add(box(0.08, 0.07, 0.86, yellow, [0, 0.74, 0])); gan.position.set(-2.75, 0.5, 0); gan.rotation.z = 0.3; g.add(gan);
  // étrave : plage avant, daviers (grandes poulies) et projecteurs
  for (const z of [-0.13, 0.13]) { const w = mesh(new THREE.TorusGeometry(0.17, 0.035, 14, 48), steel, [3.2, 0.98, z]); g.add(w, cyl(0.145, 0.145, 0.03, yellow, [3.2, 0.98, z], Z)); } g.add(box(0.7, 0.06, 0.08, yellow, [2.95, 0.95, 0]), box(0.5, 0.06, 0.08, yellow, [2.98, 0.92, 0.26]), box(0.5, 0.06, 0.08, yellow, [2.98, 0.92, -0.26]));
  g.add(cube(0.34, 0.28, 0.34, white, [1.85, 0.78, -0.22]), cube(0.2, 0.1, 0.24, steel, [2.2, 0.82, 0.13]));
  const rail = new THREE.Group(); for (const s of [-1, 1]) for (const h of [0.06, 0.12]) { const pts = []; for (let i = 0; i <= 24; i++) { const u = 0.02 + (i / 24) * 0.93; pts.push([-L / 2 + u * L + (u > 0.7 ? Math.pow((u - 0.7) / 0.3, 2) * 0.3 : 0), sheer(u) + h, s * half(u) * 0.97]); } rail.add(tube(pts, 0.006, steel, 120, 6)); } g.add(rail);
  g.userData = { sheave: V(3.37, 0.98, 0.13), joint: V(2.2, 0.9, 0.13), lights: [V(0.6, 2.18, 0), V(1.3, 1.62, 0.5), V(1.3, 1.62, -0.5), V(-2.75, 1.3, 0)] };
  return g;
}

/** Bouteille couchée : axe +y, hauteur ~0,3, étiquette « La Notif » sur la face +z, bouchon percé. userData.light(k) allume l'intérieur. */
export function bottle() {
  const g = new THREE.Group(), P = [[0.0, 0.004], [0.045, 0.001], [0.058, 0.005], [0.062, 0.018], [0.0622, 0.06], [0.0622, 0.11], [0.061, 0.14], [0.054, 0.163], [0.038, 0.181], [0.023, 0.196], [0.0172, 0.212], [0.0162, 0.235], [0.0168, 0.244], [0.0205, 0.247], [0.0205, 0.258], [0.0165, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), sp = new THREE.SplineCurve(P).getPoints(120), geo = new THREE.LatheGeometry(sp, 96);
  const gl = (side, o) => new THREE.MeshPhysicalMaterial({ color: '#2f9c7c', transparent: true, opacity: o, roughness: 0.04, clearcoat: 1, side, depthWrite: false, envMapIntensity: 1.6 });
  const backG = mesh(geo, gl(THREE.BackSide, 0.42)), frontG = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: {}, vertexShader: 'varying vec3 n, v; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, v; void main(){ float f = pow(1. - abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(mix(vec3(.02,.16,.12), vec3(.35,.75,.6), f), .1 + f * .62); }' }));
  const gloss = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#000000', transparent: true, opacity: 1, roughness: 0.03, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: 1.3 })); backG.renderOrder = 1; frontG.renderOrder = 3; gloss.renderOrder = 4; g.add(backG, frontG, gloss);
  const label = canvasTexture(1024, 720, (q) => { q.fillStyle = '#dcc99f'; q.fillRect(0, 0, 1024, 720); const R = rng(3); for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(120,80,30,${R() * 0.07})`; q.fillRect(R() * 1024, R() * 720, 2 + R() * 40, 1 + R() * 4); } const e = q.createRadialGradient(512, 360, 260, 512, 360, 640); e.addColorStop(0, 'rgba(120,70,20,0)'); e.addColorStop(1, 'rgba(110,60,15,.45)'); q.fillStyle = e; q.fillRect(0, 0, 1024, 720);
    q.strokeStyle = '#b3341f'; q.lineWidth = 12; q.strokeRect(44, 44, 936, 632); q.textAlign = 'center'; q.fillStyle = '#14202e'; q.font = '900 208px M'; q.fillText('La Notif', 512, 375, 860); q.fillStyle = '#b3341f'; q.fillRect(312, 440, 400, 10); q.fillStyle = '#14202e'; q.font = '800 78px M'; q.fillText('tech & sciences', 512, 560, 800); });
  const a = 2.15, lab = mesh(new THREE.CylinderGeometry(0.0632, 0.0632, 0.096, 64, 1, true, -a / 2, a), new THREE.MeshStandardMaterial({ map: label, roughness: 0.85, emissiveMap: label, emissive: '#ffffff', emissiveIntensity: 0.04 }), [0, 0.078, 0]); lab.renderOrder = 5; g.add(lab);
  const cork = canvasTexture(128, 128, (q) => { q.fillStyle = '#b98a55'; q.fillRect(0, 0, 128, 128); const R = rng(4); for (let i = 0; i < 300; i++) { q.fillStyle = `rgba(70,40,15,${R() * 0.6})`; q.fillRect(R() * 128, R() * 128, 1 + R() * 5, 1 + R() * 3); } }); g.add(mesh(new THREE.CylinderGeometry(0.0165, 0.0135, 0.034, 40), new THREE.MeshStandardMaterial({ map: cork, bumpMap: cork, bumpScale: 2, roughness: 0.9 }), [0, 0.262, 0]));
  // filament : une spirale de lumière à l'intérieur
  const sp2 = []; for (let i = 0; i <= 420; i++) { const u = i / 420, y = 0.25 - u * 0.232, r = y > 0.2 ? 0.007 : lerp(0.048, 0.007, clamp((y - 0.135) / 0.065)) * (0.9 + 0.1 * Math.sin(u * 5)); sp2.push(V(Math.cos(u * 62) * r, y, Math.sin(u * 62) * r)); }
  const coil = strands([curve(sp2)], { r: 0.0012, segs: 1100, base: 0.5, speed: 1.1, freq: 3, power: 1.5, color: '#ffab45' }); coil.renderOrder = 2; const pl = new THREE.PointLight('#ffa53a', 0, 1.6); pl.position.set(0, 0.1, 0.02); g.add(coil, pl);
  g.userData = { coil, light: (k, t) => { coil.userData.show(k); coil.userData.tick(t); pl.intensity = k * 0.09 * (0.9 + 0.1 * Math.sin(t * 7)); lab.material.emissiveIntensity = 0.04 + k * 0.1; } };
  return g;
}
