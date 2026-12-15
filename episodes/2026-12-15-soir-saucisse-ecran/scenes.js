// « Le chaud et le froid » : une saucisse traverse une nuit de neige et plonge sous l'écran. Voir storyboard.md.
import { THREE, shot, model, surface, mat, mesh, slab, sign, mirrorFloor, canvasTexture, glow, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { softbox, PRESETS, beams, sparks } from '/engine/studio/fx.js';
import { noise, fbm } from '/engine/studio/ocean.js';
import { phone as telephone } from '/engine/studio/devices.js';
import * as O from './objets.js';
import { verrou, accueil, arcVerrou, champ, pluieTouches, abonne, carte } from './ecrans.js';

const V = O.V, CYAN = '#58e0ff', ORANGE = '#ffb066', SZ = 0.0046; // SZ : surface de l'écran
const beau = (apertureRel, samples = 24, sunSize = 0.2) => ({ samples, apertureRel, sunSize, gloss: 0.012, shutter: 0.3 });
const ciel = (color, intensity) => ({ color, intensity });
/** téléphone dont le verre ne renvoie pas les lampes en pleine image */
const phone = (o) => { const p = telephone(o); p.traverse((m) => { if (m.isMesh && m.material.roughness <= 0.12) { m.material.clearcoat = 0; m.material.specularIntensity = 0.3; } }); return p; };
const tous = (s, ...l) => s.on((t) => l.forEach((o) => o.userData.tick?.(t)));
const ecran = (px, py) => [(px / 540 - 0.5) * 0.0709, (0.5 - py / 1170) * 0.1534]; // pixel de l'écran -> mètres dans le repère du téléphone
const place = (o, x, y, z) => (o.position.set(x, y, z), o);

export const scenes = {
  // 1. Deux téléphones dans la neige : la saucisse ouvre le premier, la moufle s'acharne sur le second.
  hook: async (at, subs, dur) => {
    const ouvre = at[1] + 0.75, pan = at[2] - 0.25, B = 0.19;
    const s = await shot({ beauty: beau(0.0065, 28), sky: ciel('#8fb4ff', 0.75), hdri: 'cobblestone_street_night', env: 0.75, envRotation: 0.6, bg: 'hdri', bgBlur: 0.06, bgIntensity: 0.9, size: 0.42, lift: 220, transition: 'cut',
      sun: { pos: [0.7, 0.9, 0.9], color: '#ffd2a0', intensity: 2.6 }, rim: { pos: [-1, 0.7, -0.6], color: '#5f9dff', intensity: 3 }, exposure: 1.1, bloom: [0.34, 0.5, 0.88], vignette: 0.45, saturation: 1.14, sharpen: 0.4 });
    const h = (x, z) => (fbm(x * 5 + 9, z * 5 + 4, 4) - 0.5) * 0.07 + 0.045 * Math.exp(-Math.pow((z + 0.035) / 0.05, 2)) - 0.02;
    const sol = await O.neige(2.4, h, { repeat: 6, seg: 260 });
    const cadre = (x, scr, ry) => { const g = new THREE.Group(), p = phone({ color: '#39404f', screen: scr }); g.add(p); g.position.set(x, 0.081, 0); g.rotation.set(-0.2, ry, 0); g.userData = p.userData; return g; };
    const A = cadre(0, (g, t) => arcVerrou(g, t, ouvre), 0.05), C = cadre(B, (g, t) => verrou(g, t, 0.06 * Math.abs(Math.sin(Math.max(0, t - pan - 0.35) * 7)), Math.sin(t * 46) * 7 * clamp((t - pan - 0.4) * 4)), -0.1);
    const sau = O.brandie('#c3212b', '#f3ecd9', { spin: -0.5 }), mou = O.moufle('#c3212b', '#f3ecd9'); A.add(sau); C.add(mou);
    const lum = new THREE.PointLight('#7fd4ff', 0, 0.7); lum.position.set(0, 0.0, 0.1); A.add(lum);
    const fl = O.flocons({ n: 420, box: [1.8, 1.0, 1.6], at: [0.15, 0.35, -0.5], size: 0.008, power: 0.9 }), pres = O.flocons({ n: 26, box: [0.7, 0.5, 0.2], at: [0.15, 0.12, 0.2], size: 0.0035, power: 0.8, seed: 8 });
    s.add(sol, A, C, fl, pres); tous(s, A, C, fl, pres);
    s.on((t) => {
      const k = inOut(clamp((t - (at[1] - 0.1)) / (ouvre - at[1] + 0.1))), pose = ramp(t, -0.12, 0.55), fin = ramp(t, ouvre + 0.25, 0.6, inOut), [x0, y0] = ecran(112, 560), [x1] = ecran(428, 560);
      O.pointe(sau, [0.62 - k * 0.15, 0.42, 0.62], 2.6); sau.position.set(lerp(x0, x1, k), y0 + (1 - pose) * 0.02 + fin * 0.02, SZ + 0.001 + (1 - pose) * 0.05 + fin * 0.05); sau.visible = t < pan + 0.22; mou.visible = t > pan + 0.05;
      lum.intensity = 0.012 * ramp(t, ouvre, 0.3);
      const tap = Math.abs(Math.sin(Math.max(0, t - pan - 0.35) * 7)), [x2, y2] = ecran(130, 560);
      O.pointe(mou, [0.72, -0.42, 0.62], 2.7); mou.position.set(x2 + 0.012 * tap, y2, SZ + 0.003 + 0.016 * (1 - tap));
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.07, 0.1, 0.2], look: [-0.008, 0.088, 0], roll: -0.1 }, { k: k(ouvre), pos: [0.03, 0.12, 0.31], look: [0.004, 0.083, 0] }, { k: k(pan), pos: [0.05, 0.12, 0.35], look: [0.006, 0.083, 0] }, { k: k(pan + 0.42), pos: [B - 0.03, 0.115, 0.34], look: [B + 0.004, 0.083, 0] }, { k: 1, pos: [B + 0.01, 0.112, 0.28], look: [B + 0.002, 0.085, 0] }]);
    return s;
  },

  // 2. Le stand de nuit : néon, auvent, plaque fumante, puis la saucisse dégainée.
  stand: async (at, subs, dur) => {
    const tire = at[2] + 0.75, touche = tire + 0.62;
    const s = await shot({ beauty: beau(0.005, 26), sky: ciel('#7fa4ff', 0.5), hdri: 'cobblestone_street_night', env: 0.5, envRotation: 2.2, bg: 'hdri', bgBlur: 0.05, bgIntensity: 0.75, size: 1.5, lift: 220,
      sun: { pos: [0.4, 1.3, 1.2], color: '#ffc58a', intensity: 1.5 }, rim: { pos: [-1, 0.5, 0.5], color: '#4f86ff', intensity: 1.4 }, exposure: 1.08, bloom: [0.4, 0.55, 0.85], vignette: 0.5, saturation: 1.14, sharpen: 0.35, transition: 'fondu' });
    const bois = await surface('wood_table_001', { repeat: 3, color: '#c98f5f' }), acier = mat.metal('#aeb4be', 0.32), noir = mat.metal('#1a1b1f', 0.5), st = new THREE.Group();
    // comptoir et plaque
    st.add(mesh(new THREE.BoxGeometry(1.7, 0.05, 0.62), bois, [0, 0.9, 0]), mesh(new THREE.BoxGeometry(1.64, 0.86, 0.5), bois, [0, 0.44, -0.04]));
    const plaque = mesh(slab(0.86, 0.34, 0.05, 0.02, 0.006), mat.matte('#0c0b0c', 1), [-0.2, 0.95, -0.09]); plaque.rotation.x = -Math.PI / 2; st.add(plaque);
    const nb = 11, grille = O.saucisses(nb, { bend: 0.0035 }), o = new THREE.Object3D(); st.add(grille);
    for (let i = 0; i < 9; i++) st.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.84, 14).rotateZ(Math.PI / 2), acier, [-0.2, 0.985, -0.23 + i * 0.035]));
    const feu = mesh(new THREE.PlaneGeometry(0.8, 0.3), mat.light('#ff5a1a', 1.6), [-0.2, 0.9765, -0.09], false); feu.rotation.x = -Math.PI / 2; st.add(feu);
    // auvent rayé, festons, neige posée
    const toile = canvasTexture(1024, 256, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f0e6d4' : '#c9302c'; g.fillRect(i * 64, 0, 64, 256); } }), tm = new THREE.MeshStandardMaterial({ map: toile, roughness: 0.85, side: THREE.DoubleSide });
    const auv = new THREE.PlaneGeometry(2.0, 0.75, 160, 14); { const p = auv.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = 0.5 - p.getY(i) / 0.75; p.setXYZ(i, x, 2.06 - v * 0.3 - 0.018 * Math.sin(v * Math.PI) + 0.006 * Math.cos(x * 50.2), -0.3 + v * 0.78); } auv.computeVertexNormals(); }
    const fes = new THREE.PlaneGeometry(2.0, 0.13, 192, 6); { const p = fes.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = 0.5 - p.getY(i) / 0.13; p.setXYZ(i, x, 1.76 - v * (0.07 + 0.055 * Math.abs(Math.sin(x * 25.13))), 0.48 + 0.008 * Math.cos(x * 50.2)); } fes.computeVertexNormals(); }
    st.add(mesh(auv, tm), mesh(fes, tm));
    const ng = new THREE.PlaneGeometry(2.04, 0.76, 120, 40), nm = O.poudreuse(4, '#e3ecff', 1); { const p = ng.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = 0.5 - p.getY(i) / 0.76, e = Math.min(1, (1 - v) * 9) * Math.min(1, v * 9 + 0.3); p.setXYZ(i, x, 2.065 - v * 0.3 + (0.045 + 0.045 * fbm(x * 5 + 3, v * 4, 3)) * Math.sqrt(Math.max(e, 0)) - 0.004, -0.31 + v * (0.79 + 0.03 * noise(x * 9, 2))); } ng.computeVertexNormals(); } st.add(mesh(ng, nm));
    for (const x of [-0.88, 0.88]) for (const z of [0.3, -0.32]) st.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 16), noir, [x, 0.95, z]));
    // enseigne au néon 소시지 (saucisse), tracée en tubes
    const neon = new THREE.Group(), nmR = mat.light('#ff4d6a', 5), nmB = mat.light('#ffc060', 4), trait = (p, m = nmR) => neon.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(([x, y]) => V(x, y, 0.03)), false, 'centripetal'), 40, 0.0085, 10), m, [0, 0, 0], false));
    const siot = (x, y, w) => { trait([[x, y + w], [x - w * 0.25, y + w * 0.3], [x - w * 0.8, y - w * 0.35]]); trait([[x + w * 0.02, y + w * 0.6], [x + w * 0.3, y + w * 0.15], [x + w * 0.8, y - w * 0.35]]); }, li = (x) => trait([[x, 0.11], [x, 0], [x, -0.11]]);
    siot(-0.27, 0.03, 0.085); trait([[-0.27, -0.005], [-0.27, -0.07]]); trait([[-0.36, -0.075], [-0.27, -0.075], [-0.18, -0.075]]); siot(-0.055, 0.0, 0.085); li(0.055); trait([[0.12, 0.082], [0.185, 0.082], [0.25, 0.082]]); siot(0.185, -0.01, 0.09); li(0.3);
    const tour = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * 6.28319, q = 4; tour.push([Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / q) * 0.43 - 0.02, Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / q) * 0.165]); } trait(tour, nmB);
    neon.add(mesh(slab(0.96, 0.4, 0.04, 0.05, 0.008), mat.plastic('#15101a', 0.5))); neon.position.set(0.0, 2.34, 0.16); st.add(neon);
    for (const x of [-0.34, 0.34]) st.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 10), noir, [x, 2.08, 0.14]));
    const ln = new THREE.PointLight('#ff5a78', 0.22, 1.8); ln.position.set(0, 2.3, 0.5); s.add(ln);
    // guirlande d'ampoules et lampions
    const amp = mat.light('#ffcf8a', 5); for (let i = 0; i < 11; i++) { const x = -0.85 + i * 0.17, y = 1.6 - 0.05 * Math.sin((i / 10) * Math.PI * 3) ** 2; st.add(mesh(new THREE.SphereGeometry(0.02, 18, 14), amp, [x, y, 0.4], false), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.025, 12), noir, [x, y + 0.027, 0.4])); }
    const l1 = new THREE.PointLight('#ffb468', 0.4, 2.2); l1.position.set(-0.25, 1.4, 0.15); const l2 = new THREE.PointLight('#ffb468', 0.35, 2); l2.position.set(0.75, 1.45, 0.1); s.add(l1, l2);
    // calendrier accroché au montant, 2010
    const cal = sign(0.2, 0.26, (g, t, w, h) => { g.fillStyle = '#f6f0e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9302c'; g.fillRect(0, 0, w, h * 0.3); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '900 150px M'; g.fillText('2010', w / 2, h * 0.16, w * 0.9); g.fillStyle = '#23283a'; g.font = '800 40px M'; for (let i = 0; i < 28; i++) { g.globalAlpha = i % 7 === 6 ? 0.45 : 0.9; g.fillText(String(i + 1), w * (0.12 + (i % 7) * 0.127), h * (0.42 + Math.floor(i / 7) * 0.14)); } }, { depth: 0.008, color: '#8d5a34', roughness: 0.8 }); cal.position.set(0.3, 1.32, 0.02); cal.rotation.y = -0.1; st.add(cal);
    const fondBois = mesh(new THREE.BoxGeometry(1.72, 0.75, 0.03), await surface('wood_table_001', { repeat: 3, color: '#7a4a30' }), [0, 1.3, -0.31]); st.add(fondBois); cal.position.z = -0.28;
    // téléphone sur le comptoir, moufle qui surgit
    const T = new THREE.Group(), tel = phone({ color: '#d9dde6', screen: (g, t) => (t < touche ? verrou(g, 0, 0, 0, 0.25) : carte(g, t - touche)) }); T.add(tel); T.position.set(0.3, 1.012, 0.2); T.rotation.set(-0.32, -0.12, 0); st.add(T);
    st.add(mesh(new THREE.BoxGeometry(0.07, 0.03, 0.06), bois, [0.3, 0.935, 0.17]));
    const sau = O.brandie('#2f6f8f', '#f3ecd9', { spin: -0.4 }); s.add(sau); const eclat = new THREE.PointLight('#9fe0ff', 0, 0.8); eclat.position.set(0.3, 1.05, 0.4); s.add(eclat);
    const vap = O.vapeur({ n: 22, at: [-0.2, 1.02, -0.05], w: 0.7, h: 0.6, size: 0.36, opacity: 0.09, speed: 0.3 }), vs = O.vapeur({ n: 8, at: [0, 0, 0], w: 0.03, h: 0.12, size: 0.06, opacity: 0.05, speed: 0.6, seed: 9 }); s.add(vs);
    const fl = O.flocons({ n: 800, box: [3.4, 3, 2.2], at: [0, 1.6, 1.0], size: 0.013, power: 0.8, speed: 0.45 }), loin = O.flocons({ n: 500, box: [6, 4, 2], at: [0, 1.8, -2.2], size: 0.02, power: 0.6, speed: 0.5, seed: 12 });
    s.add(st, vap, fl, loin); tous(s, tel, vap, vs, fl, loin);
    s.on((t) => {
      for (let i = 0; i < nb; i++) { o.scale.setScalar(1.75); o.position.set(-0.56 + i * 0.072, 1.013, -0.2); o.rotation.set(Math.PI / 2, 0, 0); o.rotateY(t * 0.9 + i * 1.7); o.updateMatrix(); grille.setMatrixAt(i, o.matrix); } grille.instanceMatrix.needsUpdate = true;
      const a = ramp(t, tire - 0.1, 0.5), b = inOut(clamp((t - tire - 0.32) / 0.32)), z = V(0.302, 1.03, 0.222);
      O.pointe(sau, [lerp(0.5, 0.92, b), lerp(-1, -0.12, b), lerp(0.3, 0.4, b)], 2.5);
      sau.position.set(lerp(lerp(0.42, 0.335, a), z.x, b), lerp(lerp(0.75, 1.11, a), z.y, b), lerp(lerp(0.5, 0.36, a), z.z, b)); sau.visible = t > tire - 0.12; vs.position.copy(sau.position).add(V(0.02, 0.03, 0)); vs.visible = a > 0.5;
      fl.visible = t < at[1] + 0.9; fl.material.uniforms.color.value.set('#e6eeff').multiplyScalar(0.8 * (1 - ramp(t, at[1] - 0.1, 0.9))); const nuit = 1 - ramp(t, tire - 0.3, 0.6); s.scene.environmentIntensity = 0.09 + 0.41 * nuit; l1.intensity = 0.28 + 0.12 * nuit; st.userData.ombre ??= (plaque.material.envMapIntensity = 0.3); eclat.intensity = 0.004 * ramp(t, touche, 0.25); feu.material.emissiveIntensity = (1.3 + 0.5 * noise(t * 5, 2)) * (0.25 + 0.75 * nuit);
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.9, 2.75, 2.9], look: [0.0, 2.2, 0.1], roll: -0.04 }, { k: k(at[0] + 1.3), pos: [-0.45, 2.2, 3.3], look: [0.0, 1.9, 0.1] }, { k: k(at[1] + 0.35), pos: [-0.15, 1.95, 1.5], look: [-0.1, 1.04, -0.05] }, { k: k(tire - 0.25), pos: [0.08, 1.72, 1.15], look: [0.02, 0.99, -0.02] }, { k: k(tire + 0.35), pos: [0.22, 1.2, 0.8], look: [0.315, 1.035, 0.2] }, { k: 1, pos: [0.27, 1.12, 0.6], look: [0.315, 1.025, 0.2] }]);
    return s;
  },

  // 3. Dix saucisses d'un côté, quatorze de l'autre : la hausse se mesure à l'œil.
  ventes: async (at, subs, dur) => {
    const plus = at[1] + 0.05;
    const s = await shot({ beauty: beau(0.005, 26), sky: ciel('#ffe0c0', 0.5), light: softbox(PRESETS.or, '#0c0606'), env: 0.6, bg: ['#03100f', '#0c302f', 'rgba(255,190,110,.28)'], size: 0.5, lift: 250, transition: 'whip',
      sun: { pos: [0.6, 1.5, 0.9], color: '#ffe2bd', intensity: 2.6 }, rim: { pos: [-1, 0.7, -0.8], color: '#7fd8d0', intensity: 2.2 }, exposure: 1.1, bloom: [0.3, 0.5, 0.88], vignette: 0.5, saturation: 1.12, sharpen: 0.4 });
    const laiton = mat.metal('#d9a648', 0.2), bois = await surface('wood_table_001', { repeat: 1.2, color: '#b07a50' }), P = 0.0242, G = [-0.083, 0.083];
    const pl = mesh(slab(0.42, 0.2, 0.034, 0.02, 0.006), bois, [0, -0.017, 0]); pl.rotation.x = -Math.PI / 2; s.add(pl, mirrorFloor({ size: 5, tint: '#041413', reflect: 0.4, y: -0.036 }));
    for (const x of G) for (const dx of [-0.03, 0.03]) for (const z of [-0.0165, 0.0165]) { const H = 0.38; s.add(mesh(new THREE.CylinderGeometry(0.0022, 0.0022, H, 14), laiton, [x + dx, H / 2, z]), mesh(new THREE.SphereGeometry(0.0042, 18, 14), laiton, [x + dx, H + 0.002, z])); }
    const n = 24, m = O.saucisses(n, { bend: 0.002 }), o = new THREE.Object3D(); s.add(m);
    const chute = (t, t0, y) => { const q = t - t0, T = 0.26; if (q < 0) return y + 0.5; if (q < T) return y + 0.5 * (1 - (q / T) ** 2); const r = q - T; return y + 0.012 * Math.exp(-r * 11) * Math.abs(Math.sin(r * 22)); };
    const ardoise = sign(0.2, 0.094, (g, t, w, h) => { g.fillStyle = '#1b2023'; g.fillRect(0, 0, w, h); const Q = rng(5); g.globalAlpha = 0.07; g.strokeStyle = '#fff'; for (let i = 0; i < 60; i++) { g.beginPath(); g.moveTo(Q() * w, Q() * h); g.lineTo(Q() * w, Q() * h); g.stroke(); } g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#cfc8b6'; g.font = '800 62px M'; g.fillText('près de', w / 2, h * 0.24, w * 0.8); g.fillStyle = '#e0ae3c'; g.font = '900 170px M'; g.fillText('+40 %', w / 2, h * 0.64, w * 0.86); }, { depth: 0.009, color: '#8d5a34', wires: 0.5, roughness: 0.9 });
    s.add(ardoise); const vap = O.vapeur({ n: 16, at: [0, 0.03, -0.05], w: 0.3, h: 0.4, size: 0.22, opacity: 0.12, speed: 0.3 }), bm = beams({ n: 3, color: '#ffb066', from: [0, 0.9, -0.3], length: 1.5, radius: 0.12, intensity: 0.16 }); s.add(vap, bm); tous(s, vap, bm);
    const lampe = new THREE.PointLight('#ffce7a', 0, 0.5); lampe.position.set(0.083, 0.32, 0.12); s.add(lampe);
    const tr = (i) => (i < 10 ? -1 : i < 20 ? -0.3 + (i - 10) * 0.085 : plus + (i - 20) * 0.17);
    s.on((t) => {
      for (let i = 0; i < n; i++) { const d = i >= 10, r = d ? i - 10 : i, y = 0.0122 + r * P; o.position.set((d ? G[1] : G[0]) - 0.064, chute(t, tr(i), y), 0); o.rotation.set(0, 0, -Math.PI / 2); o.rotateY(i * 2.1); o.scale.setScalar(t < tr(i) ? 0.0001 : 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true;
      const a = t - plus - 0.15; ardoise.position.set(-0.074, lerp(0.62, 0.325, ramp(t, plus + 0.1, 0.5, back)), 0.034); ardoise.rotation.z = 0.12 * Math.exp(-Math.max(a, 0) * 2.5) * Math.sin(Math.max(a, 0) * 9); lampe.intensity = 0.015 * ramp(t, plus, 0.6);
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.3, 0.05, 0.42], look: [0.06, 0.08, 0], roll: 0.07 }, { k: k(plus), pos: [0.16, 0.21, 1.22], look: [-0.012, 0.19, 0] }, { k: 1, pos: [-0.12, 0.24, 1.27], look: [-0.012, 0.2, 0] }]);
    return s;
  },

  // 4. Des pierres n'y font rien ; une étincelle, et tout s'allume.
  pression: async (at, subs, dur) => {
    const zap = at[2] + 0.35;
    const s = await shot({ beauty: beau(0.0055, 28), sky: ciel('#b9d2ff', 0.55), light: softbox(PRESETS.keynote, '#05070c'), env: 0.6, bg: ['#04060c', '#0c1626', 'rgba(70,130,255,.2)'], size: 0.3, lift: 240, transition: 'flash',
      sun: { pos: [-0.6, 1.5, 0.7], color: '#f4ecff', intensity: 2.4 }, rim: { pos: [1.2, 0.2, -0.2], color: '#4f9dff', intensity: 2.6 }, exposure: 1.05, bloom: [0.4, 0.5, 0.86], vignette: 0.5, saturation: 1.12, streak: 0.3, sharpen: 0.4 });
    const tel = phone({ color: '#59616f', screen: (g, t) => champ(g, t, zap) }); tel.rotation.x = -Math.PI / 2; tel.position.y = 0.0046; tel.rotation.z = 0.0; s.add(tel, mirrorFloor({ size: 3, tint: '#070b14', reflect: 0.42 }));
    const rocs = [], dims = [[0.034, 0.013, 0.027], [0.026, 0.0115, 0.022], [0.0185, 0.0095, 0.016]]; let y = 0.0095;
    for (const [i, [a, b, c]] of dims.entries()) {
      const g = new THREE.IcosahedronGeometry(1, 40), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const X = p.getX(q), Y = p.getY(q), Z = p.getZ(q), e = 1 + (fbm(X * 1.6 + i * 7 + 5, Z * 1.6 + Y + 3, 4) - 0.5) * 0.22; p.setXYZ(q, X * a * e, Math.sign(Y) * Math.pow(Math.abs(Y), 0.82) * b * (0.97 + 0.03 * e), Z * c * e); } g.computeVertexNormals();
      const m = await surface('rocks_ground_04', { repeat: 0.35, color: ['#8b8f98', '#b9ab9b', '#6f7886'][i] }); m.roughness = 1; m.normalScale.set(0.5, 0.5); const r = mesh(g, m); r.rotation.y = i * 1.3; rocs.push({ r, y: y + b * 0.97, t0: [-0.3, 0.45, 1.05][i] }); y += b * 1.92; s.add(r);
    }
    const sau = O.saucisse(), doux = new THREE.PointLight('#ffb27a', 0.0025, 0.4); s.add(sau, doux); const cible = V(0.004, 0.0096, 0.052);
    const a1 = O.arc(V(0.0, 0.05, 0.05), cible, { r: 0.0005, amp: 0.006, branches: 3 }), lum = new THREE.PointLight(CYAN, 0, 0.6); s.add(a1, lum); lum.position.set(0, 0.04, 0.07);
    const onde = sparks(90, (i, t) => { const q = t - zap - 0.05 - noise(i, 3) * 0.15, a = i * 2.4, v = 0.05 + 0.09 * noise(i * 1.3, 7); if (q < 0 || q > 0.8) return [0, -1, 0, 0]; return [cible.x + Math.cos(a) * v * q * 2, 0.011 + Math.max(0, 0.16 * noise(i, 9) * q * 1.6 - 0.45 * q * q), cible.z + Math.sin(a) * v * q * 2, 0.0026 * (1 - q / 0.8)]; }, { color: '#9beaff', power: 3 }); s.add(onde);
    const pous = sparks(120, (i, t) => [(noise(i, 1.7) - 0.5) * 0.6, 0.02 + noise(i, 5.2) * 0.25 + t * 0.004, (noise(i, 8.8) - 0.5) * 0.5, 0.0016], { color: '#a9c4ff', power: 0.5 }); s.add(pous);
    tous(s, tel, onde, pous);
    s.on((t) => {
      rocs.forEach(({ r, y, t0 }) => { const q = t - t0, T = 0.24; r.position.set(0, q < 0 ? y + 0.25 : q < T ? y + 0.25 * (1 - (q / T) ** 2) : y + 0.004 * Math.exp(-(q - T) * 14) * Math.abs(Math.sin((q - T) * 30)), -0.026); r.visible = q > 0; });
      const d = inOut(clamp((t - at[2] + 0.35) / 0.65)), e = inOut(clamp((t - zap - 0.5) / 0.5)), p = V(lerp(0.12, 0.012, d), lerp(0.2, 0.03 - e * 0.0195, d), lerp(0.14, 0.066, d) - e * 0.008); O.pointe(sau, [0.5, 0.72, 0.42], 2.4); sau.position.copy(p); doux.position.copy(p).add(V(0, 0.03, 0.03));
      a1.userData.a.copy(p); const f = clamp((t - zap + 0.12) * 12) * (1 - clamp((t - zap - 0.7) * 4)); a1.userData.tick(t, f); lum.intensity = 0.018 * f * (0.7 + 0.3 * noise(t * 30, 1)) + 0.005 * ramp(t, zap, 0.3);
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.16, 0.09, 0.26], look: [0, 0.03, -0.01], roll: -0.05 }, { k: k(at[2] - 0.1), pos: [-0.04, 0.14, 0.31], look: [0, 0.028, 0.004] }, { k: 1, pos: [0.06, 0.24, 0.25], look: [0.004, 0.012, 0.012] }]);
    return s;
  },

  // 5. Sous le verre : la nappe de fils, et le doigt géant qui vient y puiser.
  grille: async (at, subs, dur) => {
    const touche = at[2] + 0.1, K = 30, pas = 0.0021; // écartement des fils
    const s = await shot({ beauty: beau(0.0045, 26), sky: ciel('#a8c8ff', 0.25), light: softbox(PRESETS.cyan, '#02040a'), env: 0.5, bg: ['#01030a', '#061a33', 'rgba(50,160,255,.22)'], size: 0.06, lift: 220, transition: 'zoom',
      sun: { pos: [0.6, -1.2, 0.8], color: '#cfe8ff', intensity: 1.5 }, rim: { pos: [-1, 0.5, -0.8], color: '#ff9a6a', intensity: 3 }, exposure: 1.08, bloom: [0.42, 0.55, 0.82], vignette: 0.5, saturation: 1.14, sharpen: 0.4 });
    const N = 46, lg = N * pas, C0 = V(0, 0, 0), U = { t: { value: 0 }, show: { value: 0 }, hit: { value: 0 }, r: { value: 0.0078 } };
    const fil = (dir) => { // fils transparents : bord lumineux, impulsion de balayage, extinction autour du doigt
      const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.00011, 0.00011, lg, 10, 60).rotateZ(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, c: { value: new THREE.Color(dir ? '#7a8dff' : CYAN) } },
        vertexShader: 'varying vec3 w, n, v; varying float u, id; void main(){ vec4 q = instanceMatrix * vec4(position, 1.); w = q.xyz; u = position.x / ' + lg.toFixed(5) + ' + .5; id = float(gl_InstanceID); n = normalize(normalMatrix * mat3(instanceMatrix) * normal); vec4 p = modelViewMatrix * q; v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
        fragmentShader: 'uniform float t, show, hit, r; uniform vec3 c; varying vec3 w, n, v; varying float u, id; void main(){ float k = show * 1.7 - id / 46. * .7; if (u > k) discard; float f = .35 + 1.3 * pow(1. - abs(dot(normalize(n), normalize(v))), 2.); float sc = exp(-pow((fract(id / 46. - t * .8) - .5) * 16., 2.)); float d = length(w.xz); float p = exp(-fract(u * 3. - t * .9 + id * .37) * 9.); float near = hit * smoothstep(r * 1.5, r * .4, d); vec3 col = c * (f * .42 + sc * .8 + p * .55) * (1. - near * .8) + vec3(1., .62, .2) * near * .55; col += c * exp(-(k - u) * 40.) * step(k, 1.) * 2.; gl_FragColor = vec4(col * smoothstep(.052, .02, d), 1.); }' }), N);
      const o = new THREE.Object3D(); for (let i = 0; i < N; i++) { const q = (i - (N - 1) / 2) * pas; o.position.set(dir ? q : 0, dir ? -0.0005 : 0.0001, dir ? 0 : q); o.rotation.y = dir ? Math.PI / 2 : 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; return m;
    };
    const verre = mesh(new THREE.BoxGeometry(0.16, 0.0012, 0.16), new THREE.MeshPhysicalMaterial({ color: '#9fd4ff', transparent: true, opacity: 0.07, roughness: 0.03, clearcoat: 1, depthWrite: false }), [0, 0.0012, 0], false);
    const dg = O.doigt({ res: 120, long: 0.07 }), g = new THREE.Group(); g.add(dg); s.add(g, verre, fil(0), fil(1));
    // pulpe vers le verre : le doigt arrive presque à plat
    dg.rotation.x = -1.02; const nb = []; for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) nb.push([i * pas + pas / 2, j * pas + pas / 2]);
    const pts = sparks(nb.length, (i, t) => { const [x, z] = nb[i], d = Math.hypot(x, z), h = clamp((t - touche) * 4), k = h * clamp(1.5 - d / 0.0078), tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7); return [x, -0.0002, z, t * 2.2 - d * 60 < 0.2 ? 0 : 0.00055 * (0.55 + 0.45 * tw) * (1 - 0.75 * k)]; }, { color: '#8deaff', power: 2 });
    const mont = sparks(260, (i, t) => { const a = i * 2.39996, r0 = 0.0105 * Math.sqrt((i % 130) / 130), q = t - touche - 0.02 - (i % 37) / 37 * 0.5, u = (q * 1.25 + noise(i, 2) * 0.3) % 1; if (q < 0) return [0, -9, 0, 0]; const e = 1 - u * 0.55; return [Math.cos(a) * r0 * e, u * 0.0062, Math.sin(a) * r0 * e, 0.0005 * Math.sin(u * Math.PI)]; }, { color: '#bff6ff', power: 3 });
    const loin = sparks(220, (i, t) => [(noise(i, 1.3) - 0.5) * 0.14, -0.004 - noise(i, 4.4) * 0.03 + 0.001 * Math.sin(t + i), (noise(i, 7.7) - 0.5) * 0.14, 0.0005 + 0.0005 * noise(i, 3)], { color: '#5f8dff', power: 0.8 });
    const halo = glow(CYAN, 0.03, 0); halo.position.y = -0.0006; const lu = new THREE.PointLight('#7fe6ff', 0, 0.06); lu.position.set(0, -0.006, 0.004); const lu2 = new THREE.PointLight('#ffb090', 0.0005, 0.09); lu2.position.set(0.016, -0.01, 0.014);
    s.add(pts, mont, loin, halo, lu, lu2); tous(s, pts, mont, loin);
    s.on((t) => {
      U.t.value = t; U.show.value = ramp(t, 0, 1.5, inOut); const q = ramp(t, at[1] + 0.05, touche - at[1], inOut), h = U.hit.value = ramp(t, touche, 0.3);
      g.position.set(0, 0.0022 + lerp(0.034, 0, q), 0.0153); halo.material.opacity = 0.12 * h * (0.8 + 0.2 * Math.sin(t * 9)); lu.intensity = 0.00012 + 0.0001 * h;
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.03, -0.0045, 0.03], look: [0.004, -0.0012, -0.006], roll: 0.14 }, { k: k(at[1]), pos: [-0.016, -0.012, 0.039], look: [0.001, 0.005, -0.001] }, { k: k(touche + 0.2), pos: [0.006, -0.02, 0.04], look: [0.0, 0.0065, -0.002] }, { k: 1, pos: [0.018, -0.026, 0.028], look: [0, 0.0055, -0.0015] }]);
    return s;
  },

  // 6. Un doigt et une saucisse de verre, pleins de la même eau salée.
  sel: async (at, subs, dur) => {
    const eau = at[1], egal = at[2] + 0.1;
    const s = await shot({ beauty: beau(0.0055, 26), sky: ciel('#bcd4ff', 0.35), light: softbox([...PRESETS.cyan, { az: 20, el: 25, w: 24, h: 70, color: '#ffb27a', power: 6 }], '#04060c'), env: 0.7, bg: ['#040813', '#0a2138', 'rgba(60,190,255,.26)'], size: 0.14, lift: 230,
      sun: { pos: [0.5, 1.4, 0.9], color: '#eaf4ff', intensity: 2.2 }, rim: { pos: [-1, 0.6, -0.8], color: '#ff8a4a', intensity: 3 }, exposure: 1.06, bloom: [0.38, 0.5, 0.86], vignette: 0.45, saturation: 1.14, sharpen: 0.4 });
    const laiton = mat.metal('#d9a648', 0.2), noir = mat.metal('#20242c', 0.3), X = 0.0245, vD = O.verreFin('#9fe4ff', 1, 0.05), vS = O.verreFin('#ffb48a', 1, 0.07), K = 1.0;
    const dG = O.doigtGeo(170), sG = O.saucisseGeo({ bend: 0.006, segs: 120, sides: 56 }), D = new THREE.Group(), S = new THREE.Group();
    const cD = new THREE.Mesh(dG, vD), cS = new THREE.Mesh(sG, vS); cD.renderOrder = cS.renderOrder = 5; D.add(cD); S.add(cS);
    // ongle de verre
    const on = O.ongle(); on.material = O.verreFin('#e8faff', 1.4, 0.16); on.renderOrder = 6; on.castShadow = false; D.add(on);
    D.rotation.set(0, Math.PI, Math.PI); D.position.set(-X, 0.099, 0); D.rotation.set(0, 0.25, Math.PI); D.scale.setScalar(1.12); // doigt pointé vers le haut
    S.position.set(X - 0.003, 0.004, 0); S.scale.setScalar(0.765);
    const socle = (x) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.0165, 0.018, 0.012, 64), noir, [0, -0.002, 0]), mesh(new THREE.TorusGeometry(0.0166, 0.0009, 12, 72).rotateX(Math.PI / 2), laiton, [0, 0.004, 0])); g.position.x = x; return g; };
    s.add(D, S, socle(-X), socle(X), mirrorFloor({ size: 2, tint: '#050c18', reflect: 0.45, y: -0.008 }));
    // liquide + ions : billes cyan (sodium) et ambrées (chlorure), en nage lente dans chaque forme
    const Q = rng(31), dans = []; while (dans.length < 190) { const p = [(Q() - 0.5) * 0.02, Q() * 0.084, (Q() - 0.5) * 0.02]; if (O.dansDoigt(...p) < -0.0016) dans.push(p); }
    const enS = Array.from({ length: 190 }, () => { const a = Q() * 6.28, r = Math.sqrt(Q()) * 0.0098, u = 0.07 + Q() * 0.86; return [0.006 * 4 * (u - u * u) + Math.cos(a) * r * Math.min(1, Math.sin(u * 3.14) * 2.2), u * 0.128, Math.sin(a) * r * Math.min(1, Math.sin(u * 3.14) * 2.2)]; });
    const bille = new THREE.SphereGeometry(1, 14, 10), o = new THREE.Object3D(), ions = (l, par) => [0, 1].map((c) => { const m = new THREE.InstancedMesh(bille, mat.light(c ? '#ffb040' : CYAN, 2.4), l.length / 2); m.frustumCulled = false; par.add(m); m.userData.tick = (t) => { for (let i = 0; i < l.length / 2; i++) { const p = l[i * 2 + c], w = 0.0009, a = clamp((t - (par === D ? eau : 0.5) + 0.5 - p[1] * 3) * 4); o.position.set(p[0] + Math.sin(t * 1.7 + i) * w, p[1] + Math.sin(t * 1.3 + i * 2.1) * w * 1.6, p[2] + Math.cos(t * 1.5 + i * 1.3) * w); o.scale.setScalar((c ? 0.00062 : 0.00046) * a * (1 + 0.5 * noise(i, t * 3))); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }; m.userData.tick(0); return m; });
    const iD = ions(dans, D), iS = ions(enS, S);
    // gros cristaux de sel (cubes imparfaits) au pied et en pluie
    const cub = slab(1, 1, 1, 0.08, 0.06), sel = new THREE.InstancedMesh(cub, new THREE.MeshPhysicalMaterial({ color: '#f2f8ff', roughness: 0.14, transparent: true, opacity: 0.82, clearcoat: 1 }), 240), cr = Array.from({ length: 240 }, () => { const a = Q() * 6.28, r = 0.022 + Math.pow(Q(), 1.6) * 0.06; return { x: Math.cos(a) * r * 1.35, z: Math.sin(a) * r * 0.9 + 0.006, s: 0.0014 + Q() * 0.0026, a: Q() * 6, b: Q() * 6, t: Q() * 2.6 }; }); sel.castShadow = sel.receiveShadow = true; sel.frustumCulled = false; s.add(sel);
    const a1 = O.arc(V(-X + 0.009, 0.074, 0.004), V(X - 0.0085, 0.066, 0.004), { r: 0.00035, amp: 0.0045, branches: 2, seed: 3 }), a2 = O.arc(V(-X + 0.0105, 0.04, 0.004), V(X - 0.009, 0.036, 0.004), { r: 0.00028, amp: 0.004, branches: 1, seed: 8 }); s.add(a1, a2);
    const l1 = new THREE.PointLight(CYAN, 0, 0.3), l2 = new THREE.PointLight('#ffa45a', 0, 0.3); l1.position.set(-X, 0.05, 0.03); l2.position.set(X, 0.05, 0.03); s.add(l1, l2);
    s.on((t) => {
      [...iD, ...iS].forEach((m) => m.userData.tick(t)); for (let i = 0; i < 240; i++) { const c = cr[i], q = t - c.t + 1.2, y = q < 0 ? 0.2 : Math.max(0, 0.16 - 0.9 * q * q); o.position.set(c.x, -0.008 + c.s * 0.5 + y, c.z); o.rotation.set(y > 0 ? t * 5 + c.b : 0, c.a, y > 0 ? t * 4 : 0); o.scale.setScalar(q < 0 ? 0.00001 : c.s); o.updateMatrix(); sel.setMatrixAt(i, o.matrix); } sel.instanceMatrix.needsUpdate = true;
      const f = clamp((t - egal) * 8); a1.userData.tick(t, f); a2.userData.tick(t + 0.03, f * 0.8); const g1 = ramp(t, eau, 0.8) * 0.35 + f * 0.65, g2 = ramp(t, 0.3, 0.8) * 0.15 + f * 0.85; vD.uniforms.on.value = g1 * 0.6; vS.uniforms.on.value = g2 * 0.6; on.material.uniforms.on.value = g1 * 0.4; l1.intensity = 0.004 * g1; l2.intensity = 0.004 * g2; S.rotation.y = t * 0.35;
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.11, 0.075, 0.2], look: [-X + 0.002, 0.07, 0], roll: -0.08 }, { k: k(eau + 0.7), pos: [-0.07, 0.085, 0.3], look: [-0.006, 0.058, 0] }, { k: k(egal + 0.3), pos: [0.02, 0.08, 0.35], look: [0, 0.057, 0] }, { k: 1, pos: [0.055, 0.07, 0.3], look: [0.001, 0.06, 0] }]);
    return s;
  },

  // 7. La laine vue comme une falaise ; puis un fil de cuivre s'y tricote et la charge passe.
  laine: async (at, subs, dur) => {
    const coud = at[1] + 0.1, passe = at[2] + 0.45;
    const s = await shot({ beauty: beau(0.0045, 24), sky: ciel('#b8ccff', 0.5), light: softbox([...PRESETS.keynote, { az: -20, el: 30, w: 60, h: 40, color: '#ffd9c0', power: 3 }], '#05070d'), env: 0.6, bg: ['#0a0d1c', '#05152a', 'rgba(255,90,70,.2)'], size: 1.0, lift: 220,
      sun: { pos: [0.9, 1.0, 1.0], color: '#ffe6cf', intensity: 2.8 }, rim: { pos: [-1, 0.2, -0.5], color: '#6fa8ff', intensity: 2.2 }, exposure: 1.05, bloom: [0.36, 0.5, 0.86], vignette: 0.45, saturation: 1.12, sharpen: 0.5 });
    const R0 = 0.5, rouge = O.brin('#c8232c'), cuivre = O.brin('#ff9a5c', 1);
    const tr = O.tricot({ r: R0, st: 30, r0: 0, r1: 21, material: rouge, yarn: 0.0235 }), cu = O.tricot({ r: R0, st: 30, r0: 0, r1: 9, material: cuivre, yarn: 0.0165, lift: 0.022, sides: 8 });
    const peau = mesh(new THREE.SphereGeometry(R0 * 0.985, 64, 40), new THREE.MeshStandardMaterial({ color: '#4a0a10', roughness: 1 }), [0, R0, 0]), peau2 = mesh(new THREE.CylinderGeometry(R0 * 0.985, R0 * 0.985, 1.6, 64), peau.material, [0, R0 + 0.8, 0]);
    const G = new THREE.Group(); G.add(tr, cu, peau, peau2); s.add(G); G.rotation.x = 0.16;
    // poils de laine
    const Q = rng(4), poil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0003, 0.0008, 1, 4, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#e0454c', roughness: 1 }), 1500), o = new THREE.Object3D(), d = V(0, 0, 0);
    for (let i = 0; i < 1500; i++) { const a = (Q() - 0.5) * 3.4, v = Q() * 1.5, c = Math.min(v / R0, 1.5708); d.set(Math.sin(a) * Math.sin(c), -Math.cos(c), Math.cos(a) * Math.sin(c)); o.position.copy(d).multiplyScalar(R0 + 0.045).add(V(0, R0 + Math.max(0, v - R0 * 1.5708), 0)); d.add(V(Q() - 0.5, Q() - 0.5, Q() - 0.5).multiplyScalar(2.2)).normalize(); o.quaternion.setFromUnitVectors(V(0, 1, 0), d); o.scale.set(1, 0.015 + Q() * 0.032, 1); o.updateMatrix(); poil.setMatrixAt(i, o.matrix); } G.add(poil);
    // l'écran : grande dalle sombre quadrillée de lumière
    const dalle = canvasTexture(1024, 1024, (g) => { g.fillStyle = '#020812'; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = '#2fb7e6'; g.lineWidth = 3; for (let i = 0; i <= 32; i++) { g.globalAlpha = 0.6; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 1024); g.moveTo(0, i * 32); g.lineTo(1024, i * 32); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#a5f2ff'; for (let i = 0; i <= 32; i++) for (let j = 0; j <= 32; j++) { g.beginPath(); g.arc(i * 32, j * 32, 5, 0, 7); g.fill(); } });
    const sol = mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshPhysicalMaterial({ color: '#03070f', emissive: '#ffffff', emissiveMap: dalle, emissiveIntensity: 0.75, roughness: 0.6, specularIntensity: 0 }), [0, -0.06, 0]); sol.rotation.x = -Math.PI / 2; s.add(sol);
    // charges : elles montent, butent sur la laine et retombent ; puis elles passent par le cuivre
    const ch = sparks(230, (i, t) => {
      const a = (noise(i, 3.1) - 0.5) * 4.2, r1 = 0.05 + 0.5 * noise(i, 8.2), per = 1.0 + noise(i, 5) * 0.6, u = ((t + i * 0.137) / per) % 1, libre = t - ((t + i * 0.137) % per) > passe - 0.35 && i % 3;
      const x = Math.sin(a) * r1, z = Math.cos(a) * r1 * 0.9 + 0.12, plaf = R0 - Math.sqrt(Math.max(0, R0 * R0 - r1 * r1)) + 0.0;
      if (libre) { const v = u * 0.95, c = Math.min(v / R0, 1.5708), b = (noise(i, 3.1) - 0.5) * 2.4; return [Math.sin(b) * Math.sin(c + 0.15) * (R0 + 0.085), R0 - Math.cos(c + 0.15) * (R0 + 0.085) + 0.02, Math.cos(b) * Math.sin(c + 0.15) * (R0 + 0.085), 0.036 * Math.sin(u * Math.PI)]; }
      const h = Math.max(plaf - 0.02, 0.0) * 4 * (u - u * u); return [x * (1 + u * 0.6), -0.05 + h, z * (1 + u * 0.6), 0.03 * (0.5 + 0.5 * Math.sin(u * Math.PI))];
    }, { color: '#7fe9ff', power: 2.2 });
    s.add(ch); const lum = new THREE.PointLight(CYAN, 0.5, 2.2), lc = new THREE.PointLight('#ffb070', 0, 1.8); lum.position.set(0, 0.0, 0.75); lc.position.set(0.25, 0.1, 0.95); s.add(lum, lc);
    // aiguille
    const aig = new THREE.Group(), ac = mat.metal('#e6ebf2', 0.12); aig.add(mesh(new THREE.CylinderGeometry(0.013, 0.0015, 0.75, 24).translate(0, 0.375, 0), ac), mesh(new THREE.TorusGeometry(0.016, 0.0055, 12, 32).scale(0.75, 2.1, 1), ac, [0, 0.77, 0])); s.add(aig);
    const bout = new THREE.Mesh(new THREE.BufferGeometry(), cuivre); bout.frustumCulled = false; bout.castShadow = true; s.add(bout); const brinM = mat.metal('#ff9a5c', 0.22); bout.material = brinM;
    tous(s, ch);
    s.on((t) => {
      const k = clamp((t - coud) / (passe - coud)); cu.userData.show(0.3 * ramp(t, coud, 0.3) + 0.7 * k); cuivre.emissive = cuivre.emissive ?? new THREE.Color(); cuivre.emissive.set('#1fb4ff'); cuivre.emissiveIntensity = 0.16 * ramp(t, passe, 0.5) * (0.75 + 0.25 * Math.sin(t * 14));
      const w = k * 3, sx = Math.sin(w * 6.28) * 0.34, y = 0.14 + k * 0.42, z = Math.sqrt(Math.max(0.02, 0.36 - sx * sx - Math.pow(0.5 - y, 2) * 0.9)) + 0.1, part = ramp(t, passe - 0.05, 0.45, inOut), p = V(sx + part * 1.3, y + part * 0.5, z + part * 0.3);
      aig.visible = bout.visible = t > coud - 0.4; const arr = 1 - ramp(t, coud - 0.4, 0.45); p.x += arr * 1.1; p.y += arr * 0.2; aig.position.copy(p); aig.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.75, 0.42, 0.45).normalize());
      const e = V(0, 0.77, 0).applyQuaternion(aig.quaternion).add(p), fin = V(sx * 0.9, y - 0.01, z - 0.1); bout.geometry.dispose(); bout.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([fin, fin.clone().lerp(e, 0.4).add(V(0.02, -0.16, 0.1)), e.clone().add(V(-0.04, -0.06, 0.03)), e, e.clone().add(V(0.2, -0.12, 0.05)), e.clone().add(V(0.6, -0.1, 0))]), 70, 0.008, 8); bout.visible = bout.visible && part < 0.6;
      lum.intensity = 0.45 + 0.25 * noise(t * 8, 3); lc.intensity = 0.9 * ramp(t, coud, 0.6);
    });
    const kk = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.5, 0.2, 1.45], look: [-0.1, 0.5, 0.3], roll: -0.07 }, { k: kk(coud), pos: [-0.35, 0.22, 2.9], look: [0, 0.42, 0.1] }, { k: kk(passe), pos: [0.4, 0.3, 2.35], look: [0.02, 0.36, 0.2] }, { k: 1, pos: [0.12, 0.12, 2.7], look: [0, 0.42, 0.1] }]);
    return s;
  },

  // 8. L'averse tape à ta place.
  pluie: async (at, subs, dur) => {
    const s = await shot({ beauty: beau(0.006, 28), sky: ciel('#9fb8e8', 0.5), hdri: 'neuer_zollhof', env: 0.4, envRotation: 1.2, bg: 'hdri', bgBlur: 0.08, bgIntensity: 0.6, size: 0.26, lift: 225, transition: 'whip',
      sun: { pos: [-0.9, 0.7, 0.6], color: '#ffc48a', intensity: 1.1 }, rim: { pos: [1.2, 0.2, -0.3], color: '#5fa4ff', intensity: 2 }, exposure: 1.08, bloom: [0.34, 0.5, 0.87], vignette: 0.5, saturation: 1.14, sharpen: 0.45 });
    const Q = rng(77), H = 0.0094, TILT = 0.5, gt = new THREE.Group(); gt.rotation.x = TILT; gt.position.set(0, 0.035, 0); s.add(gt);
    // gouttes : instant et point d'impact sur l'écran (px)
    const coups = Array.from({ length: 34 }, (_, i) => ({ t: 0.05 + i * 0.087, x: 50 + Q() * 440, y: 130 + Q() * 760, s: 0.6 + Q() * 0.7 }));
    const tel = phone({ color: '#2b303b', screen: (g, t) => pluieTouches(g, t, coups) }); const T = new THREE.Group(); T.rotation.x = -Math.PI / 2; T.position.y = 0.0046; T.add(tel); gt.add(T);
    const bois = await surface('wood_table_001', { repeat: 2.2, color: '#5b4636', roughness: 0.35 }), table = mesh(slab(1.4, 1.0, 0.03, 0.01, 0.003), bois, [0, -0.0152, 0]); table.rotation.x = -Math.PI / 2; gt.add(table);
    const eau = O.goutte(), dome = new THREE.SphereGeometry(1, 22, 14, 0, 6.2832, 0, 1.5708);
    const fixes = new THREE.InstancedMesh(dome, eau, 560), o = new THREE.Object3D(); fixes.frustumCulled = false; for (let i = 0; i < 560; i++) { const sur = i < 130, x = sur ? (Q() - 0.5) * 0.068 : (Q() - 0.5) * 0.36, z = sur ? (Q() - 0.5) * 0.148 : (Q() - 0.5) * 0.4, dedans = Math.abs(x) < 0.04 && Math.abs(z) < 0.081, r = 0.0006 + Math.pow(Q(), 3) * (sur ? 0.0018 : 0.0042); o.position.set(x, dedans ? H - 0.0001 : 0.0001, z); o.scale.set(r * (1 + Q() * 0.3), r * 0.55, r); o.rotation.y = Q() * 6; o.updateMatrix(); fixes.setMatrixAt(i, o.matrix); } gt.add(fixes);
    const imp = new THREE.InstancedMesh(dome, eau, coups.length); imp.frustumCulled = false; gt.add(imp);
    const pos = coups.map((c) => { const [x, y] = ecran(c.x, c.y); return [x, -y]; }), tombe = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), eau, coups.length); tombe.frustumCulled = false; gt.add(tombe);
    const cour = sparks(coups.length * 12, (i, t) => { const c = Math.floor(i / 12), q = t - coups[c].t, a = (i % 12) / 12 * 6.28 + c; if (q < 0 || q > 0.22) return [0, -9, 0, 0]; const v = 0.075 + 0.04 * noise(i, 2); return [pos[c][0] + Math.cos(a) * v * q, H + 0.16 * q - 0.95 * q * q + 0.0006, pos[c][1] + Math.sin(a) * v * q, 0.0016 * (1 - q / 0.22)]; }, { color: '#d8ecff', power: 1.5 }); gt.add(cour);
    const filet = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.00028, 0.0005, 0.045, 5), new THREE.MeshBasicMaterial({ color: '#bcd6ff', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }), 320), pl = Array.from({ length: 320 }, () => [Q(), Q(), Q(), Q()]); filet.frustumCulled = false; s.add(filet);
    tous(s, tel, cour);
    s.on((t) => {
      coups.forEach((c, i) => { const q = t - c.t, [x, z] = pos[i]; o.rotation.set(0, 0, 0); const r = 0.0024 * c.s; o.position.set(x, H - 0.0001, z); const e = q < 0 ? 0 : 1 + 0.6 * Math.exp(-q * 9) * Math.cos(q * 34); o.scale.set(r * e + 1e-7, r * 0.5 * (q < 0 ? 0.001 : 2 - e * 0.95), r * e + 1e-7); o.updateMatrix(); imp.setMatrixAt(i, o.matrix); o.position.set(x, H - q * 1.6, z); const f = q < 0 && q > -0.14 ? r * 0.85 : 1e-7; o.scale.set(f, f * 2.2, f); o.updateMatrix(); tombe.setMatrixAt(i, o.matrix); }); imp.instanceMatrix.needsUpdate = tombe.instanceMatrix.needsUpdate = true;
      pl.forEach(([a, b, c, d], i) => { o.position.set((a - 0.5) * 0.7, 0.42 - ((b + t * (2.6 + d)) % 1) * 0.5, -0.45 + c * 0.42); o.scale.setScalar(1); o.rotation.set(0, 0, 0.05); o.updateMatrix(); filet.setMatrixAt(i, o.matrix); }); filet.instanceMatrix.needsUpdate = true;
    });
    s.cam([{ k: 0, pos: [-0.09, 0.15, 0.2], look: [-0.004, 0.047, 0.012], roll: -0.09 }, { k: 1, pos: [0.045, 0.27, 0.22], look: [0.002, 0.04, 0.004] }]);
    return s;
  },

  // 9. L'aube : le doigt d'un côté, la saucisse de l'autre, et un bouton entre les deux.
  cta: async (at, subs, dur) => {
    const t1 = at[1] + 0.35, t2 = at[2] + 0.55, SX = 0.96;
    const s = await shot({ beauty: beau(0.0055, 26), sky: ciel('#b9c8ff', 0.7), hdri: 'winter_lake_01', env: 0.75, envRotation: 0.4, bg: 'hdri', bgBlur: 0.04, bgIntensity: 0.85, size: 0.4, lift: 235,
      sun: { pos: [-0.8, 0.7, 0.7], color: '#ffbf8a', intensity: 3 }, rim: { pos: [1, 0.5, -0.8], color: '#ff9a6a', intensity: 2.6 }, exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.42, saturation: 1.14, sharpen: 0.4 });
    const h = (x, z) => (fbm(x * 4 + 2, z * 4 + 11, 4) - 0.5) * 0.09 + 0.05 * Math.exp(-(x * x * 8 + Math.pow((z + 0.03) / 0.08, 2))) - 0.022;
    const sol = await O.neige(3, h, { repeat: 7, seg: 260, color: '#e6ebff' });
    const T = new THREE.Group(), tel = phone({ color: '#e0b48a', screen: (g, t) => abonne(g, t, t1, t2) }); T.add(tel); T.position.set(0, 0.082, 0); T.rotation.x = -0.14;
    const mn = O.main(), sa = O.brandie('#c3212b', '#f3ecd9', { spin: -3.75 }); T.add(mn, sa);
    const ec = new THREE.PointLight('#ff8a5a', 0, 0.8); ec.position.set(0, 0.02, 0.12); T.add(ec);
    const fl = O.flocons({ n: 420, box: [1.8, 1.0, 1.4], at: [0, 0.35, -0.4], size: 0.007, power: 0.9, speed: 0.2 });
    const gerbe = sparks(260, (i, t) => { const q = t - t2 - noise(i, 4) * 0.12; if (q < 0 || q > 2.2) return [0, -9, 0, 0]; const a = i * 2.39996, v = 0.1 + 0.28 * noise(i, 9); return [Math.cos(a) * v * (1 - Math.exp(-q * 2.2)) * 0.8, 0.06 + (0.35 + 0.35 * noise(i, 6)) * (1 - Math.exp(-q * 2.2)) * 0.75 - 0.05 * q * q, -0.05 + Math.sin(a) * v * 0.5 * (1 - Math.exp(-q * 2)), 0.0055 * (1 - q / 2.2)]; }, { color: '#ffd9a0', power: 1.8 });
    s.add(sol, T, fl, gerbe); tous(s, tel, fl, gerbe);
    const [bx, by] = ecran(270, 700);
    s.on((t) => {
      const tap = (c) => Math.exp(-Math.pow((t - c) / 0.13, 2)), a = ramp(t, 0.1, 0.9, inOut), r1 = ramp(t, t1 + 0.15, 0.5, inOut), b = ramp(t, t1 + 0.2, t2 - t1 - 0.25, inOut);
      O.pointe(mn, [-0.86, 0.12 - 0.1 * r1, 0.5], 0.9); mn.position.set(bx - 0.021 - (1 - a) * 0.07 - r1 * 0.018, by + 0.001 + r1 * 0.004, SZ + 0.0095 - 0.0085 * tap(t1) + (1 - a) * 0.02 + r1 * 0.012);
      O.pointe(sa, [0.74, -0.14, 0.66], 3.85); sa.position.set(bx + 0.0275 + (1 - b) * 0.075, by + 0.001 + (1 - b) * 0.01, SZ + 0.001 + 0.01 * (1 - ramp(t, t2 - 0.12, 0.12)) + (1 - b) * 0.03);
      ec.intensity = 0 * ramp(t, t2, 0.25);
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.15, 0.14, 0.54], look: [0, 0.09, 0], roll: -0.03 }, { k: k(t1), pos: [-0.03, 0.11, 0.37], look: [0, 0.082, 0] }, { k: k(t2), pos: [0.035, 0.1, 0.32], look: [0.002, 0.08, 0] }, { k: 1, pos: [0.0, 0.12, 0.4], look: [0, 0.084, 0] }]);
    return s;
  },
};
