// Petits outils communs aux épisodes « joyeux » : plein jour, sol, ralenti, secousse, projections balistiques, étincelles.
import { THREE, shot as shot0, floor, lerp, rng } from '/engine/studio/index.js';
import { softbox, PRESETS, swarm, sparks } from '/engine/studio/fx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const S = Math.sin;
export const lin = (x) => x;
export const hz = (i) => { const x = S(i * 12.9898 + 4.137) * 43758.5453, q = rng(Math.floor((x - Math.floor(x)) * 2.1e9) + 1); q(); return q; };
/** shot() avec plans de coupe adaptés aux grandes scènes ; s.fin : objets dont tick(t) passe après la mise en scène */
export const scene = async (o) => { const s = await shot0(o); s.camera.near = 0.2; s.camera.far = 400; s.fin = []; const cam = s.cam; s.cam = (...a) => { s.on((t) => s.fin.forEach((q) => q.userData.tick?.(t))); return cam(...a); }; return s; };
const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
/** réglages de plein jour : jour(haut, bas, { p: preset, b: beauty, s: shot }) */
export const jour = (haut, bas, o = {}) => ({ beauty: { samples: 28, apertureRel: 0.0035, sunSize: 0.25, gloss: 0.012, shutter: 0.3, ...o.b }, sky: { color: '#f4fbff', intensity: 1.1 }, light: softbox(PRESETS[o.p ?? 'soleil'], '#2a1f3a'), env: 0.56,
  bg: [haut, bas, 'rgba(255,255,230,.22)'], size: 8, lift: 220, transition: 'cut', sun: { pos: [-0.8, 1.5, 1], color: '#fff4dc', intensity: 2.5 }, rim: { pos: [1, 0.6, -1], color: '#ffc0d8', intensity: 1.4 },
  exposure: 0.95, bloom: [0.12, 0.4, 0.97], vignette: 0.15, saturation: 1.2, sharpen: 0.4, fog: [mix(haut, bas, 0.6), 40, 150], ...o.s });
export const sol = (c) => floor(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.75, specularIntensity: 0.3, envMapIntensity: 0.45 }), { size: 400 });
/** temps ralenti : [[jusqu'à, vitesse], …] */
export const ralenti = (L) => (t) => { let p = 0, s = 0; for (const [b, v] of L) { if (t <= b) return s + (t - p) * v; s += (b - p) * v; p = b; } return s; };
/** [[instant, amplitude, amortissement]] */
export const secousse = (s, L) => s.on((t) => { let x = 0, y = 0; for (const [t0, a, d = 8] of L) { const q = t - t0; if (q > 0 && q < 1.2) { const e = a * Math.exp(-q * d); x += S(q * 71) * e; y += S(q * 93 + 1) * e; } } s.scene.position.set(x, y, 0); });
export const saut = (k, h) => (k <= 0 || k >= 1 ? 0 : 4 * h * k * (1 - k));
export const rebond = (k) => (k <= 0 ? 0 : Math.abs(S(k * 11)) * Math.exp(-k * 5));
/** projections balistiques lancées de `at` à t0 (temps T), posées en y = sol */
export function jets(geo, m, n, at, t0, { v = 6, up = 4, g = 9, T = lin, s = 1, sol = 0.05, pal, graine = 0, dir = [0, 0, 0], durN = 0, fin = 99 } = {}) {
  const P = Array.from({ length: n }, (_, i) => { const H = hz(i + graine * 1009), a = H() * 6.283, e = H(), w = v * (0.25 + 0.9 * H()), p = typeof at === 'function' ? at(H, i) : at; return { p, x: Math.cos(a) * w * Math.sqrt(1 - e * e * 0.6) + dir[0] * H(), y: up * (0.3 + e) + dir[1] * H(), z: S(a) * w + dir[2] * H(), r: [H() * 6, H() * 6, H() * 6], w: [H() * 12 - 6, H() * 12 - 6, H() * 12 - 6], s: s * (0.6 + H() * 0.8), b: H() * durN }; });
  const o = swarm(geo, m, n, (i, t, q) => { const a = P[i], k0 = T(t) - T(t0) - a.b; if (k0 <= 0 || k0 > fin) return q.scale.setScalar(0); const D = a.y * a.y + 2 * g * (a.p[1] - sol), k = Math.min(k0, (a.y + Math.sqrt(Math.max(0, D))) / g); q.position.set(a.p[0] + a.x * k, Math.max(sol, a.p[1] + a.y * k - g / 2 * k * k), a.p[2] + a.z * k); q.rotation.set(a.r[0] + a.w[0] * k, a.r[1] + a.w[1] * k, a.r[2] + a.w[2] * k); q.scale.setScalar(a.s); });
  if (pal) { const L = pal.map((c) => new THREE.Color(c)); for (let i = 0; i < n; i++) o.setColorAt(i, L[i % L.length]); } o.castShadow = o.receiveShadow = true; return o;
}
export const etinc = (n, at, t0, { v = 5, l = 0.7, T = lin, taille = 0.1, color = '#fff0a0', g = 3 } = {}) => sparks(n, (i, t) => { const H = hz(i), q = T(t) - T(t0), a = H() * 6.283, e = Math.acos(2 * H() - 1), w = v * (0.3 + H()), d = l * (0.6 + H() * 0.6); if (q < 0 || q > d) return [0, -9, 0, 0]; return [at[0] + S(e) * Math.cos(a) * w * q, at[1] + Math.cos(e) * w * q - g * q * q, at[2] + S(e) * S(a) * w * q, taille * (1 - q / d)]; }, { color, power: 2.2 });
/** anneau de poussière au sol (onde de choc) : boules claires qui s'écartent */
export const poussiere = (geo, m, n, at, t0, { v = 9, T = lin, s = 0.5, d = 0.8 } = {}) => { n *= 2; s *= 0.5; const o = swarm(geo, m, n, (i, t, q) => { const H = hz(i + 5000), k = T(t) - T(t0), a = H() * 6.283, w = v * (0.5 + H() * 0.6); if (k <= 0 || k > d) return q.scale.setScalar(0); const u = k / d, r = w * (1 - Math.exp(-k * 3)) / 3; q.position.set(at[0] + Math.cos(a) * r, at[1] + 0.15 + H() * 0.9 * u, at[2] + S(a) * r); q.scale.setScalar(s * (0.5 + H()) * S(Math.PI * Math.sqrt(u))); }); o.castShadow = o.receiveShadow = true; return o; };
/** fond les maillages d'un groupe immobile en un par matière (des milliers d'objets font perdre le contexte WebGL : images noires).
 *  Les petites lumières sont regroupées par couleur en 3 rythmes ; userData.tick(t) les fait clignoter. */
export function fusionne(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), L = new Map(), o = new THREE.Group(); let n = 0;
  g.traverse((m) => { if (!m.isMesh) return; const e = m.material.emissive && m.material.emissive.getHex() && !m.material.emissiveMap, k = e ? `${m.material.emissive.getHexString()}-${n++ % 3}` : m.material.uuid; if (!L.has(k)) L.set(k, { e, f: n, mat: e ? m.material.clone() : m.material, s: m.castShadow && !e, geo: [] });
    let q = m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)); if (q.index) q = q.toNonIndexed(); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); L.get(k).geo.push(q); });
  const led = []; for (const q of L.values()) { const m = new THREE.Mesh(mergeGeometries(q.geo), q.mat); m.castShadow = m.receiveShadow = q.s; o.add(m); if (q.e) led.push(q); }
  o.position.copy(g.position); o.quaternion.copy(g.quaternion); o.scale.copy(g.scale); o.userData.tick = (t) => led.forEach((q) => (q.mat.emissiveIntensity = S(t * (3 + q.f % 7) + q.f) > -0.3 ? 2.6 : 0.3)); return o;
}
