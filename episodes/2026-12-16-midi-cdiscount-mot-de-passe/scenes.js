// « Une clé pour tout » : la clé-mot de passe volée, essayée partout, puis broyée. Voir storyboard.md.
import { THREE, shot, surface, mat, mesh, slab, sign, mirrorFloor, floor, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { softbox, beams, swarm, sparks } from '/engine/studio/fx.js';
import { phone } from '/engine/studio/devices.js';
import { simule } from '/engine/studio/corps.js';
import * as O from './objets.js';

const V = O.V, ROUGE = '#ff2a1a', AMBRE = '#ffb45a';
const beau = (apertureRel = 0.005, samples = 24) => ({ samples, apertureRel, sunSize: 0.2, gloss: 0.012, shutter: 0.3 });
const NUIT = [{ az: -50, el: 25, w: 22, h: 90, color: '#b9b4ff', power: 5 }, { az: 70, el: 5, w: 10, h: 120, color: '#ff8a6a', power: 5 }, { az: 160, el: 20, w: 50, h: 40, color: '#ffb070', power: 3 }, { az: 0, el: 78, w: 140, h: 24, color: '#e6e0ff', power: 3 }];
const ATELIER = [{ az: -45, el: 25, w: 34, h: 70, color: '#ffe0b0', power: 7 }, { az: 70, el: 10, w: 14, h: 110, color: '#ffb060', power: 8 }, { az: 180, el: 30, w: 80, h: 40, color: '#fff0dd', power: 3 }, { az: 0, el: 78, w: 160, h: 26, color: '#fff4e4', power: 4 }];
const nuit = (o) => ({ sky: { color: '#dcd6ff', intensity: 0.6 }, light: softbox(NUIT, '#0b0912'), env: 0.85, bg: ['#151020', '#33223f', 'rgba(190,50,60,.22)'], lift: 220, exposure: 1.25, bloom: [0.2, 0.45, 0.94], vignette: 0.42, saturation: 1.0, sharpen: 0.4,
  sun: { pos: [0.7, 1.5, 1.1], color: '#ffe2c4', intensity: 2.6 }, rim: { pos: [-1.1, 0.7, -0.8], color: '#cfd0ff', intensity: 1.2 }, ...o });
const tous = (s, ...l) => s.on((t) => l.forEach((o) => o.userData.tick?.(t)));
const lampe = (s, c, i, d, p) => { const l = new THREE.PointLight(c, i, d); l.position.set(...p); s.add(l); return l; };
/** gerbes d'étincelles : [{ t, at, n, v, dir }] */
function gerbes(L, { color = '#ffc46a', power = 3, taille = 0.02, vie = 0.7, g = 5 } = {}) {
  const R = rng(91), P = L.flatMap((b) => Array.from({ length: b.n ?? 120 }, () => { const a = R() * 6.28319, e = Math.acos(2 * R() - 1), v = (b.v ?? 2.5) * (0.25 + R()); return { b, d: [Math.sin(e) * Math.cos(a) * v + (b.dir?.[0] ?? 0), Math.cos(e) * v + (b.dir?.[1] ?? 0.6), Math.sin(e) * Math.sin(a) * v + (b.dir?.[2] ?? 0.6)], l: vie * (0.4 + R()) }; }));
  return sparks(P.length, (i, t) => { const { b, d, l } = P[i], q = t - b.t; if (q < 0 || q > l) return [0, -50, 0, 0]; return [b.at[0] + d[0] * q, Math.max(0.01, b.at[1] + d[1] * q - g * q * q * 0.5), b.at[2] + d[2] * q, taille * (1 - q / l)]; }, { color, power });
}
/** volutes de poussière : [{ t, at, r, n }] */
function poussiere(L, { color = '#b9a5a8', opacite = 0.16, vie = 1.6 } = {}) {
  const tex = canvasTexture(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const R = rng(37), g = new THREE.Group(), P = L.flatMap((b) => Array.from({ length: b.n ?? 10 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0 })); g.add(m); const a = R() * 6.28319; return { m, b, a, v: 0.4 + R(), h: R() }; }));
  g.userData.tick = (t) => P.forEach(({ m, b, a, v, h }) => { const q = (t - b.t) / vie; m.visible = q > 0 && q < 1; if (!m.visible) return; const e = 1 - (1 - q) ** 3, r = (b.r ?? 1) * e * v; m.position.set(b.at[0] + Math.cos(a) * r, b.at[1] + h * 0.5 * (b.r ?? 1) * e + 0.05, b.at[2] + Math.sin(a) * r); m.scale.setScalar((b.r ?? 1) * (0.3 + e * 0.9)); m.material.opacity = opacite * (1 - q) * Math.min(1, q * 8); });
  return g;
}
/** hasard propre à chaque objet (les graines voisines de rng() se ressemblent trop) */
const hz = (i) => { const x = Math.sin(i * 12.9898 + 4.137) * 43758.5453, q = rng(Math.floor((x - Math.floor(x)) * 2.1e9) + 1); q(); return q; };
const secousse = (s, L) => s.on((t) => { for (const [t0, a] of L) { const q = t - t0; if (q > 0 && q < 0.5) { const e = a * Math.exp(-q * 9); s.scene.position.set(Math.sin(q * 71) * e, Math.sin(q * 93 + 1) * e, 0); return; } } s.scene.position.set(0, 0, 0); });

export const scenes = {
  // 1. Accroche violente : le cadenas du colis explose, la clé jaillit, un robot l'attrape.
  hook: async (at, subs, dur) => {
    const choc = 0.42, prise = at[1] + 0.1, yeux = at[2] - 0.05;
    const s = await shot(nuit({ beauty: beau(0.005, 28), size: 1.6, transition: 'cut' }));
    const sol = await surface('concrete_floor_worn_001', { repeat: 3, color: '#cfc4cc' }), c = O.colis(1.5, 1.05, 1); c.position.set(0, 0, -0.62); s.add(floor(sol, { size: 14 }), c);
    const L = O.eclatsCadenas('Cdiscount'), org = [0, 0.56, 0.06], R = rng(5);
    const vitesse = (x, y, f = 1) => [x * 7 * f + (R() - 0.5) * 1.2, (y + 0.12) * 6 * f + 0.9 + R() * 0.9, 1.2 + R() * 3.0];
    const corps = L.map((e) => ({ points: e.points, pos: [org[0] + e.centre[0], org[1] + e.centre[1], org[2] + e.centre[2]], vel: vitesse(...e.centre), spin: [(R() - 0.5) * 22, (R() - 0.5) * 22, (R() - 0.5) * 22], rebond: 0.3 }));
    corps.push({ half: [0.22, 0.2, 0.04], pos: [0, org[1] + 0.45, org[2]], vel: [-1.6, 3.4, 0.5], spin: [2, 3, 9], rebond: 0.35 });
    const sim = await simule({ corps, dur: 3.6, fixes: [{ pos: [0, 0.525, -0.62], half: [0.75, 0.525, 0.5] }] });
    const anse = new THREE.Group(), am = O.anse(); am.position.y = -0.21; anse.add(am); L.forEach((e) => s.add(e.mesh)); s.add(anse);
    // temps ralenti juste après le choc
    const tps = (t) => { const q = t - choc; return q < 0 ? 0 : q < 0.1 ? q : q < 2.0 ? 0.1 + (q - 0.1) * 0.17 : 0.423 + (q - 2.0) * 1.1; };
    const cle = O.cle({ rough: 0.2 }), eti = O.etiquette('mot de passe', 0.62, 0.2), kg = new THREE.Group(); kg.add(cle); eti.position.set(-0.36, -0.14, 0.03); kg.add(eti); s.add(kg);
    const rob = O.robot(); s.add(rob); const lr = lampe(s, ROUGE, 0, 2.5, [0, 0.6, 0.5]);
    const ess = O.essaim(46, (i, t, o) => { const Q = hz(i + 40), a = Q(), b = Q(), d = Q(); o.position.set((a - 0.5) * 5.2, 0.5 + b * 3.4, -2.2 - d * 4.5); o.position.y += Math.sin(t * 2 + i) * 0.05; o.rotation.set(0.12, -o.position.x * 0.12, 0); const k = clamp((t - yeux - Q() * 0.45) / 0.12); o.scale.setScalar(k > 0 ? 1.35 * back(k) : 0.0001); }, { avecCle: false, ombres: false }); s.add(ess);
    const et = gerbes([{ t: choc, at: [0.05, 0.6, 0.2], n: 420, v: 2.4, dir: [0, 0.8, 1.2] }, { t: prise, at: [0.1, 0.78, 0.85], n: 90, v: 1 }], { taille: 0.022, vie: 1.1, g: 2.5 }); s.add(et); tous(s, et, ess);
    const eclair = lampe(s, '#ffd9a0', 0, 5, [0, 0.8, 1.0]); secousse(s, [[choc, 0.035], [prise, 0.012]]);
    s.on((t) => {
      const u = tps(t); L.forEach((e, i) => sim(i, u, e.mesh)); sim(L.length, u, anse); eclair.intensity = 2.6 * Math.exp(-Math.max(0, t - choc) * 12) * (t >= choc);
      // la clé : jaillit puis flotte, tourne vers nous
      const q = clamp((t - choc) / (prise - choc)), e = 1 - (1 - q) ** 2.2; kg.visible = t >= choc; const pk = V(lerp(0, 0.06, e), lerp(0.55, 0.8, e) + Math.sin(q * 3.1) * 0.1, lerp(0.06, 0.85, e));
      // robot : percute, rebondit, revient prendre la clé, puis s'approche de nous
      const a = clamp(t / choc), b = clamp((t - choc) / 0.4), r = inOut(clamp((t - prise + 0.55) / 0.55)), f = ramp(t, prise + 0.12, 0.7, inOut);
      if (t < choc) { rob.position.set(lerp(0.75, 0.05, a ** 1.6), lerp(1.35, 0.74, a ** 1.6), lerp(1.15, 0.34, a ** 1.6)); rob.rotation.set(0.6, Math.PI + 0.55, 0.2); }
      else if (r <= 0) { rob.position.set(0.05 + b * 1.6, 0.74 + b * 1.1, 0.34 + b * 0.3); rob.rotation.set(0.6 - b * 2, Math.PI + 0.55 - b * 2, b * 2); }
      else { rob.position.set(lerp(1.3, 0.06, r), lerp(1.7, 1.02, r) + f * 0.03, lerp(0.2, 0.5, r) + f * 0.06); rob.rotation.set(lerp(-0.5, 0.1, r), lerp(-0.8, 0.0, r) + Math.sin(t * 2.4) * 0.12 * f, lerp(0.9, 0, r)); }
      rob.scale.setScalar(1.0); rob.userData.oeil.emissiveIntensity = 1.2 + 0.7 * ramp(t, prise, 0.15); lr.position.copy(rob.position).add(V(0, 0, 0.5)); lr.intensity = 0.12 + 0.12 * f;
      if (t > prise) pk.set(rob.position.x, rob.position.y - 0.26, rob.position.z + 0.4); kg.position.copy(pk);
      kg.rotation.set(Math.sin(t * 1.3) * 0.12, (1 - e) * 5.2 + Math.sin(t * 1.5) * 0.1, (1 - e) * 2.4 - 0.12); kg.scale.setScalar(lerp(0.36, 0.46, e));
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.4, 0.8, 3.1], look: [0.06, 0.68, 0], roll: 0.05 }, { k: k(choc), pos: [0.16, 0.72, 2.75], look: [0.02, 0.62, 0] }, { k: k(prise - 0.2), pos: [-0.3, 0.75, 3.05], look: [0.02, 0.74, 0.3], roll: -0.03 }, { k: k(prise + 0.7), pos: [-0.05, 0.9, 2.75], look: [0.06, 0.9, 0.5] }, { k: k(yeux), pos: [0.0, 0.95, 2.85], look: [0.06, 0.93, 0.5] }, { k: 1, pos: [0.1, 1.2, 4.6], look: [0.04, 1.3, 0.2] }]);
    return s;
  },

  // 2. L'électro-aimant arrache tes données au téléphone, une par une.
  aimant: async (at, subs, dur) => {
    const pose = 0.34, T = [at[1] + 0.25, at[1] + 0.95, at[2] + 0.35, at[3] + 0.4], lev = at[4] + 0.15;
    const s = await shot(nuit({ beauty: beau(0.0045, 26), size: 2, transition: 'cut', bg: ['#0a0710', '#22111f', 'rgba(255,60,40,.2)'] }));
    s.add(mirrorFloor({ size: 14, tint: '#0c0811', reflect: 0.3, res: 720 }));
    const tel = phone({ color: '#6c6a80', screen: (g, t) => {
      const l = g.createLinearGradient(0, 0, 0, 1170); l.addColorStop(0, '#241a3d'); l.addColorStop(1, '#120d20'); g.fillStyle = l; g.fillRect(0, 0, 540, 1170); g.textAlign = 'center';
      O.icone(g, 270, 190, 130, '#f4efff'); g.fillStyle = '#ff3b2c'; g.beginPath(); g.arc(342, 138, 32, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 42px M'; g.fillText('1', 342, 153);
      for (let i = 0; i < 4; i++) { const parti = t > T[i]; g.fillStyle = parti ? 'rgba(255,50,35,.28)' : 'rgba(255,255,255,.1)'; g.beginPath(); g.roundRect(50, 330 + i * 165, 440, 120, 26); g.fill(); g.strokeStyle = parti ? '#ff4a38' : 'rgba(255,255,255,.35)'; g.lineWidth = 5; g.setLineDash(parti ? [18, 14] : []); g.stroke(); g.setLineDash([]); }
    } });
    const G = new THREE.Group(); tel.scale.setScalar(8.4); G.add(tel); s.add(G);
    const plq = (txt, w) => { const p = sign(w, 0.14, (g, t, W, H) => { g.fillStyle = '#e9e4f2'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a1424'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.66}px M`; g.fillText(txt, W / 2, H * 0.55, W * 0.86); for (const x of [0.045, 0.955]) { g.beginPath(); g.arc(W * x, H / 2, 9, 0, 7); g.fill(); } }, { depth: 0.03, color: '#a9adba', roughness: 0.45 }); return p; };
    const cle = new THREE.Group(), kk = O.cle({ rough: 0.2 }); kk.scale.setScalar(0.5); cle.add(kk); const et = O.etiquette('mot de passe', 0.42, 0.13); et.position.set(-0.03, 0.02, 0.05); cle.add(et);
    const objets = [plq('NOM', 0.46), plq('ADRESSE', 0.46), plq('NAISSANCE', 0.46), cle]; objets.forEach((o) => s.add(o));
    const ai = O.aimant(); s.add(ai); const la = lampe(s, ROUGE, 0, 4, [0, 1.6, 0.3]);
    const dep = (i) => V(0, 0.71 + (0.5 - (390 + i * 165) / 1170) * 1.29, 0.075 + i * 0.0 + (0.5 - (390 + i * 165) / 1170) * -0.14), arr = [[-0.2, -0.17, 0.3, 0.25], [0.2, -0.2, 0.26, -0.4], [-0.02, -0.3, 0.34, 0.12], [0.06, -0.44, 0.36, -0.12]];
    const yA = (t) => lerp(3.3, 1.86, inOut(clamp(t / 1.55))) + 2.6 * Math.pow(clamp((t - lev) / 1.2), 2);
    const g = gerbes([...T.map((x, i) => ({ t: x + 0.24, at: [arr[i][0], 1.72, 0.4], n: 80, v: 1.2 })), { t: pose, at: [0, 0.05, 0.1], n: 60, v: 1.4 }], { taille: 0.016 }), p = poussiere([{ t: pose, at: [0, 0, 0.1], r: 0.8, n: 16 }]); s.add(g, p); tous(s, tel, g, p); secousse(s, [[pose, 0.03], ...T.map((x) => [x + 0.24, 0.01])]);
    const rays = beams({ n: 4, color: '#ff3a28', from: [0, 1.8, 0.05], length: 1.5, radius: 0.28, spread: 0.5, intensity: 0.12 }); s.add(rays);
    s.on((t) => {
      const c = clamp(t / pose), y = 1.6 * (1 - c * c); G.position.set(0, 0.68 + y, 0); G.rotation.set(-0.11, 0.0, t < pose ? 0 : 0.05 * Math.exp(-(t - pose) * 6) * Math.sin((t - pose) * 26));
      ai.position.set(0.03 * Math.sin(t * 2.1), yA(t), 0.12); ai.rotation.z = 0.03 * Math.sin(t * 1.8); const on = ramp(t, 1.3, 0.25); ai.userData.feu.emissiveIntensity = 0.3 + 1.6 * on; la.position.y = yA(t) - 0.3; la.intensity = 0.7 * on; rays.visible = on > 0.1 && t < lev + 0.3; rays.position.y = yA(t) - 1.9;
      objets.forEach((o, i) => {
        const d = dep(i), q = clamp((t - T[i]) / 0.24), e = q * q, [ax, ay, az, rz] = arr[i], trem = on * 0.006 * clamp(1 - (T[i] - t) / 0.7) * (q <= 0);
        o.position.set(lerp(d.x, ai.position.x + ax, e) + Math.sin(t * 83 + i) * trem, lerp(d.y + y, yA(t) + ay, e), lerp(d.z, 0.12 + az, e) + Math.abs(Math.sin(t * 61 + i)) * trem * 2);
        o.rotation.set(-0.11 * (1 - e) + Math.sin(e * 3.14) * 1.2, 0, rz * e + (q >= 1 ? 0.12 * Math.exp(-(t - T[i] - 0.24) * 6) * Math.sin((t - T[i]) * 30) : 0));
      });
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.5, 0.35, 3.7], look: [0, 0.8, 0], roll: 0.04 }, { k: k(1.5), pos: [0.4, 0.75, 4.4], look: [0, 1.18, 0.05] }, { k: k(T[2]), pos: [-0.4, 0.85, 4.1], look: [0, 1.3, 0.1] }, { k: k(T[3] + 0.35), pos: [-0.15, 1.0, 3.5], look: [0, 1.52, 0.2], roll: -0.03 }, { k: 1, pos: [0.15, 0.6, 4.2], look: [0, 1.95, 0.1] }]);
    return s;
  },

  // 3. La carte bancaire tient bon dans son bloc de verre ; un cadenas neuf claque sur le colis ; puis la lumière tombe.
  carte: async (at, subs, dur) => {
    const coups = [0.5, 1.15, 2.2, 2.85], clac = at[3] + 0.35, noir = at[4] - 0.15, X = 2.3;
    const s = await shot(nuit({ beauty: beau(0.0045, 26), size: 2.2, transition: 'whip', bg: ['#0d0a16', '#2a1a33', 'rgba(255,190,120,.16)'] }));
    s.add(mirrorFloor({ size: 14, tint: '#0d0a13', reflect: 0.32, res: 720 }));
    const soc = mesh(slab(1.25, 0.5, 0.7, 0.04, 0.02), mat.metal('#3a3645', 0.35), [0, 0.25, 0]); s.add(soc, mesh(slab(1.1, 0.04, 0.5, 0.02, 0.01), O.laiton(), [0, 0.51, 0]));
    const carte = new THREE.Group(), tx = canvasTexture(1000, 630, (g) => { const l = g.createLinearGradient(0, 0, 1000, 630); l.addColorStop(0, '#ffcf70'); l.addColorStop(1, '#e8862e'); g.fillStyle = l; g.fillRect(0, 0, 1000, 630); g.globalAlpha = 0.16; g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(900, 80, 130 + i * 110, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#f4e5b8'; g.beginPath(); g.roundRect(90, 210, 150, 115, 20); g.fill(); g.strokeStyle = '#8c6a2a'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(90, 267); g.lineTo(240, 267); g.moveTo(165, 210); g.lineTo(165, 325); g.stroke(); g.fillStyle = '#3a1c06'; g.font = '900 88px M'; g.fillText('CARTE', 90, 140); g.font = '800 78px M'; g.fillText('••••  ••••  ••••', 90, 460); });
    carte.add(mesh(slab(0.8, 0.5, 0.02, 0.035, 0.005), mat.plastic('#e8862e')), mesh(new THREE.PlaneGeometry(0.775, 0.478), new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.35, clearcoat: 0.6 }), [0, 0, 0.0115], false)); carte.position.set(0, 0.96, 0); s.add(carte);
    const verre = mesh(slab(1.02, 0.82, 0.3, 0.05, 0.02), new THREE.MeshPhysicalMaterial({ color: '#cfe0ff', roughness: 0.04, transparent: true, opacity: 0.13, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), [0, 0.95, 0], false); s.add(verre);
    const aretes = mesh(O.colle([[-1, 0.5], [1, 0.5]].flatMap(([a]) => [-1, 1].map((b) => new THREE.CylinderGeometry(0.006, 0.006, 0.74, 8).translate(a * 0.505, 0.95, b * 0.145))).concat([-1, 1].map((b) => new THREE.CylinderGeometry(0.006, 0.006, 0.94, 8).rotateZ(Math.PI / 2).translate(0, 1.355, b * 0.145)))), mat.light('#cfe0ff', 0.9), [0, 0, 0], false); s.add(aretes);
    const r1 = O.robot(), r2 = O.robot(); s.add(r1, r2);
    const col = O.colis(1.3, 0.95, 0.9), cad = O.cadenas('NOUVEAU', '#2f6a52', '#eafff2'); col.position.set(X, 0, -0.45); s.add(col, cad);
    const g = gerbes([...coups.map((t, i) => ({ t, at: [i % 2 ? 0.45 : -0.42, 1.12, 0.25], n: 130, v: 1.7 })), { t: clac, at: [X, 0.6, 0.25], n: 170, v: 1.8 }], { taille: 0.018 }), p = poussiere([{ t: clac, at: [X, 0.3, 0.2], r: 0.7, n: 12 }]); s.add(g, p); tous(s, g, p); secousse(s, [...coups.map((c) => [c, 0.014]), [clac, 0.03]]);
    const l = lampe(s, ROUGE, 0, 5, [X, 1.5, 1.0]), vert = lampe(s, '#4dffae', 0, 1.6, [X, 0.9, 0.5]);
    const yeux = O.essaim(26, (i, t, o) => { const Q = hz(i + 7); o.position.set(X + (Q() - 0.5) * 3.2, 0.75 + Q() * 1.7, -1.6 - Q() * 2.2); o.rotation.set(0.1, (X - o.position.x) * 0.2, 0); o.scale.setScalar(t > noir + 0.1 + Q() * 0.3 ? 1.2 : 0.0001); }, { avecCle: true, ombres: false }); s.add(yeux); tous(s, yeux);
    const env0 = s.scene.environmentIntensity, soleil = s.sun.intensity, ciel = s.sky.intensity;
    s.on((t) => {
      [[r1, -1, coups[0], coups[2]], [r2, 1, coups[1], coups[3]]].forEach(([r, c, a, b]) => {
        const f = (h) => { const q = t - h; return q < 0 ? Math.pow(clamp(-q / 0.42), 1.5) : Math.sin(clamp(q / 0.95) * Math.PI / 2); }, d = Math.min(f(a), f(b)), fuite = ramp(t, coups[3] + 0.5, 0.7);
        r.position.set(c * (0.42 + d * 0.28 + fuite * 1.2), 1.16 + d * 0.22 + fuite * 1.4, 0.4 + d * 0.42); r.rotation.set(0.25 - d * 0.4, Math.PI - c * 0.45 + c * d * 0.9, c * d * 0.5);
      });
      carte.rotation.y = 0.05 * Math.sin(t * 1.4); const q = clamp((t - clac + 0.36) / 0.36), ya = q * q; cad.position.set(X, lerp(1.22 + 0.9 * (1 - ramp(t, at[2] - 0.5, 0.5)), 0.56, ya), 0.14); cad.rotation.set(0, (1 - q) * (0.5 + 0.3 * Math.sin(t * 3)), t > clac ? 0.09 * Math.exp(-(t - clac) * 5) * Math.sin((t - clac) * 24) : 0.2 * (1 - q)); cad.userData.anse.position.y = 0.25 + 0.09 * (1 - ramp(t, clac, 0.08)); vert.intensity = 0.35 * Math.exp(-Math.max(0, t - clac - 0.1) * 1.4) * (t > clac);
      const n = ramp(t, noir, 0.16); s.scene.environmentIntensity = env0 * (1 - 0.72 * n); s.sun.intensity = soleil * (1 - 0.85 * n); s.sky.intensity = ciel * (1 - 0.7 * n); l.intensity = 0.9 * n; yeux.userData.oeil.emissiveIntensity = 2.2;
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.7, 1.25, 4.3], look: [0, 1.0, 0], roll: -0.04 }, { k: k(2.4), pos: [0.4, 1.1, 3.7], look: [0, 1.02, 0] }, { k: k(at[2] - 0.45), pos: [0.5, 1.1, 3.8], look: [0.03, 1.0, 0] }, { k: k(at[2] + 0.2), pos: [X + 0.4, 1.1, 3.8], look: [X, 1.02, 0] }, { k: k(clac - 0.1), pos: [X + 0.25, 1.05, 3.3], look: [X, 0.8, 0] }, { k: k(noir), pos: [X - 0.1, 1.0, 3.2], look: [X, 0.76, 0] }, { k: 1, pos: [X - 0.15, 1.15, 4.4], look: [X, 1.12, -0.2] }]);
    return s;
  },

  // 4. Chaque robot a sa copie de la clé ; l'essaim file vers un mur de portes sans fin.
  robots: async (at, subs, dur) => {
    const part = at[1] - 0.05, Z = -9, DX = 1.5, DY = 2.75, NX = 13, NY = 13, N = NX * NY, couleurs = ['#7b3140', '#2f5a64', '#b0803a', '#4a3b6b', '#3c6148', '#8a8f9c'];
    const s = await shot(nuit({ beauty: beau(0.0035, 28), size: 13, transition: 'zoom', fog: ['#120b1a', 10, 34], sun: { pos: [0.35, 0.9, 1.0], color: '#ffe2c4', intensity: 2.4 } }));
    const pl = (i) => [((i % NX) - (NX - 1) / 2) * DX, Math.floor(i / NX) * DY, Z], mur = await surface('concrete_wall_003', { repeat: 8, color: '#8b7f95' });
    s.add(mesh(new THREE.PlaneGeometry(40, 44), mur, [0, 16, Z - 0.1]), floor(await surface('concrete_floor_worn_001', { repeat: 8, color: '#b3a7b2' }), { size: 44 }));
    const im = (geo, m, f) => { const x = swarm(geo, m, N, f); x.castShadow = x.receiveShadow = true; s.add(x); return x; }, bois = im(O.PORTE.bois, O.peinture('#ffffff'), (i, t, o) => o.position.set(...pl(i))); im(O.PORTE.or, O.laiton(), (i, t, o) => o.position.set(...pl(i))); im(O.PORTE.trou, mat.matte('#050505'), (i, t, o) => o.position.set(...pl(i)));
    for (let i = 0; i < N; i++) bois.setColorAt(i, new THREE.Color(couleurs[(i * 7 + Math.floor(i / NX) * 3) % 6]));
    im(O.colle([slab(1.24, 0.09, 0.2, 0.02, 0.01).translate(0, 2.17, 0.02), slab(0.09, 2.15, 0.2, 0.02, 0.01).translate(-0.57, 1.06, 0.02), slab(0.09, 2.15, 0.2, 0.02, 0.01).translate(0.57, 1.06, 0.02), slab(1.5, 0.12, 0.5, 0.02, 0.01).translate(0, -0.07, 0.1)]), mat.matte('#cfc6cc', 0.7), (i, t, o) => o.position.set(...pl(i)));
    const amp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 16, 12), new THREE.MeshBasicMaterial(), N), ob = new THREE.Object3D(), col = new THREE.Color(); amp.frustumCulled = false; for (let i = 0; i < N; i++) { const [x, y] = pl(i); ob.position.set(x, y + 2.36, Z + 0.1); ob.updateMatrix(); amp.setMatrixAt(i, ob.matrix); amp.setColorAt(i, col); } s.add(amp);
    const n = 150, arrive = (i) => 1.5 + 0.9 * hz(i + 3)() + 0.03 * Math.floor(((i * 37) % N) / NX) * 1.5, cible = Array.from({ length: n }, (_, i) => (i * 37 + 5) % N);
    const ess = O.essaim(n, (i, t, o) => {
      const Q = hz(i + 900), d = V((Q() - 0.5) * 9, 0.5 + Q() * 5, 1.5 + Q() * 6 - 0.5), T = part + arrive(i), q = clamp((t - part - Q() * 0.5) / (T - part)), e = inOut(q), [x, y, z] = pl(cible[i]), f = V(x + 0.4, y + 1.35, z + 1.05);
      if (Math.abs(d.x) < 1.1 && d.z > 1) d.x += d.x < 0 ? -1.4 : 1.4; const b = Math.sin(e * Math.PI) * (1.5 + Q() * 2);
      o.position.set(lerp(d.x, f.x, e) + Math.sin(t * 2 + i) * 0.08 * (1 - e), lerp(d.y, f.y, e) + b * 0.4, lerp(d.z, f.z, e)); o.rotation.set(0.1 + Math.sin(e * Math.PI) * 0.5, Math.PI, Math.sin(t * 3 + i) * 0.1); o.scale.setScalar(1.5);
    }); s.add(ess); tous(s, ess);
    const chef = O.robot({ avecCle: true }); chef.scale.setScalar(1.5); s.add(chef); const lc = lampe(s, ROUGE, 2, 4, [0, 1.5, 4]), lm = lampe(s, ROUGE, 0, 26, [0, 7, Z + 5]);
    s.on((t) => {
      for (let i = 0; i < N; i++) { const [x, y] = pl(i), r = Math.hypot(x, y - 6), k = clamp((t - part - 1.35 - r * 0.085) / 0.12); amp.setColorAt(i, col.set('#ffd9a0').multiplyScalar(1.2).lerp(new THREE.Color(ROUGE).multiplyScalar(2), k)); } amp.instanceColor.needsUpdate = true;
      const demi = inOut(clamp((t - part + 0.3) / 0.45)), v = Math.pow(clamp((t - part - 0.1) / 2.0), 2); chef.position.set(0.0 + 0.4 * v, 1.55 + Math.sin(t * 3) * 0.03 + v * 5, 3.9 - v * 11.6); chef.rotation.set(0.05 + v * 0.3, demi * Math.PI + 0.15 * Math.sin(t * 2.5), demi * (1 - demi) * 1.6); lc.position.copy(chef.position).add(V(0, 0, 0.7 * (1 - 2 * demi))); lc.intensity = 0.5; chef.userData.oeil.emissiveIntensity = 1.2 + 0.8 * Math.sin(t * 9) ** 2; lm.intensity = 45 * ramp(t, part + 1.5, 0.9);
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.35, 1.5, 7.2], look: [0.0, 1.4, 3.9], roll: 0.05 }, { k: k(part - 0.1), pos: [0.05, 1.5, 6.6], look: [0, 1.43, 3.9] }, { k: k(part + 0.9), pos: [0.6, 2.1, 8.6], look: [0.2, 3.6, -4], roll: -0.05 }, { k: 1, pos: [-1.2, 5.2, 10.5], look: [0, 6.8, Z] }]);
    return s;
  },

  // 5. PLAN-CHOC : la clé tourne, les portes tombent en dominos, la porte du coffre « boîte mail » saute.
  dominos: async (at, subs, dur) => {
    const go = at[1] - 0.05, boum = at[3] + 0.95, noms = ['', 'JEUX', 'PHOTOS', 'PHOTOS', 'VIDÉOS', 'ACHATS', 'ACHATS', 'VOYAGES', 'MUSIQUE', 'RÉSEAUX', 'COURSES'], n = noms.length, couleurs = ['#8a3040', '#2f6570', '#c08a3a', '#5a4785', '#41704f'];
    const s = await shot(nuit({ beauty: beau(0.0035, 28), size: 6, transition: 'flash', fog: ['#150c1c', 12, 34], sky: { color: '#dcd6ff', intensity: 0.7 }, exposure: 1.25 }));
    const pos = (i) => [0.75 * Math.sin(i * 0.36) , 0, -i * 1.02], tourne = (i) => { const a = pos(i - 0.5), b = pos(i + 0.5); return Math.atan2(a[0] - b[0], a[2] - b[2]); };
    const Zc = pos(n - 1)[2] - 2.35, Xc = pos(n - 1)[0] * 0.6, CY = 1.45;
    const sol = await surface('concrete_floor_worn_001', { repeat: 8, color: '#bfb3bd' }), mur = await surface('concrete_wall_003', { repeat: 0.35, color: '#9a8ea4' }); s.add(floor(sol, { size: 44 }));
    const W = O.murRond(12, 8, CY, 0.6, mur); W.position.x = Xc; W.position.z = Zc; s.add(W); const fond = mesh(new THREE.PlaneGeometry(4, 4), mat.light('#ff7a30', 1.4), [Xc, CY, Zc - 0.9], false); s.add(fond);
    const R = rng(63), corps = [];
    for (let i = 0; i < n; i++) { const a = tourne(i), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), [x, , z] = pos(i); corps.push({ half: [0.5, 1.05, 0.05], pos: [x, 1.051, z], quat: q.toArray(), born: 0, vel: i ? [0, 0, 0] : [-Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9], spin: i ? [0, 0, 0] : [-Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3], friction: 0.75, rebond: 0.05, densite: 1 }); }
    const sim = await simule({ corps, dur: 6, gravite: 9.81 });
    const portes = noms.map((x, i) => { const g = new THREE.Group(), p = O.porte(couleurs[i % 5], x); p.position.y = -1.05; g.add(p); s.add(g); return g; });
    // la porte ronde et les gravats : deuxième simulation, au ralenti
    const gr = [{ half: [0.88, 0.88, 0.17], pos: [Xc, CY, Zc + 0.1], vel: [0.1, 1.9, 5.6], spin: [1.5, 0.4, 0.5], rebond: 0.25 }], ng = 190;
    for (let i = 0; i < ng; i++) { const a = R() * 6.28319, r = 0.95 + R() * 0.35, t = 0.03 + R() * 0.09; gr.push({ half: [t, t * (0.5 + R() * 0.5), t * (0.5 + R() * 0.5)], pos: [Xc + Math.cos(a) * r, Math.max(0.2, CY + Math.sin(a) * r), Zc + 0.16 + R() * 0.2], vel: [Math.cos(a) * (1 + R() * 3), Math.sin(a) * (1 + R() * 2.5) + 1.4, 2.5 + R() * 6], spin: [R() * 14 - 7, R() * 14 - 7, R() * 14 - 7], rebond: 0.25 }); }
    const sim2 = await simule({ corps: gr, dur: 2.2, gravite: 7 }), pc = O.porteCoffre(); s.add(pc); const bloc = new THREE.IcosahedronGeometry(1, 1); { const p = bloc.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 0.82 + 0.26 * Math.sin(x * 5.1 + y * 3.7) * Math.cos(z * 4.3 + x * 2.2) - 0.14 * Math.max(0, y); p.setXYZ(i, x * d, y * d, z * d); } bloc.computeVertexNormals(); } const gv = swarm(bloc, mat.matte('#9d909f', 0.9), ng, (i, t, o) => { const q = t - boum; if (q < 0) { o.scale.setScalar(0.0001); return; } sim2(i + 1, lent(q), o); const h = gr[i + 1].half; o.scale.set(h[0] * 1.2, h[1] * 1.3, h[2] * 1.3); }); gv.castShadow = gv.receiveShadow = true; s.add(gv);
    function lent(q) { return q < 0.1 ? q : 0.1 + (q - 0.1) * 0.45; }
    const cle = O.cle({ rough: 0.2 }); s.add(cle); const a0 = tourne(0), env = Array.from({ length: 90 }, () => [R(), R(), R(), R()]), ev = swarm(O.ENV, O.matEnveloppe(), 90, (i, t, o) => { const q = t - boum - 0.05 - env[i][3] * 0.6; if (q < 0) { o.scale.setScalar(0.0001); return; } const [a, b, c] = env[i], v = lent(q); o.position.set(Xc + (a - 0.5) * 1.1 + (a - 0.5) * 5 * v, CY + (b - 0.5) * 1.1 + (1.2 + b * 2.4) * v - 2 * v * v, Zc + (3 + c * 5) * v); o.rotation.set(q * 3 * a + b * 6, q * 2 * b + c * 6, q * 2 * c); }); ev.castShadow = true; s.add(ev);
    const chute = (i) => go + 0.42 + i * 0.235, et = gerbes([{ t: boum, at: [Xc, CY, Zc + 0.35], n: 420, v: 6, dir: [0, 1, 5] }], { taille: 0.04, vie: 1.5, g: 2.4 }), ec = gerbes([{ t: go - 0.35, at: [0.4, 0.955, 0.1], n: 40, v: 0.5 }], { taille: 0.005, vie: 0.5 }), po = poussiere([...Array.from({ length: n }, (_, i) => ({ t: chute(i) + 0.25, at: [pos(i)[0], 0, pos(i)[2] - 1.6], r: 1.2, n: 7 })), { t: boum, at: [Xc, 1.0, Zc + 0.5], r: 2.6, n: 26 }], { opacite: 0.13 }); s.add(et, po, ec); tous(s, et, po, ec, gv, ev);
    secousse(s, [[go, 0.02], [chute(4), 0.02], [chute(8), 0.03], [boum, 0.09]]); const lb = lampe(s, AMBRE, 0, 16, [Xc + 0.4, CY + 2.2, Zc + 2.6]), lc = lampe(s, '#ffd0a0', 1.2, 2.2, [0.7, 1.6, 1.1]), lw = lampe(s, '#c9b4ff', 10, 9, [Xc + 1.6, 3.4, Zc + 3.2]);
    s.on((t) => {
      portes.forEach((p, i) => sim(i, Math.max(0, t - go), p));
      const rent = inOut(clamp((t - 0.15) / 0.75)), tour = inOut(clamp((t - go + 0.75) / 0.4)); cle.visible = t < go + 0.15; cle.scale.setScalar(0.42); cle.rotation.set(tour * 1.57, Math.PI / 2, 0, 'YXZ'); cle.position.set(0.4, 0.965, lerp(0.75, 0.3, rent));
      sim2(0, t < boum ? 0 : lent(t - boum), pc); if (t < boum) { const b = clamp((t - at[3]) / 0.95); pc.position.x += Math.sin(t * 70) * 0.012 * b; pc.userData.roue.rotation.z = -inOut(b) * 4; }
      lb.intensity = 22 * Math.exp(-Math.max(0, t - boum) * 1.6) * (t > boum) + 10 * (t > boum); fond.material.emissiveIntensity = 0.8 + 0.4 * (t > boum); lc.visible = t < go + 0.5;
    });
    const k = (x) => x / dur, fin = at[3] - 0.15;
    s.cam([{ k: 0, pos: [1.05, 1.2, 1.6], look: [0.36, 1.0, 0.1], roll: 0.05 }, { k: k(go - 0.15), pos: [0.75, 1.08, 1.25], look: [0.38, 0.99, 0.1] }, { k: k(go + 0.55), pos: [2.3, 2.5, 2.9], look: [0.3, 1.1, -1.7], roll: -0.04 }, { k: k(go + 1.7), pos: [2.5, 2.9, -2.4], look: [0.0, 0.95, -6.4], roll: 0.03 }, { k: k(fin), pos: [Xc + 0.6, 2.0, Zc + 7.6], look: [Xc, 1.55, Zc] }, { k: k(boum), pos: [Xc + 0.15, 1.6, Zc + 7.2], look: [Xc, 1.5, Zc] }, { k: 1, pos: [Xc - 0.25, 1.5, Zc + 9.2], look: [Xc, 1.8, Zc + 0.6], roll: -0.04 }], { tremble: 0.002 });
    return s;
  },

  // 6. Le coffre crache son courrier ; tout autour, les casiers s'ouvrent un à un.
  courrier: async (at, subs, dur) => {
    const CY = 2.55, ouv = at[1] + 0.05, s = await shot(nuit({ beauty: beau(0.0035, 28), size: 5, transition: 'cut', sky: { color: '#dcd6ff', intensity: 0.7 }, exposure: 1.2 }));
    s.add(floor(await surface('concrete_floor_worn_001', { repeat: 8, color: '#bfb3bd' }), { size: 40 })); const W = O.murRond(14, 11, CY, 0.5, await surface('concrete_wall_003', { repeat: 0.35, color: '#8d8198' })); s.add(W, mesh(new THREE.PlaneGeometry(3, 3), mat.light('#ff8a3a', 1.1), [0, CY, -0.8], false));
    const P = 0.62, C = []; for (let j = 0; j < 12; j++) for (let i = 0; i < 11; i++) { const x = (i - 5) * P, y = 0.42 + j * P; if (Math.hypot(x, y - CY) > 1.62) C.push([x, y, Math.hypot(x, y - CY)]); }
    const a = (i, t) => { const [, , r] = C[i], k = clamp((t - ouv - (r - 1.6) * 0.42) / 0.3); return k > 0 ? 2.0 * back(k) : 0; }, w = 0.54;
    const panneau = O.colle([slab(w, w, 0.04, 0.03, 0.01), slab(w * 0.74, w * 0.74, 0.014, 0.02, 0.005).translate(0, 0, 0.024)]), serrure = O.colle([new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24).rotateX(Math.PI / 2).translate(0.16, 0, 0.04), slab(0.2, 0.06, 0.01, 0.01, 0.003).translate(0, 0.14, 0.035)]);
    const pose = (i, t, o) => { const q = a(i, t); o.rotation.y = -q; o.position.set(C[i][0] - w / 2 + Math.cos(q) * w / 2, C[i][1], 0.05 + Math.sin(q) * w / 2); };
    const A = swarm(panneau, mat.metal('#6d7486', 0.36), C.length, pose), B = swarm(serrure, O.laiton(), C.length, pose); A.castShadow = A.receiveShadow = true;
    const creux = new THREE.InstancedMesh(new THREE.PlaneGeometry(w * 0.96, w * 0.96), new THREE.MeshBasicMaterial(), C.length), ob = new THREE.Object3D(), col = new THREE.Color(); creux.frustumCulled = false; C.forEach(([x, y], i) => { ob.position.set(x, y, 0.012); ob.updateMatrix(); creux.setMatrixAt(i, ob.matrix); creux.setColorAt(i, col); }); s.add(A, B, creux);
    const R = rng(12), N = 420, K = 60, jet = (i) => ({ half: i < N ? [0.2, 0.13, 0.012] : [0.24, 0.07, 0.02], pos: [(R() - 0.5) * 1.1, CY + (R() - 0.5) * 1.1, -0.2 + R() * 0.2], vel: [(R() - 0.5) * 2.6, 0.8 + R() * 2.4, 3.2 + R() * 3.6], spin: [R() * 12 - 6, R() * 12 - 6, R() * 12 - 6], born: (i % N) / N * 4.6, rebond: 0.1 });
    const J = Array.from({ length: N + K }, (_, i) => ({ ...jet(i), ...(i >= N ? { born: 0.1 + R() * 4 } : {}) })), AV = 0.9, sim = await simule({ corps: J, dur: dur + AV, fps: 40, step: 200, gravite: 6.5 });
    const jete = (d) => (i, t, o) => { const u = t + AV; if (u < J[i + d].born) { o.scale.setScalar(0.0001); return; } sim(i + d, u, o); if (d) o.scale.setScalar(0.5); else o.scale.setScalar(1.18); }, E = swarm(O.ENV, O.matEnveloppe(), N, jete(0)), kg = O.cleGeo().clone().translate(-0.5, 0, 0), F = swarm(kg, O.laiton(), K, jete(N)); E.castShadow = E.receiveShadow = F.castShadow = true; s.add(E, F);
    const ess = O.essaim(9, (i, t, o) => { const Q = hz(i + 70), an = Q() * 6.28 + t * 0.7, r = 1.9 + Q() * 0.7; o.position.set(Math.cos(an) * r, CY + Math.sin(an) * r * 0.9, 1.2 + Q()); o.rotation.set(0.1, Math.sin(t + i) * 0.5, 0); o.scale.setScalar(1.3); }); s.add(ess);
    const b = beams({ n: 5, color: '#ff9a4a', from: [0, 0, 0], length: 5, radius: 0.5, spread: 1.0, intensity: 0.1 }); b.rotation.x = -Math.PI / 2 + 0.1; b.position.set(0, CY, 0); s.add(b); tous(s, A, B, E, F, ess);
    const l1 = lampe(s, '#ff9a4a', 5, 9, [0, CY, -0.35]), l2 = lampe(s, ROUGE, 0, 20, [0, CY + 2, 5.5]);
    s.on((t) => { C.forEach((_, i) => creux.setColorAt(i, col.set('#d42015').multiplyScalar(0.02 + 0.5 * clamp(a(i, t))))); creux.instanceColor.needsUpdate = true; l2.intensity = 26 * ramp(t, ouv + 0.2, 1.4); l1.intensity = 6 + 1.5 * Math.sin(t * 11); });
    s.cam([{ k: 0, pos: [0.5, 1.6, 6.6], look: [0, CY - 0.1, 0], roll: 0.06 }, { k: 0.36, pos: [0.1, 1.9, 8.4], look: [0, CY, 0] }, { k: 1, pos: [-0.9, 2.6, 12], look: [0, CY + 0.35, 0], roll: -0.04 }], { tremble: 0.002 });
    return s;
  },

  // 7. La presse broie la vieille clé, puis frappe une clé différente par compte.
  presse: async (at, subs, dur) => {
    const F = [0.26, at[1] + 0.12, at[1] + 0.72, at[2] + 0.25, at[2] + 0.8, at[3] - 0.08], YA = 0.56, MAILT = at[3] + 0.5;
    const s = await shot({ beauty: beau(0.0045, 26), sky: { color: '#ffe6c4', intensity: 0.7 }, light: softbox(ATELIER, '#140c06'), env: 0.95, bg: ['#2a170d', '#4a2a16', 'rgba(255,190,110,.35)'], size: 2, lift: 220, exposure: 1.22, transition: 'whip', bloom: [0.2, 0.45, 0.93], vignette: 0.36, saturation: 1.0, sharpen: 0.35, sun: { pos: [0.8, 1.6, 1.3], color: '#ffeed6', intensity: 3.6 }, rim: { pos: [-1, 0.8, -0.8], color: '#ffc890', intensity: 2 } });
    const bois = await surface('wood_table_001', { repeat: 2, color: '#b98355' }), vert = new THREE.MeshPhysicalMaterial({ color: '#2d5a4c', roughness: 0.38, metalness: 0.2, clearcoat: 0.6 }), ac = mat.metal('#c3c8d2', 0.2);
    const et = floor(bois, { size: 7 }); s.add(et); const mur = mesh(new THREE.PlaneGeometry(7, 6), await surface('wood_table_001', { repeat: 2, color: '#d3a57c' }), [0, 2, -0.95]); s.add(mur);
    s.add(mesh(slab(1.15, 0.36, 0.8, 0.05, 0.02), vert, [0, 0.18, 0]), mesh(slab(0.72, 0.2, 0.5, 0.03, 0.015), ac, [0, 0.46, 0]));
    for (const x of [-0.47, 0.47]) s.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 32), ac, [x, 0.84, 0]), mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 6), O.laiton(), [x, 1.43, 0])); s.add(mesh(slab(1.2, 0.16, 0.5, 0.04, 0.02), vert, [0, 1.33, 0]));
    const tete = new THREE.Group(); tete.add(mesh(slab(0.84, 0.16, 0.42, 0.03, 0.015), vert, [0, 0.14, 0]), mesh(slab(0.7, 0.08, 0.36, 0.02, 0.01), ac, [0, 0.04, 0]), mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.46, 32), ac, [0, 0.43, 0])); s.add(tete);
    const formes = [['trefle', [0.12, 0.2, 0.1], '#e0534a'], ['carre', [0.2, 0.2, 0.12, 0.16], '#4fa3d8'], ['hexa', [0.1, 0.18, 0.2, 0.1, 0.16], '#7bbf5a'], ['fleur', [0.2, 0.1, 0.2], '#b57be0'], ['rond', [0.2, 0.13, 0.19, 0.1, 0.17], '#ffc14a']], X = [-0.6, -0.33, 0.33, 0.6, 0], crochets = formes.map((_, i) => V(X[i], i === 4 ? 2.1 : 2.02, -0.78));
    const cles = formes.map(([f, d, c], i) => { const g = new THREE.Group(), m = mesh(O.cleGeo(f, d), O.laiton(c, 0.26)); g.add(m); g.userData.e = i === 4 ? 0.72 : 0.5; s.add(g); return g; });
    crochets.forEach((p, i) => s.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 14).rotateX(Math.PI / 2), O.laiton(), [p.x, p.y + 0.02, p.z - 0.06]), mesh(new THREE.SphereGeometry(0.024, 18, 12), O.laiton(), [p.x, p.y + 0.02, p.z + 0.045])));
    s.add(mesh(slab(1.6, 0.1, 0.05, 0.02, 0.01), await surface('wood_table_001', { repeat: 1, color: '#5d3721' }), [0, 2.05, -0.91]));
    const pm = sign(0.62, 0.22, (c, t, W, H) => { c.fillStyle = '#17130f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e0ab4a'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); O.icone(c, 125, H / 2, 120); c.fillStyle = '#ffe3a6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 140px M'; c.fillText('MAIL', 400, H * 0.54, 360); }, { depth: 0.03, color: '#b98232', lit: 0.7 }); pm.position.set(0, 2.4, -0.88); s.add(pm);
    const vieille = O.cle({ rough: 0.3 }); vieille.scale.setScalar(0.6); s.add(vieille); const plate = mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.012, 9), O.laiton('#b07a2c', 0.45), [0, YA + 0.006, 0.02]); plate.scale.z = 0.5; s.add(plate);
    const deb = Array.from({ length: 40 }, (_, i) => { const Q = hz(i + 5), a = Q() * 6.28; return [Math.cos(a) * (0.8 + Q() * 1.6), 0.8 + Q() * 1.5, Math.sin(a) * 1.2 + 0.7, 0.012 + Q() * 0.02, Q() * 9]; }), mi = swarm(new THREE.TetrahedronGeometry(1), O.laiton('#c98f35', 0.35), 40, (i, t, o) => { const q = t - F[0], [vx, vy, vz, r, w] = deb[i]; if (q < 0) { o.scale.setScalar(0.0001); return; } o.position.set(vx * q, Math.max(0.01, YA + vy * q - 4 * q * q), vz * q); o.rotation.set(q * w, q * w * 0.7, 0); o.scale.setScalar(r); }); s.add(mi);
    const ge = gerbes([...F.map((t, i) => ({ t, at: [0, YA + 0.03, 0.1], n: i ? 120 : 260, v: i ? 1.8 : 2.6, dir: [0, 0.5, 0.8] })), { t: MAILT, at: [0, 2.0, -0.7], n: 110, v: 0.9 }], { taille: 0.018 }), po = poussiere([{ t: F[0], at: [0, YA, 0.2], r: 0.6, n: 12 }], { color: '#e8cfa8' }); s.add(ge, po); tous(s, mi, ge, po); secousse(s, F.map((t, i) => [t, i ? 0.012 : 0.035]));
    const l = lampe(s, AMBRE, 0, 3, [0, 0.8, 0.8]), lm = lampe(s, '#ffe0b0', 0, 3, [0.35, 2.3, 0.5]);
    s.on((t) => {
      let d = 1; for (const f of F) { const q = t - f; d = Math.min(d, q < 0 ? clamp(-q / 0.17) ** 0.6 : inOut(clamp((q - 0.06) / 0.28))); } tete.position.y = YA + 0.02 + 0.36 * d; l.intensity = F.reduce((m, f) => Math.max(m, t >= f ? 1.6 * Math.exp(-(t - f) * 9) : 0), 0);
      vieille.visible = t < F[0]; vieille.position.set(0, YA + 0.03, 0.03); vieille.rotation.set(-Math.PI / 2, 0, 0.1); plate.visible = t >= F[0] && t < F[1];
      cles.forEach((c, i) => { const f = F[i + 1], vol = i === 4 ? MAILT - f - 0.2 : 0.5, q = inOut(clamp((t - f - 0.2) / vol)), e = c.userData.e, p = crochets[i]; c.visible = t >= f; c.scale.setScalar(e); const ax = V(-0.5 * e, YA + 0.03, 0.04);
        c.position.set(lerp(ax.x, p.x, q), lerp(ax.y, p.y - 0.085 * e, q) + Math.sin(q * Math.PI) * 0.35, lerp(ax.z, p.z + 0.0, q) + Math.sin(q * Math.PI) * 0.55); const bal = q >= 1 ? 0.35 * Math.exp(-(t - f - 0.2 - vol) * 2.4) * Math.sin((t - f) * 9) : 0; c.rotation.set(lerp(-Math.PI / 2, 0, q), 0, lerp(0, -Math.PI / 2, q) + bal); });
      lm.intensity = 0.35 + 0.4 * ramp(t, MAILT, 0.2);
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.5, 1.15, 2.1], look: [0, 0.68, 0], roll: 0.04 }, { k: k(0.75), pos: [0.3, 1.15, 2.3], look: [0, 0.78, 0] }, { k: k(F[2]), pos: [-0.35, 1.5, 4.3], look: [0, 1.42, -0.3] }, { k: k(F[5]), pos: [-0.1, 1.7, 4.5], look: [0, 1.66, -0.4] }, { k: 1, pos: [0.15, 2.05, 2.0], look: [0, 2.06, -0.8] }]);
    return s;
  },

  // 8. Toutes les portes claquent, les robots s'éteignent ; une seule s'ouvre.
  cta: async (at, subs, dur) => {
    const n = 7, Zf = -11, ouvre = at[2] - 0.1, ferme = (i) => 0.22 + i * 0.24, couleurs = ['#8a3040', '#2f6570', '#c08a3a', '#5a4785', '#41704f'];
    const s = await shot(nuit({ beauty: beau(0.0035, 26), size: 6.5, transition: 'fondu', fog: ['#1a0f1c', 9, 30], bg: ['#0f0a16', '#24152a', 'rgba(255,170,90,.2)'], sun: { pos: [0.3, 1.6, 0.8], color: '#ffe2c4', intensity: 1.8 } }));
    const m = mirrorFloor({ size: 30, tint: '#171019', reflect: 0.34, res: 720 }); s.add(m); const mur = await surface('concrete_wall_003', { repeat: 1, color: '#96879a' }), PX = 1.55, vant = [];
    const pilier = new THREE.BoxGeometry(0.4, 3.6, 0.62), lint = new THREE.BoxGeometry(0.4, 1.35, 1.0);
    for (let i = 0; i < n; i++) for (const c of [-1, 1]) { const z = 0.6 - i * 1.62, h = new THREE.Group(), p = O.porte(couleurs[(i * 2 + (c > 0 ? 1 : 0)) % 5]); p.position.set(0.5, 0, 0); h.add(p); h.position.set(c * PX, 0, z + c * 0.5); s.add(h, mesh(pilier, mur, [c * (PX + 0.12), 1.8, z + 0.81]), mesh(lint, mur, [c * (PX + 0.12), 2.8, z])); vant.push({ h, c, i });
      s.add(mesh(new THREE.PlaneGeometry(1, 2.1).rotateY(-c * Math.PI / 2), mat.matte('#080509'), [c * (PX + 0.5), 1.05, z], false)); const la = mesh(new THREE.SphereGeometry(0.05, 18, 14), mat.light(ROUGE, 4), [c * (PX - 0.1), 2.3, z], false); s.add(la); vant.at(-1).la = la; }
    s.add(mesh(new THREE.BoxGeometry(1.4, 3.6, 0.3), mur, [-1.28, 1.8, Zf]), mesh(new THREE.BoxGeometry(1.4, 3.6, 0.3), mur, [1.28, 1.8, Zf]), mesh(new THREE.BoxGeometry(1.2, 1.5, 0.3), mur, [0, 2.86, Zf]));
    const fin = new THREE.Group(), pf = O.porte('#c98a2c'); pf.position.x = 0.5; fin.add(pf); fin.position.set(-0.5, 0, Zf + 0.12); s.add(fin); const jour = mesh(new THREE.PlaneGeometry(1.2, 2.2), mat.light('#ffb95e', 0.85), [0, 1.08, Zf - 1.6], false); jour.scale.set(3, 2, 1); s.add(jour);
    const prof = [[0.0, 0.5], [0.05, 0.49], [0.09, 0.45], [0.13, 0.36], [0.15, 0.22], [0.17, 0.12], [0.22, 0.04], [0.27, 0], [0.25, -0.01], [0, 0.02]]; const profil = new THREE.SplineCurve(prof.map(([x, y]) => new THREE.Vector2(x, y - 0.5))).getPoints(70).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), or = new THREE.MeshPhysicalMaterial({ color: '#ffb43a', metalness: 0.55, roughness: 0.32, clearcoat: 0.6, emissive: '#4a2600', emissiveIntensity: 0.8 }), cloche = new THREE.Group(); cloche.add(mesh(new THREE.LatheGeometry(profil, 72), or), mesh(new THREE.SphereGeometry(0.07, 24, 18), O.laiton('#a86a20'), [0, -0.52, 0]), mesh(new THREE.TorusGeometry(0.05, 0.014, 12, 32), O.laiton(), [0, 0.04, 0])); cloche.scale.setScalar(1.05); cloche.position.set(0.2, 1.85, Zf - 0.7); s.add(cloche); s.on((t) => (cloche.rotation.z = 0.24 * Math.sin(t * 8) * ramp(t, ouvre, 0.6)));
    const ens = sign(1.3, 0.42, (g, t, W, H) => { g.fillStyle = '#1a120b'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffc868'; g.lineWidth = 7; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = '#ffe6ae'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 130px M'; g.fillText('La Notif', W / 2, H * 0.54, W * 0.86); }, { depth: 0.06, color: '#c08a3a', lit: 0.95 }); ens.position.set(0, 2.5, Zf + 0.24); s.add(ens);
    const cl = O.cle({ rough: 0.2 }); cl.scale.setScalar(0.4); s.add(cl); const nr = 7, dep = Array.from({ length: nr }, (_, i) => { const Q = hz(i + 31); return { half: [0.2, 0.19, 0.2], pos: [(i % 2 ? 1 : -1) * (0.35 + Q() * 0.5), 1.1 + Q() * 1.0, -0.6 - i * 1.15], spin: [Q() * 4 - 2, Q() * 4 - 2, Q() * 4 - 2], born: 0.55 + i * 0.22, rebond: 0.3 }; }), sim = await simule({ corps: dep, dur: dur + 0.2, gravite: 9.81 });
    const rb = dep.map(() => { const r = O.robot({ avecCle: true }); s.add(r); return r; }), g = gerbes([...dep.map((d) => ({ t: d.born, at: d.pos, n: 40, v: 1.1 })), { t: ouvre - 0.05, at: [0.4, 1, Zf + 0.4], n: 70, v: 1 }], { taille: 0.022 }), R = beams({ n: 5, color: '#ffc070', from: [0, 0, 0], length: 8, radius: 0.5, spread: 0.5, intensity: 0.13 }); R.rotation.x = -Math.PI / 2 - 0.05; R.position.set(0, 1.3, Zf); s.add(g, R); tous(s, g);
    const lo = lampe(s, '#ffc070', 0, 16, [0, 1.6, Zf + 1.0]), lr = lampe(s, ROUGE, 10, 9, [0, 2.2, -2]), le = lampe(s, '#ffd9a8', 1.2, 4, [0, 2.2, Zf + 1.6]); secousse(s, vant.filter((v) => v.c > 0).map((v) => [ferme(v.i) + 0.22, 0.014]));
    s.on((t) => {
      vant.forEach(({ h, c, i, la }) => { const q = clamp((t - ferme(i)) / 0.22), e = q * q, rb2 = q >= 1 ? 0.05 * Math.exp(-(t - ferme(i) - 0.22) * 9) * Math.abs(Math.sin((t - ferme(i)) * 22)) : 0; h.rotation.y = (c > 0 ? -Math.PI / 2 : Math.PI / 2) * 1 + (c > 0 ? -1 : -1) * 0 + (1 - e) * 1.15 * -1 * 1 - rb2; la.material.emissive.set(q >= 1 ? '#ffcf86' : ROUGE); la.material.emissiveIntensity = q >= 1 ? 2 : 4; });
      rb.forEach((r, i) => { sim(i, t, r); const off = t > dep[i].born; if (!off) { r.position.y += Math.sin(t * 5 + i) * 0.05; r.rotation.y = Math.sin(t * 1.5 + i) * 0.5; } r.userData.oeil.emissiveIntensity = off ? (t < dep[i].born + 0.35 ? (Math.sin(t * 90) > 0 ? 3 : 0.1) : 0.03) : 3; r.userData.pupille.emissiveIntensity = off ? 0.03 : 4; });
      const a = inOut(clamp((t - ouvre) / 1.0)); fin.rotation.y = a * 1.25; cl.visible = true; const q = fin.rotation.y, kx = 0.9, kz = 0.235; cl.position.set(-0.5 + Math.cos(q) * kx - Math.sin(q) * -kz * 1, 0.965, Zf + 0.12 - Math.sin(q) * kx + Math.cos(q) * kz); cl.rotation.set(inOut(clamp((t - ouvre + 0.6) / 0.45)) * 1.57, Math.PI / 2 + q, 0, 'YXZ');
      lo.intensity = 9 * a; R.visible = a > 0.02; R.children.forEach((b) => (b.material.uniforms.power.value = 0.035 * a)); lr.intensity = 12 * (1 - ramp(t, 1.2, 1.1));
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.35, 1.5, 4.6], look: [0, 1.6, -3], roll: 0.05 }, { k: k(ouvre), pos: [-0.1, 1.6, -3.4], look: [0, 1.85, Zf], roll: -0.02 }, { k: 1, pos: [0, 1.65, -5.3], look: [0, 1.97, Zf] }]);
    return s;
  },
};
