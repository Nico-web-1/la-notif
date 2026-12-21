// « La vitre » : voir storyboard.md.
import { THREE, mat, mesh, slab, sign, mirrorFloor, canvasTexture, clamp, lerp, dust } from '/engine/studio/index.js';
import { beams, swarm } from '/engine/studio/fx.js';
import { simule } from '/engine/studio/corps.js';
import { texture } from '/engine/kit.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { scene, ralenti, secousse, etinc, poussiere, lin, hz } from '/engine/studio/outils.js';
import * as O from './objets.js';

const S = Math.sin, C = Math.cos, PI = Math.PI;
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3), acc = (x) => clamp(x) ** 2.4, doux = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const noir = (o = {}) => ({ beauty: { samples: 26, apertureRel: 0.0035, sunSize: 0.2, gloss: 0.012, shutter: 0.3, ...o.b }, sky: { color: '#dfe8e4', intensity: 0.4 }, light: O.env(), env: 0.62,
  bg: ['#08090b', '#121417', 'rgba(170,200,190,.07)'], size: 3, lift: 220, transition: 'cut', sun: { pos: [-0.9, 1.6, 1.2], color: '#f6f8ff', intensity: 3 }, rim: { pos: [1.2, 0.5, -1], color: '#8fe0b0', intensity: 1.8 },
  exposure: 1.02, bloom: [0.14, 0.4, 0.97], vignette: 0.4, saturation: 0.95, sharpen: 0.35, ...o.s });
const tick = (s, ...l) => s.fin.push(...l);
const pt = (s, c, i, p, d = 20) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(...p); s.add(l); return l; };
const miroir = (y = 0, size = 60) => mirrorFloor({ size, tint: '#0a0b0d', reflect: 0.3, y });
const allumage = (t0, d = 0.25) => (t) => ease((t - t0) / d);
const sol = (c = '#0c0d10', y = 0, size = 60) => { const m = mesh(new THREE.PlaneGeometry(size, size), O.pierre(c), [0, y, 0], false); m.rotation.x = -PI / 2; m.receiveShadow = true; return m; };
const telPose = (allume, K = 4) => { const p = O.tel(allume); p.scale.setScalar(K); return p; };
const faisceau = (a, b, r = 0.012) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), L = d.length(), m = mesh(new THREE.CylinderGeometry(r, r, 1, 16).translate(0, 0.5, 0), O.lueur(O.VERT, 6), a, false); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.userData.L = L; return m; };

export const scenes = {
  // 1. le téléphone frappe la vitre ; dessous, son jumeau s'allume
  hook: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.006 }, s: { size: 2 } })), t0 = 0.32;
    const vit = mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ color: '#0d1210', roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.42 }), [0, 0, 0], false); vit.rotation.x = -PI / 2; vit.receiveShadow = true; s.add(vit);
    s.add(sol('#060708', -0.6));
    const a = telPose(() => 1), b = telPose(allumage(t0 + 0.55, 0.3)); s.add(a, b); tick(s, a, b);
    b.position.set(0.06, -0.22, 0.02); b.rotation.set(-PI / 2, 0, PI + 0.12);
    pt(s, '#eef3ff', 3, [-0.6, 0.9, 0.8], 4); const la = pt(s, O.VERT, 0, [0, 0.4, 0.2], 3), lb = pt(s, O.VERT, 0, [0.06, -0.12, 0], 2);
    const po = poussiere(new THREE.SphereGeometry(0.03, 8, 6), mat.matte('#3a3d40'), 20, [0, 0, 0], t0, { v: 2.2, s: 0.05, d: 0.5 }); s.add(po); tick(s, po);
    secousse(s, [[t0, 0.03, 9]]);
    s.on((t) => { const k = acc(t / t0), r = t - t0; a.position.set(lerp(-0.1, 0, ease(t / t0)), t < t0 ? lerp(0.75, 0.02, k) : 0.02 + 0.03 * Math.abs(S(r * 16)) * Math.exp(-r * 9), 0); a.rotation.set(-PI / 2 + (t < t0 ? lerp(0.6, 0, k) : 0), 0, lerp(-0.5, 0.05, ease(t / t0)));
      la.intensity = 1.2 + 1.3 * allumage(t0)(t); lb.intensity = 1.6 * allumage(t0 + 0.55, 0.3)(t); });
    return s.cam([{ k: 0, pos: [0.75, 0.55, 1.25], look: [0, 0.05, 0], roll: 0.1 }, { k: t0 / dur, pos: [0.6, 0.6, 1.05], look: [0, 0.02, 0], ease: lin }, { k: 1, pos: [0.18, 1.05, 0.55], look: [0.02, -0.05, 0], roll: -0.05, ease: ease }]);
  },

  // 2. deux casques, une dalle de verre tombe entre eux
  jamais: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.005 }, s: { size: 2.5, transition: 'whip' } })), t1 = 0.55;
    s.add(miroir());
    for (const q of [-1, 1]) { s.add(mesh(slab(0.34, 0.9, 0.34, 0.03), O.pierre('#202226'), [q * 0.5, 0.45, 0])); const c = O.casque(); c.scale.setScalar(1.6); c.position.set(q * 0.5, 1.07, 0); c.rotation.y = q * 0.5; s.add(c); }
    const v = O.vitre(2.2, 2.4, 0.07); v.rotation.y = PI / 2; s.add(v);
    const et = etinc(80, [0, 0.02, 0.3], t1, { v: 3, l: 0.5, taille: 0.025, color: '#bfffd6' }); s.add(et); tick(s, et); secousse(s, [[t1, 0.04, 8]]);
    s.on((t) => { const k = acc(t / t1), r = t - t1; v.position.y = t < t1 ? lerp(3.2, 0, k) : 0.03 * Math.abs(S(r * 20)) * Math.exp(-r * 10); });
    return s.cam([{ k: 0, pos: [-2.4, 1.3, 3.0], look: [-0.1, 0.95, 0], roll: -0.08 }, { k: 1, pos: [1.7, 1.2, 3.3], look: [0.05, 0.9, 0], roll: 0.04, ease: ease }]);
  },

  // 3. chute verticale le long de la vitre, deux écrans verts de part et d'autre
  pourquoi: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.004 }, s: { size: 2, transition: 'zoom', lift: 380 } }));
    s.add(miroir());
    const v = O.vitre(3, 1.8, 0.07); s.add(v);
    for (const q of [-1, 1]) { const p = telPose(() => 1, 3.2); p.position.set(0.04 * q, 0.015, q * 0.36); p.rotation.set(-PI / 2, 0, q > 0 ? 0.15 : PI + 0.15); s.add(p); tick(s, p); pt(s, O.VERT, 0.8, [0, 0.3, q * 0.36], 2); }
    pt(s, '#eef3ff', 3, [0.8, 1.6, 0.8], 5);
    return s.cam([{ k: 0, pos: [0.25, 3.4, 0.9], look: [0, 0, 0.05], roll: 0.5 }, { k: 1, pos: [0.05, 2.0, 0.55], look: [0, 0, 0.02], roll: 0.08, ease: ease }]);
  },

  // 4. le logo Spotify, l'anneau de cartes, une carte fonce vers nous
  wrapped: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.003 }, s: { size: 6, transition: 'flash', fog: ['#07080a', 10, 34] } })), t1 = at[1] - 0.15, N = 11, R = 3.0;
    s.add(miroir(0, 80));
    const sv = new SVGLoader().parse(`<svg viewBox="0 0 24 24"><path d="${O.SPOTIFY}"/></svg>`), geo = new THREE.ExtrudeGeometry(sv.paths.flatMap((p) => SVGLoader.createShapes(p)), { depth: 1.6, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.08, bevelSegments: 3, curveSegments: 24 }).translate(-12, -12, -0.8);
    geo.scale(2.2 / 24, -2.2 / 24, 2.2 / 24); geo.computeVertexNormals();
    const logo = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: O.VERT, roughness: 0.22, clearcoat: 1, emissive: O.VERT, emissiveIntensity: 0.12, side: THREE.DoubleSide })); logo.castShadow = true; s.add(logo);
    const cartes = [], tex = (i) => O.texMini(i);
    for (let i = 0; i < N; i++) { const m = mesh(slab(0.9, 1.5, 0.04, 0.08), new THREE.MeshPhysicalMaterial({ map: tex(i), roughness: 0.15, clearcoat: 1, emissive: '#ffffff', emissiveMap: tex(i), emissiveIntensity: 0.08 })); s.add(m); cartes.push(m); }
    const vedette = sign(1.1, 1.6, (g, t, w, h) => { g.fillStyle = '#0b2a18'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f5f3'; g.textAlign = 'center'; g.font = `900 ${w * 0.15}px M`; g.fillText('JUMEAU', w / 2, h * 0.2, w * 0.86); g.fillText('AUDIO', w / 2, h * 0.33, w * 0.86); g.fillStyle = O.VERT; g.beginPath(); g.arc(w / 2, h * 0.64, w * 0.2, 0, 7); g.fill(); }, { color: '#0b0c0e', lit: 1.1 });
    s.add(vedette); tick(s, vedette);
    const be = beams({ n: 5, color: '#5dffa0', from: [0, 9, -2], length: 9, radius: 1.3, spread: 1, intensity: 0.08 }); s.add(be); tick(s, be);
    pt(s, O.VERT, 1.5, [0, 2.0, 1.5], 8); pt(s, '#eef3ff', 6, [2, 3, 4], 10);
    s.on((t) => { logo.position.set(0, 1.9 + 0.05 * S(t * 2), -0.6); logo.rotation.y = 0.5 - t * 0.35;
      cartes.forEach((m, i) => { const a = (i / N) * PI * 2 + t * 0.25, k = ease((t - i * 0.05) / 0.9); m.position.set(S(a) * R, lerp(-1.2, 0.9, k), -0.6 + C(a) * R); m.rotation.y = a + PI; });
      const k = ease((t - t1) / 0.8); vedette.position.set(lerp(1.2, 0.05, k), lerp(0.9, 1.5, k), lerp(-3.4, 2.7, k)); vedette.rotation.set(0, lerp(-1.8, 0.05, k), lerp(0.3, 0, k)); });
    return s.cam([{ k: 0, pos: [0.5, 5.5, 8.5], look: [0, 1.4, -0.6], roll: 0.06 }, { k: t1 / dur, pos: [0.3, 2.4, 6.6], look: [0, 1.7, -0.6], ease: ease }, { k: 1, pos: [0.1, 1.65, 7.7], look: [0.05, 1.5, 2.7], ease: ease }]);
  },

  // 5. le globe de nuit, un arc vert traverse l'Atlantique
  pays: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.002 }, s: { size: 3, transition: 'whip', sun: { pos: [-1.2, 0.6, 0.8], color: '#e8f0ff', intensity: 1.2 }, bg: ['#030405', '#07090b', 'rgba(30,215,96,.08)'] } }));
    const G = new THREE.Group(); s.add(G);
    const tx = texture('earth-night.jpg'), terre = mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhysicalMaterial({ map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.55, clearcoat: 0.4 }), [0, 0, 0], false); G.add(terre);
    s.add(mesh(new THREE.SphereGeometry(1.03, 64, 48), new THREE.MeshBasicMaterial({ color: '#1ed760', transparent: true, opacity: 0.06, side: THREE.BackSide }), [0, 0, 0], false));
    const ll = (la, lo, r = 1.003) => { const p = (90 - la) * PI / 180, q = (lo + 180) * PI / 180; return new THREE.Vector3(-r * S(p) * C(q), r * C(p), r * S(p) * S(q)); };
    const A = ll(46.6, 2.4), B = ll(-23.5, -46.6), M = A.clone().add(B).normalize().multiplyScalar(1.55), cu = new THREE.QuadraticBezierCurve3(A, M, B);
    const tg = new THREE.TubeGeometry(cu, 160, 0.008, 10), arc = mesh(tg, O.lueur(O.VERT, 7), [0, 0, 0], false);
    const pa = mesh(new THREE.SphereGeometry(0.02, 16, 12), O.lueur(O.VERT, 9), A.toArray(), false), pb = mesh(new THREE.SphereGeometry(0.02, 16, 12), O.lueur(O.VERT, 9), B.toArray(), false); G.add(arc, pa, pb);
    const tete = new THREE.PointLight(O.VERT, 2, 1.2, 1.6); G.add(tete);
    s.on((t) => { const k = ease((t - 0.25) / 1.2), n = tg.index.count; tg.setDrawRange(0, Math.floor(n * k / 6) * 6); tete.position.copy(cu.getPoint(clamp(k))); pb.scale.setScalar(k > 0.98 ? 1 + 0.6 * S(t * 12) ** 2 : 0.001); G.rotation.y = t * 0.05; });
    const D = M.clone().normalize(), D0 = D.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.7);
    return s.cam([{ k: 0, pos: D0.clone().multiplyScalar(3.4).add(new THREE.Vector3(0, 0.6, 0)).toArray(), look: D.clone().multiplyScalar(0.3).toArray(), roll: 0.1 }, { k: 1, pos: D.clone().multiplyScalar(5.4).toArray(), look: D.clone().multiplyScalar(0.35).add(new THREE.Vector3(0, -0.15, 0)).toArray(), roll: -0.04, ease: ease }]);
  },

  // 6. deux platines, les bras se posent au même instant
  commetoi: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.004 }, s: { size: 1.5, transition: 'cut' } })), t1 = 0.35;
    s.add(miroir()); const v = O.vitre(1.6, 0.6, 0.03); s.add(v);
    const P = [-1, 1].map((q) => { const p = O.platine(); p.position.set(0, 0, q * 0.3); p.rotation.y = 0; s.add(p); return p; });
    s.on((t) => P.forEach((p) => { p.userData.pose(ease((t - t1) / 0.45)); p.userData.pl.rotation.y = -t * 3.5; }));
    return s.cam([{ k: 0, pos: [0.9, 1.3, 1.3], look: [0, 0.02, 0], roll: -0.06 }, { k: 1, pos: [-0.8, 1.25, 1.4], look: [0, 0.02, 0], roll: 0.04, ease: lin }]);
  },

  // 7. macro sur le sillon, un anneau vert tourne
  calcul: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.008 }, s: { size: 1, transition: 'zoom' } })), t1 = at[1];
    s.add(miroir(-0.02, 10));
    const d = O.disque(O.VERT, 0.6); s.add(d); const an = O.anneau(0.42, O.VERT, 2, 0.005); d.add(an); const an2 = O.anneau(0.47, O.VERT, 0.8, 0.002); d.add(an2);
    const l = pt(s, O.VERT, 1, [0.3, 0.25, 0.2], 2);
    s.on((t) => { const v = lerp(1.2, 9, ease((t - t1) / 0.5)); d.rotation.y = -(t * 1.2 + Math.max(0, t - t1) * (v - 1.2)); const k = 0.5 + 0.5 * ease((t - t1) / 0.4); an.material.emissiveIntensity = 1.2 + 2.5 * k; l.intensity = 0.3 + 0.8 * k; });
    return s.cam([{ k: 0, pos: [0.9, 0.55, 0.9], look: [0.25, 0, 0.2], roll: 0.15 }, { k: 1, pos: [0.42, 0.42, 0.42], look: [0.28, 0, 0.18], roll: -0.1, ease: ease }]);
  },

  // 8. le disque cuivré se pose sur le vert ; de l'autre côté de la vitre, le même duo
  duo: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.005 }, s: { size: 1.5, transition: 'whip' } })), t1 = at[1] - 0.15;
    s.add(miroir()); const v = O.vitre(1.8, 0.8, 0.04); s.add(v);
    const piles = [1, -1].map((q) => { const x = 0, z = q * 0.32; s.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.1, 64), O.pierre('#1c1d21'), [x, 0.05, z]), mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.4, 12), O.acier('#e0e4ea', 0.12), [x, 0.3, z]));
      const a = O.disque(O.VERT, 0.16), b = O.disque(O.CUIVRE, 0.16); b.userData.m.color.set('#ffd9bf'); s.add(a, b); return { x, z, a, b }; });
    const lu = pt(s, O.CUIVRE, 0, [0, 0.6, 0.4], 3);
    s.on((t) => piles.forEach(({ x, z, a, b }, i) => { const d0 = i === 0 ? 0.25 : t1, d1 = i === 0 ? 0.45 : t1 + 0.1;
      const ka = i === 0 ? 1 : ease((t - t1) / 0.4), kb = ease((t - d1) / 0.45);
      a.position.set(x, lerp(1.4, 0.102, ka), z); a.rotation.y = -t * 2;
      b.position.set(x, lerp(1.5, 0.106, kb), z); b.rotation.set(lerp(0.4, 0, kb), -t * 2, 0);
      lu.intensity = 3 * Math.exp(-Math.abs(t - (i === 0 ? d1 + 0.45 : t1 + 0.55)) * 6); }));
    return s.cam([{ k: 0, pos: [-0.6, 0.45, 1.1], look: [0, 0.15, 0.32], roll: 0.08 }, { k: t1 / dur, pos: [-0.35, 0.5, 1.2], look: [0, 0.15, 0.3], ease: lin }, { k: 1, pos: [0.5, 1.6, 1.9], look: [0, 0.1, 0], roll: -0.03, ease: ease }]);
  },

  // 9. la carte gravée du jumeau, les lignes s'allument
  carte: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0045 }, s: { size: 2, transition: 'flash', lift: 360 } }));
    s.add(miroir()); s.add(mesh(slab(1.1, 0.12, 0.4, 0.04), O.pierre('#1b1c20'), [0, 0.06, 0]));
    const p = O.plaque([['VILLE', 'Montréal'], ['ÂGE', '26 ans'], ['SIGNE', 'Lion'], ['ÉCOUTE', 'vers 23 h'], ['NOM', null]]); p.position.set(0, 0.79, 0); s.add(p);
    const T = [0.25, 0.85, 1.55, at[1] - 0.05]; pt(s, '#eef3ff', 1.5, [1.5, 2.0, 2.5], 6);
    s.on((t) => { p.userData.set(T.map((x) => ease((t - x) / 0.3)).concat([0])); p.rotation.y = lerp(-0.45, 0.3, doux(t / dur)); });
    return s.cam([{ k: 0, pos: [-1.6, 0.7, 3.3], look: [0, 0.85, 0], roll: -0.05 }, { k: 1, pos: [1.1, 1.1, 3.4], look: [0, 0.85, 0], roll: 0.03, ease: lin }]);
  },

  // 10. un volet d'acier claque sur la ligne « NOM »
  nom: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.007 }, s: { size: 1, transition: 'cut' } })), t1 = 0.35;
    s.add(miroir());
    const p = O.plaque([['VILLE', 'Montréal'], ['ÂGE', '26 ans'], ['SIGNE', 'Lion'], ['ÉCOUTE', 'vers 23 h'], ['NOM', null]]); p.position.set(0, 0.79, 0); s.add(p);
    const yN = 0.79 + 1.248 * (0.5 - 1140 / 1300), xN = -0.058;
    const vo = mesh(slab(0.64, 0.13, 0.03, 0.01), O.acier('#aab2bd', 0.22), [0, 0, 0.03]); s.add(vo);
    const et = etinc(60, [xN + 0.3, yN, 0.06], t1, { v: 2.5, l: 0.4, taille: 0.015, color: '#e9fff2', g: 4 }); s.add(et); tick(s, et); secousse(s, [[t1, 0.02, 10]]);
    s.on((t) => { p.userData.set([1, 1, 1, 1, 0]); const k = acc(t / t1), r = t - t1; vo.position.set(t < t1 ? lerp(-1.1, xN, k) : xN - 0.01 * S(r * 30) * Math.exp(-r * 10), yN, 0.035); });
    pt(s, '#eef3ff', 1.2, [0.6, yN + 0.6, 1.2], 4);
    return s.cam([{ k: 0, pos: [0.45, yN + 0.25, 1.5], look: [xN, yN + 0.05, 0], roll: -0.04 }, { k: 1, pos: [-0.2, yN + 0.12, 1.15], look: [xN, yN + 0.05, 0], roll: 0.03, ease: ease }]);
  },

  // 11. un immeuble de nuit au-delà de l'eau ; une seule fenêtre s'allume
  vraie: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0025 }, s: { size: 14, transition: 'whip', fog: ['#06070a', 18, 70], lift: 300 } })), t1 = at[1] - 0.05;
    s.add(mirrorFloor({ size: 160, tint: '#06080b', reflect: 0.5 }));
    const f = O.facade(14, 18, 3); f.position.set(0, 0, -30); s.add(f);
    const fx = -0.7 + 0.7 - 0.7 + 1.4 * 1 - 0.0, fy = 0.8 + 1.3 * 7;
    const fen = mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ color: '#000000' }), [fx, fy, -29.93], false); s.add(fen);
    const l = pt(s, O.VERT, 0, [fx, fy, -28.6], 6);
    s.on((t) => { const k = ease((t - t1) / 0.35); fen.material.color.setRGB(lerp(0, 0.35, k), lerp(0, 1.6, k), lerp(0, 0.75, k)); l.intensity = 30 * k; });
    return s.cam([{ k: 0, pos: [-3.5, 1.0, 6], look: [fx, fy - 1, -30], roll: 0.05 }, { k: 1, pos: [0.4, 2.6, -14], look: [fx, fy, -30], roll: -0.02, ease: ease }]);
  },

  // 12. PLAN-CHOC : la cascade de cartes fait éclater la table de verre
  choc: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0035, samples: 30 }, s: { size: 4, transition: 'zoom', fog: ['#07080a', 10, 30] } })), tI = at[2] + 0.25;
    const T = ralenti([[tI - 0.05, 1], [tI + 0.8, 0.3], [99, 0.8]]);
    s.add(miroir(0, 60));
    const TW = 1.8, TD = 1.1, TH = 0.85, top = mesh(new THREE.BoxGeometry(TW, 0.05, TD), O.verre({ opacity: 0.7, roughness: 0.03 }), [0, TH, 0]); s.add(top);
    for (const x of [-1, 1]) for (const z of [-1, 1]) s.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, TH, 16), O.acier('#c8ced6', 0.2), [x * (TW / 2 - 0.1), TH / 2, z * (TD / 2 - 0.1)]));
    const corps = [], E = 6, F = 4, NE = E * F;
    for (let i = 0; i < E; i++) for (let j = 0; j < F; j++) { const h = hz(i * 31 + j * 7 + 3); corps.push({ pos: [-TW / 2 + (i + 0.5) * TW / E, TH, -TD / 2 + (j + 0.5) * TD / F], half: [TW / E / 2 * 0.95, 0.025, TD / F / 2 * 0.95], born: tI - 0.02, vel: [(i - E / 2 + 0.5) * 0.8 * h(), -1.5 - h(), (j - F / 2 + 0.5) * 0.8], spin: [h() * 6 - 3, h() * 4 - 2, h() * 6 - 3], densite: 2 }); }
    const NC = 230, d0 = 0.3;
    for (let i = 0; i < NC; i++) { const h = hz(i * 17 + 911), seul = i < 10; const born = seul ? 0.15 + i * 0.2 : tI - 0.45 + h() * 0.35;
      corps.push({ pos: seul ? [(h() - 0.5) * 4, 4, (h() - 0.5) * 2.4 - 0.4] : [(h() - 0.5) * 1.4, 2.6 + h() * 2.5, (h() - 0.5) * 0.9], half: [O.CARTE[0] / 2, O.CARTE[2] / 2, O.CARTE[1] / 2], born, quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(h() * 6, h() * 6, h() * 6)).toArray(), vel: [(h() - 0.5) * 1.5, -3 - h() * 3, (h() - 0.5) * 1.5], spin: [h() * 8 - 4, h() * 8 - 4, h() * 8 - 4], rebond: 0.1, densite: 0.6 }); }
    const sim = await simule({ corps, dur: 5, step: 180 });
    const eclats = swarm(new THREE.BoxGeometry(1, 1, 1), O.verre({ opacity: 0.75 }), NE, (i, t, q) => { const c = corps[i], u = T(t); if (u < c.born) return q.scale.setScalar(0); sim(i, u, q); q.scale.set(c.half[0] * 2, c.half[1] * 2, c.half[2] * 2); });
    const cg = new THREE.BoxGeometry(O.CARTE[0], O.CARTE[2], O.CARTE[1]), cm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1, emissive: '#0a2a16', emissiveIntensity: 0.4 });
    const cartes = swarm(cg, cm, NC, (i, t, q) => { const c = corps[NE + i], u = T(t); if (u < c.born) return q.scale.setScalar(0); sim(NE + i, u, q); });
    const pal = ['#1ed760', '#e8ece9', '#123d25', '#2b2f36', '#1ed760', '#9aa3a0'].map((c) => new THREE.Color(c)); for (let i = 0; i < NC; i++) cartes.setColorAt(i, pal[i % pal.length]); cartes.instanceColor.needsUpdate = true;
    cartes.castShadow = eclats.castShadow = true; s.add(eclats, cartes); tick(s, eclats, cartes);
    const et = etinc(220, [0, TH, 0], tI, { T, v: 5, l: 0.9, taille: 0.03, color: '#dfffe9', g: 6 }), po = poussiere(new THREE.SphereGeometry(0.1, 8, 6), mat.matte('#9fb3aa'), 30, [0, 0.05, 0], tI + 0.15, { T, v: 6, s: 0.15, d: 0.7 }); s.add(et, po); tick(s, et, po);
    const fl = pt(s, O.VERT, 0, [0, 1.6, 1.0], 10); secousse(s, [[tI, 0.12, 6], [tI + 0.5, 0.05]]);
    const de = dust({ n: 80, box: [6, 3, 4], at: [0, 1.6, 0], size: 0.02, color: '#bfffd6' }); s.add(de);
    s.on((t) => { top.visible = T(t) < tI - 0.02; fl.intensity = t > tI ? 40 * Math.exp(-(t - tI) * 2.5) : 0; de.userData.update?.(t); });
    return s.cam([{ k: 0, pos: [3.4, 2.6, 4.6], look: [0, 1.0, 0], roll: 0.06 }, { k: (tI - 0.1) / dur, pos: [2.2, 1.6, 3.4], look: [0, 0.9, 0], ease: acc }, { k: (tI + 1.2) / dur, pos: [2.6, 1.2, 3.8], look: [0, 0.6, 0], ease: ease }, { k: 1, pos: [0.8, 2.2, 4.6], look: [0, 0.5, 0], roll: -0.04, ease: ease }]);
  },

  // 13. deux leviers basculent, un trait vert traverse la vitre
  oui: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.0045 }, s: { size: 2, transition: 'flash' } })), ta = 0.45, tb = at[1] + 0.35;
    s.add(miroir()); const v = O.vitre(2.4, 1.0, 0.06); s.add(v);
    const L = [1, -1].map((q) => { const l = O.levier(); l.position.set(0, 0, q * 0.6); l.rotation.y = 0.35; s.add(l); return l; });
    const f = faisceau([0, 0.13, 0.6], [0, 0.13, -0.6], 0.01); s.add(f); const lu = pt(s, O.VERT, 0, [0, 0.3, 0.3], 3);
    s.on((t) => { L[0].userData.set(ease((t - ta) / 0.3)); L[1].userData.set(ease((t - tb) / 0.3)); const k = ease((t - tb - 0.3) / 0.5); f.scale.set(1, Math.max(0.001, k * f.userData.L), 1); lu.intensity = 4 * k; });
    pt(s, '#eef3ff', 2, [1.2, 1.6, 1.5], 5);
    return s.cam([{ k: 0, pos: [1.6, 1.0, 1.6], look: [0, 0.25, 0.3], roll: -0.05 }, { k: 1, pos: [1.3, 1.9, 2.0], look: [0, 0.15, 0], roll: 0.04, ease: ease }]);
  },

  // 14. galerie de miroirs : le téléphone multiplié, une copie s'éteint
  preuve: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.004, samples: 30 }, s: { size: 4, transition: 'whip', fog: ['#07080a', 3, 14] } })), t1 = at[1];
    s.add(miroir(0, 40)); const N = 9, sp = 0.9;
    for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * sp, faux = i === 5; const p = telPose(faux ? (t) => 1 - ease((t - t1) / 0.2) + 0.15 * (t > t1 + 0.1 && t < t1 + 0.25 ? 1 : 0) : () => 1, 3.2); p.position.set(x, 0.5, 0); p.rotation.y = 0.0; s.add(p); if (faux) tick(s, p); pt(s, O.VERT, 0.6, [x, 0.6, 0.3], 1.2);
      s.add(mesh(new THREE.BoxGeometry(0.02, 1.6, 0.6), O.verre({ opacity: 0.3 }), [x + sp / 2, 0.8, 0], false)); }
    pt(s, '#eef3ff', 2, [0, 2, 2], 6);
    return s.cam([{ k: 0, pos: [-4.4, 0.75, 1.1], look: [-0.5, 0.5, 0], roll: 0.08 }, { k: 1, pos: [-1.2, 0.7, 1.0], look: [1.4, 0.5, 0], roll: -0.04, ease: ease }]);
  },

  // 15. la vitre redescend, le trait vert est coupé
  refuse: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.005 }, s: { size: 2, transition: 'cut' } })), t1 = at[1] - 0.1;
    s.add(miroir());
    for (const q of [-1, 1]) { s.add(mesh(slab(0.4, 0.5, 0.4, 0.03), O.pierre('#1e2024'), [0, 0.25, q * 0.55])); const p = telPose(() => 1, 3); p.position.set(0, 0.51, q * 0.55); p.rotation.set(-PI / 2 + 0.5, q > 0 ? 0.3 : PI + 0.3, 0); s.add(p); tick(s, p); }
    const f = faisceau([0, 0.6, 0.55], [0, 0.6, -0.55], 0.008); s.add(f); pt(s, '#eef3ff', 2, [1.2, 1.8, 1.5], 5);
    const v = O.vitre(2.2, 1.6, 0.07); s.add(v);
    s.on((t) => { const k = acc((t - t1) / 0.35); v.position.y = lerp(1.9, 0, k); f.visible = k < 0.6; });
    return s.cam([{ k: 0, pos: [1.9, 1.7, 1.6], look: [0, 0.5, 0] }, { k: 1, pos: [1.5, 1.4, 1.9], look: [0, 0.55, 0], roll: 0.02, ease: doux }]);
  },

  // 16. la vitre gravée « LA NOTIF » s'allume ; grue montante
  cta: async (at, subs, dur) => {
    const s = await scene(noir({ b: { apertureRel: 0.003 }, s: { size: 3, transition: 'zoom', lift: 260 } })), t1 = at[1] - 0.1;
    s.add(miroir());
    const v = O.vitre(2.6, 2.2, 0.08); s.add(v);
    const tex = canvasTexture(1300, 1100, (g, k = 0) => { g.clearRect(0, 0, 1300, 1100); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 170px M'; g.fillStyle = `rgba(30,215,96,${0.18 + 0.82 * k})`; g.fillText('LA', 650, 330, 720); g.fillText('NOTIF', 650, 520, 720); });
    const gr = mesh(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), [0, 1.1, 0.045], false); s.add(gr);
    const P = [-1, 1].map((q) => { const p = O.platine(); p.scale.setScalar(1.3); p.position.set(q * 0.42, 0, 0.75); p.rotation.y = q * -0.4; s.add(p); return p; });
    const l = pt(s, O.VERT, 0, [0, 1.2, 0.8], 5);
    s.on((t) => { const k = ease((t - t1) / 0.4); tex.redraw(k); l.intensity = 1 + 5 * k; P.forEach((p) => { p.userData.pose(1); p.userData.pl.rotation.y = -t * 3.5; }); });
    pt(s, '#eef3ff', 2.5, [1.0, 2.0, 2.5], 6);
    return s.cam([{ k: 0, pos: [1.0, 0.4, 3.6], look: [0, 0.7, 0], roll: -0.05 }, { k: 1, pos: [-0.35, 1.4, 4.6], look: [0, 1.15, 0], roll: 0.03, ease: ease }]);
  },
};
