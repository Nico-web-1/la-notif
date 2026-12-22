// « La carte fantôme » : voir storyboard.md.
import { THREE, mat, mesh, slab, sign, mirrorFloor, clamp, lerp, dust } from '/engine/studio/index.js';
import { beams, swarm } from '/engine/studio/fx.js';
import { simule } from '/engine/studio/corps.js';
import { scene, ralenti, secousse, etinc, poussiere, rebond, lin, hz } from '/engine/studio/outils.js';
import * as O from './objets.js';

const S = Math.sin, C = Math.cos, PI = Math.PI;
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3), acc = (x) => clamp(x) ** 2.4, doux = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const noir = (o = {}) => ({ beauty: { samples: 26, apertureRel: 0.0035, sunSize: 0.2, gloss: 0.004, shutter: 0.3, ...o.b }, sky: { color: '#cfd8ea', intensity: 0.45 }, light: O.env(o.c), env: 0.9,
  bg: ['#08090c', '#14151a', o.c ? 'rgba(190,215,255,.16)' : 'rgba(255,40,25,.17)'], size: 5, lift: 220, transition: 'cut', sun: { pos: [-0.9, 1.5, 1.2], color: '#f6f8ff', intensity: 3 }, rim: { pos: [1.2, 0.5, -1], color: o.c ?? O.ROUGE, intensity: 3 },
  exposure: 1.12, bloom: [0.16, 0.4, 0.95], vignette: 0.4, saturation: 0.98, sharpen: 0.35, ...o.s });
const tick = (s, ...l) => s.fin.push(...l);
const pt = (s, c, i, p, d = 20) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(...p); s.add(l); return l; };
const miroir = (y = 0, size = 60) => mirrorFloor({ size, tint: '#0a0b0e', reflect: 0.32, y });
const pouss = (n, at, t0, o) => poussiere(new THREE.SphereGeometry(0.2, 10, 8), mat.matte('#2b2c30'), n, at, t0, o);

export const scenes = {
  // 1. la carte claque dans le porte-cartes ; son double rouge s'en détache
  hook: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.005 }, s: { size: 3.5 } })), t0 = 0.3, t1 = 0.62;
    const po = O.porteCartes(), c = O.carte(), f = O.fantome(1.3); s.add(miroir(), po, c, f); const l = pt(s, O.ROUGE, 0, [-4.5, 3.4, 2.4], 16);
    const et = etinc(140, [0, 1.25, 0.2], t0, { v: 4, l: 0.6, taille: 0.04, color: '#ffd0c0' }), pp = pouss(20, [0, 0.03, 0.2], t0, { v: 5, s: 0.16, d: 0.5 }); s.add(et, pp); tick(s, et, pp); secousse(s, [[t0, 0.07, 7]]);
    s.on((t) => { const k = acc((t + 0.08) / (t0 + 0.08)), q = t - t0; c.position.set(0, t < t0 ? lerp(5.2, 1.5, k) : 1.5 + 0.1 * rebond(q * 1.6), 0); c.rotation.z = t < t0 ? lerp(0.35, 0, k) : 0; po.rotation.x = q > 0 ? 0.03 * S(q * 26) * Math.exp(-q * 7) : 0;
      const u = ease((t - t1) / 1.0); f.visible = t > t1; f.position.set(0.12 * u, 1.5 + 1.55 * u, 0.06 + 0.75 * u); f.rotation.set(-0.12 * u, 0.22 * u, -0.05 * u); f.userData.mat.opacity = clamp((t - t1) / 0.12) * 0.95; l.intensity = 45 * u; });
    return s.cam([{ k: 0, pos: [4.4, 1.6, 11.2], look: [0, 1.9, 0], roll: 0.09 }, { k: t0 / dur, pos: [3.4, 1.5, 10.6], look: [0, 1.75, 0], ease: lin }, { k: 1, pos: [-2.2, 2.6, 13.6], look: [0.05, 2.0, 0], roll: -0.04, ease: ease }]);
  },

  // 2. le double percute l'écran du téléphone
  escroc: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0028, samples: 30 }, s: { size: 6, transition: 'whip', fog: ['#0a0a0d', 16, 60] } })), t0 = 0.62, k = (t) => clamp((t - t0) / 0.1);
    s.add(miroir(0, 90)); const p = O.tel(27, O.ecranVole(k)); p.position.set(0, p.userData.h / 2 + 0.1, 0); s.add(p); tick(s, p);
    const f = O.fantome(1.5); s.add(f); const l = pt(s, O.ROUGE, 0, [-6, 3.4, 3.5], 24), et = etinc(260, [0, 2.75, 0.3], t0, { v: 7, l: 0.8, taille: 0.06, color: '#ff5a40' }); s.add(et); tick(s, et); secousse(s, [[t0, 0.12, 6]]);
    const A = [0, 1, 2].map((i) => { const m = mesh(new THREE.TorusGeometry(1, 0.012, 8, 90), new THREE.MeshBasicMaterial({ color: O.ROUGE, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 2.75, 0.2 + i * 0.1], false); s.add(m); return m; });
    for (let i = 0; i < 9; i++) for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(0.7, 9, 0.7), O.sombre('#1c1e24'), [q * (4 + i * 0.35), 4.5, -3 - i * 3]));
    s.on((t) => { const u = clamp(t / t0), v = acc(u); f.visible = t < t0 + 0.05; f.position.set(lerp(-0.5, 0, u), lerp(3.6, 2.98, u), lerp(11, 0.2, 0.3 * u + 0.7 * v)); f.rotation.set(lerp(-0.7, 0, u), lerp(0.6, 0, u), lerp(1.2, 0, u)); f.scale.setScalar(lerp(1, 0.58, v)); l.intensity = t < t0 ? 25 : 70 + 160 * Math.exp(-(t - t0) * 6);
      A.forEach((m, i) => { const q = (t - t0 - i * 0.09) / 0.7; m.visible = q > 0 && q < 1; m.scale.setScalar(0.5 + 5 * ease(q)); m.material.opacity = 1 - clamp(q); }); p.rotation.x = t > t0 ? -0.05 * Math.exp(-(t - t0) * 5) * C((t - t0) * 16) : 0; });
    return s.cam([{ k: 0, pos: [1.8, 3.3, 14.5], look: [0, 2.7, 0], roll: -0.1 }, { k: t0 / dur, pos: [1.2, 2.2, 10.5], look: [0, 2.6, 0], ease: lin }, { k: 1, pos: [-1.6, 1.5, 9.2], look: [0, 2.6, 0], roll: 0.06, ease: ease }]);
  },

  // 3. le colis file, la grille s'abat
  colis: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0025 }, s: { size: 8, transition: 'zoom', fog: ['#0a0a0d', 14, 46] } })), t0 = 1.42;
    s.add(miroir(-1.2, 90), mesh(new THREE.BoxGeometry(2.8, 0.2, 40), O.sombre('#14151a', 0.7), [0, -0.1, -16]));
    for (let i = 0; i < 60; i++) s.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.7, 14).rotateZ(PI / 2), O.acier('#7f8792', 0.3), [0, 0, 3 - i * 0.6], false));
    for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(0.12, 0.4, 40), O.acier('#5e6570', 0.3), [q * 1.45, 0.06, -16]));
    for (let i = 0; i < 9; i++) { const z = -i * 4 - 1; for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(0.4, 6.4, 0.4), O.sombre('#23262d'), [q * 2.3, 2, z]), mesh(new THREE.BoxGeometry(0.05, 4.6, 0.05), O.lueur('#cfe0ff', 1.6), [q * 2.08, 2.2, z + 0.2], false)); s.add(mesh(new THREE.BoxGeometry(5, 0.4, 0.4), O.sombre('#23262d'), [0, 5.2, z])); }
    const co = O.colis(2.2, 1.6, 1.6); s.add(co); const G = new THREE.Group(); for (let i = 0; i < 7; i++) G.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 3.4, 18), O.acier('#a7aeb9', 0.22), [(i - 3) * 0.56, 1.7, 0])); for (const y of [0.35, 1.9, 3.3]) G.add(mesh(new THREE.BoxGeometry(3.9, 0.16, 0.16), O.acier('#8d949f', 0.26), [0, y, 0])); s.add(G);
    const en = sign(3.5, 0.95, (g, t, w, h) => { const a = t > t0 ? (S(t * 40) > -0.6 || t > t0 + 0.3 ? 1 : 0.2) : 0.08; g.fillStyle = '#0c0304'; g.fillRect(0, 0, w, h); g.globalAlpha = a; g.fillStyle = '#ff4030'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 122px M'; g.fillText('BLOQUÉ', w / 2, h * 0.54, w * 0.9); g.globalAlpha = 1; }, { lit: 1.5, depth: 0.2 }); en.position.set(0, 3.3, 0.3); s.add(en); tick(s, en);
    const l = pt(s, O.ROUGE, 0, [-4.5, 3.6, 3.5], 18), et = etinc(150, [0, 0.15, 0], t0, { v: 5, l: 0.6, taille: 0.05, color: '#ffc8b0' }); s.add(et); tick(s, et); secousse(s, [[t0, 0.13, 6]]);
    s.on((t) => { const u = clamp(t / (t0 + 0.05)); co.position.set(0, 0.1, lerp(-24, -1.05, 1 - (1 - u) ** 1.35) - (t > t0 + 0.05 ? 0.22 * ease((t - t0 - 0.05) / 0.25) : 0)); co.rotation.set(0, 0.03 * S(t * 9), 0.012 * S(t * 37)); G.position.y = t < t0 ? lerp(5.4, 0.05, acc((t - t0 + 0.26) / 0.26)) : 0.05 + 0.12 * rebond((t - t0) * 1.6); l.intensity = t > t0 ? 80 : 0; });
    return s.cam([{ k: 0, pos: [0.9, 1.0, -8.5], look: [0, 1.1, -20], roll: 0.12 }, { k: (t0 - 0.1) / dur, pos: [0.9, 2.3, 12.4], look: [0, 1.68, 0], ease: (x) => doux(x) }, { k: 1, pos: [-1.5, 1.9, 13.8], look: [0, 1.68, 0], roll: -0.04, ease: ease }]);
  },

  // 4. les chiffres en relief rougeoient, un à un
  carte: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.011, samples: 30 }, s: { size: 2, transition: 'cut' } })), t0 = 0.35, pas = 0.088;
    const c = O.carte({ allume: (i, t) => clamp((t - t0 - i * pas) / 0.05) }); c.rotation.x = -PI / 2; s.add(c, miroir(-0.6)); tick(s, c); const l = pt(s, O.ROUGE, 0, [0, 0.4, 0.5], 3);
    const X = (i) => (142 + i * 76 + Math.floor(i / 4) * 24) / 1500 * O.CW - O.CW / 2;
    s.on((t) => { const i = clamp((t - t0) / pas, 0, 15); l.position.set(X(0) + (X(15) - X(0)) * i / 15, 0.28, 0.35); l.intensity = 0; });
    return s.cam([{ k: 0, pos: [-1.7, 0.75, 2.5], look: [-1.0, 0, 0.1], roll: 0.16 }, { k: 0.5, pos: [-0.5, 1.0, 2.6], look: [-0.15, 0.02, 0.18], ease: lin }, { k: 1, pos: [0.9, 4.2, 6.6], look: [0.15, 0, 0.12], roll: -0.12, ease: lin }]);
  },

  // 5. le faux appel de la banque
  appel: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.004 }, s: { size: 4, transition: 'whip' } })), t1 = 1.15;
    const p = O.tel(20, (g, t, w, h) => { g.fillStyle = '#0a0d13'; g.fillRect(0, 0, w, h); const br = t > t1 && t < t1 + 0.22, faux = t > t1 + 0.12; if (faux) { g.fillStyle = '#250504'; g.fillRect(0, 0, w, h); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = faux ? '#ff5a48' : '#eaf1fb'; g.font = '900 92px M'; const dx = br ? 26 * S(t * 300) : 0;
      if (faux) g.fillText('INCONNU', w / 2 + dx, 300, 470); else { g.fillText('VOTRE', w / 2 + dx, 250, 470); g.fillText('BANQUE', w / 2 - dx, 350, 470); } g.font = '700 46px M'; g.fillStyle = faux ? '#ff9a8e' : '#8fa0b8'; g.fillText('appel entrant', w / 2, 455);
      for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; g.strokeStyle = faux ? `rgba(255,70,50,${1 - u})` : `rgba(200,220,255,${1 - u})`; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, 760, 70 + u * 180, 0, 7); g.stroke(); } g.fillStyle = faux ? '#ff4030' : '#dfe9f7'; g.beginPath(); g.arc(w / 2, 760, 66, 0, 7); g.fill(); });
    p.rotation.x = -PI / 2; p.position.y = 0.1; const G = new THREE.Group(); G.add(p); s.add(G, mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.5, 90), O.pierre(), [0, -0.25, 0]), miroir(-0.5)); tick(s, p);
    const A = Array.from({ length: 5 }, () => { const m = mesh(new THREE.TorusGeometry(1, 0.012, 8, 100).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0.02, 0], false); s.add(m); return m; });
    const R = 90, bi = swarm(new THREE.SphereGeometry(0.035, 14, 10), O.acier('#c4cad4', 0.2), R, (i, t, o) => { const h = hz(i + 11), a = h() * 6.28, r = 1.75 + h() * 1.5, v = Math.abs(S(t * 21 + h() * 6)); o.position.set(C(a) * r, 0.035 + 0.16 * v * h(), S(a) * r); }); s.add(bi); tick(s, bi); const l = pt(s, O.ROUGE, 0, [-4, 2.4, -2.5], 14);
    s.on((t) => { G.position.set(0.02 * S(t * 130), 0, 0.02 * S(t * 117)); G.rotation.y = 0.12 + 0.012 * S(t * 141); l.intensity = t > t1 + 0.12 ? 45 : 0; A.forEach((m, i) => { const u = (t * 1.4 + i / 5) % 1; m.scale.set(0.8 + u * 2.6, 1, 0.8 + u * 2.6); m.material.opacity = (1 - u) * 0.8; m.material.color.set(t > t1 + 0.12 ? O.ROUGE : '#cfe0ff'); }); });
    return s.cam([{ k: 0, pos: [3.6, 3.4, 6.0], look: [0, 0.1, 0], roll: 0.18 }, { k: t1 / dur, pos: [0.7, 5.4, 4.6], look: [0, 0.1, -0.1], ease: doux }, { k: 1, pos: [0.0, 5.2, 3.0], look: [0, 0.1, -0.35], roll: -0.05, ease: ease }]);
  },

  // 6. « paiement suspect », puis six dalles s'écrasent
  code: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0025 }, s: { size: 7, transition: 'flash', fog: ['#0a0a0d', 22, 60] } })), t1 = at[1] - 0.05, D = '481027'.split(''), V = [];
    s.add(miroir(0, 90)); const pa = sign(3.4, 1.5, (g, t, w, h) => { g.fillStyle = '#120405'; g.fillRect(0, 0, w, h); g.fillStyle = S(t * 9) > -0.3 ? '#ff4a38' : '#a02018'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 108px M'; g.fillText('PAIEMENT', w / 2, h * 0.32, w * 0.9); g.fillText('SUSPECT', w / 2, h * 0.7, w * 0.9); }, { lit: 1.4, wires: 7, depth: 0.16 }); const P = new THREE.Group(); P.position.set(0, 12, -1.5); pa.position.y = -4.6; P.add(pa); s.add(P); tick(s, pa);
    D.forEach((c, i) => { const d = O.dalle(c, null, { w: 0.9, h: 2.5 }), ti = t1 + i * 0.3; s.add(d); const e = etinc(40, [(i - 2.5) * 0.95, 0.05, 0.2], ti, { v: 4, l: 0.45, taille: 0.045, color: '#ff8a70' }), q = pouss(8, [(i - 2.5) * 0.95, 0.03, 0.2], ti, { v: 3.4, s: 0.16, d: 0.45 }); s.add(e, q); tick(s, e, q); V.push([d, ti, i]); }); secousse(s, V.map(([, ti]) => [ti, 0.05, 9])); const l = pt(s, O.ROUGE, 0, [-6, 2.4, 4], 24);
    s.on((t) => { P.rotation.z = 0.12 * S(t * 3.2 + 1); let n = 0; V.forEach(([d, ti, i]) => { const q = t - ti; n += clamp(q / 0.1); d.visible = q > -0.2; d.position.set((i - 2.5) * 0.95, q < 0 ? lerp(0, 7, clamp(-q / 0.2) ** 0.6) : 0.08 * rebond(q * 1.8), 0); d.userData.lum(q > 0 ? 2 + 3 * Math.exp(-q * 6) : 0.2, 0); }); l.intensity = 14 * n; });
    return s.cam([{ k: 0, pos: [-3.2, 6.2, 11], look: [0, 7.3, -1.5], roll: -0.1 }, { k: (t1 - 0.3) / dur, pos: [-1.0, 6.7, 13], look: [0, 7.2, -1.5], ease: lin }, { k: (t1 + 0.15) / dur, pos: [-5.2, 1.0, 10], look: [-1.6, 1.3, 0], roll: 0.08, ease: doux }, { k: (t1 + 1.7) / dur, pos: [3.6, 1.7, 21.5], look: [0, 1.35, 0], ease: lin }, { k: 1, pos: [0.6, 1.4, 24], look: [0, 1.3, 0], ease: ease }]);
  },

  // 7. PLAN-CHOC : dominos, la carte vole en éclats, les éclats se recomposent dans le téléphone
  choc: async (at, subs, dur) => {
    const s = await scene(noir({ b: { samples: 28, apertureRel: 0.0022 }, s: { size: 9, fog: ['#0a0a0d', 20, 70] } })), tI = 1.38, tV = 2.2, T = ralenti([[tI + 0.06, 1], [tV + 0.3, 0.32], [99, 0.6]]), H = 2.1, N = 6, zC = -1.2, zi = (i) => zC + 1.55 + (N - 1 - i) * 1.35;
    s.add(miroir(0, 100)); const V = '481027'.split('').map((c, i) => { const d = O.dalle(c, null, { w: 1.5 }), g = new THREE.Group(); d.position.z = 0.15; g.add(d); g.position.set(0, 0, zi(i) - 0.15); s.add(g); return g; }), ts = (i) => 0.02 + i * 0.18;
    const c = O.carte(); c.position.set(0, O.CH / 2 + 0.55, zC); s.add(c); const so = mesh(slab(2, 0.55, 0.7, 0.04), O.pierre(), [0, 0.275, zC]); s.add(so);
    const L = O.eclats(), mf = O.matFace({ emissive: new THREE.Color(O.ROUGE), emissiveIntensity: 0 }), mc = new THREE.MeshPhysicalMaterial({ color: '#5a606c', metalness: 0.6, roughness: 0.25, emissive: O.ROUGE, emissiveIntensity: 0 });
    const M = L.map((e) => { const m = mesh(e.geo, [mf, mc]); s.add(m); return m; }), y0 = O.CH / 2 + 0.55;
    const sim = await simule({ corps: L.map((e, i) => { const h = hz(i + 60); return { points: e.pts, pos: [e.c[0], e.c[1] + y0, zC], vel: [e.c[0] * 3.2 + (h() - 0.5) * 3, 1.5 + h() * 5 + e.c[1], -3 + h() * 8.5], spin: [h() * 16 - 8, h() * 16 - 8, h() * 16 - 8], born: 0, rebond: 0.3 }; }), dur: 2, step: 180 });
    const K = 30, k2 = (t) => clamp((t - tV - 0.95) / 0.12), p = O.tel(K, O.ecranVole(k2, (t) => (t > tV + 1.05 ? 'AJOUTÉE' : ''))), ph = p.userData.h, zP = -7.5; p.position.set(0, ph / 2 + 0.1, zP); s.add(p); tick(s, p);
    const sc = 480 / 540 * p.userData.w * 0.94 / O.CW, yT = p.position.y + ph * 0.5 - (451 / 1170) * ph;
    const et = etinc(260, [0, y0, zC], tI, { T, v: 9, l: 0.9, taille: 0.07, color: '#ff8068' }), po = pouss(46, [0, 0.05, zC], tI, { T, v: 9, s: 0.34 }); s.add(et, po); tick(s, et, po); const fl = pt(s, '#ff6a50', 0, [0, 2, zC + 1.6], 14), lp = pt(s, O.ROUGE, 0, [-6, yT, zP + 4], 24); secousse(s, [[tI, 0.2, 5], [tV + 0.95, 0.09]]);
    const o = new THREE.Object3D(), cib = new THREE.Vector3(), q0 = new THREE.Quaternion();
    s.on((t) => { V.forEach((g, i) => { const last = i === N - 1, d = last ? 0.36 : 0.42, u = (t - ts(i)) / d; g.rotation.x = -(last ? 0.92 + 0.62 * ease((t - tI) / 0.5) * (t > tI ? 1 : 0) : 0.88 + 0.1 * ease((t - ts(i) - d) / 0.5)) * clamp(u) ** 2.1; });
      const b = t >= tI, r = clamp((t - tI) / 0.7); c.visible = !b; mf.emissiveIntensity = 0.9 * r; mc.emissiveIntensity = 1.6 * r;
      M.forEach((m, i) => { m.visible = b && k2(t) < 1; if (!b) return; const h = hz(i + 300)(), t2 = tV + h * 0.3, u = doux((t - t2) / 0.65); sim(i, T(Math.min(t, t2 + 0.3)) - T(tI), o); cib.set(L[i].c[0] * sc, yT + L[i].c[1] * sc, zP + 0.16); m.position.lerpVectors(o.position, cib, u); m.position.y += 1.6 * S(u * PI) * (0.4 + h); m.quaternion.copy(o.quaternion).slerp(q0, u); m.scale.setScalar(lerp(1, sc, u)); });
      fl.intensity = b ? 60 * Math.exp(-(t - tI) * 3) : 0; lp.intensity = 90 * clamp((t - tV - 0.4) / 0.5); });
    return s.cam([{ k: 0, pos: [6.8, 4.6, 14.5], look: [0, 1.0, 5.5], roll: 0.1 }, { k: (tI - 0.05) / dur, pos: [5.6, 2.8, 8.4], look: [0, 1.35, -0.6], ease: lin }, { k: (tV + 0.05) / dur, pos: [3.6, 3.4, 9.6], look: [0, 1.9, -1.4], roll: -0.05, ease: ease }, { k: (tV + 1.0) / dur, pos: [-0.8, 2.3, 4.2], look: [0, 2.7, -7.5], ease: doux }, { k: 1, pos: [-0.4, 2.5, 2.6], look: [0, 2.75, -7.5], ease: ease }]);
  },

  // 8. le téléphone survole les terminaux, qui acceptent tous
  paie: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0035, samples: 30 }, s: { size: 7, transition: 'whip', fog: ['#0a0a0d', 14, 40] } })), N = 6, P = 1.75, ti = (i) => 0.2 + i * 0.44;
    s.add(mesh(new THREE.BoxGeometry(40, 1, 3.4), O.pierre(), [0, -0.5, 0]), miroir(-1, 90)); const Q = [];
    for (let i = 0; i < N; i++) { const q = O.terminal((t) => ease((t - ti(i)) / 0.8)); q.rotation.x = -0.6; q.position.set((i - 1) * P, 1.0, 0); s.add(q); tick(s, q); s.add(mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.5, 40), O.sombre('#17191e'), [(i - 1) * P, 0.2, -0.15])); Q.push(pt(s, O.ROUGE, 0, [(i - 1) * P, 2.4, -1.4], 5)); }
    const p = O.tel(9.2, O.ecranVole(() => 1)); s.add(p); tick(s, p);
    for (let i = 0; i < 16; i++) s.add(mesh(new THREE.BoxGeometry(0.12, 5, 0.12), O.lueur(i % 3 ? '#5a6474' : O.ROUGE, 0.9), [-8 + i * 1.7, 2, -8], false));
    s.on((t) => { const u = (t - ti(0)) / 0.44, f = Math.floor(u), r = u - f, x = -P + (f + doux(r)) * P; p.position.set(x, 2.05 + 0.32 * S(clamp(r) * PI), 0.95); p.rotation.set(0.12, -0.2, 0.1 + 0.08 * S(t * 6)); Q.forEach((l, i) => (l.intensity = t > ti(i) ? 3 + 12 * Math.exp(-(t - ti(i)) * 5) : 0)); });
    return s.cam([{ k: 0, pos: [-4.6, 2.4, 9.2], look: [-1.4, 1.7, 0], roll: 0.1 }, { k: 0.75, pos: [4.6, 3.0, 9.6], look: [4.3, 1.7, 0], roll: -0.04, ease: lin }, { k: 1, pos: [7.4, 3.6, 11.4], look: [5.3, 1.65, 0], ease: ease }]);
  },

  // 9. AUTORISER s'enfonce ; ANNULER n'était relié à rien
  regle: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.003 }, s: { size: 6, transition: 'zoom' } })), t0 = 0.62, t1 = at[1] - 0.02;
    s.add(mesh(new THREE.BoxGeometry(16, 14, 0.6), O.sombre('#23262d', 0.45), [0, 3, -0.45]), miroir(-1.6, 60)); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) s.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 6).rotateX(PI / 2), O.acier('#9aa1ad', 0.25), [q * 2.35, 0.1 + i * 1.15, -0.12]));
    for (const q of [-1, 1]) s.add(mesh(new THREE.BoxGeometry(0.06, 14, 0.1), mat.matte('#07080a'), [q * 2.7, 3, -0.14]));
    const A = O.bouton('AUTORISER', '#ffffff'), B = O.bouton('ANNULER', '#ffffff'); A.position.set(0, 3.9, 0.1); B.position.set(0, 2.35, 0.1); const ca = O.cadre(), cb = O.cadre(); ca.position.set(0, 3.9, -0.1); cb.position.set(0, 2.35, -0.1); s.add(A, B, ca, cb, mesh(new THREE.BoxGeometry(3.2, 1.2, 0.03), mat.matte('#030304'), [0, 2.35, -0.13]));
    const pi = new THREE.Group(); pi.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 48).rotateX(PI / 2), O.acier('#c2c8d2', 0.2), [0, 0, 0.15]), mesh(new THREE.CylinderGeometry(0.2, 0.2, 9, 40).rotateX(PI / 2), O.acier('#d4d9e1', 0.14, 0.85), [0, 0, 4.8])); pi.position.set(1.0, 3.9, 0); s.add(pi);
    const l = pt(s, O.ROUGE, 0, [-5, 5.6, 2.5], 20), et = etinc(130, [1.0, 3.9, 0.35], t0, { v: 5, l: 0.6, taille: 0.05, color: '#ffc0b0' }), e2 = etinc(120, [0, 2.35, 0.1], t1, { v: 3, l: 0.7, taille: 0.045, color: '#ff8a70' }); s.add(et, e2); tick(s, et, e2); secousse(s, [[t0, 0.11, 6], [t1, 0.05]]);
    const F = [-0.7, 0.75].map((x, i) => { const w = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0.3, -0.05), new THREE.Vector3(x * 1.05, 0.1, 0.3), new THREE.Vector3(x * 0.95, -0.3, 0.35), new THREE.Vector3(x * 1.1, -0.62, 0.22)]), 30, 0.03, 10), mat.plastic(i ? '#7a1a12' : '#3a3e48', 0.4)); w.position.set(0, 2.35, 0); s.add(w); return w; });
    s.on((t) => { const k = t < t0 ? acc((t - t0 + 0.4) / 0.4) : 1, en = t > t0 ? 0.2 * (1 - 0.35 * ease((t - t0 - 0.5) / 0.5)) : 0; pi.position.z = (t < t0 ? lerp(6, 0.34, k) : 0.34 - en + 9 * acc((t - t0 - 0.12) / 0.4)); A.userData.cap.position.z = -en; A.userData.m.emissive.set(t > t0 ? '#ff4a38' : '#ffffff'); A.userData.m.emissiveIntensity = t > t0 ? 1.8 + 2.5 * Math.exp(-(t - t0) * 5) : 0.7; l.intensity = t > t0 ? 60 + 90 * Math.exp(-(t - t0) * 6) : 0;
      const q = Math.max(0, t - t1), h = 0.28, a = Math.min(q / h, 1); B.rotation.z = -0.5 * a * a - Math.max(0, q - h) * 1.1; B.rotation.x = Math.max(0, q - 0.1) * 0.9; B.position.set(0.1 * a, 2.35 - 0.12 * a - 3.4 * Math.max(0, q - h) ** 2, 0.1 + 0.9 * q); B.userData.m.emissiveIntensity = q > 0 ? (S(t * 60) > 0.4 && q < 0.35 ? 0.6 : 0.12) : 0.7; F.forEach((w, i) => { w.visible = q > 0.05; w.rotation.z = 0.18 * S(q * 9 + i * 2) * Math.exp(-q * 1.5); }); });
    return s.cam([{ k: 0, pos: [-4.6, 5.0, 11], look: [0, 3.1, 0], roll: -0.1 }, { k: t0 / dur, pos: [-3.0, 3.8, 12], look: [0, 2.9, 0], ease: lin }, { k: t1 / dur, pos: [-1.0, 3.2, 12.2], look: [0, 2.75, 0], ease: ease }, { k: 1, pos: [2.4, 2.2, 13], look: [0, 2.6, 0], roll: 0.05, ease: ease }]);
  },

  // 10. la carte se retourne : le numéro de la banque
  donne: async (at, subs, dur) => {
    const s = await scene(noir({ c: '#cfe2ff', b: { apertureRel: 0.0035 }, s: { size: 3, transition: 'cut' } })), t1 = at[1] - 0.25;
    const lu = (t) => ease((t - t1 - 0.3) / 0.35), c = O.carte({ dos: (g, t = 0) => { g.fillStyle = '#23262d'; g.fillRect(0, 0, 1500, 945); g.fillStyle = '#07080a'; g.fillRect(0, 90, 1500, 175); g.fillStyle = '#c9c6bf'; g.fillRect(90, 330, 800, 110); g.fillStyle = '#8f8c86'; for (let i = 0; i < 9; i++) g.fillRect(100, 340 + i * 11, 780, 3); const k = lu(t); g.fillStyle = `rgb(${lerp(110, 255, k)},${lerp(116, 255, k)},${lerp(126, 255, k)})`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px M'; g.fillText('TA BANQUE', 750, 555, 1300); g.font = '900 168px M'; g.fillText('01 99 00 12 34', 750, 740, 1330); } }); s.add(c, miroir(-1.7)); tick(s, c);
    const l = pt(s, O.BLANC, 0, [-4.5, 1.6, 3.5], 14), de = dust({ n: 60, box: [5, 4, 3], at: [0, 0, 0], size: 0.014, color: '#dcecff' }); s.add(de); const et = etinc(90, [0, 0, 0], t1 + 0.32, { v: 3, l: 0.6, taille: 0.03, color: '#dcecff' }); s.add(et); tick(s, et);
    s.on((t) => { const u = clamp((t - t1) / 0.42), k = u < 0.5 ? 2 * u * u : 1 - (1 - u) ** 2 * 2; c.rotation.set(0.12 * S(t * 2) - 0.05, 0.5 - 0.5 * ease(t / t1) + PI * k + 0.18 * (t > t1 + 0.42 ? ease((t - t1 - 0.42) / 0.9) : 0), 0.05 * S(t * 2.4)); c.position.y = 0.25 * S(u * PI); l.intensity = 16 * lu(t); de.userData.update?.(t); });
    return s.cam([{ k: 0, pos: [-1.6, 1.2, 9.5], look: [0, 0, 0], roll: 0.12 }, { k: t1 / dur, pos: [0.6, 0.5, 10.8], look: [0, 0, 0], ease: doux }, { k: 1, pos: [-0.5, 0.1, 13.2 - 0.6], look: [0, 0, 0], roll: -0.03, ease: ease }]);
  },

  // 11. le double se désagrège, l'écran se vide
  supprime: async (at, subs, dur) => {
    const s = await scene(noir({ c: '#cfe2ff', b: { apertureRel: 0.0028, samples: 30 }, s: { size: 6, transition: 'flash' } })), t0 = 0.75, nx = 40, ny = 25;
    s.add(miroir(0, 90)); const p = O.tel(27, (g, t, w, h) => { const k = clamp((t - t0 - 0.25) / 0.3); g.fillStyle = '#07090d'; g.fillRect(0, 0, w, h); if (t < t0) { g.fillStyle = 'rgba(255,40,25,.14)'; g.fillRect(0, 0, w, h); } g.globalAlpha = k; g.fillStyle = '#eef5ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 108px M'; g.fillText('CARTE', w / 2, 360, 480); g.font = '900 88px M'; g.fillText('SUPPRIMÉE', w / 2, 480, 480); g.globalAlpha = 1; }); p.position.set(0, p.userData.h / 2 + 0.1, 0); s.add(p); tick(s, p);
    const f = O.fantome(1.5), F = 0.84, y = 2.9, z = 1.0; s.add(f); f.position.set(0, y, z); f.scale.setScalar(F); const w = O.CW * F, h = O.CH * F;
    const cu = swarm(new THREE.BoxGeometry(w / nx * 0.86, h / ny * 0.86, 0.05), mat.light('#ff3524', 2.4), nx * ny, (i, t, o) => { const H = hz(i + 700), x = ((i % nx) + 0.5) / nx - 0.5, v = (Math.floor(i / nx) + 0.5) / ny - 0.5, q = t - t0 - (x + 0.5) * 0.4 - H() * 0.12; if (t < t0 - 0.02) return o.scale.setScalar(0); const k = Math.max(0, q), d = 1.1 + H() * 0.5; o.position.set(x * w + k * (1.4 + H() * 3), y + v * h + k * (H() * 2.6 - 0.3) + k * k * 1.2, z + k * (H() * 4 - 1)); o.rotation.set(k * 5 * H(), k * 6 * H(), 0); o.scale.setScalar(Math.max(0, 1 - k / d)); }); s.add(cu); tick(s, cu);
    const la = mesh(new THREE.BoxGeometry(0.03, 3.2, 0.03), O.lueur('#ffffff', 6), [0, y, z + 0.05], false), l = pt(s, O.ROUGE, 10, [-5.5, 3, 4], 20), lb = pt(s, O.BLANC, 0, [5.5, 4, 4], 24); s.add(la);
    s.on((t) => { f.visible = t < t0; f.position.y = y + 0.04 * S(t * 5); const u = clamp((t - t0 + 0.02) / 0.42); la.visible = u > 0 && u < 1; la.position.x = lerp(-w / 2 - 0.1, w / 2 + 0.1, u); l.intensity = 50 * (1 - clamp((t - t0) / 0.5)); lb.intensity = 60 * clamp((t - t0) / 0.5); });
    return s.cam([{ k: 0, pos: [3.6, 2.2, 10.4], look: [0, 2.8, 0], roll: 0.08 }, { k: t0 / dur, pos: [1.8, 2.4, 9.6], look: [0, 2.75, 0], ease: lin }, { k: 1, pos: [-1.3, 2.7, 10.2], look: [0, 2.7, 0], roll: -0.04, ease: ease }]);
  },

  // 12. les dalles du code pivotent : LA NOTIF
  cta: async (at, subs, dur) => {
    const s = await scene(noir({ c: '#cfe2ff', b: { apertureRel: 0.0022 }, s: { size: 8, transition: 'whip', fog: ['#0a0b0f', 26, 70] } })), W = 1.04, V = [], pl = 2.35;
    s.add(miroir(0, 100), mesh(slab(3.0, pl, 1.1, 0.04), O.pierre(), [0, pl / 2, -1.3]));
    [['4', 'L', -0.5, pl, -1.3], ['8', 'A', 0.5, pl, -1.3], ['1', 'N', -2, 0, 0], ['0', 'O', -1, 0, 0], ['2', 'T', 0, 0, 0], ['7', 'I', 1, 0, 0], ['5', 'F', 2, 0, 0]].forEach(([a, b, x, y, z], i) => { const d = O.dalle(a, b, { h: 2.15 }); d.position.set(x * W, y + 0.01, z); s.add(d); V.push([d, 0.45 + i * 0.15, x * W, y]); });
    const l = pt(s, O.ROUGE, 0, [-7, 3, 5], 24), lb = pt(s, O.BLANC, 0, [7, 6, 6], 30), be = beams({ n: 5, color: '#bcd6ff', from: [0, 11, -3], length: 11, radius: 2, spread: 0.9, intensity: 0.07 }), de = dust({ n: 90, box: [9, 7, 6], at: [0, 3, 0], size: 0.03, color: '#dcecff' }); s.add(be, de); tick(s, be);
    s.on((t) => { let n = 0; V.forEach(([d, ti, x, y]) => { const u = clamp((t - ti) / 0.4), k = doux(u); n += k / 7; d.rotation.y = PI * k; d.position.y = y + 0.01 + 0.28 * S(u * PI); d.userData.lum(1.4 * (1 - k), 0.2 + 1.3 * k + (u >= 1 ? 1.5 * Math.exp(-(t - ti - 0.4) * 5) : 0)); }); l.intensity = 60 * (1 - n); lb.intensity = 90 * n; de.userData.update?.(t); });
    return s.cam([{ k: 0, pos: [-8, 1.4, 17], look: [-0.6, 2.2, 0], roll: 0.09 }, { k: 0.42, pos: [-2.4, 1.8, 20], look: [0, 2.05, -0.4], ease: doux }, { k: 1, pos: [2.6, 2.6, 20.6], look: [0, 2.05, -0.4], roll: -0.02, ease: lin }]);
  },
};
