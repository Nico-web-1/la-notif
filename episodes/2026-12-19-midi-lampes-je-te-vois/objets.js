// « Les lampes ont des yeux » : ampoules-yeux à paupières, haie de lumières, maisons à toit qui saute, clé géante, bouilloire de verre, tuyau, nains de jardin.
import { THREE, mat, mesh, slab, canvasTexture, rng, clamp, sign } from '/engine/studio/index.js';
import { swarm, sparks } from '/engine/studio/fx.js';
import { laque, sucre, chrome, cyl, tour, boule, semis, txt, plaque } from '../2026-12-18-soir-ia-te-largue/objets.js';
export { laque, sucre, chrome, cyl, tour, boule, semis, txt, plaque };
const S = Math.sin, PI = Math.PI;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = { turq: '#14c4bd', soleil: '#ffc61f', corail: '#ff5a4f', violet: '#7a48ea', ciel: '#39b4f2', rose: '#ff86ae', creme: '#fff4dd', vert: '#1fb56c', orange: '#ff9330' };
export const hz = (i) => { const x = S(i * 12.9898 + 4.137) * 43758.5453, q = rng(Math.floor((x - Math.floor(x)) * 2.1e9) + 1); q(); return q; };
const or = () => new THREE.MeshPhysicalMaterial({ color: '#ffbe2e', metalness: 0.5, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#ff9a00', emissiveIntensity: 0.12 });
export { or };

// ---------- œil ----------
const cap = (r, a, n = 40) => new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.4)), 0, PI * 2, 0, a).rotateX(PI / 2);
const irisTex = (c) => canvasTexture(512, 128, (g) => { const R = rng(91), k = new THREE.Color(c), f = (m) => '#' + k.clone().lerp(new THREE.Color(m > 0 ? '#ffffff' : '#10205a'), Math.abs(m)).getHexString(); g.fillStyle = c; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 260; i++) { g.fillStyle = f(R() * 0.9 - 0.45); g.globalAlpha = 0.5; g.fillRect(R() * 512, 0, 1 + R() * 3, 128); } g.globalAlpha = 1; g.fillStyle = f(-0.55); g.fillRect(0, 0, 512, 12); });
/** ampoule-œil (rayon 1, regard vers +z). userData : ouvre 0..1, regard [lacet, tangage], pupille */
export function oeil({ c = C.corail, iris = C.turq, culot = 1, r = 0.5 } = {}) {
  const g = new THREE.Group(), E = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(E); b.scale.setScalar(r);
  E.add(mesh(boule(1, 56), new THREE.MeshPhysicalMaterial({ color: '#fffaf0', roughness: 0.12, clearcoat: 1, emissive: '#fff0c8', emissiveIntensity: 0.25 })));
  E.add(mesh(cap(1.006, 0.62), new THREE.MeshPhysicalMaterial({ map: irisTex(iris), roughness: 0.15, clearcoat: 1 }), [0, 0, 0], false));
  const pu = mesh(cap(1.014, 0.3), new THREE.MeshStandardMaterial({ color: '#1a0f3a', roughness: 0.7, envMapIntensity: 0.3 }), [0, 0, 0], false); E.add(pu);
  const bl = new THREE.MeshBasicMaterial({ color: '#ffffff' }), h1 = mesh(cap(1.022, 0.1, 20), bl, [0, 0, 0], false), h2 = mesh(cap(1.022, 0.05, 16), bl, [0, 0, 0], false); h1.rotation.set(-0.27, 0.24, 0); h2.rotation.set(0.22, -0.2, 0); b.add(h1, h2);
  const pm = Object.assign(laque(c, 0.2), { side: THREE.DoubleSide }), demi = (q, k) => { const s = new THREE.SphereGeometry(k, 56, 24, 0, PI * 2, 0, PI / 2); const m = mesh(s, pm), o = new THREE.Group(); if (q < 0) m.rotation.x = PI; o.add(m); const ou = mesh(new THREE.TorusGeometry(k, 0.035, 10, 72).rotateX(PI / 2), pm); o.add(ou); b.add(o); return o; };
  const H = demi(1, 1.05), B = demi(-1, 1.065);
  if (culot) { const d = culot > 0 ? -1 : 1, m = chrome('#ffd98a', 0.22), k = new THREE.Group(); const pts = [[0, 0], [0.62, 0.1], [0.62, 0.3]]; for (let i = 0; i < 4; i++) pts.push([0.55, 0.36 + i * 0.15], [0.63, 0.43 + i * 0.15]); pts.push([0.5, 0.98], [0.22, 1.1], [0, 1.1]); k.add(mesh(tour(pts, 48), Object.assign(m, { side: THREE.DoubleSide }))); k.scale.y = d; k.position.y = d * 0.85; b.add(k); }
  const u = g.userData; Object.assign(u, { ouvre: 1, regard: [0, 0], pupille: 1, clin: true, phase: 0, corps: b });
  u.tick = (t) => { const c0 = u.clin && ((t + u.phase) % 2.9) < 0.12 ? 0.1 : 1, o = u.ouvre * c0; H.rotation.x = -1.02 * o + 0.02; B.rotation.x = 0.78 * o - 0.02; E.rotation.set(u.regard[1], u.regard[0], 0); h1.visible = h2.visible = o > 0.35; h1.rotation.set(-0.27 + u.regard[1] * 0.8, 0.24 + u.regard[0] * 0.8, 0); h2.rotation.set(0.22 + u.regard[1] * 0.8, -0.2 + u.regard[0] * 0.8, 0); pu.scale.set(1, 1, 1); const p = u.pupille; pu.geometry.parameters; pu.scale.set(p, p, Math.sqrt(Math.max(0, 1.03 - (p * 0.29) ** 2)) / Math.sqrt(1 - 0.0841)); };
  u.tick(0.5); return g;
}
/** foule d'yeux : place(i) → { p, s, c } ; ouvre(i, t) 0..1 ; regard commun vers +z */
export function foule(n, place, ouvre, pal = [C.corail, C.soleil, C.turq, C.violet, C.rose]) {
  const P = Array.from({ length: n }, (_, i) => place(i)), g = new THREE.Group();
  const part = (geo, m, f) => { const o = swarm(geo, m, n, (i, t, q) => { const a = P[i]; q.position.set(...a.p); q.position.y += 0.35 * a.s * saut(ouvre(i, t)); q.rotation.set(a.rx ?? 0, a.ry ?? 0, 0, 'YXZ'); q.scale.setScalar(a.s); f?.(i, t, q); }); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const saut = (k) => 4 * k * (1 - k), L = [part(boule(1, 22), laque('#fffaf0', 0.12)), part(cap(1.01, 0.62, 20), laque(C.turq, 0.15)), part(cap(1.025, 0.32, 16), new THREE.MeshStandardMaterial({ color: '#1a0f3a', roughness: 0.7, envMapIntensity: 0.3 })), part(cap(1.04, 0.1, 8).rotateX(-0.25).rotateY(0.22), new THREE.MeshBasicMaterial({ color: '#fff' }))];
  const pau = (q, k) => { const s = new THREE.SphereGeometry(k, 22, 9, 0, PI * 2, 0, PI / 2); if (q < 0) s.rotateX(PI); const o = part(s, Object.assign(laque('#ffffff', 0.2), { side: THREE.DoubleSide }), (i, t, o) => { const e = ouvre(i, t); o.rotation.x += q > 0 ? -1.0 * e : 0.75 * e; }); P.forEach((a, i) => o.setColorAt(i, new THREE.Color(a.c ?? pal[i % pal.length]))); return o; }; L.push(pau(1, 1.06), pau(-1, 1.075));
  g.userData.tick = (t) => L.forEach((o) => o.userData.tick(t)); return g;
}
export function lampadaire(o = {}, h = 1.2) { const g = new THREE.Group(), e = oeil({ r: 0.42, culot: 1, ...o }); e.position.y = h + 0.5; g.add(e, mesh(tour([[0, 0], [0.3, 0], [0.3, 0.06], [0.16, 0.14], [0.07, 0.3], [0.07, h - 0.45], [0.13, h - 0.38], [0.3, h - 0.18], [0.33, h - 0.05], [0.28, h - 0.05], [0, h - 0.3]], 40), laque(C.violet, 0.25))); g.userData = e.userData; return g; }

// ---------- haie et lumières ----------
export function haie(w, h, d = 1.2, { n = 2600, graine = 1, y0 = 0 } = {}) {
  const g = new THREE.Group(), pal = ['#12a565', '#1cbc74', '#0f955b', '#2fcf82'], L = []; g.add(mesh(slab(w, h, d, 0.35, 0.15), sucre('#0d8a54', 0.9), [0, y0 + h / 2, 0]));
  for (let i = 0; i < n; i++) { const H = hz(i + graine * 777), k = H(), x = (H() - 0.5) * w, y = y0 + H() * h, c = pal[Math.floor(H() * 4)], s = [0.16 + H() * 0.06, 0.1, 0.045]; L.push(k < 0.78 ? { p: [x, y, d / 2 + H() * 0.06], r: [H() - 0.5, H() - 0.5, H() * 6.3], s, c } : k < 0.9 ? { p: [x, y0 + h + H() * 0.06, (H() - 0.5) * d], r: [-1.3 + H() * 0.6, H(), H() * 6.3], s, c } : { p: [(H() > 0.5 ? 1 : -1) * (w / 2 + 0.04), y, (H() - 0.5) * d], r: [H(), 1.4, H() * 6.3], s, c }); }
  g.add(semis(boule(1, 10), sucre('#ffffff', 0.6), L)); return g;
}
const F = { J: '00111000100001000010000101001001100', E: '11111100001000011110100001000011111', T: '11111001000010000100001000010000100', V: '10001100011000110001100010101000100', O: '01110100011000110001100011000101110', I: '01110001000010000100001000010001110', S: '01111100001000001110000010000111110', L: '10000100001000010000100001000011111', A: '01110100011000111111100011000110001', N: '10001110011010110011100011000110001', F: '11111100001000011110100001000010000' };
/** lignes de lettres → positions [x, y] centrées, pas p */
export function lettres(L, p = 0.2) { const o = [], hy = L.length * 7 + (L.length - 1) * 2; L.forEach((m, j) => { const w = m.length * 6 - 1; [...m].forEach((c, k) => [...(F[c] ?? '')].forEach((b, i) => b === '1' && o.push([(k * 6 + (i % 5) - (w - 1) / 2) * p, ((hy - 1) / 2 - j * 9 - Math.floor(i / 5)) * p]))); }); return o; }
/** guirlande : n ampoules, pos(i, t) → [x, y, z, taille 0..1, feu 0..1] */
export function guirlande(n, pos, { r = 0.085, pal = ['#fff0a0'] } = {}) {
  const g = new THREE.Group(), K = pal.map((c) => new THREE.Color(c).multiplyScalar(1.15)), c = new THREE.Color();
  const b = swarm(boule(r, 18), new THREE.MeshBasicMaterial({ color: '#fff' }), n, (i, t, o) => { const [x, y, z, s] = pos(i, t); o.position.set(x, y, z); o.scale.setScalar(Math.max(0.0001, s)); }), q = swarm(cyl(r * 0.62, r * 1.1, 14).rotateX(PI / 2), laque(C.violet, 0.3), n, (i, t, o) => { const [x, y, z, s] = pos(i, t); o.position.set(x, y, z - r * 1.05 * s); o.scale.setScalar(Math.max(0.0001, s)); });
  const h = sparks(n, (i, t) => { const [x, y, z, s, f = 1] = pos(i, t); return [x, y, z + r * 1.3, r * 6.5 * s * f]; }, { color: '#ffc84a', power: 0.42 }); g.add(b, q, h); for (let i = 0; i < n; i++) b.setColorAt(i, K[i % K.length]);
  g.userData.tick = (t) => { b.userData.tick(t); q.userData.tick(t); h.userData.tick(t); for (let i = 0; i < n; i++) { const f = pos(i, t)[4] ?? 1; b.setColorAt(i, c.copy(K[i % K.length]).lerp(new THREE.Color('#c98a1a'), 1 - f)); } b.instanceColor.needsUpdate = true; }; g.userData.tick(0); return g;
}
export const feuilleGeo = () => boule(1, 10).scale(0.2, 0.12, 0.05);

// ---------- maison à toit ouvrant ----------
export const MAISONS = [[C.rose, C.turq], [C.soleil, C.corail], ['#7fe3da', C.violet], ['#ffb27a', C.ciel], [C.ciel, C.corail], ['#c3a4ff', C.soleil]];
export const PENTE = 0.72, DEMI = [1.02, 0.07, 1.22];
/** maison 2 × 1.7 × 2 (murs) ; toit absent : versants() le fournit */
export function maison(i = 0, { nom } = {}) {
  const [m, d] = MAISONS[i % 6], g = new THREE.Group(), murs = new THREE.Group(), cr = laque(C.creme, 0.35), v = new THREE.MeshPhysicalMaterial({ color: '#fff3b8', emissive: '#ffd860', emissiveIntensity: 0.5, roughness: 0.1, clearcoat: 1 }), mm = sucre(m, 0.6);
  const s = new THREE.Shape(); s.moveTo(-1, 0); s.lineTo(1, 0); s.lineTo(1, 1.7); s.lineTo(0, 2.5); s.lineTo(-1, 1.7); s.closePath();
  for (const q of [-1, 1]) murs.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), mm, [0, 0, q * 0.95 - 0.05]), mesh(new THREE.BoxGeometry(0.1, 1.68, 1.9), mm, [q * 0.95, 0.84, 0])); murs.add(mesh(new THREE.BoxGeometry(1.9, 0.06, 1.9), cr, [0, 0.03, 0]));
  g.add(murs, mesh(slab(2.3, 2.3, 0.14, 0.1, 0.03).rotateX(-PI / 2), cr, [0, 0.0, 0]));
  g.add(mesh(slab(0.52, 0.98, 0.08, 0.1, 0.02), laque(d, 0.25), [0, 0.52, 1.02]), mesh(slab(0.64, 1.1, 0.06, 0.12, 0.02), cr, [0, 0.55, 1.0]), mesh(boule(0.04, 14), or(), [0.17, 0.52, 1.1]));
  for (const x of [-0.64, 0.64]) { g.add(mesh(slab(0.44, 0.5, 0.06, 0.08, 0.02), cr, [x, 1.05, 1.01]), mesh(slab(0.34, 0.4, 0.06, 0.05, 0.01), v, [x, 1.05, 1.03]), mesh(new THREE.BoxGeometry(0.03, 0.4, 0.03), cr, [x, 1.05, 1.07]), mesh(new THREE.BoxGeometry(0.34, 0.03, 0.03), cr, [x, 1.05, 1.07]), mesh(slab(0.5, 0.13, 0.17, 0.04, 0.02), laque(d, 0.3), [x, 0.75, 1.09])); g.add(semis(boule(0.06, 12), laque('#fff', 0.4), Array.from({ length: 5 }, (_, k) => ({ p: [x + (k - 2) * 0.09, 0.85 + (k % 2) * 0.03, 1.1], c: [C.corail, C.soleil, '#ffffff'][(k + i) % 3] })))); }
  const oc = mesh(cyl(0.17, 0.06, 32).rotateX(PI / 2), v, [0, 1.92, 1.02]), on = mesh(new THREE.TorusGeometry(0.18, 0.035, 12, 36), cr, [0, 1.92, 1.05]); g.add(oc, on);
  if (nom) { const p = plaque(nom, 1.35, 0.4, { fond: d, encre: '#fff', color: C.creme, taille: 0.74, depth: 0.07 }); p.position.set(0, 1.42, 1.12); g.add(p); }
  g.userData.couleur = d; return g;
}
/** un versant du toit (boîte 2·DEMI), tuiles en relief ; centré, pente portée par l'appelant */
export function versant(c) { const g = new THREE.Group(), m = laque(c, 0.28); g.add(mesh(new THREE.BoxGeometry(DEMI[0] * 2 * 0.74, 0.07, DEMI[2] * 2), m)); const L = [], lx = DEMI[0] * 2 * 0.74; for (let a = 0; a < 5; a++) for (let b = 0; b < 8; b++) L.push({ p: [((a + 0.5) / 5 - 0.5) * lx, 0.055, ((b + 0.5 + (a % 2) * 0.25) / 8.25 - 0.5) * DEMI[2] * 2], s: [lx / 5 * 0.62, 0.05, DEMI[2] / 8 * 1.02] }); g.add(semis(boule(1, 14), m, L)); return g; }
/** poses de départ des deux versants pour une maison en (x, y, z), tournée de ry */
export function posesToit([x, y, z], ry) { return [-1, 1].map((q) => { const e = new THREE.Euler(0, ry, 0), a = V(q * 0.56, 2.16, 0).applyEuler(e).add(V(x, y, z)), qu = new THREE.Quaternion().setFromEuler(e).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -q * 0.675)); return { pos: a.toArray(), quat: qu.toArray(), q }; }); }
export function ressort(c = '#fff') { const N = 7, k = new THREE.CatmullRomCurve3(Array.from({ length: N * 10 + 1 }, (_, i) => V(Math.cos(i / 10 * PI * 2) * 0.26, i / (N * 10), S(i / 10 * PI * 2) * 0.26))); return mesh(new THREE.TubeGeometry(k, N * 22, 0.04, 8), chrome(c, 0.25)); }

// ---------- clé, cadenas ----------
export function cle() {
  const g = new THREE.Group(), m = or(); g.add(mesh(cyl(0.17, 3.0, 32), m, [0, 1.6, 0]));
  for (const [y, r] of [[2.75, 0.3], [2.95, 0.24], [0.95, 0.24]]) g.add(mesh(new THREE.TorusGeometry(r - 0.06, 0.09, 14, 36).rotateX(PI / 2), m, [0, y, 0]));
  for (const [y, l, h] of [[0.28, 0.62, 0.24], [0.62, 0.42, 0.2]]) g.add(mesh(slab(l, h, 0.16, 0.04, 0.02), m, [l / 2 + 0.08, y, 0]));
  for (const [x, y, r] of [[-0.5, 3.55, 0.42], [0.5, 3.55, 0.42], [0, 4.25, 0.42]]) g.add(mesh(new THREE.TorusGeometry(r, 0.15, 18, 48), m, [x, y, 0])); g.add(mesh(boule(0.3), laque(C.corail, 0.12), [0, 3.75, 0.02])); return g;
}
export function serrure() { const g = new THREE.Group(); g.add(mesh(tour([[0, 0], [1.25, 0], [1.3, 0.08], [1.2, 0.2], [1.0, 0.26], [0.95, 0.8], [1.08, 0.9], [1.08, 1.02], [0.95, 1.08], [0.3, 1.08], [0.3, 0.9], [0, 0.9]], 64), laque(C.violet, 0.2)), mesh(new THREE.TorusGeometry(0.42, 0.08, 14, 48).rotateX(PI / 2), or(), [0, 1.09, 0])); g.add(semis(boule(0.07, 14), or(), Array.from({ length: 12 }, (_, i) => ({ p: [Math.cos(i / 12 * 2 * PI) * 0.78, 1.07, S(i / 12 * 2 * PI) * 0.78] })))); return g; }
export function cadenas() { const g = new THREE.Group(), a = new THREE.Group(), k = new THREE.CatmullRomCurve3([V(-0.62, -0.5, 0), V(-0.62, 0.5, 0), V(-0.44, 0.95, 0), V(0, 1.15, 0), V(0.44, 0.95, 0), V(0.62, 0.5, 0), V(0.62, -0.1, 0)]); a.add(mesh(new THREE.TubeGeometry(k, 60, 0.17, 18), chrome('#dff4fa', 0.15))); a.position.y = 1.0; g.add(a, mesh(slab(2.2, 1.8, 0.9, 0.4, 0.14), laque(C.turq, 0.18)));
  const c = new THREE.Shape(); c.moveTo(-0.5, 0.02); c.lineTo(-0.34, 0.18); c.lineTo(-0.12, -0.06); c.lineTo(0.36, 0.42); c.lineTo(0.52, 0.26); c.lineTo(-0.12, -0.4); c.closePath(); g.add(mesh(new THREE.ExtrudeGeometry(c, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }).scale(1.25, 1.25, 1), laque('#ffffff', 0.15), [0, 0, 0.43])); g.userData.anse = a; return g; }

// ---------- bouilloire de verre ----------
export function bouilloire() {
  const g = new THREE.Group(), B = new THREE.Group(), v = new THREE.MeshPhysicalMaterial({ color: '#c9f6ff', roughness: 0.03, transparent: true, opacity: 0.26, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), c = laque(C.corail, 0.2), vi = laque(C.violet, 0.22), feu = new THREE.MeshStandardMaterial({ color: '#7a2a10', emissive: '#ff3c00', emissiveIntensity: 0 });
  g.add(mesh(tour([[0, 0], [1.2, 0], [1.28, 0.08], [1.24, 0.24], [1.05, 0.32], [0, 0.32]], 72), vi)); g.add(B); B.position.y = 0.34;
  B.add(mesh(tour([[0, 0], [1.0, 0], [1.07, 0.05], [1.07, 0.32], [1.0, 0.36], [0, 0.36]], 72), c)); const vr = mesh(tour([[1.0, 0.36], [1.03, 0.8], [0.95, 1.5], [0.8, 2.1], [0.74, 2.3]], 72), v, [0, 0, 0], false); vr.renderOrder = 3; B.add(vr);
  B.add(mesh(cyl(0.95, 0.03, 64), laque('#4a22a8', 0.4), [0, 0.37, 0])); for (const r of [0.28, 0.52, 0.76]) B.add(mesh(new THREE.TorusGeometry(r, 0.05, 12, 60).rotateX(PI / 2), feu, [0, 0.42, 0], false));
  B.add(mesh(new THREE.TorusGeometry(0.76, 0.07, 14, 64).rotateX(PI / 2), c, [0, 2.3, 0])); const L = new THREE.Group(); L.position.y = 2.34; L.add(mesh(tour([[0, 0], [0.76, 0], [0.74, 0.08], [0.4, 0.2], [0, 0.24]], 56), c), mesh(boule(0.15), laque(C.soleil), [0, 0.34, 0])); B.add(L);
  const an = new THREE.CatmullRomCurve3([V(0.72, 2.25, 0), V(1.35, 2.3, 0), V(1.7, 1.85, 0), V(1.62, 1.0, 0), V(1.3, 0.4, 0), V(1.0, 0.25, 0)]); B.add(mesh(new THREE.TubeGeometry(an, 60, 0.14, 18), vi));
  const be = mesh(cyl(0.34, 0.75, 40, 0.1), c, [-0.82, 2.0, 0]); be.rotation.z = 0.42; be.scale.z = 0.75; B.add(be);
  const gr = sign(0.62, 1.1, (q, t, W, H) => { q.fillStyle = C.creme; q.fillRect(0, 0, W, H); txt(q, '0 L', W / 2, H * 0.8, 260, '#e02c22', W * 0.86); q.fillStyle = '#7a48ea'; for (let i = 0; i < 6; i++) q.fillRect(W * 0.16, H * (0.1 + i * 0.1), i % 2 ? W * 0.3 : W * 0.5, 20); }, { color: C.violet, depth: 0.05 }); gr.position.set(0, 1.35, 1.02); gr.rotation.x = -0.07; B.add(gr);
  const led = plaque('ON', 0.5, 0.2, { fond: '#063f3a', encre: '#8dffe9', color: C.creme, depth: 0.04, lit: 1, taille: 0.8 }); led.position.set(0, 0.16, 1.27); g.add(led);
  Object.assign(g.userData, { B, L, feu, led }); return g;
}

// ---------- nain de jardin ----------
export function nain({ c = C.turq, c2 = C.corail, presse = false } = {}) {
  const g = new THREE.Group(), m = laque(c, 0.25), m2 = laque(c2, 0.28), peau = sucre('#ffcfa6', 0.42), noir = laque('#2a1440', 0.08), bb = sucre('#fffdf6', 0.7);
  for (const q of [-1, 1]) { const b = mesh(boule(0.19, 24), laque(C.violet, 0.25), [q * 0.19, 0.12, 0.08]); b.scale.set(0.95, 0.68, 1.35); g.add(b); }
  g.add(mesh(tour([[0, 0.14], [0.36, 0.15], [0.43, 0.24], [0.44, 0.45], [0.36, 0.75], [0.24, 0.95], [0, 0.98]], 48), m2), mesh(tour([[0.448, 0.4], [0.458, 0.42], [0.448, 0.54], [0.43, 0.55]], 48), noir)); g.add(mesh(slab(0.16, 0.16, 0.05, 0.03), or(), [0, 0.475, 0.45]));
  const T = new THREE.Group(); T.position.y = 1.14; g.add(T); T.add(mesh(boule(0.29, 40), peau), mesh(boule(0.085, 24), sucre('#ff9f86', 0.35), [0, -0.0, 0.3]));
  const yx = []; for (const q of [-1, 1]) { const e = mesh(boule(0.042, 20), noir, [q * 0.115, 0.07, 0.262]); e.scale.set(1, 1.3, 0.5); T.add(e, mesh(boule(0.014, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), [q * 0.115 + 0.013, 0.095, 0.284], false)); yx.push(e); const j = mesh(boule(0.05, 16), sucre('#ff8d8d', 0.7), [q * 0.19, -0.04, 0.215], false); j.scale.set(1, 0.7, 0.35); j.rotation.y = q * 0.7; T.add(j); const o = mesh(boule(0.08, 20), peau, [q * 0.29, 0, 0]); o.scale.set(0.5, 1, 0.8); T.add(o); }
  if (!presse) { const L = [], bl = sucre('#efe6d6', 0.75); for (const [x, y, z, r, l, w] of [[0, -0.3, 0.2, 0, 0.27, 0.13], [-0.11, -0.27, 0.19, -0.22, 0.24, 0.12], [0.11, -0.27, 0.19, 0.22, 0.24, 0.12], [-0.2, -0.2, 0.14, -0.4, 0.2, 0.1], [0.2, -0.2, 0.14, 0.4, 0.2, 0.1], [-0.06, -0.36, 0.25, -0.08, 0.2, 0.08], [0.06, -0.36, 0.25, 0.08, 0.2, 0.08], [0, -0.2, 0.19, 0, 0.14, 0.2]]) L.push({ p: [x, y, z], s: [w, l, w * 0.85], r: [0.12, 0, r] }); T.add(semis(boule(1, 26), bl, L)); bb.color.set('#f4ecdf'); for (const q of [-1, 1]) { const mo = mesh(boule(0.09, 18), bb, [q * 0.085, -0.085, 0.29]); mo.scale.set(1.15, 0.6, 0.6); mo.rotation.z = q * 0.35; T.add(mo); const lu = mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 32), or(), [q * 0.115, 0.075, 0.29]); T.add(lu); } }
  else { const k = new THREE.CatmullRomCurve3([V(-0.07, -0.1, 0.268), V(0, -0.135, 0.262), V(0.07, -0.1, 0.268)]); T.add(mesh(new THREE.TubeGeometry(k, 16, 0.013, 8), noir)); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) T.add(mesh(boule(0.085 - i * 0.008, 18), laque(C.orange, 0.4), [q * (0.29 + i * 0.015), -0.1 - i * 0.12, 0.08])); }
  // chapeau pointu un peu courbé
  const hp = new THREE.LatheGeometry([[0.35, 0], [0.37, 0.04], [0.34, 0.09], [0.29, 0.2], [0.21, 0.45], [0.12, 0.7], [0.04, 0.9], [0.0, 0.93]].map(([x, y]) => new THREE.Vector2(x, y)), 48), a = hp.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setX(i, a.getX(i) + 0.22 * y * y); } hp.computeVertexNormals();
  const ch = new THREE.Group(); ch.position.set(0, 0.1, -0.02); ch.rotation.x = -0.14; ch.add(mesh(hp, m), mesh(new THREE.TorusGeometry(0.345, 0.05, 14, 48).rotateX(PI / 2), laque(C.soleil, 0.3), [0, 0.05, 0]), mesh(boule(0.075, 20), laque(C.soleil, 0.25), [0.2, 0.94, 0])); T.add(ch);
  if (presse) { const p = plaque('PRESSE', 0.44, 0.17, { fond: C.creme, encre: '#e02c22', color: C.soleil, depth: 0.025, taille: 0.8 }); p.position.set(0.01, 0.2, 0.31); p.rotation.x = -0.28; ch.add(p); }
  const bras = [-1, 1].map((q) => { const p = new THREE.Group(); p.position.set(q * 0.3, 0.82, 0.02); p.add(mesh(new THREE.CapsuleGeometry(0.085, 0.24, 8, 20), m2, [0, -0.17, 0]), mesh(boule(0.1, 20), peau, [0, -0.36, 0]), mesh(new THREE.TorusGeometry(0.085, 0.03, 10, 24).rotateX(PI / 2), laque(C.soleil), [0, -0.28, 0])); g.add(p); return p; });
  const main = new THREE.Group(); main.position.set(0, -0.42, 0.05); bras[presse ? 1 : 0].add(main);
  if (presse) { main.add(mesh(cyl(0.035, 0.26, 16), laque(C.violet)), mesh(boule(0.085, 20), chrome(), [0, 0.18, 0])); main.rotation.x = -PI / 2 + 0.3; }
  else { main.add(mesh(slab(0.42, 0.2, 0.09, 0.09, 0.03), laque(C.violet, 0.2))); for (const q of [-1, 1]) main.add(mesh(cyl(0.035, 0.07, 18).rotateX(PI / 2), laque(C.creme), [q * 0.12, 0, 0.06])); main.add(mesh(cyl(0.008, 0.2, 8), chrome(), [0.15, 0.17, 0]), mesh(boule(0.026, 12), mat.light(C.corail, 1.6), [0.15, 0.28, 0], false)); }
  const u = g.userData; Object.assign(u, { bras, leve: [0.3, 0.3], avant: [0, 0], tete: T, regard: [0, 0], phase: presse ? 1.1 : 0 }); u.tick = (t) => { T.rotation.set(u.regard[1], u.regard[0], 0.05 * S(t * 3 + u.phase)); bras.forEach((b, i) => b.rotation.set(-u.avant[i], 0, (i ? 1 : -1) * u.leve[i])); const k = ((t + u.phase) % 2.6) < 0.11 ? 0.15 : 1; yx.forEach((e) => (e.scale.y = 1.3 * k)); }; u.tick(0); return g;
}
export function fleurs(L) { const g = new THREE.Group(), pe = []; L.forEach(({ p, s = 1 }, i) => { for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; pe.push({ p: [p[0] + Math.cos(a) * 0.1 * s, p[1] + S(a) * 0.1 * s, p[2]], s: [s, s, s * 0.5], c: [C.corail, C.soleil, C.rose, '#ffffff', C.violet][i % 5] }); } }); g.add(semis(boule(0.075, 14), laque('#fff', 0.45), pe), semis(boule(0.065, 14), laque('#fff', 0.4), L.map(({ p, s = 1 }, i) => ({ p: [p[0], p[1], p[2] + 0.03 * s], s, c: i % 5 === 1 ? C.corail : C.soleil }))), semis(cyl(0.02, 1, 8), laque('#1fa763', 0.5), L.map(({ p, s = 1, sol = 0 }) => ({ p: [p[0], (p[1] + sol) / 2, p[2] - 0.03], s: [s, Math.max(0.05, p[1] - sol), s] })))); return g; }
/** punaise de carte à œil ; pointe en (0,0,0) */
export function punaise() { const g = new THREE.Group(), lis = (p) => new THREE.SplineCurve(p.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60).map((v) => [Math.max(0, v.x), v.y]); g.add(mesh(tour(lis([[0, 0], [0.12, 0.28], [0.5, 1.1], [0.82, 1.75], [0.95, 2.25], [0.88, 2.75], [0.62, 3.12], [0.3, 3.28], [0, 3.32]]), 72), laque(C.corail, 0.16))); const e = oeil({ r: 0.56, culot: 0, c: '#ff7a5c' }); e.position.set(0, 2.28, 0.52); g.add(e); g.userData = e.userData; return g; }
/** pion d'échecs joyeux */
export function pion(c, nom, encre = '#fff') { const g = new THREE.Group(); g.add(mesh(tour([[0, 0], [0.5, 0], [0.54, 0.08], [0.5, 0.2], [0.36, 0.3], [0.24, 0.75], [0.2, 1.0], [0.34, 1.06], [0.34, 1.13], [0.2, 1.18], [0, 1.18]], 56), laque(c, 0.2)), mesh(boule(0.36, 40), laque(c, 0.16), [0, 1.45, 0])); for (const q of [-1, 1]) { const e = mesh(boule(0.05, 16), laque('#2a1440', 0.1), [q * 0.12, 1.5, 0.335]); e.scale.set(1, 1.35, 0.5); g.add(e); } const p = plaque(nom, 1.14, 0.36, { fond: C.creme, encre, color: c, depth: 0.06, taille: 0.78 }); p.position.set(0, 0.58, 0.5); g.add(p); return g; }
export function gant() { const g = new THREE.Group(), m = laque(C.corail, 0.2), a = mesh(boule(0.62, 48), m); a.scale.set(1.1, 0.95, 0.95); const b = mesh(new THREE.CapsuleGeometry(0.2, 0.36, 12, 24), m, [-0.12, 0.42, 0.34]); b.rotation.z = PI / 2 - 0.3; g.add(a, b, mesh(cyl(0.44, 0.42, 48).rotateZ(PI / 2), laque(C.creme, 0.3), [0.75, 0, 0]), mesh(cyl(0.45, 0.1, 48).rotateZ(PI / 2), laque(C.soleil, 0.3), [0.78, 0, 0])); return g; }
