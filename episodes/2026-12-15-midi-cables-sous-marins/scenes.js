// « Suivre la lumière » : une impulsion ambrée court dans un câble, du fond de l'océan jusqu'à la bouteille qui nous l'apporte. Voir storyboard.md.
import { THREE, shot, model, surface, mat, mesh, slab, mirrorFloor, canvasTexture, glow, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { softbox, PRESETS, beams, sparks, swarm } from '/engine/studio/fx.js';
import { seabed, marineSnow, godRays, water, cable, shark, caustics, fbm, noise, duskSky } from '/engine/studio/ocean.js';
import { curve, strands, rov, cone, hose, satellite, station, peeled, moon, anchor, chain, trawl, cableShip, bottle } from './objets.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), AMBRE = '#ffab45';
const beau = (apertureRel, samples = 24, sunSize = 0.2) => ({ samples, apertureRel, sunSize, gloss: 0.012, shutter: 0.3 });
const ciel = (color, intensity) => ({ color, intensity });
const outQuart = (x) => 1 - Math.pow(1 - clamp(x), 4);
const tous = (s, list) => s.on((t) => list.forEach((o) => o.userData.tick?.(t)));
// éclairage sous-marin : une grande lumière qui vient d'en haut, le reste dans le bleu
const eau = (top = '#8fe4ff', power = 5, base = '#03141c') => softbox([{ az: 0, el: 80, w: 360, h: 50, color: top, power }, { az: -70, el: 20, w: 30, h: 60, color: '#3fb4d8', power: power * 0.35 }], base);
/** lumière ambrée qui suit les impulsions d'un câble : halos + lampes */
function lueur(c, n, { size = 0.16, lamp = 0.05, reach = 0.8, opacity = 0.8, lift = 0.02 } = {}) {
  const g = new THREE.Group(), list = Array.from({ length: n }, (_, j) => { const s = glow(AMBRE, size, opacity), l = /* halo visible même au ras du sable */ (s.material.depthTest = false) || j < 3 ? new THREE.PointLight(AMBRE, lamp, reach) : null; g.add(s); if (l) g.add(l); return { s, l, j }; }), p = V(0, 0, 0);
  g.userData.tick = (t) => list.forEach(({ s, l, j }) => { const q = c.userData.pulse(t, j, p); s.visible = !!q; if (l) l.intensity = q ? lamp : 0; if (q) { s.position.copy(q); s.position.y += lift * 0.3; l?.position.set(q.x, q.y + lift, q.z); } });
  g.userData.list = list; return g;
}
/** îlot rocheux miniature */
async function ilot(scale, ry) { const m = await model('boulder_01', { ry }); m.scale.setScalar(scale); return m; }

export const scenes = {
  // 1. Macro au ras du sable : câble et tuyau d'arrosage, même grosseur ; recul jusqu'à la plaine abyssale et son robot.
  hook: async (at, subs, dur) => {
    const s = await shot({ beauty: beau(0.006, 28), sky: ciel('#7fd0e8', 0.75), light: eau('#9fe6ff', 2.6, '#020c12'), env: 0.55, bg: ['#010609', '#06303c', 'rgba(60,190,215,.35)'], size: 0.9, lift: 250, transition: 'cut',
      sun: { pos: [-0.35, 1.1, -0.75], color: '#e8f6ff', intensity: 2.6 }, rim: { pos: [1, 0.7, 0.6], color: '#4fb7d8', intensity: 1.1 }, fog: ['#052a35', 1.2, 8.5],
      exposure: 1.1, bloom: [0.34, 0.5, 0.88], vignette: 0.5, saturation: 1.12, streak: 0.3, aberration: 0.01, sharpen: 0.4 });
    const bed = await seabed({ size: 14, seg: 420, amp: 0.2, ripples: 0.0035, freq: 0.7, repeat: 22, color: '#a9c4c4', caustic: 0, shape: (x, z) => -0.1 * Math.exp(-(x * x + z * z) * 1.2) + 0.0 }), H = bed.userData.height;
    const on = (x, z, r = 0.0105) => V(x, H(x, z) + r, z);
    const path = []; for (let i = 0; i <= 60; i++) { const z = 0.9 - i * 0.14; path.push(on(0.016 + Math.sin(z * 1.15) * 0.16 * clamp(-z) + Math.sin(z * 0.6 + 2) * 0.04 * clamp(-z / 2), z)); }
    const c = cable(path, { radius: 0.0112, segs: 900, pulses: 1.0, speed: 2.1, period: 0.95, width: 0.05 }), l = lueur(c, 10, { size: 0.13, lamp: 0.022, reach: 0.6 });
    const hp = [on(-0.024, 0.045, 0.0125)]; for (let i = 1; i < 26; i++) { const u = i / 25; hp.push(on(-0.024 - Math.pow(u, 2.2) * 0.62, 0.045 + u * 0.95, 0.009)); } const h = hose(hp);
    const robot = rov(); robot.scale.setScalar(0.62);
    const cones = robot.userData.lamps.map((p) => { const k = cone(2.6, 0.42, '#d4f1ff', 0.16); k.position.copy(p); k.rotation.x = 0.42; robot.add(k); return k; });
    const halos = robot.userData.lamps.map((p) => { const g = glow('#e6f7ff', 0.3, 0.35); g.position.copy(p); robot.add(g); return g; });
    const spot = new THREE.SpotLight('#e6f6ff', 5, 5, 0.62, 0.8, 1.4); robot.add(spot, spot.target); const face = new THREE.PointLight('#fff0d0', 2.2, 4); face.position.set(0.5, 0.9, 2.0); robot.add(face); spot.position.set(0, 0.15, 0.8); spot.target.position.set(0, -0.9, 2.6);
    const rocks = []; for (const [x, z, k, r] of [[-1.5, -2.6, 0.75, 1], [1.45, -3.6, 1.0, 2.6], [-0.75, -5.4, 0.8, 4], [0.62, -1.1, 0.12, 0.5], [-0.5, -0.7, 0.08, 2.2], [2.4, -5.6, 1.5, 0.2]]) { const m = await model(k > 0.5 ? 'namaqualand_boulder_02' : 'boulder_01', { ry: r }); m.scale.setScalar(k); m.position.set(x, H(x, z) - 0.06 * k, z); m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set('#7fa0a4'); } }); rocks.push(m); }
    const snow = marineSnow({ n: 900, box: [4, 2, 7], at: [0, 0.8, -2.2], size: 0.011, power: 0.5 }), fine = marineSnow({ n: 160, box: [0.6, 0.3, 0.5], at: [0, 0.14, 0.05], size: 0.0016, power: 0.8, seed: 8, drift: [0.05, 0.01, 0.02] });
    s.add(bed, c, l, h, robot, snow, fine, ...rocks); tous(s, [c, l, snow, fine]);
    s.on((t) => { robot.position.set(0.12 + Math.sin(t * 0.5) * 0.1, 0.6 + Math.sin(t * 1.3) * 0.02, -3.5 + t * 0.12); robot.rotation.set(0.04 + Math.sin(t) * 0.02, -0.28 + Math.sin(t * 0.6) * 0.1, Math.sin(t * 0.9) * 0.03); });
    const y0 = H(0, 0.1), k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.1, y0 + 0.085, 0.2], look: [-0.008, y0 + 0.012, 0.045], roll: -0.12 }, { k: k(1.9), pos: [-0.02, y0 + 0.14, 0.27], look: [-0.005, y0 + 0.012, 0.04], roll: 0.04 }, { k: k(3.5), pos: [0.05, 0.44, 0.98], look: [0.06, 0.4, -1.9] }, { k: 1, pos: [0.1, 0.47, 0.8], look: [0.08, 0.44, -2.4] }], { tremble: 0.002 });
    return s;
  },

  // 2. La maquette : un fil pour le satellite, 99 sous l'eau.
  plongee: async (at, subs, dur) => {
    const chute = at[1] + 0.12, pousse = at[2] - 0.15, W = 1.3, D = 0.7, B = -0.62; // bloc d'eau : largeur, profondeur, fond
    const s = await shot({ beauty: beau(0.0042, 26), sky: ciel('#cfe6ff', 0.7), light: softbox([...PRESETS.keynote, { az: 20, el: 35, w: 50, h: 30, color: '#ffd9a8', power: 4 }], '#060a14'), env: 0.65, bg: ['#050817', '#0d2134', 'rgba(255,150,90,.22)'], size: 1.15, lift: 230, transition: 'zoom',
      sun: { pos: [0.7, 1.3, 0.9], color: '#ffe3c0', intensity: 2.4 }, rim: { pos: [-1, 0.6, -0.8], color: '#5fb2ff', intensity: 2.4 },
      exposure: 1.0, bloom: [0.3, 0.5, 0.9], vignette: 0.45, saturation: 1.12, streak: 0.35, aberration: 0.01, sharpen: 0.45 });
    const ile = (x) => 0.62 * (Math.exp(-Math.pow((x + W / 2) / 0.23, 4)) + Math.exp(-Math.pow((x - W / 2) / 0.23, 4)));
    const sol = (x, z) => B + 0.16 + ile(x) * 0.9 + (fbm(x * 5 + 3, z * 5 + 9, 5) - 0.45) * 0.2 - 0.06 * Math.exp(-Math.pow(x / 0.35, 2));
    // terrain taillé net : dessus en relief, tranche avant en roche stratifiée
    const n = 200, m = 110, pos = [], uv = [], idx = [], col = [], sable = new THREE.Color('#c7a878'), roche = new THREE.Color('#5d6a66'), herbe = new THREE.Color('#5d8a3c'), cc = new THREE.Color();
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * W, z = (j / m - 0.5) * D, y = sol(x, z); pos.push(x, y, z); uv.push(x * 2, z * 2); cc.copy(roche).lerp(sable, clamp(noise(x * 9, z * 9) * 1.4 - 0.1)); if (y > 0.0) cc.lerp(sable, clamp(1 - y / 0.02)); if (y > 0.035) cc.lerp(herbe, clamp((y - 0.035) / 0.02)); col.push(cc.r, cc.g, cc.b); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const terre = new THREE.BufferGeometry(); terre.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); terre.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); terre.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); terre.setIndex(idx); terre.computeVertexNormals();
    const tm = await surface('coast_sand_rocks_02', { repeat: 1 }); tm.vertexColors = true; tm.color.set('#ffffff'); caustics(tm, { strength: 0.75, scale: 9 });
    const relief = mesh(terre, tm);
    const strat = canvasTexture(1024, 512, (g) => { for (let y = 0; y < 512; y += 2) for (let x = 0; x < 1024; x += 4) { const v = noise(x / 190, y / 14 + fbm(x / 220, y / 90, 3) * 9), q = noise(x / 9, y / 7); g.fillStyle = `rgb(${62 + v * 66 + q * 14},${50 + v * 48 + q * 12},${42 + v * 34 + q * 10})`; g.fillRect(x, y, 4, 2); } });
    const paroi = (f, len) => { const p = [], u = [], ix = [], N = 160; for (let i = 0; i <= N; i++) { const [x, z] = f(i / N), y = sol(x, z); p.push(x, y, z, x, B, z); u.push((i / N) * len, (y - B) * 1.2, (i / N) * len, 0); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); strat.wrapS = strat.wrapT = THREE.RepeatWrapping; return mesh(g, new THREE.MeshStandardMaterial({ map: strat, bumpMap: strat, bumpScale: 4, roughness: 0.9, side: THREE.DoubleSide })); };
    const faces = [paroi((u) => [(u - 0.5) * W, D / 2], 1.3), paroi((u) => [W / 2, (0.5 - u) * D], 0.7), paroi((u) => [-W / 2, (u - 0.5) * D], 0.7)];
    // l'eau : dessus ondulé, tranches bleutées qui suivent les vagues
    const mer = water({ w: W, d: D, seg: 130, amp: 0.011, length: 0.42, color: '#1287a0', opacity: 0.72, repeat: 2, ripple: 0.5, roughness: 0.08 });
    const jupe = (f, N = 120) => { const g = new THREE.PlaneGeometry(1, 1, N, 24), p = g.attributes.position, c = new Float32Array(p.count * 4), o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying float y; varying vec2 w; void main(){ y = position.y; w = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; varying vec2 w; void main(){ float d = clamp(-y / .55, 0., 1.); vec3 c = mix(vec3(.10,.62,.72), vec3(.004,.06,.14), pow(d, .6)); float edge = smoothstep(-.022, .0, y); gl_FragColor = vec4(c + edge * vec3(.35,.5,.5), .30 + .26 * d + edge * .35); }' }));
      o.frustumCulled = false; o.userData.tick = (t) => { for (let j = 0; j <= 24; j++) for (let i = 0; i <= N; i++) { const [x, z] = f(i / N), top = mer.userData.height(x, z, t), bot = Math.min(sol(x, z), top), q = j * (N + 1) + i; p.setXYZ(q, x, lerp(top, bot, j / 24), z); } p.needsUpdate = true; }; o.userData.tick(0); return o; };
    const eaux = [jupe((u) => [(u - 0.5) * W, D / 2 + 0.001]), jupe((u) => [W / 2 + 0.001, (0.5 - u) * D], 60), jupe((u) => [-W / 2 - 0.001, (u - 0.5) * D], 60)]; eaux.forEach((o) => (o.renderOrder = 4)); mer.renderOrder = 5;
    const fond = mesh(new THREE.PlaneGeometry(W, -B), new THREE.MeshBasicMaterial({ map: canvasTexture(64, 256, (g) => { const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, '#1d93a8'); l.addColorStop(0.35, '#0a4a63'); l.addColorStop(1, '#021522'); g.fillStyle = l; g.fillRect(0, 0, 64, 256); }) }), [0, B / 2 - 0.004, -D / 2 + 0.004], false);
    // 99 fils sous l'eau, un seul vers le satellite
    const R = rng(7), fils = Array.from({ length: 99 }, (_, i) => { const z = ((i + 0.5) / 99 - 0.5) * D * 0.86, hh = 0.07 + R() * 0.28, pts = []; for (let q = 0; q <= 26; q++) { const u = q / 26, x = lerp(-W / 2 + 0.14, W / 2 - 0.14, u), zz = z * (0.28 + 0.72 * Math.pow(Math.sin(u * Math.PI), 0.6)); pts.push(V(x, sol(x, zz) + 0.008 + hh * Math.pow(Math.sin(u * Math.PI), 2), zz)); } return curve(pts); });
    const faisceau = strands(fils, { r: 0.0021, base: 0.36, power: 0.85, speed: 0.42, freq: 1.6, width: 0.14, stagger: 0.6, color: AMBRE });
    const sat = satellite(); sat.scale.setScalar(0.62); sat.position.set(0.02, 0.66, 0.05);
    const isles = [-1, 1].map((q) => { const st = station(), x = q * (W / 2 - 0.085), z = 0.12; st.scale.setScalar(0.95); st.position.set(x, sol(x, z) - 0.004, z); st.rotation.y = -q * 0.25; return st; });
    const lien = strands([curve([[-W / 2 + 0.1, 0.16, 0.12], [-0.34, 0.42, 0.1], [-0.02, 0.58, 0.1]]), curve([[0.06, 0.58, 0.1], [0.36, 0.42, 0.1], [W / 2 - 0.07, 0.16, 0.12]])], { r: 0.0016, color: '#5fc4ff', base: 0.35, power: 1, freq: 1.5, speed: 0.6, stagger: 0 });
    const socle = mesh(slab(W + 0.12, D + 0.12, 0.09, 0.05, 0.015), mat.metal('#232a36', 0.3), [0, B - 0.045, 0]); socle.rotation.x = Math.PI / 2; const lis = mesh(slab(W + 0.07, D + 0.07, 0.02, 0.04, 0.006), mat.metal('#d99a3e', 0.2), [0, B + 0.004, 0]); lis.rotation.x = Math.PI / 2;
    const etoiles = sparks(420, (i, t) => { const a = noise(i * 3.7, 1.3), b = noise(i * 1.9, 8.1), c = noise(i * 5.3, 4.2); return [(a - 0.5) * 7, 0.4 + b * 3.2, -2.6 - c, 0.006 + 0.008 * noise(i * 2.2, t * 1.5)]; }, { color: '#cfe0ff', power: 0.5 });
    const lampe = new THREE.PointLight(AMBRE, 0, 1.3); lampe.position.set(0, B + 0.42, 0.1);
    s.add(relief, ...faces, mer, ...eaux, fond, faisceau, sat, ...isles, lien, socle, lis, etoiles, lampe, mirrorFloor({ size: 9, tint: '#060a12', reflect: 0.35, y: B - 0.092, res: 540 }));
    tous(s, [mer, ...eaux, faisceau, lien, etoiles]);
    s.on((t) => { tm.userData.time.value = t; sat.rotation.set(0.12, -0.5 + t * 0.22, 0.14 + Math.sin(t * 0.8) * 0.04); lien.userData.show(ramp(t, 0.15, 1.0)); const k = inOut((t - pousse) / 2.0); faisceau.userData.show(k); faisceau.visible = k > 0; lampe.intensity = k * 0.35; });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.36, 0.6, 1.05], look: [0.0, 0.62, 0.04], roll: 0.1 }, { k: k(chute), pos: [-0.2, 0.8, 1.6], look: [0, 0.55, 0.05], roll: -0.03 }, { k: k(chute + 0.85), pos: [-0.75, 0.5, 4.3], look: [0, 0.08, 0], ease: outQuart }, { k: k(at[3]), pos: [0.2, 0.3, 4.0], look: [0, 0.02, 0] }, { k: 1, pos: [0.72, 0.2, 3.95], look: [0.01, 0.05, 0] }], { tremble: 0.002 });
    return s;
  },

  // 3. Le câble s'épluche comme une tour ; les fibres s'ouvrent en bouquet et crachent des lasers.
  coupe: async (at, subs, dur) => {
    const s = await shot({ beauty: beau(0.0065, 26), sky: ciel('#bfe0ff', 0.5), light: softbox([...PRESETS.cyan, { az: 35, el: 5, w: 9, h: 130, color: '#ffc27a', power: 10 }], '#02040a'), env: 0.8, bg: ['#01040a', '#06202c', 'rgba(255,140,50,.2)'], size: 0.8, lift: 260, transition: 'flash',
      sun: { pos: [0.8, 1.2, 1], color: '#fff0dc', intensity: 2 }, rim: { pos: [-1, 0.5, -1], color: '#37b6e6', intensity: 3 },
      exposure: 1.0, bloom: [0.36, 0.55, 0.86], vignette: 0.5, saturation: 1.12, streak: 0.5, aberration: 0.012, sharpen: 0.45 });
    const j = cable([V(0, 0, 0), V(0, 1, 0)], { radius: 0.1, segs: 2 }).material.clone(); j.onBeforeCompile = () => {}; j.map = j.map.clone(); j.bumpMap = j.bumpMap.clone(); for (const x of [j.map, j.bumpMap]) { x.repeat.set(2.4, 1.2); x.needsUpdate = true; }
    const p = peeled(j);
    const couleurs = ['#ff9d2e', '#39c6ff', '#ff4f5e', '#5dff9a', '#ffd54a', '#b07bff', '#ff8ad0', '#f2f6ff'];
    const R = rng(31), N = 24, tips = [], courbes = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / N), r0 = q * 0.015, r1 = 0.02 + q * 0.145, h = 1.2 - q * 0.17 + R() * 0.03; tips.push([Math.cos(a) * r1, h, Math.sin(a) * r1]); return curve([[Math.cos(a) * r0, 0.5, Math.sin(a) * r0], [Math.cos(a) * r0, 0.8, Math.sin(a) * r0], [Math.cos(a) * lerp(r0, r1, 0.22), 0.96, Math.sin(a) * lerp(r0, r1, 0.22)], [Math.cos(a) * lerp(r0, r1, 0.65), lerp(0.96, h, 0.62), Math.sin(a) * lerp(r0, r1, 0.65)], [...tips.at(-1)]]); });
    const bouquet = new THREE.Group(), lum = []; courbes.forEach((c, i) => { const col = couleurs[i % 8]; bouquet.add(mesh(new THREE.TubeGeometry(c, 90, 0.0034, 12), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.5 }))); });
    couleurs.forEach((col, q) => { const l = strands(courbes.filter((_, i) => i % 8 === q), { r: 0.0017, segs: 90, color: col, base: 0.35, speed: 1.1, freq: 2, width: 0.1, power: 1.2, stagger: 0 }); lum.push(l); bouquet.add(l); });
    const eclats = tips.map((q, i) => { const g = glow(couleurs[i % 8], 0.075, 0); g.position.set(...q); bouquet.add(g); return g; });
    const traits = strands(courbes.map((c, i) => { const a = c.getPoint(1), d = c.getTangent(1); return curve([a, a.clone().addScaledVector(d, 0.45), a.clone().addScaledVector(d, 0.95)]); }), { r: 0.0011, segs: 12, color: '#ffc27a', base: 0.18, speed: 2.4, freq: 1.2, width: 0.22, power: 1, stagger: 0.2 }); bouquet.add(traits);
    const poussiere = sparks(340, (i, t) => { const a = noise(i * 7.1, 2.2) * 6.28 + t * 0.15, r = 0.12 + noise(i * 3.3, 5.5) * 0.7; return [Math.cos(a) * r, ((noise(i * 1.7, 9.1) * 1.6 + t * 0.03) % 1.6), Math.sin(a) * r, 0.002 + noise(i, 3.3) * 0.004]; }, { color: '#9fdcff', power: 0.8 });
    const base = mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 72), mat.metal('#20262f', 0.28), [0, -0.025, 0]), anneau = mesh(new THREE.TorusGeometry(0.135, 0.004, 10, 90), mat.light(AMBRE, 2.4), [0, 0.004, 0], false); anneau.rotation.x = Math.PI / 2;
    s.add(p, bouquet, poussiere, base, anneau, mirrorFloor({ size: 5, tint: '#04080e', reflect: 0.35, y: -0.05, res: 540 }), beams({ n: 5, color: '#4fb8ff', from: [0, 2.0, -0.6], length: 1.9, radius: 0.12, spread: 1, intensity: 0.06 }));
    tous(s, [...lum, traits, poussiere]);
    const ouvre = (t) => clamp((t - 0.1) / 1.9);
    s.on((t) => { p.userData.open(ouvre(t)); const e = inOut((t - 1.1) / 1.2); bouquet.position.y = -(1 - e) * 0.62; bouquet.scale.set(lerp(0.12, 1, e), 1, lerp(0.12, 1, e)); bouquet.visible = t > 0.9; bouquet.rotation.y = p.rotation.y = t * 0.28; const l = ramp(t, at[2] - 0.15, 0.5); traits.userData.show(l); eclats.forEach((g, i) => (g.material.opacity = e * 0.35 + l * 0.6 * (0.65 + 0.35 * Math.sin(t * 13 + i * 2.1)))); s.scene.environmentRotation.y = t * 0.3; });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.3, 0.28, 0.66], look: [0, 0.2, 0], roll: 0.08 }, { k: k(1.5), pos: [0.12, 0.72, 1.3], look: [0, 0.46, 0] }, { k: k(2.9), pos: [-0.2, 1.02, 1.12], look: [0, 0.94, 0] }, { k: k(at[2] + 0.2), pos: [-0.16, 1.12, 0.86], look: [0, 1.03, 0] }, { k: 1, pos: [0.14, 1.2, 1.02], look: [0, 1.1, 0] }], { tremble: 0.002 });
    return s;
  },

  // 4. La Terre ceinturée de ses câbles, puis quatre brins vers la Lune : deux allers-retours.
  lune: async (at, subs, dur) => {
    const s = await shot({ beauty: beau(0.0022, 24), sky: ciel('#9fc0ff', 0.12), light: softbox([{ az: 50, el: 20, w: 40, h: 60, color: '#fff2dc', power: 3 }], '#03050a'), env: 0.3, bg: ['#010208', '#020611', 'rgba(50,90,200,.12)'], size: 2, fov: 34, lift: 120, transition: 'whip',
      sun: { pos: [-1.2, 0.75, 1.0], color: '#fff1dc', intensity: 3 }, rim: { pos: [1, 0.2, -1], color: '#4f86ff', intensity: 1.6 },
      exposure: 1.05, bloom: [0.34, 0.55, 0.86], vignette: 0.45, saturation: 1.12, streak: 0.4, aberration: 0.012, sharpen: 0.45 });
    const load = (n, srgb) => new THREE.TextureLoader().loadAsync('/node_modules/three-globe/example/img/' + n).then((t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; });
    const [jour, nuit, relief, etoile] = await Promise.all([load('earth-blue-marble.jpg', 1), load('earth-night.jpg', 1), load('earth-topology.png'), load('night-sky.png', 1)]);
    const terre = new THREE.Group(), globe = mesh(new THREE.SphereGeometry(1, 160, 120), new THREE.MeshStandardMaterial({ map: jour, bumpMap: relief, bumpScale: 6, roughness: 0.95, emissiveMap: nuit, emissive: '#ffcf96', emissiveIntensity: 0.55 })); globe.castShadow = globe.receiveShadow = false;
    const geo = (la, lo, r = 1.006) => { const p = (90 - la) * Math.PI / 180, q = (lo + 180) * Math.PI / 180; return V(-r * Math.sin(p) * Math.cos(q), r * Math.cos(p), r * Math.sin(p) * Math.sin(q)); };
    const routes = [[[40.5, -73], [42, -50], [47, -20], [48.4, -5]], [[39.5, -73.5], [40, -45], [48, -15], [50.6, -5.5]], [[36.8, -75.5], [37, -50], [43, -18], [43.6, -3]], [[26, -79.5], [22, -62], [8, -45], [-3, -38]], [[-3.5, -38], [10, -30], [28, -20], [38.5, -9.8]], [[-3.8, -37.5], [-6, -15], [-8.5, 12.5]], [[38.3, -10], [27, -17], [13, -19], [3, -8], [2, 5], [-12, 10], [-33, 17]], [[43, 5.5], [38, 9], [35, 20], [31.8, 31]], [[28, 33.8], [19, 39], [12.3, 44.5], [12, 55], [18.5, 72]], [[18.5, 72], [6, 78], [5, 92], [2, 103]], [[2, 104.5], [12, 112], [21, 115], [30, 127], [34.5, 139]], [[35, 141], [44, 170], [48, -160], [45, -125]], [[33.5, -119], [22, -157], [-8, -175], [-33, 152]], [[-22, -42], [-15, -36], [-4, -37]], [[40.3, -73.2], [32, -66], [19, -66], [10, -62]], [[51, -5.8], [58, -20], [63.3, -20]], [[-23.5, -44], [-34, -53], [-36, -56]], [[18.5, -66], [12, -50], [-3, -38.2]]];
    const reseau = strands(routes.map((r) => { const c = curve(r.map((q) => geo(...q))); return curve(Array.from({ length: 48 }, (_, i) => c.getPoint(i / 47).setLength(1.007))); }), { r: 0.0034, segs: 110, color: AMBRE, base: 0.55, power: 1.25, speed: 0.35, freq: 1.6, width: 0.12, stagger: 0.5 });
    const air = mesh(new THREE.SphereGeometry(1.035, 96, 72), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, vertexShader: 'varying vec3 n, v, w; void main(){ n = normalize(normalMatrix * normal); w = normalize(mat3(modelMatrix) * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, v, w; void main(){ float f = pow(clamp(abs(dot(n, v)) * 3.2, 0., 1.), 1.7); float s = .35 + .65 * smoothstep(-.5, .6, dot(w, normalize(vec3(-1.2,.75,1.)))); gl_FragColor = vec4(vec3(.22,.55,1.) * f * s * 1.1, 1.); }' }), [0, 0, 0], false);
    terre.add(globe, reseau); globe.rotation.y = 0; terre.position.set(-0.15, -0.95, 0); air.position.copy(terre.position);
    const M = V(0.5, 2.75, -3.1), lune = moon(0.62); lune.position.copy(M); lune.rotation.set(0.2, -1.1, 0.1);
    const depart = terre.position.clone().add(V(0.12, 0.83, 0.52)), vers = M.clone().add(V(-0.05, -0.52, 0.3)), brin = Array.from({ length: 4 }, (_, i) => { const q = (i - 1.5) * 0.13, up = i % 2 === 0, a = depart.clone().add(V(q * 0.5, 0, 0)), b = vers.clone().add(V(q * 0.9, 0.02, 0)), mid = a.clone().lerp(b, 0.5).add(V(q * 2.6 - 0.35, 0.1, 0.45)); return curve(up ? [a, mid, b] : [b, mid, a]); });
    const brins = brin.map((c, i) => strands([c], { r: 0.0105, segs: 160, color: i % 2 ? '#ffcf7a' : '#ff9a2e', base: 0.45, power: 1.15, speed: 1.0, freq: 2.2, width: 0.12, stagger: 0 }));
    const ciel2 = mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.MeshBasicMaterial({ map: etoile, side: THREE.BackSide, color: new THREE.Color(1.8, 1.9, 2.2) }), [0, 0, 0], false);
    s.add(ciel2, terre, air, lune, ...brins); tous(s, [reseau, ...brins]);
    const t0 = [at[1] + 0.5, at[2] + 0.05, at[2] + 0.55, at[2] + 1.05];
    s.on((t) => { terre.rotation.set(0.42, -0.95 + t * 0.06, 0.02); reseau.userData.show(inOut((t + 0.2) / 1.7)); lune.rotation.y = -1.1 + t * 0.05; brins.forEach((b, i) => { const k = inOut((t - t0[i]) / (i ? 0.85 : 1.5)); b.userData.show(k); b.visible = k > 0; }); });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.7, -0.15, 2.75], look: [-0.15, -0.6, 0], roll: 0.14 }, { k: k(1.5), pos: [-0.1, 0.3, 3.5], look: [-0.1, -0.35, 0] }, { k: k(3.5), pos: [0.35, 0.35, 7.0], look: [0.15, 0.94, -0.6] }, { k: 1, pos: [-0.45, 0.6, 7.3], look: [0.14, 1.04, -0.6] }], { tremble: 0.0012 });
    return s;
  },

  // 5. Le requin frôle le câble, soleil en rideaux.
  requin: async (at, subs, dur) => {
    const s = await shot({ beauty: beau(0.0045, 26), sky: ciel('#8fe0f2', 0.7), light: eau('#a8f0ff', 5, '#04222c'), env: 0.75, bg: ['#2aa3b8', '#053848', 'rgba(150,240,250,.45)'], size: 2, lift: 220, transition: 'fondu',
      sun: { pos: [0.35, 1.6, 0.35], color: '#dffaff', intensity: 2.4 }, rim: { pos: [-1, 0.8, -1], color: '#6fe0f0', intensity: 1.6 }, fog: ['#0d6073', 2.2, 11],
      exposure: 1.0, bloom: [0.26, 0.5, 0.9], vignette: 0.5, saturation: 1.12, aberration: 0.01, sharpen: 0.4 });
    const bed = await seabed({ size: 22, seg: 380, amp: 0.55, ripples: 0.012, freq: 0.42, repeat: 11, color: '#b9d2c8', caustic: 1.9, cscale: 2.4, shape: (x, z) => -0.2 * Math.exp(-(x * x + z * z) * 0.4) }), H = bed.userData.height;
    const path = []; for (let i = 0; i <= 50; i++) { const u = i / 50, x = lerp(-0.62, 0.9, u) + Math.sin(u * 7) * 0.16, z = lerp(2.6, -9, u); path.push(V(x, H(x, z) + 0.028, z)); }
    const c = cable(path, { radius: 0.032, segs: 700, pulses: 1.1, speed: 3.4, period: 2.2, width: 0.14, caustic: 0.8, cscale: 2.4 }), l = lueur(c, 6, { size: 0.36, lamp: 0.22, reach: 1.8, lift: 0.1 });
    const q = await shark({ length: 2.7, caustic: 1.3, cscale: 3 }), pos = []; for (const [x, z, k, r] of [[-2.0, -1.8, 0.95, 0.4], [1.7, -2.6, 1.1, 2.2], [-1.1, -5.4, 1.3, 1.2], [2.9, -6, 2.0, 4], [-3.8, -7.5, 2.4, 3], [0.75, 0.75, 0.16, 1]]) { const m = await model(k > 1 ? 'namaqualand_boulder_02' : 'boulder_01', { ry: r }); m.scale.setScalar(k); m.position.set(x, H(x, z) - 0.1 * k, z); m.traverse((o) => { if (o.isMesh) { o.material = caustics(o.material.clone(), { strength: 0.8, scale: 2.4 }); o.material.color.set('#8fb3a6'); pos.push(o.material); } }); s.add(m); }
    // petits poissons argentés qui s'écartent
    const R = rng(4), pf = Array.from({ length: 70 }, () => [R(), R(), R(), R()]), fg = new THREE.SphereGeometry(0.05, 14, 10); fg.scale(0.28, 0.62, 1.5); const fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const z = fp.getZ(i); if (z < -0.045) { fp.setY(i, fp.getY(i) * 0.6 + Math.sign(fp.getY(i)) * (-z - 0.045) * 1.3); fp.setX(i, fp.getX(i) * 0.3); } } fg.computeVertexNormals();
    const banc = swarm(fg, new THREE.MeshPhysicalMaterial({ color: '#cfe6ea', metalness: 0.75, roughness: 0.22 }), 70, (i, t, o) => { const [a, b, d, e] = pf[i], fuite = outQuart((t - 0.5 - a * 0.5) / 2); o.position.set(-0.9 + a * 1.5 + fuite * (0.9 + b) * (a > 0.5 ? 1 : -1), 1.0 + b * 1.0 + fuite * 0.4 + Math.sin(t * 2 + i) * 0.03, -3.4 + d * 1.6 + t * 0.2); o.rotation.set(0, (a > 0.5 ? 1 : -1) * 1.2 * fuite + Math.sin(t * 14 + i) * 0.16, 0); o.scale.setScalar(0.8 + e * 0.6); });
    const rays = godRays({ n: 12, at: [0.6, 4.4, -3.2], width: 7, length: 6, intensity: 0.3 }), snow = marineSnow({ n: 420, box: [4, 2.4, 6], at: [0, 1, -0.6], size: 0.011, power: 0.5 });
    s.add(bed, c, l, q, banc, rays, snow); tous(s, [bed, c, l, q, banc, rays, snow]);
    const route = curve([[1.15, 1.5, -6.2], [0.8, 1.15, -3.4], [0.2, 0.86, -0.9], [-0.45, 0.95, 1.0], [-1.6, 1.25, 2.9]]), P = V(0, 0, 0), T = V(0, 0, 0), A = V(0, 0, 0);
    s.on((t) => { pos.forEach((m) => (m.userData.time.value = t)); const u = lerp(0.16, 0.66, t / dur); route.getPointAt(u, P); route.getTangentAt(u, T); q.position.copy(P); q.lookAt(A.copy(P).add(T)); route.getTangentAt(Math.min(1, u + 0.06), A); q.rotateZ((A.x - T.x) * 0.9); });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [-0.75, 0.32, 2.5], look: [0.22, 0.72, -2.2], roll: 0.05 }, { k: k(2.6), pos: [-0.32, 0.36, 2.55], look: [0.06, 0.64, -0.6] }, { k: 1, pos: [0.62, 0.5, 2.75], look: [-0.24, 0.72, 0.5], roll: -0.04 }], { tremble: 0.003 });
    return s;
  },

  // 6. L'ancre s'écrase, croche le câble, qui casse et s'éteint ; un chalut passe derrière.
  ancre: async (at, subs, dur) => {
    const choc = 0.62, croche = at[1] + 0.35, casse = at[3] + 0.12;
    const s = await shot({ beauty: beau(0.004, 28), sky: ciel('#7fc6cc', 0.7), light: eau('#9adfe0', 4, '#03191e'), env: 0.7, bg: ['#187482', '#042a33', 'rgba(130,220,220,.35)'], size: 2.1, lift: 230, transition: 'cut',
      sun: { pos: [-0.55, 1.5, 0.75], color: '#e2fbf6', intensity: 2.5 }, rim: { pos: [1, 0.8, -1], color: '#57c9d6', intensity: 1.8 }, fog: ['#0a4a56', 2.4, 10.5],
      exposure: 1.05, bloom: [0.3, 0.5, 0.88], vignette: 0.52, saturation: 1.1, streak: 0.25, aberration: 0.012, sharpen: 0.4 });
    const bed = await seabed({ size: 20, seg: 360, amp: 0.4, ripples: 0.012, freq: 0.45, repeat: 10, color: '#a9beae', caustic: 0.65, cscale: 1.9, seed: 4, shape: (x, z) => -0.12 * Math.exp(-(x * x + z * z) * 0.4) }), H = bed.userData.height;
    const a = anchor(); const link = chain(60, a.userData.mat, 0.125);
    const N = 34, tension = (t) => inOut((t - croche) / (casse - croche)), L = cable([V(-5, 0, 0), V(5, 0, 0)], { radius: 0.036, segs: 420, pulses: 1.2, speed: 3.2, period: 1.9, width: 0.14 });
    const droite = cable([V(0, 0, 0), V(5, 0, 0)], { radius: 0.036, segs: 240, pulses: 0 });
    const z0 = (x) => 0.12 + Math.sin(x * 1.3) * 0.16, crochet = (t) => { const k = tension(t); return V(lerp(0.02, 0.34, k), lerp(H(0, 0.12) + 0.03, 0.66, k), lerp(0.16, 0.3, k)); };
    const forme = (t) => { const c = crochet(t), k = tension(t), pts = []; for (let i = 0; i <= N; i++) { const x = lerp(-5, 5, i / N), z = z0(x), w = Math.exp(-Math.pow((x - 0.15) / lerp(0.5, 1.15, k), 2)), y = H(x, z) + 0.03; pts.push(V(x + (c.x - 0.02) * w, lerp(y, c.y, k > 0 ? w * k : 0) , lerp(z, c.z, w * k))); } return pts; };
    const l = lueur(L, 6, { size: 0.5, lamp: 0.4, reach: 1.6, lift: 0.08 }); l.userData.list.forEach(({ s: g }) => (g.material.opacity = 0.75));
    const net = trawl(), net0 = V(0, 0, 0); net.scale.setScalar(0.85);
    const R = rng(15), B = Array.from({ length: 150 }, () => [R(), R(), R(), R()]), fumee = B.map((b) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(nuage(b[0] * 900 | 0)), color: '#b5b39a', transparent: true, depthWrite: false, opacity: 0, fog: true })); s.add(g); return g; });
    const feu = sparks(420, (i, t) => { const [x, y, z, w] = B[i % 150], u = clamp((t - casse) / (0.35 + w * 0.75)), v = outQuart(u), th = x * 6.28 + i, ph = y * 3 - 1.2, c = crochet(casse); return [c.x + Math.cos(th) * Math.cos(ph) * v * (0.25 + z * 1.1), c.y + Math.sin(ph) * v * 0.8 - u * u * 0.25, c.z + Math.sin(th) * Math.cos(ph) * v * 0.9, u > 0 && u < 1 ? 0.05 * (1 - u) : 0]; }, { color: '#ffb04a', power: 3 });
    const eclair = new THREE.PointLight('#ffb04a', 0, 5), halo = glow('#ffc070', 1.6, 0); s.add(eclair, halo);
    const bulles = sparks(260, (i, t) => { const [x, y, z, w] = B[(i * 7) % 150], b0 = choc - 0.35 + w * 1.6 + (i % 5) * 0.1, u = (t - b0) / 1.8; return [0.05 + (x - 0.5) * 0.9 + Math.sin(t * 5 + i) * 0.03, 0.15 + u * 2.6, (z - 0.5) * 0.8, u > 0 && u < 1 ? 0.012 + y * 0.028 : 0]; }, { color: '#d8fbff', power: 0.55 });
    const snow = marineSnow({ n: 520, box: [5, 3, 7], at: [0, 1.2, -1], size: 0.013, power: 0.45 }), rays = godRays({ n: 8, at: [-0.5, 4.6, -3.4], width: 7, length: 6, intensity: 0.16, tilt: -0.22 });
    const gros = []; for (const [x, z, k, r] of [[-1.9, -2.4, 1.1, 0.4], [2.0, -3.2, 1.4, 2.2], [-3.2, -5.4, 2.0, 1.2]]) { const m = await model('namaqualand_boulder_02', { ry: r }); m.scale.setScalar(k); m.position.set(x, H(x, z) - 0.12 * k, z); m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set('#7d9a8c'); } }); gros.push(m); }
    s.add(bed, a, link, L, droite, l, net, feu, bulles, snow, rays, ...gros); tous(s, [bed, L, droite, feu, bulles, snow, rays]);
    const dir = V(0, 0, 0), top = V(0, 0, 0), g0 = H(0, 0.1);
    s.on((t) => {
      const ch = clamp((t - 0) / choc), y = t < choc ? lerp(2.5, g0 + 0.1, ch * ch) : g0 + 0.1, k = tension(t), penche = outQuart((t - choc) / 0.5) * 0.36;
      const up = k * 0.62 + 0.14 * outQuart((t - casse) / 0.9);
      a.position.set(lerp(0, 0.3, k), y + up, 0.02 + k * 0.1); a.rotation.set(0.1, 0.5 + t * 0.06, -penche * (1 - k * 0.75) + Math.sin(t * 2.2) * 0.02); a.scale.setScalar(0.62); a.updateMatrixWorld(true);
      top.set(0, 1.5, 0).applyMatrix4(a.matrixWorld); dir.set(0.24 * (1 - k * 0.4) + 0.04, 1, -0.14).normalize(); link.userData.set(top, dir);
      // câble : posé, soulevé par l'ancre, puis rompu en deux bouts qui retombent
      const cut = t >= casse; droite.visible = cut;
      if (!cut) { L.userData.set(forme(t)); L.userData.u.lCut.value = 1e6; l.userData.tick(t); }
      else {
        const P0 = forme(casse), i0 = P0.reduce((b, p, i) => (Math.abs(p.x - 0.36) < Math.abs(P0[b].x - 0.36) ? i : b), 0), f = t - casse, fall = clamp(f / 1.15);
        const bout = (p, i, sg) => { const n = Math.abs(i - i0), w = Math.exp(-n * 0.42), fl = fall * fall, yb = H(p.x, p.z) + 0.04; return V(p.x - sg * w * (0.17 * outQuart(f / 0.5)), Math.max(yb, lerp(p.y, yb, fl) + w * 0.32 * Math.sin(Math.min(f * 5.2, 3.14)) ), p.z + w * 0.5 * Math.sin(f * 4.5) * Math.exp(-f * 1.4)); };
        L.userData.set(P0.slice(0, i0 + 1).map((p, i) => bout(p, i, 1))); droite.userData.set(P0.slice(i0).map((p, i) => bout(p, i + i0, -1)));
        L.userData.u.lPower.value = 1.2 * Math.max(0, 1 - f / 0.35) * (Math.sin(f * 70) > -0.2 ? 1 : 0.2); l.userData.list.forEach(({ s: g, l: p }) => { g.visible = false; if (p) p.intensity = 0; });
      }
      if (t < casse) L.userData.u.lPower.value = 1.2;
      const c = crochet(casse), fl = t > casse ? Math.exp(-(t - casse) * 5) : 0; eclair.position.copy(c); eclair.intensity = fl * 14; halo.position.copy(c); halo.material.opacity = fl;
      fumee.forEach((g, i) => { const [x, yy, z, w] = B[i], u = clamp((t - choc + 0.03) / (2.6 + w * 2)), v = outQuart(u * 1.1), an = x * 6.28, r = 0.15 + v * (0.5 + z * 1.15); const sc = 0.18 + v * (0.5 + w * 0.5); g.position.set(Math.cos(an) * r, g0 + sc * 0.36 + v * yy * 0.5, Math.sin(an) * r * 0.8 + 0.05); g.scale.setScalar(sc); g.material.rotation = x * 6 + v * (w - 0.5) * 2; g.material.opacity = u > 0 ? 0.2 * Math.pow(1 - u, 1.3) * clamp(u * 14) : 0; });
      net.position.set(lerp(-3.6, 1.8, (t - 1.2) / 3.6), 0.78 + Math.sin(t * 1.4) * 0.03, -3.5); net.rotation.set(0, Math.PI + 0.22, 0); net.visible = t > 0.9;
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.7, 0.45, 3.0], look: [0.04, 0.8, 0], roll: -0.04 }, { k: k(choc), pos: [0.62, 0.4, 2.9], look: [0.04, 0.5, 0], ease: (x) => x }, { k: k(choc + 0.12), pos: [0.6, 0.44, 2.9], look: [0.04, 0.46, 0], roll: 0.035, ease: outQuart }, { k: k(2.4), pos: [0.1, 0.46, 3.1], look: [0.06, 0.52, 0] }, { k: k(casse), pos: [-0.4, 0.62, 2.9], look: [0.26, 0.74, 0.1] }, { k: k(casse + 0.14), pos: [-0.44, 0.64, 3.2], look: [0.28, 0.72, 0.1], roll: 0.04, ease: outQuart }, { k: 1, pos: [-0.5, 0.6, 3.6], look: [0.28, 0.58, 0] }], { tremble: 0.003 });
    return s;
  },

  // 7. Le navire câblier remonte le câble au crépuscule ; étincelles de soudure, la lumière repart.
  navire: async (at, subs, dur) => {
    const soude = at[2] - 0.1, s = await shot({ hdri: 'the_sky_is_on_fire', bg: ['#10152c', '#3a2c48'], env: 0.32, envRotation: 2.2, beauty: beau(0.0026, 24), sky: ciel('#b7c6ff', 0.35), size: 4.2, lift: 170, transition: 'whip',
      sun: { pos: [0.9, 0.55, 0.8], color: '#ffc08a', intensity: 1.5 }, rim: { pos: [-1, 0.5, -0.8], color: '#ff8a52', intensity: 1.6 }, fog: ['#6b4452', 12, 46],
      exposure: 1.0, bloom: [0.2, 0.5, 0.94], vignette: 0.48, saturation: 1.1, streak: 0.4, aberration: 0.01, sharpen: 0.45 });
    const voute = duskSky({ radius: 55, glowAz: 0.02, power: 0.85 }); s.add(voute); const mer = water({ w: 100, d: 100, seg: 300, amp: 0.13, length: 4.2, color: '#06222e', roughness: 0.12, ripple: 0.55, repeat: 27, wind: 2.5, shape: (x, z) => 1 / (1 + (x * x + z * z) / 260) }), nav = cableShip(); mer.position.set(0, 0, -10);
    const c = cable([V(0, 0, 0), V(1, 0, 0)], { radius: 0.027, segs: 160, pulses: 0, speed: 2.2, period: 1.2, width: 0.16 }), pont = cable([V(0, 0, 0), V(1, 0, 0)], { radius: 0.027, segs: 80, pulses: 0, speed: 2.2, period: 1.2, width: 0.16 });
    const feux = nav.userData.lights.map((p, i) => { const g = glow(i ? '#ffd9a0' : '#ff5040', i ? 0.3 : 0.28, 0.6); g.position.copy(p); nav.add(g); return g; });
    const J = nav.userData.joint, R = rng(9), B = Array.from({ length: 360 }, () => [R(), R(), R(), R()]);
    const etin = sparks(360, (i, t) => { const [a, b, d, e] = B[i], on = t > soude && t < soude + 1.75, p = 0.55 + e * 0.5, u = ((t - soude) / p + a) % 1, th = b * 6.28, v = 0.5 + d * 1.1; return [J.x + Math.cos(th) * v * u * 0.8, J.y + 0.04 + u * (1.0 + a * 1.1) - 1.7 * u * u, J.z + Math.sin(th) * v * u * 0.8, on && (t - soude) / p + a > 1 ? 0.034 * (1 - u) : 0]; }, { color: '#ffd08a', power: 3.4 }); nav.add(etin);
    const arc = new THREE.PointLight('#bfe0ff', 0, 5), ah = glow('#dff0ff', 0.75, 0); arc.position.set(J.x, J.y + 0.12, J.z + 0.1); ah.position.copy(arc.position); nav.add(arc, ah);
    const tri = mesh(slab(0.16, 0.1, 0.1, 0.02), mat.metal('#d7dde2', 0.25), [J.x, J.y, J.z]); nav.add(tri);
    // deux silhouettes de techniciens en ciré orange
    for (const [x, z, r] of [[J.x - 0.2, J.z + 0.16, 0.7], [J.x + 0.24, J.z - 0.2, -2.3]]) { const g = new THREE.Group(), o = mat.plastic('#ff6a1a', 0.6), w = mat.plastic('#f3f3ee', 0.4), d = mat.matte('#1c2430'); g.add(mesh(new THREE.CapsuleGeometry(0.034, 0.07, 6, 16), o, [0, 0.13, 0]), mesh(new THREE.CapsuleGeometry(0.015, 0.07, 4, 10), d, [-0.018, 0.045, 0]), mesh(new THREE.CapsuleGeometry(0.015, 0.07, 4, 10), d, [0.018, 0.045, 0]), mesh(new THREE.SphereGeometry(0.026, 20, 16), w, [0, 0.215, 0.006])); for (const q of [-1, 1]) { const b = mesh(new THREE.CapsuleGeometry(0.011, 0.08, 4, 10), o, [q * 0.038, 0.14, 0.035]); b.rotation.x = -1.0; g.add(b); } g.position.set(x, 0.735, z); g.rotation.y = r; nav.add(g); }
    const ecume = sparks(420, (i, t) => { const [a, b, d, e] = B[i % 360], side = i % 2 ? 1 : -1, u = (t * (0.35 + e * 0.3) + a) % 1, x = 3.0 - u * 3.4; return [x, mer.userData.height(x, side * (0.2 + u * 0.75), t) + 0.03 + Math.sin(u * 3.14) * 0.1 * b, side * (0.16 + u * 0.75 + d * 0.16), 0.09 * (1 - u) * (0.3 + b)]; }, { color: '#ffe2cc', power: 0.3 });
    s.add(mer, nav, c, pont, ecume); tous(s, [mer, c, pont, etin, ecume]);
    const A = V(0, 0, 0), S = nav.userData.sheave;
    s.on((t) => {
      const h = mer.userData.height, f = h(2.6, 0, t), q = h(-2.6, 0, t), l = h(0, 1, t) - h(0, -1, t); nav.position.set(0, (f + q) / 2 * 0.7, 0); nav.rotation.set(-l * 0.14, 0, Math.atan2(f - q, 5.2) * 0.8 + 0.015); nav.updateMatrixWorld(true);
      const W = (x, y, z) => A.set(x, y, z).applyMatrix4(nav.matrixWorld).clone(), a = W(S.x, S.y + 0.02, S.z), b = W(S.x - 0.17, S.y + 0.205, S.z);
      c.userData.set([b, W(S.x - 0.05, S.y + 0.16, S.z), a, V(a.x + 0.12, lerp(a.y, -0.4, 0.3), a.z + 0.05), V(a.x + 0.3, lerp(a.y, -0.4, 0.68), a.z + 0.14), V(a.x + 0.52, -0.5, a.z + 0.26)]);
      pont.userData.set([W(1.95, 0.84, 0.13), W(J.x, J.y, J.z), W(2.6, J.y + 0.04, 0.13), W(2.9, 1.1, 0.13), b]);
      const on = t > soude && t < soude + 1.75, fl = on ? 0.55 + 0.45 * Math.sin(t * 61) * Math.sin(t * 37 + 1) : 0; arc.intensity = fl * 0.9; ah.material.opacity = fl * 0.6; const rep = ramp(t, soude + 1.35, 0.4); c.userData.u.lPower.value = pont.userData.u.lPower.value = rep * 1.3;
      feux[0].material.opacity = 0.35 + 0.6 * Math.max(0, Math.sin(t * 3));
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [12.2, 1.0, 6.4], look: [0.9, 0.9, 0], roll: 0.05 }, { k: k(2.2), pos: [9.4, 1.35, 5.2], look: [1.6, 0.9, 0] }, { k: k(soude + 0.6), pos: [5.5, 1.75, 3.0], look: [2.42, 0.95, 0.1] }, { k: 1, pos: [5.3, 1.5, 3.4], look: [2.6, 0.96, 0.1] }], { tremble: 0.004 });
    return s;
  },

  // 8. La bouteille à la mer « La Notif » s'allume quand l'impulsion arrive.
  cta: async (at, subs, dur) => {
    const arrive = at[1] + 0.35, s = await shot({ hdri: 'umhlanga_sunrise', bg: ['#10152c', '#3a2c48'], env: 0.45, beauty: beau(0.0065, 28), sky: ciel('#b9c4ff', 0.45), size: 0.6, lift: 250, transition: 'fondu',
      sun: { pos: [-0.8, 0.8, 0.9], color: '#ffd6b0', intensity: 1.6 }, rim: { pos: [0.9, 0.5, -1], color: '#ff9a6a', intensity: 2.4 }, fog: ['#7d4d55', 6, 34],
      exposure: 1.0, bloom: [0.34, 0.55, 0.86], vignette: 0.5, saturation: 1.1, streak: 0.3, aberration: 0.01, sharpen: 0.45 });
    const voute = duskSky({ radius: 50, glowAz: 0.28, power: 0.9, seed: 6 }); s.add(voute); const pente = (x, z) => 0.0 + clamp(z + 0.55, -6, 3) * 0.075 - 0.03 * Math.exp(-(x * x + z * z) * 40), bed = await seabed({ size: 7, seg: 380, amp: 0.05, ripples: 0.0025, freq: 1.1, repeat: 7, color: '#e6cba6', caustic: 0, shape: pente }), H = bed.userData.height; bed.material.roughness = 0.75;
    const mer = water({ w: 70, d: 46, seg: 260, amp: 0.028, length: 1.5, color: '#0b3140', roughness: 0.1, ripple: 0.5, repeat: 50, opacity: 0.94, wind: 1.5 }); mer.position.z = -23.35;
    const b = bottle(); b.scale.setScalar(1.15); b.position.set(0, H(0, 0) - 0.016, 0); b.rotation.set(-0.13, -0.16, 0.2); b.updateMatrixWorld(true);
    const bouchon = V(0, 0.272, 0).applyMatrix4(b.matrixWorld), axe = V(0, 1, 0).transformDirection(b.matrixWorld), pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, z = -3.0 + u * 2.78, x = 0.34 + Math.sin(z * 2.2) * 0.16 * (1 - u * 0.5) - 0.14 * u; pts.push(V(x, Math.max(H(x, z) + 0.009, z < -1.2 ? -0.06 : -1), z)); }
    const last = pts.at(-1); pts.push(V(last.x - 0.01, last.y + 0.07, last.z + 0.06), V(lerp(last.x, bouchon.x, 0.45), bouchon.y - 0.02, -0.09), V(lerp(last.x, bouchon.x, 0.78), bouchon.y + 0.065, -0.045), bouchon.clone().addScaledVector(axe, 0.062), bouchon.clone().addScaledVector(axe, 0.0));
    const c = cable(pts, { radius: 0.0088, segs: 620, pulses: 1.1, speed: 1.35, period: 1.6, width: 0.1 }), l = lueur(c, 4, { size: 0.16, lamp: 0.05, reach: 0.7 });
    const ecume = canvasTexture(1024, 256, (g) => { const im = g.createImageData(1024, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 1024; x++) { const e = y / 256, w = fbm(x / 60, y / 26, 4), cell = Math.abs(noise(x / 11, y / 8) - 0.5) * 2, i = (y * 1024 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * clamp(Math.pow(e, 1.5) * 1.5 * (1 - Math.pow(cell, 0.6) * 0.75) + (e > 0.93 - w * 0.14 ? 0.55 : 0) - 0.16) * clamp((1 - e) * 22); } g.putImageData(im, 0, 0); });
    const nappe = new THREE.PlaneGeometry(6, 1, 160, 24); nappe.rotateX(-Math.PI / 2); const np = nappe.attributes.position, mousse = mesh(nappe, new THREE.MeshPhysicalMaterial({ map: ecume, color: '#fff4ea', transparent: true, roughness: 0.35, depthWrite: false }), [0, 0, 0], false), film = mesh(nappe, new THREE.MeshPhysicalMaterial({ color: '#16303a', transparent: true, opacity: 0.42, roughness: 0.03, depthWrite: false }), [0, 0, 0], false); mousse.renderOrder = 2; film.renderOrder = 1; mousse.frustumCulled = film.frustumCulled = false;
    const cailloux = []; const R = rng(12); const gal = swarm(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshPhysicalMaterial({ color: '#8c7d72', roughness: 0.35, clearcoat: 0.5 }), 110, (i, t, o) => { const q = cailloux[i] ??= [(R() - 0.5) * 1.3, R() * 1.0 - 0.4, 0.003 + Math.pow(R(), 4) * 0.02, R() * 6]; o.position.set(q[0], H(q[0], q[1]) + q[2] * 0.2, q[1]); o.rotation.y = q[3]; const near = Math.hypot(q[0], q[1]) < 0.12 ? 0 : 1; o.scale.set(q[2] * near, q[2] * 0.55 * near, q[2] * 0.75 * near); });
    const lucioles = sparks(260, (i, t) => { const a = noise(i * 3.1, 1.7) * 6.28, r = noise(i * 1.3, 4.4), u = clamp((t - arrive - 0.55 - r * 0.2) / (1.6 + r)), v = outQuart(u); return [Math.cos(a) * v * (0.06 + r * 0.3), 0.14 + v * (0.1 + noise(i, 6.6) * 0.42) + Math.sin(t * 2 + i) * 0.006, Math.sin(a) * v * 0.2, u > 0 && u < 1 ? 0.006 * (1 - u) : 0]; }, { color: '#ffc56a', power: 2.6 });
    const halo = glow('#ffac4a', 0.62, 0); halo.position.set(-0.03, 0.14, -0.06);
    s.add(bed, mer, film, mousse, b, c, l, gal, lucioles, halo); tous(s, [mer, c, l, lucioles]);
    s.on((t) => {
      const edge = 0.0 + 0.2 * Math.sin(t * 1.25 - 0.5); for (let i = 0; i < np.count; i++) { const x = ((i % 161) / 160 - 0.5) * 6, e = Math.floor(i / 161) / 24, z = edge + 0.06 * Math.sin(x * 2.3 + 1) + 0.035 * Math.sin(x * 5.1 + t * 0.5) - (1 - e) * 0.9; np.setXYZ(i, x, Math.max(H(x, z), mer.userData.height(x, z, t) * clamp((-z - 0.35) * 2) - 0.002) + 0.0035, z); } np.needsUpdate = true; nappe.computeVertexNormals();
      const k = inOut((t - arrive) / 1.1); b.userData.light(k, t); b.userData.coil.visible = k > 0; halo.material.opacity = k * 0.42 * (0.92 + 0.08 * Math.sin(t * 6));
    });
    const k = (x) => x / dur;
    s.cam([{ k: 0, pos: [0.62, 0.26, 1.05], look: [0.12, 0.09, -0.3], roll: 0.05 }, { k: k(1.35), pos: [0.26, 0.42, 1.5], look: [0.0, 0.112, 0] }, { k: k(4), pos: [-0.04, 0.4, 1.27], look: [-0.012, 0.125, 0] }, { k: 1, pos: [-0.14, 0.36, 1.2], look: [-0.012, 0.125, 0] }], { tremble: 0.002 });
    return s;
  },
};

// bouffée de sable : disque au bord déchiré
function nuage(seed) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), im = g.createImageData(96, 96);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const d = Math.hypot(x - 48, y - 48) / 48, i = (y * 96 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * clamp((1 - d) * 1.5) * clamp(fbm(x / 17 + seed, y / 17, 4) * 2 - 0.45 - d * 0.25); }
  g.putImageData(im, 0, 0); return c;
}
