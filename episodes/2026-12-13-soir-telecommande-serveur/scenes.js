// Template libre : objets 3D propres à l'épisode (télécommande, télé, boîtier, serveur) sur un fond cobalt.
import { accroche, liste } from '/engine/templates/index.js';
import { decor, plan, inkText, clamp, back, easeOut, pill, glow, toX, toY, THREE } from '/engine/templates/base.js';
import { outro } from '/engine/kit.js';
const LOOK = { seed: 904113, theme: 'cobalt', teinte: -0.02, motif: 'diagonales', accroche: 'zoom', kicker: 'barres', camera: 'recule', liste: 'cartes' };
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.15, ...o });

function lumieres(scene) {
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x101830, 1.8));
  const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(3, 5, 6); scene.add(d);
  const r = new THREE.DirectionalLight(0xff8a70, 2); r.position.set(-5, 1, 2); scene.add(r);
}
// Boîte aux coins arrondis, centrée.
function bloc(parent, w, h, d, r, m) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
  geo.translate(0, 0, -d / 2); const b = new THREE.Mesh(geo, m); parent.add(b); return b;
}
// Télécommande universelle : corps, petit écran, pavé, boutons.
function telecommande(parent) {
  const g = new THREE.Group(); parent.add(g);
  bloc(g, 1.1, 3.4, 0.34, 0.32, mat(0x1b2033));
  const ecran = mat(0x3df0a0, { emissive: 0x2ee6a0, emissiveIntensity: 0.9 });
  const e = bloc(g, 0.8, 0.7, 0.06, 0.08, ecran); e.position.set(0, 1.05, 0.2);
  const croix = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 16, 48), mat(0xc8d0e8)); croix.position.set(0, 0.2, 0.22); g.add(croix);
  const ok = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), mat(0xffd54a)); ok.position.set(0, 0.2, 0.22); g.add(ok);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 24), mat(j === 3 && i === 0 ? 0xff6b5a : 0x8d9ac0));
    b.rotation.x = Math.PI / 2; b.position.set((i - 1) * 0.3, -0.35 - j * 0.31, 0.22); g.add(b);
  }
  return { g, etat: (ok_) => { ecran.color.set(ok_ ? 0x3df0a0 : 0xff4d3d); ecran.emissive.set(ok_ ? 0x2ee6a0 : 0xff2d1d); } };
}
function tele(parent) {
  const g = new THREE.Group(); parent.add(g);
  bloc(g, 2.3, 1.4, 0.16, 0.08, mat(0x11141f));
  const dalle = new THREE.MeshBasicMaterial({ color: 0x3d8bff }); const d = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.2), dalle); d.position.z = 0.13; g.add(d);
  const pied = bloc(g, 0.9, 0.12, 0.3, 0.05, mat(0xc8d0e8)); pied.position.y = -0.86;
  return { g, dalle };
}
function enceinte(parent) {
  const g = new THREE.Group(); parent.add(g); bloc(g, 0.8, 1.4, 0.5, 0.15, mat(0x2a3150));
  [0.3, -0.3].forEach((y, i) => { const c = new THREE.Mesh(new THREE.TorusGeometry(i ? 0.25 : 0.14, 0.06, 12, 32), mat(0xffd54a)); c.position.set(0, y, 0.3); g.add(c); });
  return g;
}
function boitier(parent) {
  const g = new THREE.Group(); parent.add(g); bloc(g, 1.5, 0.55, 0.9, 0.2, mat(0x2a3150));
  const led = glow(0x3df0a0, 0.6); led.position.set(0.45, 0, 0.55); g.add(led); return { g, led };
}
// Armoire de serveurs avec des voyants.
function serveur(parent) {
  const g = new THREE.Group(); parent.add(g); bloc(g, 1.7, 2.3, 0.7, 0.12, mat(0x1b2033));
  const voyants = [];
  for (let j = 0; j < 5; j++) {
    const t = bloc(g, 1.45, 0.33, 0.1, 0.05, mat(0x46527a)); t.position.set(0, 0.84 - j * 0.42, 0.38);
    for (let i = 0; i < 3; i++) { const s = glow(0x3df0a0, 0.32); s.position.set(0.2 + i * 0.2, 0.84 - j * 0.42, 0.55); g.add(s); voyants.push(s); }
  }
  return { g, tick: (t, eteint) => voyants.forEach((s, i) => { const off = i / voyants.length < eteint; s.material.color.set(off ? 0xff4d3d : 0x3df0a0); s.material.opacity = off ? 0.35 : 0.6 + 0.4 * Math.sin(t * 8 + i * 1.7); }) };
}
// Liaison en pointillés animés ; coupee : les points s'arrêtent et passent au rouge.
function liaison(parent, n = 9) {
  const pts = Array.from({ length: n }, () => { const s = glow(0xffd54a, 0.34); parent.add(s); return s; });
  return (a, b, t, coupee = false, vitesse = 0.7) => pts.forEach((s, i) => {
    const u = (i / n + (coupee ? 0 : t * vitesse)) % 1; s.position.lerpVectors(a, b, u); s.material.color.set(coupee ? 0xff4d3d : 0xffd54a); s.material.opacity = coupee ? 0.35 : 1;
  });
}
const scene3d = (sel, build, draw) => (at) => {
  const b = decor(LOOK.theme, LOOK.seed + sel, LOOK), T = inkText(b.th), monde = new THREE.Group(); b.scene.add(monde); lumieres(b.scene);
  const anime = build(monde, at);
  return plan(b, { update(t) { b.tick(t); anime(t); b.cam.position.x = Math.sin(t * 0.6) * 0.15; }, overlay(g, t) { draw?.(g, t, at, T, b.th); } });
};
const pose = (o, px, py, s = 1) => { o.position.set(toX(px), toY(py), 0); o.scale.setScalar(s); };
const pop = (g, cx, cy, t, t0, f) => { if (t < t0) return; const k = Math.max(0.001, back((t - t0) / 0.4)); g.save(); g.translate(cx, cy); g.scale(k, k); g.globalAlpha = clamp((t - t0) / 0.2); f(); g.restore(); };
const bandeau = (g, T, t, t0, y, label, fond = '#ffffff', encre = '#14172b', size = 46) => pop(g, 510, y, t, t0, () => { g.font = `900 ${size}px M`; const w = g.measureText(label).width + 70; pill(g, -w / 2, -44, w, 88, fond, 22); T(g, label, 0, 3, { size, weight: 900, color: encre, shadow: false }); });
const croix = (g, T, t, t0, x, y, s = 1) => pop(g, x, y, t, t0, () => { g.scale(s, s); g.strokeStyle = '#ff4d3d'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(-70, -70); g.lineTo(70, 70); g.moveTo(70, -70); g.lineTo(-70, 70); g.stroke(); });

const hook = (at) => {
  const p = accroche({ look: LOOK, kicker: 'PANNE', titre: 'TÉLÉCO\n BLOQUÉE ' })(at);
  const monde = new THREE.Group(); p.scene.add(monde); lumieres(p.scene);
  const tc = telecommande(monde), halo = glow(0xff4d3d, 5, 0.5); monde.add(halo);
  const u = p.update, o = p.overlay;
  p.update = (t, q, d) => {
    u(t, q, d); const k = easeOut(t / 0.5), off = t > (at[1] ?? 1.2);
    pose(tc.g, 510, 880 + (1 - k) * 700, 0.48); tc.g.rotation.set(-0.15, Math.sin(t * 2.2) * 0.5, 0.35 + (off ? Math.sin(t * 40) * 0.05 : (1 - k) * 2));
    tc.etat(!off); halo.position.set(toX(510), toY(880), -1); halo.material.opacity = off ? 0.55 : 0.1;
  };
  p.overlay = (g, t, d) => { o(g, t, d); croix(g, inkText({ ink: '#fff' }), t, at[2] ?? 2.4, 720, 880, 0.75); };
  return p;
};

const qui = scene3d(11, (m, at) => {
  const tc = telecommande(m), tv = tele(m), son = enceinte(m), box = boitier(m), l1 = liaison(m, 6), l2 = liaison(m, 6), l3 = liaison(m, 6);
  return (t) => {
    pose(tc.g, 510, 820, 0.68); tc.g.rotation.set(-0.3, Math.sin(t * 1.4) * 0.35, 0);
    const a = (t0) => Math.max(0.001, back((t - t0) / 0.45)), t1 = at[1] ?? 1.5, t2 = at[2] ?? 2.7;
    pose(tv.g, 510, 480, 0.85 * a(t1)); pose(son, 260, 700, 0.75 * a(t2)); pose(box.g, 760, 720, 0.85 * a(t2 + 0.3)); box.g.rotation.x = 0.35;
    const src = V(toX(510), toY(690), 0.3);
    l1(src, tv.g.position.clone(), t); l2(src, son.position.clone(), t); l3(src, box.g.position.clone(), t);
  };
}, (g, t, at, T) => { bandeau(g, T, t, 0.05, 300, 'LOGITECH HARMONY', '#ffd54a'); });

const quand = scene3d(23, (m, at) => {
  const s = serveur(m), tc = telecommande(m), l = liaison(m);
  return (t) => {
    const coupe = at[1] ?? 1.6, e = clamp((t - coupe) / 0.8);
    pose(s.g, 640, 720, 0.95 * Math.max(0.001, back(t / 0.45))); s.g.rotation.y = -0.35 + Math.sin(t * 0.8) * 0.1; s.tick(t, e);
    pose(tc.g, 260, 760, 0.6); tc.g.rotation.set(0, 0.35, 0.15); tc.etat(e < 0.5);
    l(V(toX(540), toY(720), 0.5), V(toX(310), toY(750), 0.5), t, e > 0.5);
  };
}, (g, t, at, T) => {
  bandeau(g, T, t, 0.05, 300, 'DU 9 AU 11 DÉCEMBRE', '#ffffff', '#14172b', 50);
  bandeau(g, T, t, at[1] ?? 1.6, 420, 'SERVEURS COUPÉS', '#ff4d3d', '#ffffff', 50);
  croix(g, T, t, (at[1] ?? 1.6) + 0.5, 425, 735, 0.7);
});

const effets = liste({ look: LOOK, titre: 'CE QUI A SAUTÉ', items: ['Les réglages', "L'appli Harmony", 'Les ordres à Alexa'] });

const lent = scene3d(37, (m, at) => {
  const tc = telecommande(m), tv = tele(m), l = liaison(m, 3);
  return (t) => {
    pose(tc.g, 240, 830, 0.55); tc.g.rotation.set(0, 0.35, -0.5); pose(tv.g, 700, 830, 0.95); tv.g.rotation.y = -0.25;
    tv.dalle.color.set(0x0b0f1c);
    l(V(toX(320), toY(790), 0.4), V(toX(560), toY(830), 0.4), t, false, 0.09);
  };
}, (g, t, at, T) => {
  bandeau(g, T, t, 0.05, 300, 'SELON DES UTILISATEURS', '#ffffff', '#14172b', 42);
  const t1 = at[1] ?? 1.5, k = easeOut((t - t1) / 1.1);
  pop(g, 510, 480, t, t1, () => { T(g, Math.round(10 * k) + ' min', 0, 0, { size: 210, weight: 900, color: '#ffd54a' }); });
  bandeau(g, T, t, at[2] ?? 3, 620, 'AVANT QUE ÇA RÉAGISSE', '#ff4d3d', '#ffffff', 40);
});

const parade = scene3d(41, (m, at) => {
  const s = serveur(m), box = boitier(m), tv = tele(m), haut = liaison(m, 7), bas = liaison(m, 6);
  return (t) => {
    const coupe = at[1] ?? 1.6, marche = at[2] ?? 3, off = t > coupe;
    pose(s.g, 260, 600, 0.6); s.g.rotation.y = 0.3; s.tick(t, 1);
    pose(box.g, 660, 660, 1.15); box.g.rotation.set(0.35, -0.3, 0); box.led.material.color.set(t > marche ? 0x3df0a0 : 0xff4d3d);
    pose(tv.g, 420, 830, 0.72); tv.dalle.color.set(t > marche ? 0x3d8bff : 0x0b0f1c);
    haut(V(toX(350), toY(610), 0.4), V(toX(610), toY(650), 0.4), t, off);
    bas(V(toX(640), toY(700), 0.6), V(toX(520), toY(820), 0.6), t, t < marche);
  };
}, (g, t, at, T) => {
  bandeau(g, T, t, 0.05, 300, 'LA PARADE', '#ffd54a', '#14172b', 56);
  croix(g, T, t, at[1] ?? 1.6, 485, 590, 0.75);
  bandeau(g, T, t, at[1] ?? 1.6, 400, 'INTERNET COUPÉ', '#ff4d3d', '#ffffff', 42);
  bandeau(g, T, t, at[2] ?? 3, 955, 'ça remarche en partie', '#ffffff', '#14172b', 40);
});

const lecon = scene3d(53, (m, at) => {
  const s = serveur(m), tc = telecommande(m), l = liaison(m, 9);
  return (t) => {
    const k = Math.max(0.001, back((t - (at[1] ?? 2)) / 0.45));
    pose(tc.g, 300, 760, 0.75); tc.g.rotation.set(-0.1, Math.sin(t * 1.3) * 0.5, 0.12);
    pose(s.g, 710, 700, 0.85 * k); s.g.rotation.y = -0.3; s.tick(t, 0);
    l(V(toX(370), toY(720), 0.5), V(toX(600), toY(700), 0.5), t, t < (at[1] ?? 2));
  };
}, (g, t, at, T) => {
  bandeau(g, T, t, 0.05, 300, 'PLUS FABRIQUÉES', '#ffffff', '#14172b', 44);
  pop(g, 510, 430, t, 0.3, () => { T(g, '2021', 0, 0, { size: 150, weight: 900, color: '#ffd54a' }); });
  bandeau(g, T, t, at[2] ?? 3.6, 960, 'TOUJOURS LIÉES AU SERVEUR', '#ff4d3d', '#ffffff', 40);
});

export const scenes = { hook, qui, quand, effets, lent, parade, lecon, cta: outro };
