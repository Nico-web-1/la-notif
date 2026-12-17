// Cœurs brillants, cœurs robots, pions, cartes de profil, pompe à pièces (fête foraine des cœurs mécaniques).
import { THREE, mat, mesh, slab, canvasTexture, rng, sign } from '/engine/studio/index.js';
import { sdfMesh } from '/engine/studio/sdf.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = { corail: '#ff4f6d', rose: '#ff7fb0', turquoise: '#12bfc4', jaune: '#ffc61a', violet: '#7b4dff', blanc: '#fff6ea', orange: '#ff8a1f' };
export const laque = (c, r = 0.2) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.17 });
export const chrome = (c = '#cfe9ee', r = 0.22) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r, clearcoat: 0.4 });
export const cyl = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);

// ---------- cœur dodu (1 de large, ~0,97 de haut, centré) ----------
const K = 2.28, champ = (x, y, z) => { x *= K; y *= K; z *= K; const a = x * x + 2.25 * z * z + y * y - 1, f = a - Math.cbrt(x * x + 0.1125 * z * z) * y; return f / K / 2; };
const geos = new Map();
export const geoCoeur = (res = 84) => geos.get(res) ?? geos.set(res, sdfMesh(champ, [[-0.54, -0.48, -0.34], [0.54, 0.58, 0.34]], res)).get(res);
/** profondeur de la surface (avant) au point (x, y) */
export const surf = (x, y) => { let a = 0, b = 0.4; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; champ(x, y, m) < 0 ? a = m : b = m; } return a; };
const pose = (o, x, y, s = 1, d = 0) => { o.position.set(x, y, s * (surf(x, y) + d)); const e = 0.01, z = surf(x, y); const n = V(-(surf(x + e, y) - z) / e, -(surf(x, y + e) - z) / e, 1).normalize(); if (s < 0) n.z *= -1; o.quaternion.setFromUnitVectors(V(0, 0, 1), n); return o; };
export function visage({ bouche = 'sourire' } = {}) {
  const g = new THREE.Group(), noir = laque('#2a0d1e', 0.05), bl = mat.light('#ffffff', 1.3), joue = new THREE.MeshStandardMaterial({ color: '#ffb0c4', roughness: 0.7 });
  g.userData.yeux = [];
  for (const s of [-1, 1]) {
    const o = new THREE.Group(), b = mesh(new THREE.SphereGeometry(0.052, 28, 20), noir); b.scale.set(1, 1.3, 0.5);
    o.add(b, mesh(new THREE.SphereGeometry(0.016, 12, 8), bl, [0.016, 0.026, 0.025], false)); pose(o, s * 0.145, 0.13); g.add(o); g.userData.yeux.push(o);
    const j = mesh(new THREE.SphereGeometry(0.045, 20, 12), joue, [0, 0, 0], false); j.scale.set(1.2, 0.75, 0.18); g.add(pose(j, s * 0.25, 0.03));
  }
  const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1, x = u * 0.075, y = bouche === 'sourire' ? 0.02 + u * u * 0.045 : 0.0 - u * u * 0.04; return V(x, y, surf(x, y) + 0.004); });
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0115, 10), noir)); return g;
}
export function coeur({ c = C.corail, res = 84, bouche, face = true, r = 0.18 } = {}) {
  const g = new THREE.Group(), m = laque(c, r); g.add(mesh(geoCoeur(res), m)); if (face) { const v = visage({ bouche }); g.add(v); g.userData.visage = v; } g.userData.m = m; return g;
}
export function engrenage(r = 0.12, n = 12, e = 0.04, c = C.jaune) {
  const s = new THREE.Shape(); for (let i = 0; i < n; i++) for (const [k, q] of [[0, 0.8], [0.22, 1], [0.5, 1], [0.72, 0.8]]) { const a = (i + k) / n * 6.28319; s[i || k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * q, Math.sin(a) * r * q); } s.closePath();
  for (let i = 0; i < 5; i++) { const h = new THREE.Path(), a = i / 5 * 6.28319; h.absarc(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, r * 0.15, 0, 6.283, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelThickness: e * 0.14, bevelSize: e * 0.14, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -e / 2);
  const o = new THREE.Group(); o.add(mesh(g, chrome(c, 0.28)), mesh(cyl(r * 0.2, e * 1.8, 24).rotateX(Math.PI / 2), chrome('#ffffff', 0.2))); return o;
}
/** cœur robot : tôle turquoise, yeux à diodes, engrenages. tick(t), userData.feu(0..1) */
export function robot({ c = '#22c9cf', res = 70, oeil = '#eaffff' } = {}) {
  const g = new THREE.Group(), tole = chrome(c, 0.3), lum = mat.light(oeil, 3), cadre = chrome('#ffffff', 0.2), noir = laque('#123a52', 0.25);
  const b = mesh(geoCoeur(res), tole); b.scale.setScalar(0.9); g.add(b);
  const yeux = []; for (const s of [-1, 1]) { const o = new THREE.Group(); const d = mesh(cyl(0.062, 0.02).rotateX(Math.PI / 2), lum, [0, 0, 0.03], false); o.add(mesh(cyl(0.088, 0.05).rotateX(Math.PI / 2), noir), mesh(new THREE.TorusGeometry(0.086, 0.014, 12, 40), cadre, [0, 0, 0.026]), d, mesh(cyl(0.024, 0.02).rotateX(Math.PI / 2), noir, [0, 0, 0.036], false)); o.position.set(s * 0.145, 0.12, 0.262); o.rotation.y = s * 0.16; g.add(o); yeux.push(o); }
  const gr = mesh(slab(0.2, 0.085, 0.03, 0.02), noir, [0, -0.05, 0.262]); gr.rotation.x = 0.22; g.add(gr); for (let i = 0; i < 5; i++) { const d = mesh(slab(0.022, 0.055, 0.012, 0.006), lum, [(i - 2) * 0.034, 0, 0.018], false); gr.add(d); }
  for (const [x, y] of [[-0.33, 0.2], [0.33, 0.2], [-0.2, -0.16], [0.2, -0.16], [0, -0.3]]) { const v = mesh(new THREE.SphereGeometry(0.016, 14, 10), cadre); v.position.set(x * 0.9, y * 0.9, surf(x, y) * 0.9); g.add(v); }
  const E = [[-0.46, 0.13, 0, 0.13, 1], [0.46, 0.13, 0, 0.13, -1], [-0.3, -0.2, 0.02, 0.09, -1.5], [0.3, -0.2, 0.02, 0.09, 1.5]].map(([x, y, z, r, v]) => { const e = engrenage(r, 11, 0.05); e.position.set(x, y, z); g.add(e); return { e, v }; });
  g.add(mesh(cyl(0.01, 0.2, 12), cadre, [0, 0.46, 0])); const bulbe = mesh(new THREE.SphereGeometry(0.04, 24, 16), mat.light(C.corail, 2), [0, 0.57, 0], false); g.add(bulbe);
  g.userData = { yeux, lum, feu: (k) => (lum.emissiveIntensity = 0.15 + 3 * k), tick: (t) => { E.forEach(({ e, v }) => (e.rotation.z = v * t * 2.2)); bulbe.material.emissiveIntensity = 1 + 2.5 * Math.max(0, Math.sin(t * 11)); } }; return g;
}
/** clé de remontoir, axe +z */
export function cle(c = C.jaune) { const g = new THREE.Group(), m = chrome(c, 0.25); g.add(mesh(cyl(0.03, 0.2, 20).rotateX(Math.PI / 2), m, [0, 0, 0.08])); for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.075, 0.026, 14, 36), m, [s * 0.09, 0, 0.19])); return g; }

/** éclats épais du cœur : [{ geo, c, points }] */
export function eclats(N = 34, e = 0.03, res = 60, graine = 77) {
  const G = geoCoeur(res), P = G.attributes.position, Nn = G.attributes.normal, I = G.index.array, R = rng(graine), S = []; R();
  let essais = 0; while (S.length < N && essais++ < 9000) { const i = Math.floor(R() * P.count), v = V(P.getX(i), P.getY(i), P.getZ(i)); if (S.every((q) => q.distanceTo(v) > 0.13)) S.push(v); }
  const lots = S.map(() => []), h = Math.hypot, w = (x, y, z) => [x + 0.012 * Math.sin(y * 61 + z * 37), y + 0.012 * Math.sin(z * 59 + x * 33), z + 0.012 * Math.sin(x * 63 + y * 39)];
  for (let i = 0; i < I.length; i += 3) { let c = [0, 0, 0]; for (let j = 0; j < 3; j++) { c[0] += P.getX(I[i + j]) / 3; c[1] += P.getY(I[i + j]) / 3; c[2] += P.getZ(I[i + j]) / 3; } c = w(...c); let b = 0, bd = 9; S.forEach((s, k) => { const d = h(s.x - c[0], s.y - c[1], s.z - c[2]); if (d < bd) { bd = d; b = k; } }); lots[b].push(I[i], I[i + 1], I[i + 2]); }
  return lots.filter((l) => l.length > 30).map((l) => {
    const ids = [...new Set(l)], c = V(0, 0, 0); ids.forEach((i) => c.add(V(P.getX(i), P.getY(i), P.getZ(i)))); c.divideScalar(ids.length);
    const o = (i) => [P.getX(i) - c.x, P.getY(i) - c.y, P.getZ(i) - c.z], n = (i) => [Nn.getX(i), Nn.getY(i), Nn.getZ(i)], inn = (i) => o(i).map((v, k) => v - n(i)[k] * e);
    const pos = [], nor = [], bord = new Map(), tri = (a, b, d, x, y, z) => { pos.push(...a, ...b, ...d); nor.push(...x, ...y, ...z); };
    for (let i = 0; i < l.length; i += 3) { const [a, b, d] = [l[i], l[i + 1], l[i + 2]]; tri(o(a), o(b), o(d), n(a), n(b), n(d)); for (const [p, q] of [[a, b], [b, d], [d, a]]) { const k = q + '_' + p; if (bord.has(k)) bord.delete(k); else bord.set(p + '_' + q, [p, q]); } }
    const dehors = pos.length / 3; for (let i = 0; i < l.length; i += 3) { const [a, b, d] = [l[i], l[i + 1], l[i + 2]], m = (q) => n(q).map((v) => -v); tri(inn(a), inn(d), inn(b), m(a), m(d), m(b)); }
    for (const [p, q] of bord.values()) { const a = V(...o(p)).normalize().toArray(), b = V(...o(q)).normalize().toArray(); tri(o(p), inn(p), o(q), a, a, b); tri(o(q), inn(p), inn(q), b, a, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.addGroup(0, dehors, 0); g.addGroup(dehors, pos.length / 3 - dehors, 1);
    const pts = []; ids.forEach((i, k) => { if (k % 5 === 0) pts.push(...o(i), ...inn(i)); }); return { geo: g, c: c.toArray(), points: pts };
  });
}
export const matsEclat = (c = C.corail, d = '#ffd0da') => [Object.assign(laque(c, 0.2), { side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ color: d, roughness: 0.6, side: THREE.DoubleSide })];

// ---------- inscriptions ----------
export const txt = (g, s, x, y, px, c = '#fff', w = 480, gras = 900) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${gras} ${px}px M`; g.fillText(s, x, y, w); };
export const coeur2d = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r * 0.95); g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.15, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.95); g.fill(); };
export const plaque = (s, w, h, { fond = C.blanc, encre = '#c81e4a', taille = 0.66, color = C.jaune, depth = 0.06, lit = 0 } = {}) => sign(w, h, (g, t, W, H) => { g.fillStyle = fond; g.fillRect(0, 0, W, H); txt(g, typeof s === 'function' ? s(t) : s, W / 2, H * 0.54, H * taille, encre, W * 0.9); }, { depth, color, lit });
export const bulleGeo = () => { const s = new THREE.Shape(); s.moveTo(-0.3, -0.18); s.lineTo(-0.34, -0.36); s.lineTo(-0.1, -0.2); s.lineTo(0.26, -0.2); s.quadraticCurveTo(0.42, -0.2, 0.42, -0.04); s.lineTo(0.42, 0.1); s.quadraticCurveTo(0.42, 0.26, 0.26, 0.26); s.lineTo(-0.26, 0.26); s.quadraticCurveTo(-0.42, 0.26, -0.42, 0.1); s.lineTo(-0.42, -0.04); s.quadraticCurveTo(-0.42, -0.14, -0.3, -0.18); for (const x of [-0.18, 0, 0.18]) { const h = new THREE.Path(); h.absarc(x, 0.03, 0.05, 0, 6.283, true); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 8 }); };
/** texture de carte de profil : silhouette sans visage */
export const carteTex = (a, b, ton) => canvasTexture(256, 360, (g) => { const l = g.createLinearGradient(0, 0, 0, 360); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, 256, 360); g.fillStyle = ton; g.beginPath(); g.arc(128, 135, 52, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 285, 88, 88, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(0, 284, 256, 76); coeur2d(g, 212, 320, 20, C.corail); g.fillStyle = '#d9c7d6'; g.beginPath(); g.roundRect(22, 304, 110, 14, 7); g.fill(); g.beginPath(); g.roundRect(22, 328, 76, 12, 6); g.fill(); });
