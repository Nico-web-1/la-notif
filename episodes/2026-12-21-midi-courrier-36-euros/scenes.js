// « La lettre de cuivre » : voir storyboard.md.
import { THREE, mat, mesh, slab, mirrorFloor, canvasTexture, clamp, lerp, dust } from '/engine/studio/index.js';
import { beams, swarm } from '/engine/studio/fx.js';
import { phone } from '/engine/studio/devices.js';
import { simule } from '/engine/studio/corps.js';
import { scene, ralenti, secousse, etinc, poussiere, rebond, lin, hz } from '/engine/studio/outils.js';
import * as O from './objets.js';

const S = Math.sin, C = Math.cos, PI = Math.PI;
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3), acc = (x) => clamp(x) ** 2.4, doux = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const noir = (o = {}) => ({ beauty: { samples: 26, apertureRel: 0.0035, sunSize: 0.2, gloss: 0.012, shutter: 0.3, ...o.b }, sky: { color: '#e8d6c4', intensity: 0.45 }, light: O.env(), env: 0.62,
  bg: ['#0a0a0d', '#17161a', 'rgba(255,120,30,.20)'], size: 5, lift: 220, transition: 'cut', sun: { pos: [-0.9, 1.5, 1.2], color: '#fff4e8', intensity: 3 }, rim: { pos: [1.2, 0.5, -1], color: '#ff8a2a', intensity: 3 },
  exposure: 1.02, bloom: [0.14, 0.4, 0.97], vignette: 0.4, saturation: 0.96, sharpen: 0.35, ...o.s });
const tick = (s, ...l) => s.fin.push(...l);
const pt = (s, c, i, p, d = 20) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(...p); s.add(l); return l; };
const miroir = (y = 0, size = 60) => mirrorFloor({ size, tint: '#0b0b0e', reflect: 0.32, y });
const metalEclat = () => new THREE.MeshPhysicalMaterial({ color: '#ffcf9a', metalness: 0.6, roughness: 0.2, emissive: '#ff7a18', emissiveIntensity: 0.5 });

export const scenes = {
  // 1. la pièce géante cloue la lettre au sol
  hook: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.006 }, s: { size: 3 } })), t0 = 0.32, T = ralenti([[t0 + 0.05, 1], [t0 + 0.9, 0.32], [99, 0.7]]);
    s.add(miroir()); const le = O.lettre(1.5); le.rotation.x = -PI / 2; s.add(le);
    const p = O.piece(0.62, 0.14); s.add(p); pt(s, O.CUIVRE, 6, [1.2, 0.8, 1.4], 8);
    const et = etinc(170, [0.25, 0.05, 0.05], t0, { T, v: 6, l: 0.8, taille: 0.05, color: '#ffb060' }), po = poussiere(new THREE.SphereGeometry(0.2, 10, 8), mat.matte('#2a2826'), 24, [0.32, 0, 0.05], t0, { T, v: 4, s: 0.18, d: 0.5 }); s.add(et, po); tick(s, et, po);
    secousse(s, [[t0, 0.06, 7]]);
    s.on((t) => { const k = ease(t / 0.24); le.position.set(lerp(-0.3, 0, k), lerp(1.6, 0.012, acc(t / 0.24)), lerp(-0.4, 0, k)); le.rotation.z = lerp(1.4, 0.12, k); le.rotation.x = -PI / 2 + lerp(0.9, 0, k);
      const q = T(t) - T(t0); p.position.set(0.32, t < t0 ? lerp(5, 0.09, acc(t / t0)) : 0.09 + 0.12 * rebond(q * 1.4), 0.05); p.rotation.set(t < t0 ? lerp(0.5, 0, t / t0) : 0.04 * Math.exp(-q * 3) * S(q * 30), t * 0.6, 0); });
    return s.cam([{ k: 0, pos: [1.7, 0.35, 2.6], look: [0.1, 0.12, 0], roll: 0.08 }, { k: t0 / dur, pos: [1.35, 0.42, 2.35], look: [0.15, 0.1, 0], ease: lin }, { k: 1, pos: [-0.6, 0.75, 2.4], look: [0.15, 0.05, 0], roll: -0.04, ease: ease }]);
  },

  // 2. les volets d'acier tombent l'un après l'autre
  echapper: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0025 }, s: { size: 10, transition: 'whip', fog: ['#0c0b0d', 10, 40] } })), N = 7, W = 4.2, H = 5;
    s.add(miroir(0, 80)); const V = [];
    for (let i = 0; i < N; i++) { const z = -i * 3.2; for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(0.5, H + 0.6, 0.5), O.sombre('#26282e'), [q * (W / 2 + 0.25), (H + 0.6) / 2, z]), mesh(new THREE.BoxGeometry(0.06, H, 0.06), O.lueur(O.CUIVRE, 3), [q * (W / 2 - 0.02), H / 2, z + 0.28], false)); s.add(mesh(new THREE.BoxGeometry(W + 1, 0.6, 0.6), O.sombre('#1d1f24'), [0, H + 0.3, z])); const v = O.volet(W, H); s.add(v); V.push([v, z, 0.1 + (N - 1 - i) * 0.17]); }
    for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(0.2, H + 1, 30), O.sombre('#14151a', 0.5), [q * (W / 2 + 0.6), (H + 1) / 2, -10]));
    secousse(s, [[V[0][2] + 0.16, 0.06]]);
    s.on((t) => V.forEach(([v, z, ti]) => { const k = acc((t - ti) / 0.16), r = t - ti - 0.16; v.position.set(0, lerp(H * 1.5 + 0.3, H / 2, k) + (r > 0 ? 0.08 * Math.abs(S(r * 18)) * Math.exp(-r * 9) : 0), z); }));
    return s.cam([{ k: 0, pos: [0.4, 1.9, 6.5], look: [0, 2.2, -12], roll: -0.1 }, { k: 1, pos: [-0.3, 1.6, 2.6], look: [0, 2.4, -12], roll: 0.04, ease: ease }]);
  },

  // 3. le tapis de tri : des centaines de lettres, une s'allume
  orange: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.004, samples: 30 }, s: { size: 8, transition: 'zoom', fog: ['#0c0b0d', 12, 45] } })), t1 = at[1] - 0.1, v = 1.7, L = 34;
    s.add(miroir(-1.2, 80)); s.add(mesh(new THREE.BoxGeometry(L, 0.18, 1.6), O.sombre('#151619', 0.7), [0, 0, 0]));
    for (let i = 0; i < 70; i++) s.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 14).rotateX(PI / 2), O.acier('#8a8f98', 0.3), [-L / 2 + i * 0.5, -0.14, 0], false));
    for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(L, 0.24, 0.08), O.acier('#6c727c', 0.3), [0, 0.06, q * 0.84]), mesh(new THREE.BoxGeometry(L, 0.03, 0.03), O.lueur(O.CUIVRE, 2.5), [0, 0.2, q * 0.84], false));
    for (let i = 0; i < 12; i++) s.add(mesh(new THREE.BoxGeometry(0.16, 1.2, 0.16), O.sombre('#202228'), [-L / 2 + i * 3, -0.6, 0.9]), mesh(new THREE.BoxGeometry(0.16, 1.2, 0.16), O.sombre('#202228'), [-L / 2 + i * 3, -0.6, -0.9]));
    const tex = O.texLettre(), pa = O.papier(tex, 0.08), N = 150, sp = 0.46;
    const lw = swarm(new THREE.BoxGeometry(0.5, 0.022, 0.24), [mat.matte('#9c958a', 0.8), mat.matte('#9c958a', 0.8), mat.matte('#b9b0a2', 0.6), mat.matte('#8f877b', 0.8), mat.matte('#b9b0a2', 0.7), mat.matte('#b9b0a2', 0.7)], N, (i, t, o) => { const h = hz(i + 40), row = i % 3, x = ((Math.floor(i / 3) * sp * 3 + row * 0.5 + t * v) % (N * sp)) - N * sp / 2; o.position.set(x, 0.1 + 0.012 * (row % 2), (row - 1) * 0.46 + (h() - 0.5) * 0.1); o.rotation.set(0, (h() - 0.5) * 0.5, 0); });
    s.add(lw); tick(s, lw);
    const le = O.lettre(0.5, { tex }); le.userData.ouvre(0); s.add(le); const halo = pt(s, O.CUIVRE, 0, [0, 0.6, 0.5], 4);
    const be = beams({ n: 4, color: '#ff9a40', from: [0, 7, -2], length: 7.5, radius: 1.4, spread: 0.8, intensity: 0.1 }); s.add(be); tick(s, be);
    s.on((t) => { const k = ease((t - t1) / 0.9); le.position.set(lerp(-1.6 + t * v, 0.4, k), 0.12 + 1.15 * k, lerp(0, 0.3, k)); le.rotation.set(lerp(-PI / 2, -0.25, k), lerp(0, -0.35, k), lerp(0, 0.1, k)); le.userData.ouvre(0.85 * ease((t - t1 - 0.35) / 0.6)); halo.intensity = 7 * k; pa.emissiveIntensity = 0.08 + 0.2 * k; });
    return s.cam([{ k: 0, pos: [-4.5, 1.1, 3.2], look: [-2.6, 0.1, 0], roll: 0.06 }, { k: t1 / dur, pos: [-0.8, 1.5, 3.6], look: [-0.3, 0.3, 0], ease: lin }, { k: 1, pos: [1.2, 1.6, 2.4], look: [0.4, 1.15, 0.3], ease: ease }]);
  },

  // 4. la box et le téléphone, un câble de cuivre, une impulsion
  combo: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0045 }, s: { size: 5, transition: 'flash' } })), t1 = at[1];
    s.add(miroir()); const r = O.routeur(); r.position.x = -1.3; s.add(r); tick(s, r);
    const ph = phone({ color: '#3a3d45', colors: ['#120a04', '#c45a12', '#2a1206'] }), K = 5.5; ph.scale.setScalar(K); ph.position.set(1.35, ph.userData.h * K / 2 + 0.25, -0.3); ph.rotation.y = -0.35; s.add(ph); tick(s, ph);
    s.add(mesh(slab(1.4, 0.25, 0.8, 0.05), O.sombre('#1e2026'), [1.35, 0.125, -0.3]));
    const cu = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.3, 0.35, -1.0), new THREE.Vector3(-0.4, 0.05, -1.6), new THREE.Vector3(0.8, 0.05, -1.3), new THREE.Vector3(1.35, 0.2, -0.75)]);
    s.add(mesh(new THREE.TubeGeometry(cu, 80, 0.06, 14), new THREE.MeshPhysicalMaterial({ color: '#c46a28', metalness: 0.8, roughness: 0.25 })));
    const im = mesh(new THREE.SphereGeometry(0.11, 18, 14), O.lueur('#ffb060', 9), [0, 0, 0], false), il = pt(s, O.CUIVRE, 4, [0, 0, 0], 3); s.add(im);
    s.on((t) => { const u = ((t * 0.9) % 1), p = cu.getPointAt(u); im.position.copy(p); il.position.copy(p); il.intensity = 3 + 6 * Math.exp(-Math.abs(t - t1) * 4); r.rotation.y = 0.25 + 0.04 * S(t * 2); });
    return s.cam([{ k: 0, pos: [-4.6, 2.6, 6.6], look: [0, 0.8, -0.5], roll: -0.08 }, { k: 1, pos: [3.4, 1.9, 7.2], look: [0, 0.9, -0.5], roll: 0.05, ease: doux }]);
  },

  // 5. trois pièces tombent sur le comptoir de pierre
  trois: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0075 }, s: { size: 2, transition: 'cut' } })), P = [];
    s.add(mesh(new THREE.BoxGeometry(8, 0.8, 3), O.pierre(), [0, -0.4, 0])); s.add(miroir(-0.8));
    for (let i = 0; i < 3; i++) { const p = O.piece(0.3, 0.07); s.add(p); P.push([p, 0.08 + i * 0.42, (i - 1) * 0.72]); }
    pt(s, O.CUIVRE, 5, [0.5, 1.2, 1.2], 6);
    s.on((t) => P.forEach(([p, ti, x], i) => { const q = t - ti - 0.22; p.position.set(x, q < 0 ? lerp(3, 0.035, acc((t - ti) / 0.22)) : 0.035 + 0.25 * rebond(q * 1.8), 0.1 * i - 0.1); p.rotation.set(q < 0 ? 0.6 : 0.5 * Math.exp(-q * 4) * S(q * 25), i * 0.7, 0); p.visible = t > ti; }));
    return s.cam([{ k: 0, pos: [1.3, 0.7, 3.9], look: [0, 0.15, 0], roll: 0.05 }, { k: 1, pos: [-0.9, 1.1, 3.4], look: [0, 0.1, 0], roll: -0.03, ease: lin }]);
  },

  // 6. PLAN-CHOC : février tombe, puis 36 pièces pulvérisent la box
  choc: async (at, subs, dur) => {
    const s = await scene(noir({ b: { samples: 28, apertureRel: 0.003 }, s: { size: 8, transition: 'whip', fog: ['#0c0b0d', 18, 60] } })), tI = at[1] + 0.32, tS = tI - 0.5, T = ralenti([[tI + 0.05, 1], [tI + 1.3, 0.3], [99, 0.7]]);
    s.add(miroir(0, 90)); const r = O.routeur(); s.add(r); tick(s, r);
    const ca = O.calendrier('FÉVRIER', '2027', { w: 2.2, h: 2.75 }); s.add(ca); tick(s, ca);
    const { w, h, d } = O.BOX, nx = 6, ny = 2, nz = 4, bw = w / nx, bh = h / ny, bd = d / nz, co = [], M = [], lq = O.laque('#121318', 0.2), lu = O.lueur(O.CUIVRE, 4);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { const hh = hz(i * 31 + j * 7 + k * 101 + 5), x = -w / 2 + bw * (i + 0.5), y = 0.06 + bh * (j + 0.5), z = -d / 2 + bd * (k + 0.5); co.push({ half: [bw / 2 * 0.98, bh / 2 * 0.98, bd / 2 * 0.98], pos: [x, y, z], vel: [x * 2.2 + (hh() - 0.5) * 2, 1.5 + hh() * 3, z * 2.2 + (hh() - 0.5) * 2 + 1], spin: [hh() * 6 - 3, hh() * 6 - 3, hh() * 6 - 3], born: 0.5, densite: 0.6 }); M.push(mesh(new THREE.BoxGeometry(bw * 0.98, bh * 0.98, bd * 0.98), j === 1 && k === nz - 1 && i % 2 ? [lq, lq, lq, lq, lu, lq] : lq)); }
    const NC = 36, R = 0.42, E = 0.1, pg = O.pieceGeo(R, E), pts = O.coinPoints(R, E), nb = co.length;
    for (let i = 0; i < NC; i++) { const hh = hz(i * 17 + 900); co.push({ points: pts, pos: [(hh() - 0.5) * 2.8, 7.4 + hh() * 0.6, (hh() - 0.5) * 1.8], vel: [0, -11, 0], spin: [hh() * 4 - 2, hh() * 4 - 2, hh() * 4 - 2], born: (i / NC) * 0.95, densite: 4, rebond: 0.35 }); const m = new THREE.Mesh(pg.geometry, pg.materials); m.castShadow = m.receiveShadow = true; M.push(m); }
    M.forEach((m) => s.add(m)); const sim = await simule({ corps: co, dur: 2.4, step: 180 });
    const et = etinc(260, [0, 0.7, 0.4], tI, { T, v: 9, l: 0.9, taille: 0.09, color: '#ffb060' }), po = poussiere(new THREE.SphereGeometry(0.4, 10, 8), mat.matte('#4a4744'), 70, [0, 0.05, 0], tI, { T, v: 12, s: 0.5 }), de = dust({ n: 90, box: [8, 4, 6], at: [0, 2, 0], size: 0.025, color: '#ffc28a' }); s.add(et, po, de); tick(s, et, po);
    const fl = pt(s, '#ffa050', 0, [0, 1.4, 1.2], 14); secousse(s, [[tI, 0.22, 5], [tI + 0.5, 0.08]]);
    s.on((t) => { const q = T(t) - T(tS), b = t >= tI; r.visible = !b; M.forEach((m, i) => { const born = co[i].born; if (i < nb) { m.visible = b; if (b) sim(i, q, m); } else { m.visible = q >= born; if (m.visible) sim(i, q, m); } });
      const k = acc(t / 0.45), sw = t > 0.45 ? 0.25 * S((t - 0.45) * 7) * Math.exp(-(t - 0.45) * 2) : 0; ca.position.set(0.15, lerp(9, 3.3, k), -2.6); ca.rotation.set(0, -0.1, sw); fl.intensity = b ? 60 * Math.exp(-(t - tI) * 2.5) : 0; de.userData.update?.(t); });
    return s.cam([{ k: 0, pos: [0.6, 3.4, 3.6], look: [0.1, 3.5, -2.6], roll: 0.05 }, { k: (at[1] - 0.1) / dur, pos: [1.0, 3.2, 3.0], look: [0.1, 3.4, -2.6], ease: lin }, { k: (tI - 0.05) / dur, pos: [3.0, 2.6, 6.4], look: [0, 0.6, 0], ease: acc }, { k: (tI + 1.4) / dur, pos: [4.2, 1.6, 7.6], look: [0, 0.7, 0.3], ease: ease }, { k: 1, pos: [2.0, 2.4, 8.4], look: [0, 0.6, 0.5], ease: ease }]);
  },

  // 7. la lettre se déplie
  raison: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.005 }, s: { size: 4, transition: 'zoom' } })), le = O.lettre(2.2); s.add(le, miroir(-1.9)); pt(s, O.CUIVRE, 6, [2, 0.5, 1.8], 7);
    const de = dust({ n: 60, box: [4, 4, 3], at: [0, 0, 0.5], size: 0.012, color: '#ffd2a0' }); s.add(de);
    s.on((t) => { le.userData.ouvre(ease((t - 0.1) / 1.3)); le.rotation.set(lerp(-0.5, -0.05, ease(t / 1.6)), lerp(0.6, -0.12, ease(t / 2)), 0.04 * S(t)); le.position.y = lerp(-0.4, 0, ease(t / 1.4)); de.userData.update?.(t); });
    return s.cam([{ k: 0, pos: [0.3, 2.4, 3.4], look: [0, 0.2, 0], roll: 0.15 }, { k: 1, pos: [-1.0, 0.2, 5.6], look: [0, 0.05, 0], roll: -0.02, ease: ease }]);
  },

  // 8. « Parce que votre satisfaction est notre priorité. » : la phrase, puis la braise
  citation: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.006 }, s: { size: 3, transition: 'cut' } })), t1 = at[1] - 0.1, br = (t) => ease((t - t1) / 1.2);
    const tex = canvasTexture(1000, 1414, (g, t = 0) => O.dessinePage(g, br(t))), le = O.lettre(3, { tex }); s.add(le); le.rotation.set(-0.08, 0.18, 0); pt(s, O.CUIVRE, 5, [1.2, -1.6, 1.4], 6);
    const hl = 3 * 1.414 / 2, ys = hl - 1060 / 1414 * 2 * hl, et = etinc(240, [0, -hl, 0.05], t1 + 0.3, { v: 1.4, l: 2.4, taille: 0.025, color: '#ff9a3a', g: -0.6 }); s.add(et); tick(s, et);
    const lb = pt(s, '#ff6a10', 0, [0, -hl - 0.2, 0.5], 4);
    s.on((t) => { tex.redraw(t); lb.intensity = 9 * br(t); et.position.x = 0; });
    return s.cam([{ k: 0, pos: [-1.6, ys + 0.15, 1.5], look: [-0.9, ys, 0], roll: 0.04 }, { k: t1 / dur, pos: [0.2, ys + 0.05, 1.7], look: [0.1, ys, 0], ease: lin }, { k: 1, pos: [0.8, ys - 0.6, 3.3], look: [0.2, ys - 0.5, 0], roll: -0.03, ease: ease }]);
  },

  // 9. la porte du coffre claque
  refus: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.003 }, s: { size: 6, transition: 'flash' } })), t0 = 0.5, Rr = 2.2;
    const sh = new THREE.Shape(); sh.moveTo(-8, -1); sh.lineTo(8, -1); sh.lineTo(8, 9); sh.lineTo(-8, 9); sh.closePath(); const ho = new THREE.Path(); ho.absarc(0, 2.6, Rr + 0.05, 0, PI * 2, true); sh.holes.push(ho);
    s.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false, curveSegments: 64 }).translate(0, 0, -0.8), O.sombre('#2a2c33', 0.45)), mesh(new THREE.TorusGeometry(Rr + 0.12, 0.14, 16, 96), O.acier('#9ea5b0', 0.25), [0, 2.6, 0.05]));
    s.add(mesh(new THREE.PlaneGeometry(30, 20), O.lueur('#ff7a18', 0.6), [0, 3, -6], false), miroir(-1, 80));
    const piv = new THREE.Group(); piv.position.set(-Rr, 2.6, 0.32); s.add(piv); const po = new THREE.Group(); po.position.x = Rr; piv.add(po);
    po.add(mesh(new THREE.CylinderGeometry(Rr - 0.04, Rr - 0.04, 0.55, 96).rotateX(PI / 2), O.acier('#7c838e', 0.28)));
    for (let i = 1; i < 4; i++) po.add(mesh(new THREE.TorusGeometry(Rr * i / 4.4, 0.04, 10, 96), O.acier('#a8afb9', 0.22), [0, 0, 0.29]));
    const ro = new THREE.Group(); ro.position.z = 0.45; ro.add(mesh(new THREE.TorusGeometry(0.75, 0.07, 14, 64), O.acier('#c9a26a', 0.22, 0.9))); for (let i = 0; i < 3; i++) { const b = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12), O.acier('#c9a26a', 0.22, 0.9)); b.rotation.z = i * PI / 3; ro.add(b); } ro.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 24).rotateX(PI / 2), O.acier('#c9a26a', 0.22, 0.9))); po.add(ro);
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; po.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 16).rotateX(PI / 2), O.acier('#d0d5dc', 0.2), [C(a) * (Rr - 0.25), S(a) * (Rr - 0.25), 0.3])); }
    const et = etinc(120, [Rr, 2.6, 0.4], t0, { v: 5, l: 0.5, taille: 0.05, color: '#ffc080' }); s.add(et); tick(s, et); secousse(s, [[t0, 0.18, 6]]);
    s.on((t) => { const k = acc(t / t0), r = t - t0; piv.rotation.y = t < t0 ? lerp(-1.9, 0, k) : 0.02 * S(r * 30) * Math.exp(-r * 8); ro.rotation.z = -2.4 * ease((t - at[1]) / 0.8); });
    return s.cam([{ k: 0, pos: [1.6, 2.3, 7.0], look: [0, 2.6, 0], roll: 0.06 }, { k: t0 / dur, pos: [1.2, 2.4, 7.4], look: [0, 2.6, 0], ease: lin }, { k: 1, pos: [-1.4, 2.0, 9.6], look: [0, 2.5, 0], roll: -0.05, ease: ease }]);
  },

  // 10. trois pièces reviennent en roulant
  geste: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.004 }, s: { size: 5, transition: 'whip', fog: ['#0c0b0d', 10, 30] } })), t1 = at[1] - 0.4, P = [];
    s.add(mesh(new THREE.BoxGeometry(2.6, 0.8, 22), O.pierre(), [0, -0.4, -8]), miroir(-0.8, 80));
    const le = O.lettre(0.9); le.rotation.set(-PI / 2, 0, 0.2); le.position.set(-0.2, 0.012, 0.6); s.add(le);
    for (let i = 0; i < 3; i++) { const p = O.piece(0.3, 0.07); s.add(p); P.push(p); }
    const ch = pt(s, '#ffa050', 0, [0, 1.5, 1], 8);
    s.on((t) => { ch.intensity = 9 * ease((t - t1) / 2); P.forEach((p, i) => { const ta = t1 + i * 0.3, D = 9 + i * 0.6, ar = 1.7, u = clamp((t - ta) / ar), z = lerp(-D, -0.1 + i * 0.05, ease(u)), x = (i - 1) * 0.55 + (i - 1) * 0.15 * u; const f = clamp((t - ta - ar) / 0.5);
      p.visible = t > ta; p.position.set(x, 0.3 * (1 - f) + 0.035 * f, z); p.rotation.order = 'ZYX'; p.rotation.set(0, -(z + D) / 0.3, PI / 2 * (1 - ease(f)) + 0.08 * S(t * 8) * (1 - f)); }); });
    return s.cam([{ k: 0, pos: [1.4, 0.7, 3.2], look: [-0.1, 0.05, 0.3], roll: 0.06 }, { k: t1 / dur, pos: [1.0, 0.9, 3.0], look: [0, 0.1, -2], ease: lin }, { k: 1, pos: [-0.5, 0.7, 2.6], look: [0, 0.1, -0.2], roll: -0.03, ease: ease }]);
  },

  // 11. quatre mois s'allument en vert
  loi: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.003 }, s: { size: 8, transition: 'zoom', rim: { pos: [1.2, 0.5, -1], color: '#39e07a', intensity: 2 } } })), t1 = at[1] - 0.1, P = [];
    s.add(miroir(0, 80));
    for (let i = 0; i < 4; i++) { const c = O.calendrier('MOIS', String(i + 1), { w: 1.8, h: 2.25, accent: '#d8d0c4', allume: (t) => ease((t - t1 - i * 0.32) / 0.25) }); c.position.set((i - 1.5) * 2.15, 2.6, 0); c.rotation.y = (1.5 - i) * 0.06; for (const x of [-0.6, 0.6]) c.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 4, 6), O.acier('#9aa0aa', 0.3), [x, 3.1, 0], false)); s.add(c); tick(s, c); P.push(c); }
    const L = P.map((c, i) => pt(s, O.VERT, 0, [(i - 1.5) * 2.15, 2.6, 1.4], 5));
    s.on((t) => { P.forEach((c, i) => { const k = ease((t - t1 - i * 0.32) / 0.25); L[i].intensity = 7 * k; c.position.y = 2.6 + 0.06 * S(t * 2 + i); c.rotation.z = 0.03 * S(t * 1.6 + i * 1.3); }); });
    const be = beams({ n: 4, color: '#39e07a', from: [0, 8, -1], length: 8, radius: 1.6, spread: 1, intensity: 0.07 }); s.add(be); tick(s, be);
    return s.cam([{ k: 0, pos: [-3.8, 2.4, 4.6], look: [-3.0, 2.6, 0], roll: -0.06 }, { k: t1 / dur, pos: [-2.4, 2.4, 6.2], look: [-1.6, 2.6, 0], ease: lin }, { k: 1, pos: [1.4, 2.2, 11.5], look: [0.2, 2.5, 0], ease: ease }]);
  },

  // 12. la porte s'ouvre, la lettre s'envole dans la lumière
  cta: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.003 }, s: { size: 8, transition: 'whip' } })), t0 = at[1] - 0.45;
    s.add(miroir(0, 80)); const sh = new THREE.Shape(); sh.moveTo(-10, 0); sh.lineTo(10, 0); sh.lineTo(10, 10); sh.lineTo(-10, 10); sh.closePath(); const ho = new THREE.Path(); ho.moveTo(-1.2, 0.01); ho.lineTo(1.2, 0.01); ho.lineTo(1.2, 4.4); ho.lineTo(-1.2, 4.4); ho.closePath(); sh.holes.push(ho);
    s.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }).translate(0, 0, -0.6), O.sombre('#1f2127', 0.5)));
    const po = O.porte(2.4, 4.4, O.gravure('LA NOTIF')); s.add(po); s.add(mesh(new THREE.PlaneGeometry(14, 12), mat.light('#cfeedd', 0.9), [0, 5, -4], false)); pt(s, '#c8ffd8', 0, [0, 2.2, -1.5], 20);
    const lu = pt(s, '#d2ffe0', 0, [0, 2.2, 1.2], 16), be = beams({ n: 5, color: '#9dffc0', from: [0, 4.3, -0.4], length: 7, radius: 1.1, spread: 0.6, intensity: 0.0 }); be.rotation.x = -1.2; s.add(be); tick(s, be);
    const le = O.lettre(1.1); le.userData.ouvre(0); s.add(le);
    s.on((t) => { const k = ease((t - t0) / 1.1); po.userData.ouvre(k); lu.intensity = 5 * k; be.children.forEach((c) => (c.material.uniforms.power.value = 0.06 * k)); const u = clamp((t - t0 + 0.5) / 2.4); le.visible = u > 0; le.position.set(lerp(1.4, 0, u) + 0.2 * S(t * 3), lerp(0.9, 2.3, u) + 0.4 * S(u * PI), lerp(7.5, -3.5, ease(u))); le.rotation.set(-0.5 + 0.4 * S(t * 2), 0.6 * S(t * 1.5), 0.3 * S(t * 2)); });
    return s.cam([{ k: 0, pos: [2.6, 1.4, 12.5], look: [0, 2.3, 0], roll: 0.08 }, { k: 1, pos: [0.3, 1.9, 8.4], look: [0, 2.3, 0], roll: 0, ease: doux }]);
  },
};
