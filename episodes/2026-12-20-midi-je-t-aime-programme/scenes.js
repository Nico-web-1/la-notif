// « Le mécanisme » : voir storyboard.md.
import { THREE, mat, mesh, slab, sign, floor, mirrorFloor, surface, model, canvasTexture, ramp, inOut, clamp, lerp, dust } from '/engine/studio/index.js';
import { beams, swarm } from '/engine/studio/fx.js';
import { phone, serverRack } from '/engine/studio/devices.js';
import { simule } from '/engine/studio/corps.js';
import { scene, ralenti, secousse, jets, etinc, lin, hz, fusionne } from '/engine/studio/outils.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { eclatsPhoto } from '../2026-12-17-soir-photo-chien-ia/objets.js';
import { WHATSAPP } from './logo.js';
import * as O from './objets.js';

const { V } = O, S = Math.sin, C = Math.cos, PI = Math.PI;
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3), acc = (x) => clamp(x) ** 2.4;
const noir = (o = {}) => ({ beauty: { samples: 26, apertureRel: 0.0035, sunSize: 0.2, gloss: 0.012, shutter: 0.3, ...o.b }, sky: { color: '#b9c8e6', intensity: 0.5 }, light: O.env(), env: 0.62,
  bg: ['#0b0d13', '#16181f', 'rgba(150,20,38,.30)'], size: 5, lift: 220, transition: 'cut', sun: { pos: [-0.9, 1.5, 1.2], color: '#fff4e6', intensity: 3 }, rim: { pos: [1.2, 0.5, -1], color: '#ff2a42', intensity: 3.2 },
  exposure: 1.05, bloom: [0.14, 0.4, 0.97], vignette: 0.4, saturation: 0.98, sharpen: 0.35, ...o.s });
const tick = (s, ...l) => s.fin.push(...l);
const beton = async (rep = 6, color = '#70747e', size = 60) => { const m = await surface('concrete_floor_worn_001', { repeat: rep, color }); return floor(m, { size }); };
const pt = (s, c, i, p, d = 20) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(...p); s.add(l); return l; };
/** recule la caméra d'un facteur f autour du point visé */
const cam = (s, f, K) => s.cam(K.map((k) => ({ ...k, pos: k.pos.map((p, i) => k.look[i] + (p - k.look[i]) * f) })));

export const scenes = {
  // 1. le message éclate : derrière, un mécanisme
  hook: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 6 } })), t0 = 0.3, T = ralenti([[t0 + 0.1, 1], [1.1, 0.3], [99, 0.75]]), W = 3.5, H = 7.4;
    const mv = O.mouvement({ vit: (t) => t * 1.1 + 3 * ease((t - t0) / 1.4), w: 6.4, h: 10.4 }); mv.position.z = -0.9; s.add(mv);
    const cadre = new THREE.Group(), ac = O.acier('#7d8494', 0.22); for (const [x, y, a, b] of [[0, H / 2 + 0.16, W + 0.64, 0.32], [0, -H / 2 - 0.16, W + 0.64, 0.32], [-W / 2 - 0.16, 0, 0.32, H], [W / 2 + 0.16, 0, 0.32, H]]) cadre.add(mesh(slab(a, b, 0.55, 0.12, 0.06), ac, [x, y, -0.05])); s.add(cadre);
    const tx = canvasTexture(540, 1170, (g) => O.chat(g, { recu: 1, y: 300 })), me = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.12, clearcoat: 1, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.75 });
    const E = 1.5, L = eclatsPhoto(W / E, H / E, 0, 0.6 / E, 0.04).map((e) => ({ geo: e.geo.scale(E, E, E), c: e.c.map((a) => a * E), points: e.points.map((a) => a * E) })), intact = mesh(new THREE.PlaneGeometry(W, H), me, [0, 0, 0.03]), sim = await simule({ corps: L.map((e, i) => { const r = hz(i), [x, y] = e.c, d = Math.hypot(x, y - 0.6) + 0.25, v = 5.5 / (d + 0.5); r(); return { points: e.points, pos: [x, y + 10, 0], vel: [x / d * v * 0.75, (y - 0.6) / d * v * 0.7 + 1.2, 3 + v * 1.5 + r() * 2], spin: [r() * 9 - 4.5, r() * 9 - 4.5, r() * 5 - 2.5] }; }), dur: 2.5, gravite: 5, sol: false, step: 120 });
    const M = L.map((e) => { const m = mesh(e.geo, me); s.add(m); return m; }); s.add(intact);
    const ec = jets(new THREE.TetrahedronGeometry(0.07), new THREE.MeshPhysicalMaterial({ color: '#cfd6e4', roughness: 0.05, clearcoat: 1, metalness: 0.3 }), 420, (h) => [(h() - 0.5) * 2, 0.6 + (h() - 0.5) * 3, 0.1], t0, { T, v: 5, up: 4, g: 5, sol: -20, dir: [0, 0, 9] }), et = etinc(170, [0, 0.6, 0.1], t0, { T, v: 9, l: 0.7, taille: 0.13, color: '#ff4a5c' }); s.add(ec, et); tick(s, ec, et, mv);
    const g = O.gemme(0.95, 0.7); g.position.set(0, 0.35, 0.05); s.add(g); const l = pt(s, '#ff1c38', 0, [0, 0.6, 1.2]); secousse(s, [[t0, 0.2, 6]]);
    s.on((t) => { M.forEach((m, i) => { m.visible = t >= t0; sim(i, Math.max(0, T(t) - t0), m); m.position.y -= 10; }); intact.visible = t < t0; g.visible = t >= t0; const k = clamp((t - t0) * 3); l.intensity = 9 * k; g.scale.setScalar(0.3 + 0.7 * ease((t - t0) * 2.2) + 0.06 * Math.max(0, S(t * 9))); g.rotation.y = 0.6 * S(t * 2.2); });
    return cam(s, 1.35, [{ k: 0, pos: [0.9, 1.6, 8.5], look: [0, 0.75, 0] }, { k: t0 / dur, pos: [0.5, 1.4, 10.8], look: [0, 0.6, 0], ease: lin }, { k: 0.5, pos: [-2.6, 1.2, 13.5], look: [0, 0.4, 0] }, { k: 1, pos: [2.2, -0.4, 8.2], look: [0, 0.35, 0] }]);
  },

  // 2. le logo se verrouille dans le mouvement
  whatsapp: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'whip' } })), mv = O.mouvement({ vit: (t) => -2.4 * t, w: 12, h: 16 }); s.add(mv); tick(s, mv);
    const cap = new THREE.Group(); cap.add(mesh(new THREE.CylinderGeometry(1.72, 1.8, 0.42, 96).rotateX(PI / 2), O.acier('#3a3f4a', 0.28)), mesh(new THREE.TorusGeometry(1.6, 0.09, 16, 96), O.acier('#e2e5ea', 0.14), [0, 0, 0.22]));
    const sv = new SVGLoader().parse(`<svg viewBox="0 0 24 24"><path d="${WHATSAPP}"/></svg>`), geo = new THREE.ExtrudeGeometry(sv.paths.flatMap((p) => SVGLoader.createShapes(p)), { depth: 1.6, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.1, bevelSegments: 2, curveSegments: 10 }).translate(-12, -12, 0); geo.scale(0.094, -0.094, 0.094); // y inversé : on retourne ensuite les triangles
    { const a = geo.index ? geo.toNonIndexed() : geo, p = a.attributes.position; for (let i = 0; i < p.count; i += 3) { const u = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...u); } a.computeVertexNormals(); }
    const lo = mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#25D366', roughness: 0.25, clearcoat: 1, emissive: '#0c8f42', emissiveIntensity: 0.4 }), [0, 0, 0.24]); cap.add(lo); cap.scale.setScalar(0.8); s.add(cap);
    const da = sign(2.5, 0.95, (g, t, w, h) => { g.fillStyle = '#f2eee6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c20a22'; g.font = `900 ${h * 0.72}px M`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('25 NOV.', w / 2, h * 0.54, w * 0.9); }, { color: '#aab0bd', depth: 0.22 }); s.add(da);
    const t1 = 0.42, et = etinc(150, [0, 0.4, 0.6], t1, { v: 8, l: 0.5, taille: 0.1, color: '#ffd0a0' }); s.add(et); tick(s, et); secousse(s, [[t1, 0.12], [at[1] + 0.2, 0.06]]);
    s.on((t) => { const k = acc(t / t1); cap.position.set(0, 0.5, lerp(9, 0.42, k)); cap.rotation.z = lerp(-2.6, 0, ease(t / 0.9)); const q = acc((t - at[1]) / 0.2); da.position.set(0, 2.75, lerp(8, 0.7, q)); da.visible = q > 0; da.rotation.x = -0.1; });
    return cam(s, 1.6, [{ k: 0, pos: [-4.5, 3.5, 8], look: [0, 0.7, 0], roll: 0.2 }, { k: 0.2, pos: [-2.6, 1.8, 8.6], look: [0, 0.5, 0], ease: lin }, { k: at[1] / dur, pos: [1.2, 0.8, 8.4], look: [0, 0.45, 0], ease: lin }, { k: 1, pos: [2.9, -0.4, 10.4], look: [0, 0.7, 0], ease: lin }]);
  },

  // 3. mille enveloppes identiques
  savoir: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 14, transition: 'zoom', fog: ['#15161d', 18, 62], rim: { pos: [0.3, 0.7, -1], color: '#ff2a42', intensity: 2.4 } } })); s.add(await beton(14, '#6a6e78', 160));
    const Q = []; for (let j = 0; j < 30; j++) for (let i = -7; i < 8; i++) Q.push([i * 3.05 + (j % 2) * 1.5, -j * 2.6]);
    const n = O.nuee(Q.length, 2.5, (i, t, o) => { const [x, z] = Q[i], d = clamp((t - 0.15 - Math.abs(z) * 0.011) * 3.2); o.position.set(x, 0.83 + 2.4 * S(d * PI) * 0.25, z); o.rotation.set(-0.1, (1 - d) * PI, 0); }); s.add(n); tick(s, n);
    const be = beams({ n: 6, color: '#ff5468', from: [0, 17, -22], length: 26, radius: 2.4, spread: 1.3, intensity: 0.22 }); s.add(be); tick(s, be);
    return cam(s, 1.25, [{ k: 0, pos: [0.5, 2.6, 5.6], look: [0.1, 0.4, -2] }, { k: 0.25, pos: [-0.8, 3.4, 6.2], look: [0, 0.2, -2.5], ease: lin }, { k: 1, ease: (x) => 1 - (1 - x) ** 2, pos: [-3.5, 11.5, 11], look: [0, -1.2, -9] }]);
  },

  // 4. le sceau
  ecris: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 3, transition: 'cut' } })), t1 = 0.62; const bo = await surface('concrete_floor_worn_001', { repeat: 3, color: '#4c4f58' }); s.add(floor(bo, { size: 30 }));
    const e = O.enveloppe(3.1, { sc: false }); e.rotation.x = -PI / 2; e.position.y = 0.09; s.add(e); const se = O.sceau(0.52); se.rotation.x = -PI / 2; s.add(se);
    const pr = new THREE.Group(); pr.add(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.5, 64), O.acier('#e0e3ea', 0.14), [0, 0.25, 0]), mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.55, 64), O.sombre('#4a4f5c', 0.25), [0, 0.77, 0]), mesh(new THREE.CylinderGeometry(0.3, 0.3, 6, 48), O.acier('#e6e8ee', 0.1), [0, 4, 0]), mesh(new THREE.TorusGeometry(0.8, 0.05, 12, 64).rotateX(PI / 2), O.lueur('#ff1a35', 2.2), [0, 0.6, 0], false)); s.add(pr);
    const go = jets(new THREE.SphereGeometry(0.03, 12, 8).scale(1, 1.7, 1), O.cire(), 240, [0, 0.2, -0.1], t1, { v: 3.2, up: 3.6, g: 9, sol: 0.04 }), et = etinc(90, [0, 0.2, 0], t1, { v: 5, l: 0.45, taille: 0.07, color: '#ffb080' }); s.add(go, et); tick(s, go, et); secousse(s, [[t1, 0.1]]);
    s.on((t) => { const k = acc(t / t1), u = inOut(clamp((t - t1 - 0.1) / 0.5)); pr.position.set(0, lerp(3.4, 0.22, k) + u * 2.6, -0.1); se.visible = t > t1 - 0.02; se.position.set(0, 0.16, -0.1); });
    return cam(s, 1.3, [{ k: 0, pos: [3.6, 3.6, 4.4], look: [0, 1.3, 0], roll: -0.1 }, { k: t1 / dur, pos: [1.6, 2.6, 5.2], look: [0, 0.5, 0], ease: acc }, { k: 1, pos: [-0.8, 3.3, 3.6], look: [0, 0.2, -0.05] }]);
  },

  // 5. le coffre à retardement
  coffre: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'whip' } })), t1 = 0.72; s.add(O.mur(14, 18, 1.78, 1.6, O.guilloche('#5a606d', 0.2)));
    const tu = mesh(new THREE.CylinderGeometry(1.74, 1.74, 5, 64, 1, true).rotateX(PI / 2), new THREE.MeshPhysicalMaterial({ color: '#7d8492', metalness: 0.8, roughness: 0.3, side: THREE.BackSide }), [0, 0, -2.5]); s.add(tu, mesh(new THREE.CircleGeometry(1.74, 48), O.lueur('#ff1a35', 1.6), [0, 0, -4.8], false)); pt(s, '#ff2a42', 30, [0, 0, -2], 12);
    const e = O.enveloppe(1.9); s.add(e); const gd = new THREE.Group(), p = O.porte(); gd.position.set(-1.95, 0, 0.1); p.position.set(1.95, 0, 0.1); gd.add(p, mesh(new THREE.CylinderGeometry(0.16, 0.16, 2, 32), O.acier('#d9dde5', 0.16), [0, 0, 0])); s.add(gd); secousse(s, [[t1, 0.13]]);
    const et = etinc(120, [1.6, 0, 0.5], t1, { v: 5, l: 0.5, taille: 0.09, color: '#ffc9a0' }); s.add(et); tick(s, et);
    s.on((t) => { e.position.set(0, 0, lerp(5.5, -3, acc(t / 0.5))); e.rotation.z = lerp(0.8, 0, ease(t / 0.45)); gd.rotation.y = lerp(-1.9, 0, acc((t - 0.1) / (t1 - 0.1))); p.userData.set(ease((t - t1) / 0.25), -4.5 * ease((t - t1 + 0.05) / 0.8)); });
    return cam(s, 1.35, [{ k: 0, pos: [3.2, 1.6, 8.6], look: [0, 0.2, 0] }, { k: t1 / dur, pos: [1.4, 0.6, 10], look: [0, 0.1, 0], ease: lin }, { k: 1, pos: [0.2, -0.5, 8.1], look: [0, 0.1, 0], roll: 0.06 }]);
  },

  // 6. l'afficheur à volets
  delai: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'flash' } })), L = [['10', 'MINUTES'], ['30', 'MINUTES'], ['1', 'HEURE'], ['6', 'HEURES'], ...Array.from({ length: 14 }, (_, i) => [String(i + 1), i ? 'JOURS' : 'JOUR'])], v = O.volets(4.1, 3.9, L); v.position.y = 3.2; s.add(v, mirrorFloor({ size: 60, tint: '#0b0c11', reflect: 0.35 }));
    for (const q of [-1, 1]) s.add(mesh(slab(0.4, 1.6, 0.4, 0.05), O.acier('#6d7482', 0.3), [q * 1.9, 0.3, -0.1]));
    const ro = [[-3.2, 5.6, 1.5, 44, 1], [3.3, 1.5, 1.35, 40, -1], [3.2, 5.9, 1.0, 30, 1], [-3.1, 1.6, 1.0, 30, -1]].map(([x, y, r, n, d]) => { const q = O.roue(r, n, { ep: 0.2 }); q.position.set(x, y, -0.75); s.add(q); return { q, d, r }; });
    s.add(mesh(slab(16, 16, 0.3, 0.2), O.guilloche('#333843', 0.16), [0, 5, -1.7])); const be = beams({ n: 4, color: '#ff8a96', from: [0, 10, -1.2], length: 11, radius: 1.1, spread: 0.9, intensity: 0.12 }); s.add(be); tick(s, be); secousse(s, [[at[1] + 1.15, 0.07]]);
    const k = (t) => 17 * Math.pow(clamp((t - at[1] + 0.25) / 1.4), 1.25); s.on((t) => { const a = k(t), f = a % 1; v.userData.set(Math.floor(a) + clamp(f * 1.25)); ro.forEach(({ q, d, r }) => (q.rotation.z = d * (t * 0.4 + a * 0.5) / r)); });
    return cam(s, 1.8, [{ k: 0, pos: [-1.6, 3.0, 8.4], look: [0, 2.6, 0], roll: 0.05 }, { k: (at[1] - 0.15) / dur, pos: [-0.6, 2.8, 9.2], look: [0, 2.55, 0], ease: lin }, { k: 0.8, pos: [2.6, 1.9, 11.2], look: [0, 2.6, 0] }, { k: 1, pos: [1.4, 2.5, 8.8], look: [0, 2.55, 0], ease: acc }]);
  },

  // 7. téléphone mort, message parti
  eteint: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'whip', fog: ['#0d0f15', 14, 40] } })), t1 = at[1] - 0.05; s.add(mirrorFloor({ size: 60, tint: '#0c0d12', reflect: 0.3 }));
    const K = 24, ph = phone({ color: '#5d6474', screen: (g, t) => { if (t > t1) { const k = clamp((t - t1) / 0.12); g.fillStyle = '#020203'; g.fillRect(0, 0, 540, 1170); if (k < 1) { g.fillStyle = '#fff'; g.fillRect(270 - 260 * (1 - k), 560 - 4, 520 * (1 - k), 8); } } else O.chat(g, { moi: 1, texte: 'Je t’aime', y: 120 }); } }); ph.scale.setScalar(K); s.add(ph); tick(s, ph);
    const R = []; for (let j = 0; j < 5; j++) for (const q of [-1, 1]) { const r = fusionne(serverRack({ seed: 5 + j * 2 + q, units: 14, accent: '#ff3048' })); r.scale.setScalar(2.7); r.position.set(q * 2.7, 0, -3.5 - j * 2.7); r.rotation.y = -q * 1.15; s.add(r); tick(s, r); R.push(r); }
    const e = O.enveloppe(1.9); s.add(e); const l = pt(s, '#ff2a42', 0, [0, 2, 0], 12), tr = etinc(60, [0, 2.3, -4], t1 + 0.12, { v: 4, l: 0.6, taille: 0.1, color: '#ff5468' }); s.add(tr); tick(s, tr); secousse(s, [[t1 + 0.5, 0.08]]);
    s.on((t) => { const f = acc((t - t1) / 0.36); ph.position.set(-0.1, lerp(1.95, 0.12, f), 0.6 + 1.2 * f); ph.rotation.set(-f * PI / 2, 0.22 * (1 - f), 0); const k = clamp((t - t1 - 0.1) / 0.72) ** 1.5; e.visible = t > t1 + 0.1; e.position.set(0.3 * S(k * 3), 2.5 + 0.3 * k, lerp(-15, 7.2, k)); e.rotation.set(0.12 * S(t * 9), 0.3 * (1 - k), 0.5 * (1 - k)); l.position.copy(e.position).add(V(1.2, 1.5, 1.9)); l.intensity = t > t1 + 0.1 ? 9 : 0; });
    return cam(s, 1.35, [{ k: 0, pos: [2.3, 2.5, 8], look: [0, 2, 0] }, { k: t1 / dur, pos: [0.9, 2.2, 8.8], look: [0, 2, 0], ease: lin }, { k: 1, pos: [-0.9, 1.9, 11.2], look: [0, 2.1, 0] }]);
  },

  // 8. l'inspection ne trouve rien
  rien: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'zoom' } })); s.add(mirrorFloor({ size: 60, tint: '#0b0c11', reflect: 0.35 })); const t1 = at[1];
    const e = O.enveloppe(2.9); s.add(e); const an = new THREE.Group(); an.add(mesh(new THREE.TorusGeometry(2.05, 0.17, 24, 120), O.acier('#b9bfca', 0.18)), mesh(new THREE.TorusGeometry(1.9, 0.035, 12, 120), O.lueur('#ff1a35', 5), [0, 0, 0], false)); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = mesh(slab(0.3, 0.2, 0.5, 0.03), O.sombre(), [C(a) * 2.2, S(a) * 2.2, 0]); b.rotation.z = a; an.add(b); } s.add(an);
    const nap = mesh(new THREE.CircleGeometry(1.9, 64), new THREE.MeshBasicMaterial({ color: '#ff1a35', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0, 0], false); an.add(nap);
    const af = sign(3.3, 1.05, (g, t, w, h) => { g.fillStyle = '#08090d'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * 0.42}px M`; const r = t > t1 + 0.15; g.fillStyle = r ? '#ffffff' : '#ff3349'; if (r || (t * 5) % 1 < 0.7) g.fillText(r ? 'RIEN À SIGNALER' : 'ANALYSE', w / 2, h / 2, w * 0.88); }, { lit: 1.1, color: '#8b92a0', wires: 6, depth: 0.16 }); af.position.set(0, 5.15, -0.4); s.add(af); tick(s, af);
    const l = pt(s, '#ff2a42', 5, [0, 2.4, 2], 10), be = beams({ n: 3, color: '#dfe8ff', from: [0, 8, -1], length: 8, radius: 1.2, spread: 0.5, intensity: 0.12 }); s.add(be); tick(s, be);
    s.on((t) => { e.position.set(0, 2.45 + 0.05 * S(t * 3), 0); e.rotation.set(0.06 * S(t * 2), t < 0.5 ? lerp(-5, 0, ease(t / 0.5)) : PI * inOut(clamp((t - 1.0) / 0.8)) + 0.2 * S(t * 2) + PI * inOut(clamp((t - t1 - 0.1) / 0.8)), 0); const z = 2.6 * C(t * 4.2); an.position.set(0, 2.45, t < t1 + 0.5 ? z : lerp(2.6 * C((t1 + 0.5) * 4.2), -3.5, ease((t - t1 - 0.5) / 0.4))); an.rotation.z = t * 1.5; l.position.z = an.position.z + 0.3; });
    return cam(s, 1.55, [{ k: 0, pos: [5, 1.6, 8], look: [0, 2.5, 0] }, { k: 0.5, pos: [3.2, 3.1, 10.2], look: [0, 2.75, 0], ease: lin }, { k: 0.64, pos: [-2.2, 2.0, 10.8], look: [0, 2.9, 0] }, { k: 1, pos: [-1.2, 2.2, 10], look: [0, 2.9, 0], ease: lin }]);
  },

  // 9. PLAN-CHOC : minuit fait exploser le cadran
  choc: async (at, subs, dur) => {
    const t0 = at[1] + 1.02, T = ralenti([[t0 + 0.1, 1], [t0 + 1.5, 0.3], [99, 0.65]]), s = await scene(noir({ b: { samples: 24 }, s: { size: 9, transition: 'cut', fog: ['#12131a', 32, 80] } })); s.add(await beton(12, '#5f636d', 120));
    const R = 4.3, Y = 5.3, tx = O.cadranTex(), me = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.16 }), L = O.eclatsDisque(R, 0.2);
    const sim = await simule({ corps: L.map((e, i) => { const r = hz(i + 30), [x, y] = e.c, d = Math.hypot(x, y) + 0.3, v = 7 / (d * 0.45 + 0.7); r(); return { points: e.points, pos: [x, Y + y, 0], vel: [x / d * v * 0.8, y / d * v * 0.7 + 2.5, 4 + v * 1.25 + r() * 3], spin: [r() * 10 - 5, r() * 10 - 5, r() * 6 - 3], rebond: 0.25 }; }), dur: 4, step: 180 });
    const M = L.map((e) => { const m = mesh(e.geo, me); s.add(m); return m; }), en = mesh(new THREE.CylinderGeometry(R, R, 0.18, 120).rotateX(PI / 2), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.3, clearcoat: 1, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.16 })); en.position.set(0, Y, 0); { const g = en.geometry, p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / R / 2 + 0.5, p.getY(i) / R / 2 + 0.5); } s.add(en);
    s.add(mesh(new THREE.TorusGeometry(R + 0.2, 0.36, 28, 140), O.acier('#aeb4c0', 0.2), [0, Y, -0.05]), mesh(new THREE.TorusGeometry(R + 0.2, 0.06, 12, 140), O.lueur('#ff1a35', 2.5), [0, Y, 0.34], false)); for (const q of [-1, 1]) { const p = mesh(slab(0.9, 3.4, 1.2, 0.1), O.sombre(), [q * 3.1, 1, -0.2]); p.rotation.z = q * 0.5; s.add(p); }
    const ah = O.aiguille(2.1, 0.34, O.acier('#f1f3f6', 0.14)), am = O.aiguille(3.35, 0.24, O.acier('#f1f3f6', 0.14)), as = O.aiguille(3.6, 0.1, O.lueur('#ff1a35', 2)); const mo = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 40).rotateX(PI / 2), O.rubis(1.2)), H = [ah, am, as, mo]; H.forEach((h, i) => { h.position.set(0, Y, 0.2 + i * 0.12); s.add(h); });
    const fo = mesh(new THREE.CircleGeometry(R, 64), O.lueur('#d8122c', 1.5), [0, Y, -0.9], false); s.add(fo); const l = pt(s, '#ff2a42', 0, [0, Y, 1.5], 40);
    const N = 190, P = Array.from({ length: N }, (_, i) => { const h = hz(i + 900), a = h() * 6.283, r = Math.sqrt(h()) * 2.6; return { x: C(a) * r, y: S(a) * r, vx: C(a) * (1 + 5 * h()), vy: S(a) * (1 + 4 * h()) + 2.4, vz: 5 + 13 * h(), b: h() * 0.55, r: [h() * 6, h() * 6, h() * 6], w: [h() * 7 - 3.5, h() * 7 - 3.5, h() * 5 - 2.5], s: 0.75 + h() * 0.5 }; });
    const nu = O.nuee(N, 1.25, (i, t, o) => { const p = P[i], q = T(t) - T(t0) - p.b * 0.8; if (q <= 0) return o.scale.setScalar(0); const D = p.vy + Math.sqrt(p.vy ** 2 + 2 * 6 * Math.max(0.1, Y + p.y - 0.1)), k = Math.min(q, D / 6); o.position.set(p.x + p.vx * k, Math.max(0.1, Y + p.y + p.vy * k - 3 * k * k), -0.6 + p.vz * k); o.rotation.set(p.r[0] * 0.3 + p.w[0] * k, p.r[1] * 0.3 + p.w[1] * k, p.r[2] + p.w[2] * k); o.scale.setScalar(p.s); }); s.add(nu);
    const ec = jets(new THREE.TetrahedronGeometry(0.1), O.laque('#3a3f4c', 0.15), 500, (h) => [(h() - 0.5) * 5, Y + (h() - 0.5) * 5, 0.2], t0, { T, v: 6, up: 5, g: 7, dir: [0, 0, 13] }), et = etinc(220, [0, Y, 0.4], t0, { T, v: 14, l: 0.8, taille: 0.2, color: '#ff6a70' }); s.add(ec, et); tick(s, nu, ec, et); secousse(s, [[t0, 0.35, 5]]);
    s.on((t) => { const b = t >= t0; en.visible = !b; M.forEach((m, i) => { m.visible = b; if (b) sim(i, T(t) - T(t0), m); }); fo.visible = b; l.intensity = b ? 60 * (0.45 + 0.55 * Math.exp(-(t - t0) * 2)) : 0;
      const r = Math.max(0, t0 - t), q = T(t) - T(t0); as.rotation.z = r > 0 ? Math.ceil(r * 4) / 4 * 0.8 - 0.8 * ease((1 - ((r * 4) % 1)) * 1.6) / 4 * (r * 4 % 1 ? 1 : 0) : 0; am.rotation.z = 0.35 * r / t0; ah.rotation.z = 0.06 * r; if (b) H.forEach((h, i) => { h.position.set((i - 1.5) * 1.3 * q, Y + 3 * q - 3.5 * q * q, 0.3 + (7 + i * 2.5) * q); h.rotation.set(q * (3 + i), q * 2 * (i - 1), q * (i - 1.5) * 3); }); else H.forEach((h, i) => { h.position.set(0, Y, 0.2 + i * 0.12); h.rotation.x = h.rotation.y = 0; }); });
    return cam(s, 1.0, [{ k: 0, pos: [1.6, 8.6, 8], look: [0, 7.6, 0], roll: 0.12 }, { k: at[1] / dur, pos: [0.8, 8.0, 12], look: [0, 6.6, 0], ease: lin }, { k: t0 / dur, pos: [0, 4.4, 27], look: [0, 5.0, 0], ease: acc }, { k: (t0 + 1.3) / dur, pos: [-4.5, 3.0, 31], look: [0, 4.6, 1], ease: ease }, { k: 1, pos: [3.5, 2.4, 27], look: [0, 4.4, 2] }]);
  },

  // 10. le sol se fend entre deux fauteuils
  dispute: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'whip' } })); await fosse(s, at, dur, (t) => 0.12 + 1.5 * ease((t - 0.3) / 1.9), 0.3); secousse(s, [[0.3, 0.14, 3]]);
    return cam(s, 2.15, [{ k: 0, pos: [1.5, 4.2, 5], look: [0, 0.3, 0], roll: 0.1 }, { k: 0.2, pos: [0.8, 5.2, 7], look: [0, 0.2, 0], ease: lin }, { k: 1, pos: [-1.6, 6.4, 9.6], look: [0, 0.1, 0] }]);
  },

  // 11. le message traverse quand même
  part: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 5, transition: 'cut' } })); await fosse(s, at, dur, () => 1.75, -9); const be = beams({ n: 6, color: '#ff4a5e', from: [0, 9, -5], length: 13, radius: 1.3, spread: 1.1, intensity: 0.2 }); s.add(be, O.mur(40, 30, 0.01, 0.5, O.guilloche('#3a3f4a', 0.12)).translateZ(-8)); tick(s, be); const e = O.enveloppe(1.7); s.add(e); const l = pt(s, '#ff2a42', 7, [0, 2, 0], 9), T = ralenti([[0.45, 1.5], [1.35, 0.35], [99, 1.7]]), X = T(dur), Z = (k) => [lerp(-5, 5.5, k), 0.9 + 4.6 * k * (1 - k), 0.8];
    const tr = swarm(new THREE.SphereGeometry(0.03, 8, 6), O.lueur('#ff3349', 4), 140, (i, t, o) => { const h = hz(i + 40), k = T(t) / X - i * 0.0032; if (k < 0) return o.scale.setScalar(0); const p = Z(k), d = i * 0.0025; o.position.set(p[0] + (h() - 0.5) * d, p[1] + (h() - 0.5) * d * 1.6 - d * 0.4, p[2] + (h() - 0.5) * d * 1.6); o.scale.setScalar(1.1 * (1 - i / 150)); }); s.add(tr); tick(s, tr);
    s.on((t) => { const k = T(t) / X, p = Z(k); e.position.set(...p); e.rotation.set(0.25 + 0.25 * S(k * 9), 0.5 * S(k * 6), 0.5 - k * 1.1 + 0.15 * S(k * 14)); l.position.set(p[0] - 0.8, p[1] - 1.4, p[2] + 1.8); });
    return s.cam(Array.from({ length: 13 }, (_, i) => { const k = i / 12, u = T(k * dur) / X, p = Z(u); return { k, pos: [p[0] + lerp(-5.5, 4.5, u), p[1] + lerp(1.2, 2.2, u), lerp(9, 10.5, S(u * PI))], look: [p[0] + 0.15, p[1] - 0.35, p[2]], ease: lin }; }));
  },

  // 12. le broyeur
  efface: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 4, transition: 'zoom' } })), ra = O.rouleau(3.6, 0.72), rb = O.rouleau(3.6, 0.72); ra.position.set(0, 2.1, 0.66); rb.position.set(0.08, 2.1, -0.66); s.add(ra, rb, await beton(8, '#50535c', 60));
    for (const q of [-1, 1]) s.add(mesh(slab(0.5, 2.9, 3, 0.12), O.guilloche('#4c525f', 0.3), [q * 2.15, 1.55, 0]));
    const W = 2.7, h = W * 0.66, NX = 36, NY = 40, n = NX * NY, dx = W / NX, dy = h / NY, yc = 2.1, yb = (t) => lerp(4.5, -0.4, clamp((t + 0.15) / 1.55) ** 1.25), geo = new THREE.BoxGeometry(dx * 0.97, dy * 1.06, 0.05), m = new THREE.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 1 });
    const b = swarm(geo, m, n, (i, t, o) => { const ix = i % NX, iy = Math.floor(i / NX), H = hz(ix + 300), x = (ix + 0.5) * dx - W / 2, y = yb(t) + (iy + 0.5) * dy, d = yc - y; if (d < 0) { o.position.set(x, y, 0); return; } const a = (H() - 0.5) * 2, c = (H() - 0.5) * 2, u = clamp(d / 1.2); o.position.set(x * (1 + 0.28 * u) + a * 0.22 * u + 0.07 * S(d * 7 + a * 5) * u, Math.max(0.06 + H() * 0.25, y - d * d * 0.25), (c * 0.75 + 0.5) * u + 0.12 * S(d * 6 + c * 7) * u); o.rotation.set(0.9 * S(d * 6 + c * 7) * u, a * u * 1.5, 0.5 * C(d * 7 + a * 5) * u); });
    for (let i = 0; i < n; i++) { const x = ((i % NX) + 0.5) * dx - W / 2, y = (Math.floor(i / NX) + 0.5) * dy - h / 2; b.setColorAt(i, new THREE.Color(Math.hypot(x, y) < 0.34 ? '#d20b26' : '#262b38')); } b.castShadow = b.receiveShadow = true; s.add(b); const sc = O.sceau(0.37); s.add(sc);
    const et = jets(new THREE.BoxGeometry(0.05, 0.08, 0.02), O.cire(), 160, (q) => [(q() - 0.5) * 0.8, 1.9, 0.3], 0.55, { v: 1.8, up: 2.4, g: 8, dir: [0, 0, 2.5], durN: 0.5 }); s.add(et); tick(s, b, et); secousse(s, [[0.45, 0.04, 1.5]]); pt(s, '#ff2a42', 6, [0, 1, 2.4], 8);
    s.on((t) => { ra.rotation.x = t * 2.6; rb.rotation.x = -t * 2.6; const y = yb(t) + h / 2; sc.visible = y > 2.25; sc.position.set(0, y, 0.04); });
    return cam(s, 1.9, [{ k: 0, pos: [2.6, 4.6, 6.6], look: [0, 2.9, 0], roll: -0.08 }, { k: 0.45, pos: [1.4, 3.2, 6.4], look: [0, 2.4, 0], ease: lin }, { k: 1, pos: [-1.6, 1.6, 7], look: [0, 1.9, 0.2] }]);
  },

  // 13. ta réponse frappe… derrière, la machine s'arrête
  reponds: async (at, subs, dur) => {
    const tR = 2.02, t2 = at[1] + 0.05, tS = at[2] + 0.35, s = await scene(noir({ s: { size: 6, transition: 'whip' } })); s.add(mirrorFloor({ size: 80, tint: '#0b0c11', reflect: 0.35 })); const K = 40, g = new THREE.Group(); g.position.y = 3.35; s.add(g);
    const ph = phone({ color: '#4d5361', screen: (c, t) => O.chat(c, { recu: 1, moi: t > tR, points: t > tR + 0.35 && t < tS ? t : null, y: 190 }) }); ph.scale.setScalar(K); tick(s, ph);
    // dos ouvert : le mécanisme visible derrière le téléphone
    const mv = O.mouvement({ w: 3.0, h: 6.3, vit: (t) => (t < tS ? t * 2.2 : tS * 2.2 + 0.18 * S((t - tS) * 22) * Math.exp(-(t - tS) * 5)) }); mv.scale.set(0.42, 0.58, 0.5); mv.scale.setScalar(0.5); mv.position.z = -0.45; mv.rotation.y = PI; const av = new THREE.Group(); av.add(ph); g.add(av); mv.userData.roues.forEach((o) => (o.q.visible = Math.abs(o.q.position.x) < 2.2)); const dos = new THREE.Group(); dos.add(mv); const ca = O.acier('#8b92a0', 0.22); for (const [x, y, a, b] of [[0, 3.1, 3.0, 0.12], [0, -3.1, 3.0, 0.12], [-1.44, 0, 0.12, 6.1], [1.44, 0, 0.12, 6.1]]) dos.add(mesh(slab(a, b, 0.5, 0.05), ca, [x, y, -0.4])); g.add(dos); tick(s, mv);
    mv.children[0].visible = true; const ru = O.gemme(0.55, 1.2); ru.position.set(0, 0, -0.78); ru.rotation.y = PI; g.add(ru); const lr = pt(s, '#ff2a42', 20, [1.6, 5.4, -3.6], 14);
    const bt = canvasTexture(640, 240, (c) => { c.fillStyle = '#c20a22'; c.fillRect(0, 0, 640, 240); c.fillStyle = '#fff'; c.font = '800 88px M'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Tu fais quoi ?', 320, 126, 560); }), bu = new THREE.Group(); bu.add(mesh(slab(2.4, 0.9, 0.22, 0.25, 0.05), O.cire()), mesh(new THREE.PlaneGeometry(2.0, 0.75), new THREE.MeshPhysicalMaterial({ map: bt, roughness: 0.4, emissive: '#fff', emissiveMap: bt, emissiveIntensity: 0.3 }), [0, 0, 0.115], false)); s.add(bu);
    const et = etinc(150, [0.3, 3.9, 0.4], tR, { v: 6, l: 0.6, taille: 0.1, color: '#ff5468' }), ge = etinc(90, [0, 3.4, -1.1], tS, { v: 4, l: 0.5, taille: 0.09, color: '#ffc9a0' }); s.add(et, ge); tick(s, et, ge); secousse(s, [[tR, 0.12], [tS, 0.08]]);
    s.on((t) => { const k = acc((t - 1.35) / (tR - 1.35)); bu.visible = t > 1.2 && t < tR + 0.03; bu.position.set(lerp(2.4, 0.32, k), lerp(1.4, 3.95, k), lerp(9.5, 0.3, k)); bu.rotation.set(lerp(-0.6, 0, k), lerp(-0.9, 0, k), lerp(0.4, 0, k)); const a = t < tS ? 1 : 0.12; ru.material.emissiveIntensity = 0.9 * a * (0.8 + 0.2 * S(t * 12)); lr.intensity = 8 * a; g.rotation.y = 0.06 * S(t * 1.5); });
    const D = (a, d, y) => [S(a) * d, y, C(a) * d]; return cam(s, 1.3, [{ k: 0, pos: D(-0.5, 8.4, 2.2), look: [0, 3.7, 0] }, { k: tR / dur, pos: D(0.12, 9.6, 3.2), look: [0, 3.6, 0], ease: lin }, { k: (t2 - 0.05) / dur, pos: D(0.45, 9.2, 3.5), look: [0, 3.6, 0], ease: lin }, { k: (t2 + 0.28) / dur, pos: D(1.75, 8.2, 3.6), look: [0, 3.2, 0], ease: lin }, { k: (t2 + 0.6) / dur, pos: D(2.75, 8.6, 3.5), look: [0, 2.8, 0], ease: lin }, { k: 1, pos: D(3.4, 7, 2.6), look: [0, 2.75, 0] }]);
  },

  // 14. l'enveloppe s'ouvre
  cta: async (at, subs, dur) => {
    const s = await scene(noir({ s: { size: 6, transition: 'flash' } })), mv = O.mouvement({ w: 16, h: 20, vit: (t) => -t * 1.1 }); mv.scale.setScalar(1.15); mv.position.set(0, 3, -2.6); s.add(mv); tick(s, mv);
    const e = O.enveloppe(3.5); e.position.set(0, 1.9, 0.6); s.add(e); const ge = O.gemme(0.95, 0.7); s.add(ge); const l = pt(s, '#ff2a42', 0, [0, 3, 2], 16), t1 = at[1] - 0.1, t2 = at[2] - 0.05;
    const pl = sign(3.5, 1.2, (g, t, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#1b1e27'); q.addColorStop(1, '#0c0e13'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf7ef'; g.font = `900 ${h * 0.62}px M`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('La Notif', w / 2, h * 0.53, w * 0.88); }, { color: '#c3c8d2', depth: 0.24, roughness: 0.35 }); s.add(pl);
    const et = etinc(200, [0, 3, 1], t1 + 0.1, { v: 6, l: 1.1, taille: 0.12, color: '#ff5468' }), e2 = etinc(160, [0, 4.6, 1], t2 + 0.22, { v: 7, l: 0.7, taille: 0.1, color: '#ffd0a0' }), nu = O.nuee(26, 1.2, (i, t, o) => { const h = hz(i + 70), a = i / 26 * 2 * PI + t * 1.1, r = 3.1 + h() * 2.2, k = ease((t - t2) / 0.9); o.position.set(C(a) * r, 3 + S(a) * r * 1.25, -1.0 + 1.2 * h()); o.rotation.set(t * (h() + 0.4), t * (h() + 0.6), a); o.scale.setScalar(k * 0.75); }); s.add(et, e2, nu); tick(s, et, e2, nu); secousse(s, [[0.3, 0.07], [t2 + 0.22, 0.1]]);
    s.on((t) => { const k0 = acc(t / 0.3); e.position.z = lerp(8, 0.6, k0); e.rotation.z = lerp(1.2, 0, k0); e.userData.ouvre(inOut(clamp((t - t1 + 0.25) / 0.45))); const k = ease((t - t1) / 0.9), j = inOut(clamp((t - t2 + 0.1) / 0.5)); ge.visible = t > t1; ge.position.set(0, lerp(1.9, 3.45, k) - 0.25 * j, lerp(0.65, 1.5, k)); ge.rotation.y = 0.55 * S(t * 2.1); ge.scale.setScalar(lerp(0.2, 1, k) * (1 + 0.07 * Math.max(0, S(t * 7.5)))); l.intensity = 5 * k; l.position.copy(ge.position).add(V(1.8, 1.6, 2.2)); e.position.y = 1.9 - 0.75 * j; const q = acc((t - t2) / 0.25); pl.visible = q > 0; pl.position.set(0, 4.85, lerp(9, 1.2, q)); pl.rotation.x = 0.08; });
    return cam(s, 1.4, [{ k: 0, pos: [-2.8, 2.2, 8.5], look: [0, 2.1, 0] }, { k: t1 / dur, pos: [-1.2, 3.6, 8.2], look: [0, 2.4, 0.5], ease: lin }, { k: (t2 - 0.1) / dur, pos: [2.4, 2.5, 9], look: [0, 3.0, 0.5], ease: lin }, { k: (t2 + 0.5) / dur, pos: [0.8, 2.6, 13], look: [0, 3.3, 0.5] }, { k: 1, pos: [-2.2, 3.2, 10.2], look: [0, 3.5, 0.5], ease: lin }]);
  },
};

/** deux dalles de béton qui s'écartent, un fauteuil sur chacune, la braise au fond */
async function fosse(s, at, dur, ecart, t0) {
  const m = await surface('concrete_floor_worn_001', { repeat: 0.3, color: '#8b8f99' }), R = hz(8), N = 60, J = Array.from({ length: N + 1 }, (_, i) => [(R() - 0.5) * 0.5 + 0.25 * S(i * 0.7), -24 + i / N * 34]), D = [];
  for (const q of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(q * 22, -24); J.forEach(([x, z]) => sh.lineTo(x, z)); sh.lineTo(q * 22, 10); sh.closePath(); const g = new THREE.Group(), b = mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }).rotateX(PI / 2), m); g.add(b); const c = await model('modern_arm_chair_01', { at: [q * 1.75, 0, 0.1], ry: q * -0.75, height: 1.75 }); g.add(c); s.add(g); D.push({ g, q }); }
  s.add(mesh(new THREE.PlaneGeometry(40, 40).rotateX(-PI / 2), O.lueur('#b80d22', 0.45), [0, -6, 0], false)); const l = pt(s, '#ff2a42', 60, [0, -1.6, 1], 14);
  const de = jets(new THREE.DodecahedronGeometry(0.1), mat.matte('#3d4048'), 220, (h) => [(h() - 0.5) * 0.7, 0.05, (h() - 0.5) * 10], t0, { v: 1.4, up: 2.2, g: 8, sol: -5, durN: 0.8 }), pou = dust({ n: 50, box: [5, 4, 5], at: [0, 2, 0], size: 0.03, color: '#ff9aa4' }); s.add(de, pou); tick(s, de);
  s.on((t) => { const e = ecart(t); D.forEach(({ g, q }) => { g.position.set(q * e / 2, 0, 0); g.rotation.z = q * 0.035 * e * -1; }); pou.userData.update(t); l.intensity = 22 + 5 * S(t * 11); });
}
