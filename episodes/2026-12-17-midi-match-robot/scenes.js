// « La fête des cœurs mécaniques » : voir storyboard.md.
import { THREE, shot as shot0, mat, mesh, slab, floor, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { softbox, PRESETS, swarm, sparks } from '/engine/studio/fx.js';
import { phone as phone0 } from '/engine/studio/devices.js';
import { struckCoin } from '/engine/studio/coins.js';
import { simule } from '/engine/studio/corps.js';
import { main } from '/episodes/2026-12-15-soir-saucisse-ecran/objets.js';
import * as O from './objets.js';

// plans profonds : plan proche reculé et écran décollé de la vitre, sinon les faces se disputent la profondeur
const shot = async (o) => { const s = await shot0(o); s.camera.near = 0.2; s.camera.far = 400; return s; };
const phone = (o) => { const p = phone0(o); p.traverse((m) => { if (m.material?.emissiveMap) m.position.z = 0.0009; }); return p; };
const { V, C } = O, lin = (x) => x;
const mix = (a, b, k = 0.5) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const fete = (haut, bas, o = {}) => ({ beauty: { samples: 24, apertureRel: 0.004, sunSize: 0.25, gloss: 0.012, shutter: 0.3, ...o.b }, sky: { color: '#fff3d6', intensity: 1.1 }, light: softbox(PRESETS[o.p ?? 'soleil'], '#2a1f3a'), env: 0.7,
  bg: [haut, bas, 'rgba(255,255,220,.3)'], size: 5, lift: 220, transition: 'cut', sun: { pos: [-0.8, 1.5, 1], color: '#fff0c8', intensity: 2.6 }, rim: { pos: [1, 0.6, -1], color: '#ffd0a0', intensity: 1.6 },
  exposure: 1.1, bloom: [0.1, 0.4, 0.97], vignette: 0.15, saturation: 1.25, sharpen: 0.4, fog: [mix(haut, bas, 0.55), 14, 46], ...o.s });
const sol = (c) => floor(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.85, specularIntensity: 0.25, envMapIntensity: 0.45 }), { size: 160 });
const hz = (i) => { const x = Math.sin(i * 12.9898 + 4.137) * 43758.5453, q = rng(Math.floor((x - Math.floor(x)) * 2.1e9) + 1); q(); return q; };
/** temps de scène étiré : [[jusqu'à t, vitesse], …] */
const ralenti = (L) => (t) => { let p = 0, s = 0; for (const [b, v] of L) { if (t <= b) return s + (t - p) * v; s += (b - p) * v; p = b; } return s; };
const secousse = (s, L) => s.on((t) => { let x = 0, y = 0; for (const [t0, a] of L) { const q = t - t0; if (q > 0 && q < 0.5) { const e = a * Math.exp(-q * 9); x += Math.sin(q * 71) * e; y += Math.sin(q * 93 + 1) * e; } } s.scene.position.set(x, y, 0); });
const piece = (n, place, r = 0.16, e = 0.04) => { const c = struckCoin(r, e, { signe: '♥', metalness: 0.72, envMapIntensity: 0.7, emissiveIntensity: 0.3 }), m = swarm(c.geometry, c.materials, n, place); m.castShadow = m.receiveShadow = true; return m; };
/** confettis : soufflés depuis `at` à l'instant t0 (temps de scène), retombent en voletant */
function confettis(n, at, t0, { v = 6, g = 3.5, T = lin, taille = 0.09, seed = 3 } = {}) {
  const R = rng(seed), P = Array.from({ length: n }, () => { const a = R() * 6.283, e = Math.acos(2 * R() - 1), q = v * (0.3 + R()); return [Math.sin(e) * Math.cos(a) * q, Math.cos(e) * q + v * 0.35, Math.sin(e) * Math.sin(a) * q, R() * 6, R() * 9 + 3]; });
  const m = swarm(new THREE.PlaneGeometry(taille, taille * 0.6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, side: THREE.DoubleSide }), n, (i, t, o) => { const q = T(t) - t0, [x, y, z, f, w] = P[i]; if (q <= 0) { o.scale.setScalar(0); return; } const k = (1 - Math.exp(-1.6 * q)) / 1.6; o.position.set(at[0] + x * k + Math.sin(q * 3 + f) * 0.15, Math.max(0.02, at[1] + y * k - g * q * q * 0.22), at[2] + z * k); if (o.position.y > 0.03) o.rotation.set(q * w, f, q * w * 0.6); else o.rotation.set(-Math.PI / 2, 0, f); });
  const pal = [C.jaune, C.turquoise, C.rose, '#ffffff', C.corail].map((c) => new THREE.Color(c)); for (let i = 0; i < n; i++) m.setColorAt(i, pal[i % 5]); return m;
}
const tickTout = (s, ...l) => s.on((t) => l.forEach((o) => o.userData.tick?.(t)));
const vivant = (h, t, f = 0, y0 = 0, s = 1) => { const b = Math.sin(t * 7 + f); h.scale.set(s * (1 + b * 0.025), s * (1 - b * 0.03), s * (1 + b * 0.025)); h.position.y = y0 + Math.abs(Math.sin(t * 3.5 + f)) * 0.08 * s; const c = (t * 0.45 + f) % 1 < 0.05 ? 0.15 : 1; h.userData.visage?.userData.yeux.forEach((e) => (e.scale.y = c)); };
/** lampions de fête : deux guirlandes au fond */
function guirlandes(z, y, l = 14) { const g = new THREE.Group(), pal = [C.jaune, C.corail, C.turquoise, '#ffffff']; for (let k = 0; k < 2; k++) { const p = (u) => V((u - 0.5) * l, y + k * 1.1 + 3.2 * (u - 0.5) ** 2, z - k); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => p(i / 19))), 60, 0.015, 6), O.laque('#ffffff'), [0, 0, 0], false)); for (let i = 1; i < 18; i++) { const q = p(i / 18); g.add(mesh(new THREE.SphereGeometry(0.13, 20, 14), mat.light(pal[(i + k) % 4], 1.1), [q.x, q.y - 0.16, q.z], false)); } } return g; }
/** chapiteau rayé */
function tente(x, z, r, h, c) { const g = new THREE.Group(), tx = canvasTexture(512, 16, (q) => { for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? '#fff6ea' : c; q.fillRect(i * 32, 0, 32, 16); } }), m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75, side: THREE.DoubleSide });
  g.add(mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), m, [0, h / 2, 0]), mesh(new THREE.LatheGeometry(Array.from({ length: 14 }, (_, i) => { const u = i / 13; return new THREE.Vector2(r * 1.12 * (1 - u) ** 1.35 + 0.01, h + u * h * 0.9); }), 64), m), mesh(new THREE.SphereGeometry(r * 0.07, 20, 14), O.chrome(C.jaune), [0, h * 1.92, 0])); g.position.set(x, 0, z); return g; }
const socle = (c, r = 0.62, h = 0.5) => mesh(new THREE.LatheGeometry([[0, 0], [r * 1.1, 0], [r * 1.1, 0.06], [r * 0.92, 0.12], [r * 0.9, h - 0.14], [r, h - 0.08], [r, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 56), O.laque(c, 0.25));
const ecranMatch = (g, t) => { const l = g.createLinearGradient(0, 0, 0, 1170); l.addColorStop(0, '#ff8a5c'); l.addColorStop(1, '#ff3f78'); g.fillStyle = l; g.fillRect(0, 0, 540, 1170); for (let i = 0; i < 9; i++) { const u = (t * 0.35 + i * 0.137) % 1; g.globalAlpha = 0.5 * (1 - u); O.coeur2d(g, 60 + (i * 211) % 430, 1170 - u * 1100, 26 + (i % 3) * 12, '#fff'); } g.globalAlpha = 1; O.txt(g, "C'est un", 270, 190, 96); O.txt(g, 'match !', 270, 300, 124); };

/** l'éclatement du cœur-ballon, partagé par « coeur » et « signe » */
const CB = [0, 3.9, 0], EB = 3.3;
let choc; const explosion = () => choc ??= (async () => {
  const E = O.eclats(40, 0.012, 64, 31), R = rng(8), N = 230, corps = [];
  for (const e of E) { const [x, y, z] = e.c, p = new Float32Array(e.points.map((v) => v * EB)); corps.push({ points: p, pos: [x * EB + CB[0], y * EB + CB[1], z * EB + CB[2]], vel: [x * 15, y * 12 + 2.5, z * 16 + 2 + R()], spin: [R() * 12 - 6, R() * 12 - 6, R() * 12 - 6], densite: 0.3, rebond: 0.15 }); }
  const oct = new Float32Array(Array.from({ length: 8 }, (_, i) => { const a = i * 0.7854; return [[Math.cos(a) * 0.17, 0.022, Math.sin(a) * 0.17], [Math.cos(a) * 0.17, -0.022, Math.sin(a) * 0.17]]; }).flat(2));
  for (let i = 0; i < N; i++) { const a = R() * 6.283, e = Math.acos(2 * R() - 1), q = 0.25 + R() * 1.0, d = [Math.sin(e) * Math.cos(a), Math.cos(e) * 0.8, Math.sin(e) * Math.sin(a) * 0.5]; corps.push({ points: oct, pos: d.map((v, k) => v * q + CB[k]), vel: [d[0] * (3 + R() * 5), d[1] * 4 + 3 + R() * 3, d[2] * 7 + 1 + R() * 3], spin: [R() * 20 - 10, R() * 20 - 10, R() * 20 - 10], rebond: 0.35, friction: 0.5 }); }
  return { E, N, sim: await simule({ corps, fixes: [{ pos: [0, 0.75, 0], half: [0.95, 0.75, 0.75] }], dur: 4.2 }) };
})();
function debris(s, X, q) { // q(t) : temps depuis l'éclatement
  const ec = X.E.map((e) => { const m = mesh(e.geo, O.matsEclat(C.corail, '#ff9db0')); m.scale.setScalar(EB); s.add(m); return m; }), P = piece(X.N, (i, t, o) => { const k = q(t); if (k < 0) { o.scale.setScalar(0); return; } X.sim(X.E.length + i, k, o); }, 0.19, 0.045);
  s.add(P); s.on((t) => { const k = q(t); P.userData.tick(t); ec.forEach((m, i) => { m.visible = k >= 0; if (k >= 0) X.sim(i, k, m); }); });
}
/** la pompe : socle jaune, compteur lumineux, entonnoir à pièces */
function pompe(msg) {
  const g = new THREE.Group(); g.add(mesh(slab(1.9, 1.5, 1.5, 0.22, 0.08), O.laque(C.jaune, 0.22), [0, 0.75, 0]), mesh(O.cyl(0.3, 0.35, 40, 0.42), O.chrome(), [0, 1.66, 0]), mesh(new THREE.TorusGeometry(0.3, 0.05, 14, 44).rotateX(Math.PI / 2), O.laque(C.turquoise), [0, 1.84, 0]));
  const p = O.plaque(msg, 1.6, 0.86, { fond: '#0e5e74', encre: '#fff3c4', taille: 0.42, color: C.turquoise, lit: 1.0 }); p.position.set(0, 0.84, 0.78); g.add(p);
  const en = mesh(new THREE.LatheGeometry([[0.12, 0], [0.16, 0.1], [0.5, 0.5], [0.54, 0.52], [0.47, 0.52], [0.1, 0.1], [0.09, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 48), O.chrome('#ffffff', 0.2), [-1.5, 1.35, 0.15]); en.material.side = THREE.DoubleSide; g.add(en);
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.5, 1.4, 0.15), V(-1.5, 1.0, 0.15), V(-1.3, 0.75, 0.1), V(-0.85, 0.72, 0)]), 40, 0.12, 16), O.laque(C.turquoise)));
  g.userData.tick = (t) => p.userData.tick(t); return g;
}

export const scenes = {
  // 1. la coque éclate, un robot dessous
  hook: async (at, subs, dur) => {
    const s = await shot(fete('#ffc02e', '#ff6a5e', { b: { samples: 28 }, s: { size: 4 } })), tE = 0.3, T = ralenti([[tE + 0.12, 1], [1.5, 0.22], [2.1, 0.75], [99, 1]]);
    const E = O.eclats(), R = rng(5), Y = 1.62, S = 1.9;
    const sim = await simule({ corps: E.map((e) => { const [x, y, z] = e.c; return { points: new Float32Array(e.points.map((v) => v * S)), pos: [x * S, y * S + Y, z * S], vel: [x * 13 + R() - 0.5, y * 9 + 3 + R(), z * 12 + 1.5], spin: [R() * 14 - 7, R() * 14 - 7, R() * 14 - 7], rebond: 0.3 }; }), fixes: [{ pos: [0, 0.25, 0], half: [0.62, 0.25, 0.62] }], dur: 4 });
    const h = O.coeur(); h.position.set(0, Y, 0); h.scale.setScalar(S); const r = O.robot(); r.position.set(0, Y, 0);
    const ec = E.map((e) => { const m = mesh(e.geo, O.matsEclat()); m.scale.setScalar(S); s.add(m); return m; });
    const p = phone({ color: '#ffffff', screen: ecranMatch }); p.scale.setScalar(27); p.position.set(0.1, 2.15, -1.9); p.rotation.y = -0.12;
    const fond = [[-2.5, -3.2, C.rose], [2.6, -3.4, C.violet], [-3.7, -5.4, C.jaune], [3.9, -5.6, C.turquoise], [-1.6, -6.2, C.corail], [1.9, -6.4, C.rose]].map(([x, z, c], i) => { const g = new THREE.Group(), a = O.coeur({ c, res: 44 }), b = O.robot({ res: 40 }); a.scale.setScalar(1.35); b.scale.setScalar(1.35); b.visible = false; g.add(a, b); g.position.set(x, 1.25, z); const so = socle(i % 2 ? C.blanc : C.turquoise, 0.5, 0.45); so.position.set(x, 0, z); s.add(g, so); return { g, a, b, t0: at[1] + 0.15 + i * 0.13 }; });
    const eti = sparks(160, (i, t) => { const H = hz(i), q = T(t) - T(tE), a = H() * 6.283, e = Math.acos(2 * H() - 1), v = 2 + H() * 5, l = 0.5 + H() * 0.4; if (q < 0 || q > l) return [0, -9, 0, 0]; return [Math.sin(e) * Math.cos(a) * v * q, Y + Math.cos(e) * v * q - 3 * q * q, Math.sin(e) * Math.sin(a) * v * q, 0.07 * (1 - q / l)]; }, { color: '#fff0a0', power: 3 });
    const cf = confettis(150, [0, Y, 0.3], tE, { T, v: 4 }); s.add(sol('#0fb3b0'), socle(C.blanc), h, r, p, eti, cf, guirlandes(-7.5, 4.6, 15)); tickTout(s, p, r, eti, cf); secousse(s, [[tE, 0.08]]);
    s.on((t) => {
      const q = T(t) - tE; h.visible = q < 0; h.rotation.z = q < 0 ? Math.sin(t * 60) * 0.05 : 0; h.scale.setScalar(S * (1 + 0.1 * clamp(t / tE))); ec.forEach((m, i) => { m.visible = q >= 0; if (q >= 0) sim(i, q, m); });
      const k = ramp(t, tE, 0.5, back); r.visible = q >= -0.05; r.scale.setScalar(S * (0.86 + 0.14 * k)); r.position.y = Y + 0.05 * Math.sin(t * 4); r.rotation.set(0.04 * Math.sin(t * 3), 0.3 * Math.sin((t - 1) * 1.5), 0.16 * ramp(t, at[1], 0.3, back)); r.userData.feu(t < tE + 0.35 ? 0 : t < tE + 0.75 ? (Math.sin(t * 70) > 0 ? 1 : 0.1) : 1);
      fond.forEach(({ g, a, b, t0 }, i) => { vivant(a, t, i, 0, 1.35); const u = clamp((t - t0) / 0.35); g.rotation.y = u * Math.PI * 2; a.visible = u < 0.5; b.visible = !a.visible; b.userData.tick(t + i); b.userData.feu(1); });
    });
    return s.cam([{ k: 0, pos: [0.5, 1.9, 7.2], look: [0, 1.95, 0] }, { k: 0.1, pos: [0.3, 1.85, 6.7], look: [0, 1.95, 0] }, { k: 0.42, pos: [-0.5, 1.7, 7.6], look: [0, 2.0, 0] }, { k: 0.56, pos: [-0.2, 1.9, 8.3], look: [0, 2.0, 0] }, { k: 1, pos: [0.45, 2.0, 7.5], look: [0, 2.02, -0.2] }]);
  },

  // 2. cinquante cartes, une minute
  minute: async (at, subs, dur) => {
    const s = await shot(fete('#1fb9ea', '#8be9dd', { s: { size: 6, transition: 'whip', fog: ['#5fd6e2', 18, 60] }, b: { samples: 30, apertureRel: 0.003 } })), N = 50, RA = [2.4, 1.78], t0 = 0.35, t1 = at[2] + 0.35, t2 = at[3] - 0.15, t3 = dur + 0.1;
    const geo = slab(0.42, 0.6, 0.045, 0.05), tx = [[C.jaune, C.orange, '#8a3b12'], [C.rose, C.corail, '#7a1740'], ['#8fe8df', C.turquoise, '#0b5560'], ['#c9b2ff', C.violet, '#35157a'], ['#ffe9a8', '#ffb59a', '#8f3a3a']].map((a) => O.carteTex(...a));
    const cartes = Array.from({ length: N }, (_, i) => { const g = new THREE.Group(); g.add(mesh(geo, O.laque('#ffffff', 0.3)), mesh(new THREE.PlaneGeometry(0.385, 0.55), new THREE.MeshStandardMaterial({ map: tx[i % 5], roughness: 0.4 }), [0, 0, 0.026], false), mesh(new THREE.PlaneGeometry(0.385, 0.55).rotateY(Math.PI), O.laque(C.corail, 0.35), [0, 0, -0.026], false)); s.add(g); return g; });
    const disque = new THREE.Group(); disque.add(mesh(O.cyl(2.75, 0.3, 120, 2.85), O.laque(C.corail, 0.28), [0, 0.15, 0]), mesh(O.cyl(1.5, 0.05, 120), O.laque(C.blanc, 0.4), [0, 0.32, 0])); for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, b = mesh(slab(i % 5 ? 0.035 : 0.08, i % 5 ? 0.16 : 0.34, 0.03, 0.01).rotateX(-Math.PI / 2), O.laque(i % 5 ? C.turquoise : C.corail), [Math.sin(a) * 1.3, 0.355, -Math.cos(a) * 1.3]); b.rotation.y = -a; disque.add(b); }
    const aig = new THREE.Group(); aig.add(mesh(slab(0.22, 2.9, 0.2, 0.1).rotateX(-Math.PI / 2).translate(0, 0, -1.25), O.laque(C.jaune, 0.2)), mesh(O.cyl(0.26, 0.42, 36), O.laque(C.jaune, 0.2), [0, 0, -2.6])); aig.position.y = 0.66;
    const bloc = new THREE.Group(); bloc.add(mesh(O.cyl(0.42, 0.9, 60, 0.55), O.laque(C.turquoise, 0.22), [0, 0.75, 0])); const pl = O.plaque('1 MINUTE', 1.9, 0.6, { taille: 0.64 }); pl.position.set(0, 1.5, 0); bloc.add(pl);
    const ang = (t) => t < t2 ? 6.2832 * clamp((t - t0) / (t1 - t0)) : 6.2832 * clamp((t - t2 - 0.55) / (t3 - t2 - 0.55)) ** 1.0;
    const tri = cartes.map((_, i) => { const a = (i + 0.7) / N, H = hz(i); return { a: a * 6.2832, h1: t0 + a * (t1 - t0), h2: t2 + 0.55 + a * (t3 - t2 - 0.55), v: 0.5 + H() * 1.3, u: 5.2 + H() * 2.6, w: H() * 10 + 5, f: H() * 6, e: H() }; });
    s.add(sol('#0a93b8'), disque, aig, bloc, tente(-7, -11, 2.6, 2.6, C.corail), tente(7.5, -13, 3, 3, C.jaune), guirlandes(-8, 6.2, 17)); secousse(s, [[t0 + 0.1, 0.04]]);
    s.on((t) => { aig.rotation.y = -ang(t); bloc.rotation.y = 0.12 * Math.sin(t * 1.2); tri.forEach((c, i) => {
      const g = cartes[i], RR = RA[i % 2], X = Math.sin(c.a), Z = -Math.cos(c.a), b = t >= t2, h = b ? c.h2 : c.h1, q = t - h; g.visible = true;
      if (q < 0) { const p = b ? ramp(t, t2 + 0.1 + c.e * 0.2, 0.3, back) : 1; g.position.set(X * RR, 0.3 + 0.28 * p + (b ? 0.4 * (1 - p) * -1 : 0), Z * RR); g.rotation.set(0, 0.35 * Math.sin(c.a), 0); g.scale.setScalar(Math.max(0.01, p)); return; }
      g.scale.setScalar(1); const tx_ = Math.cos(c.a), tz = Math.sin(c.a), vol = (c.u + Math.sqrt(c.u * c.u + 4 * 4.2 * 0.5)) / (2 * 4.2), k = Math.min(q, vol), y = 0.58 + c.u * k - 4.2 * k * k;
      g.position.set(X * RR + (tx_ * c.v + X * 0.9) * k, Math.max(0.05 + i * 0.001, y), Z * RR + (tz * c.v + Z * 0.9 + 0.5) * k); if (q < vol) g.rotation.set(q * c.w, c.f * 0.2, q * c.w * 0.6); else g.rotation.set(-Math.PI / 2 + (c.e > 0.5 ? Math.PI : 0), 0, c.f); }); });
    const k = at[3] / dur; return s.cam([{ k: 0, pos: [0.9, 2.4, 7.6], look: [0, 0.6, 0.6] }, { k: 0.3, pos: [-1.8, 5.4, 10.6], look: [0, 0.7, 0] }, { k, pos: [0.6, 6.0, 11.4], look: [0, 0.7, 0] }, { k: 1, pos: [1.2, 3.6, 9.4], look: [0, 0.9, 0.2] }]);
  },

  // 3. le marionnettiste est l'appli
  marionnettes: async (at, subs, dur) => {
    const s = await shot(fete('#ff8fbd', '#ffd16a', { p: 'bonbon', s: { size: 7, transition: 'zoom', fog: ['#ffb495', 22, 70] }, b: { apertureRel: 0.003 } })), N = 24, pal = [C.corail, C.turquoise, C.violet, C.jaune];
    const P = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / 6), c = i % 6, h = O.coeur({ c: pal[(i * 3 + r) % 4], res: r ? 40 : 64 }), g = new THREE.Group(); h.scale.setScalar(0.92); g.add(h); for (const q of [-1, 1]) { const l = mesh(new THREE.CapsuleGeometry(0.05, 0.24, 6, 14), O.laque('#ffffff')); l.position.set(q * 0.16, -0.55, 0); g.add(l); (g.userData.j ??= []).push(l); } g.position.set((c - 2.5) * 1.22 + (r % 2 ? 0.3 : -0.1), 0, 1.6 - r * 1.25); s.add(g); return { g, h, f: i * 1.7, x: g.position.x, z: g.position.z }; });
    const tO = at[2] - 0.1, hp = [0, 8.2, -1.6];
    const p = phone({ color: '#ffd84a', screen: (g, t) => { const l = g.createLinearGradient(0, 0, 0, 1170); l.addColorStop(0, '#ff5f8c'); l.addColorStop(1, '#ff8a4a'); g.fillStyle = l; g.fillRect(0, 0, 540, 1170); const k = ramp(t, tO, 0.22, back), cl = (t - tO) % 1.3 > 1.15 ? 0.1 : 1; for (const q of [-1, 1]) { g.save(); g.translate(270 + q * 118, 470); g.scale(1, Math.max(0.05, k * cl)); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 92, 118, 0, 0, 7); g.fill(); g.fillStyle = '#0b6f86'; g.beginPath(); g.arc(Math.sin(t * 2.4) * 22, 34, 54, 0, 7); g.fill(); g.fillStyle = '#05262f'; g.beginPath(); g.arc(Math.sin(t * 2.4) * 22, 38, 28, 0, 7); g.fill(); g.restore(); if (k > 0.3) { g.strokeStyle = '#7a0f35'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(270 + q * 210, 300); g.lineTo(270 + q * 70, 350); g.stroke(); } } g.strokeStyle = '#7a0f35'; g.lineWidth = 26; g.beginPath(); g.arc(270, 640, 130, 0.35, 0.35 + (Math.PI - 0.7) * clamp(k)); g.stroke(); } });
    p.scale.setScalar(36); p.position.set(...hp); p.rotation.x = 0.18;
    // deux gants qui tiennent les croix
    const gants = [-1, 1].map((q) => { const g = new THREE.Group(), m = O.laque('#ffffff', 0.4), b = mesh(new THREE.SphereGeometry(0.62, 40, 28), m); b.scale.set(1, 0.8, 0.75); g.add(b); for (let i = 0; i < 4; i++) { const d = mesh(new THREE.CapsuleGeometry(0.17, 0.42, 8, 18), m, [(i - 1.5) * 0.31, -0.5, 0.1]); d.rotation.z = (i - 1.5) * 0.1; g.add(d); } const po = mesh(new THREE.CapsuleGeometry(0.17, 0.34, 8, 18), m, [-q * 0.66, -0.2, 0.2]); po.rotation.z = -q * 0.9; g.add(po, mesh(new THREE.TorusGeometry(0.46, 0.13, 16, 40).rotateX(Math.PI / 2), O.laque(C.turquoise), [0, 0.5, 0])); const bois = O.laque('#ffb300', 0.35); g.add(mesh(slab(2.9, 0.2, 0.2, 0.08), bois, [0, -0.86, 0.1]), mesh(slab(0.2, 0.2, 3.4, 0.05, 0.04), bois, [0, -0.86, 0.1])); s.add(g); return { g, q }; });
    const fil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), O.laque('#ffffff'), N * 2), o = new THREE.Object3D(), Yb = V(0, 1, 0); fil.frustumCulled = false; s.add(fil);
    s.add(sol('#1aa9c9'), p, mesh(slab(8.6, 6.4, 0.4, 0.4).rotateX(-Math.PI / 2), O.laque(C.violet, 0.3), [0, 0.02, -0.2]), guirlandes(-9, 5, 20)); tickTout(s, p);
    s.on((t) => { gants.forEach(({ g, q }) => { g.position.set(q * 2.15, 6.2 + 0.28 * Math.sin(t * 5 + q), 0.4); g.rotation.z = 0.16 * Math.sin(t * 5 + q * 1.3); g.updateMatrixWorld(true); });
      P.forEach(({ g, h, f, x, z }, i) => { const b = Math.abs(Math.sin(t * 5 + f)); g.position.y = 1.15 + b * 0.32; g.rotation.set(0, 0.35 * Math.sin(t * 2.5 + f), 0.2 * Math.sin(t * 5 + f)); g.userData.j.forEach((l, k) => (l.rotation.x = Math.sin(t * 10 + f + k * 3) * 0.7)); h.scale.setScalar(0.92); const G = gants[x < 0 ? 0 : 1];
        for (const k of [0, 1]) { const a = V(x + (k ? 0.2 : -0.2), g.position.y + 0.4, z), e = G.g.localToWorld(V((x - G.g.position.x) * 0.55, -0.86, clamp((z - 0.4) * 0.6, -1.5, 1.5) + 0.1)), d = e.clone().sub(a); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(Yb, d.clone().normalize()); o.scale.set(1, d.length(), 1); o.updateMatrix(); fil.setMatrixAt(i * 2 + k, o.matrix); } }); fil.instanceMatrix.needsUpdate = true; });
    const a = P[2]; return s.cam([{ k: 0, pos: [a.x + 0.5, 1.5, 5.4], look: [a.x, 1.35, 1.6] }, { k: at[1] / dur, pos: [a.x - 0.2, 1.7, 7.2], look: [a.x, 1.05, 1.4], ease: lin }, { k: (at[2] + 0.15) / dur, pos: [0.4, 4.6, 19.5], look: [0, 5.2, 0] }, { k: 1, pos: [-0.8, 3.4, 17.4], look: [0, 5.9, 0] }]);
  },

  // 4. trois robots et une façade
  quatre: async (at, subs, dur) => {
    const s = await shot(fete('#ffb81f', '#ff8d6b', { s: { size: 5, transition: 'fondu', fog: ['#ffa548', 18, 60], rim: { pos: [0.1, 1, -0.4], color: '#ffd0a0', intensity: 0.5 } }, b: { apertureRel: 0.0035 } })), L = [[-1.5, C.corail], [-0.45, C.turquoise], [0.6, C.violet]];
    const G = L.map(([x, c], i) => { const g = new THREE.Group(), h = O.coeur({ c, res: 72 }); h.scale.setScalar(1.06); g.add(h);
      const z = -0.3, tr = mesh(O.cyl(0.27, 0.06, 48).rotateX(Math.PI / 2), O.laque('#163d57', 0.4), [0, 0.1, z]), an = mesh(new THREE.TorusGeometry(0.275, 0.03, 14, 56), O.chrome(C.jaune), [0, 0.1, z - 0.02]); g.add(tr, an);
      const e1 = O.engrenage(0.14, 12, 0.05, C.jaune), e2 = O.engrenage(0.1, 9, 0.05, '#ffffff'); e1.position.set(-0.08, 0.15, z - 0.06); e2.position.set(0.13, 0.03, z - 0.06); g.add(e1, e2); const cl = O.cle('#ffffff'); cl.position.set(-0.08, 0.15, z - 0.08); cl.rotation.y = Math.PI; const cg = new THREE.Group(); cg.add(cl); g.add(cg); cl.position.set(0, 0, 0); cg.position.set(-0.08, 0.15, z - 0.08);
      const pl = O.plaque('IA', 0.44, 0.27, { taille: 0.84 }); pl.position.set(0, -0.26, -0.37); pl.rotation.set(0, Math.PI, 0); g.add(pl); g.position.set(x, 1.25, 0); const so = socle(C.blanc, 0.5, 0.62); so.position.set(x, 0, 0); s.add(g, so); return { g, e1, e2, cg, t0: at[1] + 0.05 + i * 0.28, i }; });
    // quatrième : façade de bois peint, main humaine derrière
    const X4 = 1.65, f = new THREE.Group(), h4 = O.coeur({ c: C.rose, res: 72 }); h4.scale.set(1.06, 1.06, 0.45); f.add(h4); const pin = new THREE.MeshStandardMaterial({ color: '#e8b36a', roughness: 0.8 }); const ba = mesh(O.geoCoeur(50), pin, [0, 0, -0.02]); ba.scale.set(1.0, 1.0, 0.43); f.add(ba, mesh(slab(0.12, 1.5, 0.1, 0.02), pin, [0, -0.5, -0.2])); const et = mesh(slab(0.1, 1.3, 0.1, 0.02), pin, [0, -0.6, -0.5]); et.rotation.x = 0.5; f.add(et); f.position.set(X4, 1.25, 0.3);
    const ta = new THREE.Group(), tz = -1.2; ta.add(mesh(slab(1.5, 1.0, 0.1, 0.12).rotateX(-Math.PI / 2), O.laque(C.turquoise, 0.3), [0, 0.8, 0])); for (const x of [-0.6, 0.6]) for (const z of [-0.4, 0.4]) ta.add(mesh(O.cyl(0.04, 0.8, 16), O.chrome(), [x, 0.4, z])); ta.add(mesh(slab(0.95, 0.5, 0.07, 0.05).rotateX(-Math.PI / 2), O.laque('#ffffff', 0.35), [-0.12, 0.89, 0])); const touches = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const k = mesh(slab(0.092, 0.092, 0.05, 0.02).rotateX(-Math.PI / 2), O.laque([C.corail, C.jaune, C.blanc, C.rose][(r * 3 + c) % 4], 0.4), [-0.12 + (c - 3.5) * 0.112, 0.935, (r - 1.5) * 0.112]); ta.add(k); touches.push(k); } ta.position.set(X4, 0, tz);
    const M = main({ sleeve: '#ffc61a' }); M.scale.setScalar(5.4); M.rotation.set(-1.2, 0, -0.3); const t4 = at[2];
    const P = piece(60, (i, t, o) => { const H = hz(i), q = t - (t4 + 0.7 + i * 0.045), a = H() * 6.283, r = Math.sqrt(H()) * 0.17, yf = 0.88 + Math.floor(i / 5) * 0.02; if (q < 0) { o.scale.setScalar(0); return; } o.position.set(X4 + 0.56 + Math.cos(a) * r, Math.max(yf, 2.6 - 4.9 * q * q), tz + Math.sin(a) * r + 0.1); o.rotation.set(o.position.y > yf ? q * 9 : H() * 0.2, a, 0); }, 0.085, 0.02);
    const so = socle(C.jaune, 0.5, 0.2); so.position.set(X4, 0, 0.1); s.add(sol('#e8447a'), f, ta, M, P, so, guirlandes(-7, 4, 15), tente(-6, -10, 2.6, 2.6, C.turquoise), tente(3.4, -8.5, 2.1, 2.6, C.turquoise), tente(9.2, -8.5, 2.3, 2.8, C.corail)); tickTout(s, P); secousse(s, G.map((g) => [g.t0 + 0.3, 0.02]));
    s.on((t) => { G.forEach(({ g, e1, e2, cg, t0, i }) => { g.rotation.y = Math.PI * ramp(t, t0, 0.4, back); g.position.y = 1.18 + Math.abs(Math.sin(t * 4 + i)) * 0.05; e1.rotation.z = t * 3; e2.rotation.z = -t * 4.2; cg.rotation.z = t * 3; }); f.rotation.z = 0.04 * Math.sin(t * 5); M.visible = t > t4 + 0.75;
      const n = Math.floor(t * 6), k = (t * 6) % 1, H = hz(n), c = Math.floor(H() * 5) + 1, r = Math.floor(H() * 3), H2 = hz(n + 1), c2 = Math.floor(H2() * 5) + 1, r2 = Math.floor(H2() * 3), u = inOut(clamp((k - 0.35) / 0.65)), b = Math.abs(Math.cos(k * Math.PI)); touches.forEach((q, j) => (q.position.y = 0.935 - (j === r * 8 + c && k < 0.25 ? 0.025 : 0))); M.position.set(X4 - 0.12 + (lerp(c, c2, u) - 3.5) * 0.112, 0.97 + (1 - b) * 0.12, tz + (lerp(r, r2, u) - 1.5) * 0.112); });
    const a = t4 / dur; return s.cam([{ k: 0, pos: [-7.4, 2.6, 10.6], look: [0.12, 1.2, 0] }, { k: (at[1] + 0.2) / dur, pos: [-6.2, 2.3, 9.8], look: [0.08, 1.2, 0], ease: lin }, { k: a - 0.02, pos: [-5.7, 2.1, 9.5], look: [0.08, 1.2, 0], ease: lin }, { k: a + 0.13, pos: [1.7, 1.6, 5.2], look: [1.65, 1.25, 0.2] }, { k: a + 0.29, pos: [6.4, 2.6, -3.2], look: [1.45, 1.2, -0.8] }, { k: 1, pos: [4.7, 2.8, -5.6], look: [1.42, 1.1, -1.0] }]);
  },

  // 5. vingt-cinq mille pions en forme de cœur
  deluge: async (at, subs, dur) => {
    const s = await shot(fete('#22aef0', '#a6ecff', { s: { size: 9, transition: 'flash', exposure: 0.95, fog: ['#7fd6f6', 220, 700] }, b: { samples: 24, apertureRel: 0.002 } })), N = 25000;
    const g = new THREE.LatheGeometry([[0, 0], [0.18, 0], [0.18, 0.05], [0.09, 0.15], [0.07, 0.27], [0.13, 0.31], [0.14, 0.38], [0.09, 0.46], [0, 0.47]].map(([x, y]) => new THREE.Vector2(x, y)), 7), m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), u = { value: 0 };
    m.onBeforeCompile = (q) => { q.uniforms.tt = u; q.vertexShader = 'uniform float tt;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float dd = length(instanceMatrix[3].xz - vec2(0., 33.)), w = tt * 34. - dd; float sa = w > 0. && w < 9. ? sin(w / 9. * 3.1416) : 0.; transformed.y *= 1. + sa * .35; transformed.y += sa * 1.1;'); };
    const im = new THREE.InstancedMesh(g, m, N), o = new THREE.Object3D(), pal = ['#ff3f63', '#ff8fbd', '#12bfc4'].map((c) => new THREE.Color(c)), R = rng(12); im.frustumCulled = false; im.receiveShadow = true;
    const ins = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y < 0; }; let n = 0; const reseau = (pas) => { const l = []; for (let j = 0, y = 1.3; y > -1.1; y -= pas * 0.866, j++) for (let x = -1.25 + (j % 2) * pas / 2; x < 1.25; x += pas) if (ins(x, y)) l.push([x, y]); return l; };
    let pa = 0.0105, pb = 0.0135; for (let i = 0; i < 16; i++) { const m = (pa + pb) / 2; reseau(m).length >= N ? pa = m : pb = m; } // le pas qui donne tout juste 25 000 places
    const garde = reseau(pa).slice(0, N); if (garde.length !== N) throw new Error('pions manquants : ' + garde.length);
    for (const [x, y] of garde) { o.position.set(x * 33 + (R() - 0.5) * 0.06, 0, -y * 33); o.updateMatrix(); im.setMatrixAt(n, o.matrix); const bord = !ins(x * 1.09, y * 1.09), mi = ins(x * 1.9, y * 1.9 - 0.05); im.setColorAt(n, pal[bord ? 2 : mi ? 1 : 0]); n++; }
    // les robots passent au-dessus en lâchant des bulles
    const RB = [0, 1, 2, 3, 4].map((i) => { const r = O.robot({ res: 44 }); r.scale.setScalar(i ? 5 : 1.4); s.add(r); return r; });
    const bg_ = O.bulleGeo();
    const B = swarm(bg_, new THREE.MeshPhysicalMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.08, roughness: 0.3 }), 32, (i, t, o) => { const H = hz(i), q = (t * 0.8 + H()) % 1, r = RB[1 + i % 4].position, a = H() * 6.283, v = 3 + H() * 9; o.position.set(r.x + Math.cos(a) * v * q, r.y - 1 - 14 * q * q, r.z + Math.sin(a) * v * q); o.rotation.set(-1.15 * ramp(t, 0.9, 0.9, inOut), H() * 0.6 - 0.3, H() * 0.6 - 0.3); if (r.z > 22 || t < 0.9) return o.scale.setScalar(0); o.scale.setScalar(4.6 * Math.min(1, q * 5) * (1 - clamp((q - 0.85) / 0.15))); });
    s.add(sol('#f59a00'), im, B); const t5 = at[1];
    s.on((t) => { u.value = t - 0.1; RB.forEach((r, i) => { r.userData.tick(t); r.userData.feu(1); if (!i) { r.position.set(0.15, 1.75 + 0.1 * Math.sin(t * 5), 30.2); r.rotation.y = 0.1; } else { r.position.set([-16, 15, -8, 12][i - 1] + Math.sin(t * 1.2 + i) * 2, 13 + (i % 2) * 2, [-14, -8, 10, 18][i - 1]); r.rotation.set(0.35 - 1.4 * ramp(t, 0.9, 0.9, inOut), 0.3 * Math.sin(t + i), 0.12 * Math.sin(t * 2 + i)); } }); B.userData.tick(t); });
    return s.cam([{ k: 0, pos: [0.5, 0.9, 36.2], look: [0, 1.15, 31] }, { k: 0.24, pos: [0.1, 1.3, 37.4], look: [0, 1.4, 31] }, { k: 0.75, pos: [0, 148, 88], look: [0, 0, -2] }, { k: 1, pos: [0, 170, 78], look: [0, 0, -2], ease: lin }]);
  },

  // 6. PLAN-CHOC : le cœur-ballon
  coeur: async (at, subs, dur) => {
    const X = await explosion(), s = await shot(fete('#19b8cf', '#9beed6', { s: { size: 6, transition: 'cut', fog: ['#57d2d3', 20, 70] }, b: { samples: 32, apertureRel: 0.003 } })), tB = at[4] + TB, T = ralenti([[tB + 0.05, 1], [99, 0.34]]), q = (t) => T(t) - tB;
    const dep = [0, 0.42, 0.84, 1.26].map((d) => at[2] + 0.1 + d).concat(Array.from({ length: 11 }, (_, i) => at[3] + 0.05 + i * (tB - at[3] - 0.3) / 11)), vol = 0.42;
    const tM = at[1] + 0.35, msg = (t) => t < tM ? '3 MESSAGES' : t < tM + 0.3 ? '2 MESSAGES' : t < tM + 0.6 ? '1 MESSAGE' : t < at[2] ? '0 MESSAGE' : 'PAYE !';
    const p = pompe(msg), h = O.coeur({ c: C.corail, r: 0.14 }), hi = O.coeur({ c: C.corail, r: 0.14, bouche: 'triste' }); s.add(h, hi);
    const pc = piece(dep.length, (i, t, o) => { const k = (t - dep[i]) / vol; if (k < 0 || k > 1) { o.scale.setScalar(0); return; } o.position.set(lerp(-4.6, -1.5, k), lerp(2.6, 1.75, k) + Math.sin(k * Math.PI) * 1.9, lerp(2.2, 0.15, k)); o.rotation.set(k * 11, 0.6, k * 5); }, 0.3, 0.07);
    const cf = confettis(260, CB, 0, { T: q, v: 9, taille: 0.16, seed: 9 }), jet = sparks(220, (i, t) => { const H = hz(i), k = q(t), a = H() * 6.283, e = Math.acos(2 * H() - 1), v = 5 + H() * 12, l = 0.35 + H() * 0.4; if (k < 0 || k > l) return [0, -9, 0, 0]; return [Math.sin(e) * Math.cos(a) * v * k, CB[1] + Math.cos(e) * v * k, Math.sin(e) * Math.sin(a) * v * k, 0.14 * (1 - k / l)]; }, { color: '#fff3b0', power: 3 });
    const onde = mesh(new THREE.TorusGeometry(1, 0.05, 12, 90), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }), CB, false);
    s.add(sol('#ff6f91'), p, pc, cf, jet, onde, tente(-9, -13, 3, 3, C.jaune), tente(9, -15, 3.4, 3.4, C.corail), guirlandes(-9, 7.5, 20)); debris(s, X, q); tickTout(s, p, pc, cf, jet); secousse(s, [[tB, 0.22], [tM + 0.6, 0.05]]);
    const taille = (t) => { let k = 1.25 + 0.12 * ramp(t, 0, 0.8, back) - 0.2 * ramp(t, tM + 0.6, 0.4); dep.forEach((d, i) => (k += (i < 4 ? 0.2 : 0.115) * ramp(t, d + vol, 0.28, back))); return k; };
    s.on((t) => { const k = Math.min(taille(t), EB), n = t > at[3], z = clamp((t - at[4]) / (tB - at[4])), v = z > 0 ? z * 0.05 : 0; for (const o of [h, hi]) { o.scale.set(k * (1 + 0.03 * Math.sin(t * 9)), k * (1 - 0.03 * Math.sin(t * 9)), k * (1 + z * 0.08)); o.position.set(Math.sin(t * 83) * v, 1.78 + k * 0.425 + (CB[1] - 1.78 - EB * 0.425) * clamp((k - 1.2) / 2.1), 0); o.rotation.z = 0.05 * Math.sin(t * 4) + Math.sin(t * 97) * v * 0.6; o.userData.m.color.set(C.corail).lerp(new THREE.Color('#ff9a9a'), z * 0.7); } h.visible = t < tB && t < tM + 0.6; hi.visible = t < tB && !h.visible; hi.userData.visage.userData.yeux.forEach((e) => e.scale.set(1 + 0.35 * (n ? 1 : 0), 1 + 0.25 * (n ? 1 : 0), 1));
      const w = q(t); onde.visible = w > 0 && w < 0.4; onde.scale.setScalar(1 + w * 16); onde.material.opacity = 0.7 * (1 - w / 0.4); });
    return s.cam([{ k: 0, pos: [0.9, 2.1, 6.6], look: [0, 1.85, 0] }, { k: (at[1] + 0.3) / dur, pos: [0.4, 1.9, 9.3], look: [0, 1.32, 0] }, { k: at[2] / dur, pos: [-0.3, 1.9, 9.8], look: [-0.25, 1.2, 0] }, { k: (at[3] - 0.15) / dur, pos: [-1.0, 1.8, 11], look: [-0.25, 1.5, 0], ease: lin }, { k: (at[3] + 0.7) / dur, pos: [-0.8, 1.7, 11.4], look: [-0.2, 2.5, 0] }, { k: tB / dur, pos: [0.2, 1.5, 12.2], look: [0, 3.2, 0], ease: lin }, { k: 1, pos: [0.4, 1.6, 12.8], look: [0, 3.3, 0], ease: lin }]);
  },

  // 7. le signe, sous la pluie de pièces
  signe: async (at, subs, dur) => {
    const X = await explosion(), s = await shot(fete('#19b8cf', '#9beed6', { s: { size: 6, transition: 'cut', fog: ['#57d2d3', 20, 70] }, b: { samples: 30, apertureRel: 0.003 } })), T = ralenti([[1.5, 0.4], [99, 1]]), q = (t) => 0.3 + T(t), tP = at[3] + 0.05;
    const bt = (t) => 0.5 + 0.5 * Math.sin(t * 9), p = phone({ color: '#ffffff', screen: (g, t) => { g.fillStyle = '#ffeef2'; g.fillRect(0, 0, 540, 1170); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(36, 92, 340, 120, 50); g.fill(); O.txt(g, 'Coucou toi', 206, 155, 58, '#b0305a', 300, 800); O.txt(g, 'ENVOYER :', 270, 305, 80, '#b0305a'); g.fillStyle = mix('#ff8a00', '#f2400f', bt(t)); g.beginPath(); g.roundRect(26, 375, 488, 200, 70); g.fill(); O.txt(g, '10 PIÈCES', 270, 480, 100, '#ffffff', 440);
      for (let i = 0; i < 12; i++) { const y = 1080 - Math.floor(i / 4) * 130, k = ramp(t, 0.3 + i * 0.16, 0.2, back); if (k <= 0) continue; g.fillStyle = '#e08a00'; g.beginPath(); g.arc(90 + (i % 4) * 120, y, 54 * k, 0, 7); g.fill(); g.fillStyle = '#ffc61a'; g.beginPath(); g.arc(90 + (i % 4) * 120, y, 42 * k, 0, 7); g.fill(); O.coeur2d(g, 90 + (i % 4) * 120, y, 20 * k, '#e08a00'); } } });
    p.scale.setScalar(23); p.position.set(0.5, 1.95, 3.2); p.rotation.y = -0.1;
    const pan = new THREE.Group(), tri = new THREE.Shape(); { const r = 0.95, c = 0.16, P = [0, 1, 2].map((i) => [Math.sin(i * 2.0944) * r, Math.cos(i * 2.0944) * r]); P.forEach((a, i) => { const b = P[(i + 1) % 3], z = P[(i + 2) % 3], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l * c, (b[1] - a[1]) / l * c], v = [(a[0] - z[0]) / l * c, (a[1] - z[1]) / l * c]; i ? tri.lineTo(a[0] - v[0], a[1] - v[1]) : tri.moveTo(a[0] - v[0], a[1] - v[1]); tri.quadraticCurveTo(a[0], a[1], a[0] + u[0], a[1] + u[1]); }); }
    const tg = (k, e) => { const g = new THREE.ExtrudeGeometry(tri, { depth: e, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 10 }); g.scale(k, k, 1); return g; };
    pan.add(mesh(O.cyl(0.07, 3.0, 24), O.chrome(), [0, 0.8, -0.06]), mesh(tg(1, 0.06), O.laque('#f0233f', 0.25), [0, 2.45, 0]), mesh(tg(0.76, 0.03), O.laque('#ffd21f', 0.3), [0, 2.45, 0.08]), mesh(slab(0.15, 0.52, 0.06, 0.07), O.laque('#3a1230', 0.3), [0, 2.55, 0.16]), mesh(new THREE.SphereGeometry(0.09, 24, 16), O.laque('#3a1230', 0.3), [0, 2.16, 0.14])); pan.scale.setScalar(0.92); pan.position.set(-1.2, 0, 4.0); pan.rotation.y = 0.12;
    const cf = confettis(260, CB, 0, { T: q, v: 9, taille: 0.16, seed: 9 }), pous = confettis(60, [-1.2, 0.1, 4.1], tP, { v: 3, taille: 0.1, seed: 4 });
    // pluie de pièces qui continue : une par message
    const pl = piece(70, (i, t, o) => { const H = hz(i + 70), z = 1.6 + H() * 3.4, x = (H() - 0.5) * 5.2, t0 = -0.6 + i * 0.07, k = T(t) * 1.15 - t0 * 0.55, y = 7.5 - 4.9 * Math.max(0, k) ** 2, dev = Math.abs(x - 0.1) < 1.35 && z > 2.6; o.position.set(dev ? x + Math.sign(x || 1) * 1.6 : x, Math.max(0.05 + (i % 3) * 0.04, y), z); o.rotation.set(y > 0.1 ? k * 9 + i : 0.1, i, y > 0.1 ? k * 4 : 0.05); if (k < 0) o.scale.setScalar(0); }, 0.2, 0.05);
    s.add(sol('#ff6f91'), p, pan, cf, pous, pl, pompe('PAYE !'), tente(-9, -13, 3, 3, C.jaune), tente(9, -15, 3.4, 3.4, C.corail), guirlandes(-9, 7.5, 20)); debris(s, X, q); tickTout(s, p, cf, pous, pl); secousse(s, [[tP, 0.12]]);
    s.on((t) => { const k = clamp((t - tP + 0.22) / 0.22); pan.position.y = t < tP ? 7 * (1 - k * k) : -0.06 * Math.abs(Math.sin((t - tP) * 20)) * Math.exp(-(t - tP) * 7); pan.rotation.z = t > tP ? 0.1 * Math.sin((t - tP) * 22) * Math.exp(-(t - tP) * 5) : 0; p.position.y = 1.95 + (t > tP ? 0.18 * Math.abs(Math.sin((t - tP) * 14)) * Math.exp(-(t - tP) * 6) : 0); });
    return s.cam([{ k: 0, pos: [1.6, 0.9, 12.2], look: [0.3, 2.6, 2.5] }, { k: at[1] / dur, pos: [0.9, 1.8, 10.6], look: [0.45, 2.35, 3] }, { k: at[2] / dur + 0.04, pos: [0.6, 2.1, 9.6], look: [0.48, 2.3, 3.2] }, { k: 1, pos: [-0.55, 1.9, 14.4], look: [-0.36, 2.1, 3.4] }]);
  },

  // 8. un vrai cœur sur un vrai doigt
  cta: async (at, subs, dur) => {
    const s = await shot(fete('#ffce3a', '#ff86a4', { s: { size: 4, transition: 'fondu', fog: ['#ffab70', 14, 46] }, b: { apertureRel: 0.004 } }));
    const M = main({ sleeve: '#12bfc4' }); M.scale.setScalar(8.5); M.rotation.set(0, 0.35, Math.PI); M.position.set(0.02, 1.62, 0);
    const pv = new THREE.Group(), h = O.coeur({ c: '#ff3557' }); h.scale.setScalar(1.55); h.position.y = 0.67; pv.add(h); pv.position.set(0, 1.62, 0);
    const med = O.plaque('La Notif', 0.66, 0.2, { taille: 0.74, depth: 0.035 }); med.position.set(0, -0.11, surf2(-0.11)); med.rotation.x = 0.3; h.add(med);
    const R = [[-1.7, -1.5], [1.75, -1.7], [-3.0, -3.6], [3.1, -3.8], [0.2, -4.6], [-1.5, -6], [2, -6.4]].map(([x, z], i) => { const r = O.robot({ res: 44, c: i % 2 ? '#b79bff' : '#22c9cf' }), g = new THREE.Group(); r.scale.setScalar(1.15); r.position.y = 0.5; g.add(r); g.position.set(x, 0.02, z); s.add(g); return { g, r, t0: at[1] + 0.1 + i * 0.16, d: i % 2 ? -1 : 1 }; });
    const cf = confettis(170, [0, 2.4, -0.6], at[2] + 0.1, { v: 5, seed: 6 }), halo = sparks(60, (i, t) => { const H = hz(i), q = (t * 0.5 + H()) % 1, a = H() * 6.283 + t; return [Math.cos(a) * (0.9 + H() * 0.8), 1.4 + q * 2.6, Math.sin(a) * 0.9, 0.05 * Math.sin(q * 3.14)]; }, { color: '#fff3b0', power: 2 });
    const pied = socle(C.jaune, 0.62, 0.3); s.add(sol('#12b3ad'), pied, M, pv, cf, halo, guirlandes(-8, 4.8, 16), tente(-7, -12, 3, 3, C.corail), tente(7, -13, 3, 3, C.turquoise)); tickTout(s, cf, halo);
    s.on((t) => { const b = Math.max(0, Math.sin(t * 7.5)) ** 3; pv.rotation.set(0.04 * Math.sin(t * 2.7), 0.35 * Math.sin(t * 1.6) * (1 - ramp(t, at[2], 0.5)), 0.09 * Math.sin(t * 3.1)); h.scale.setScalar(1.55 * (1 + 0.07 * b)); pv.position.y = 1.62 + 0.04 * b; M.position.y = 1.62 + 0.02 * Math.sin(t * 3.1); h.userData.visage.userData.yeux.forEach((e) => (e.scale.y = (t * 0.6) % 1 < 0.06 ? 0.15 : 1));
      R.forEach(({ g, r, t0, d }, i) => { const k = clamp((t - t0) / 0.5), e = k * k; g.rotation.z = d * 1.35 * (k < 1 ? e : 1 - 0.1 * Math.abs(Math.sin((t - t0 - 0.5) * 10)) * Math.exp(-(t - t0 - 0.5) * 5)); r.userData.tick(Math.min(t, t0) + i); r.userData.feu(t < t0 ? 1 : Math.max(0, 1 - (t - t0) * 3)); r.position.y = 0.5 + (t < t0 ? 0.08 * Math.abs(Math.sin(t * 5 + i)) : 0); }); });
    return s.cam([{ k: 0, pos: [-1.3, 1.9, 7.8], look: [0, 1.95, 0] }, { k: 0.45, pos: [0.5, 2.0, 6.4], look: [0, 2.1, 0] }, { k: 1, pos: [0.15, 2.1, 5.8], look: [0, 2.15, 0] }]);
  },
};
const TB = 1.2, surf2 = (y) => O.surf(0, y) + 0.03;
