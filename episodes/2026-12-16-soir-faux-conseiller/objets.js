// Objets du « Combiné rouge » : tirelire de porcelaine (entière, en éclats, réparée à l'or), combiné, cordon, marteau, façade, hémicycle, balance…
import { THREE, mat, mesh, slab, canvasTexture, rng, clamp } from '/engine/studio/index.js';
import { sdfMesh, smin, smax, capsule, ellipsoid } from '/engine/studio/sdf.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const nu = (g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.groups = []; return g; };
export const colle = (l) => mergeGeometries(l.map(nu));
export const cyl = (r, h, n = 36, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
export const boite = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const tour = (pts, n = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
export const C = { rose: '#f58fa6', rouge: '#d3101c', or: '#e3a83a', marbre: '#ece7da', vert: '#0e5a43', bleu: '#123a9c' };
export const or = (r = 0.24, c = C.or) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r, clearcoat: 0.3, clearcoatRoughness: 0.2 });
export const laque = (c, r = 0.16) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.06 });

// ---------- tirelire (regarde +z, pattes sur y=0, ~1,1 de haut) ----------
const { hypot, abs } = Math;
const oreille = (x, y, z) => { const u = abs(x) - 0.215, v = y - 1.0, w = z - 0.4, a = u * 0.9 - v * 0.42, b = u * 0.42 + v * 0.9; return smax(ellipsoid(a, b, w, [0, 0, 0], [0.105, 0.15, 0.05]), -ellipsoid(a, b, w, [0, 0.0, 0.05], [0.07, 0.11, 0.035]), 0.02); };
const cochon = (x, y, z) => {
  let d = ellipsoid(x, y, z, [0, 0.62, -0.04], [0.47, 0.43, 0.58]);
  d = smin(d, ellipsoid(x, y, z, [0, 0.73, 0.4], [0.33, 0.31, 0.29]), 0.16);
  d = smin(d, capsule(x, y, z, [0, 0.68, 0.62], [0, 0.68, 0.74], 0.13, 0.135), 0.07);
  d = smin(d, oreille(x, y, z), 0.05);
  for (const zz of [0.3, -0.36]) d = smin(d, capsule(abs(x), y, z, [0.25, 0.09, zz], [0.24, 0.36, zz * 0.95], 0.115, 0.14), 0.08);
  d = smax(d, -y + 0.004, 0.03); d = smax(d, z - 0.85, 0.02);
  for (const s of [-1, 1]) d = smax(d, -ellipsoid(x, y, z, [s * 0.05, 0.69, 0.86], [0.022, 0.036, 0.05]), 0.01);
  return smax(d, -(Math.max(abs(x) - 0.022, abs(z + 0.04) - 0.17, 0.9 - y)), 0.012);
};
let corpsGeo; export const geoCochon = () => corpsGeo ??= sdfMesh(cochon, [[-0.6, -0.02, -0.72], [0.6, 1.24, 0.94]], 120);
const N = 26;
let graines; const lesGraines = () => graines ??= (() => { const p = geoCochon().attributes.position, R = rng(77), l = []; R(); while (l.length < N) { const i = Math.floor(R() * p.count), v = V(p.getX(i), p.getY(i), p.getZ(i)); if (l.every((q) => q.distanceTo(v) > 0.21) || R() > 0.995) l.push(v); } return l; })();
const porcelaine = () => new THREE.MeshPhysicalMaterial({ color: C.rose, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.3, sheenColor: new THREE.Color('#ffd0d8') });
/** fissures le long des cassures : or (kintsugi) ou sombres. u.k.value = 0..1 largeur */
function fissures(m, couleur, metal, k = 1) {
  const u = { g: { value: lesGraines() }, k: { value: k }, fc: { value: new THREE.Color(couleur) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { gr: u.g, kf: u.k, fc: u.fc });
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 lp;\nvoid main() {\n lp = position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec3 gr[${N}]; uniform float kf; uniform vec3 fc; varying vec3 lp;
      float fend(){ vec3 p = lp + .018 * vec3(sin(lp.y * 31. + lp.z * 17.), sin(lp.z * 29. + lp.x * 13.), sin(lp.x * 33. + lp.y * 19.)) + .007 * sin(lp.zxy * 83.); float a = 9., b = 9.; for (int i = 0; i < ${N}; i++) { float d = distance(p, gr[i]); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return 1. - smoothstep(.016 * kf, .024 * kf, b - a); }
      void main() { float fz = kf > 0.01 ? fend() : 0.;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, fc, fz);')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, ${metal.toFixed(1)}, fz);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += fc * fz * ${(metal * 0.35).toFixed(2)};`);
  };
  m.customProgramCacheKey = () => 'fiss' + metal; m.userData.u = u; return m;
}
function visage() {
  const g = new THREE.Group(), noir = laque('#140a0c', 0.05), blanc = mat.light('#ffffff', 1.4);
  for (const s of [-1, 1]) { const o = mesh(new THREE.SphereGeometry(0.042, 28, 20), noir, [s * 0.135, 0.83, 0.645]); o.scale.z = 0.6; g.add(o, mesh(new THREE.SphereGeometry(0.011, 12, 8), blanc, [s * 0.135 + 0.013, 0.846, 0.669], false)); }
  const c = new THREE.CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => { const a = i * 0.52; return V(Math.cos(a) * 0.055, 0.72 + Math.sin(a) * 0.055, -0.6 - i * 0.008); }));
  return { g, queue: new THREE.TubeGeometry(c, 70, 0.021, 12) };
}
/** etat : 'neuf' | 'recolle' (fissures sombres) | 'or' */
export function tirelire(etat = 'neuf') {
  const g = new THREE.Group(), m = porcelaine(), v = visage(); if (etat === 'recolle') fissures(m, '#2a0d12', 0, 0.75); if (etat === 'or') fissures(m, '#ffb52e', 1, 1.15);
  g.add(mesh(geoCochon(), m), mesh(v.queue, porcelaine()), v.g); g.userData.m = m; return g;
}
/** éclats épais de la même tirelire : [{ geo (centrée), c, points }] */
export function eclats() {
  const G = geoCochon(), P = G.attributes.position, Nn = G.attributes.normal, I = G.index.array, S = lesGraines(), lots = S.map(() => []), e = 0.045;
  const wob = (x, y, z) => [x + 0.018 * Math.sin(y * 31 + z * 17), y + 0.018 * Math.sin(z * 29 + x * 13), z + 0.018 * Math.sin(x * 33 + y * 19)];
  for (let i = 0; i < I.length; i += 3) {
    let c = [0, 0, 0]; for (let j = 0; j < 3; j++) { c[0] += P.getX(I[i + j]) / 3; c[1] += P.getY(I[i + j]) / 3; c[2] += P.getZ(I[i + j]) / 3; } c = wob(...c);
    let b = 0, bd = 9; S.forEach((s, k) => { const d = hypot(s.x - c[0], s.y - c[1], s.z - c[2]); if (d < bd) { bd = d; b = k; } }); lots[b].push(I[i], I[i + 1], I[i + 2]);
  }
  return lots.filter((l) => l.length > 30).map((l) => {
    const ids = [...new Set(l)], c = V(0, 0, 0); ids.forEach((i) => c.add(V(P.getX(i), P.getY(i), P.getZ(i)))); c.divideScalar(ids.length);
    const o = (i) => [P.getX(i) - c.x, P.getY(i) - c.y, P.getZ(i) - c.z], n = (i) => [Nn.getX(i), Nn.getY(i), Nn.getZ(i)], inn = (i) => o(i).map((v, k) => v - n(i)[k] * e);
    const pos = [], nor = [], bord = new Map(), tri = (a, b, d, x, y, z) => { pos.push(...a, ...b, ...d); nor.push(...x, ...y, ...z); };
    for (let i = 0; i < l.length; i += 3) { const [a, b, d] = [l[i], l[i + 1], l[i + 2]]; tri(o(a), o(b), o(d), n(a), n(b), n(d)); for (const [p, q] of [[a, b], [b, d], [d, a]]) { const k = q + '_' + p; if (bord.has(k)) bord.delete(k); else bord.set(p + '_' + q, [p, q]); } }
    const dehors = pos.length / 3;
    for (let i = 0; i < l.length; i += 3) { const [a, b, d] = [l[i], l[i + 1], l[i + 2]], m = (q) => n(q).map((v) => -v); tri(inn(a), inn(d), inn(b), m(a), m(d), m(b)); }
    for (const [p, q] of bord.values()) { const a = V(...o(p)), b = V(...o(q)), r = (w, i) => w.clone().addScaledVector(V(...n(i)), -w.dot(V(...n(i)))).normalize().toArray(), k = r(a, p), m = r(b, q); tri(o(p), inn(p), o(q), k, k, m); tri(o(q), inn(p), inn(q), m, k, m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.addGroup(0, dehors, 0); g.addGroup(dehors, pos.length / 3 - dehors, 1);
    const pts = []; ids.forEach((i, k) => { if (k % 7 === 0) pts.push(...o(i), ...inn(i)); });
    return { geo: g, c: c.toArray(), points: new Float32Array(pts) };
  });
}
export const matsEclat = () => [Object.assign(porcelaine(), { side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ color: '#f7e7e2', roughness: 0.75, side: THREE.DoubleSide })];

// ---------- combiné rouge (axe x, creux vers -y, ~1,7 de long) ----------
let combGeo, trous;
const tasse = (x, y, z, cx) => { const q = hypot(x - cx, z) - 0.25, w = abs(y + 0.06) - 0.1; return Math.min(Math.max(q, w), 0) + hypot(Math.max(q, 0), Math.max(w, 0)) - 0.045; };
const fComb = (x, y, z) => { const a = abs(x); const D2 = (u) => (a - u) ** 2 + (y - 0.32 + 0.6 * u * u) ** 2; let lo = 0, hi = 0.63; for (let i = 0; i < 16; i++) { const m1 = lo + (hi - lo) * 0.38, m2 = lo + (hi - lo) * 0.62; if (D2(m1) < D2(m2)) hi = m2; else lo = m1; } const u = (lo + hi) / 2; let d = Math.sqrt(D2(u) + z * z) - 0.095 - 0.07 * u * u; return smin(d, tasse(a, y, z, 0.64), 0.07); };
export function combine({ lampe = 4, couleur = C.rouge } = {}) {
  combGeo ??= sdfMesh(fComb, [[-1, -0.26, -0.34], [1, 0.48, 0.34]], 130);
  trous ??= canvasTexture(256, 256, (g) => { g.fillStyle = '#1a0506'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#000'; for (let r = 0; r < 5; r++) for (let i = 0; i < Math.max(1, r * 7); i++) { const a = (i / Math.max(1, r * 7)) * 6.2832; g.beginPath(); g.arc(128 + Math.cos(a) * r * 24, 128 + Math.sin(a) * r * 24, 8, 0, 7); g.fill(); } });
  const g = new THREE.Group(), l = mat.light('#ff3020', lampe); g.add(mesh(combGeo, laque(couleur, 0.14)));
  for (const s of [-1, 1]) { const d = mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshStandardMaterial({ map: trous, roughness: 0.4 }), [s * 0.64, -0.208, 0], false); d.rotation.x = Math.PI / 2; g.add(d, mesh(new THREE.TorusGeometry(0.272, 0.016, 10, 60).rotateX(Math.PI / 2), or(0.2), [s * 0.64, -0.12, 0])); }
  const led = mesh(new THREE.SphereGeometry(0.045, 20, 14), l, [0, 0.4, 0], false); g.add(led); g.userData.lampe = l; return g;
}
/** cordon spiralé droit le long de +y */
export function cordon(h = 5, tours = 60, r = 0.07, e = 0.024) {
  class H extends THREE.Curve { getPoint(u, o = V(0, 0, 0)) { const a = u * tours * 6.28319; return o.set(Math.cos(a) * r, u * h, Math.sin(a) * r); } }
  return mesh(new THREE.TubeGeometry(new H(), tours * 14, e, 7), laque('#8c0b14', 0.3));
}
/** combiné pendu : origine = point d'accroche, le combiné est `l` plus bas, vertical */
export function pendu(l = 5, o = {}) { const g = new THREE.Group(), c = combine(o); c.rotation.z = Math.PI / 2; c.position.set(0.1, -l, 0); const k = cordon(l - 0.85, Math.round((l - 0.85) * 13)); k.position.y = -l + 0.85; g.add(c, k); g.userData = { c, lampe: c.userData.lampe }; return g; }

// ---------- petits objets ----------
export const etoile = (R = 1, d = 0.2) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.39 : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: R * 0.05, bevelThickness: R * 0.05, bevelSegments: 2 }).translate(0, 0, -d / 2); };
/** marteau de juge : frappe en (0,0,0), manche vers +x ; pivot au bout du manche */
export function marteau() {
  const g = new THREE.Group(), tete = new THREE.Group(), p = [[0, -0.62], [0.36, -0.62], [0.42, -0.58], [0.42, -0.42], [0.36, -0.38], [0.36, -0.2], [0.32, -0.16], [0.32, 0.16], [0.36, 0.2], [0.36, 0.38], [0.42, 0.42], [0.42, 0.58], [0.36, 0.62], [0, 0.62]];
  tete.add(mesh(tour(p), laque(C.bleu, 0.2)), mesh(new THREE.TorusGeometry(0.335, 0.035, 14, 60).rotateX(Math.PI / 2), or(), [0, 0.12, 0]), mesh(new THREE.TorusGeometry(0.335, 0.035, 14, 60).rotateX(Math.PI / 2), or(), [0, -0.12, 0]));
  const e = etoile(0.085, 0.02); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28319, m = mesh(e, or(0.2), [Math.sin(a) * 0.33, 0, Math.cos(a) * 0.33]); m.rotation.y = a; m.scale.setScalar(0.9); tete.add(m); }
  const m = mesh(tour([[0, 0], [0.07, 0], [0.065, 0.3], [0.05, 1.2], [0.075, 2.2], [0.09, 2.5], [0, 2.56]], 32), laque(C.bleu, 0.25)); m.rotation.z = -Math.PI / 2; m.position.x = 0.3;
  tete.position.set(-2.8, 0.62, 0); m.position.set(-2.5, 0.62, 0); g.add(tete, m); return g; // origine au bout du manche
}
export const pilier = (h = 3, r = 0.26) => { const l = [cyl(r * 0.86, h - 0.5, 40, r)]; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28319; l.push(cyl(r * 0.11, h - 0.5, 8).translate(Math.cos(a) * r * 0.93, 0, Math.sin(a) * r * 0.93)); } l.push(boite(r * 2.7, 0.14, r * 2.7, 0, -h / 2 + 0.07), tour([[0, 0], [r * 1.25, 0], [r * 1.3, 0.05], [r * 1.05, 0.14]]).translate(0, -h / 2 + 0.13, 0), boite(r * 2.7, 0.14, r * 2.7, 0, h / 2 - 0.07), tour([[r * 0.9, -0.12], [r * 1.25, 0], [0, 0]]).translate(0, h / 2 - 0.13, 0)); return colle(l); };
let mb; export const marbre = (c = C.marbre, rep = 1) => { mb ??= canvasTexture(512, 512, (g) => { const R = rng(12); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(70,80,78,${0.05 + R() * 0.22})`; g.lineWidth = 0.6 + R() * 3; let x = R() * 512, y = -10; g.beginPath(); g.moveTo(x, y); while (y < 530) { x += (R() - 0.42) * 46; y += 12 + R() * 26; g.lineTo(x, y); } g.stroke(); } }); return new THREE.MeshPhysicalMaterial({ color: c, map: mb, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.15 }); };
export const texte = (w, h, f) => canvasTexture(w, h, (g, t) => { g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, t); });
/** plaque gravée en laiton */
export function plaque(txt, w, h, { fond = '#d9a441', encre = '#241703', taille = 0.62, d = 0.05, police = 'M' } = {}) {
  const px = 1024, py = Math.round(px * h / w), g = new THREE.Group();
  const t = texte(px, py, (c) => { c.fillStyle = fond; c.fillRect(0, 0, px, py); c.strokeStyle = encre; c.lineWidth = 8; c.globalAlpha = 0.55; c.strokeRect(22, 22, px - 44, py - 44); c.globalAlpha = 1; c.fillStyle = encre; const L = txt.split('\n'); c.font = `900 ${(py / L.length) * taille}px ${police}`; L.forEach((l, i) => c.fillText(l, px / 2, py * (i + 0.53) / L.length, px * 0.86)); });
  g.add(mesh(slab(w, h, d, Math.min(w, h) * 0.06), or(0.3)), mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.92), new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.25 }), [0, 0, d / 2 + 0.004], false)); return g;
}
/** poids de balance cylindrique à anneau, inscription en façade (+z) */
export function poids(txt, { r = 0.5, h = 0.72, fond = '#d9a441', encre = '#241703', m = or(0.28) } = {}) {
  const g = new THREE.Group(); g.add(mesh(tour([[0, 0], [r * 0.94, 0], [r, 0.05], [r, h - 0.08], [r * 0.92, h], [r * 0.35, h + 0.03], [r * 0.2, h + 0.14], [r * 0.28, h + 0.24], [0, h + 0.3]]), m));
  const t = texte(1024, 512, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 1024, 512); c.fillStyle = encre; const L = txt.split('\n'); c.font = `900 ${L.length > 1 ? 190 : 230}px M`; L.forEach((l, i) => c.fillText(l, 512, 512 * (i + 0.5) / L.length + 8, 930)); });
  const a = 1.9, s = mesh(new THREE.CylinderGeometry(r + 0.008, r + 0.008, h * 0.72, 48, 1, true, -a / 2, a), new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.2 }), [0, h * 0.48, 0], false); g.add(s); return g;
}
export const hullPiece = (r, e) => { const l = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28319; l.push(Math.cos(a) * r, e / 2, Math.sin(a) * r, Math.cos(a) * r, -e / 2, Math.sin(a) * r); } return new Float32Array(l); };
