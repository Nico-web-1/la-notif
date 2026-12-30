// Quatre lieux pour « Celle qui lavait la nuit » : la porte de granit et son puits, le chemin creux au grand calvaire,
// le lavoir sous le pont de dalles, le foyer breton (âtre géant, trépied, lit clos).
import { THREE, mat, plat, boite, plaque, sol, toile, lueur, hasard, matiere } from '/engine/marionnettes/monde.js';
import { exterieurNuit, pieceNoire, lune, brume, arbreMort, roseaux, eau, flaque, vacille, silhouette, yeux, feuxFollets } from '/engine/marionnettes/epouvante.js';
import { interieur } from '/engine/marionnettes/decors.js';
import { cyl, boule, grp } from '/engine/marionnettes/lieux.js';

const TR = '#0b0a12';
const granit = (w, h, c, joint, graine) => { const r = hasard(graine); return toile(w, h, (cx) => { cx.fillStyle = joint; cx.fillRect(0, 0, w, h); for (let y = 0, k = 0; y < h; k++) { const H = 26 + r() * 18; for (let x = -(k % 2) * 24; x < w;) { const L = 42 + r() * 52; cx.fillStyle = c[Math.floor(r() * c.length)]; cx.beginPath(); cx.roundRect(x + 2, y + 2, L - 4, H - 4, 8); cx.fill(); x += L; } y += H; } }, 1.5); };
const talus = (w, h, x, z, c, graine) => { const r = hasard(graine); const T = toile(400, 240, (cx) => { cx.fillStyle = c; cx.beginPath(); cx.moveTo(0, 242); let X = 0; cx.lineTo(0, 70); while (X < 400) { X += 18 + r() * 30; cx.quadraticCurveTo(X - 14, 20 + r() * 60, X, 50 + r() * 60); } cx.lineTo(400, 242); cx.fill(); cx.strokeStyle = c; cx.lineWidth = 3; for (let i = 0; i < 90; i++) { const a = r() * 400, b = 60 + r() * 60; cx.beginPath(); cx.moveTo(a, b + 20); cx.quadraticCurveTo(a + (r() - 0.5) * 30, b - 30, a + (r() - 0.5) * 50, b - 24); cx.stroke(); } }, 1.4); return plaque(w, h, plat(T), x, -0.04, z); };

// ---------- 1. la maison : façade de granit, porte en plein cintre, fenêtre à la bougie, puits à arceau ----------
export function seuilDeGranit(film, nom) {
  const L = exterieurNuit(film, nom, { sol: { tex: 'herbe', c: '#2c3a42', rx: 30, rz: 26 } });
  const mur = plaque(3.9, 2.75, plat(granit(640, 450, ['#4b5268', '#565d72', '#414860', '#5e6478'], '#262a3a', 3)), 0.1, 0, -1.6); L.add(mur);
  const toit = toile(640, 190, (c, w, h) => { c.fillStyle = '#141826'; c.beginPath(); c.moveTo(0, h); c.lineTo(60, 6); c.lineTo(w - 60, 6); c.lineTo(w, h); c.fill(); c.strokeStyle = '#2a3046'; c.lineWidth = 3; for (let y = 24; y < h; y += 22) for (let x = 0; x < w; x += 30) { c.beginPath(); c.arc(x + (y % 44 ? 15 : 0), y, 15, 0, Math.PI); c.stroke(); } }, 1.4);
  L.add(plaque(4.4, 1.25, plat(toit), 0.1, 2.68, -1.55), boite(0.4, 0.7, 0.3, mat({ color: '#3a4054' }), 1.4, 3.55, -1.7));
  const porte = toile(220, 420, (c, w, h) => { c.fillStyle = '#1a1c28'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, 110); c.arc(w / 2, 110, w / 2, Math.PI, 0); c.lineTo(w, h); c.fill(); c.fillStyle = '#5a382c'; c.beginPath(); c.moveTo(20, h); c.lineTo(20, 114); c.arc(w / 2, 114, w / 2 - 20, Math.PI, 0); c.lineTo(w - 20, h); c.fill(); c.strokeStyle = TR; c.lineWidth = 4; for (let x = 52; x < 200; x += 32) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, h); c.stroke(); } c.fillStyle = '#23202a'; for (const y of [150, 330]) { c.fillRect(20, y, 130, 18); for (let x = 32; x < 148; x += 24) { c.fillStyle = '#8a8f9e'; c.beginPath(); c.arc(x, y + 9, 4, 0, 7); c.fill(); c.fillStyle = '#23202a'; } } c.lineWidth = 8; c.strokeStyle = '#8a8f9e'; c.beginPath(); c.arc(168, 250, 16, 0, 7); c.stroke(); }, 1.5);
  L.add(plaque(1.05, 2.0, plat(porte), 0, 0, -1.55), boite(1.3, 0.09, 0.4, mat({ color: '#565d72' }), 0, 0, -1.42));
  const fen = toile(120, 120, (c) => { c.fillStyle = '#3a4054'; c.fillRect(0, 0, 120, 120); const g = c.createRadialGradient(60, 70, 4, 60, 70, 60); g.addColorStop(0, '#ffd27a'); g.addColorStop(1, '#8a3c1c'); c.fillStyle = g; c.fillRect(14, 14, 92, 92); c.strokeStyle = TR; c.lineWidth = 8; c.beginPath(); c.moveTo(60, 14); c.lineTo(60, 106); c.moveTo(14, 60); c.lineTo(106, 60); c.stroke(); }, 1.5);
  const F = plaque(0.52, 0.52, plat(fen), 1.12, 1.0, -1.54); L.add(F); const h = lueur(1.0, '#ff9c4a', 1.12, 1.26, -1.45, 0.3); L.add(h); L.quand((t) => { F.material.color.setScalar(0.75 + 0.25 * vacille(t, 2)); h.material.opacity = 0.3 * vacille(t, 2); });
  // puits
  const p = mat({ color: '#525a70' }), fer = mat({ color: '#171a26' });
  L.add(cyl(0.34, 0.55, p, -1.15, 0, -0.75), cyl(0.39, 0.07, mat({ color: '#666e86' }), -1.15, 0.55, -0.75), boite(0.04, 0.9, 0.04, fer, -1.45, 0.62, -0.75), boite(0.04, 0.9, 0.04, fer, -0.85, 0.62, -0.75));
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 8, 28, Math.PI), fer); arc.position.set(-1.15, 1.52, -0.75); L.add(arc);
  L.add(arbreMort(3.6, -2.5, -2.4, 31), arbreMort(3.2, 2.6, -2.2, 33), lune(-1.2, 4.3, -10, 0.6), talus(16, 1.5, 0, -6, '#0a1020', 4));
  L.add(roseaux(1.5, -0.6, { w: 0.9, h: 0.4, graine: 41 }), roseaux(-1.8, 0.3, { w: 0.9, h: 0.45, graine: 43 }));
  brume(L, { z: -2.6, h: 0.9, a: 0.5, v: 0.02 }); brume(L, { z: 0.9, y: -0.28, h: 0.55, a: 0.32, v: -0.03 });
  L.add(flaque(0, -0.7, 1.4, '#5f86d8', 0.24));
  return L;
}

// ---------- 2. le chemin creux : hauts talus, grand calvaire de pierre, clocher au loin ----------
export function cheminCreux(film, nom) {
  const L = exterieurNuit(film, nom, { brume: { c: '#132238', pres: 7, loin: 30 }, sol: { tex: 'herbe', c: '#31403f', rx: 26, rz: 30 } });
  L.add(sol(1.7, 12, mat({ color: '#4a4f62' }), 0.1, 0.008, -2));
  const p = mat({ color: '#6a7390' }), p2 = mat({ color: '#4c546c' });
  for (let i = 0; i < 3; i++) L.add(boite(1.0 - i * 0.22, 0.16, 0.5 - i * 0.1, i % 2 ? p : p2, -0.95, i * 0.16, -1.9));
  L.add(boite(0.14, 1.75, 0.14, p, -0.95, 0.48, -1.9), boite(0.78, 0.13, 0.13, p, -0.95, 1.83, -1.9), boite(0.22, 0.05, 0.2, p2, -0.95, 2.23, -1.9));
  const clocher = toile(160, 400, (c) => { c.fillStyle = '#070b16'; c.fillRect(46, 190, 68, 210); c.beginPath(); c.moveTo(46, 192); c.lineTo(80, 20); c.lineTo(114, 192); c.fill(); c.fillRect(77, 2, 6, 30); c.fillRect(70, 10, 20, 6); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(80, 236, 14, 0, 7); c.fill(); c.strokeStyle = '#3a1c10'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, 236); c.lineTo(80, 225); c.moveTo(80, 236); c.lineTo(89, 236); c.stroke(); }, 1.6);
  L.add(plaque(1.1, 2.75, plat(clocher), 0.95, 0.2, -6.5));
  L.add(talus(3.4, 1.5, -2.45, -1.0, '#0d1526', 7), talus(3.4, 1.4, 2.6, -1.1, '#0d1526', 9), talus(3.2, 1.2, -2.1, -3.6, '#0a1122', 11), talus(3.2, 1.25, 2.25, -3.8, '#0a1122', 13), talus(18, 1.6, 0, -8, '#081020', 15));
  L.add(arbreMort(3.2, -2.1, -3.0, 51), arbreMort(3.6, 2.1, -2.6, 53), arbreMort(2.4, -2.4, -5.2, 55), lune(-0.25, 4.6, -10, 0.55));
  const Y = yeux(1.05, 0.92, -1.05, { c: '#cfefff', e: 0.13, r: 0.032 }); Y.visible = false; L.add(Y); L.yeux = Y; L.quand((t) => Y.userData.cligne(t));
  brume(L, { z: -4.5, h: 1.1, a: 0.55, v: 0.015 }); brume(L, { z: -1.4, h: 0.55, a: 0.45, v: -0.022 }); brume(L, { z: 1.0, y: -0.28, h: 0.5, a: 0.3, v: 0.035 });
  L.add(flaque(0.1, -0.4, 1.3, '#5f86d8', 0.22));
  return L;
}

// ---------- 3. le lavoir : rivière noire, pierres à laver inclinées, vieux pont de dalles à trois arches ----------
export function lavoirDuPont(film, nom) {
  const L = exterieurNuit(film, nom, { sol: { tex: 'herbe', c: '#2b3a44', rx: 30, rz: 26 } });
  eau(L, 40, 6.4, 0, -4.6, { c: '#0b1c33', reflet: 0.8 });
  const pont = toile(900, 260, (c, w) => { c.fillStyle = '#1b2236'; c.fillRect(0, 46, w, 214); c.globalCompositeOperation = 'destination-out'; for (const x of [170, 450, 730]) { c.beginPath(); c.moveTo(x - 100, 262); c.lineTo(x - 100, 186); c.arc(x, 186, 100, Math.PI, 0); c.lineTo(x + 100, 262); c.fill(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#343d57'; for (let x = 0; x < w; x += 76) c.fillRect(x + 2, 30, 72, 24); c.strokeStyle = '#3d4763'; c.lineWidth = 6; for (const x of [170, 450, 730]) { c.beginPath(); c.arc(x, 186, 108, Math.PI, 0); c.stroke(); } }, 1.3);
  L.add(plaque(6.2, 1.75, plat(pont), 0.2, -0.05, -5.6));
  const p = mat({ color: '#6d7690' }), p2 = mat({ color: '#505970' });
  for (const [x, w] of [[-0.62, 0.62], [0.12, 0.55], [0.8, 0.5]]) { const d = boite(w, 0.08, 0.5, p, x, 0.08, -1.2); d.rotation.x = 0.28; L.add(d); }
  L.add(boite(40, 0.09, 0.12, p2, 0, 0, -1.45));
  // panier et linge
  L.add(cyl(0.2, 0.22, mat({ color: '#8a6038' }), -1.15, 0, -0.55, 0.25), boule(0.2, mat({ color: '#d5dde6' }), -1.15, 0.25, -0.55, 0.55));
  L.add(lune(1.0, 3.9, -10, 0.8), talus(20, 1.7, 0, -8.6, '#0a1122', 19), arbreMort(4.2, -2.1, -2.4, 61), arbreMort(3.4, 2.3, -3.0, 63), roseaux(-1.6, -1.35, { w: 1.2, h: 0.7, graine: 65 }), roseaux(1.55, -1.35, { w: 1.1, h: 0.66, graine: 67 }));
  const g = silhouette(-0.7, -4.2, { h: 1.35, yeux: true }); g.visible = false; L.add(g); L.guetteur = g;
  L.feux = feuxFollets(L, [[-1.1, 0.9, -3.4], [0.9, 1.5, -4.4]], { r: 0.04 });
  brume(L, { z: -3.6, h: 0.8, a: 0.55, v: 0.018 }); brume(L, { z: -1.7, h: 0.45, a: 0.4, v: -0.025 }); brume(L, { z: 1.1, y: -0.28, h: 0.5, a: 0.28, v: 0.03 });
  L.add(flaque(0.1, -0.4, 1.2, '#7ba0ee', 0.24));
  return L;
}

// ---------- 4. le foyer breton : âtre de granit géant, trépied, balai, porte à fenêtre, lit clos ----------
export function foyerBreton(film, nom) {
  const L = pieceNoire(film, nom, { mur: '#585066', sol: 'planches', solTeinte: '#7a6462' });
  // lit clos (gauche)
  const bois = mat({ map: matiere('bois', 0.6, 1), color: '#7a4a32' }), sombre = mat({ color: '#2a171a' });
  L.add(boite(0.98, 1.85, 0.06, sombre, -1.78, 0, -2.3), boite(0.08, 1.95, 0.5, bois, -2.27, 0, -2.05), boite(0.08, 1.95, 0.5, bois, -1.29, 0, -2.05), boite(1.1, 0.16, 0.55, bois, -1.78, 1.85, -2.05), boite(0.98, 0.62, 0.06, bois, -1.78, 0, -1.8), boite(1.02, 0.07, 0.1, mat({ color: '#9a6038' }), -1.78, 0.62, -1.8));
  for (const x of [-2.02, -1.54]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), sombre); d.position.set(x, 0.31, -1.76); L.add(d); }
  // âtre
  const pierre = plat(granit(120, 420, ['#6a6a7c', '#7a7a8a', '#5c5c70'], '#343244', 5));
  L.add(plaque(0.3, 1.6, pierre, -0.98, 0, -2.6), plaque(0.3, 1.6, pierre, 0.38, 0, -2.6), plaque(1.95, 0.4, plat(granit(520, 110, ['#72728a', '#84849a'], '#343244', 8)), -0.3, 1.52, -2.55), plaque(1.1, 1.55, plat(toile(220, 310, (c, w, h) => { c.fillStyle = '#0c0709'; c.fillRect(0, 0, w, h); }, 1)), -0.3, 0, -2.72));
  L.add(boite(1.95, 0.08, 0.3, mat({ color: '#4a3038' }), -0.3, 1.92, -2.55));
  // braises
  const br = []; const r = hasard(3); for (let i = 0; i < 14; i++) { const b = boule(0.04 + r() * 0.035, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff7a2a' : '#c93a18' }), -0.55 + r() * 0.5, 0.05 + r() * 0.05, -2.5 + r() * 0.15, 0.7); br.push(b); L.add(b); }
  const halo = lueur(0.9, '#ff8a3a', -0.3, 0.3, -2.3, 0.5), fl = flaque(-0.3, -1.9, 1.5, '#ff9c4a', 0.34); L.add(halo, fl);
  const feu = new THREE.PointLight('#ff9a50', 2.6, 5); feu.position.set(-0.3, 0.7, -1.9); L.add(feu);
  L.force = 1; L.quand((t) => { const k = L.force * vacille(t, 1); halo.material.opacity = 0.5 * k; fl.material.opacity = 0.34 * k; feu.intensity = 2.6 * k; br.forEach((b, i) => b.material.color.set(i % 2 ? '#ff7a2a' : '#c93a18').multiplyScalar(0.4 + 0.6 * vacille(t, i))); });
  // clou et trépied
  L.add(cyl(0.015, 0.06, sombre, 0.38, 1.2, -2.5));
  const fer = mat({ color: '#8a8ea2' }), tp = new THREE.Group(); const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 8, 24), fer); anneau.rotation.x = Math.PI / 2; tp.add(anneau); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5, m = cyl(0.016, 0.27, fer, Math.cos(a) * 0.17, -0.27, Math.sin(a) * 0.17); tp.add(m); } L.add(tp); L.trepied = tp;
  // balai (pivote autour de son milieu)
  const bal = new THREE.Group(), tige = cyl(0.022, 1.0, mat({ color: '#b08050' }), 0, -0.5, 0); const paille = toile(140, 120, (c) => { c.strokeStyle = '#e0b44e'; c.lineWidth = 5; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(70 + (i - 13) * 1.2, 8); c.lineTo(6 + i * 5.1, 112); c.stroke(); } c.fillStyle = '#7a2e22'; c.fillRect(50, 4, 40, 18); }, 1.6); bal.add(tige, plaque(0.36, 0.3, plat(paille), 0, -0.76, 0.01)); L.add(bal); L.balai = bal;
  // porte à petite fenêtre (droite)
  const porte = new THREE.Group(); porte.position.set(1.18, 0, -2.9);
  porte.add(boite(1.0, 1.95, 0.08, mat({ map: matiere('planches', 1, 1.6), color: '#6a4030' }), 0, 0, 0), boite(0.8, 0.09, 0.04, sombre, 0, 0.45, 0.05), boite(0.8, 0.09, 0.04, sombre, 0, 0.95, 0.05), boite(0.42, 0.34, 0.02, new THREE.MeshBasicMaterial({ color: '#1f3358' }), 0, 1.3, 0.05), boite(0.03, 0.34, 0.02, sombre, 0, 1.3, 0.07));
  L.add(porte); L.porte = porte;
  const seuil = boite(1.15, 0.035, 0.35, mat({ color: '#5c5c70' }), 1.18, 0, -2.66); L.add(seuil);
  const mouille = flaque(1.18, -2.5, 0.6, '#7fb8ff', 0); mouille.position.y = 0.05; L.add(mouille); L.mouille = mouille;
  const gouttes = Array.from({ length: 14 }, (_, i) => { const g = lueur(0.035, '#bfe0ff', 0, 0, 0, 0.9); g.visible = false; L.add(g); return g; }); L.gouttes = gouttes;
  const oeil = yeux(1.18, 1.49, -2.78, { c: '#dff6ff', e: 0.14, r: 0.035 }); oeil.visible = false; L.add(oeil); L.oeil = oeil;
  interieur(L); L.chaud = -0.6;
  return L;
}
