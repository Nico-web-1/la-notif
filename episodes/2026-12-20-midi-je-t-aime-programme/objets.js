// Horlogerie noire : enveloppe de laque scellée à la cire, rouages, mouvement de montre, afficheur à volets, coffre, broyeur, éclats de cadran.
import { THREE, mat, mesh, slab, canvasTexture, clamp, rng, lerp } from '/engine/studio/index.js';
import { softbox, swarm } from '/engine/studio/fx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const ROUGE = '#e0102c';
export const FONT = 'M';

// azimut 90 = face caméra (+z), 0 = droite, 180 = gauche, -90 = fond
export const RUBIS = [{ az: 138, el: 28, w: 34, h: 80, color: '#ffffff', power: 8 }, { az: 52, el: 10, w: 7, h: 110, color: '#dfe9ff', power: 7 }, { az: -8, el: 4, w: 16, h: 130, color: '#ff1c38', power: 11 }, { az: -165, el: 8, w: 16, h: 110, color: '#8fa6c8', power: 6 }, { az: 90, el: 52, w: 70, h: 16, color: '#fff3e6', power: 4 }, { az: 95, el: 0, w: 60, h: 50, color: '#aab4c8', power: 0.35 }, { az: 0, el: 80, w: 360, h: 22, color: '#ffffff', power: 2.5 }, { az: -90, el: 15, w: 50, h: 30, color: '#c9d2e6', power: 0.7 }];
export const env = () => softbox(RUBIS, '#07080e');

export const acier = (c = '#c3c8d2', r = 0.26, m = 0.9) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r });
export const sombre = (c = '#363a44', r = 0.36) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.75, roughness: r, clearcoat: 0.3 });
export const laque = (c = '#101218', r = 0.22) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.08 });
export const cire = () => new THREE.MeshPhysicalMaterial({ color: '#c20a22', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.25, emissive: '#5a000c', emissiveIntensity: 0.5 });
export const rubis = (e = 0.7) => new THREE.MeshPhysicalMaterial({ color: '#b4001a', roughness: 0.05, clearcoat: 1, specularIntensity: 1, ior: 1.77, emissive: '#d00018', emissiveIntensity: e * 0.55, flatShading: true });
export const lueur = (c = '#ff1a35', i = 3) => mat.light(c, i);

// acier brossé en cercle / côtes de Genève (relief)
const cotes = () => { const t = canvasTexture(512, 512, (g) => { for (let i = 0; i < 8; i++) { const l = g.createLinearGradient(i * 64, 0, i * 64 + 64, 0); l.addColorStop(0, '#222'); l.addColorStop(0.5, '#eee'); l.addColorStop(1, '#222'); g.fillStyle = l; g.fillRect(i * 64, 0, 64, 512); } const R = rng(3); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '0,0,0'},.12)`; g.fillRect(0, R() * 512, 512, 1); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const guilloche = (c = '#4a4f5b', rep = 0.35) => { const b = cotes(); b.repeat.set(rep, rep); b.rotation = 0.6; return new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.85, roughness: 0.36, bumpMap: b, bumpScale: 1.2 }); };

/** roue dentée ajourée, axe z */
export function roueGeo(r, n, ep = 0.14, bras = 5) {
  const s = new THREE.Shape(), h = (2 * PI * r / n) * 0.5; const p = (a, q) => [C(a) * q, S(a) * q];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, d = 2 * PI / n; for (const [k, q] of [[0, r - h * 0.6], [0.22, r - h * 0.6], [0.36, r + h * 0.6], [0.6, r + h * 0.6], [0.74, r - h * 0.6]]) { const P = p(a + k * d, q); i + k === 0 ? s.moveTo(...P) : s.lineTo(...P); } }
  s.closePath(); const r1 = r * 0.78 - h * 0.4, r0 = r * 0.3, e = 0.16;
  if (bras) for (let i = 0; i < bras; i++) { const a0 = i / bras * 2 * PI, a1 = (i + 1) / bras * 2 * PI, q = new THREE.Path(), g = r * 0.05, N = 12; for (let k = 0; k <= N; k++) { const a = lerp(a0 + g / r1, a1 - g / r1, k / N); k ? q.lineTo(...p(a, r1)) : q.moveTo(...p(a, r1)); } for (let k = N; k >= 0; k--) q.lineTo(...p(lerp(a0 + g / r0, a1 - g / r0, k / N), r0)); q.closePath(); s.holes.push(q); }
  return new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelThickness: ep * 0.14, bevelSize: h * 0.1, bevelSegments: 2 }).translate(0, 0, -ep / 2);
}
export function roue(r, n, { ep = 0.14, bras = 5, m = acier(), joyau = true } = {}) {
  const g = new THREE.Group(); g.add(mesh(roueGeo(r, n, ep, bras), m));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.22, ep * 1.9, 36).rotateX(PI / 2), acier('#e2e5ea', 0.16)));
  if (joyau) { g.add(mesh(new THREE.TorusGeometry(r * 0.13, r * 0.03, 12, 36), acier('#d9b27a', 0.2), [0, 0, ep])); g.add(mesh(new THREE.SphereGeometry(r * 0.125, 28, 14).scale(1, 1, 0.55), rubis(0.9), [0, 0, ep * 0.95])); }
  return g;
}
const vis = (r) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(r, r, r * 0.5, 28).rotateX(PI / 2), acier('#8f9db8', 0.18)), mesh(new THREE.BoxGeometry(r * 1.7, r * 0.26, 0.02), mat.matte('#08090c'), [0, 0, r * 0.25], false)); return g; };
/** mouvement de montre, env. 6 x 9, face +z ; userData.vit règle l'angle (fonction de t) */
export function mouvement({ vit = (t) => t, plaque = true, w = 7, h = 10 } = {}) {
  const g = new THREE.Group(); if (plaque) { g.add(mesh(slab(w, h, 0.3, 0.6, 0.05), guilloche(), [0, 0, -0.55])); for (const x of [-1, 1]) for (const y of [-1, 0, 1]) { const v = vis(0.17); v.position.set(x * (w / 2 - 0.45), y * (h / 2 - 0.5), -0.36); v.rotation.z = x * 2 + y; g.add(v); } }
  const or = () => acier('#c9a06a', 0.24), L = [[0, 0, 1.5, 48, 0, 1], [1.75, 1.35, 0.72, 23, 0, -1], [-1.5, 1.75, 0.82, 26, 0, -1], [-1.9, -1.35, 0.84, 27, 0, -1], [1.35, -1.95, 0.88, 28, 0, -1], [0.35, 3.25, 1.25, 40, 0.26, 1], [-0.75, -3.45, 1.35, 43, 0.26, 1], [2.5, -0.35, 0.55, 18, 0.28, 1], [2.45, 3.05, 0.6, 19, -0.22, 1], [-2.6, 3.4, 0.62, 20, -0.22, 1], [1.95, -3.9, 0.75, 24, -0.2, 1]], R = [];
  L.forEach(([x, y, r, n, z, d], i) => { const q = roue(r, n, { m: i % 3 === 1 ? or() : acier(i % 2 ? '#aeb5c2' : '#d3d7de', 0.24), ep: 0.16 }); q.position.set(x, y, z); g.add(q); R.push({ q, v: d * 1.6 / r, p: i }); });
  g.userData = { roues: R, tick: (t) => { const a = vit(t); R.forEach((o) => (o.q.rotation.z = o.p + a * o.v)); } }; g.userData.tick(0); return g;
}

const coeurShape = (s) => { const q = new THREE.Shape(); q.moveTo(0, -0.95 * s); q.bezierCurveTo(-0.35 * s, -0.6 * s, -1.05 * s, -0.15 * s, -1.0 * s, 0.38 * s); q.bezierCurveTo(-0.95 * s, 0.95 * s, -0.25 * s, 1.0 * s, 0, 0.5 * s); q.bezierCurveTo(0.25 * s, 1.0 * s, 0.95 * s, 0.95 * s, 1.0 * s, 0.38 * s); q.bezierCurveTo(1.05 * s, -0.15 * s, 0.35 * s, -0.6 * s, 0, -0.95 * s); return q; };
/** cœur taillé comme une gemme */
export function gemme(s = 1, e = 0.8) { const geo = new THREE.ExtrudeGeometry(coeurShape(s * 0.62), { depth: s * 0.12, bevelEnabled: true, bevelThickness: s * 0.34, bevelSize: s * 0.36, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -s * 0.06); return mesh(geo, rubis(e)); }
const sceauGeo = (r) => { const s = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * PI, q = r * (1 + 0.05 * S(a * 5 + 1) + 0.035 * S(a * 8)); i ? s.lineTo(C(a) * q, S(a) * q) : s.moveTo(C(a) * q, S(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: r * 0.1, bevelEnabled: true, bevelThickness: r * 0.11, bevelSize: r * 0.12, bevelSegments: 5 }); };
export function sceau(r = 0.3) { const g = new THREE.Group(), m = cire(); g.add(mesh(sceauGeo(r * 0.88), m), mesh(new THREE.TorusGeometry(r * 0.72, r * 0.05, 10, 48), m, [0, 0, r * 0.2])); g.add(mesh(new THREE.ExtrudeGeometry(coeurShape(r * 0.4), { depth: r * 0.06, bevelEnabled: true, bevelThickness: r * 0.05, bevelSize: r * 0.04, bevelSegments: 3 }), m, [0, 0, r * 0.2])); return g; }
const tri = (w, h, e, k = 0.62) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w * 0.05, -h * k); s.quadraticCurveTo(0, -h * k - 0.04, -w * 0.05, -h * k); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelThickness: e * 0.4, bevelSize: e * 0.5, bevelSegments: 2 }); };
/** enveloppe laquée : rabat à charnière (userData.ouvre 0..1), sceau ; face scellée vers +z */
export function enveloppe(w = 2.4, { sc = true, m = laque('#191c25', 0.2) } = {}) {
  const h = w * 0.66, e = w * 0.03, g = new THREE.Group(), gris = acier('#8b92a0', 0.3); g.add(mesh(slab(w, h, e * 1.6, w * 0.025, e * 0.4), m));
  // pli inférieur et liserés
  const li = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), q = mesh(new THREE.CylinderGeometry(w * 0.0035, w * 0.0035, d, 8), gris, [(x0 + x1) / 2, (y0 + y1) / 2, e * 0.86]); q.rotation.z = Math.atan2(y1 - y0, x1 - x0) - PI / 2; return q; };
  g.add(li(-w * 0.485, -h * 0.48, -w * 0.04, -h * 0.05), li(w * 0.485, -h * 0.48, w * 0.04, -h * 0.05));
  const ra = new THREE.Group(); ra.position.set(0, h * 0.49, e * 0.85); ra.add(mesh(tri(w * 0.97, h, e * 0.35), m)); const l2 = [li(-w * 0.485, 0, -w * 0.05, -h * 0.62), li(w * 0.485, 0, w * 0.05, -h * 0.62)]; l2.forEach((q) => { q.position.z = e * 0.55; ra.add(q); });
  let se; if (sc) { se = sceau(w * 0.115); se.position.set(0, -h * 0.56, e * 0.5); ra.add(se); } g.add(ra);
  g.userData = { w, h, ra, sceau: se, ouvre: (k) => (ra.rotation.x = -k * PI * 0.92) }; return g;
}
/** enveloppes en série : place(i,t,o) ; deux maillages instanciés (laque + cire) */
export function nuee(n, w, place) {
  const h = w * 0.66, e = w * 0.03, A = mergeGeometries([slab(w, h, e * 1.6, w * 0.025, e * 0.4), tri(w * 0.97, h, e * 0.35).translate(0, h * 0.49, e * 0.85)].map((g) => { const q = g.index ? g.toNonIndexed() : g; return q; })), B = sceauGeo(w * 0.11).translate(0, -h * 0.07, e * 1.2);
  const a = swarm(A, laque('#1b1e28', 0.24), n, place), b = swarm(B, cire(), n, place), g = new THREE.Group(); a.castShadow = a.receiveShadow = b.castShadow = true; g.add(a, b); g.userData.tick = (t) => { a.userData.tick(t); b.userData.tick(t); }; return g;
}

/** afficheur à volets : labels [[grand, petit]] ; set(k) k réel */
export function volets(w, h, labels) {
  const g = new THREE.Group(), face = (i, haut) => { const t = canvasTexture(900, Math.round(450 * h / w), (c) => { const W = 900, H = 900 * h / w; c.translate(0, haut ? 0 : -H / 2); const l = c.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#23262f'); l.addColorStop(0.5, '#15171d'); l.addColorStop(0.501, '#1d2028'); l.addColorStop(1, '#101218'); c.fillStyle = l; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f5f1ea'; c.font = `800 ${H * 0.62}px ${FONT}`; c.fillText(labels[i][0], W / 2, H * 0.64, W * 0.9); c.fillStyle = '#ff3349'; c.font = `800 ${H * 0.21}px ${FONT}`; c.fillText(labels[i][1], W / 2, H * 0.9, W * 0.9); }); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.42, clearcoat: 0.3, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2 }); };
  const F = labels.map((_, i) => [face(i, true), face(i, false)]), hh = h / 2, geo = new THREE.PlaneGeometry(w, hh), T = mesh(geo, F[0][0], [0, hh / 2 + 0.01, 0]), B = mesh(geo, F[0][1], [0, -hh / 2 - 0.01, 0]), pv = new THREE.Group(), fl = mesh(slab(w, hh, 0.03, 0.02), laque('#15171d'), [0, hh / 2, 0]), d1 = mesh(geo, F[0][0], [0, hh / 2, 0.02]), d2 = mesh(geo, F[0][1], [0, hh / 2, -0.02]); d2.rotation.x = PI; pv.position.z = 0.04; pv.add(fl, d1, d2);
  g.add(T, B, pv); const ca = acier('#7c8390', 0.3); for (const [x, y, a, b] of [[0, h / 2 + 0.17, w + 0.68, 0.34], [0, -h / 2 - 0.17, w + 0.68, 0.34], [-w / 2 - 0.17, 0, 0.34, h], [w / 2 + 0.17, 0, 0.34, h]]) g.add(mesh(slab(a, b, 0.5, 0.05, 0.03), ca, [x, y, 0])); g.add(mesh(new THREE.BoxGeometry(w, h, 0.1), mat.matte('#050608'), [0, 0, -0.15]));
  for (const q of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 24).rotateZ(PI / 2), acier('#d8dce4', 0.15), [q * (w / 2 - 0.06), 0, 0.06]); g.add(c); }
  g.userData.set = (k) => { const i = Math.min(Math.floor(k), labels.length - 1), f = k - i, j = Math.min(i + 1, labels.length - 1); T.material = F[j][0]; B.material = F[i][1]; d1.material = F[i][0]; d2.material = F[j][1]; pv.rotation.x = f * PI; pv.visible = true; if (j === i) { T.material = F[i][0]; pv.rotation.x = 0; } }; g.userData.set(0); return g;
}

/** cadran r : texture dessinée, éclats convexes */
export const cadranTex = () => canvasTexture(1400, 1400, (g) => { const R = 700; g.translate(R, R); const l = g.createRadialGradient(0, 0, 60, 0, 0, R); l.addColorStop(0, '#2b2f3a'); l.addColorStop(1, '#0d0f14'); g.fillStyle = l; g.fillRect(-R, -R, 2 * R, 2 * R); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * 2 * PI); g.fillStyle = i % 5 ? '#9aa1b0' : '#f3efe8'; i % 5 ? g.fillRect(-3, -R + 34, 6, 30) : g.fillRect(-11, -R + 34, 22, i % 15 ? 92 : 60); g.restore(); } g.fillStyle = '#f6f2ea'; g.font = `800 150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [['12', 0, -1], ['3', 1, 0], ['6', 0, 1], ['9', -1, 0]].forEach(([t, x, y]) => g.fillText(t, x * 505, y * 505)); });
export function eclatsDisque(R, e = 0.16, A = 18) {
  const H = rng(77), rr = [0, 0.14, 0.34, 0.6, 1].map((q) => q * R), P = rr.map((r, i) => Array.from({ length: A }, (_, j) => { const a = (j + (i % 2) * 0.5 + (i === 4 ? 0 : (H() - 0.5) * 0.4)) / A * 2 * PI, q = i === 4 ? r : r * (0.85 + H() * 0.3); return [C(a) * q, S(a) * q]; })), T = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < A; j++) { const n = (j + 1) % A, a = P[i][j], b = P[i + 1][j], c = P[i + 1][n], d = P[i][n]; if (!i) T.push([[0, 0], b, c]); else T.push([a, b, c], [a, c, d]); }
  return T.map((p) => { const x = p.reduce((s, q) => s + q[0], 0) / 3, y = p.reduce((s, q) => s + q[1], 0) / 3, l = p.map(([a, b]) => [(a - x) * 0.998, (b - y) * 0.998]), s = new THREE.Shape(l.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }).translate(0, 0, -e / 2), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, (q.getX(i) + x) / R / 2 + 0.5, (q.getY(i) + y) / R / 2 + 0.5); return { geo: g, c: [x, y], points: new Float32Array(l.flatMap(([a, b]) => [a, b, e / 2, a, b, -e / 2])) }; });
}
export function aiguille(L, w, m) { const s = new THREE.Shape(); s.moveTo(-w * 0.5, -L * 0.18); s.lineTo(w * 0.5, -L * 0.18); s.lineTo(w * 0.36, L * 0.8); s.lineTo(0, L); s.lineTo(-w * 0.36, L * 0.8); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }), m); }

/** porte de coffre ronde, axe z, rayon 1.75 */
export function porte() {
  const g = new THREE.Group(), p = [[0, 0.32], [0.5, 0.32], [0.55, 0.26], [1.05, 0.26], [1.1, 0.2], [1.6, 0.2], [1.68, 0.12], [1.68, -0.18], [1.5, -0.24], [1.46, -0.5], [0, -0.5]].map(([x, y]) => new THREE.Vector2(x, y)); g.add(mesh(new THREE.LatheGeometry(p, 96).rotateX(PI / 2), acier('#9aa1ae', 0.3)));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; const v = vis(0.09); v.position.set(C(a) * 1.35, S(a) * 1.35, 0.23); v.rotation.z = a * 3; g.add(v); }
  const bo = []; for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * 2 * PI, b = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 24), acier('#e6e9ee', 0.12)); b.rotation.z = a - PI / 2; b.userData.a = a; bo.push(b); g.add(b); }
  const vo = new THREE.Group(); vo.add(mesh(new THREE.TorusGeometry(0.72, 0.065, 16, 64), acier('#e3e6ec', 0.14))); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI, b = mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.72, 16), acier('#e3e6ec', 0.14), [C(a) * 0.36, S(a) * 0.36, 0]); b.rotation.z = a - PI / 2; vo.add(b, mesh(new THREE.SphereGeometry(0.1, 20, 14), acier('#e3e6ec', 0.14), [C(a) * 0.72, S(a) * 0.72, 0])); } vo.add(mesh(new THREE.SphereGeometry(0.17, 24, 16), rubis(1.2), [0, 0, 0.08])); vo.position.z = 0.55; g.add(vo);
  g.userData.set = (verrou, tour) => { vo.rotation.z = tour; bo.forEach((b) => { const q = 1.35 + 0.35 * verrou; b.position.set(C(b.userData.a) * q, S(b.userData.a) * q, -0.34); }); }; g.userData.set(0, 0); return g;
}
export function mur(w, h, r, e, m) { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); const q = new THREE.Path(); q.absarc(0, 0, r, 0, 2 * PI, true); s.holes.push(q); return mesh(new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 64 }).translate(0, 0, -e), m); }

/** rouleau de broyeur, axe x */
export function rouleau(L, r) { const n = 22, g = new THREE.Group(), a = mergeGeometries(Array.from({ length: n }, (_, i) => roueGeo(r * (i % 2 ? 0.86 : 1), 18, L / n * 0.72, 0).rotateY(PI / 2).translate((i - (n - 1) / 2) * L / n, 0, 0))); g.add(mesh(a, acier('#858c9a', 0.4)), mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, L + 1.2, 32).rotateZ(PI / 2), sombre())); return g; }

/** écran de messagerie (générique) ; o : { recu, heure, moi, points } */
export function chat(g, o = {}) {
  g.fillStyle = '#0c0e13'; g.fillRect(0, 0, 540, 1170); g.fillStyle = '#171a22'; g.fillRect(0, 0, 540, 190); const l = g.createRadialGradient(80, 118, 4, 80, 118, 44); l.addColorStop(0, '#ff5b6c'); l.addColorStop(1, '#8d0a1e'); g.fillStyle = l; g.beginPath(); g.arc(80, 126, 42, 0, 7); g.fill();
  g.fillStyle = '#f3f1ec'; g.font = `800 44px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Mon amour', 145, 126);
  const b = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 38); g.fill(); };
  const y0 = o.y ?? 400; if (o.recu) { b(30, y0, 440, 210, '#2a2f3b'); g.fillStyle = '#fff'; g.font = `800 82px ${FONT}`; g.fillText('Je t’aime', 64, y0 + 88, 380); g.fillStyle = '#ff5b6c'; g.font = `800 46px ${FONT}`; g.textAlign = 'right'; g.fillText(o.heure ?? '00:00', 440, y0 + 166); g.textAlign = 'left'; }
  if (o.moi) { b(110, y0 + 250, 400, 150, '#c20a22'); g.fillStyle = '#fff'; g.font = `800 56px ${FONT}`; g.fillText(o.texte ?? 'Tu fais quoi ?', 140, y0 + 327, 345); }
  if (o.points != null) { b(30, y0 + 440, 210, 110, '#2a2f3b'); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + 0.75 * Math.max(0, S(o.points * 9 - i))})`; g.beginPath(); g.arc(85 + i * 50, y0 + 495, 14, 0, 7); g.fill(); } }
}
