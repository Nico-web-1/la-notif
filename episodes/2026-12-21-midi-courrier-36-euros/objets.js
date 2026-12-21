// « La lettre de cuivre » : lettre pliée en trois, box internet, pièces géantes, volet d'acier, page de calendrier, porte.
import { THREE, mat, mesh, slab, canvasTexture, clamp, lerp } from '/engine/studio/index.js';
import { softbox } from '/engine/studio/fx.js';
import { struckCoin } from '/engine/studio/coins.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
export const CUIVRE = '#ff8a2a', VERT = '#39e07a';
// azimut 90 = côté caméra (+z), 0 = droite, 180 = gauche
export const FORGE = [{ az: 140, el: 30, w: 34, h: 76, color: '#fff4e6', power: 8 }, { az: 50, el: 12, w: 8, h: 110, color: '#ffe9d2', power: 6 }, { az: -6, el: 4, w: 15, h: 130, color: '#ff7a18', power: 11 }, { az: -168, el: 8, w: 15, h: 110, color: '#6f7f9c', power: 6 }, { az: 90, el: 52, w: 70, h: 16, color: '#fff6ea', power: 4 }, { az: 95, el: 0, w: 60, h: 50, color: '#a8a09a', power: 0.4 }];
export const env = () => softbox(FORGE, '#07070b');
export const acier = (c = '#b9c0cc', r = 0.26, m = 0.75) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r });
export const sombre = (c = '#30343d', r = 0.38) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.6, roughness: r, clearcoat: 0.3 });
export const laque = (c = '#101217', r = 0.2) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.06 });
export const lueur = (c = CUIVRE, i = 3) => mat.light(c, i);
export const pierre = () => new THREE.MeshPhysicalMaterial({ color: '#1b1c20', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2, metalness: 0.1 });

// ---------- la lettre ----------
const W0 = 1000, H0 = 1414;
export function dessinePage(g, braise = 0) {
  g.fillStyle = '#efe7da'; g.fillRect(0, 0, W0, H0);
  g.fillStyle = '#1c1d22'; g.fillRect(90, 90, 120, 120); g.fillStyle = '#ff7a18'; g.fillRect(90, 182, 120, 28);
  g.fillStyle = '#8f8a84'; for (let i = 0; i < 4; i++) g.fillRect(600, 110 + i * 34, 300 - i * 40, 14);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1c1d22'; g.font = '900 66px M'; g.fillText('Votre forfait évolue', 90, 360, 820);
  g.fillStyle = '#b75410'; g.font = '900 150px M'; g.fillText('+ 3 € / mois', 90, 560, 820);
  g.fillStyle = '#2a2b30'; g.font = '700 50px M'; g.fillText('à partir de février 2027', 90, 650, 820);
  g.fillStyle = '#9a948d'; for (let i = 0; i < 6; i++) g.fillRect(90, 730 + i * 40, 820 - (i % 3) * 90, 14);
  g.fillStyle = '#1c1d22'; g.font = 'italic 700 46px M'; g.fillText('Parce que votre satisfaction', 90, 1040, 820); g.fillText('est notre priorité.', 90, 1100, 820);
  g.fillStyle = '#9a948d'; for (let i = 0; i < 5; i++) g.fillRect(90, 1170 + i * 40, 700 - (i % 2) * 160, 14);
  if (braise > 0) { const l = g.createLinearGradient(0, H0, 0, H0 - 300); l.addColorStop(0, `rgba(255,110,20,${0.95 * braise})`); l.addColorStop(0.4, `rgba(120,30,0,${0.6 * braise})`); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, H0 - 300, W0, 300); }
}
export const texLettre = () => canvasTexture(W0, H0, (g) => dessinePage(g));
export const papier = (t, e = 0.1) => new THREE.MeshPhysicalMaterial({ map: t, color: '#b9b0a2', roughness: 0.62, specularIntensity: 0.35, clearcoat: 0.1, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: e, side: THREE.FrontSide });
/** lettre pliée en trois : userData.ouvre(k) 0 = pliée, 1 = à plat. Largeur w (m). */
export function lettre(w = 2, { tex = texLettre(), e = 0.1 } = {}) {
  const h = w * 1.414, p = h / 3, g = new THREE.Group(), m = papier(tex, e), dos = mat.matte('#8f877b', 0.8);
  const panneau = (i) => { const geo = new THREE.PlaneGeometry(w, p), uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setY(j, (2 - i + uv.getY(j)) / 3); const q = new THREE.Group(), f = mesh(geo, m, [0, 0, 0.002]), b = mesh(new THREE.PlaneGeometry(w, p), dos, [0, 0, -0.002]); b.rotation.y = PI; q.add(f, b); return q; };
  const mid = panneau(1); g.add(mid);
  const hautP = new THREE.Group(), haut = panneau(0); haut.position.y = p / 2; hautP.position.y = p / 2; hautP.add(haut); g.add(hautP);
  const basP = new THREE.Group(), bas = panneau(2); bas.position.y = -p / 2; basP.position.y = -p / 2; basP.add(bas); g.add(basP);
  g.userData = { w, h, tex, ouvre: (k) => { const a = (1 - clamp(k)) * PI * 0.985; hautP.rotation.x = a; hautP.position.z = 0.004; basP.rotation.x = -a; basP.position.z = 0.008; } };
  g.userData.ouvre(1);
  return g;
}
export const texBraise = (k) => canvasTexture(W0, H0, (g) => dessinePage(g, k));

// ---------- pièces ----------
let piece0;
export const pieceGeo = (r = 0.5, e = 0.1) => { piece0 ??= struckCoin(1, 0.2, { signe: '€', color: '#c46a28', emissive: '#4a1a00', emissiveIntensity: 0.2 }); return { geometry: piece0.geometry.clone().scale(r, e / 0.2, r), materials: piece0.materials }; };
export function piece(r = 0.5, e = 0.1) { const p = pieceGeo(r, e), m = new THREE.Mesh(p.geometry, p.materials); m.castShadow = m.receiveShadow = true; return m; }
export const coinPoints = (r, e) => { const l = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; l.push(C(a) * r, e / 2, S(a) * r, C(a) * r, -e / 2, S(a) * r); } return new Float32Array(l); };

// ---------- box internet (générique) ----------
export const BOX = { w: 3, h: 0.62, d: 2 };
export function routeur({ diodes = 5 } = {}) {
  const g = new THREE.Group(), { w, h, d } = BOX;
  const c2 = mesh(new THREE.BoxGeometry(w, h, d), laque('#121318', 0.18), [0, h / 2 + 0.06, 0]); g.add(c2);
  for (let i = 0; i < 14; i++) g.add(mesh(new THREE.BoxGeometry(w * 0.72, 0.012, 0.035), sombre('#08090b', 0.6), [0, h + 0.066, -d * 0.36 + i * d * 0.052], false));
  const L = []; for (let i = 0; i < diodes; i++) { const l = mesh(new THREE.BoxGeometry(0.16, 0.03, 0.01), lueur(CUIVRE, 4), [-w * 0.3 + i * 0.3, h * 0.62 + 0.06, d / 2 + 0.006], false); g.add(l); L.push(l); }
  g.add(mesh(new THREE.BoxGeometry(w * 0.98, 0.04, d * 0.98), laque('#2a2d35', 0.3), [0, 0.04, 0]));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), sombre('#0b0c0f'), [x * w * 0.4, 0.02, z * d * 0.38]));
  g.userData.tick = (t) => L.forEach((l, i) => (l.material.emissiveIntensity = 2.5 + 2.5 * (S(t * (5 + i * 1.7) + i * 2) > 0.2 ? 1 : 0.2)));
  return g;
}

// ---------- volet d'acier ondulé ----------
const ondes = () => { const t = canvasTexture(64, 512, (g) => { for (let i = 0; i < 64; i++) { const v = 128 + 120 * S((i / 64) * PI * 2 * 8); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i * 8, 64, 8); } }); t.colorSpace = THREE.NoColorSpace; t.wrapT = THREE.RepeatWrapping; return t; };
export function volet(w, h) { const b = ondes(); b.repeat.set(1, h / 1.2); const m = new THREE.MeshPhysicalMaterial({ color: '#7d8590', metalness: 0.75, roughness: 0.34, bumpMap: b, bumpScale: 3 }); return mesh(new THREE.BoxGeometry(w, h, 0.08), m); }

// ---------- page de calendrier ----------
export function calendrier(haut, bas, { w = 2.4, h = 3, accent = CUIVRE, allume = () => 0 } = {}) {
  const g = new THREE.Group(), tex = canvasTexture(640, 800, (c, t = 0) => {
    const a = allume(t); c.fillStyle = '#e9e3d8'; c.fillRect(0, 0, 640, 800); c.fillStyle = a > 0 ? `rgb(${Math.round(lerp(30, 0x2a, a))},${Math.round(lerp(31, 0xc8, a))},${Math.round(lerp(36, 0x66, a))})` : '#1d1f25'; c.fillRect(0, 0, 640, 230);
    c.fillStyle = a > 0.5 ? '#04140a' : accent; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 96px M'; c.fillText(haut, 320, 118, 580);
    c.fillStyle = '#1d1f25'; c.font = '900 300px M'; c.fillText(bas, 320, 500, 580);
    c.fillStyle = '#a49e95'; for (let i = 0; i < 7; i++) c.fillRect(40 + i * 82, 700, 60, 10);
  });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.05 });
  g.add(mesh(slab(w, h, 0.05, 0.04), mat.matte('#d8d1c4', 0.8)), mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), face, [0, 0, 0.03], false));
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), acier('#9aa0aa', 0.3), [-w * 0.4 + i * w * 0.1, h / 2, 0], false));
  g.userData.tick = (t) => { tex.redraw(t); face.emissiveIntensity = 0.05 + 0.3 * allume(t); };
  return g;
}

// ---------- porte d'acier ----------
export function porte(w = 2.4, h = 4.4, plaque) {
  const g = new THREE.Group(), ac = acier('#6f7680', 0.3), cad = sombre('#22252c', 0.35);
  g.add(mesh(new THREE.BoxGeometry(0.4, h + 0.4, 0.6), cad, [-w / 2 - 0.2, h / 2, 0]), mesh(new THREE.BoxGeometry(0.4, h + 0.4, 0.6), cad, [w / 2 + 0.2, h / 2, 0]), mesh(new THREE.BoxGeometry(w + 0.8, 0.4, 0.6), cad, [0, h + 0.2, 0]));
  const piv = new THREE.Group(); piv.position.set(-w / 2, 0, 0.1); const pan = mesh(slab(w, h, 0.18, 0.04), ac, [w / 2, h / 2, 0]); piv.add(pan);
  for (let i = 0; i < 5; i++) piv.add(mesh(new THREE.BoxGeometry(w * 0.86, 0.05, 0.03), acier('#8b929c', 0.28), [w / 2, h * 0.12 + i * h * 0.19, 0.1]));
  piv.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16).rotateZ(PI / 2), acier('#c9a26a', 0.25, 0.9), [w * 0.86, h * 0.5, 0.17]));
  if (plaque) { plaque.position.set(w / 2, h * 0.7, 0.12); piv.add(plaque); }
  g.add(piv); g.userData.ouvre = (k) => (piv.rotation.y = -clamp(k) * 1.75);
  return g;
}
/** plaque de laiton gravée */
export function gravure(txt, w = 1.6, h = 0.42) {
  const t = canvasTexture(800, 210, (c) => { c.fillStyle = '#b8874c'; c.fillRect(0, 0, 800, 210); c.strokeStyle = '#6b4518'; c.lineWidth = 10; c.strokeRect(14, 14, 772, 182); c.fillStyle = '#2b1806'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 118px M'; c.fillText(txt, 400, 112, 720); });
  const g = new THREE.Group(); g.add(mesh(slab(w, h, 0.04, 0.03), acier('#8a6638', 0.3, 0.8)), mesh(new THREE.PlaneGeometry(w * 0.97, h * 0.94), new THREE.MeshPhysicalMaterial({ map: t, metalness: 0.6, roughness: 0.32, clearcoat: 0.5 }), [0, 0, 0.022], false)); return g;
}
