// Contrôle aux frontières : passeport qui s'ouvre, carte, buste en tranches, objectif, cryptex, tour d'hôtel, tampon.
import { THREE, mat, mesh, slab, canvasTexture, rng, lerp, clamp } from '/engine/studio/index.js';
import { softbox, swarm } from '/engine/studio/fx.js';
import { sdfMesh, smin, smax, capsule, ellipsoid } from '/engine/studio/sdf.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
export const CYAN = '#35c8ff';
// azimut 90 = côté caméra (+z), 0 = droite, 180 = gauche, -90 = fond
export const GIVRE = [{ az: 140, el: 30, w: 34, h: 76, color: '#ffffff', power: 8 }, { az: 50, el: 12, w: 8, h: 110, color: '#e6f3ff', power: 7 }, { az: -6, el: 4, w: 15, h: 130, color: '#22b8ff', power: 11 }, { az: -168, el: 8, w: 15, h: 110, color: '#7f9cc4', power: 6 }, { az: 90, el: 52, w: 70, h: 16, color: '#f3f8ff', power: 4 }, { az: 95, el: 0, w: 60, h: 50, color: '#a9b8cc', power: 0.4 }, { az: 0, el: 80, w: 360, h: 22, color: '#ffffff', power: 2.5 }, { az: -90, el: 15, w: 50, h: 30, color: '#c4d6ea', power: 0.7 }];
export const env = () => softbox(GIVRE, '#06080d');
export const acier = (c = '#b9c0cc', r = 0.26, m = 0.75) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r });
export const sombre = (c = '#333945', r = 0.38) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.6, roughness: r, clearcoat: 0.3 });
export const laque = (c = '#12151c', r = 0.22) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.08 });
export const lueur = (c = CYAN, i = 3) => mat.light(c, i);

// ---------- papiers ----------
/** portrait anonyme : une silhouette, jamais un visage */
export function silhouette(g, x, y, w, h, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const l = g.createLinearGradient(x, y, x, y + h); l.addColorStop(0, o.haut ?? '#b9c4d2'); l.addColorStop(1, o.bas ?? '#8794a6'); g.fillStyle = l; g.fillRect(x, y, w, h);
  g.fillStyle = o.c ?? '#1c232f'; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.4, w * 0.21, h * 0.225, 0, 0, 7); g.fill(); g.fillRect(x + w * 0.41, y + h * 0.55, w * 0.18, h * 0.2);
  g.beginPath(); g.moveTo(x + w * 0.06, y + h); g.bezierCurveTo(x + w * 0.08, y + h * 0.74, x + w * 0.3, y + h * 0.72, x + w * 0.42, y + h * 0.67); g.lineTo(x + w * 0.58, y + h * 0.67); g.bezierCurveTo(x + w * 0.7, y + h * 0.72, x + w * 0.92, y + h * 0.74, x + w * 0.94, y + h); g.fill(); g.restore();
}
const guillo = (g, w, h, c) => { g.strokeStyle = c; g.lineWidth = 2; for (let k = 0; k < 26; k++) { g.beginPath(); for (let x = 0; x <= w; x += 12) { const y = h * (k / 25) + 26 * S(x / 70 + k * 0.5) + 12 * S(x / 23 - k); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
export function page(g, W = 1000, H = 1420) {
  const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, '#e9eef3'); l.addColorStop(1, '#cfd9e3'); g.fillStyle = l; g.fillRect(0, 0, W, H); guillo(g, W, H, 'rgba(60,130,170,.22)');
  g.fillStyle = '#17202d'; g.font = '800 74px M'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('PASSEPORT', 70, 110); g.fillStyle = '#2a7fa6'; g.fillRect(70, 165, W - 140, 8);
  silhouette(g, 70, 225, 440, 570); g.fillStyle = '#5b6878'; g.font = '700 44px M'; g.fillText('NOM', 560, 265); g.fillText('VALIDE', 560, 620);
  g.fillStyle = '#101722'; g.font = '900 170px M'; g.fillText('TOI', 552, 400, 380); g.font = '800 92px M'; g.fillText('2031', 558, 715, 380);
  g.fillStyle = 'rgba(23,32,45,.55)'; for (const [x, y, w] of [[560, 500, 300], [560, 540, 210], [70, 870, 560], [70, 920, 420]]) g.fillRect(x, y, w, 16);
  g.fillStyle = '#17202d'; g.font = '700 62px monospace'; g.fillText('P<TOI<<<<<<<<<<<<<<<<<<', 60, 1220, W - 120); g.fillText('0000000<0TOI0000000<<<<0', 60, 1310, W - 120);
}
const grain = () => { const t = canvasTexture(512, 512, (g) => { const R = rng(11); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = R() > 0.5 ? 255 : 0; g.strokeStyle = `rgba(${v},${v},${v},.22)`; g.lineWidth = 1 + R() * 2; g.beginPath(); g.arc(R() * 512, R() * 512, 2 + R() * 6, R() * 6, R() * 6 + 2); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const dore = (g, W, H, txt, fond, c) => { g.fillStyle = fond; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px M'; g.fillText(txt, W / 2, 250, W * 0.8);
  g.lineWidth = 13; const y = 760, r = 235; g.beginPath(); g.arc(W / 2, y, r, 0, 7); g.stroke(); g.lineWidth = 9; for (const k of [0.36, 0.74]) { g.beginPath(); g.ellipse(W / 2, y, r * k, r, 0, 0, 7); g.stroke(); } for (const k of [-0.55, 0, 0.55]) { const q = r * Math.sqrt(1 - k * k); g.beginPath(); g.moveTo(W / 2 - q, y + k * r); g.lineTo(W / 2 + q, y + k * r); g.stroke(); }
  g.lineWidth = 10; g.strokeRect(W / 2 - 75, 1150, 150, 96); g.beginPath(); g.arc(W / 2, 1198, 24, 0, 7); g.stroke(); };
let G0; const cuirG = () => (G0 ??= grain());
export function cuir(txt = 'PASSEPORT') { const a = canvasTexture(1000, 1420, (g) => dore(g, 1000, 1420, txt, '#1a2740', '#dfe6ee')), m = canvasTexture(1000, 1420, (g) => dore(g, 1000, 1420, txt, '#000', '#fff')); m.colorSpace = THREE.NoColorSpace; const b = cuirG().clone(); b.repeat.set(2, 2.8); b.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: a, metalnessMap: m, metalness: 0.6, roughness: 0.42, bumpMap: b, bumpScale: 1.4, clearcoat: 0.25, emissive: '#ffffff', emissiveMap: m, emissiveIntensity: 0.12 }); }
let P0; export const texPage = () => (P0 ??= canvasTexture(1000, 1420, (g) => page(g)));
export const papier = (t, e = 0.14) => new THREE.MeshPhysicalMaterial({ map: t, color: '#a3adb8', roughness: 0.6, specularIntensity: 0.4, clearcoat: 0.12, clearcoatRoughness: 0.3, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: e });
/** passeport : largeur w ; userData.ouvre(k 0..1) ; face avant +z, charnière à gauche */
export function passeport(w = 3, { texte = 'PASSEPORT', pageM = papier(texPage()) } = {}) {
  const h = w * 1.42, e = w * 0.028, g = new THREE.Group(), co = new THREE.MeshPhysicalMaterial({ color: '#1a2740', roughness: 0.45, clearcoat: 0.3, bumpMap: cuirG(), bumpScale: 1 }), r = w * 0.05;
  g.add(mesh(slab(w, h, e, r, e * 0.3), co, [0, 0, -e * 1.8]));
  for (let i = 0; i < 5; i++) g.add(mesh(slab(w * (0.972 - i * 0.003), h * 0.972, e * 0.5, r * 0.9, e * 0.06), mat.matte(i % 2 ? '#7f8995' : '#a3adb8', 0.7), [-w * 0.006, 0, -e * (1.05 - i * 0.5)]));
  g.add(mesh(new THREE.PlaneGeometry(w * 0.95, h * 0.955), pageM, [-w * 0.006, 0, e * 1.22], false));
  const ch = new THREE.Group(); ch.position.set(-w / 2, 0, e * 1.0); const cv = mesh(slab(w, h, e, r, e * 0.3), co, [w / 2, 0, e]); ch.add(cv, mesh(new THREE.PlaneGeometry(w * 0.95, h * 0.955), cuir(texte), [w / 2, 0, e * 1.52], false));
  const ga = mesh(new THREE.PlaneGeometry(w * 0.95, h * 0.955), mat.matte('#9fb2c4', 0.7), [w / 2, 0, e * 0.48], false); ga.rotation.y = PI; ch.add(ga); g.add(ch, mesh(new THREE.CylinderGeometry(e * 1.5, e * 1.5, h * 0.985, 20), co, [-w / 2 + e * 0.4, 0, -e * 0.2]));
  g.userData = { w, h, e, ouvre: (k) => (ch.rotation.y = -k * PI * 0.96) }; return g;
}
/** passeports fermés en instances */
export function nuee(n, w, place, { verso = true } = {}) {
  const h = w * 1.42, e = w * 0.1, co = new THREE.MeshPhysicalMaterial({ color: '#1a2740', roughness: 0.45, clearcoat: 0.3 }), pa = mat.matte('#dfe6ed', 0.7), m = swarm(new THREE.BoxGeometry(w, h, e), [pa, co, pa, pa, cuir(), verso ? papier(texPage(), 0.2) : co], n, place); m.castShadow = m.receiveShadow = true; return m;
}
/** copie de carte d'identité (paysage 1400 x 890) ; marque : avancement 0..1 du filigrane gravé */
export function carte(g, marque = 0, lignes = ['POUR : HÔTEL', 'LE 20/12/2026'], bleu = '#0068b8') {
  const W = 1400, H = 890, l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, '#eef2f5'); l.addColorStop(1, '#cdd8e2'); g.fillStyle = l; g.fillRect(0, 0, W, H); guillo(g, W, H, 'rgba(60,130,170,.20)');
  g.fillStyle = '#17202d'; g.font = '800 70px M'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('CARTE D’IDENTITÉ', 70, 92); g.fillStyle = '#2a7fa6'; g.fillRect(70, 145, W - 140, 8);
  silhouette(g, 70, 205, 410, 530); g.fillStyle = '#5b6878'; g.font = '700 46px M'; g.fillText('NOM', 560, 245); g.fillStyle = '#101722'; g.font = '900 160px M'; g.fillText('TOI', 552, 370);
  g.fillStyle = 'rgba(23,32,45,.5)'; for (const [y, w] of [[500, 520], [550, 400], [600, 460], [790, 900]]) g.fillRect(560 - (y > 700 ? 490 : 0), y, w, 18);
  g.fillStyle = '#d9b978'; g.beginPath(); g.roundRect(1110, 225, 190, 150, 26); g.fill(); g.strokeStyle = '#7d6330'; g.lineWidth = 5; g.strokeRect(1165, 265, 80, 70); for (const y of [265, 335]) { g.beginPath(); g.moveTo(1110, y); g.lineTo(1300, y); g.stroke(); }
  if (marque > 0) { g.save(); g.translate(W / 2, H / 2); g.rotate(-0.3); g.textAlign = 'center'; g.font = '900 150px M'; const x0 = -860, N = 2, L = 205; for (let i = 0; i < N; i++) { const k = clamp(marque * N - i); if (k <= 0) continue; g.save(); g.beginPath(); g.rect(x0, (i - 0.5) * L - L / 2, 1720 * k, L); g.clip(); g.fillStyle = bleu; g.globalAlpha = 0.92; g.fillText(lignes[i], 0, (i - 0.5) * L, 1240); g.restore(); } g.restore(); }
}
/** position (0..1, 0..1) de la pointe du laser sur la carte */
export function pointe(k) { const i = Math.min(1, Math.floor(k * 2)), u = clamp(k * 2 - i), x = -620 + 1240 * u, y = (i - 0.5) * 205 + 60 * S(u * 70); return [(700 + x * C(-0.3) - y * S(-0.3)) / 1400, (445 + x * S(-0.3) + y * C(-0.3)) / 890]; }

// ---------- buste ----------
const tete = (x, y, z) => { const a = Math.abs(x); let d = smin(ellipsoid(x, y, z, [0, 0.45, -0.1], [0.77, 0.93, 0.96]), ellipsoid(x, y, z, [0, -0.2, 0.2], [0.6, 0.86, 0.66]), 0.3);
  d = smin(d, ellipsoid(x, y, z, [0, -0.9, 0.5], [0.24, 0.16, 0.22]), 0.25); d = smin(d, ellipsoid(a, y, z, [0.4, -0.1, 0.55], [0.2, 0.16, 0.22]), 0.22); d = smin(d, capsule(x, y, z, [0, -0.6, -0.2], [0, -1.9, -0.34], 0.41, 0.46), 0.18);
  d = smin(d, capsule(a, y, z, [0, -2.15, -0.34], [1.15, -2.42, -0.34], 0.5, 0.5), 0.45); d = smin(d, capsule(a, y, z, [0.06, 0.31, 0.84], [0.46, 0.3, 0.64], 0.07, 0.07), 0.13);
  d = smax(d, -ellipsoid(a, y, z, [0.3, 0.12, 0.98], [0.2, 0.13, 0.24]), 0.14); d = smin(d, ellipsoid(a, y, z, [0.3, 0.11, 0.66], [0.17, 0.12, 0.15]), 0.04);
  d = smin(d, capsule(x, y, z, [0, 0.24, 0.84], [0, -0.17, 1.02], 0.065, 0.11), 0.12); d = smin(d, ellipsoid(a, y, z, [0.1, -0.2, 0.93], [0.085, 0.07, 0.1]), 0.05);
  d = smin(d, capsule(a, y, z, [0, -0.46, 0.85], [0.18, -0.49, 0.75], 0.05, 0.03), 0.05); d = smin(d, capsule(a, y, z, [0, -0.57, 0.84], [0.14, -0.55, 0.77], 0.055, 0.035), 0.05); return smin(d, ellipsoid(a, y, z, [0.78, 0.05, -0.12], [0.07, 0.22, 0.14]), 0.07); };
/** buste anonyme en N tranches (groupes) ; userData.u : uniformes du faisceau { y, force, grille } */
export function buste(N = 15, { c = '#5d6675', res = 120, jeu = 0.02 } = {}) {
  const u = { y: { value: 9 }, force: { value: 1 }, grille: { value: 0.35 } }, m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.34, metalness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uY: u.y, uF: u.force, uG: u.grille }); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
    s.fragmentShader = 'varying vec3 vO; uniform float uY, uF, uG;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float dd = vO.y - uY; float bande = exp(-dd*dd*900.) * 6. + exp(-abs(dd)*5.) * .35; float li = smoothstep(.43,.5,abs(fract(vO.y*14.)-.5)) + smoothstep(.43,.5,abs(fract(atan(vO.x, vO.z+.1)*7.)-.5)); float vu = smoothstep(0.,.03,dd); totalEmissiveRadiance += vec3(.12,.62,1.) * uF * (bande + li * vu * uG);'); };
  const g = new THREE.Group(), y0 = -2.4, y1 = 1.42, h = (y1 - y0) / N, T = [];
  for (let i = 0; i < N; i++) { const a = y0 + i * h, b = a + h, f = N === 1 ? (x, y, z) => smax(tete(x, y, z), y0 - y, 0.02) : (x, y, z) => smax(tete(x, y, z), Math.max(a + jeu / 2 - y, y - b + jeu / 2), 0.018), q = new THREE.Group(), w = a < -1.6 ? 1.75 : 0.95; q.add(mesh(sdfMesh(f, [[-w, a - 0.05, -1.2], [w, b + 0.05, 1.25]], Math.round(res * Math.max(1, w / 1.2))), m)); g.add(q); T.push(q); }
  g.userData = { T, u, m }; return g;
}

// ---------- mécanique ----------
/** objectif géant, axe +z, rayon r ; userData.iris(k 0 fermé..1 ouvert) */
export function objectif(r = 2) {
  const g = new THREE.Group(), p = [[1.0, -1.6], [1.12, -1.55], [1.12, -0.7], [1.2, -0.66], [1.2, -0.2], [1.14, -0.16], [1.14, 0.35], [1.22, 0.4], [1.22, 0.72], [1.1, 0.76], [1.02, 0.6], [0.98, 0.3], [0.9, 0.26], [0.86, 0.0], [0.8, -0.05], [0.78, -0.5]].map(([x, y]) => new THREE.Vector2(x * r, y * r)); g.add(mesh(new THREE.LatheGeometry(p, 128).rotateX(PI / 2), new THREE.MeshPhysicalMaterial({ color: '#20242d', metalness: 0.6, roughness: 0.32, clearcoat: 0.4, side: THREE.DoubleSide })));
  for (let i = 0; i < 90; i++) { const a = i / 90 * 2 * PI, b = mesh(new THREE.BoxGeometry(r * 0.03, r * 0.035, r * 0.4), sombre('#3b414e'), [C(a) * r * 1.215, S(a) * r * 1.215, -r * 0.43]); b.rotation.z = a; g.add(b); }
  g.add(mesh(new THREE.TorusGeometry(r * 1.06, r * 0.018, 12, 128), lueur(CYAN, 4), [0, 0, r * 0.69], false), mesh(new THREE.CircleGeometry(r * 0.9, 64), mat.light('#37c2ff', 2.2), [0, 0, -r * 0.42], false));
  const L = [], sh = new THREE.Shape(); sh.moveTo(r * 0.85, 0); sh.absarc(0, 0, r * 0.85, 0, PI); sh.closePath(); const bg = new THREE.ExtrudeGeometry(sh, { depth: r * 0.006, bevelEnabled: true, bevelThickness: r * 0.006, bevelSize: r * 0.004, bevelSegments: 2, curveSegments: 40 });
  for (let i = 0; i < 9; i++) { const q = new THREE.Group(), b = mesh(bg, acier('#b4becb', 0.24)); b.rotation.y = 0.07; b.position.z = -r * 0.3 + i * r * 0.006; q.rotation.z = i / 9 * 2 * PI; q.add(b); g.add(q); L.push({ b, q, i }); }
  for (const [a, z] of [[0.84, 0.02], [0.7, -0.12]]) g.add(mesh(new THREE.TorusGeometry(r * a, r * 0.012, 10, 96), lueur(CYAN, 1.6), [0, 0, r * z], false));
  const v = mesh(new THREE.SphereGeometry(r * 1.5, 64, 32, 0, 2 * PI, 0, 0.6).rotateX(PI / 2).translate(0, 0, -r * 0.95), new THREE.MeshPhysicalMaterial({ color: '#0a2a44', roughness: 0.12, transparent: true, opacity: 0.1, depthWrite: false, specularIntensity: 0 }), [0, 0, 0], false); g.add(v);
  g.userData.iris = (k) => L.forEach(({ b, q, i }) => { b.position.y = r * 0.36 * k; q.rotation.z = i / 9 * 2 * PI + k * 0.9; }); g.userData.iris(0.5); return g;
}
/** cryptex : mots = suites de caractères ; chaque bague porte 10 faces */
export function cryptex(avant, apres, { r = 1.15, l = 0.74 } = {}) {
  const g = new THREE.Group(), n = avant.length, B = [], A = 'K7XQ4R9ZT2BM8HW5', tx = new Map(), face = (ch, vert) => { const k = ch + vert; if (!tx.has(k)) { const t = canvasTexture(160, 160, (c) => { const q = c.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, '#2c333f'); q.addColorStop(1, '#1a1f28'); c.fillStyle = q; c.fillRect(0, 0, 160, 160); c.fillStyle = vert ? '#7fe0ff' : '#eef3f8'; c.font = '900 118px M'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 80, 88); }); tx.set(k, new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.5, emissive: '#fff', emissiveMap: t, emissiveIntensity: vert ? 0.75 : 0.25 })); } return tx.get(k); }, cote = 2 * r * Math.tan(PI / 10);
  for (let i = 0; i < n; i++) { const q = new THREE.Group(), x = (i - (n - 1) / 2) * (l + 0.05); q.position.x = x; q.add(mesh(new THREE.CylinderGeometry(r / C(PI / 10) - 0.03, r / C(PI / 10) - 0.03, l, 10, 1).rotateY(PI / 10).rotateZ(PI / 2), sombre('#2a303b', 0.3)));
    for (let j = 0; j < 10; j++) { const a = j / 10 * 2 * PI, ch = j === 0 ? avant[i] : j === 5 ? apres[i] : A[(i * 3 + j) % 16], f = mesh(new THREE.PlaneGeometry(l * 0.94, cote * 0.94), face(ch, j === 5 ? 1 : 0), [0, S(a) * (r + 0.004), C(a) * (r + 0.004)], false); f.rotation.x = -a; q.add(f); }
    for (const e of [-1, 1]) q.add(mesh(new THREE.TorusGeometry(r * 1.045, 0.028, 10, 64).rotateY(PI / 2), acier('#c9d0da', 0.18), [e * l / 2, 0, 0])); g.add(q); B.push(q); }
  const L = n * (l + 0.05); for (const e of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(r * 1.16, r * 1.16, 0.42, 96).rotateZ(PI / 2), acier('#aab2bf', 0.22), [e * (L / 2 + 0.22), 0, 0]), mesh(new THREE.CylinderGeometry(r * 0.8, r * 1.02, 0.3, 64).rotateZ(-e * PI / 2), sombre(), [e * (L / 2 + 0.58), 0, 0]), mesh(new THREE.TorusGeometry(r * 1.17, 0.03, 10, 96).rotateY(PI / 2), lueur(CYAN, 3), [e * (L / 2 + 0.04), 0, 0], false));
  g.userData.tourne = (i, k) => (B[i].rotation.x = k * PI); return g;
}
/** logo extrudé depuis un chemin SVG 24x24 (THREE.SVGLoader fourni) */
export function logo(SVGLoader, d, taille, m, ep = 1.4) {
  const sv = new SVGLoader().parse(`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`), geo = new THREE.ExtrudeGeometry(sv.paths.flatMap((p) => SVGLoader.createShapes(p)), { depth: ep, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.06, bevelSegments: 2, curveSegments: 12 }).translate(-12, -12, 0), k = taille / 24; geo.scale(k, -k, k);
  const a = geo.index ? geo.toNonIndexed() : geo, p = a.attributes.position; for (let i = 0; i < p.count; i += 3) { const u = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...u); } a.computeVertexNormals(); return mesh(a, m);
}
/** tampon de métal et bois sombre ; face encreuse vers -y */
export function tampon(w = 3.2, d = 1.5) {
  const g = new THREE.Group(), p = [[0, 0], [0.5, 0], [0.5, 0.12], [0.26, 0.3], [0.2, 0.8], [0.3, 1.25], [0.46, 1.6], [0.44, 2.05], [0.26, 2.3], [0, 2.36]].map(([x, y]) => new THREE.Vector2(x * 1.15, y * 1.1));
  g.add(mesh(slab(w, 0.16, d, 0.04), mat.matte('#0d4866', 0.6), [0, 0.08, 0]), mesh(slab(w * 1.03, 0.36, d * 1.06, 0.06, 0.04), acier('#b8c0cc', 0.2), [0, 0.35, 0]), mesh(new THREE.LatheGeometry(p, 64), laque('#191c24', 0.16), [0, 0.52, 0]), mesh(new THREE.TorusGeometry(0.34, 0.05, 12, 48).rotateX(PI / 2), acier('#e2e7ee', 0.12), [0, 0.86, 0])); return g;
}
export const ancre = (txt, c = '#0a86c4') => { const t = canvasTexture(900, 420, (g) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 20; g.beginPath(); g.roundRect(24, 24, 852, 372, 40); g.stroke(); g.font = '900 178px M'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 450, 218, 770); g.globalCompositeOperation = 'destination-out'; const R = rng(5); for (let i = 0; i < 420; i++) { g.globalAlpha = 0.5 * R(); g.beginPath(); g.arc(R() * 900, R() * 420, R() * 5, 0, 7); g.fill(); } }); return t; };
