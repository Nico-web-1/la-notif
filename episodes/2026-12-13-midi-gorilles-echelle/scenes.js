import { accroche, chiffre, liste } from '/engine/templates/index.js';
import { decor, plan, inkText, clamp, back, easeOut, pill, glow, toX, toY, THREE } from '/engine/templates/base.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":117068959,"theme":"braise","teinte":0.009,"motif":"anneaux","accroche":"bande","kicker":"dessous","camera":"balance","liste":"pilules","chiffre":"arc"};
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const lisse = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });

function lumieres(scene) {
  scene.add(new THREE.HemisphereLight(0xfff0e0, 0x301820, 1.6));
  const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(3, 5, 6); scene.add(d);
  const r = new THREE.DirectionalLight(0x7fb6ff, 2.6); r.position.set(-5, 2, -3); scene.add(r);
}
function boule(parent, m, r) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), m); parent.add(b); return b; }
function membre(parent, m, r1, r2) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 1, 20, 1, true), m); parent.add(c);
  const a = boule(parent, m, r1), b = boule(parent, m, r2);
  return (p, q) => { const d = q.clone().sub(p), l = d.length(); c.position.copy(p).addScaledVector(d, 0.5); c.scale.y = l; c.quaternion.setFromUnitVectors(V(0, 1), d.normalize()); a.position.copy(p); b.position.copy(q); };
}
// Gorille stylisé de profil, posé par ses articulations : bassin, poitrine, tête, deux mains, deux pieds.
function gorille(scene, poil = 0x474b5c) {
  const g = new THREE.Group(); scene.add(g);
  const m = mat(poil), dos = mat(0xa7adbd), peau = mat(0x8d7468), noir = mat(0x0b0b10, { roughness: 0.3 });
  const tronc = membre(g, m, 0.34, 0.47), cou = membre(g, m, 0.3, 0.2), argent = boule(g, dos, 0.28);
  const bras = [0, 1].map(() => [membre(g, m, 0.22, 0.17), membre(g, m, 0.17, 0.12), boule(g, peau, 0.14)]);
  const jambes = [0, 1].map(() => [membre(g, m, 0.23, 0.17), membre(g, m, 0.17, 0.12), boule(g, peau, 0.13)]);
  const tete = new THREE.Group(); g.add(tete); boule(tete, m, 0.3);
  const crete = boule(tete, m, 0.2); crete.position.set(-0.05, 0.19, 0);
  const face = boule(tete, peau, 0.21); face.position.set(0.14, -0.06, 0.07); face.scale.set(0.95, 1, 1);
  [-0.02, 0.2].forEach((x) => { const o = boule(tete, noir, 0.038); o.position.set(x + 0.1, 0.01, 0.27); });
  const nez = boule(tete, noir, 0.055); nez.position.set(0.24, -0.11, 0.25);
  const poser = (P) => {
    const hip = V(...P.hip), ch = V(...P.chest), hd = V(...P.head);
    tronc(hip, ch); cou(ch, hd); tete.position.copy(hd); argent.position.copy(hip).lerp(ch, 0.35).add(V(-0.12, 0.06, -0.1));
    const chaine = (set, from, to, z, pli) => { const a = from.clone().add(V(0, 0, z)), b = V(to[0], to[1], z * 0.9), k = a.clone().lerp(b, 0.5).add(V(pli, 0, z * 0.25)); set[0](a, k); set[1](k, b); set[2].position.copy(b); };
    chaine(bras[0], ch, P.h1, 0.34, -0.12); chaine(bras[1], ch, P.h2, -0.34, -0.12);
    chaine(jambes[0], hip, P.f1, 0.24, 0.24); chaine(jambes[1], hip, P.f2, -0.24, 0.24);
  };
  return { g, poser };
}
const mix = (A, B, k) => Object.fromEntries(Object.keys(A).map((n) => [n, A[n].map((v, i) => v + (B[n][i] - v) * k)]));
const move = (P, dx, dy) => mix(P, Object.fromEntries(Object.entries(P).map(([n, v]) => [n, [v[0] + dx, v[1] + dy]])), 1);
const QUATRE = { hip: [-1.0, 1.32], chest: [-0.05, 1.52], head: [0.5, 1.72], h1: [0.3, 0.66], h2: [0.05, 0.66], f1: [-1.05, 0.66], f2: [-0.85, 0.66] };
const SOL = { hip: [-1.55, 0.6], chest: [-1.25, 1.1], head: [-0.98, 1.45], h1: [-0.85, 0.14], h2: [-1.1, 0.14], f1: [-1.75, 0.13], f2: [-1.45, 0.13] };
const ACCROUPI = { hip: [-0.65, 2.35], chest: [-0.35, 2.75], head: [-0.1, 3.08], h1: [0.0, 1.98], h2: [-0.2, 1.98], f1: [-0.75, 1.95], f2: [-0.35, 1.98] };
const DEBOUT = { hip: [-0.45, 2.65], chest: [-0.3, 3.22], head: [-0.22, 3.74], h1: [0.72, 4.16], h2: [0.12, 2.9], f1: [-0.65, 1.95], f2: [-0.25, 1.98] };
const ASSIS = { hip: [0, 0.45], chest: [0.02, 1.15], head: [0.1, 1.7], h1: [0.4, 0.4], h2: [0.25, 0.35], f1: [0.65, 0.14], f2: [0.5, 0.14] };

function rocher(parent) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat(0x8a6a60, { flatShading: true })); r.scale.set(1.15, 0.38, 0.7); r.position.set(-0.4, 0.24, 0); parent.add(r); return r; }
function feuilles(parent, x, y, r, seed) {
  const g = new THREE.Group(); g.position.set(x, y, 0);
  for (let i = 0; i < 16; i++) { const a = i * 2.4 + seed, d = r * Math.sqrt((i + 1) / 16); const b = boule(g, mat(i % 3 ? 0x3f9b55 : 0x67c46c), r * 0.34); b.position.set(Math.cos(a) * d, Math.sin(a) * d * 0.65, ((i % 5) - 2) * r * 0.16); b.scale.z = 0.6; }
  parent.add(g); return g;
}
// Arbre avec son tronc entouré de fils électriques qui crépitent.
function arbre(parent, x = 1.75) {
  const bois = mat(0x6b4432), tronc = membre(parent, bois, 0.27, 0.2); tronc(V(x, 0), V(x, 4.3));
  const branche = new THREE.Group(); parent.add(branche); membre(branche, bois, 0.1, 0.055)(V(x, 3.75), V(0.72, 4.18)); const f = feuilles(branche, 0.72, 4.25, 0.45, 2);
  feuilles(parent, x + 0.05, 4.55, 0.65, 5);
  const fil = mat(0xffd54a, { emissive: 0xffb400, emissiveIntensity: 1.6 });
  [0.55, 1.05, 1.55].forEach((y) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 60), fil); t.rotation.x = Math.PI / 2 - 0.22; t.position.set(x, y, 0); parent.add(t); });
  [-0.5, 0.5].forEach((d) => membre(parent, mat(0xd8d8e0), 0.035, 0.035)(V(x + d, 0), V(x + d, 1.65)));
  const eclairs = Array.from({ length: 9 }, () => { const s = glow(0xffe680, 0.3); parent.add(s); return s; });
  return { branche, f, x, tick: (t) => eclairs.forEach((s, i) => { const a = t * 3 + i * 2.1, y = [0.55, 1.05, 1.55][i % 3]; s.position.set(x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.11, Math.sin(a) * 0.5); s.material.opacity = Math.sin(t * 23 + i * 7) > 0.1 ? 1 : 0.1; }) };
}
// Plan 3D propre à l'épisode : décor du look + un groupe posé au sol (px, py en pixels de l'image).
const scene3d = (sel, px, py, ech, build, draw) => (at) => {
  const b = decor(LOOK.theme, LOOK.seed + sel, LOOK), T = inkText(b.th), monde = new THREE.Group();
  monde.position.set(toX(px), toY(py), 0); monde.scale.setScalar(ech); b.scene.add(monde); lumieres(b.scene);
  const anime = build(monde, at);
  return plan(b, { update(t) { b.tick(t); anime(t); b.cam.position.x = Math.sin(t * 0.6) * 0.18; }, overlay(g, t) { draw?.(g, t, at, T, b.th); } });
};
const pop = (g, cx, cy, t, t0, f) => { if (t < t0) return; const k = Math.max(0.001, back((t - t0) / 0.4)); g.save(); g.translate(cx, cy); g.scale(k, k); g.globalAlpha = clamp((t - t0) / 0.2); f(); g.restore(); };
const bandeau = (g, T, t, t0, y, label, fond, encre, size = 46) => pop(g, 510, y, t, t0, () => { g.font = `900 ${size}px M`; const w = g.measureText(label).width + 70; pill(g, -w / 2, -44, w, 88, fond, 22); T(g, label, 0, 3, { size, weight: 900, color: encre, shadow: false }); });

// Accroche : le titre du template, avec la pyramide de gorilles qui surgit dessous.
const hook = (at) => {
  const p = accroche({ look: LOOK, kicker: '', titre: 'GORILLES\nMALINS' })(at);
  const g = new THREE.Group(); g.scale.setScalar(0.38); p.scene.add(g); lumieres(p.scene);
  rocher(g); const bas = gorille(g), haut = gorille(g, 0x5a5263), a = arbre(g);
  const u = p.update;
  p.update = (t, q, d) => {
    u(t, q, d); const k = easeOut(t / 0.6);
    g.position.set(toX(500) - (1 - k) * 3, toY(992), 0); a.tick(t);
    bas.poser(QUATRE); haut.poser(mix(ACCROUPI, DEBOUT, lisse((t - 0.4) / 1.0) + Math.sin(t * 5) * 0.03));
  };
  return p;
};

const cloture = scene3d(11, 470, 945, 1.08, (m, at) => {
  const a = arbre(m, 1.3), go = gorille(m), halo = glow(0xffd54a, 2.6, 0); halo.position.set(1.3, 1.05, 0.3); m.add(halo);
  return (t) => {
    a.tick(t);
    const app = lisse(t / ((at[2] ?? 3) - 0.1)), recul = lisse((t - (at[2] ?? 3)) / 0.35);
    const x = -0.9 + app * 0.95 - recul * 0.55;
    go.poser(move(mix(ASSIS, { ...ASSIS, h1: [0.78, 1.2], head: [0.25, 1.68] }, app * (1 - recul)), x, Math.abs(Math.sin(t * 6)) * 0.04));
    halo.material.opacity = t > (at[2] ?? 3) - 0.15 ? 0.85 * clamp(1 - (t - (at[2] ?? 3)) / 0.8) : 0;
  };
}, (g, t, at, T) => {
  bandeau(g, T, t, 0.05, 300, 'ZOO DE RAMAT GAN, ISRAËL', '#ffffff', '#14172b', 40);
  bandeau(g, T, t, at[1] ?? 1.6, 400, 'TRONC ÉLECTRIFIÉ', '#ffd54a', '#14172b');
});

const echelle = scene3d(23, 505, 945, 0.9, (m, at) => {
  const r = rocher(m), a = arbre(m), lisha = gorille(m), amelia = gorille(m, 0x5a5263), flash = glow(0xffd54a, 3, 0); flash.position.set(-0.4, 0.4, 0.8); m.add(flash);
  return (t) => {
    a.tick(t);
    const t1 = at[1] ?? 2, t2 = at[2] ?? 3, t3 = at[3] ?? 4.5;
    const kl = lisse(t / 1.2);
    lisha.poser(move(QUATRE, -(1 - kl) * 2.6, Math.abs(Math.sin(t * 9)) * 0.08 * (1 - kl)));
    flash.material.opacity = t > t1 ? 0.7 * clamp(1 - (t - t1) / 0.9) : 0;
    const saut = lisse((t - t2) / 0.8), leve = lisse((t - t3) / 0.7);
    let P = mix(SOL, ACCROUPI, saut); P = move(P, 0, Math.sin(Math.PI * saut) * 0.7);
    amelia.poser(mix(P, DEBOUT, leve));
    a.f.rotation.z = leve >= 1 ? Math.sin(t * 18) * 0.12 : 0;
  };
}, (g, t, at, T) => {
  if (t < (at[2] ?? 3)) bandeau(g, T, t, 0.1, 300, 'LISHA : LA BASE', '#ffffff', '#14172b', 42);
  else bandeau(g, T, t, at[2] ?? 3, 300, 'AMELIA EN HAUT', '#ffb02e', '#14172b', 42);
});

const soeurs = scene3d(37, 510, 940, 1.12, (m, at) => {
  const a = gorille(m), b = gorille(m, 0x5a5263); b.g.scale.x = -1;
  return (t) => {
    const k = lisse(t / 1.6), dx = 0.75 + k * 0.55, bob = Math.sin(t * 3) * 0.02;
    // elles se tournent le dos puis s'éloignent un peu
    a.g.scale.x = -1; b.g.scale.x = 1;
    a.poser(move(ASSIS, dx - 0.1, bob)); b.poser(move(ASSIS, dx - 0.1, -bob));
  };
}, (g, t, at, T) => {
  bandeau(g, T, t, 0.1, 340, 'DEMI-SŒURS', '#ffb02e', '#14172b', 56);
  if (t < (at[2] ?? 3.5)) bandeau(g, T, t, at[1] ?? 1.8, 460, 'rarement ensemble', 'rgba(10,14,34,.85)', '#ffffff', 42);
  bandeau(g, T, t, at[2] ?? 3.5, 460, 'UN PLAN PRÉVU ?', '#ffffff', '#14172b');
  bandeau(g, T, t, at[3] ?? 5, 570, 'ON NE SAIT PAS', '#ff4d3d', '#ffffff');
});

const points = liste({ look: LOOK, titre: 'LE PLUS FORT', items: ['Aucun dressage', 'Observé 3 fois', '2021 · 2024 · 2025'] });

export const scenes = {
  hook, cloture, echelle,
  chiffre: chiffre({ look: LOOK, valeur: 4.5, decimales: 1, unite: 'mètres de haut', etiquette: 'SA PORTÉE', duree: 1.2 }),
  points, soeurs,
  cta: outro,
};
