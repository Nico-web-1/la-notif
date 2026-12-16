// Objets de « Une clé pour tout » : clés, cadenas, robots-voleurs, portes, coffre, enveloppes, aimant.
import { THREE, mat, mesh, slab, sign, canvasTexture, rng } from '/engine/studio/index.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const nu = (g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); g.groups = []; return g; };
export const colle = (l) => mergeGeometries(l.map(nu));
const cyl = (r, h, n = 28, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n), mv = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z), tore = (R, r, a = 6.28319, n = 40) => new THREE.TorusGeometry(R, r, 12, n, a);
export const C = { laiton: '#d99a35', acier: '#aeb4c0', rouge: '#ff2818' };
export const laiton = (c = C.laiton, r = 0.24) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r, clearcoat: 0.3, clearcoatRoughness: 0.2 });

// --- clés : anneau en x=0, pointe en x=1 ---
const ANNEAU = {
  rond: () => 0.17, trefle: (a) => 0.155 * (1 + 0.25 * Math.cos(3 * a + Math.PI)), carre: (a) => 0.15 / Math.pow(Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5, 0.2),
  hexa: (a) => 0.18 * Math.cos(Math.PI / 6) / Math.cos(((a + 6.28319) % (Math.PI / 3)) - Math.PI / 6), fleur: (a) => 0.165 * (1 + 0.12 * Math.cos(6 * a)), ovale: (a) => 0.12 / Math.hypot(Math.cos(a) * 0.62, Math.sin(a) * 0.7) * 0.95,
};
export function cleGeo(forme = 'rond', dents = [0.2, 0.12, 0.2, 0.15]) {
  const f = ANNEAU[forme], tour = (k) => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * 6.28319; return new THREE.Vector2(Math.cos(a) * f(a) * k, Math.sin(a) * f(a) * k); });
  const s = new THREE.Shape(tour(1)); s.holes.push(new THREE.Path(tour(0.6).reverse()));
  const anneau = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4 }); anneau.translate(0, 0, -0.015);
  const p = new THREE.Shape(), x0 = 0.62, w = 0.26 / dents.length; p.moveTo(x0, 0);
  dents.forEach((d, i) => { p.lineTo(x0 + i * w, -d); p.lineTo(x0 + (i + 0.72) * w, -d); p.lineTo(x0 + (i + 0.72) * w, -0.075); p.lineTo(x0 + (i + 1) * w, -0.075); }); p.lineTo(x0 + 0.26, 0);
  const pan = new THREE.ExtrudeGeometry(p, { depth: 0.026, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 }); pan.translate(0, 0, -0.013);
  const tige = mv(cyl(0.032, 0.78).rotateZ(Math.PI / 2), 0.56), col = [0.19, 0.225, 0.26, 0.58].map((x, i) => mv(cyl(i === 1 ? 0.056 : 0.045, 0.02).rotateZ(Math.PI / 2), x));
  return colle([anneau, pan, tige, ...col, mv(new THREE.SphereGeometry(0.032, 20, 14), 0.95)]);
}
/** clé seule, centrée sur son milieu */
export function cle({ forme, dents, color, rough } = {}) { const g = new THREE.Group(), m = mesh(cleGeo(forme, dents), laiton(color, rough), [-0.5, 0, 0]); g.add(m); g.userData.m = m; return g; }
export function etiquette(txt, w = 0.46, h = 0.17, { fond = '#f3e7cf', encre = '#1b1512', fil = true } = {}) {
  const g = new THREE.Group(), e = sign(w, h, (c, t, W, H) => { c.fillStyle = fond; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = encre; c.font = `900 ${H * 0.5}px M`; c.fillText(txt, W / 2, H * 0.54, W * 0.86); }, { depth: 0.014, color: fond, roughness: 0.75 });
  e.position.y = -h / 2 - 0.05; g.add(e); if (fil) { const a = mesh(tore(0.04, 0.006), mat.metal('#d8dbe2', 0.25), [0, -0.02, 0]); g.add(a); } return g;
}

// --- cadenas ---
const PW = 0.66, PH = 0.54, PD = 0.2;
export function faceCadenas(nom, fond = '#3a414e', encre = '#f4f6fb') {
  return canvasTexture(1024, 838, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 838); l.addColorStop(0, fond); l.addColorStop(1, '#20242d'); g.fillStyle = l; g.fillRect(0, 0, 1024, 838);
    const R = rng(3); g.globalAlpha = 0.1; g.strokeStyle = '#fff'; for (let i = 0; i < 240; i++) { const y = R() * 838, x = R() * 800; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 80 + R() * 260, y + R() * 4); g.stroke(); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 10; g.strokeRect(46, 46, 932, 746); g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 170px M'; g.fillText(nom, 512, 250, 850);
    g.fillStyle = '#c9974a'; g.beginPath(); g.arc(512, 540, 118, 0, 7); g.fill(); g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(512, 515, 40, 0, 7); g.fill(); g.beginPath(); g.moveTo(490, 530); g.lineTo(534, 530); g.lineTo(552, 625); g.lineTo(472, 625); g.fill();
  });
}
export function anse() { const c = new THREE.CatmullRomCurve3([[-0.19, 0], [-0.19, 0.2], [-0.17, 0.31], [-0.1, 0.39], [0, 0.42], [0.1, 0.39], [0.17, 0.31], [0.19, 0.2], [0.19, 0]].map(([x, y]) => V(x, y, 0)), false, 'catmullrom', 0.4); return mesh(new THREE.TubeGeometry(c, 80, 0.042, 20), mat.metal('#d3d8e2', 0.16)); }
export function cadenas(nom, fond, encre) {
  const g = new THREE.Group(), b = mesh(slab(PW, PH, PD, 0.07, 0.016), mat.metal(fond ?? '#4a5261', 0.35)), f = mesh(new THREE.PlaneGeometry(PW * 0.93, PH * 0.92), new THREE.MeshPhysicalMaterial({ map: faceCadenas(nom, fond, encre), metalness: 0.35, roughness: 0.42 }), [0, 0, PD / 2 + 0.002], false), a = anse();
  a.position.y = PH / 2 - 0.02; g.add(b, f, a); g.userData.anse = a; return g;
}
/** le même cadenas, en éclats : [{ mesh, centre, points }] */
export function eclatsCadenas(nom) {
  const R = rng(21), nx = 6, ny = 5, P = [], tex = faceCadenas(nom), out = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push([(i / nx - 0.5 + (i % nx ? (R() - 0.5) * 0.11 : 0)) * PW, (j / ny - 0.5 + (j % ny ? (R() - 0.5) * 0.13 : 0)) * PH]);
  const devant = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.35, roughness: 0.42 }), tranche = mat.metal('#c7ccd6', 0.38);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = P[j * 7 + i], b = P[j * 7 + i + 1], c = P[(j + 1) * 7 + i + 1], d = P[(j + 1) * 7 + i];
    for (const tri of R() > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, e = PD * (0.45 + R() * 0.5), s = new THREE.Shape(tri.map(([x, y]) => new THREE.Vector2(x - cx, y - cy)));
      const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }); g.translate(0, 0, PD / 2 - e); const p = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) + cx) / PW + 0.5, (p.getY(k) + cy) / PH + 0.5);
      const dz = PD / 2 - e / 2; g.translate(0, 0, -dz); out.push({ mesh: mesh(g, [devant, tranche]), centre: [cx, cy, dz], points: new Float32Array(g.attributes.position.array) });
    }
  }
  return out;
}

// --- colis ---
export function colis(w = 1.5, h = 1.05, d = 1) {
  const g = new THREE.Group(), fib = canvasTexture(1024, 1024, (c) => { const R = rng(44); c.fillStyle = '#b08a62'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() > 0.5 ? '70,45,25' : '235,205,165'},${0.05 + R() * 0.12})`; c.fillRect(R() * 1024, R() * 1024, 3 + R() * 26, 1 + R() * 1.5); } for (let i = 0; i < 128; i++) { c.fillStyle = 'rgba(60,38,20,.07)'; c.fillRect(i * 8, 0, 3, 1024); } }); fib.wrapS = fib.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: fib, bumpMap: fib, bumpScale: 0.6, roughness: 0.92 }); g.add(mesh(slab(w, h, d, 0.025, 0.012), m, [0, h / 2, 0]));
  const ruban = new THREE.MeshPhysicalMaterial({ color: '#d9b27c', roughness: 0.3, clearcoat: 0.5 }), acier = mat.metal('#8d95a3', 0.3);
  g.add(mesh(new THREE.BoxGeometry(w * 1.002, 0.004, 0.13), ruban, [0, h + 0.002, 0]));
  for (const x of [-w * 0.36, w * 0.36]) g.add(mesh(new THREE.BoxGeometry(0.06, h + 0.016, d + 0.016), acier, [x, h / 2, 0])); g.add(mesh(new THREE.BoxGeometry(w + 0.016, 0.06, d + 0.016), acier, [0, h * 0.78, 0]));
  const eti = mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTexture(600, 400, (c) => { c.fillStyle = '#f1ede2'; c.fillRect(0, 0, 600, 400); const R = rng(8); let x = 40; c.fillStyle = '#17181c'; while (x < 550) { const l = 4 + R() * 14; c.fillRect(x, 210, l, 150); x += l + 4 + R() * 12; } for (let i = 0; i < 3; i++) c.fillRect(40, 40 + i * 50, 420 - i * 90, 22); }) }), [w * 0.14, h * 0.2, d / 2 + 0.011], false); g.add(eti);
  return g;
}

// --- robots-voleurs : regard vers +z, corps de rayon 0,2 ---
const RB = (() => {
  const bras = (s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 0.13, -0.12, 0.06), V(s * 0.19, -0.23, 0.16), V(s * 0.13, -0.25, 0.3), V(s * 0.035, -0.22, 0.38)]), 24, 0.018, 10);
  const corps = colle([new THREE.SphereGeometry(0.2, 48, 32).scale(1, 0.94, 1), ...[-1, 1].map((s) => mv(cyl(0.085, 0.07, 32).rotateZ(Math.PI / 2), s * 0.235)), bras(-1), bras(1), mv(cyl(0.006, 0.16, 8), 0.08, 0.24, -0.04), mv(slab(0.14, 0.03, 0.09, 0.012), 0, 0.19, 0)]);
  const fer = colle([mv(tore(0.1, 0.016), 0, 0, 0.172), mv(tore(0.125, 0.006), 0, 0, 0.158), tore(0.2, 0.005, 6.28319, 64).rotateY(Math.PI / 2), ...[-1, 1].flatMap((s) => [mv(tore(0.085, 0.012).rotateY(Math.PI / 2), s * 0.272), mv(cyl(0.03, 0.02, 20).rotateZ(Math.PI / 2), s * 0.276), mv(new THREE.SphereGeometry(0.026, 16, 12), s * 0.19, -0.23, 0.16), mv(slab(0.02, 0.07, 0.04, 0.006), s * 0.03, -0.22, 0.39)]), mv(new THREE.SphereGeometry(0.014, 12, 10), 0.08, 0.32, -0.04)]);
  return { corps, fer, oeil: mv(new THREE.SphereGeometry(0.09, 32, 20).scale(1, 1, 0.5), 0, 0, 0.165), pupille: mv(new THREE.SphereGeometry(0.04, 24, 16).scale(1, 1, 0.35), 0, 0, 0.206) };
})();
const matRobot = () => [new THREE.MeshPhysicalMaterial({ color: '#15161b', metalness: 0.55, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.25 }), mat.metal('#8b919e', 0.28), mat.light(C.rouge, 1.6), mat.light('#ffc9a8', 2.2)];
const cleTenue = (forme, dents) => cleGeo(forme, dents).clone().scale(0.55, 0.55, 0.55).rotateY(-Math.PI / 2).translate(0, -0.22, 0.28);
export function robot({ avecCle = false } = {}) {
  const g = new THREE.Group(), M = matRobot(); [RB.corps, RB.fer, RB.oeil, RB.pupille].forEach((x, i) => g.add(mesh(x, M[i], [0, 0, 0], i < 2)));
  const k = mesh(cleTenue(), laiton()); k.visible = avecCle; g.add(k); g.userData = { cle: k, oeil: M[2], pupille: M[3] }; return g;
}
/** n robots en instances ; place(i, t, o) */
export function essaim(n, place, { avecCle = true, ombres = true } = {}) {
  const g = new THREE.Group(), M = matRobot(), L = [RB.corps, RB.fer, RB.oeil, RB.pupille].map((x, i) => new THREE.InstancedMesh(x, M[i], n)); if (avecCle) L.push(new THREE.InstancedMesh(cleTenue(), laiton(), n));
  L.forEach((m, i) => { m.frustumCulled = false; if (ombres && i !== 2 && i !== 3) m.castShadow = m.receiveShadow = true; g.add(m); });
  const o = new THREE.Object3D(); g.userData = { oeil: M[2], pupille: M[3], tick: (t) => { for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); place(i, t, o); o.updateMatrix(); L.forEach((m) => m.setMatrixAt(i, o.matrix)); } L.forEach((m) => (m.instanceMatrix.needsUpdate = true)); } };
  g.userData.tick(0); return g;
}

// --- portes : 1 × 2,1 m, pied en y=0, face vers +z ---
export const PORTE = (() => {
  const cadre = (w, h, x, y, e = 0.035, z = 0.052) => [[w, e, x, y + h / 2], [w, e, x, y - h / 2], [e, h, x - w / 2, y], [e, h, x + w / 2, y]].map(([a, b, cx, cy]) => mv(slab(a + e * 0.5, b, 0.028, 0.008, 0.006), cx, cy, z));
  const bois = [mv(slab(1, 2.1, 0.1, 0.02, 0.01), 0, 1.05, 0), ...cadre(0.66, 0.62, 0, 0.52), ...cadre(0.66, 0.72, 0, 1.55), mv(slab(0.52, 0.48, 0.02, 0.02, 0.008), 0, 0.52, 0.055), mv(slab(0.52, 0.58, 0.02, 0.02, 0.008), 0, 1.55, 0.055)];
  const or = [mv(slab(0.1, 0.26, 0.014, 0.03, 0.005), 0.4, 1.02, 0.057), mv(cyl(0.018, 0.07, 16).rotateX(Math.PI / 2), 0.4, 1.08, 0.09), mv(new THREE.SphereGeometry(0.042, 28, 20), 0.4, 1.08, 0.14)];
  const trou = [mv(cyl(0.015, 0.004, 20).rotateX(Math.PI / 2), 0.4, 0.97, 0.0655), mv(new THREE.BoxGeometry(0.012, 0.045, 0.004), 0.4, 0.945, 0.0655)];
  return { bois: colle(bois), or: colle(or), trou: colle(trou) };
})();
export const peinture = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 });
export function porte(color, label) {
  const g = new THREE.Group(); g.add(mesh(PORTE.bois, peinture(color)), mesh(PORTE.or, laiton()), mesh(PORTE.trou, mat.matte('#050505')));
  if (label) { const p = sign(0.74, 0.2, (c, t, W, H) => { c.fillStyle = '#17130f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e0ab4a'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = '#ffe3a6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${H * 0.62}px M`; c.fillText(label, W / 2, H * 0.55, W * 0.88); }, { depth: 0.02, color: '#b98232', lit: 0.55 }); p.position.set(0, 1.55, 0.08); g.add(p); }
  return g;
}

// --- coffre « boîte mail » ---
export function icone(g, x, y, w, c = '#ffe3a6') { const h = w * 0.66; g.strokeStyle = c; g.lineWidth = w * 0.07; g.lineJoin = 'round'; g.strokeRect(x - w / 2, y - h / 2, w, h); g.beginPath(); g.moveTo(x - w / 2, y - h / 2); g.lineTo(x, y + h * 0.12); g.lineTo(x + w / 2, y - h / 2); g.stroke(); }
export function porteCoffre() {
  const g = new THREE.Group(), prof = [[0, 0.2], [0.5, 0.2], [0.52, 0.17], [0.78, 0.17], [0.8, 0.2], [0.94, 0.2], [0.97, 0.17], [0.97, 0.02], [1.04, 0], [1.04, -0.08], [0.9, -0.1], [0.9, -0.2], [0, -0.2]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(mesh(new THREE.LatheGeometry(prof, 96).rotateX(Math.PI / 2), mat.metal('#79818f', 0.3)));
  g.add(mesh(colle(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.28319; return mv(cyl(0.032, 0.03, 6).rotateX(Math.PI / 2), Math.cos(a) * 0.87, Math.sin(a) * 0.87, 0.21); })), laiton()));
  g.add(mesh(colle(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.28319; return cyl(0.06, 0.2, 24).rotateZ(a + Math.PI / 2).translate(Math.cos(a) * 1.0, Math.sin(a) * 1.0, -0.14); })), mat.metal('#d9dde5', 0.15)));
  const roue = mesh(colle([tore(0.27, 0.028, 6.28319, 64), ...[0, 1, 2, 3, 4].map((i) => cyl(0.018, 0.27, 14).translate(0, 0.135, 0).rotateZ((i / 5) * 6.28319)), cyl(0.07, 0.07, 28).rotateX(Math.PI / 2)]), laiton(), [0, -0.3, 0.32]); g.add(roue, mesh(cyl(0.04, 0.14).rotateX(Math.PI / 2), mat.metal('#777', 0.3), [0, -0.3, 0.25]));
  const pl = sign(1.12, 0.46, (c, t, W, H) => { c.fillStyle = '#17130f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e0ab4a'; c.lineWidth = 8; c.strokeRect(12, 12, W - 24, H - 24); icone(c, W / 2, H * 0.31, 120); c.fillStyle = '#ffe3a6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 104px M'; c.fillText('BOÎTE MAIL', W / 2, H * 0.76, W * 0.86); }, { depth: 0.03, color: '#b98232', lit: 0.65 }); pl.position.set(0, 0.3, 0.225); g.add(pl); g.userData.roue = roue; return g;
}
/** mur percé d'un trou rond (rayon 1) centré en (0, cy) */
export function murRond(w, h, cy, d, m) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -cy); s.lineTo(w / 2, -cy); s.lineTo(w / 2, h - cy); s.lineTo(-w / 2, h - cy); s.closePath(); const t = new THREE.Path(); t.absarc(0, 0, 1.0, 0, 6.28319, true); s.holes.push(t);
  const g = new THREE.Group(); g.position.y = cy; g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 80 }), m, [0, 0, -d]));
  g.add(mesh(new THREE.TorusGeometry(1.1, 0.085, 20, 96), mat.metal('#59606e', 0.35)), mesh(colle(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.28319; return cyl(0.03, 0.03, 6).rotateX(Math.PI / 2).translate(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.09); })), laiton())); return g;
}

// --- enveloppes ---
export const ENV = slab(0.34, 0.23, 0.014, 0.008, 0.003);
export function matEnveloppe() {
  const p = ENV.attributes.position, uv = ENV.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.34 + 0.5, p.getY(i) / 0.23 + 0.5);
  return new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTexture(680, 460, (g) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 680, 460); g.strokeStyle = 'rgba(120,90,60,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 460); g.lineTo(280, 235); g.moveTo(680, 460); g.lineTo(400, 235); g.stroke(); g.fillStyle = '#e8dabd'; g.beginPath(); g.moveTo(0, 0); g.lineTo(340, 285); g.lineTo(680, 0); g.fill(); g.stroke(); g.fillStyle = '#c2261c'; g.beginPath(); g.arc(340, 265, 52, 0, 7); g.fill(); g.strokeStyle = '#7d120c'; g.lineWidth = 8; g.beginPath(); g.arc(340, 265, 34, 0, 7); g.stroke(); }) });
}

// --- électro-aimant de grue ---
export function aimant() {
  const g = new THREE.Group(), noir = mat.metal('#2b2f39', 0.35), prof = [[0, 0.2], [0.18, 0.2], [0.2, 0.14], [0.44, 0.1], [0.48, 0.06], [0.48, -0.08], [0.45, -0.1], [0, -0.1]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(mesh(new THREE.LatheGeometry(prof, 80), noir), mesh(new THREE.TorusGeometry(0.485, 0.02, 14, 80).rotateX(Math.PI / 2), mat.metal('#c9a13a', 0.35)));
  const feu = mat.light(C.rouge, 3); g.add(mesh(tore(0.3, 0.022, 6.28319, 64).rotateX(Math.PI / 2), feu, [0, -0.1, 0], false), mesh(tore(0.478, 0.011, 6.28319, 64).rotateX(Math.PI / 2), feu, [0, -0.05, 0], false));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.28319 + 0.4, p = V(Math.cos(a) * 0.36, 0.11, Math.sin(a) * 0.36); g.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p, V(0, 0.72, 0)), 8, 0.014, 10), mat.metal('#b7bdc9', 0.25))); }
  g.add(mesh(tore(0.06, 0.02), noir, [0, 0.76, 0]), mesh(cyl(0.02, 4, 14), mat.metal('#777e8b', 0.4), [0, 2.8, 0])); g.userData.feu = feu; return g;
}
