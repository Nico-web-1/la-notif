// « Le combiné rouge » : la tirelire brisée par un faux conseiller, puis réparée à l'or. Voir storyboard.md.
import { THREE, shot, mat, mesh, slab, sign, mirrorFloor, floor, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { softbox, beams, swarm, sparks } from '/engine/studio/fx.js';
import { phone } from '/engine/studio/devices.js';
import { struckCoin } from '/engine/studio/coins.js';
import { simule } from '/engine/studio/corps.js';
import { main } from '/episodes/2026-12-15-soir-saucisse-ecran/objets.js';
import * as O from './objets.js';

const V = O.V;
const beau = (apertureRel = 0.004, samples = 24) => ({ samples, apertureRel, sunSize: 0.2, gloss: 0.012, shutter: 0.3 });
const LUM = [{ az: -50, el: 25, w: 30, h: 80, color: '#fff0d4', power: 7 }, { az: 72, el: 5, w: 12, h: 120, color: '#e4f3ea', power: 5 }, { az: 165, el: 20, w: 60, h: 40, color: '#ffd18a', power: 4 }, { az: 0, el: 78, w: 150, h: 24, color: '#fff8ea', power: 4 }];
const vert = (o) => ({ sky: { color: '#e6fff2', intensity: 0.6 }, light: softbox(LUM, '#07130e'), env: 0.8, bg: ['#072a1f', '#0f4534', 'rgba(255,205,110,.2)'], lift: 220, exposure: 1.15, fog: ['#0b3527', 11, 36], bloom: [0.2, 0.45, 0.94], vignette: 0.4, saturation: 1.04, sharpen: 0.4,
  sun: { pos: [-0.7, 1.5, 1.1], color: '#ffeacb', intensity: 2.7 }, rim: { pos: [1.1, 0.7, -0.9], color: '#c9ffe6', intensity: 1.2 }, ...o });
const lampe = (s, c, i, d, p) => { const l = new THREE.PointLight(c, i * 0.42, d); l.position.set(...p); (s.add ? s : s.scene).add(l); return l; };
const hz = (i) => { const x = Math.sin(i * 12.9898 + 4.137) * 43758.5453, q = rng(Math.floor((x - Math.floor(x)) * 2.1e9) + 1); q(); return q; };
const secousse = (s, L) => s.on((t) => { for (const [t0, a] of [...L].reverse()) { const q = t - t0; if (q > 0 && q < 0.5) { const e = a * Math.exp(-q * 9); s.scene.position.set(Math.sin(q * 71) * e, Math.sin(q * 93 + 1) * e, 0); return; } } s.scene.position.set(0, 0, 0); });
/** temps ralenti : [[jusqu'à t, vitesse]…] → temps de la scène */
const ralenti = (L) => (t) => { let a = 0, x = 0; for (const [b, v] of L) { const d = Math.min(t, b) - a; if (d <= 0) break; x += d * v; a = b; } return x; };
const R0 = 0.1, E0 = 0.024;
const piece = (n, place, r = R0, e = E0) => { const c = struckCoin(r, e, { signe: '€' }), m = swarm(c.geometry, c.materials, n, place); m.castShadow = m.receiveShadow = true; return m; };
/** pièces éparses au sol, hors du rayon r0 */
const jonchee = (n, r0, r1, z0 = 0) => piece(n, (i, t, o) => { const H = hz(i + 500), a = H() * 6.283, r = r0 + Math.sqrt(H()) * (r1 - r0); o.position.set(Math.cos(a) * r, 0.02 + (i % 4) * 0.012, z0 + Math.sin(a) * r); o.rotation.set(H() * 0.25, H() * 6, H() * 0.25); }, 0.16, 0.04);
const solVert = (c = '#0c4a37') => floor(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }), { size: 80 });
function gerbes(L, { color = '#ffd27a', power = 3, taille = 0.03, vie = 0.7, g = 5 } = {}) {
  const R = rng(91), P = L.flatMap((b) => Array.from({ length: b.n ?? 120 }, () => { const a = R() * 6.28319, e = Math.acos(2 * R() - 1), v = (b.v ?? 2.5) * (0.25 + R()); return { b, d: [Math.sin(e) * Math.cos(a) * v + (b.dir?.[0] ?? 0), Math.cos(e) * v + (b.dir?.[1] ?? 0.6), Math.sin(e) * Math.sin(a) * v + (b.dir?.[2] ?? 0.6)], l: vie * (0.4 + R()) }; }));
  return sparks(P.length, (i, t) => { const { b, d, l } = P[i], q = t - b.t; if (q < 0 || q > l) return [0, -50, 0, 0]; return [b.at[0] + d[0] * q, Math.max(0.01, b.at[1] + d[1] * q - g * q * q * 0.5), b.at[2] + d[2] * q, taille * (1 - q / l)]; }, { color, power });
}
let nuage; function poussiere(L, { color = '#cfe0d4', opacite = 0.16, vie = 1.6 } = {}) {
  nuage ??= canvasTexture(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const R = rng(37), g = new THREE.Group(), P = L.flatMap((b) => Array.from({ length: b.n ?? 10 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: nuage, color, transparent: true, depthWrite: false, opacity: 0 })); g.add(m); return { m, b, a: R() * 6.28319, v: 0.4 + R(), h: R() }; }));
  g.userData.tick = (t) => P.forEach(({ m, b, a, v, h }) => { const q = (t - b.t) / vie; m.visible = q > 0 && q < 1; if (!m.visible) return; const e = 1 - (1 - q) ** 3, r = (b.r ?? 1) * e * v; m.position.set(b.at[0] + Math.cos(a) * r, b.at[1] + h * 0.5 * (b.r ?? 1) * e + 0.05, b.at[2] + Math.sin(a) * r); m.scale.setScalar((b.r ?? 1) * (0.3 + e * 0.9)); m.material.opacity = opacite * (1 - q) * Math.min(1, q * 8); });
  return g;
}
const texteEcran = (g, txt, x, y, px, c = '#fff', w = 480, gras = 800) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${gras} ${px}px M`; g.fillText(txt, x, y, w); };
const combineIcone = (g, x, y, r, fond, rot = 0) => { g.fillStyle = fond; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = r * 0.24; g.beginPath(); g.arc(0, r * 0.28, r * 0.52, Math.PI * 1.16, Math.PI * 1.84); g.stroke(); g.lineWidth = r * 0.36; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.45, r * 0.06); g.lineTo(s * r * 0.45, r * 0.16); g.stroke(); } g.restore(); };
const banque = (g, x, y, r) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#0e5a43'; g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.18); g.lineTo(x, y - r * 0.6); g.lineTo(x + r * 0.6, y - r * 0.18); g.fill(); for (let i = 0; i < 4; i++) g.fillRect(x - r * 0.5 + i * r * 0.29, y - r * 0.1, r * 0.14, r * 0.42); g.fillRect(x - r * 0.6, y + r * 0.38, r * 1.2, r * 0.13); };

/** socle de marbre vert et sa plaque */
function socle(txt) {
  const g = new THREE.Group(); g.add(mesh(O.tour([[0, 0], [1.0, 0], [1.02, 0.08], [0.9, 0.16], [0.88, 0.5], [0.96, 0.57], [0.96, 0.64], [0, 0.64]], 8).rotateY(Math.PI / 8), O.marbre('#2f7d62')));
  const p = O.plaque(txt, 1.02, 0.3, { taille: 0.7 }); p.position.set(0, 0.33, 0.87); g.add(p); return g;
}

export const scenes = {
  // 1. le combiné pulvérise la tirelire ; le marteau bleu tranche
  hook: async (at, subs, dur) => {
    const s = await shot(vert({ size: 4, beauty: beau(0.004, 28), transition: 'cut' }));
    const T = ralenti([[0.36, 1], [1.75, 0.3], [2.2, 0.8], [99, 1]]), H = 0.64, tM = at[2] + 0.5;
    const E = O.eclats(), R = rng(5), nP = 170, corps = [];
    for (const e of E) { const [x, y, z] = e.c; corps.push({ points: e.points, pos: [x, y + H, z], vel: [2.3 + x * 4.4, 1.3 + (y - 0.4) * 4.4 + R() * 1.2, 1.2 + z * 3.4 + R()], spin: [R() * 10 - 5, R() * 10 - 5, R() * 10 - 5], born: 0.35, rebond: 0.25, friction: 0.5, densite: 2 }); }
    const hp = O.hullPiece(R0, E0);
    for (let i = 0; i < nP; i++) { const a = R() * 6.283, q = R() * 0.27, y = 0.35 + R() * 0.5; corps.push({ points: hp, pos: [Math.cos(a) * q, y + H, Math.sin(a) * q * 1.2], quat: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().toArray().concat(0.6).map((v, k, l) => v / Math.hypot(...l)), vel: [0.9 + Math.cos(a) * 1.9 + R() * 1.2, 1.6 + R() * 3.6, 1.3 + Math.sin(a) * 1.7 + R() * 1.6], spin: [R() * 24 - 12, R() * 24 - 12, R() * 24 - 12], born: 0.35, rebond: 0.35, friction: 0.5 }); }
    const sim = await simule({ corps, fixes: [{ pos: [0, 0.32, 0], half: [0.82, 0.32, 0.82] }], dur: T(dur) + 0.1 });
    const entier = O.tirelire('neuf'); entier.position.y = H; const ec = E.map((e) => { const m = mesh(e.geo, O.matsEclat()); s.add(m); return m; });
    const v = V(0, 0, 0), saut = (t, p) => { const q = t - tM - Math.hypot(p.x - 0.95, p.z - 1.7) * 0.03; return q > 0 ? Math.max(0, 2.3 * q - 4.9 * q * q) * (p.y < 0.5 ? 1 : 0.6) : 0; };
    const P = piece(nP, (i, t, o) => { if (t < 0.35) { o.scale.setScalar(0); return; } sim(E.length + i, T(t), o); const h = saut(t, o.position); o.position.y += h; if (h > 0) o.rotateX(h * 7); });
    const pend = O.pendu(5.4), m = O.marteau(), sous = mesh(O.cyl(0.62, 0.12, 48, 0.68), O.laque('#0a2566', 0.25), [0.95, 0.06, 1.7]);
    const lr = new THREE.PointLight('#ff2a1a', 5, 4); pend.userData.c.add(lr); lr.position.set(0, 0.6, 0.2);
    pend.position.set(0.05, 6.55, -0.1);
    m.position.set(3.75, 0.12, 1.7);
    s.add(solVert(), socle('TON COMPTE'), entier, P, pend, m, sous, gerbes([{ t: 0.35, at: [-0.4, 1.3, 0.3], n: 160, v: 3.4, dir: [1.5, 1, 1.4] }, { t: tM, at: [0.95, 0.16, 1.7], n: 140, v: 2.6 }], { taille: 0.035 }), poussiere([{ t: 0.36, at: [0, 1.2, 0], r: 1.3, n: 12 }, { t: tM, at: [0.95, 0.1, 1.7], r: 0.9, n: 10 }], { color: '#ffdfe2' }));
    secousse(s, [[0.36, 0.09], [tM, 0.07]]); lampe(s, '#ffd9a0', 14, 12, [-3, 3.4, 3]);
    s.on((t) => {
      const q = T(t); entier.visible = t < 0.35; ec.forEach((e, i) => { e.visible = t >= 0.35; sim(i, q, e); e.position.y += saut(t, e.position); });
      const a = q < 0.35 ? lerp(-0.62, -0.1, (q / 0.35) ** 1.5) : -0.1 + 0.62 * Math.sin((q - 0.35) * 2.6) * Math.exp(-(q - 0.35) * 0.35); pend.rotation.z = a; pend.rotation.x = q > 0.35 ? 0.05 * Math.sin(q * 3) : 0;
      const k = t < tM ? -1.15 * (1 - clamp((t - tM + 0.2) / 0.2) ** 2) : -0.1 * Math.max(0, Math.sin((t - tM) * 16)) * Math.exp(-(t - tM) * 7); m.rotation.z = k; m.visible = t > tM - 0.75; m.position.x = 3.75 + 3.5 * (1 - ramp(t, tM - 0.72, 0.45));
    });
    const kc = (at[1] - 0.1) / dur, km = (tM - 0.5) / dur;
    return s.cam([{ k: 0, pos: [-0.9, 1.9, 6.4], look: [0, 1.3, 0] }, { k: 0.36 / dur, pos: [-0.5, 1.75, 5.9], look: [0.05, 1.36, 0] }, { k: kc, pos: [0.9, 1.6, 6.6], look: [0.2, 1.35, 0.2] }, { k: km, pos: [0.9, 2.6, 8.2], look: [0.45, 0.62, 0.8] }, { k: 1, pos: [0.4, 2.7, 7.9], look: [0.65, 0.55, 1.0] }]);
  },

  // 2. le vrai numéro n'est qu'un décor
  appel: async (at, subs, dur) => {
    const s = await shot(vert({ size: 5, beauty: beau(0.003), transition: 'cut', rim: { pos: [0.5, 0.7, -1], color: '#ff5a44', intensity: 1.5 } }));
    const p = phone({ color: '#b9c2c9', screen: (g, t) => {
      const l = g.createLinearGradient(0, 0, 0, 1170); l.addColorStop(0, '#0f7a58'); l.addColorStop(1, '#04241a'); g.fillStyle = l; g.fillRect(0, 0, 540, 1170);
      texteEcran(g, 'Appel entrant', 270, 150, 38, '#bff3dc', 480, 600); banque(g, 270, 345, 118 + Math.sin(t * 12) * 4); g.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; g.globalAlpha = 1 - u; g.lineWidth = 6; g.beginPath(); g.arc(270, 345, 125 + u * 110, 0, 7); g.stroke(); } g.globalAlpha = 1;
      texteEcran(g, 'Ma banque', 270, 590, 88); texteEcran(g, '01 99 00 12 34', 270, 690, 60, '#ffe39a');
      combineIcone(g, 135, 960, 72, '#e0222c', 2.36); combineIcone(g, 405, 960, 72, '#22c55e');
    } }); p.scale.setScalar(19); p.position.y = 1.62;
    const bois = new THREE.MeshStandardMaterial({ color: '#b98a55', roughness: 0.8 }), g = [];
    for (const x of [-0.55, 0.55]) { const b = mesh(new THREE.BoxGeometry(0.11, 3.1, 0.09), bois, [x, 1.3, -0.95]); b.rotation.x = 0.5; g.push(b, mesh(new THREE.BoxGeometry(0.11, 0.09, 1.7), bois, [x, 0.05, -0.95]), mesh(new THREE.BoxGeometry(0.1, 0.09, 1.1), bois, [x, 1.0, -0.65])); }
    g.push(mesh(new THREE.BoxGeometry(1.3, 0.12, 0.08), bois, [0, 1.06, -1.18]), mesh(new THREE.BoxGeometry(1.3, 0.12, 0.08), bois, [0, 2.0, -0.62]));
    const L = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 + r; i++) { const c = O.combine(), H = hz(r * 9 + i); c.scale.setScalar(0.74); const x = (i - (3 + r) / 2) * 1.55, z = -2.7 - r * 1.5; const gr = new THREE.Group(); gr.add(c, mesh(O.cyl(0.035, 1.2, 12), mat.metal('#2b2f30', 0.35), [0, -0.55, 0]), mesh(O.cyl(0.36, 0.06, 32, 0.4), mat.metal('#2b2f30', 0.35), [0, -1.17, 0])); gr.position.set(x, 1.2, z); s.add(gr); L.push({ c, f: H() * 6, v: 8 + H() * 6 }); }
    s.add(solVert('#0a3a2c'), p, ...g); lampe(s, '#ff3020', 26, 9, [0, 2.4, -3.4]); lampe(s, '#fff0d0', 16, 9, [1.6, 3, 3]);
    s.on((t) => { p.rotation.z = Math.sin(t * 95) * 0.012 * (Math.sin(t * 9) > -0.3 ? 1 : 0); p.position.x = Math.sin(t * 120) * 0.012; L.forEach(({ c, f, v }) => { c.rotation.set(0.5 + Math.sin(t * v + f) * 0.07, Math.PI * 0 + Math.sin(t * 2 + f) * 0.2, Math.sin(t * v * 0.8 + f) * 0.1); c.userData.lampe.emissiveIntensity = 2 + 5 * Math.max(0, Math.sin(t * v + f)); }); });
    const k = (at[1] + 0.35) / dur;
    return s.cam([{ k: 0, pos: [0.5, 1.75, 6.6], look: [0, 1.75, 0] }, { k, pos: [1.1, 1.8, 6.0], look: [0, 1.75, 0], ease: (x) => x }, { k: k + 0.16, pos: [6.2, 2.4, 0.2], look: [0.2, 1.5, -1.4], ease: (x) => x * x }, { k: k + 0.32, pos: [4.2, 2.9, -8.6], look: [0, 1.15, -2.6], ease: (x) => 1 - (1 - x) ** 2 }, { k: 1, pos: [2.2, 2.5, -10.4], look: [0, 1.3, -2.4], ease: (x) => x }]);
  },

  // 3. tu valides : l'écran aspire tout
  valide: async (at, subs, dur) => {
    const s = await shot(vert({ size: 3, beauty: beau(0.004), transition: 'whip' })), tV = at[1] + 0.12;
    const p = phone({ color: '#b9c2c9', screen: (g, t) => {
      const k = clamp((t - tV) / 0.12), q = t - tV; g.fillStyle = k > 0 ? '#5c060c' : '#f2f6f3'; g.fillRect(0, 0, 540, 1170);
      if (q > 0) { g.save(); g.translate(270, 560); g.rotate(q * 9); for (let i = 0; i < 9; i++) { g.rotate(0.698); g.strokeStyle = i % 2 ? '#ff4a3a' : '#17000a'; g.lineWidth = 46; g.beginPath(); for (let a = 0; a < 5; a += 0.25) g.lineTo(Math.cos(a) * a * 130, Math.sin(a) * a * 130); g.stroke(); } g.restore(); const r = g.createRadialGradient(270, 560, 10, 270, 560, 190); r.addColorStop(0, '#000'); r.addColorStop(0.7, 'rgba(0,0,0,.9)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 300, 540, 560); }
      else { texteEcran(g, 'Virement', 270, 170, 62, '#12352a'); texteEcran(g, '4 800 €', 270, 330, 128, '#0a1f18', 480, 900); g.fillStyle = `rgb(${18 + 20 * Math.sin(t * 14)},${150 + 40 * Math.sin(t * 14)},90)`; g.beginPath(); g.roundRect(50, 455, 440, 190, 60); g.fill(); texteEcran(g, 'VALIDER', 270, 553, 88, '#fff', 400, 900); texteEcran(g, 'Temps restant', 270, 850, 46, '#8b1a1a', 480, 600); texteEcran(g, `0:0${Math.max(0, 3 - Math.floor(t * 1.3))}`, 270, 950, 120, '#c8141f', 480, 900); }
    } }); p.scale.setScalar(17); p.rotation.x = -Math.PI / 2 + 0.42; p.position.set(0, 0.75, 0);
    const N = V(0, Math.cos(1.1508), 0), n = V(0, 0, 1).applyEuler(p.rotation), u = V(0, 1, 0).applyEuler(p.rotation), bt = p.position.clone().addScaledVector(u, 0.035 * 2.0).addScaledVector(n, 0.08);
    const main_ = main({ sleeve: '#2c5c8a' }); main_.scale.setScalar(13); main_.rotation.set(0.75, -0.25, -0.42, 'ZYX');
    const C4 = [[-1.15, 3.3, -0.9, 0.5], [1.2, 3.5, -1.1, -0.4], [-0.35, 3.9, -2.0, 0.1], [0.75, 4.1, -2.5, 2.8]].map(([x, y, z, r], i) => { const c = O.pendu(3.2, { lampe: 4 }); c.scale.setScalar(0.7); s.add(c); return { c, x, y, z, r, i }; });
    const P = piece(150, (i, t, o) => {
      const H = hz(i), a0 = H() * 6.283, r0 = 1.15 + H() * 1.7, q = t - tV - H() * 0.22, sx = Math.cos(a0) * r0, sz = Math.sin(a0) * r0 * 0.9;
      o.position.set(sx, 0.02 + (i % 3) * 0.03, sz); o.rotation.set(H() * 0.3, H() * 6, H() * 0.3); if (q <= 0) return;
      const k = clamp(q / 0.7), r = r0 * (1 - k * k), a = a0 + k * 5.5, b = Math.sin(k * Math.PI) * 1.2; o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.9); o.position.y = lerp(0.02, bt.y, k) + b - Math.sin(a) * r * 0.1 * k; o.position.x += bt.x * k; o.position.z += bt.z * k; o.rotation.set(a * 2, a, k * 9); o.scale.setScalar(k >= 1 ? 0 : 1 - k * 0.45);
    });
    s.add(solVert(), p, main_, P, gerbes([{ t: tV, at: bt.toArray(), n: 120, v: 2.6, dir: [0, 1.4, 0.4] }], { color: '#ff6a4a' })); const lr = lampe(s, '#ff2a1a', 0, 6, [1.6, 1.6, -2.2]); lampe(s, '#fff0d0', 20, 9, [-3.2, 3.6, -1.6]); secousse(s, [[tV, 0.06]]);
    s.on((t) => {
      const k = ramp(t, 0.1, tV - 0.45, inOut), h = t < tV - 0.24 ? 0.75 - 0.35 * k + Math.sin(t * 21) * 0.018 : 0.4 * (1 - clamp((t - tV + 0.24) / 0.24) ** 2), e = t > tV ? ramp(t, tV + 0.1, 0.4) * 1.8 : 0;
      main_.position.copy(bt).addScaledVector(n, h + e * 0.6); main_.position.x += 0.25 * (1 - k) + e * 0.9; lr.intensity = t > tV ? 12 : 2 + 3 * Math.max(0, Math.sin(t * 10));
      C4.forEach(({ c, x, y, z, r, i }) => { const d = ramp(t, i * 0.22 - 0.2, 0.9, back); c.position.set(x, y + 2.6 * (1 - d) + 0.2 * Math.sin(t * 3 + i), z); c.rotation.set(0.12 * Math.sin(t * 5 + i), r + Math.sin(t * 4 + i * 2) * 0.35, 0.1 * Math.sin(t * 6 + i * 2)); c.userData.lampe.emissiveIntensity = 2 + 6 * Math.max(0, Math.sin(t * 13 + i * 2)); });
    });
    return s.cam([{ k: 0, pos: [0.5, 3.0, 5.8], look: [0, 1.15, -0.2] }, { k: tV / dur, pos: [-0.25, 2.85, 4.7], look: [0, 0.95, -0.05] }, { k: 1, pos: [0, 2.9, 4.2], look: [0, 0.9, 0], roll: 0.08, ease: (x) => x }]);
  },

  // 4. le compteur, puis seize pièces en une seconde
  compteur: async (at, subs, dur) => {
    const s = await shot(vert({ size: 4.5, fog: ['#0b3527', 18, 60], beauty: beau(0.003), transition: 'zoom' })), tS = at[2] - 0.1;
    const face = canvasTexture(256, 2560, (g) => { g.fillStyle = '#f6efdc'; g.fillRect(0, 0, 256, 2560); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 235px M'; for (let i = 0; i < 10; i++) { g.fillStyle = '#101512'; g.fillText(String(i), 128, 2560 - (i + 0.5) * 256 + 10); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i * 256 - 2, 256, 4); } });
    const rt = (c) => { c.center.set(0.5, 0.5); return c; }, G = new THREE.Group(), D = [5, 1, 6].map((v, i) => {
      const R = 1.5, w = 0.92, tb = mesh(new THREE.CylinderGeometry(R, R, w, 90, 1, true), null, [0, 0, 0]), uv = tb.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) { const a = uv.getX(j), b = uv.getY(j); uv.setXY(j, 1 - b, a); }
      tb.material = new THREE.MeshPhysicalMaterial({ map: rt(face), roughness: 0.35, clearcoat: 0.5 }); tb.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(tb); for (const q of [-1, 1]) { const f = mesh(new THREE.TorusGeometry(R, 0.03, 10, 90), O.or(), [q * w / 2, 0, 0]); f.rotation.y = Math.PI / 2; g.add(f); } g.position.x = (i - 1) * 1.02; G.add(g); return { g, v, arret: at[1] + 0.35 + i * 0.42 };
    });
    G.position.set(0, 4.1, -1.0);
    const acier = O.laque('#0f4d3a', 0.25), cadre = new THREE.Group(); cadre.add(mesh(O.colle([O.boite(3.9, 0.75, 0.5, 0, 1.02, 0), O.boite(3.9, 0.62, 0.5, 0, -0.96, 0), O.boite(0.4, 2.4, 0.5, -1.76, 0, 0), O.boite(0.4, 2.4, 0.5, 1.76, 0, 0)]), acier), mesh(O.colle([O.boite(3.2, 0.07, 0.1, 0, 0.64, 0.25), O.boite(3.2, 0.07, 0.1, 0, -0.64, 0.25), O.boite(0.07, 1.3, 0.1, -1.56, 0, 0.25), O.boite(0.07, 1.3, 0.1, 1.56, 0, 0.25)]), O.or())); cadre.position.set(0, 4.1, 0.5);
    for (const [x, y] of [[-1.76, 1.15], [1.76, 1.15], [-1.76, -1.05], [1.76, -1.05]]) cadre.add(mesh(new THREE.SphereGeometry(0.08, 20, 14), O.or(), [x, y, 0.26]));
    const pl = O.plaque("MILLIONS D'EUROS", 3.0, 0.42, { taille: 0.72 }); pl.position.set(0, 3.12, 0.8);
    // goulotte et plateau
    const gou = mesh(O.tour([[0.95, 0.7], [0.4, 0], [0.4, -0.35], [0.45, -0.35], [0.45, 0.02], [1.0, 0.7]], 48), O.or(0.3), [0, 2.25, 0.3]); gou.material.side = THREE.DoubleSide;
    const plat = new THREE.Group(); plat.add(mesh(slab(2.5, 2.5, 0.16, 0.2).rotateX(-Math.PI / 2), acier), mesh(slab(2.3, 2.3, 0.02, 0.16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#093024', roughness: 0.9 }), [0, 0.085, 0])); plat.position.set(0, 1.0, 1.9); plat.rotation.x = 0.35;
    const ps = O.plaque('1 SECONDE', 1.9, 0.36, { taille: 0.72 }); ps.position.set(0, -0.02, 1.32); ps.rotation.x = -0.35; plat.add(ps);
    const m4 = new THREE.Matrix4(), gros = piece(16, (i, t, o) => {
      const t0 = tS + (i / 16), k = clamp((t - t0) / 0.3), x = (i % 4 - 1.5) * 0.56, z = (Math.floor(i / 4) - 1.5) * 0.54; if (k <= 0) { o.scale.setScalar(0); return; }
      const w = V(x, 0.13, z).applyEuler(plat.rotation).add(plat.position), a = V(0, 2.2, 0.6), c = k * k; o.position.lerpVectors(a, w, k); o.position.y = lerp(a.y, w.y, c) + Math.sin(k * Math.PI) * 0.15; o.rotation.set(0.35 * k + (1 - k) * 8, Math.PI / 2, (1 - k) * 5); if (k >= 1) { const b = t - t0 - 0.3; o.position.y += Math.max(0, Math.sin(b * 18)) * 0.07 * Math.exp(-b * 9); }
    }, 0.245, 0.06);
    const flot = piece(170, (i, t, o) => { const H = hz(i), p = H(), u = ((t * 0.95 + p) % 1), x = (H() - 0.5) * 2.2, z = (H() - 0.5) * 0.9; o.position.set(x * 1.2, 9.6 - u * u * 4.2 - u * 1.1, -0.9 + z); o.rotation.set(t * 5 + p * 9, p * 6, t * 4); if (t > tS + 0.2 && u > 0) o.scale.setScalar(1); }, 0.15, 0.035);
    const mur = mesh(new THREE.PlaneGeometry(40, 30), O.marbre('#1d5f49'), [0, 8, -4]);
    s.add(jonchee(190, 1.6, 4.6, 3.4), solVert(), mur, G, cadre, pl, gou, plat, gros, flot, gerbes(D.map((d) => ({ t: d.arret, at: [d.g.position.x, 4.1, 0.75], n: 50, v: 2, dir: [0, 0.6, 1.6] })), { taille: 0.04 })); lampe(s, '#ffe1b0', 40, 14, [-3, 6, 5]); lampe(s, '#ffd08a', 10, 6, [1.5, 2.4, 4]); secousse(s, D.map((d) => [d.arret, 0.035]));
    s.on((t) => D.forEach(({ g, v, arret }, i) => { const pas = 6.28319 / 10, but = v + 0.5, q = arret - t; let n = but; if (q > 0) n = but - q * (11 + i * 2) - 0; else n = but + 0.16 * Math.exp(q * 9) * Math.sin(-q * 34); g.rotation.x = n * pas + DEC; }));
    const k1 = (tS - 0.35) / dur, k2 = (tS + 0.1) / dur;
    return s.cam([{ k: 0, pos: [-2.6, 6.2, 13.2], look: [0, 4.6, 0] }, { k: at[1] / dur, pos: [-1.4, 4.4, 13.2], look: [0, 3.6, 0] }, { k: k1, pos: [0.9, 4.0, 12.2], look: [0, 3.55, 0] }, { k: k2, pos: [0.5, 6.4, 12.0], look: [0, 0.35, 1.6] }, { k: 1, pos: [-0.3, 6.3, 11.0], look: [0, 0.25, 1.7] }]);
  },

  // 5. guichets fermés
  refus: async (at, subs, dur) => {
    const s = await shot(vert({ size: 4.5, beauty: beau(0.004), transition: 'fondu', bg: ['#04150f', '#0b3527'] }));
    const T3 = [0.3, 0.95, at[1] + 0.42], mur = new THREE.Group(), pi = O.marbre('#b9c6b8'), X = [-2.5, 2.5, 0], rid = [];
    const pan = []; for (const x of [-3.75, -1.25, 1.25, 3.75]) pan.push(O.boite(0.62, 5, 0.6, x, 2.5, 0)); pan.push(O.boite(9, 1.5, 0.6, 0, 4.4, 0), O.boite(9, 1.05, 0.9, 0, 0.52, 0.1), O.boite(9, 0.12, 1.2, 0, 1.1, 0.2)); mur.add(mesh(O.colle(pan), pi));
    X.forEach((x, i) => {
      const inte = mesh(new THREE.PlaneGeometry(1.9, 2.6), mat.light('#ffd690', 1.1), [x, 2.4, -0.9], false), l = lampe(mur, '#ffcf85', 10, 5, [x, 2.6, 0.5]), r = new THREE.Group(), lam = [];
      for (let j = 0; j < 14; j++) lam.push(O.cyl(0.095, 1.9, 12).rotateZ(Math.PI / 2).translate(0, j * 0.19 + 0.1, 0)); lam.push(O.boite(1.94, 0.16, 0.16, 0, 0, 0)); r.add(mesh(O.colle(lam), mat.metal('#8f9a96', 0.38)));
      if (i === 2) { const p = O.plaque('REFUSÉ', 1.7, 0.62, { fond: '#b80d18', encre: '#fff', taille: 0.74 }); p.position.set(0, 1.25, 0.13); r.add(p); }
      r.position.set(x, 4, 0.1); mur.add(inte, r, mesh(O.cyl(0.42, 0.14, 30, 0.1), O.or(), [x, 3.75, 0.75])); rid.push({ r, l, inte, t: T3[i] });
    });
    mur.position.z = -3.2; const c = O.tirelire('recolle'); c.rotation.y = Math.PI - 0.5; c.position.set(0.15, 0, 1.0); c.scale.setScalar(1.15);
    s.add(solVert('#0e4534'), mur, c, poussiere(T3.map((t, i) => ({ t, at: [X[i], 1.25, -2.5], r: 1, n: 9 })), { color: '#e8efe6' }), gerbes(T3.map((t, i) => ({ t, at: [X[i], 1.25, -2.6], n: 60, v: 2, dir: [0, 0.7, 1.4] })))); secousse(s, T3.map((t, i) => [t, i === 2 ? 0.09 : 0.04])); lampe(s, '#ffe7c4', 12, 8, [-2, 3, 3.4]);
    s.on((t) => { rid.forEach(({ r, l, inte, t: t0 }) => { const k = clamp((t - t0 + 0.24) / 0.24) ** 2, b = t > t0 ? 0.12 * Math.abs(Math.sin((t - t0) * 17)) * Math.exp(-(t - t0) * 8) : 0; r.position.y = lerp(4, 1.26, k) + b; l.intensity = 10 * (1 - k); }); let h = 0; for (const t0 of T3) { const q = t - t0; if (q > 0) h = Math.max(0, 1.6 * q - 5.5 * q * q) * 0.9; } c.position.y = h; c.rotation.y = Math.PI - 0.5 + 1.0 * ramp(t, T3[2] + 0.45, 0.9, inOut) * 1.15; c.rotation.x = -0.1 * ramp(t, T3[2], 0.2); });
    return s.cam([{ k: 0, pos: [2.0, 1.6, 8.8], look: [0, 1.6, -2] }, { k: T3[2] / dur, pos: [0.6, 1.4, 7.8], look: [0, 1.6, -2] }, { k: 1, pos: [0.1, 1.35, 6.9], look: [0.05, 1.45, -1] }]);
  },

  // 6. le vote, puis le raz-de-marée (plan-choc)
  vague: async (at, subs, dur) => {
    const s = await shot(vert({ size: 6.5, fog: ['#0b3527', 26, 80], beauty: beau(0.0025, 28), transition: 'cut', env: 0.6 })), tC = at[2] - 0.05, tB = tC + 0.62, A = new THREE.Group(), B = new THREE.Group();
    // A : hémicycle miniature
    const places = []; for (let r = 0; r < 9; r++) { const R = 2.3 + r * 0.62, n = 13 + r * 4; for (let i = 0; i < n; i++) { const a = Math.PI * (0.04 + 0.92 * i / (n - 1)); places.push({ x: Math.cos(a) * R, y: r * 0.24, z: -Math.sin(a) * R, ry: a - Math.PI / 2, d: r, u: i / (n - 1) }); } }
    const pose = (dy, dz) => (i, t, o) => { const p = places[i]; o.position.set(p.x - Math.sin(p.ry) * -dz, p.y + dy, p.z + Math.cos(p.ry) * dz); o.rotation.y = -p.ry * -1; };
    const orient = (f) => (i, t, o) => { f(i, t, o); const p = places[i]; o.rotation.y = Math.atan2(-p.x, -p.z); const d = o.userData.dz ?? 0; };
    const bureau = swarm(slab(0.46, 0.2, 0.2, 0.04), O.laque('#7a4a22', 0.35), places.length, orient((i, t, o) => { const p = places[i]; o.position.set(p.x * 0.955, p.y + 0.22, p.z * 0.955); }));
    const siege = swarm(O.colle([slab(0.34, 0.42, 0.08, 0.06), slab(0.34, 0.08, 0.3, 0.03).translate(0, -0.14, 0.14)]), O.laque('#1a3fa5', 0.45), places.length, orient((i, t, o) => { const p = places[i]; o.position.set(p.x * 1.02, p.y + 0.32, p.z * 1.02); }));
    const vm = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveIntensity: 2.6 }), voy = swarm(new THREE.SphereGeometry(0.07, 16, 12), vm, places.length, (i, t, o) => { const p = places[i]; o.position.set(p.x * 0.95, p.y + 0.37, p.z * 0.95); });
    vm.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); }; const ct = new THREE.Color(), gris = new THREE.Color('#3a4a55'), vertL = new THREE.Color('#1dff7a'); places.forEach((_, i) => voy.setColorAt(i, gris));
    for (const m of [bureau, siege]) m.castShadow = m.receiveShadow = true;
    const marches = Array.from({ length: 9 }, (_, r) => { const R = 2.3 + r * 0.62, g = new THREE.Shape(); g.absarc(0, 0, R + 0.4, 0, Math.PI); g.absarc(0, 0, R - 0.25, Math.PI, 0, true); const m = mesh(new THREE.ExtrudeGeometry(g, { depth: r * 0.24 + 0.1, bevelEnabled: false, curveSegments: 60 }), new THREE.MeshStandardMaterial({ color: '#c9b58f', roughness: 0.7 })); m.rotation.x = -Math.PI / 2; return m; });
    const couronne = new THREE.Group(), eg = O.etoile(0.25, 0.08); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28319; couronne.add(mesh(eg, O.or(0.18, '#ffc21f'), [Math.sin(a) * 1.35, Math.cos(a) * 1.35, 0])); } couronne.position.set(0, 4.35, -4.6);
    const fond = mesh(new THREE.CylinderGeometry(9.6, 9.6, 9, 80, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#12379a', roughness: 0.55, side: THREE.DoubleSide }), [0, 4.4, 0.4]); couronne.add(mesh(new THREE.TorusGeometry(1.35, 0.03, 10, 90), O.or()));
    const pup = mesh(O.tour([[0, 0], [0.5, 0], [0.45, 0.1], [0.36, 0.7], [0.46, 0.8], [0, 0.8]], 48), O.laque('#7a4a22', 0.3), [0, 0, -0.6]);
    A.add(bureau, siege, voy, ...marches, couronne, fond, pup); lampe(A, '#fff0d8', 60, 16, [0, 6, 0.5]); lampe(A, '#ffd08a', 12, 6, [0, 4.5, -2.4]);
    // B : la façade, la physique
    const T = ralenti([[0.62, 1], [1.5, 0.45], [2.0, 0.8], [2.9, 0.42], [99, 0.7]]), Rr = rng(8), hc = 3.3, r1 = 0.3, colX = [-2.3, -1.5, 1.5, 2.3], t0 = 0.62, nP = 430, hp = O.hullPiece(0.17, 0.042), corps = [];
    for (const x of [-0.55, 0.55]) corps.push({ half: [0.53, 1.35, 0.08], pos: [x, 1.85, 0.0], vel: [x * 3.4, 3.2, 8.5], spin: [-3.4, x * 5, x * 3], born: t0, densite: 1.5 });
    colX.forEach((x, i) => corps.push({ half: [r1, hc / 2, r1], pos: [x, 0.5 + hc / 2, 0.95], vel: [x * 0.3, 0, 1.1], spin: [0.75 + 0.2 * i, 0, -x * 0.12], born: T(1.15 + 0.14 * ((i * 2) % 3)), densite: 3 }));
    corps.push({ half: [2.9, 0.62, 0.62], pos: [0, 0.5 + hc + 0.66, 0.7], vel: [0, 0, 0.6], spin: [0.35, 0, 0.12], born: T(1.42), densite: 1.2 });
    const nf = corps.length; for (let i = 0; i < nP; i++) { const u = i / nP, L = u > 0.62; corps.push({ points: hp, pos: [(Rr() - 0.5) * (L ? 4.4 : 1.7), L ? 1 + Rr() * 2.6 : 0.8 + Rr() * 2.2, -0.5 - Rr() * 0.8], quat: V(Rr() - 0.5, Rr() - 0.5, Rr() - 0.5).normalize().toArray().concat(Rr()).map((v, k, l) => v / Math.hypot(...l)), vel: [(Rr() - 0.5) * 5, 0.6 + Rr() * 3.6, 7 + Rr() * 5.5], spin: [Rr() * 16 - 8, Rr() * 16 - 8, Rr() * 16 - 8], born: t0 + 0.01 + (u < 0.25 ? u * 0.25 : 0.0625 + (u - 0.25) * 1.75), rebond: 0.3, friction: 0.45 }); }
    const sim = await simule({ corps, fixes: [{ pos: [0, 0.25, 0.2], half: [3.0, 0.25, 1.4] }], dur: T(dur - tC) + 0.1, step: 180 });
    const mb = O.marbre('#cdc8b8'), vant = [-1, 1].map((q) => { const g = new THREE.Group(); g.add(mesh(slab(1.06, 2.7, 0.16, 0.03), O.laque('#0d5a42', 0.25))); for (const y of [-0.75, 0.55]) g.add(mesh(slab(0.74, 1.0, 0.04, 0.05), O.or(0.3), [0, y, 0.09])); g.add(mesh(new THREE.TorusGeometry(0.13, 0.028, 10, 30), O.or(0.15), [-q * 0.36, -0.08, 0.14])); return g; });
    const col = colX.map(() => mesh(O.pilier(hc, r1), mb)), fr = new THREE.Group(), tri = new THREE.Shape(); tri.moveTo(-2.9, 0.1); tri.lineTo(2.9, 0.1); tri.lineTo(0, 1.2); tri.closePath();
    fr.add(mesh(O.boite(5.8, 0.62, 1.2, 0, -0.25, 0), mb), mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.1, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.06 }).translate(0, 0, -0.55), O.marbre('#bdb8a8'))); const ens = O.plaque('BANQUE', 3.1, 0.5, { taille: 0.82 }); ens.position.set(0, -0.25, 0.63); fr.add(ens);
    const murs = O.colle([O.boite(1.75, 3.9, 0.3, -1.98, 2.2, -0.05), O.boite(1.75, 3.9, 0.3, 1.98, 2.2, -0.05), O.boite(2.3, 1.0, 0.3, 0, 3.7, -0.05)]), mars = O.colle([O.boite(6.6, 0.17, 3.0, 0, 0.085, 0.3), O.boite(6.2, 0.17, 2.5, 0, 0.25, 0.2), O.boite(5.8, 0.16, 2.1, 0, 0.42, 0.1)]);
    const P = piece(nP, (i, t, o) => { const q = T(t - tC), c = corps[nf + i]; if (q < c.born) { o.scale.setScalar(0); return; } sim(nf + i, q, o); if (o.position.z > 14.5) o.scale.setScalar(0); }, 0.17, 0.042);
    const lueur = lampe(B, '#ffc04a', 0, 9, [0, 2, 0.9]), trou = mesh(new THREE.PlaneGeometry(2.3, 2.9), mat.light('#ffb030', 2.2), [0, 1.9, -0.2], false);
    B.add(...vant, ...col, fr, mesh(murs, O.marbre('#8fa394')), mesh(mars, O.marbre('#aeb0a0')), P, trou, mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#0c4a37', roughness: 0.5, clearcoat: 0.35 }), [0, 0.001, 0])); lampe(B, '#ffe6bd', 70, 22, [-5, 6, 9]);
    const et = gerbes([{ t: tB, at: [0, 2, 0.3], n: 260, v: 4.5, dir: [0, 1, 5] }], { taille: 0.05, vie: 1.1 }), pou = poussiere([{ t: tB, at: [0, 1, 0.8], r: 2.4, n: 16 }, { t: tC + 2.2, at: [-2, 0.4, 1.8], r: 2, n: 12 }, { t: tC + 2.5, at: [2, 0.4, 2], r: 2.2, n: 12 }], { opacite: 0.2, vie: 2 }); B.add(et, pou); 
    s.add(A, B); secousse(s, [[tB, 0.14], [tC + 1.9, 0.1], [tC + 2.4, 0.1]]);
    s.on((t) => {
      A.visible = t < tC; B.visible = !A.visible; couronne.rotation.y = 0; couronne.scale.setScalar(1 + 0.12 * ramp(t, at[1] + 0.75, 0.3, back)); couronne.rotation.z = -t * 0.12;
      if (A.visible) { places.forEach((p, i) => voy.setColorAt(i, ct.lerpColors(gris, vertL, clamp((t - at[0] - 0.75 - p.u * 1.35 - p.d * 0.07) / 0.12)))); voy.instanceColor.needsUpdate = true; return; }
      const q = T(t - tC), tr = t < tB ? 0.02 * clamp((t - tC) / 0.5) : 0, e = Math.sin(t * 110) * tr; vant.forEach((v, i) => { sim(i, q, v); v.position.z += Math.abs(e) * 3; v.position.x += e; });
      col.forEach((c, i) => sim(2 + i, q, c)); sim(2 + colX.length, q, fr); if (t < tB) fr.position.y += Math.abs(e); lueur.intensity = t < tB ? 5 * clamp((t - tC) / 0.5) : 11; trou.material.emissiveIntensity = t < tB ? 0.8 : 1.1;
    });
    const kc = tC / dur;
    return s.cam([{ k: 0, pos: [-3.2, 2.6, 7.2], look: [0, 1.9, -3.4] }, { k: kc - 0.001, pos: [0.6, 3.6, 11.2], look: [0, 2.9, -3.4] }, { k: kc, pos: [2.4, 1.7, 15.6], look: [0, 2.5, 0] }, { k: tB / dur, pos: [1.8, 1.5, 14.2], look: [0, 2.45, 0] }, { k: (tC + 2) / dur, pos: [-0.8, 1.7, 15.4], look: [0, 2.35, 0.5] }, { k: 1, pos: [-1.8, 2.1, 16.2], look: [0, 2.2, 1], roll: -0.03 }]);
  },

  // 7. la balance
  balance: async (at, subs, dur) => {
    const s = await shot(vert({ size: 4, fog: ['#0b3527', 16, 50], beauty: beau(0.0025), transition: 'flash' })), t1 = at[1] + 0.5, t2 = at[2] + 0.5, t3 = at[3] + 0.55, o = O.or(0.22);
    const Y = 4.1, L = 1.42, fl = new THREE.Group(), pied = mesh(O.tour([[0, 0], [1.0, 0], [1.02, 0.1], [0.75, 0.2], [0.3, 0.32], [0.13, 0.6], [0.1, 1.8], [0.16, 1.95], [0.1, 2.1], [0.08, 3.8], [0.18, 3.95], [0.16, 4.2], [0, 4.45]]), o, [0, 0, -0.75]);
    fl.position.set(0, Y, -0.35); fl.add(mesh(O.colle([O.boite(2 * L, 0.11, 0.1), O.cyl(0.2, 0.3, 40).rotateX(Math.PI / 2), O.cyl(0.07, 1.0, 20).rotateX(Math.PI / 2).translate(0, 0, -0.1), new THREE.SphereGeometry(0.11, 24, 16).translate(-L, 0, 0), new THREE.SphereGeometry(0.11, 24, 16).translate(L, 0, 0)]), o));
    const plateau = () => { const g = new THREE.Group(), n = []; g.add(mesh(O.tour([[0, -2.7], [0.9, -2.66], [1.0, -2.55], [1.04, -2.5], [0.98, -2.5], [0.88, -2.6], [0, -2.62]]), o)); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + Math.PI / 2 + Math.PI, p = V(Math.cos(a) * 0.98, -2.5, Math.sin(a) * 0.98), c = O.cyl(0.013, p.length(), 8); c.translate(0, p.length() / 2, 0); const m = mesh(c, o); m.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); g.add(m); } return g; };
    const pg = plateau(), pd = plateau(), p1 = O.poids('BANQUE\nPRÉVENUE', { r: 0.62, h: 0.78 }), p2 = O.poids('PLAINTE', { r: 0.5, h: 0.6, fond: '#cfc6b0', m: mat.metal('#a9a59a', 0.38) }), p3 = O.poids('NÉGLIGENCE\nGRAVE', { r: 0.78, h: 0.95, fond: '#15171a', encre: '#ff5a48', m: new THREE.MeshPhysicalMaterial({ color: '#17191c', roughness: 0.45, metalness: 0.6, clearcoat: 0.4 }) });
    const c = O.tirelire('or'); c.scale.setScalar(0.92); c.rotation.y = -0.35; s.add(fl, pied, pg, pd); pg.add(p1, p2); pd.add(c, p3); const cP = pd;
    const pluie = piece(70, (i, t, ob) => { const H = hz(i), q = t - t2 - 0.25 - H() * 0.75, a = H() * 6.28, r = H() * 0.75; if (q < 0) { ob.scale.setScalar(0); return; } const py = pd.position.y - 2.58 + (i % 4) * 0.025, y = Math.max(py, 6.9 - 4.9 * q * q), k = t > t3 ? t - t3 - H() * 0.05 : 0; ob.position.set(pd.position.x + Math.cos(a) * (0.35 + r * 0.7), y, pd.position.z + Math.sin(a) * (0.35 + r * 0.7)); ob.rotation.set(y > py ? q * 11 : 0.1, a, y > py ? q * 8 : 0.08); if (k > 0) { const v = 2.5 + H() * 3; ob.position.x += Math.cos(a) * 2.2 * k; ob.position.z += Math.sin(a) * 2.2 * k + k; ob.position.y = Math.max(0.03, py + v * k - 4.9 * k * k); ob.rotation.set(k * 14, a, k * 9); } });
    s.add(jonchee(120, 1.3, 4.5, 1.5), solVert(), pluie, gerbes([{ t: t1, at: [-L, 2.6, -0.2], n: 90 }, { t: t2, at: [-L, 2.6, -0.2], n: 90 }, { t: t3, at: [L, 2.2, 0.1], n: 160, v: 3.4 }])); secousse(s, [[t1, 0.04], [t2, 0.05], [t3, 0.12]]); lampe(s, '#ffe6bd', 34, 12, [-3, 5.5, 4]);
    const osc = (t, t0, a, b) => { const q = t - t0; return q < 0 ? a : b + (a - b) * Math.exp(-q * 4.2) * Math.cos(q * 9); };
    s.on((t) => {
      let a = -0.3 + 0.02 * Math.sin(t * 3); if (t > t1) a = osc(t, t1, -0.3, -0.06); if (t > t2) a = osc(t, t2, -0.07, 0.3); if (t > t3) a = osc(t, t3, 0.3, -0.36);
      fl.rotation.z = a; const C = Math.cos(a) * L, S = Math.sin(a) * L; pg.position.set(-C, Y - S, -0.35); pd.position.set(C, Y + S, -0.35); pg.rotation.z = 0.04 * Math.sin(t * 5); pd.rotation.z = 0.04 * Math.sin(t * 4.4 + 1);
      const ch = (p, t0, y) => { const q = t - t0; p.visible = q > -0.5; p.position.y = y + (q < 0 ? 4.9 * 1.5 * (q * q) * 2.2 : 0); }; ch(p1, t1, -2.62); ch(p2, t2, -1.6); ch(p3, t3, -2.62); p1.position.x = 0; p1.position.z = 0.05; p3.position.z = 0.15; p3.rotation.z = t > t3 ? 0 : 0.2;
      const q = t - t3; if (q > 0) { c.position.set(0.1 + 1.0 * Math.min(q, 0.75) * 1.5, -2.62 + Math.max(-9, 3.4 * q - 5.2 * q * q), 0.5 * q); c.position.y = Math.max(c.position.y, -pd.position.y + 0.05); c.rotation.set(q * 1.1, -0.35 + q * 1.4, -Math.min(q, 0.9) * 2.2); } else c.position.set(0, -2.62, 0), c.rotation.set(0, -0.35, 0);
    });
    return s.cam([{ k: 0, pos: [-3.0, 3.2, 15.0], look: [0, 2.5, 0] }, { k: t1 / dur, pos: [-2.2, 2.6, 12.4], look: [-0.6, 2.1, 0] }, { k: t2 / dur, pos: [-1.2, 2.6, 13.2], look: [-0.25, 2.15, 0] }, { k: t3 / dur, pos: [0.8, 2.8, 13.8], look: [0.1, 2.2, 0] }, { k: 1, pos: [1.9, 2.2, 12.0], look: [0.65, 1.75, 0] }]);
  },

  // 8. pas avant 2028 ; le ticket
  attente: async (at, subs, dur) => {
    const s = await shot(vert({ size: 4.5, beauty: beau(0.003), transition: 'whip', fog: ['#0b3527', 18, 60], env: 0.55 })), F = [at[1] - 0.35, at[1] + 0.95], an = ['2026', '2027', '2028'];
    const W = 3.3, Hh = 0.98, volet = (txt, haut, fond) => { const t = O.texte(1024, 304, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 1024, 304); c.fillStyle = '#e2d9c0'; c.font = '900 470px M'; c.fillText(txt, 512, haut ? 304 + 18 : 18, 960); const l = c.createLinearGradient(0, 0, 0, 304); l.addColorStop(0, haut ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.4)'); l.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = l; c.fillRect(0, 0, 1024, 304); }); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.75 }); };
    const fonds = ['#16241f', '#16241f', '#8c0d17'], mH = an.map((a, i) => volet(a, true, fonds[i])), mB = an.map((a, i) => volet(a, false, fonds[i])), gH = new THREE.PlaneGeometry(W, Hh).translate(0, Hh / 2 + 0.015, 0), gB = new THREE.PlaneGeometry(W, Hh).translate(0, -Hh / 2 - 0.015, 0), h = new THREE.Group();
    const fh = mesh(gH, mH[0], [0, 0, 0.02]), fb = mesh(gB, mB[0], [0, 0, 0.02]), piv = new THREE.Group(), av = mesh(gH, mH[0], [0, 0, 0.012]), ar = mesh(gB, mB[1], [0, 0, -0.012]), dos = mesh(new THREE.BoxGeometry(W, Hh, 0.02).translate(0, Hh / 2 + 0.015, 0), O.laque('#16241f')); ar.rotation.x = Math.PI; piv.add(av, ar, dos); piv.position.z = 0.05;
    h.add(fh, fb, piv, mesh(O.colle([O.boite(W + 0.6, 0.28, 0.9, 0, 1.2, -0.2), O.boite(W + 0.6, 0.5, 0.9, 0, -1.28, -0.2), O.boite(0.26, 2.7, 0.9, -W / 2 - 0.17, 0, -0.2), O.boite(0.26, 2.7, 0.9, W / 2 + 0.17, 0, -0.2), O.boite(W + 0.2, 2.4, 0.2, 0, 0, -0.45)]), O.laque('#0f4d3a', 0.22)), mesh(O.cyl(0.05, W + 0.2, 20).rotateZ(Math.PI / 2), O.or(), [0, 0, 0.06]), mesh(O.boite(1.9, 0.07, 0.05, 0, -1.3, 0.26), mat.matte('#020504')), mesh(O.boite(2.05, 0.05, 0.08, 0, -1.22, 0.27), O.or())); h.position.set(0, 5.6, 0);
    const mat_ = O.texte(700, 1610, (c) => { c.fillStyle = '#d8d1bd'; c.fillRect(0, 0, 700, 1610); c.fillStyle = '#a90a15'; c.fillRect(45, 110, 610, 560); c.fillStyle = '#f4ecd8'; c.font = '900 340px M'; c.fillText('TOI', 350, 405, 570); c.fillStyle = '#1b1f1d'; c.font = '900 92px M'; c.fillText('QUI RISQUE', 350, 1000, 620); c.fillText('DE PAYER ?', 350, 1105, 620); for (const y of [1180, 1410]) for (let i = 0; i < 24; i++) c.fillRect(60 + i * 25, y, 14, 5); c.font = '700 66px M'; c.fillText('Virement validé', 350, 1250, 600); c.font = '900 84px M'; c.fillText('4 800 €', 350, 1340); for (let i = 0; i < 46; i++) c.fillRect(70 + i * 12.3, 1445, 3 + (i * 7) % 8, 130); });
    const LT = 4.6, WT = 2.0, pg = new THREE.PlaneGeometry(WT, LT, 1, 90), base = pg.attributes.position.array.slice(), tk = mesh(pg, new THREE.MeshStandardMaterial({ map: mat_, roughness: 0.8, side: THREE.DoubleSide })); tk.position.set(0, 4.3, 0.3); tk.frustumCulled = false;
    const tT = at[2] - 0.25, fin = at[3], sab = piece(120, (i, t, o) => { const H = hz(i), a = H() * 6.28, r = 1.6 + H() * 3.4; o.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r - 0.4); o.rotation.y = a * 3; o.rotation.x = H() * 0.2; }, 0.15, 0.035), c = O.tirelire('recolle'); c.position.set(-1.65, 0, 1.6); c.rotation.y = 0.45; c.scale.setScalar(0.95);
    s.add(solVert('#0b3d2e'), h, mesh(O.colle([O.boite(0.3, 4.2, 0.3, -1.7, 2.1, -0.3), O.boite(0.3, 4.2, 0.3, 1.7, 2.1, -0.3)]), O.laque('#0f4d3a', 0.25)), tk, sab, c, poussiere([{ t: F[0] + 0.3, at: [0, 5, 0.4], r: 1.6, n: 10 }, { t: F[1] + 0.3, at: [0, 5, 0.4], r: 2.2, n: 14 }])); lampe(s, '#ffe3b4', 46, 13, [-2.6, 6.6, 5]); lampe(s, '#ff8a5a', 7, 6, [2.4, 2, 3.4]); secousse(s, [[F[0] + 0.3, 0.06], [F[1] + 0.3, 0.12], [fin, 0.07]]);
    s.on((t) => {
      const i = t < F[0] ? -1 : t < F[1] ? 0 : 1, k = i < 0 ? 0 : clamp((t - F[i]) / 0.3) ** 2, a = Math.max(0, i), fini = i >= 0 && k >= 1; piv.visible = i >= 0 && !fini; fh.material = mH[i < 0 ? 0 : a + 1]; fb.material = mB[i < 0 ? 0 : fini ? a + 1 : a]; av.material = mH[a]; ar.material = mB[a + 1]; piv.rotation.x = k * Math.PI;
      const n = t < tT ? 0 : t < fin - 0.3 ? 2.6 * ramp(t, tT, fin - 0.35 - tT, (x) => Math.floor(x * 9 + Math.min(1, ((x * 9) % 1) * 3)) / 9) : lerp(2.6, 4.5, ramp(t, fin - 0.3, 0.32)), p = pg.attributes.position; tk.visible = n > 0.02;
      for (let j = 0; j < p.count; j++) { const y = base[j * 3 + 1], l = n - (y + LT / 2); /* bas du ticket = tête imprimée en dernier */ const g = LT / 2 - y; const d = g - (LT - n) ; const q = clamp(d / Math.max(n, 0.01)); p.setXYZ(j, base[j * 3], -Math.max(0, d), d <= 0 ? -0.05 : Math.sin(q * 1.5) * 0.55 * Math.min(1, n / 2) + Math.sin(q * 5 - t * 4) * 0.05); }
      p.needsUpdate = true; pg.computeVertexNormals(); c.rotation.x = -0.16 * ramp(t, F[1] + 0.3, 0.3) ; c.position.y = Math.max(0, 1.5 * (t - F[1] - 0.3) - 5.5 * (t - F[1] - 0.3) ** 2) * (t > F[1] + 0.3 ? 1 : 0);
    });
    return s.cam([{ k: 0, pos: [-2.6, 5.6, 14.6], look: [0, 5.0, 0] }, { k: (F[1] + 0.35) / dur, pos: [0.4, 5.3, 13.0], look: [0, 5.0, 0] }, { k: (tT + 0.1) / dur, pos: [1.0, 5.0, 12.6], look: [0, 4.7, 0] }, { k: (fin - 0.4) / dur, pos: [0.8, 3.4, 10.6], look: [0, 3.0, 0.3] }, { k: (fin + 0.05) / dur, pos: [0.15, 2.9, 8.2], look: [0, 2.75, 0.6] }, { k: 1, pos: [0, 2.9, 7.6], look: [0, 2.72, 0.6] }]);
  },

  // 9. raccroche
  cta: async (at, subs, dur) => {
    const s = await shot(vert({ size: 4, beauty: beau(0.0035), transition: 'fondu', bg: ['#0a2c20', '#14543d', 'rgba(255,205,120,.35)'] })), tR = at[2] + 0.3, Yc = 1.33;
    const corps = new THREE.Group(), vern = O.laque('#0f6b4d', 0.12), sh = new THREE.Shape(); sh.moveTo(-1.15, 0); sh.lineTo(1.15, 0); sh.quadraticCurveTo(1.2, 0.25, 1.0, 0.42); sh.lineTo(0.45, 1.05); sh.lineTo(-0.5, 1.12); sh.quadraticCurveTo(-1.05, 0.9, -1.15, 0.35); sh.closePath();
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 1.9, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 16 }).translate(0, 0, -0.95).rotateY(-Math.PI / 2); corps.add(mesh(bg, vern));
    for (const x of [-0.62, 0.62]) corps.add(mesh(O.colle([O.boite(0.14, 0.34, 0.5, x - 0.2, 1.25, -0.28), O.boite(0.14, 0.34, 0.5, x + 0.2, 1.25, -0.28), O.boite(0.5, 0.12, 0.5, x, 1.14, -0.28)]), O.or(0.2)));
    const cad = new THREE.Group(), roue = new THREE.Group();
    for (let i = 0; i < 10; i++) { const a = 0.9 + (i / 12) * 6.28319, x = Math.cos(a) * 0.565, y = Math.sin(a) * 0.565; roue.add(mesh(new THREE.TorusGeometry(0.105, 0.02, 12, 36), O.or(0.2), [x, y, 0.03])); const ch = O.texte(128, 128, (c) => { c.fillStyle = '#cfc4a6'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#12352a'; c.font = '900 84px M'; c.fillText(String((i + 1) % 10), 64, 70); }); cad.add(mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ map: ch, roughness: 1, envMapIntensity: 0.35 }), [x, y, 0.046], false)); }
    roue.add(mesh(new THREE.TorusGeometry(0.75, 0.03, 14, 80), O.or(0.2)));
    const lab = O.texte(700, 700, (c) => { c.fillStyle = '#d9cfb6'; c.fillRect(0, 0, 700, 700); c.fillStyle = '#0e5a43'; c.font = '900 168px M'; c.fillText('La', 350, 250); c.font = '900 196px M'; c.fillText('Notif', 350, 420, 600); });
    cad.add(mesh(O.cyl(0.78, 0.08, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#06281c', roughness: 0.8, envMapIntensity: 0.4 })), roue, mesh(new THREE.CircleGeometry(0.375, 60), new THREE.MeshStandardMaterial({ map: lab, roughness: 1, envMapIntensity: 0.35 }), [0, 0, 0.075], false), mesh(new THREE.TorusGeometry(0.385, 0.02, 12, 60), O.or(0.15), [0, 0, 0.075])); roue.position.z = 0.045; cad.position.set(0, 0.74, 0.86); cad.rotation.x = -0.78; corps.add(cad); corps.scale.setScalar(0.82); corps.position.set(-0.38, 0, 0); cad.scale.setScalar(1.08);
    const cb = O.combine(), cg = new THREE.Group(); cg.add(cb); cb.scale.setScalar(0.8); const k1 = O.cordon(6, 70); k1.position.set(-0.55, 0.1, 0); k1.rotation.z = 0.16; cg.add(k1);
    const c = O.tirelire('or'); c.position.set(0.86, 0, 1.25); c.rotation.y = -0.4; c.scale.setScalar(0.68);
    const fond = Array.from({ length: 9 }, (_, i) => { const p = O.pendu(5); const H = hz(i + 3); p.position.set((i - 4) * 1.25 + (H() - 0.5) * 0.5, 7.2 + H() * 1.3, -3.4 - H() * 2.4); p.rotation.y = H() * 6; s.add(p); return { p, f: H() * 6, y: p.position.y, d: 0.08 + i * 0.07 }; });
    const tas = piece(90, (i, t, o) => { const H = hz(i), a = H() * 6.28, r = 0.2 + H() * 1.5, q = t - tR - r * 0.05; o.position.set(0.85 + Math.cos(a) * r * 0.8, 0.02 + (i % 3) * 0.02, 1.4 + Math.sin(a) * r * 0.55); o.rotation.set(H() * 0.2, a, H() * 0.2); if (q > 0) { const h = Math.max(0, 1.9 * q - 4.9 * q * q); o.position.y += h; o.rotation.x += h * 8; } });
    s.add(jonchee(150, 2.0, 5.0, 1.8), solVert('#0e5640'), corps, cg, c, tas, gerbes([{ t: tR, at: [-0.9, 1.15, 0], n: 130, v: 3 }, { t: tR, at: [0.14, 1.15, 0], n: 130, v: 3 }]), poussiere([{ t: tR, at: [0, 1.2, 0], r: 1.8, n: 12 }])); secousse(s, [[tR, 0.12]]); lampe(s, '#ffe6bd', 34, 12, [-3, 4.5, 5]); const lr = lampe(s, '#ff2a1a', 8, 5, [0, 3, -1.4]);
    s.on((t) => {
      const son = t > at[1] - 0.2 && t < tR ? 1 : 0, vib = Math.sin(t * 100) * 0.02 * son, k = clamp((t - tR + 0.26) / 0.26) ** 2, b = t > tR ? 0.1 * Math.abs(Math.sin((t - tR) * 15)) * Math.exp(-(t - tR) * 8) : 0;
      cg.position.set(-0.38 + vib, lerp(1.9 + Math.sin(t * 2.4) * 0.08, Yc, k) + b, -0.28 + 0.25 * (1 - k)); cg.rotation.set(0.25 * (1 - k), 0, (Math.sin(t * 3) * 0.06 + 0.1) * (1 - k) + vib); k1.visible = t < tR - 0.1; k1.scale.y = 1;
      corps.position.x = -0.38 + vib * 0.6; roue.rotation.z = -2.6 * Math.sin(clamp((t - 0.1) / 1.4) * Math.PI); const on = t < tR; cb.userData.lampe.emissiveIntensity = on ? 3 + 5 * son * Math.max(0, Math.sin(t * 26)) : 0; lr.intensity = on ? 8 + 10 * son * Math.max(0, Math.sin(t * 26)) : 0;
      fond.forEach(({ p, f, y, d }) => { const q = t - tR - d; p.rotation.z = 0.1 * Math.sin(t * 2 + f); p.position.y = y - (q > 0 ? 4.9 * q * q : 0); p.visible = p.position.y > 3.4; p.userData.lampe.emissiveIntensity = q > 0 ? 0 : 3 + 3 * Math.sin(t * 9 + f); });
      const q = t - tR; c.position.y = q > 0 ? Math.max(0, 1.7 * q - 5 * q * q) : 0; c.rotation.y = -0.5 + 0.12 * Math.sin(t * 1.6); c.rotation.z = q > 0.35 ? 0.05 * Math.sin(q * 9) * Math.exp(-q * 1.5) : 0;
    });
    return s.cam([{ k: 0, pos: [-0.5, 2.4, 4.6], look: [-0.36, 0.62, 0.4] }, { k: at[1] / dur, pos: [0.7, 2.2, 8.3], look: [0.06, 0.62, 0.3] }, { k: tR / dur, pos: [0.4, 1.9, 8.2], look: [0.06, 0.58, 0.3] }, { k: 1, pos: [-0.6, 1.9, 7.2], look: [0.08, 0.5, 0.5] }]);
  },
};
// tout objet qui a un tick (essaims, étincelles, écrans) est animé après la mise en place du plan
for (const [id, f] of Object.entries(scenes)) scenes[id] = async (...a) => { const s = await f(...a), L = []; s.scene.traverse((o) => o.userData.tick && L.push(o)); return s.on((t) => L.forEach((o) => o.userData.tick(t))); };
const DEC = 0; // calage des tambours (chiffre face à la caméra)
