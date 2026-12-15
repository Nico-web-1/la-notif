// Objets de l'épisode : saucisse, doigt, main, moufles en laine, neige, vapeur, arcs électriques, maille tricotée, verre fin.
import { THREE, mat, mesh, slab, canvasTexture, surface, rng, clamp, lerp } from '/engine/studio/index.js';
import { noise, fbm } from '/engine/studio/ocean.js';
import { sparks } from '/engine/studio/fx.js';
import { sdfMesh, smin, smax, capsule, ellipsoid, roundBox } from '/engine/studio/sdf.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
/** oriente un objet (pointe à l'origine, corps vers +y) : le corps part vers `d`, puis tourne de `spin` sur lui-même */
export const pointe = (o, d, spin = 0) => { o.quaternion.setFromUnitVectors(Y, V(...d).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(Y, spin)); return o; };
const rep = (t, u, v) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); return t; };
/** lueur sous la peau : ajoute un bord coloré (faux passage de lumière) */
const peau = (m, color, power) => { m.onBeforeCompile = (s) => { s.uniforms.sss = { value: new THREE.Color(color).multiplyScalar(power) }; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 sss;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float fr = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); totalEmissiveRadiance += sss * (0.35 + fr * fr);'); }; return m; };

// ---------- saucisse ----------
const L = 0.128, R = 0.0122;
let peauSaucisse;
function saucisseMat() {
  if (peauSaucisse) return peauSaucisse;
  const draw = (bump) => canvasTexture(1024, 512, (g) => {
    const im = g.createImageData(1024, 512), d = im.data;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4, a = (y / 512) * 6.283, cx = Math.cos(a) * 1.6 + 5, cy = Math.sin(a) * 1.6 + 5, u = x / 1024;
      const big = fbm(cx * 1.3 + u * 17, cy * 1.3 + u * 9, 5), fin = fbm(cx * 9 + u * 60, cy * 9, 3), end = Math.pow(Math.abs(u - 0.5) * 2, 10);
      if (bump) { const rid = Math.sin(a * 26 + noise(u * 30, a * 2) * 3) * end * 60, pores = noise(u * 420, a * 46) > 0.8 ? -26 : 0; d[i] = d[i + 1] = d[i + 2] = 128 + (fin - 0.5) * 70 + rid + pores; }
      else {
        const grill = clamp((big - 0.47) * 4.2), spot = clamp((fin - 0.62) * 5) * 0.35, k = clamp(grill * 0.8 + spot + end * 0.4);
        d[i] = lerp(190, 98, k); d[i + 1] = lerp(102, 42, k); d[i + 2] = lerp(74, 26, k);
      }
      d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  return (peauSaucisse = peau(new THREE.MeshPhysicalMaterial({ map: draw(false), bumpMap: draw(true), bumpScale: 0.9, roughness: 0.34, clearcoat: 0.75, clearcoatRoughness: 0.16 }), '#ff4a1c', 0.035));
}
export function saucisseGeo({ bend = 0.018, segs = 110, sides = 40, shrink = 0 } = {}) {
  const pos = [], uv = [], idx = [], rad = (s) => { const e = Math.min(s, L - s), n = 0.0046; if (e < n) return 0.0031 + 0.0007 * Math.cos((e / n) * 6.28) + (e < 0.0004 ? -0.0037 : 0); const k = clamp((e - n) / (R * 1.15)); return Math.max(0.0028, R * Math.sqrt(1 - (1 - k) * (1 - k))); };
  for (let i = 0; i <= segs; i++) {
    const q = i / segs, s = L * (0.5 - 0.5 * Math.cos(q * Math.PI)), u = s / L, cx = bend * 4 * (u - u * u), tx = bend * 4 * (1 - 2 * u) / L, l = Math.hypot(tx, 1), r = Math.max(rad(s) - shrink, 0.0001);
    for (let j = 0; j <= sides; j++) { const a = (j / sides) * 6.28319, c = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(cx + c / l, s - (c * tx) / l, z); uv.push(u, j / sides); }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** saucisse grillée, bout à l'origine, corps vers +y (12,8 cm) */
export const saucisse = (o) => { const g = new THREE.Group(); g.add(mesh(saucisseGeo(o), saucisseMat())); return g; };
export const saucisses = (n, o) => { const m = new THREE.InstancedMesh(saucisseGeo({ segs: 60, sides: 26, ...o }), saucisseMat(), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };

// ---------- laine ----------
let maille;
function mailleTex() { // jersey : des V empilés, brins torsadés
  if (maille) return maille;
  const N = 256, draw = (bump) => canvasTexture(N, N, (g) => {
    g.fillStyle = bump ? '#000' : '#5a5a5a'; g.fillRect(0, 0, N, N);
    for (let row = 5; row >= -1; row--) for (let c = 0; c < 4; c++) for (const s of [-1, 1]) {
      g.save(); g.translate((c + 0.5) * 64 + s * 15, row * 51.2 + 26); g.rotate(s * -0.42);
      const r = g.createLinearGradient(-17, 0, 17, 0); for (const [o, v] of [[0, 30], [0.25, 170], [0.5, 255], [0.75, 170], [1, 30]]) { const w = bump ? v : 130 + v * 0.49; r.addColorStop(o, `rgb(${w},${w},${w})`); }
      g.fillStyle = r; g.beginPath(); g.ellipse(0, 0, 16.5, 37, 0, 0, 7); g.fill(); g.clip();
      g.strokeStyle = bump ? 'rgba(0,0,0,.42)' : 'rgba(0,0,0,.16)'; g.lineWidth = 2.4; for (let k = -5; k < 6; k++) { g.beginPath(); g.moveTo(-18, k * 9 + s * 7); g.quadraticCurveTo(0, k * 9, 18, k * 9 - s * 9); g.stroke(); }
      g.restore();
    }
  });
  return (maille = [draw(false), draw(true)]);
}
export function laine(color, su = 1, sv = 1) {
  const [a, b] = mailleTex().map((t) => rep(t.clone(), su, sv)); a.needsUpdate = b.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({ color, map: a, bumpMap: b, bumpScale: 3.2, roughness: 0.95, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.45) });
}
/** petits poils de laine plantés sur un maillage */
function duvet(geo, color, n, len = 0.0035, seed = 3) {
  const Q = rng(seed), p = geo.attributes.position, nn = geo.attributes.normal, o = new THREE.Object3D(), h = new THREE.CylinderGeometry(0.00003, 0.00006, 1, 4, 3); h.translate(0, 0.5, 0);
  { const q = h.attributes.position; for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) + 0.22 * Math.pow(q.getY(i), 2) * 0.0035); }
  const m = new THREE.InstancedMesh(h, new THREE.MeshStandardMaterial({ color, roughness: 1 }), n), d = V(0, 0, 0);
  for (let i = 0; i < n; i++) { const k = Math.floor(Q() * p.count); o.position.fromBufferAttribute(p, k); d.fromBufferAttribute(nn, k).add(V(Q() - 0.5, Q() - 0.5, Q() - 0.5).multiplyScalar(1.5)).normalize(); o.quaternion.setFromUnitVectors(Y, d); o.scale.set(1, len * (0.4 + Q()), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  m.frustumCulled = false; return m;
}
const cyl = (ax, az, per) => (x, y, z) => [(Math.atan2(x - ax, z - az) / 6.28319) * per, y / 0.0225];
function cote(cx, cz, y0, y1, rx, rz, color) { // poignet à côtes
  const P = 60, N = 11, pos = [], uv = [], idx = [];
  for (let j = 0; j <= 14; j++) for (let i = 0; i <= P * 6; i++) { const a = (i / (P * 6)) * 6.28319, q = j / 14, b = 1 + 0.05 * Math.pow(Math.abs(Math.sin((a * P) / 4)), 0.6) + 0.06 * Math.sin(q * Math.PI) - (j === 0 || j === 14 ? 0.1 : 0); pos.push(cx + Math.cos(a) * rx * b, lerp(y0, y1, q), cz + Math.sin(a) * rz * b); uv.push(i / P, q * 3); }
  const w = P * 6 + 1; for (let j = 0; j < 14; j++) for (let i = 0; i < P * 6; i++) { const a = j * w + i; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = laine(color, 1, 1); m.side = THREE.DoubleSide; return mesh(g, m);
}
/** Moufle à plat, bout à l'origine, bras vers +y, pouce vers -x. */
export function moufle(color = '#c3212b', cuff = '#f1ead8') {
  const g = new THREE.Group(), f = (x, y, z) => {
    const zz = z * 1.45, a = capsule(x, y, zz, [0, 0.03, 0], [0.002, 0.105, 0], 0.03, 0.039), b = capsule(x, y, zz, [-0.026, 0.105, 0.004], [-0.054, 0.062, 0.012], 0.019, 0.0155);
    return (smin(a, b, 0.018) + (fbm(x * 45 + 3, y * 45, 2) - 0.5) * 0.003) * 0.75;
  };
  const geo = sdfMesh(f, [[-0.085, -0.008, -0.04], [0.055, 0.155, 0.045]], 120, { uv: cyl(0, 0, 4) });
  g.add(mesh(geo, laine(color)), duvet(geo, color, 2600), cote(0.002, 0, 0.128, 0.17, 0.037, 0.028, cuff), mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.2, 40), new THREE.MeshStandardMaterial({ color: '#1c2740', roughness: 0.8 }), [0.002, 0.26, 0])); return g;
}
/** Moufle fermée sur un bâton (la saucisse) : l'axe du bâton est +y et passe par l'origine ; le bras part vers +x. */
export function poing(color = '#c3212b', cuff = '#f1ead8') {
  const g = new THREE.Group(), f = (x, y, z) => {
    let d = ellipsoid(x, y, z, [0.012, 0.002, -0.027], [0.044, 0.04, 0.024]);                           // paume derrière
    for (const y0 of [-0.02, 0.0, 0.02]) { const c = smin(capsule(x, y, z, [-0.022, y0, -0.024], [-0.03, y0, 0.004], 0.0145), capsule(x, y, z, [-0.03, y0, 0.004], [-0.004, y0 * 0.95, 0.0235], 0.0145, 0.013), 0.008); d = smin(d, c, 0.02); }
    d = smin(d, smin(capsule(x, y, z, [0.034, 0.016, -0.018], [0.028, 0.022, 0.012], 0.017, 0.0155), capsule(x, y, z, [0.028, 0.022, 0.012], [0.0, 0.03, 0.028], 0.0155, 0.0135), 0.01), 0.011);
    d = smin(d, capsule(x, y, z, [0.03, 0, -0.026], [0.085, -0.004, -0.028], 0.032, 0.031), 0.02);
    return (d + (fbm(x * 45 + 3, y * 45 + z * 30, 2) - 0.5) * 0.003) * 0.85;
  };
  const geo = sdfMesh(f, [[-0.055, -0.05, -0.066], [0.11, 0.055, 0.05]], 130, { uv: (x, y, z) => [(Math.atan2(y, z + 0.012) / 6.28319) * 4, x / 0.0225] });
  g.add(mesh(geo, laine(color)), duvet(geo, color, 2600));
  const c = cote(0, 0, 0, 0.045, 0.033, 0.033, cuff), s = mesh(new THREE.CylinderGeometry(0.046, 0.037, 0.4, 40), new THREE.MeshStandardMaterial({ color: '#1c2740', roughness: 0.8 }), [0, 0.24, 0]), b = new THREE.Group();
  b.add(c, s); b.position.set(0.085, -0.004, -0.028); b.rotation.z = -Math.PI / 2; g.add(b); return g;
}
/** Moufle qui tient la saucisse : bout de la saucisse à l'origine, corps vers +y. */
export function brandie(color, cuff, { grip = 0.092, spin = 0 } = {}) { const g = new THREE.Group(), p = poing(color, cuff); p.position.set(0.013, grip, 0); p.rotation.y = spin; g.add(saucisse(), p); return g; }

// ---------- peau ----------
function peauMat({ print = false } = {}) {
  const N = 1024, col = canvasTexture(512, 512, (g) => { const im = g.createImageData(512, 512), d = im.data; for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const i = (y * 512 + x) * 4, a = fbm(x / 60, y / 60, 4), b = noise(x / 5, y / 5), k = (a - 0.5) * 46 + (b - 0.5) * 12; d[i] = 226 + k * 0.5; d[i + 1] = 164 + k; d[i + 2] = 138 + k; d[i + 3] = 255; } g.putImageData(im, 0, 0); });
  const bump = canvasTexture(N, N, (g) => { // empreinte : tourbillon de crêtes ; sinon grain de peau
    const im = g.createImageData(N, N), d = im.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4; let v;
      if (print) { const u = x / N - 0.5, w = y / N - 0.53, q = Math.hypot(u * 1.25, w) + 0.03 * Math.sin(Math.atan2(w, u) * 2 + 1) + (fbm(x / 130, y / 130, 3) - 0.5) * 0.07; v = 128 + 110 * Math.tanh(Math.sin(q * 250) * 1.7) - (noise(x / 5, y / 5) > 0.84 ? 70 : 0); }
      else v = 128 + (noise(x / 7, y / 7) - 0.5) * 90 + (noise(x / 3, y / 18) - 0.5) * 60;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    } g.putImageData(im, 0, 0);
  });
  if (!print) rep(bump, 3, 3); rep(col, 1, 1);
  return peau(new THREE.MeshPhysicalMaterial({ map: col, bumpMap: bump, bumpScale: print ? 2.4 : 0.5, roughness: 0.5, sheen: 0.4, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ffb59a'), clearcoat: print ? 0.25 : 0.08, clearcoatRoughness: 0.4 }), '#ff3a22', 0.075);
}
const ongleMat = () => new THREE.MeshPhysicalMaterial({ color: '#f0bba8', roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.15 });
// index tendu : bout à l'origine, vers +y, pulpe vers -z, ongle vers +z
const index = (x, y, z, flat = 0) => { let d = smin(capsule(x * 0.96, y, z * 1.1, [0, 0.0078, 0], [0, 0.026, 0.0006], 0.0077, 0.0084), capsule(x * 0.96, y, z * 1.06, [0, 0.026, 0.0006], [0, 0.052, 0.002], 0.0083, 0.0094), 0.006); d = smin(d, ellipsoid(x, y, z, [0, 0.0125, -0.003], [0.0068, 0.0095, 0.0056]), 0.004); return d; };
/** Bout d'index pour les très gros plans (empreinte gravée). */
export function doigt({ res = 110, print = true, long = 0.06 } = {}) {
  const g = new THREE.Group(), f = (x, y, z) => smin(index(x, y, z), capsule(x, y, z * 1.06, [0, 0.05, 0.002], [0, long + 0.03, 0.003], 0.0094, 0.0098), 0.004);
  g.add(mesh(sdfMesh(f, [[-0.0115, -0.002, -0.0115], [0.0115, long, 0.0135]], res * 2, { uv: (x, y, z) => [x / 0.019 + 0.5, print ? (Math.atan2(Math.max(-z, 0.0005), Math.max(0.0125 - y, 0.0001) + 0.002) / 3.1416) * 1.15 + Math.max(0, y - 0.0125) * 40 : y / 0.02] }), peauMat({ print })), ongle()); return g;
}
export function ongle() {
  const f = (x, y, z) => smax(index(x, y, z) - 0.00055, smax(roundBox(x, y, z, [0, 0.0085, 0.01], [0.0058, 0.0073, 0.009], 0.0035), -(index(x, y, z) + 0.0007), 0.0004), 0.0006);
  return mesh(sdfMesh(f, [[-0.008, -0.001, -0.001], [0.008, 0.018, 0.0125]], 90), ongleMat());
}
/** Main nue, index tendu : bout de l'index à l'origine, bras vers +y, dos de la main vers +z. */
export function main({ sleeve = '#24415f' } = {}) {
  const g = new THREE.Group(), seg = (p, pts, r) => { let d = 1; for (let i = 0; i < pts.length - 1; i++) d = smin(d, capsule(p[0], p[1], p[2], pts[i], pts[i + 1], r[i], r[i + 1]), 0.004); return d; };
  const f = (x, y, z) => {
    const p = [x, y, z]; let d = smin(index(x, y, z), capsule(x, y, z, [0, 0.051, 0.002], [0.001, 0.088, 0.002], 0.0093, 0.0115), 0.006);
    const palm = smin(roundBox(x - (y - 0.12) * 0.02, y, z, [0.026, 0.126, -0.006], [0.037, 0.044, 0.0145], 0.014), ellipsoid(x, y, z, [-0.004, 0.142, -0.016], [0.019, 0.032, 0.016]), 0.016);
    d = smin(d, palm, 0.014);
    for (const [k, x0, l] of [[0, 0.0205, 1], [1, 0.0395, 0.94], [2, 0.0565, 0.8]]) d = smin(d, seg(p, [[x0, 0.092 + k * 0.004, 0.001], [x0, 0.092 + k * 0.004 - 0.036 * l, -0.012], [x0 - 0.001, 0.084 + k * 0.004, -0.037 * l - 0.002], [x0 - 0.001, 0.104 + k * 0.003, -0.03]], [0.0112, 0.0098, 0.0088, 0.0078].map((r) => r * (1 - k * 0.05))), 0.0035);
    d = smin(d, seg(p, [[-0.011, 0.146, -0.016], [-0.016, 0.108, -0.03], [0.004, 0.083, -0.041], [0.022, 0.074, -0.044]], [0.0145, 0.0118, 0.0106, 0.0085]), 0.006);
    return smin(d, capsule(x, y, z * 1.25, [0.022, 0.15, -0.006], [0.022, 0.24, -0.006], 0.028, 0.027), 0.02);
  };
  g.add(mesh(sdfMesh(f, [[-0.035, -0.002, -0.06], [0.072, 0.215, 0.025]], 190, { uv: (x, y, z) => [x / 0.05 + z / 0.05, y / 0.05] }), peauMat()), ongle());
  g.add(cote(0.022, -0.005, 0.178, 0.222, 0.034, 0.028, '#f1ead8'), mesh(new THREE.CylinderGeometry(0.04, 0.052, 0.35, 40), new THREE.MeshStandardMaterial({ color: sleeve, roughness: 0.85 }), [0.022, 0.385, -0.005])); return g;
}

// ---------- neige, vapeur, arcs ----------
let grains;
/** neige poudreuse : grain fin, bosses, paillettes */
export function poudreuse(repeat = 8, color = '#dbe6ff', bump = 1) {
  grains ??= [0, 1].map((k) => canvasTexture(1024, 1024, (g) => { const im = g.createImageData(1024, 1024), w = (x, y, s, o) => { const a = (x / 1024) * 6.28319, b = (y / 1024) * 6.28319; return fbm(Math.cos(a) * s + 9 + o + Math.cos(b) * s * 0.7, Math.sin(a) * s + 9 + Math.sin(b) * s * 0.7 + o, 4); }, Q = rng(6); for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const i = (y * 1024 + x) * 4, n = noise(x / 3.2, y / 3.2), v = k ? 90 + n * 90 + w(x, y, 5, 0) * 75 : 222 + n * 22 + (Q() > 0.9985 ? 60 : 0) + (w(x, y, 3, 4) - 0.5) * 26; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }));
  const [a, b] = grains.map((t) => { const c = rep(t.clone(), repeat, repeat); c.needsUpdate = true; return c; });
  return new THREE.MeshPhysicalMaterial({ color, map: a, bumpMap: b, bumpScale: 2.2 * bump, roughness: 0.88, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color('#bcd2ff') });
}
export async function neige(size, h, { seg = 220, repeat = 8, color = '#dbe6ff', bump = 0.8 } = {}) {
  const m = poudreuse(repeat * 1.6, color, bump);
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const o = mesh(g, m); o.userData.height = h; return o;
}
export function flocons({ n = 500, box = [2, 1.6, 2], at = [0, 0.6, 0], size = 0.007, speed = 0.32, power = 0.8, seed = 5, color = '#e6eeff' } = {}) {
  const Q = rng(seed), l = Array.from({ length: n }, () => [Q(), Q(), Q(), Q()]), w = (v) => ((v % 1) + 1) % 1;
  return sparks(n, (i, t) => { const [a, b, c, d] = l[i]; return [at[0] + (w(a + t * 0.03) - 0.5) * box[0] + Math.sin(t * 1.4 + d * 40) * 0.02, at[1] + (w(b - (t * speed * (0.7 + d * 0.6)) / box[1]) - 0.5) * box[1], at[2] + (c - 0.5) * box[2], size * (0.5 + d)]; }, { color, power });
}
let bouffee;
export function vapeur({ n = 14, at = [0, 0, 0], w = 0.2, h = 0.5, size = 0.3, opacity = 0.16, speed = 0.35, color = '#ffe6cc', seed = 4 } = {}) {
  bouffee ??= canvasTexture(256, 256, (g) => { const im = g.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const r = Math.hypot(x - 128, y - 128) / 128, a = clamp(1 - r) * clamp(fbm(x / 38, y / 38, 5) * 2.4 - 0.65), i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255; } g.putImageData(im, 0, 0); });
  const Q = rng(seed), g = new THREE.Group(), l = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bouffee, color, transparent: true, depthWrite: false })); g.add(s); return { s, f: i / n, x: Q() - 0.5, z: Q() - 0.5, r: Q() * 6 }; });
  g.userData.tick = (t) => l.forEach(({ s, f, x, z, r }) => { const k = (f + t * speed) % 1; s.position.set(at[0] + x * w * (1 + k) + Math.sin(k * 5 + r) * 0.03, at[1] + k * h, at[2] + z * w * 0.5); s.scale.setScalar(size * (0.35 + k)); s.material.rotation = r + k; s.material.opacity = opacity * Math.sin(k * Math.PI); }); g.userData.tick(0); return g;
}
/** Arc électrique de a vers b (Vector3), redessiné 20 fois par seconde. tick(t, force) */
export function arc(a, b, { n = 26, r = 0.0009, amp = 0.012, color = '#58e0ff', power = 4, branches = 2, seed = 1 } = {}) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), l = [];
  for (let i = 0; i <= branches; i++) { const o = new THREE.Mesh(new THREE.BufferGeometry(), m); o.frustumCulled = false; g.add(o); l.push(o); }
  let last = -1; g.userData = { a, b, m, tick: (t, k = 1) => {
    g.visible = k > 0.02; if (!g.visible) return; const f = Math.floor(t * 20); m.opacity = k * (0.65 + 0.35 * noise(f * 1.7, seed)); if (f === last) return; last = f;
    const d = b.clone().sub(a), s1 = V(-d.y, d.x, 0.001).normalize(), s2 = d.clone().cross(s1).normalize();
    l.forEach((o, q) => { const pts = [], end = q ? 0.35 + 0.5 * noise(f, q * 3.1) : 1; for (let i = 0; i <= n; i++) { const u = (i / n) * end, e = Math.sin(Math.min(1, q ? u * 1.5 : u) * Math.PI) * amp * (q ? 2.2 : 1); pts.push(a.clone().addScaledVector(d, u).addScaledVector(s1, (fbm(u * 7 + f * 3.3, q * 9 + seed, 3) - 0.5) * 3 * e).addScaledVector(s2, (fbm(u * 7 + f * 5.1, q * 9 + 40 + seed, 3) - 0.5) * 3 * e)); } o.geometry.dispose(); o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r * (q ? 0.5 : 1), 5); });
  } }; return g;
}

// ---------- verre fin rempli d'eau ----------
export const verreFin = (color = '#bfefff', power = 1, body = 0.1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { c: { value: new THREE.Color(color) }, k: { value: power }, body: { value: body }, on: { value: 0 } },
  vertexShader: 'varying vec3 n, v; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 c; uniform float k, body, on; varying vec3 n, v; void main(){ vec3 N = normalize(n), r = reflect(-normalize(v), N); float f = pow(1. - max(dot(N, normalize(v)), 0.), 2.6);
    float win = smoothstep(.04, .0, abs(r.x + .55) - .12) * smoothstep(.05, .0, abs(r.y - .25) - .55) + .6 * smoothstep(.03, .0, abs(r.x - .72) - .05) * smoothstep(.05, .0, abs(r.y) - .7);
    gl_FragColor = vec4(c * (body + f * 1.15 * k + on * (.35 + f)) + win * .26, clamp(body * 2.2 + f * .85 + win * .25 + on * .25, 0., 1.)); }` });
export const doigtGeo = (res, shrink = 0, long = 0.085) => sdfMesh((x, y, z) => smax(smin(index(x, y, z), capsule(x, y, z * 1.06, [0, 0.05, 0.002], [0, long + 0.03, 0.003], 0.0094, 0.0104), 0.004) + shrink, y - long, 0.003), [[-0.0125, -0.002, -0.0125], [0.0125, long + 0.002, 0.0145]], res);
export const dansDoigt = (x, y, z) => smin(index(x, y, z), capsule(x, y, z, [0, 0.05, 0.002], [0, 0.1, 0.003], 0.0094, 0.01), 0.004);

// ---------- maille géante d'un bout de gant ----------
/** Rangs de jersey enroulés sur un doigt de gant pointé vers le bas (bout en y=0). On ne tricote que le côté visible (+z).
 *  rows [r0, r1[, r = rayon du doigt, st = mailles par tour. Retourne un maillage par rang. */
export function tricot({ r = 0.5, st = 34, r0 = 0, r1 = 26, material, yarn = 0.021, lift = 0, sides = 8, per = 12, arcU = 0.62 }) {
  const g = new THREE.Group(), w = (6.28319 * r) / st, h = w * 0.78, n = Math.floor(st * arcU), list = [];
  const pt = (s, v) => { // s : abscisse le long du tour, v : distance depuis le bout
    const a = (s / (st * w)) * 6.28319 - Math.PI * arcU, q = r * 1.5708;
    if (v < q) { const b = v / r; return [V(Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)), V(0, r, 0)]; }
    return [V(Math.sin(a), 0, Math.cos(a)), V(0, r + v - q, 0)];
  };
  for (let row = r0; row < r1; row++) {
    const pts = []; for (let i = 0; i <= n * per; i++) { const t = (i / per) * 6.28319, s = (i / per + 0.0) * w + 0.2 * w * Math.sin(2 * t), v = r * 0.16 + row * h + h * 0.92 * (0.5 - 0.5 * Math.cos(t)) * 1.35, z = 0.02 - 0.0165 * Math.cos(2 * t) * (r / 0.5); const [N, o] = pt(s, v); pts.push(N.clone().multiplyScalar(r + z + lift).add(o)); }
    const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * per, yarn * (0.94 + 0.12 * noise(row * 3.3, 1)), sides), material); m.frustumCulled = false; m.userData.count = m.geometry.index.count; g.add(m); list.push(m);
  }
  g.userData.rows = list; g.userData.show = (k) => list.forEach((m, i) => { const q = clamp(k * list.length - i); m.visible = q > 0; m.geometry.setDrawRange(0, Math.floor((m.userData.count * q) / 6) * 6); }); return g;
}
/** brin torsadé (texture de fil) */
export function brin(color, metal = 0) {
  const t = (b) => rep(canvasTexture(128, 128, (g) => { g.fillStyle = b ? '#777' : '#ddd'; g.fillRect(0, 0, 128, 128); for (let i = -4; i < 8; i++) { const l = g.createLinearGradient(0, i * 32, 0, i * 32 + 32); l.addColorStop(0, b ? '#000' : '#8c8c8c'); l.addColorStop(0.5, '#fff'); l.addColorStop(1, b ? '#000' : '#8c8c8c'); g.fillStyle = l; g.save(); g.transform(1, 1, 0, 1, 0, 0); g.fillRect(0, i * 32, 128, 32); g.restore(); } if (!metal) { const Q = rng(8); g.strokeStyle = b ? 'rgba(0,0,0,.35)' : 'rgba(90,90,90,.25)'; for (let i = 0; i < 160; i++) { const x = Q() * 128, y = Q() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y + 26 + Q() * 8); g.stroke(); } } }), 230, 1);
  return metal ? new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.22, map: t(false), bumpMap: t(true), bumpScale: 2 }) : new THREE.MeshPhysicalMaterial({ color, map: t(false), bumpMap: t(true), bumpScale: 5, roughness: 0.95, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.4) });
}

/** Goutte d'eau posée : bord sombre, reflet vif, presque transparente (poser sur un fond éclairé). */
export const goutte = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n, v; void main(){ n = normalize(normalMatrix * mat3(instanceMatrix) * (normal / vec3(1., .5, 1.))); vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying vec3 n, v; void main(){ vec3 N = normalize(n), V = normalize(v), L = normalize(vec3(-.45, .75, .55)); float d = max(dot(N, V), 0.), f = pow(1. - d, 2.2), h = pow(max(dot(N, normalize(L + V)), 0.), 90.), c = pow(max(dot(N, normalize(vec3(.5, -.75, .45))), 0.), 5.); vec3 col = vec3(.02, .05, .12) * (1. - c) + vec3(.55, .8, 1.) * (c * .75 + f * .35) + vec3(1., .95, .85) * h * 3.; gl_FragColor = vec4(col, clamp(.1 + f * .5 + c * .45 + h, 0., 1.)); }' });
