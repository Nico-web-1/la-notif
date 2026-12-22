// « La carte fantôme » : carte de titane et son double de lumière, porte-cartes, dalles de code, terminal de paiement, colis, bouton.
import { THREE, mat, mesh, slab, canvasTexture, clamp, lerp, rng } from '/engine/studio/index.js';
import { softbox } from '/engine/studio/fx.js';
import { phone } from '/engine/studio/devices.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
export const ROUGE = '#ff2a1c', BLANC = '#dcecff';
// azimut 90 = côté caméra (+z), 0 = droite, 180 = gauche
export const env = (c = ROUGE) => softbox([{ az: 138, el: 32, w: 34, h: 74, color: '#f4f7ff', power: 8 }, { az: 52, el: 12, w: 8, h: 112, color: '#e4ecff', power: 6 }, { az: -6, el: 4, w: 15, h: 130, color: c, power: 11 }, { az: -170, el: 8, w: 14, h: 112, color: '#7c8ba6', power: 6 }, { az: 90, el: 54, w: 74, h: 16, color: '#f7f9ff', power: 4 }, { az: 95, el: 0, w: 60, h: 50, color: '#9aa0ab', power: 0.4 }], '#06070b');
export const acier = (c = '#aeb5c0', r = 0.28, m = 0.7) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r });
export const sombre = (c = '#2b2e36', r = 0.4) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: r, clearcoat: 0.3 });
export const pierre = () => new THREE.MeshPhysicalMaterial({ color: '#1a1b20', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2, metalness: 0.1 });
export const lueur = (c = ROUGE, i = 3) => mat.light(c, i);

// ---------- la carte ----------
export const CW = 3, CH = 1.89, CE = 0.07;
const NUM = ['1234', '5678', '9012', '3456'], TX = 1500, TY = 945;
const chiffres = (g, f) => { g.font = '800 104px M'; g.textAlign = 'center'; g.textBaseline = 'middle'; NUM.join('').split('').forEach((c, i) => f(c, 142 + i * 76 + Math.floor(i / 4) * 24, 575, i)); };
const ondes = (g, x, y, k = 1) => { g.lineWidth = 11 * k; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, y, (24 + i * 25) * k, -0.72, 0.72); g.stroke(); } };
const puceDessin = (g, x, y, w, h) => { g.strokeStyle = '#3a2508'; g.lineWidth = 6; g.strokeRect(x + w * 0.32, y + h * 0.26, w * 0.36, h * 0.48); for (const k of [0.26, 0.5, 0.74]) { g.beginPath(); g.moveTo(x, y + h * k); g.lineTo(x + w * 0.32, y + h * k); g.moveTo(x + w * 0.68, y + h * k); g.lineTo(x + w, y + h * k); g.stroke(); } g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h * 0.26); g.moveTo(x + w / 2, y + h * 0.74); g.lineTo(x + w / 2, y + h); g.stroke(); };
export function dessineCarte(g) {
  const l = g.createLinearGradient(0, 0, TX, TY); l.addColorStop(0, '#2f333c'); l.addColorStop(0.5, '#1a1c22'); l.addColorStop(1, '#262932'); g.fillStyle = l; g.fillRect(0, 0, TX, TY);
  const R = rng(77); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.035})`; g.fillRect(0, R() * TY, TX, 1 + R() * 2); }
  g.fillStyle = '#d9dee8'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '900 112px M'; g.fillText('TA CARTE', TX - 90, 140);
  g.strokeStyle = '#b9c0cc'; ondes(g, 440, 345);
  g.fillStyle = '#c9ced8'; chiffres(g, (c, x, y) => g.fillText(c, x, y));
  g.textAlign = 'left'; g.font = '700 58px M'; g.fillStyle = '#a9afbb'; g.fillText('TOI', 110, 800); g.textAlign = 'right'; g.fillText('12/29', TX - 90, 800);
}
const relief = () => { const t = canvasTexture(TX, TY, (g) => { g.fillStyle = '#404040'; g.fillRect(0, 0, TX, TY); g.shadowColor = '#fff'; g.shadowBlur = 7; g.fillStyle = '#fff'; chiffres(g, (c, x, y) => g.fillText(c, x, y)); }); t.colorSpace = THREE.NoColorSpace; return t; };
let tC, tR; export const texCarte = () => (tC ??= canvasTexture(TX, TY, dessineCarte));
export const matFace = (o = {}) => new THREE.MeshPhysicalMaterial({ map: texCarte(), bumpMap: (tR ??= relief()), bumpScale: 6, metalness: 0.35, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.25, ...o });
const planRond = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new THREE.ShapeGeometry(s, 12), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
/** carte de titane. dos(g, t) dessine le verso ; allume(i, t) 0..1 : chiffre i qui rougeoie */
export function carte({ dos, allume } = {}) {
  const g = new THREE.Group(), T = []; let f = matFace();
  if (allume) { const e = canvasTexture(TX, TY, (c, t = 0) => { c.fillStyle = '#000'; c.fillRect(0, 0, TX, TY); chiffres(c, (d, x, y, i) => { const a = allume(i, t); if (a <= 0) return; c.globalAlpha = a; c.shadowColor = ROUGE; c.shadowBlur = 26; c.fillStyle = '#ff5a48'; c.fillText(d, x, y); c.globalAlpha = 1; c.shadowBlur = 0; }); }); f.emissive = new THREE.Color('#ffffff'); f.emissiveMap = e; f.emissiveIntensity = 1.7; T.push(e); }
  g.add(mesh(slab(CW, CH, CE, 0.13, 0.014), acier('#4a4f5a', 0.28, 0.8)), mesh(planRond(CW - 0.03, CH - 0.03, 0.12), f, [0, 0, CE / 2 + 0.002]));
  const pu = mesh(slab(0.44, 0.34, 0.02, 0.05), new THREE.MeshPhysicalMaterial({ color: '#d9a24a', metalness: 0.75, roughness: 0.26 }), [-1.03, 0.255, CE / 2 + 0.004]); g.add(pu);
  const tp = canvasTexture(440, 340, (c) => { c.fillStyle = '#d8a550'; c.fillRect(0, 0, 440, 340); puceDessin(c, 0, 0, 440, 340); }); g.add(mesh(planRond(0.42, 0.32, 0.045), new THREE.MeshPhysicalMaterial({ map: tp, metalness: 0.65, roughness: 0.28 }), [-1.03, 0.255, CE / 2 + 0.016], false));
  if (dos) { const d = canvasTexture(TX, TY, dos), md = new THREE.MeshPhysicalMaterial({ map: d, metalness: 0.2, roughness: 0.45, clearcoat: 0.4, emissive: '#ffffff', emissiveMap: d, emissiveIntensity: 0.06 }), b = mesh(planRond(CW - 0.03, CH - 0.03, 0.12), md, [0, 0, -CE / 2 - 0.002]); b.rotation.y = PI; g.add(b); T.push(d); }
  g.userData.tick = (t) => T.forEach((x) => x.redraw(t)); return g;
}
/** dessin du double lumineux : traits rouges sur noir */
export function dessineFantome(g, w = TX, h = TY) {
  g.save(); g.scale(w / TX, h / TY); g.fillStyle = '#2a0503'; g.fillRect(0, 0, TX, TY); g.strokeStyle = '#ff4a38'; g.lineWidth = 14; g.beginPath(); g.roundRect(12, 12, TX - 24, TY - 24, 60); g.stroke();
  g.fillStyle = '#ff6a58'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '900 112px M'; g.fillText('TA CARTE', TX - 90, 140); ondes(g, 440, 345); g.strokeRect(125, 260, 220, 170); chiffres(g, (c, x, y) => g.fillText(c, x, y));
  g.fillStyle = 'rgba(255,60,40,.13)'; for (let y = 0; y < TY; y += 14) g.fillRect(0, y, TX, 6); g.restore();
}
let tF; export function fantome(i = 1.5) {
  tF ??= canvasTexture(TX, TY, (g) => dessineFantome(g)); const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map: tF, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }); m.color.setScalar(i);
  g.add(mesh(planRond(CW, CH, 0.13), m, [0, 0, 0], false)); const b = mesh(planRond(CW, CH, 0.13), new THREE.MeshBasicMaterial({ color: '#ff2a1c', transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0, -0.01], false); b.rotation.y = PI; g.add(b);
  g.userData.mat = m; return g;
}
/** éclats de la carte : cellules convexes ; { geo, pts, c } dans le repère de la carte */
export function eclats(nx = 9, ny = 6, graine = 5) {
  const R = rng(graine), P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push([(i / nx - 0.5) * CW + (i > 0 && i < nx ? (R() - 0.5) * 0.22 : 0), (j / ny - 0.5) * CH + (j > 0 && j < ny ? (R() - 0.5) * 0.2 : 0)]);
  const L = []; const face = (q) => { const cx = q.reduce((a, p) => a + p[0], 0) / q.length, cy = q.reduce((a, p) => a + p[1], 0) / q.length, s = new THREE.Shape(); q.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0] - cx, p[1] - cy)); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: CE, bevelEnabled: false }).translate(0, 0, -CE / 2), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + cx) / CW + 0.5, (p.getY(i) + cy) / CH + 0.5); const pts = []; q.forEach((k) => pts.push(k[0] - cx, k[1] - cy, CE / 2, k[0] - cx, k[1] - cy, -CE / 2)); L.push({ geo, pts: new Float32Array(pts), c: [cx, cy] }); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P[j * (nx + 1) + i], b = P[j * (nx + 1) + i + 1], c = P[(j + 1) * (nx + 1) + i + 1], d = P[(j + 1) * (nx + 1) + i]; if (R() > 0.5) { face([a, b, c]); face([a, c, d]); } else { face([a, b, d]); face([b, c, d]); } }
  return L;
}

// ---------- porte-cartes de cuir ----------
const grain = () => { const t = canvasTexture(512, 512, (g) => { const R = rng(31); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = 90 + R() * 110; g.fillStyle = `rgba(${v},${v},${v},.55)`; g.beginPath(); g.ellipse(R() * 512, R() * 512, 2 + R() * 5, 2 + R() * 4, R() * 3, 0, 7); g.fill(); } }); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.6, 0.6); return t; };
export function porteCartes() {
  const g = new THREE.Group(), cuir = new THREE.MeshPhysicalMaterial({ color: '#211d1c', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45, bumpMap: grain(), bumpScale: 5 }), fil = mat.matte('#8d2219', 0.6);
  g.add(mesh(slab(3.5, 2.5, 0.12, 0.16, 0.04), cuir, [0, 1.25, -0.12]));
  const poche = (h, z, c = 0.42) => { const s = new THREE.Shape(), w = 1.75; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(c + 0.1, h); s.quadraticCurveTo(c, h, c * 0.86, h - 0.1); s.quadraticCurveTo(0, h - 0.62, -c * 0.86, h - 0.1); s.quadraticCurveTo(-c, h, -c - 0.1, h); s.lineTo(-w, h); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 20 }), cuir, [0, 0.02, z]); };
  g.add(poche(1.3, 0.05)); const n = 34, pts = []; for (let i = 0; i < n; i++) pts.push([-1.6 + i * 3.2 / (n - 1), 0.13, 0]); for (let i = 1; i < 12; i++) for (const q of [-1, 1]) pts.push([q * 1.64, 0.13 + i * 0.095, 1]);
  pts.forEach(([x, y, v]) => { const k = mesh(new THREE.CapsuleGeometry(0.014, 0.05, 4, 8), fil, [x, y, 0.152]); if (!v) k.rotation.z = PI / 2; g.add(k); });
  return g;
}

// ---------- dalles gravées ----------
/** dalle à deux faces : avant `a` (rouge), arrière `b` (blanc) ; pied en y = 0. userData.lum(ka, kb) */
export function dalle(a, b, { w = 0.92, h = 2.1, e = 0.3 } = {}) {
  const g = new THREE.Group(), tex = (c, col) => canvasTexture(400, Math.round(400 * h / w), (q) => { const H = 400 * h / w; q.fillStyle = '#000'; q.fillRect(0, 0, 400, H); q.fillStyle = col; q.textAlign = 'center'; q.textBaseline = 'middle'; q.shadowColor = col; q.shadowBlur = 22; q.font = '900 400px M'; q.fillText(c, 200, H * 0.52, 340); });
  g.add(mesh(slab(w, h, e, 0.05, 0.02), new THREE.MeshPhysicalMaterial({ color: '#22252c', metalness: 0.5, roughness: 0.32, clearcoat: 0.5 }), [0, h / 2, 0])); const M = [];
  [[a, '#ff4030', 1], [b, '#e9f3ff', -1]].forEach(([c, col, q]) => { if (!c) return M.push(null); const m = new THREE.MeshPhysicalMaterial({ color: '#16181d', roughness: 0.35, metalness: 0.4, emissive: '#ffffff', emissiveMap: tex(c, col), emissiveIntensity: 1.5 }), p = mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.94), m, [0, h / 2, q * (e / 2 + 0.003)], false); if (q < 0) p.rotation.y = PI; g.add(p); M.push(m); });
  g.userData.lum = (x, y) => { if (M[0]) M[0].emissiveIntensity = x; if (M[1]) M[1].emissiveIntensity = y; }; return g;
}

// ---------- terminal de paiement ----------
export function terminal(ok) {
  const g = new THREE.Group(), co = new THREE.MeshPhysicalMaterial({ color: '#25282f', roughness: 0.4, clearcoat: 0.4 }), t0 = canvasTexture(520, 360, (c, t = 0) => { const k = ok(t); c.fillStyle = k > 0 ? '#4a0906' : '#0b1016'; c.fillRect(0, 0, 520, 360); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = k > 0 ? '#ffe9e6' : '#5d6a7a'; c.font = '900 92px M'; c.fillText(k > 0 ? 'ACCEPTÉ' : 'PRÊT', 260, 130, 470); if (k > 0) { c.strokeStyle = '#ff5a48'; c.lineWidth = 24; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(195, 265); c.lineTo(242, 310); c.lineTo(330, 215); c.stroke(); } });
  g.add(mesh(slab(1.1, 2.1, 0.34, 0.14, 0.05), co)); g.add(mesh(slab(0.98, 0.72, 0.03, 0.06), mat.matte('#05060a', 0.3), [0, 0.5, 0.175]));
  const me = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: t0, emissiveIntensity: 1, roughness: 0.2 }); g.add(mesh(new THREE.PlaneGeometry(0.92, 0.64), me, [0, 0.5, 0.194], false));
  for (let i = 0; i < 12; i++) g.add(mesh(slab(0.24, 0.15, 0.05, 0.04), i === 9 ? sombre('#7a1a12') : i === 11 ? sombre('#1c5a38') : sombre('#4a4f59', 0.5), [(i % 3 - 1) * 0.3, -0.1 - Math.floor(i / 3) * 0.22, 0.19]));
  g.add(mesh(new THREE.BoxGeometry(0.8, 0.06, 0.06), mat.matte('#050506'), [0, 1.0, 0.15]));
  // ticket : bande qui se déroule vers le haut puis retombe en arrière
  const n = 60, L = 2.6, geo = new THREE.PlaneGeometry(0.66, 1, 1, n), p = geo.attributes.position; let x = 0, y = 0, a = 0; const pr = []; for (let i = 0; i <= n; i++) { pr.push([x, y]); a = 0.25 - 2.2 * (i / n) ** 1.6; y += C(a) * L / n; x += S(a) * L / n; }
  for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { const v = i * 2 + j, [z, h] = pr[n - i]; p.setY(v, h); p.setZ(v, z); } geo.computeVertexNormals();
  const tt = canvasTexture(330, 1300, (c) => { c.fillStyle = '#e6e3de'; c.fillRect(0, 0, 330, 1300); c.fillStyle = '#5a5a60'; for (let i = 0; i < 34; i++) c.fillRect(30, 40 + i * 37, 120 + (i * 53) % 150, 11); }), tk = mesh(geo, new THREE.MeshStandardMaterial({ map: tt, color: '#b4b2ae', roughness: 0.8, side: THREE.DoubleSide }), [0, 1.0, 0.15]); g.add(tk);
  const pos0 = p.array.slice(); g.userData.tick = (t) => { t0.redraw(t); const k = clamp(ok(t)); tk.visible = k > 0.02; for (let i = 0; i <= n; i++) { const u = (1 - i / n) * k * n, f = Math.min(Math.floor(u), n - 1), r = u - f; for (let j = 0; j < 2; j++) { const A = (n - f) * 2 + j, B = (n - f - 1) * 2 + j, v = i * 2 + j; p.setY(v, lerp(pos0[A * 3 + 1], pos0[B * 3 + 1], r)); p.setZ(v, lerp(pos0[A * 3 + 2], pos0[B * 3 + 2], r)); } } p.needsUpdate = true; geo.computeVertexNormals(); };
  return g;
}

// ---------- colis ----------
export function colis(w = 1.9, h = 1.35, d = 1.5) {
  const g = new THREE.Group(), R = rng(8), k = canvasTexture(512, 512, (c) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${R() > 0.5 ? '40,25,10' : '220,190,150'},${R() * 0.12})`; c.fillRect(R() * 512, R() * 512, 6 + R() * 40, 1.5); } });
  g.add(mesh(slab(w, h, d, 0.025, 0.02), new THREE.MeshStandardMaterial({ map: k, color: '#b49a80', roughness: 0.85 }), [0, h / 2, 0])); const ad = new THREE.MeshPhysicalMaterial({ color: '#5d4630', roughness: 0.25, clearcoat: 0.6 });
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.004, d + 0.004), ad, [0, h + 0.002, 0]), mesh(new THREE.BoxGeometry(0.26, h * 0.3, 0.006), ad, [0, h * 0.85, d / 2 + 0.002]));
  const et = canvasTexture(640, 440, (c) => { c.fillStyle = '#e4e0d8'; c.fillRect(0, 0, 640, 440); c.fillStyle = '#17181c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 120px M'; c.fillText('TON COLIS', 320, 110, 580); let x = 50; while (x < 580) { const q = 4 + R() * 14; c.fillRect(x, 210, q, 180); x += q + 4 + R() * 12; } });
  g.add(mesh(new THREE.PlaneGeometry(1.15, 0.79), new THREE.MeshStandardMaterial({ map: et, color: '#c2c2c2', roughness: 0.7 }), [0.12, h * 0.44, d / 2 + 0.01], false)); return g;
}

// ---------- bouton d'armoire électrique ----------
export function bouton(txt, col = '#c9d0da') {
  const g = new THREE.Group(), cap = new THREE.Group(), t = canvasTexture(900, 300, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 900, 300); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 150px M'; c.fillText(txt, 450, 158, 820); }), m = new THREE.MeshPhysicalMaterial({ color: '#1b1d23', roughness: 0.35, emissive: col, emissiveMap: t, emissiveIntensity: 0.8 });
  cap.add(mesh(slab(3.1, 1.1, 0.4, 0.16, 0.05), sombre('#343842', 0.35)), mesh(new THREE.PlaneGeometry(2.8, 0.93), m, [0, 0, 0.203], false)); g.add(cap); g.userData = { cap, m }; return g;
}
export const cadre = () => { const g = new THREE.Group(), a = acier('#8d95a1', 0.26); g.add(mesh(new THREE.BoxGeometry(3.5, 0.13, 0.24), a, [0, 0.67, 0.05]), mesh(new THREE.BoxGeometry(3.5, 0.13, 0.24), a, [0, -0.67, 0.05]), mesh(new THREE.BoxGeometry(0.13, 1.47, 0.24), a, [1.69, 0, 0.05]), mesh(new THREE.BoxGeometry(0.13, 1.47, 0.24), a, [-1.69, 0, 0.05])); return g; };

// ---------- téléphone de l'escroc ----------
/** écran où la carte rouge apparaît : k 0..1 ; txt sous la carte */
export const ecranVole = (k, txt = () => '') => (g, t, w, h) => { const a = clamp(k(t)); const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#0a0406'); l.addColorStop(1, '#160405'); g.fillStyle = l; g.fillRect(0, 0, w, h); if (a > 0) { g.globalAlpha = a; g.fillStyle = 'rgba(255,40,25,.16)'; g.fillRect(0, 0, w, h); g.save(); g.translate(30, 300); g.beginPath(); g.roundRect(0, 0, 480, 302, 22); g.clip(); dessineFantome(g, 480, 302); g.restore(); g.globalAlpha = 1; } const x = txt(t); if (x) { g.fillStyle = '#ffe4e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 74px M'; x.split('\n').forEach((q, i) => g.fillText(q, w / 2, 205 + i * 90, 480)); } };
export function tel(K, screen, color = '#2a2d35') { const p = phone({ color, screen }); p.scale.setScalar(K); const g = new THREE.Group(); g.add(p); g.userData = { tick: p.userData.tick, h: p.userData.h * K, w: p.userData.w * K }; return g; }
