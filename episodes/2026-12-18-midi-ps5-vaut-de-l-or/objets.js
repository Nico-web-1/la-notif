// Console à visage (générique, sans marque), manette, carton, étiquettes, barrettes de mémoire, voiture-jouet, rayonnages et le Glouton (monstre-serveur à mâchoire).
import { THREE, mat, mesh, slab, canvasTexture, rng, sign, clamp } from '/engine/studio/index.js';
import { sdfMesh } from '/engine/studio/sdf.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = { corail: '#ff5a5f', rose: '#ff7fb0', turquoise: '#12bfc4', jaune: '#ffc61a', violet: '#7b4dff', creme: '#fffaf0', orange: '#ff8a1f', or: '#ffc93c', bleu: '#1fa8f0' };
export const laque = (c, r = 0.24) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.17 });
export const chrome = (c = '#dfeef2', r = 0.22) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r, clearcoat: 0.4 });
export const mate = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
export const cyl = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
export const txt = (g, s, x, y, px, c = '#fff', w = 480, gras = 900) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${gras} ${px}px M`; g.fillText(s, x, y, w); };

// ---------- visage à diodes ----------
/** humeur : content | peur | triste | etoile | euro | dodo ; ou { txt } pour une inscription */
function visage2d(g, h, t, rx = 0) {
  g.fillStyle = '#3a1d8f'; g.fillRect(0, 0, 512, 288); g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < 288; y += 12) g.fillRect(0, y, 512, 4);
  if (h.txt) return txt(g, h.txt, 256, 152, 122, '#ffe14d', 470);
  g.fillStyle = g.strokeStyle = '#ffe14d'; g.lineCap = 'round'; g.lineWidth = 18;
  const clin = (t * 0.45) % 1 < 0.05 && h !== 'peur';
  for (const s of [-1, 1]) {
    const x = 256 + s * 112 + rx * 26, y = 112;
    if (h === 'etoile') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.5708 + Math.sin(t * 6) * 0.15, r = i % 2 ? 26 : 62; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
    else if (h === 'euro') txt(g, '€', x, y + 6, 136, '#ffe14d');
    else if (h === 'dodo' || clin) { g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x + 36, y); g.stroke(); }
    else if (h === 'peur') { g.beginPath(); g.arc(x, y, 52, 0, 7); g.fill(); g.fillStyle = '#3a1d8f'; g.beginPath(); g.arc(x + rx * 22, y + Math.sin(t * 40) * 3, 20, 0, 7); g.fill(); g.fillStyle = '#ffe14d'; }
    else { g.beginPath(); g.roundRect(x - 27, y - 46, 54, 92, 27); g.fill(); if (h === 'triste') { g.fillStyle = '#3a1d8f'; g.beginPath(); g.moveTo(x - 60, y - 56); g.lineTo(x + 60, y - 56); g.lineTo(x + (s > 0 ? 60 : -60), y + 12); g.fill(); g.fillStyle = '#ffe14d'; } }
  }
  g.beginPath(); const bx = 256 + rx * 20;
  if (h === 'peur') { for (let i = 0; i <= 8; i++) g.lineTo(bx - 64 + i * 16, 222 + (i % 2 ? 12 : -12)); } else if (h === 'triste') g.arc(bx, 262, 46, 3.6, 5.82); else if (h !== 'dodo') g.arc(bx, 178, 54, 0.45, 2.69); else { g.moveTo(bx - 20, 222); g.lineTo(bx + 20, 222); }
  g.stroke();
}
/** console dodue, ~1,7 × 1,15 × 1,2 m, posée sur y=0, face vers +z. userData.tick(t), .humeur, .regard (-1..1), .or(k) */
export function console_({ c = C.creme, c2 = C.corail, usee = false } = {}) {
  const g = new THREE.Group(), m1 = laque(c, 0.28), m2 = laque(c2, 0.24), noir = laque('#3a2470', 0.3), k1 = new THREE.Color(c), k2 = new THREE.Color(c2), ko = new THREE.Color(C.or);
  g.add(mesh(slab(1.7, 0.94, 1.16, 0.26, 0.09), m1, [0, 0.62, 0]), mesh(slab(1.76, 0.2, 1.2, 0.09, 0.06), m2, [0, 0.36, 0]), mesh(slab(1.3, 0.1, 0.86, 0.05, 0.04), m2, [0, 1.1, 0]));
  for (let i = 0; i < 7; i++) g.add(mesh(slab(0.1, 0.06, 0.62, 0.03, 0.02), noir, [(i - 3) * 0.16, 1.135, 0], false));
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const f = mesh(slab(0.62 - i * 0.02, 0.035, 0.05, 0.015, 0.01), noir, [s * 0.855, 0.64 + i * 0.085, 0], false); f.rotation.y = Math.PI / 2; g.add(f); } g.add(mesh(cyl(0.13, 0.1, 24), noir, [s * 0.58, 0.06, 0.34]), mesh(cyl(0.13, 0.1, 24), noir, [s * 0.58, 0.06, -0.34])); }
  const tex = canvasTexture(512, 288, (q) => visage2d(q, g.userData?.humeur ?? 'content', q.t ?? 0, g.userData?.regard ?? 0));
  g.add(mesh(slab(1.12, 0.62, 0.08, 0.13, 0.03), noir, [0, 0.76, 0.575]), mesh(new THREE.PlaneGeometry(0.98, 0.5), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, emissiveIntensity: 0.95, roughness: 0.35 }), [0, 0.765, 0.618], false));
  g.add(mesh(slab(0.8, 0.035, 0.04, 0.015, 0.01), noir, [-0.2, 0.36, 0.597], false)); const led = mesh(cyl(0.045, 0.03, 24).rotateX(Math.PI / 2), mat.light('#4dffd2', 1.6), [0.5, 0.36, 0.605], false); g.add(led, mesh(cyl(0.045, 0.03, 24).rotateX(Math.PI / 2), m1, [0.66, 0.36, 0.605], false));
  if (usee) { // rubans adhésifs et autocollant : elle a vécu
    const ad = new THREE.MeshStandardMaterial({ color: '#f0cf7a', roughness: 0.6 }); for (const [x, y, z, r, l] of [[0.56, 1.02, 0.6, 0.6, 0.5], [0.5, 0.98, 0.612, -0.65, 0.46], [-0.7, 0.52, 0.6, 0.9, 0.36]]) { const b = mesh(slab(l, 0.11, 0.015, 0.01, 0.004), ad, [x, y, z], false); b.rotation.z = r; g.add(b); }
    const p = mesh(new THREE.CircleGeometry(0.13, 5), laque(C.turquoise), [-0.7, 0.96, 0.6], false); g.add(p);
  }
  g.userData = { humeur: 'content', regard: 0, tick(t) { const q = tex.image.getContext('2d'); q.t = t; tex.redraw(t); led.material.emissiveIntensity = 1.2 + Math.sin(t * 6) * 0.6; },
    or(k) { for (const [m, c0] of [[m1, k1], [m2, k2]]) { m.color.copy(c0).lerp(ko, k); m.metalness = 0.72 * k; m.roughness = 0.26 - 0.02 * k; } } };
  return g;
}
let geoMan; const manGeo = () => geoMan ??= (() => { const cap = (x, y, z, a, b, r) => { const [px, py, pz] = [x - a[0], y - a[1], z - a[2]], d = b.map((v, i) => v - a[i]), h = clamp((px * d[0] + py * d[1] + pz * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)); return Math.hypot(px - d[0] * h, py - d[1] * h, pz - d[2] * h) - r; }, sm = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
  return sdfMesh((x, y, z) => { const c = cap(x, y * 1.15, z, [-0.26, 0.06, 0], [0.26, 0.06, 0], 0.17), l = cap(x, y, z, [-0.36, 0.02, 0], [-0.47, -0.3, 0], 0.125), r = cap(x, y, z, [0.36, 0.02, 0], [0.47, -0.3, 0], 0.125); return sm(sm(c, l, 0.1), r, 0.1) * 0.9; }, [[-0.66, -0.5, -0.24], [0.66, 0.32, 0.24]], 60); })();
export function manette(c = C.turquoise) { const g = new THREE.Group(), n = laque('#3a2470', 0.3); g.add(mesh(manGeo(), laque(c))); for (const s of [-1, 1]) { g.add(mesh(cyl(0.075, 0.08, 28).rotateX(Math.PI / 2), n, [s * 0.17, -0.03, 0.17]), mesh(cyl(0.085, 0.03, 28).rotateX(Math.PI / 2), n, [s * 0.17, -0.03, 0.22])); } g.add(mesh(slab(0.17, 0.055, 0.04, 0.015), n, [-0.34, 0.1, 0.16]), mesh(slab(0.055, 0.17, 0.04, 0.015), n, [-0.34, 0.1, 0.16])); [[0, 0.07, C.jaune], [0.07, 0, C.corail], [0, -0.07, C.creme], [-0.07, 0, C.rose]].forEach(([x, y, k]) => g.add(mesh(cyl(0.032, 0.05, 20).rotateX(Math.PI / 2), laque(k), [0.34 + x, 0.1 + y, 0.16]))); return g; }

// ---------- étiquette de prix (accrochée par une ficelle, origine = point d'attache) ----------
export function etiquette(s, { w = 1.1, h = 0.56, fond = C.jaune, encre = '#7a1140', fil = 0.3, taille = 0.62 } = {}) {
  const g = new THREE.Group(), f = new THREE.Shape(), a = w / 2, b = h / 2, c = h * 0.3; f.moveTo(-a + 0.06, -b); f.lineTo(a - 0.06, -b); f.quadraticCurveTo(a, -b, a, -b + 0.06); f.lineTo(a, b - 0.06); f.quadraticCurveTo(a, b, a - 0.06, b); f.lineTo(-a + c, b); f.lineTo(-a, b - c); f.lineTo(-a, -b + 0.06); f.quadraticCurveTo(-a, -b, -a + 0.06, -b);
  const o = new THREE.Path(); o.absarc(-a + c * 0.95, b - c * 0.85, h * 0.07, 0, 6.283, true); f.holes.push(o);
  const geo = new THREE.ExtrudeGeometry(f, { depth: h * 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  const W = 768, H = Math.round(W * h / w), tex = canvasTexture(W, H, (q, t = 0) => txt(q, typeof s === 'function' ? s(t) : s, W * 0.53, H * 0.54, H * taille, encre, W * 0.84));
  const p = new THREE.Group(); p.add(mesh(geo, laque(fond, 0.35)), mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5 }), [0, 0, h * 0.06 + 0.018], false), mesh(new THREE.TorusGeometry(h * 0.085, h * 0.022, 12, 30), chrome(), [-a + c * 0.95, b - c * 0.85, h * 0.06 + 0.012]));
  p.position.set(a - c * 0.95, -b + c * 0.85 - fil, 0); g.add(p); if (fil) g.add(mesh(cyl(0.012, fil, 8), mate('#ffffff'), [0, -fil / 2, 0])); g.userData.tick = (t) => tex.redraw(t); return g;
}
export const plaque = (s, w, h, { fond = C.creme, encre = '#b0184a', taille = 0.66, color = C.jaune, depth = 0.06, lit = 0, wires = 0 } = {}) => sign(w, h, (g, t, W, H) => { g.fillStyle = fond; g.fillRect(0, 0, W, H); txt(g, typeof s === 'function' ? s(t) : s, W / 2, H * 0.54, H * taille, encre, W * 0.9); }, { depth, color, lit, wires });

/** porte-prix : écriteau sur pied, origine au bas du pied */
export function porte(s, w = 1.45, h = 0.6, { fond = '#ffd21f', encre = '#8a1040', color = C.violet, taille = 0.8 } = {}) { const g = new THREE.Group(), p = plaque(s, w, h, { fond, encre, color, taille, depth: 0.09 }); p.position.y = 0.16 + h / 2; g.add(p, mesh(cyl(0.035, 0.3, 16), chrome(), [0, 0.1, -0.02]), mesh(cyl(0.2, 0.05, 30), laque(color), [0, 0.02, 0])); g.userData.tick = (t) => p.userData.tick(t); return g; }

// ---------- carton ----------
export const kraft = () => { const R = rng(33), t = canvasTexture(256, 256, (g) => { g.fillStyle = '#e0a25c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '255,225,170' : '140,80,30'},${R() * 0.14})`; g.fillRect(R() * 256, R() * 256, 2 + R() * 20, 1); } }); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
/** panneaux d'un carton ouvert par l'éclatement : [{ m, half, pos, vel }] autour de (0, h/2, 0) */
export function carton(w = 2.3, h = 1.8, d = 1.9, label = 'VIEUX JEUX') {
  const k = kraft(), e = 0.05, L = [];
  const pan = (a, b, c, pos, vel, spin, texte) => { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(a, b, c), k)); if (texte) { const W = 768, H = Math.round(W * b / a), tx = canvasTexture(W, H, (q) => { q.strokeStyle = C.corail; q.lineWidth = 16; q.strokeRect(70, H * 0.22, W - 140, H * 0.56); txt(q, label, W / 2, H * 0.51, 118, '#c2233f', W - 190); }); g.add(mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.8 }), [0, 0, c / 2 + 0.004], false)); } L.push({ m: g, half: [a / 2, b / 2, c / 2], pos, vel, spin }); };
  pan(w, h, e, [0, h / 2, d / 2], [0.4, 3.2, 5.6], [-3.4, 0.6, 0.5], true); pan(w, h, e, [0, h / 2, -d / 2], [0, 3, -5], [3, 0, 0]);
  pan(e, h, d, [w / 2, h / 2, 0], [5, 3.4, 0.6], [0, 1, -3.5]); pan(e, h, d, [-w / 2, h / 2, 0], [-5, 3.2, 0.4], [0, -1, 3.5]);
  pan(w * 0.98, e, d * 0.49, [0, h + e, d * 0.25], [0.8, 7.5, 1.8], [-5, 1, 1.4]); pan(w * 0.98, e, d * 0.49, [0, h + e, -d * 0.25], [-1, 8, -1.2], [5, 1, -1]);
  return L;
}
/** boîte de jeu */
export const jeu = (c) => { const g = new THREE.Group(); g.add(mesh(slab(0.5, 0.66, 0.08, 0.03), laque(c)), mesh(slab(0.4, 0.4, 0.02, 0.03, 0.005), laque(C.creme), [0, -0.06, 0.042], false), mesh(new THREE.CircleGeometry(0.12, 6), laque(c), [0, -0.06, 0.055], false)); return g; };
/** boîte de console, texture : silhouette */
export const boiteTex = (a, b) => canvasTexture(256, 200, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 200); g.fillStyle = b; g.fillRect(0, 0, 256, 34); g.fillStyle = C.creme; g.beginPath(); g.roundRect(58, 72, 140, 84, 22); g.fill(); g.fillStyle = '#3a1d8f'; g.beginPath(); g.roundRect(82, 90, 92, 46, 10); g.fill(); g.fillStyle = '#ffe14d'; g.fillRect(102, 102, 10, 20); g.fillRect(144, 102, 10, 20); });

// ---------- barrette de mémoire (couleurs aux sommets, une seule géométrie) ----------
export function geoRam() {
  const teinte = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; }, L = [teinte(new THREE.BoxGeometry(1, 0.34, 0.035), '#19d18f')];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) L.push(teinte(new THREE.BoxGeometry(0.115, 0.17, 0.03).translate((i - 2.5) * 0.155, 0.04, s * 0.03), '#4a2fa0'));
  for (let i = 0; i < 14; i++) if (i !== 8) L.push(teinte(new THREE.BoxGeometry(0.045, 0.06, 0.042).translate((i - 6.5) * 0.067, -0.135, 0), '#ffc93a'));
  return mergeGeometries(L);
}
export const matRam = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 0.5, emissive: '#1fd08a', emissiveIntensity: 0.16 });

// ---------- le Glouton : deux blocs de serveurs, une mâchoire ----------
/** ~4,4 de large, 6,6 de haut, face +z. userData : ouvre(0..1), tick(t), regard [x, y], humeur 'faim'|'ravi'|'mal' */
export function glouton() {
  const g = new THREE.Group(), coque = laque(C.violet, 0.28), fonce = laque('#4a2bb8', 0.3), dent = laque('#ffffff', 0.2), gosier = new THREE.MeshStandardMaterial({ color: '#c2185b', roughness: 0.6, emissive: '#8a0f4a', emissiveIntensity: 0.35, side: THREE.DoubleSide });
  const W = 4.4, D = 3.6, hb = 2.9, hh = 1.9, rangees = (n, h0, pas, parent, z) => { const led = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n * 9), o = new THREE.Object3D(); for (let r = 0; r < n; r++) { const y = h0 + r * pas; parent.add(mesh(slab(W * 0.86, pas * 0.8, 0.14, 0.09, 0.03), fonce, [0, y, z])); for (let i = 0; i < 9; i++) parent.add(mesh(slab(0.06, pas * 0.5, 0.04, 0.02, 0.01), coque, [0.35 + i * 0.15, y, z + 0.075], false)); for (let i = 0; i < 9; i++) { o.position.set(-1.65 + i * 0.2, y, z + 0.09); o.updateMatrix(); led.setMatrixAt(r * 9 + i, o.matrix); led.setColorAt(r * 9 + i, new THREE.Color('#fff')); } } parent.add(led); return led; };
  const bas = new THREE.Group(); bas.add(mesh(slab(W, hb, D, 0.45, 0.16), coque, [0, hb / 2, 0]), mesh(slab(W * 0.86, D * 0.86, 0.08, 0.3, 0.02).rotateX(-Math.PI / 2), gosier, [0, hb + 0.02, 0])); const l1 = rangees(5, 0.5, 0.47, bas, D / 2 + 0.02); g.add(bas);
  const lang = mesh(new THREE.SphereGeometry(1, 36, 24), laque('#ff5f8f', 0.25), [0, hb + 0.1, 0.35]); lang.scale.set(1.25, 0.28, 1.35); g.add(lang);
  const tete = new THREE.Group(); tete.position.set(0, hb + 0.06, -D / 2 + 0.2); const T = new THREE.Group(); T.position.set(0, 0, D / 2 - 0.2); tete.add(T); g.add(tete);
  T.add(mesh(slab(W, hh, D, 0.45, 0.16), coque, [0, hh / 2 + 0.06, 0]), mesh(slab(W * 0.86, D * 0.86, 0.08, 0.3, 0.02).rotateX(-Math.PI / 2), gosier, [0, 0.04, 0]));
  for (const [p, y, s] of [[bas, hb, 1], [T, 0.04, -1]]) { for (let i = 0; i < 7; i++) { const d = mesh(slab(0.42, 0.5, 0.2, 0.12, 0.05), dent, [(i - 3) * 0.54 + (s < 0 ? 0 : 0), y + s * 0.12, D / 2 - 0.22]); p.add(d); } for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const d = mesh(slab(0.42, 0.44, 0.2, 0.12, 0.05), dent, [q * (W / 2 - 0.3), y + s * 0.1, D / 2 - 0.9 - i * 0.6]); d.rotation.y = Math.PI / 2; p.add(d); } }
  const pl = plaque('IA', 1.5, 0.86, { fond: '#ffe14d', encre: '#4a1aa8', taille: 0.84, color: C.corail, depth: 0.12 }); pl.position.set(0, 1.02, D / 2 + 0.06); T.add(pl);
  for (const s of [-1, 1]) { const b = mesh(cyl(0.2, 0.18, 28).rotateX(Math.PI / 2), chrome(C.jaune), [s * 1.5, 1.02, D / 2 + 0.04]); T.add(b); for (let i = 0; i < 3; i++) T.add(mesh(slab(0.1, 0.5, 0.06, 0.04, 0.015), fonce, [s * (1.02 + i * 0.0), 1.02, D / 2 + 0.02], false)); }
  const yeux = [-1, 1].map((s) => { const o = new THREE.Group(), bl = laque('#ffffff', 0.12), p = new THREE.Group(); o.add(mesh(new THREE.SphereGeometry(0.82, 40, 28), bl)); p.add(mesh(new THREE.SphereGeometry(0.42, 30, 20), laque('#ff8a1f', 0.15), [0, 0, 0.5]), mesh(new THREE.SphereGeometry(0.27, 28, 18), laque('#2a0f5e', 0.08), [0, 0, 0.7]), mesh(new THREE.SphereGeometry(0.08, 14, 10), mat.light('#ffffff', 1.4), [0.12, 0.14, 0.93], false)); o.add(p);
    const pau = mesh(new THREE.SphereGeometry(0.88, 40, 20, 0, 6.2832, 0, 1.2), coque); o.add(pau); o.position.set(s * 0.95, hh + 0.5, D / 2 - 0.6); T.add(o); return { o, p, pau, s }; });
  // bras-câbles, refaits à chaque image
  const bras = [-1, 1].map((s) => { const m = mesh(new THREE.BufferGeometry(), laque(C.turquoise, 0.3)), pr = new THREE.Group(); pr.add(mesh(slab(0.62, 0.5, 0.6, 0.14, 0.05), laque(C.jaune), [0, 0, 0.2]), mesh(cyl(0.2, 0.3, 24).rotateX(Math.PI / 2), laque(C.jaune), [0, 0, -0.2])); for (const q of [-1, 1]) pr.add(mesh(slab(0.09, 0.2, 0.42, 0.02, 0.015), chrome(), [q * 0.16, 0, 0.65])); g.add(m, pr); return { s, m, pr }; });
  g.userData = { plaque: pl, regard: [0, 0], humeur: 'faim', mains: [[-3.0, 2.2, 2.2], [3.0, 2.2, 2.2]],
    ouvre(k) { tete.rotation.x = -k * 0.8; yeux.forEach(({ o }) => (o.rotation.x = k * 0.8)); lang.scale.y = 0.28 + 0.12 * k; },
    tick(t) {
      const c = new THREE.Color(), pal = ['#4dffd2', '#ffe14d', '#ff8fbd', '#ffffff']; for (let i = 0; i < 45; i++) l1.setColorAt(i, c.set(pal[i % 4]).multiplyScalar(Math.sin(t * (2 + (i * 7) % 9) + i * 2.3) > -0.2 ? 1.25 : 0.3)); l1.instanceColor.needsUpdate = true;
      const h = g.userData.humeur, [rx, ry] = g.userData.regard; yeux.forEach(({ o, p, pau, s }) => { p.rotation.set(-ry, rx, 0); pau.rotation.set(h === 'ravi' ? 0.42 : h === 'mal' ? 0.3 : 0.2, 0, h === 'mal' ? s * 0.35 : -s * (h === 'faim' ? 0.32 : 0.05)); o.scale.setScalar(h === 'mal' ? 1.1 : 1); });
      bras.forEach(({ s, m, pr }, i) => { const M = g.userData.mains[i], e = V(...M), a = V(s * W / 2, 1.7, 0.4); m.geometry.dispose(); const b = V(s * (W / 2 + 1.0), 1.3, 0.8), c2 = e.clone().add(V(s * 0.25, -0.5, -0.9)); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c2, e.clone().add(V(0, 0, -0.3))]), 30, 0.16, 14); pr.position.copy(e); pr.rotation.set(0.15 * Math.sin(t * 5), -s * 0.2, 0.2 * Math.sin(t * 4 + s)); });
    } };
  g.userData.tick(0); return g;
}

// ---------- voiture-jouet décapotable (générique) ----------
export function voiture(c = C.rose) {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-1.9, 0.35); s.lineTo(1.9, 0.35); s.quadraticCurveTo(2.08, 0.4, 2.05, 0.68); s.quadraticCurveTo(1.95, 0.92, 0.85, 0.98); s.lineTo(0.72, 0.78); s.lineTo(-0.8, 0.78); s.lineTo(-0.95, 1.04); s.lineTo(-1.95, 0.98); s.quadraticCurveTo(-2.12, 0.7, -1.9, 0.35);
  const b = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 14 }); b.translate(0, 0, -0.75); g.add(mesh(b, laque(c, 0.16)));
  const bl = laque(C.creme), n = laque('#3a2470', 0.35), ve = mesh(slab(1.4, 0.5, 0.04, 0.12, 0.01), new THREE.MeshPhysicalMaterial({ color: '#bff4ff', roughness: 0.05, transparent: true, opacity: 0.45 }), [0.72, 1.22, 0]); ve.rotation.set(0, Math.PI / 2, 0); ve.rotateX(-0.45); g.add(ve);
  for (const z of [-0.36, 0.36]) { g.add(mesh(slab(0.5, 0.62, 0.5, 0.14, 0.05), bl, [-0.45, 1.02, z])); }
  const roues = []; for (const x of [-1.2, 1.25]) for (const z of [-0.82, 0.82]) { const r = new THREE.Group(); r.add(mesh(new THREE.TorusGeometry(0.31, 0.14, 18, 40), n), mesh(cyl(0.22, 0.2, 30).rotateX(Math.PI / 2), chrome(), [0, 0, 0])); for (let i = 0; i < 5; i++) { const q = mesh(slab(0.06, 0.2, 0.24, 0.02, 0.01), laque(C.jaune), [Math.sin(i * 1.2566) * 0.12, Math.cos(i * 1.2566) * 0.12, 0]); q.rotation.z = -i * 1.2566; r.add(q); } r.position.set(x, 0.42, z); g.add(r); roues.push(r); }
  for (const z of [-0.52, 0.52]) g.add(mesh(new THREE.SphereGeometry(0.15, 24, 16), mat.light('#fff3b0', 2.2), [2.02, 0.7, z], false)); g.add(mesh(slab(1.5, 0.16, 0.14, 0.06).rotateY(Math.PI / 2), chrome(), [2.1, 0.42, 0]));
  g.userData.roule = (d) => roues.forEach((r) => (r.rotation.z = -d / 0.42)); return g;
}

// ---------- magasin ----------
/** rayonnage double face : montants, tablettes ; n niveaux, longueur le long de x */
export function rayon(l = 6, h = 4.4, n = 4, c = C.jaune, p = 1.0) { const g = new THREE.Group(), m = laque(c, 0.3), b = laque(C.creme, 0.4); for (let i = 0; i <= n; i++) g.add(mesh(new THREE.BoxGeometry(l, 0.09, p), b, [0, 0.15 + i * (h - 0.15) / n, 0]), mesh(new THREE.BoxGeometry(l, 0.17, 0.05), m, [0, 0.15 + i * (h - 0.15) / n, p / 2 + 0.02])); for (let i = 0; i <= Math.round(l / 2); i++) g.add(mesh(new THREE.BoxGeometry(0.1, h + 0.2, p + 0.06), m, [-l / 2 + i * l / Math.round(l / 2), h / 2, 0])); g.add(mesh(new THREE.BoxGeometry(l, h, 0.06), mate('#ffd9a0'), [0, h / 2, -p / 2 + 0.03])); return g; }
export function sapin(h = 3) { const g = new THREE.Group(), v = new THREE.MeshPhysicalMaterial({ color: '#16b978', roughness: 0.55, clearcoat: 0.4 }); g.add(mesh(cyl(0.16 * h / 3, h * 0.22, 20), mate('#b5683a'), [0, h * 0.11, 0])); for (let i = 0; i < 4; i++) { const r = h * (0.34 - i * 0.07); g.add(mesh(new THREE.LatheGeometry([[0, h * 0.32], [r * 0.45, h * 0.12], [r, 0.02], [r * 0.96, -0.03], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 40), v, [0, h * (0.2 + i * 0.185), 0])); for (let k = 0; k < 7 - i; k++) { const a = k / (7 - i) * 6.283 + i; g.add(mesh(new THREE.SphereGeometry(h * 0.028, 18, 12), laque([C.corail, C.jaune, C.rose, '#ffffff'][(k + i) % 4], 0.12), [Math.cos(a) * r * 0.95, h * (0.2 + i * 0.185) - 0.02, Math.sin(a) * r * 0.95])); } } const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.62832 + 1.5708, r = (i % 2 ? 0.045 : 0.1) * h; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.add(mesh(new THREE.ExtrudeGeometry(e, { depth: 0.06, bevelSize: 0.02, bevelThickness: 0.02 }), chrome(C.jaune), [0, h * 1.12, -0.03])); return g; }
