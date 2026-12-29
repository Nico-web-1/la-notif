// Quatre lieux dessinés pour « La femme sans visage » : le fossé sous la lune (saules, eau noire), la côte que plus personne ne monte,
// le bois aux yeux, l'étal de nouilles sous sa lanterne. Tout est de nuit, dans la brume.
import { THREE, mat, plat, boite, plaque, sol, toile, tache, lueur, hasard, matiere, clamp } from '/engine/marionnettes/monde.js';
import { exterieurNuit, lune, brume, arbreMort, saule, roseaux, eau, flaque, lanterne, porterLanterne, yeux, silhouette, vacille, feuxFollets } from '/engine/marionnettes/epouvante.js';

const TR = '#0b0a12';
const roche = (w, h, x, z, c = '#0b1020', g = 1) => { const r = hasard(g * 31 + 7); const T = toile(400, 200, (cx) => { cx.fillStyle = c; cx.beginPath(); cx.moveTo(0, 202); let X = 0; while (X < 400) { cx.lineTo(X, 60 + r() * 100); X += 26 + r() * 40; } cx.lineTo(400, 90 + r() * 60); cx.lineTo(400, 202); cx.fill(); }, 1.2); return plaque(w, h, plat(T), x, -0.05, z); };
const vent = (L, ...s) => L.quand((t) => s.forEach((a) => a.userData.vent(t)));

// ---------- 1. le fossé de Kii : eau noire, reflet de lune, grands saules ----------
export function fosseSousLaLune(film, nom) {
  const L = exterieurNuit(film, nom, { sol: { tex: 'herbe', c: '#2e3c4a', rx: 30, rz: 26 } });
  // le fossé est derrière la berge : on voit l'eau au-delà du bord
  eau(L, 40, 7.6, 0, -5.1, { c: '#0b1a30', reflet: 0.55 });
  L.add(boite(40, 0.09, 0.16, mat({ color: '#4c566a' }), 0, 0, -1.28)); // margelle
  const r = hasard(5); for (let i = -30; i <= 30; i++) L.add(boite(0.2 + r() * 0.18, 0.05 + r() * 0.07, 0.2, mat({ color: ['#3d465a', '#50596d', '#343c4e'][i & 1 ? 0 : (i % 3 + 3) % 3] }), i * 0.36 + r() * 0.1, 0.04, -1.3));
  L.add(roche(22, 2.6, 0, -9, '#0a1224', 2), roche(16, 1.5, 3, -8.6, '#070d1b', 3));
  L.add(lune(1.25, 4.5, -10, 0.85));
  const s1 = saule(4.2, -1.75, -2.1, 3), s2 = saule(3.4, 2.15, -3.2, 8); L.add(s1, s2); vent(L, s1, s2);
  L.add(roseaux(-1.0, -1.5, { w: 1.3, h: 0.62, graine: 2 }), roseaux(1.35, -1.55, { w: 1.5, h: 0.74, graine: 6 }), roseaux(-1.9, 0.2, { w: 1.2, h: 0.55, graine: 9 }), roseaux(1.95, 0.35, { w: 1.1, h: 0.5, graine: 12 }));
  brume(L, { z: -4.2, h: 1.1, a: 0.6, v: 0.012 }); brume(L, { z: -1.6, h: 0.7, a: 0.5, v: -0.02 }); brume(L, { z: 0.9, y: -0.25, h: 0.55, a: 0.3, v: 0.028 });
  L.add(flaque(0, -0.35, 1.3, '#5f86d8', 0.24), roseaux(-0.08, -0.4, { w: 0.85, h: 0.27, n: 34, graine: 31 }));
  L.feux = feuxFollets(L, [[-0.95, 0.75, -3.1], [0.7, 1.15, -4.4], [-0.25, 0.45, -5.2]], { r: 0.045 });
  return L;
}

// ---------- 2. la côte : marches de pierre qui montent dans le noir, bornes mortes, quelqu'un qui attend en haut ----------
export function coteNoire(film, nom) {
  const L = exterieurNuit(film, nom, { sol: { tex: 'herbe', c: '#27333f', rx: 30, rz: 26 } });
  const pierre = mat({ color: '#525c72' }), pierre2 = mat({ color: '#424b60' });
  for (let i = 0; i < 11; i++) { L.add(boite(1.5 - i * 0.03, 0.13, 0.42, i % 2 ? pierre : pierre2, 0.15, i * 0.13, -1.5 - i * 0.4)); }
  L.add(boite(1.5, 0.012, 3.2, pierre2, 0.15, 0, 0.3)); // chemin au premier plan
  for (const [x, y, z, h] of [[-0.85, 0, -1.1, 1], [1.15, 0.5, -2.9, 0.9], [-0.75, 1.05, -4.4, 0.8]]) { // bornes-lanternes éteintes
    L.add(boite(0.12, 0.5 * h, 0.12, pierre, x, y, z), boite(0.34, 0.08, 0.34, pierre2, x, y + 0.5 * h, z), boite(0.24, 0.2, 0.24, pierre, x, y + 0.58 * h, z), boite(0.13, 0.11, 0.02, mat({ color: '#05070d' }), x, y + 0.62 * h, z + 0.12), boite(0.44, 0.07, 0.44, pierre2, x, y + 0.78 * h, z));
  }
  const arbres = [[3.6, -2.0, -2.2, 4], [3.2, 2.2, -2.8, 7], [4.4, -2.9, -5.5, 11], [4.0, 2.9, -5.8, 2], [2.4, -1.6, 0.1, 13]];
  for (const [h, x, z, g] of arbres) L.add(arbreMort(h, x, z, g));
  L.feux = feuxFollets(L, [[-0.85, 1.55, -2.3], [1.0, 2.25, -3.7], [-0.35, 3.0, -5.0]]);
  const g = silhouette(0.2, -5.9, { h: 1.5 }); g.position.y += 1.42; L.add(g); L.guetteur = g;
  L.add(lune(-1.35, 4.9, -10, 0.55), roche(24, 3.2, 0, -9.5, '#0a1224', 5));
  brume(L, { z: -5.2, y: 1.0, h: 1.2, a: 0.55, v: 0.014 }); brume(L, { z: -1.2, h: 0.65, a: 0.5, v: -0.018 }); brume(L, { z: 1.2, y: -0.25, h: 0.5, a: 0.3, v: 0.03 });
  L.add(flaque(0.15, -0.4, 1.2, '#5f86d8', 0.2));
  return L;
}

// ---------- 3. le bois : troncs noirs serrés, des paires d'yeux qui s'allument ----------
export function boisAuxYeux(film, nom) {
  const L = exterieurNuit(film, nom, { brume: { c: '#0c1528', pres: 5, loin: 20 }, sol: { tex: 'herbe', c: '#1f2a36', rx: 30, rz: 26 } });
  const r = hasard(17);
  for (let i = 0; i < 26; i++) { const x = -9 + i * 0.72 + r() * 0.4, z = -1.7 - r() * 3.6; L.add(arbreMort(2.6 + r() * 2.2, x, z, i + 3, z < -3.3 ? '#0d1426' : '#05080f')); }
  L.add(lune(0.9, 4.3, -10, 0.5), roche(30, 3, 0, -8.6, '#0a1122', 9));
  const Y = [[-0.95, 1.85, -2.6], [1.1, 0.85, -1.9], [0.55, 2.2, -2.8], [-0.35, 0.75, -2.1], [1.75, 1.75, -2.3], [-1.7, 1.15, -2.4], [2.6, 1.2, -2.5], [0.15, 2.75, -3.6]].map(([x, y, z], i) => yeux(x, y, z, { c: i % 3 === 2 ? '#ff4b3a' : '#ffd34a', phase: i * 0.27, e: 0.14, r: 0.038 }));
  Y.forEach((y) => { y.visible = false; L.add(y); }); L.lesYeux = Y; L.quand((t) => Y.forEach((y) => y.userData.cligne(t)));
  brume(L, { z: -3.4, h: 1.0, w: 24, a: 0.55, v: 0.05 }); brume(L, { z: -0.9, h: 0.6, w: 24, a: 0.45, v: -0.07 });
  L.add(flaque(0, -0.2, 1.4, '#5f86d8', 0.18));
  return L;
}

// ---------- 4. l'étal de nouilles : une charrette, un auvent, une seule lanterne ----------
export function etalDeNouilles(film, nom) {
  const L = exterieurNuit(film, nom, { sol: { tex: 'herbe', c: '#28323e', rx: 30, rz: 26 } });
  const b = mat({ map: matiere('bois', 0.8, 0.6), color: '#8a5a40' }), b2 = mat({ map: matiere('bois', 0.5, 1), color: '#6a4232' });
  const g = new THREE.Group(); g.position.set(0.35, 0, -0.35); L.add(g);
  g.add(boite(1.15, 0.62, 0.45, b, 0, 0.16, 0), boite(1.25, 0.06, 0.55, b2, 0, 0.78, 0));
  for (const s of [-0.45, 0.45]) { const roue = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), b2); roue.position.set(s, 0.18, 0.26); roue.castShadow = true; g.add(roue); for (let k = 0; k < 4; k++) { const ray = boite(0.33, 0.025, 0.02, b2, s, 0, 0.26); ray.position.y = 0.18; ray.rotation.z = (k * Math.PI) / 4; g.add(ray); } }
  for (const s of [-0.6, 0.6]) g.add(boite(0.06, 1.45, 0.06, b2, s, 0.62, -0.16));
  const toit = boite(1.55, 0.07, 0.75, mat({ color: '#33222c' }), 0, 2.06, 0); toit.rotation.x = 0.13; g.add(toit);
  const noren = toile(300, 90, (c, w, h) => { for (let i = 0; i < 4; i++) { c.fillStyle = '#1f3a66'; c.fillRect(i * 75 + 3, 0, 69, h - 6); c.strokeStyle = TR; c.lineWidth = 3; c.strokeRect(i * 75 + 3, 0, 69, h - 6); } c.fillStyle = '#e9e2d0'; c.font = '800 44px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'SOBA'].forEach((l, i) => c.fillText(l, i * 75 + 37, h / 2 - 2)); }, 1.6);
  const n = plaque(1.3, 0.38, plat(noren), 0, 1.66, 0.3); g.add(n); L.quand((t) => (n.rotation.x = Math.sin(t * 1.3) * 0.08));
  // marmite et vapeur
  const marmite = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.18, 20), mat({ color: '#2a2d38' })); marmite.position.set(0.32, 0.93, 0); marmite.castShadow = true; g.add(marmite);
  for (const x of [-0.3, -0.12]) { const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.065, 16), mat({ color: '#d9d2c0' })); bol.position.set(x, 0.875, 0.12); g.add(bol); }
  const vap = Array.from({ length: 5 }, () => { const v = lueur(0.13, '#9fb2d8', 0.32, 1.1, 0.02, 0.2); g.add(v); return v; });
  L.quand((t) => vap.forEach((v, i) => { const k = (t * 0.32 + i / 5) % 1; v.position.set(0.32 + Math.sin(k * 7 + i) * 0.06, 1.04 + k * 0.55, 0.05); v.scale.setScalar(0.5 + k * 1.3); v.material.opacity = 0.24 * Math.sin(Math.PI * k); }));
  const lan = porterLanterne(L, -0.47, 2.16, 0.02, { h: 0.4, texte: 'そば' }); L.lanterne = lan;
  const fl = flaque(0.0, 0.0, 1.5, '#ff9c4a', 0.34); L.add(fl); L.halo = fl; const chaud = new THREE.PointLight('#ffa860', 2.6, 4.5); chaud.position.set(-0.25, 1.45, 0.45); L.add(chaud); L.chaude = chaud;
  L.add(lune(-1.3, 4.6, -10, 0.55), roche(22, 2.2, 0, -8.8, '#0a1224', 4), arbreMort(3.8, -2.2, -2.6, 21), arbreMort(3.0, 2.5, -2.4, 24), saule(3.6, 2.4, -3.4, 14));
  brume(L, { z: -3.4, h: 1.0, a: 0.55, v: 0.016 }); brume(L, { z: -1.3, h: 0.55, a: 0.4, v: -0.02 }); brume(L, { z: 1.1, y: -0.25, h: 0.5, a: 0.28, v: 0.03 });
  return L;
}
