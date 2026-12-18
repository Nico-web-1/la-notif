// La pièce montée : figurines en sucre, robot pâtissier (batteur sur socle), gâteau coupé en deux, pop-corn, clap, soufflé, tarte.
import { THREE, mat, mesh, slab, canvasTexture, rng, sign } from '/engine/studio/index.js';
import { swarm } from '/engine/studio/fx.js';
import { sdfMesh, smin, ellipsoid } from '/engine/studio/sdf.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = { fraise: '#ff3f62', rose: '#ff86b4', menthe: '#12c2ae', citron: '#ffc41a', creme: '#fff1d8', violet: '#7b46ee', ciel: '#36b8f0', orange: '#ff8a2a', biscuit: '#ffb661', genoise: '#ffd27a' };
export const laque = (c, r = 0.24) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.18 });
export const sucre = (c, r = 0.55) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff') });
export const chrome = (c = '#e6f4fa', r = 0.2) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: r, clearcoat: 0.8, clearcoatRoughness: 0.1 });
export const cyl = (r, h, n = 48, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
export const tour = (pts, n = 64, a = 0, l = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n, a, l);
export const boule = (r, n = 32) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
/** instances fixes : liste de { p, s, r, c } */
export function semis(geo, m, L) { const o = swarm(geo, m, L.length, (i, t, q) => { const { p, s = 1, r = [0, 0, 0] } = L[i]; q.position.set(...p); Array.isArray(s) ? q.scale.set(...s) : q.scale.setScalar(s); q.rotation.set(...r); }); L.forEach((l, i) => l.c && o.setColorAt(i, new THREE.Color(l.c))); o.castShadow = o.receiveShadow = true; return o; }
export const txt = (g, s, x, y, px, c = '#fff', w = 480, gras = 900) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${gras} ${px}px M`; g.fillText(s, x, y, w); };
export const coeur2d = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r * 0.95); g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.15, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.95); g.fill(); };
export const plaque = (s, w, h, { fond = C.creme, encre = '#c4143f', taille = 0.66, color = C.citron, depth = 0.08, lit = 0, wires = 0 } = {}) => sign(w, h, (g, t, W, H) => { g.fillStyle = fond; g.fillRect(0, 0, W, H); const l = [].concat(typeof s === 'function' ? s(t) : s); l.forEach((q, i) => txt(g, q, W / 2, H * ((i + 0.54) / l.length), H * taille / l.length, encre, W * 0.9)); }, { depth, color, lit, wires });

// ---------- figurine ----------
export const TOI = { c: C.fraise, c2: C.citron, peau: '#ffd3ad', poil: '#7a3ad0', coupe: 'chignon' }, MOITIE = { c: C.menthe, c2: C.creme, peau: '#d99a6a', poil: '#ff8a1f', coupe: 'houppe' };
export function figurine({ c, c2, peau, poil, coupe = 'houppe', ia = false } = TOI) {
  const g = new THREE.Group(), mc = laque(c, 0.28), m2 = laque(c2, 0.3), mp = sucre(peau, 0.42), mh = laque(poil, 0.34), noir = laque('#2c1030', 0.08), bl = mat.light('#ffffff', 1.2);
  g.add(mesh(tour([[0, 0], [0.31, 0], [0.34, 0.03], [0.34, 0.1], [0.315, 0.13], [0.27, 0.4], [0.18, 0.6], [0.12, 0.68], [0, 0.69]], 56), mc), mesh(new THREE.TorusGeometry(0.33, 0.03, 14, 56).rotateX(Math.PI / 2), m2, [0, 0.07, 0]), mesh(new THREE.TorusGeometry(0.155, 0.05, 14, 40).rotateX(Math.PI / 2), m2, [0, 0.63, 0]));
  const echarpe = mesh(slab(0.1, 0.26, 0.05, 0.03), m2, [0.07, 0.48, 0.24]); echarpe.rotation.set(-0.35, 0, 0.12); g.add(echarpe);
  for (const y of [0.42, 0.27]) g.add(mesh(boule(0.028, 16), m2, [-0.04, y, y > 0.3 ? 0.262 : 0.295]));
  const T = new THREE.Group(); T.position.y = 0.9; g.add(T); T.add(mesh(boule(0.28, 48), mp));
  const cal = mesh(new THREE.SphereGeometry(0.298, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.5), Object.assign(mh, { side: THREE.DoubleSide }), [0, 0.02, -0.015]); cal.rotation.x = -0.62; T.add(cal);
  if (coupe === 'chignon') { T.add(mesh(boule(0.13), mh, [0, 0.33, -0.1]), mesh(new THREE.TorusGeometry(0.075, 0.028, 12, 30).rotateX(1.2), m2, [0, 0.25, -0.07])); for (const q of [-1, 1]) { const b = mesh(boule(0.1), mh, [q * 0.12, 0.2, 0.17]); b.scale.set(1.2, 0.62, 0.7); b.rotation.z = -q * 0.5; T.add(b); } }
  else if (coupe === 'houppe') for (const [x, y, z, r, a] of [[-0.06, 0.27, 0.13, 0.12, 0.5], [0.07, 0.3, 0.12, 0.12, 0.2], [0.16, 0.25, 0.1, 0.09, -0.3]]) { const b = mesh(boule(r), mh, [x, y, z]); b.scale.set(1.3, 0.72, 0.9); b.rotation.z = a; T.add(b); }
  else { for (const q of [-1, 1]) { const b = mesh(new THREE.CapsuleGeometry(0.09, 0.34, 8, 20), mh, [q * 0.25, -0.12, -0.06]); b.rotation.z = q * 0.14; T.add(b); const f = mesh(boule(0.11), mh, [q * 0.11, 0.2, 0.17]); f.scale.set(1.25, 0.6, 0.7); f.rotation.z = -q * 0.45; T.add(f); } }
  const yeux = [], sourcils = [], led = mat.light('#8ffcff', 2.6);
  for (const q of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(q * 0.1, 0.0, 0.258); o.rotation.y = q * 0.36;
    if (ia) o.add(mesh(cyl(0.062, 0.03, 32).rotateX(Math.PI / 2), noir), mesh(new THREE.TorusGeometry(0.044, 0.011, 10, 32), led, [0, 0, 0.018], false), mesh(boule(0.015, 12), led, [0, 0, 0.02], false));
    else { const b = mesh(boule(0.04, 24), noir); b.scale.set(1, 1.35, 0.5); o.add(b, mesh(boule(0.013, 12), bl, [0.012, 0.022, 0.018], false)); }
    T.add(o); yeux.push(o); const s = mesh(new THREE.CapsuleGeometry(0.0115, 0.06, 6, 12), mh, [q * 0.105, 0.095, 0.262]); s.rotation.z = Math.PI / 2; T.add(s); sourcils.push(s);
    const j = mesh(boule(0.042, 20), new THREE.MeshStandardMaterial({ color: '#ff7f90', roughness: 0.8 }), [q * 0.17, -0.07, 0.215], false); j.scale.set(1, 0.65, 0.3); j.rotation.y = q * 0.6; T.add(j);
  }
  const bouche = {}; const trait = (f) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1, x = u * 0.062, y = -0.1 + f * u * u; return V(x, y, Math.sqrt(0.0784 - x * x - y * y) + 0.002); })), 20, 0.0095, 8), noir);
  bouche.content = trait(0.035); bouche.triste = trait(-0.03); bouche.peur = mesh(boule(0.035, 24), noir, [0, -0.115, 0.25]); bouche.peur.scale.set(1, 1.3, 0.4); bouche.droit = trait(0); Object.values(bouche).forEach((b) => T.add(b));
  const bras = [-1, 1].map((q) => { const p = new THREE.Group(); p.position.set(q * 0.2, 0.53, 0.02); p.add(mesh(new THREE.CapsuleGeometry(0.05, 0.2, 8, 20), mc, [0, -0.12, 0]), mesh(boule(0.06, 20), mp, [0, -0.26, 0])); g.add(p); return p; });
  if (ia) { const p = plaque('IA', 0.2, 0.14, { fond: '#2c1463', encre: '#8ffcff', color: C.violet, depth: 0.02 }); p.position.set(-0.06, 0.34, 0.305); p.rotation.x = -0.2; g.add(p); g.add(mesh(cyl(0.01, 0.14, 10), chrome(), [0, 1.24, 0]), mesh(boule(0.035, 16), mat.light(C.fraise, 1.8), [0, 1.33, 0], false)); g.traverse((o) => { if (o.material === mc) o.material = chrome(c, 0.26); }); }
  const u = g.userData; Object.assign(u, { tete: T, bras, humeur: 'content', regard: [0, 0], leve: [0.25, 0.25], avant: [0, 0], phase: 0, yeux });
  u.tick = (t) => { const h = ia ? 'content' : u.humeur; for (const k in bouche) bouche[k].visible = k === h; const cl = ia ? 1 : (((t + u.phase) % 2.7) < 0.12 ? 0.12 : 1), gr = h === 'peur' ? 1.25 : 1; yeux.forEach((y) => y.scale.set(gr, cl * gr, 1)); sourcils.forEach((s, i) => { const q = i ? 1 : -1; s.position.y = h === 'peur' ? 0.125 : 0.1; s.rotation.z = Math.PI / 2 + q * (h === 'triste' || h === 'peur' ? -0.4 : 0.12); });
    T.rotation.set(u.regard[1], u.regard[0], 0.04 * Math.sin(t * 2.1 + u.phase)); bras.forEach((b, i) => { const q = i ? 1 : -1; b.rotation.set(-u.avant[i], 0, q * u.leve[i]); }); };
  u.tick(0.5); return g;
}

// ---------- gâteau ----------
const couche = (w, h, a, b) => canvasTexture(512, 256, (g) => { const R = rng(Math.round(w * 97 + h * 13)); g.fillStyle = C.genoise; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 1600; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,240,190,.5)' : 'rgba(226,150,60,.35)'; g.beginPath(); g.arc(R() * 512, R() * 256, 1 + R() * 3.4, 0, 7); g.fill(); } for (const [y, c] of [[62, a], [128, b], [194, a]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, y - 13); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y - 13 + Math.sin(x * 0.05 + y) * 4); for (let x = 512; x >= 0; x -= 32) g.lineTo(x, y + 13 + Math.sin(x * 0.06 + y) * 4); g.fill(); } g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 512, 20); g.fillRect(0, 0, 11, 256); g.fillRect(501, 0, 11, 256); });
export const fraiseGeo = () => tour([[0, 0], [0.05, 0.015], [0.115, 0.1], [0.15, 0.2], [0.14, 0.27], [0.08, 0.31], [0, 0.315]], 28);
const ETAGES = [[2.25, 1.25, C.rose, '#fff6e6'], [1.5, 1.1, C.citron, C.fraise], [0.95, 0.85, '#7fe6d6', '#fff6e6']];
export const HAUT = 3.2;
/** demi pièce montée du côté q (±1) de l'axe x */
export function demiGateau(q) {
  const g = new THREE.Group(); let y = 0; const R = rng(q > 0 ? 771 : 1993); R();
  for (const [r, h, c, d] of ETAGES) {
    const a = q > 0 ? 0 : Math.PI, b = 0.09, cote = sucre(c, 0.5), nap = laque(d, 0.22);
    g.add(mesh(tour([[0, 0], [r, 0], [r, h - b], [r - b * 0.3, h - b * 0.3], [r - b, h], [0, h]], 72, a, Math.PI), cote, [0, y, 0]));
    g.add(mesh(tour([[0, h + 0.035], [r - 0.05, h + 0.035], [r + 0.035, h - 0.02], [r + 0.045, h - 0.12], [r + 0.02, h - 0.17]], 72, a, Math.PI), Object.assign(nap, { side: THREE.DoubleSide }), [0, y, 0]));
    const f = mesh(new THREE.PlaneGeometry(2 * r, h), new THREE.MeshStandardMaterial({ map: couche(r, h, C.fraise, '#fff6e6'), roughness: 0.85 }), [-q * 0.001, y + h / 2, 0]); f.rotation.y = -q * Math.PI / 2; g.add(f);
    const n = Math.round(r * 13), gouttes = [], perles = [], fr = [];
    for (let i = 0; i < n; i++) { const p = a + (i + 0.5) / n * Math.PI, sx = Math.sin(p), cz = Math.cos(p), L = 0.12 + R() * 0.34; gouttes.push({ p: [sx * (r + 0.02), y + h - 0.12 - L / 2, cz * (r + 0.02)], s: [1, L * 5.2, 0.8], r: [0, p, 0] }); }
    const m = Math.round(r * 15); for (let i = 0; i < m; i++) { const p = a + (i + 0.5) / m * Math.PI; perles.push({ p: [Math.sin(p) * (r + 0.05), y + 0.07, Math.cos(p) * (r + 0.05)], s: [1, 1.05, 1] }); }
    g.add(semis(new THREE.CapsuleGeometry(0.06, 0.08, 8, 16), nap, gouttes), semis(boule(0.1, 20), sucre('#fffaf0', 0.45), perles));
    const k = Math.round(r * 3.2); if (r > 1) for (let i = 0; i < k; i++) { const p = a + (i + 0.5) / k * Math.PI; fr.push({ p: [Math.sin(p) * (r - 0.3), y + h + 0.03, Math.cos(p) * (r - 0.3)], s: 1, r: [0.15 * R(), R() * 6, 0.15 * R()] }); }
    if (fr.length) g.add(semis(fraiseGeo(), laque('#f21f3f', 0.2), fr), semis(new THREE.ConeGeometry(0.1, 0.07, 6), sucre('#2fc46a'), fr.map((f) => ({ ...f, p: [f.p[0], f.p[1] + 0.33, f.p[2]] }))));
    y += h;
  }
  return g;
}
export const vermicelle = () => new THREE.CapsuleGeometry(0.03, 0.13, 6, 10);

// ---------- couteau à gâteau géant (lame dans le plan yz) ----------
export function lame() {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-2.9, 0); s.lineTo(2.9, 0); s.lineTo(2.9, 2.5); s.quadraticCurveTo(0, 3.1, -2.9, 2.5); s.closePath();
  const b = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3 }).translate(0, 0, -0.025).rotateY(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#d4efff', metalness: 0.25, roughness: 0.16, clearcoat: 1, emissive: '#8fd4ff', emissiveIntensity: 0.16 })); g.add(b);
  g.add(mesh(new THREE.CapsuleGeometry(0.3, 4.6, 12, 32).rotateX(Math.PI / 2), laque(C.violet, 0.2), [0, 2.95, 0])); for (const z of [-1.9, 1.9]) g.add(mesh(new THREE.TorusGeometry(0.32, 0.07, 14, 40), chrome(C.citron), [0, 2.95, z]));
  for (const q of [-1, 1]) { const p = plaque('IA', 1.5, 0.95, { fond: '#4a1fb0', encre: '#ffffff', color: C.citron, depth: 0.06 }); p.rotation.y = q * Math.PI / 2; p.position.set(q * 0.1, 1.5, 0); g.add(p); }
  return g;
}

// ---------- robot pâtissier ----------
export function batteur({ c = C.violet } = {}) {
  const g = new THREE.Group(), m = laque(c, 0.2), ch = chrome(), ja = laque(C.citron, 0.22), noir = laque('#241043', 0.08), led = mat.light('#9ffcff', 2.8);
  const pied = mesh(slab(2.3, 3.3, 0.5, 0.9, 0.12), m, [0, 0.25, 0.2]); pied.rotation.x = -Math.PI / 2; g.add(pied, mesh(slab(1.15, 2.7, 1.1, 0.45, 0.12), m, [0, 1.75, -0.95]));
  g.add(mesh(tour([[0, 0], [0.55, 0], [0.6, 0.05], [0.6, 0.14], [0.5, 0.2], [0.82, 0.42], [1.0, 0.85], [1.05, 1.3], [1.1, 1.33], [1.1, 1.37], [1.02, 1.36], [0.97, 1.28], [0.9, 0.85], [0, 0.5]], 72), Object.assign(chrome('#f2f8ff', 0.13), { side: THREE.DoubleSide }), [0, 0.5, 0.75]));
  const pate = mesh(cyl(0.96, 0.06), sucre('#ffb3cf', 0.35), [0, 1.62, 0.75]); g.add(pate);
  const T = new THREE.Group(); T.position.set(0, 3.0, -0.95); g.add(T);
  const tete = mesh(new THREE.CapsuleGeometry(0.82, 1.75, 24, 56).rotateX(Math.PI / 2), m, [0, 0.5, 0.95]); tete.scale.set(1.12, 0.98, 1); T.add(tete);
  for (const z of [0.2, 1.75]) { const b = mesh(new THREE.TorusGeometry(0.825, 0.045, 14, 72), ch, [0, 0.5, z]); b.scale.set(1.12, 0.98, 1); T.add(b); }
  for (const q of [-1, 1]) { T.add(mesh(cyl(0.2, 0.2, 40).rotateZ(Math.PI / 2), ja, [q * 0.98, 0.5, 0.75]), mesh(slab(0.06, 0.3, 0.06, 0.02), ch, [q * 1.09, 0.5, 0.75])); }
  const vis = mesh(boule(0.6, 48), noir, [0, 0.56, 2.46]); vis.scale.set(1.16, 0.84, 0.5); T.add(vis);
  const yeux = [-1, 1].map((q) => { const o = new THREE.Group(); o.position.set(q * 0.3, 0.6, 2.75); o.rotation.y = q * 0.22; o.add(mesh(slab(0.23, 0.32, 0.03, 0.11, 0.01), led, [0, 0, 0], false)); T.add(o); return o; });
  T.add(mesh(cyl(0.3, 0.3, 40, 0.22), ch, [0, -0.4, 1.7])); const W = new THREE.Group(); W.position.set(0, -0.52, 1.7); T.add(W); W.add(mesh(cyl(0.07, 0.4, 20), ch, [0, 0, 0]));
  for (let i = 0; i < 6; i++) { const k = new THREE.CatmullRomCurve3([V(0.05, -0.1, 0), V(0.22, -0.4, 0), V(0.36, -0.78, 0), V(0.22, -1.08, 0), V(0, -1.16, 0), V(-0.22, -1.08, 0), V(-0.36, -0.78, 0), V(-0.22, -0.4, 0), V(-0.05, -0.1, 0)]); const f = mesh(new THREE.TubeGeometry(k, 44, 0.022, 8), ch); f.rotation.y = i / 6 * Math.PI; W.add(f); }
  const pl = plaque('IA', 0.95, 0.6, { fond: '#fff1d8', encre: '#5a22c8', color: C.citron, depth: 0.07 }); pl.position.set(0, 1.28, 1.83); pl.rotation.x = 0.12; g.add(pl);
  const u = g.userData; Object.assign(u, { leve: 0, vitesse: 9, oeil: 1, incline: 0, regard: [0, 0], feu: 1, pate });
  u.tick = (t) => { T.rotation.set(-u.leve, u.regard[0], u.incline); W.rotation.y = t * u.vitesse; const cl = (t % 2.3) < 0.1 ? 0.1 : 1; yeux.forEach((y, i) => { y.scale.set(1, cl * u.oeil, 1); y.position.x = (i ? 1 : -1) * 0.3 + u.regard[0] * 0.15; }); led.emissiveIntensity = 2.8 * u.feu; };
  u.tick(0.5); return g;
}

// ---------- biscuits, ville ----------
const bulle = () => { const s = new THREE.Shape(); s.moveTo(-0.3, -0.18); s.lineTo(-0.36, -0.38); s.lineTo(-0.1, -0.22); s.lineTo(0.28, -0.22); s.quadraticCurveTo(0.45, -0.22, 0.45, -0.05); s.lineTo(0.45, 0.12); s.quadraticCurveTo(0.45, 0.28, 0.28, 0.28); s.lineTo(-0.28, 0.28); s.quadraticCurveTo(-0.45, 0.28, -0.45, 0.12); s.lineTo(-0.45, -0.05); s.quadraticCurveTo(-0.45, -0.15, -0.3, -0.18); return s; };
export const coeurForme = (r = 0.5) => { const s = new THREE.Shape(); s.moveTo(0, -r * 0.95); s.bezierCurveTo(-r * 1.55, r * 0.1, -r * 0.85, r * 1.2, 0, r * 0.42); s.bezierCurveTo(r * 0.85, r * 1.2, r * 1.55, r * 0.1, 0, -r * 0.95); return s; };
export const galette = (s, d = 0.1, b = 0.03) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 18 }).translate(0, 0, -d / 2);
export function message(i = 0) { const g = new THREE.Group(), c = [C.fraise, C.ciel, C.citron, C.rose][i % 4]; g.add(mesh(galette(bulle()), sucre(C.biscuit, 0.7)), mesh(galette(bulle(), 0.03, 0.015).scale(0.86, 0.84, 1), laque(c), [0, 0.005, 0.085])); if (i % 2) for (const x of [-0.2, 0, 0.2]) g.add(mesh(boule(0.055, 18), laque('#fffaf0'), [x, 0.04, 0.12])); else g.add(mesh(galette(coeurForme(0.14), 0.03, 0.015), laque(c === C.fraise ? '#fffaf0' : C.fraise), [0, 0.04, 0.12])); return g; }
/** immeubles en biscuit et glaçage, sur une rangée */
export function ville(n = 11, w = 26, graine = 5, hMax = 9) {
  const g = new THREE.Group(), R = rng(graine); R(); const pal = [C.rose, '#ffd166', '#7fe0d4', '#ff9d6b', '#b99bff'], fen = [], gl = [], cor = [];
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * w, lw = w / n * 0.9, h = hMax * (0.5 + 0.5 * R()), c = pal[(i * 3 + graine) % 5], z = (R() - 0.5) * 1.5, b = (W, H, y) => { g.add(mesh(slab(W, H, W * 0.8, 0.12, 0.06), sucre(c, 0.6), [x, y + H / 2, z])); cor.push({ p: [x, y + H, z], s: [W + 0.12, 0.16, W * 0.8 + 0.12] }); const nx = Math.max(2, Math.round(W / 0.55)); for (let a = 0; a < nx; a++) for (let y2 = y + 0.5; y2 < y + H - 0.3; y2 += 0.68) fen.push({ p: [x + ((a + 0.5) / nx - 0.5) * W * 0.88, y2, z + W * 0.4 + 0.015], c: R() > 0.55 ? '#fff3a8' : '#fffaf0' }); };
    b(lw, h * 0.72, 0); b(lw * 0.68, h * 0.28, h * 0.72); if (i % 2) g.add(mesh(new THREE.ConeGeometry(lw * 0.24, lw * 0.9, 24), laque(pal[(i + 2) % 5]), [x, h + lw * 0.45, z])); }
  g.add(semis(slab(0.27, 0.38, 0.06, 0.06, 0.02), laque('#ffffff', 0.35), fen), semis(new THREE.BoxGeometry(1, 1, 1), laque('#fffaf0', 0.3), cor)); return g;
}

// ---------- affiche qui se décolle (coin bas droit) ----------
export function affiche(w, h, draw) {
  const N = 30, geo = new THREE.PlaneGeometry(w, h, N, N), P0 = Float32Array.from(geo.attributes.position.array), tx = canvasTexture(640, Math.round(640 * h / w), draw), g = new THREE.Group();
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 })), d = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#fff3dc', roughness: 0.8, side: THREE.BackSide })); f.castShadow = d.castShadow = f.receiveShadow = true; g.add(f, d);
  let avant = -1; g.userData.decolle = (k) => { if (k === avant) return; avant = k; const A = geo.attributes.position, L = Math.hypot(w, h), dx = 0.62, dy = -0.785, r = 0.3, s0 = L / 2 * 1.02 - k * L; for (let i = 0; i < A.count; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], s = x * dx + y * dy, e = s - s0; if (e <= 0) { A.setXYZ(i, x, y, 0); continue; } const a = e / r, ns = a < Math.PI ? Math.sin(a) * r : -(e - Math.PI * r), z = a < Math.PI ? (1 - Math.cos(a)) * r : 2 * r; A.setXYZ(i, x + dx * (ns - e), y + dy * (ns - e), z); } A.needsUpdate = true; geo.computeVertexNormals(); };
  g.userData.decolle(0); return g;
}

// ---------- pop-corn, seau, clap ----------
let pc; export const popcorn = () => pc ??= [3, 8].map((s) => { const R = rng(s * 7919); R(); const L = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + R() * 0.6, e = (R() - 0.5) * 2; return [[Math.cos(a) * 0.13, e * 0.1, Math.sin(a) * 0.13], 0.085 + R() * 0.055]; }); return sdfMesh((x, y, z) => { let d = Math.hypot(x, y, z) - 0.12; for (const [c, r] of L) d = smin(d, Math.hypot(x - c[0], y - c[1], z - c[2]) - r - 0.006 * Math.sin(x * 60) * Math.sin(y * 55) * Math.sin(z * 58), 0.03); return d; }, [[-0.32, -0.3, -0.32], [0.32, 0.3, 0.32]], 22); });
export const matPop = () => new THREE.MeshPhysicalMaterial({ color: '#fff3b8', roughness: 0.62, sheen: 0.4, sheenColor: new THREE.Color('#ffe9a8'), emissive: '#ffd24a', emissiveIntensity: 0.14 });
export const rayures = (a, b, n = 10, biais = 0) => { const t = canvasTexture(1024, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 1024, 128); g.fillStyle = b; for (let i = -1; i < n + 1; i++) { const x = i * 1024 / n; g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 512 / n, 128); g.lineTo(x + 512 / n + biais, 0); g.lineTo(x + biais, 0); g.fill(); } }); return t; };
export function seau(r = 0.9, h = 1.7) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(r, r * 0.74, h, 64, 1, true), new THREE.MeshPhysicalMaterial({ map: rayures('#fffaf0', C.fraise, 12), roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide }), [0, h / 2, 0]), mesh(new THREE.TorusGeometry(r, 0.05, 12, 64).rotateX(Math.PI / 2), laque('#fffaf0'), [0, h, 0])); return g; }
/** clap géant : ardoise (w × h) dont le dessus porte la mâchoire ; userData.ouvre(angle) */
export function clap(w = 7, h = 5) {
  const g = new THREE.Group(), e = 0.9, ra = rayures('#fffaf0', C.violet, 6, 90), cote = laque('#3fb8f5', 0.3);
  g.add(mesh(slab(w, h, e, 0.18, 0.06), cote, [0, -h / 2 - 0.8, 0]));
  const ar = canvasTexture(1024, Math.round(1024 * h / w), (c) => { const H = Math.round(1024 * h / w); c.fillStyle = '#16a3a0'; c.fillRect(0, 0, 1024, H); c.strokeStyle = '#eafff8'; c.lineWidth = 7; c.strokeRect(26, 26, 972, H - 52); txt(c, 'THE REPLICA', 512, 130, 118, '#fffef0', 900); c.lineWidth = 7; c.beginPath(); c.moveTo(26, 225); c.lineTo(998, 225); c.moveTo(26, 530); c.lineTo(998, 530); c.stroke(); txt(c, 'COURT MÉTRAGE', 512, 622, 92, '#ffe36a', 880); });
  g.add(mesh(new THREE.PlaneGeometry(w * 0.95, h * 0.93), new THREE.MeshStandardMaterial({ map: ar, roughness: 0.75 }), [0, -h / 2 - 0.8, e / 2 + 0.012], false));
  const barre = () => { const b = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ map: ra, roughness: 0.3, clearcoat: 0.7 }), u = laque('#fffaf0'); b.add(mesh(new THREE.BoxGeometry(w, 0.78, e), [u, u, u, u, m, m])); return b; };
  const bas = barre(); bas.position.y = -0.4; g.add(bas); const P = new THREE.Group(); P.position.set(-w / 2, 0, 0); g.add(P); const ht = barre(); ht.position.set(w / 2, 0.4, 0); P.add(ht); g.add(mesh(cyl(0.22, e + 0.16, 32).rotateX(Math.PI / 2), chrome(C.citron), [-w / 2 + 0.25, -0.02, 0]));
  g.userData.ouvre = (a) => (P.rotation.z = a); return g;
}

// ---------- cœur dodu (1 de large) ----------
let cd; export const coeurDodu = () => cd ??= (() => { const K = 2.28; return sdfMesh((x, y, z) => { x *= K; y *= K; z *= K; const a = x * x + 2.25 * z * z + y * y - 1; return (a - Math.cbrt(x * x + 0.1125 * z * z) * y) / K / 2; }, [[-0.54, -0.48, -0.34], [0.54, 0.58, 0.34]], 90); })();
