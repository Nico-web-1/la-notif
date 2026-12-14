// Essai complet de 45 s, sans voix : le prix des smartphones, en sept tableaux.
import { THREE, shot, mat, mesh, slab, sign, canvasTexture, mirrorFloor, glow, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { phone } from '/engine/studio/devices.js';
import { softbox, PRESETS, beams, swarm, sparks } from '/engine/studio/fx.js';

const outQuart = (x) => 1 - Math.pow(1 - clamp(x), 4);

function priceScreen(g, t) {
  const bg = g.createLinearGradient(0, 0, 0, 1170); bg.addColorStop(0, '#0a1140'); bg.addColorStop(1, '#3a1406'); g.fillStyle = bg; g.fillRect(0, 0, 540, 1170);
  const glowUp = g.createRadialGradient(270, 620, 0, 270, 620, 520); glowUp.addColorStop(0, 'rgba(255,120,30,.38)'); glowUp.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = glowUp; g.fillRect(0, 0, 540, 1170);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let y = 280; y < 900; y += 100) { g.beginPath(); g.moveTo(40, y); g.lineTo(500, y); g.stroke(); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 40px M'; g.fillText('PRIX DES SMARTPHONES', 270, 180);
  const pts = [[50, 860], [130, 800], [200, 830], [270, 720], [330, 740], [400, 520], [480, 270]], k = clamp((t - 1.9) / 1.3) * (pts.length - 1);
  const path = [pts[0]]; for (let i = 1; i < pts.length; i++) if (k >= i) path.push(pts[i]); else { const u = k - (i - 1); if (u > 0) path.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); break; }
  g.lineJoin = g.lineCap = 'round';
  g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(path.at(-1)[0], 900); g.lineTo(50, 900); const fill = g.createLinearGradient(0, 270, 0, 900); fill.addColorStop(0, 'rgba(255,150,40,.55)'); fill.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = fill; g.fill();
  g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = '#ffb347'; g.lineWidth = 18; g.stroke();
  const [x, y] = path.at(-1); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
}

// onde de choc : anneau lumineux qui s'élargit à partir de t0
function shockwave(radius, color, at = [0, 0, 0]) {
  const m = mesh(new THREE.TorusGeometry(radius, radius * 0.018, 10, 140), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), at, false);
  m.userData.tick = (t, t0, d = 0.55) => { const w = clamp((t - t0) / d); m.visible = t > t0 && w < 1; m.scale.setScalar(0.5 + outQuart(w) * 2.4); m.material.opacity = 1 - w; };
  return m;
}
const softDisc = (inner) => canvasTexture(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, inner); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
const halo = (w, h, inner, at) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: softDisc(inner), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), at, false);

export const scenes = {
  // Gros plan sur les objectifs, recul brutal : le téléphone au cœur d'une tornade d'or, puis l'onde de choc sur « plus cher ».
  hook: async (at) => {
    const boom = at[2];
    const s = await shot({ light: softbox(PRESETS.or, '#020207'), env: 0.5, bg: ['#010105', '#06040c', 'rgba(255,110,20,.14)'], size: 0.3, lift: 300, transition: 'cut',
      sun: { pos: [0.6, 1, 1], color: '#ffe2b8', intensity: 1.4 }, rim: { pos: [-1, 0.4, -1], color: '#3f6bff', intensity: 3 },
      exposure: 0.95, bloom: [0.22, 0.45, 0.93], dof: 0.9, vignette: 0.5, saturation: 1.1, blur: (t) => (t < 1.9 || Math.abs(t - 2.75) < 0.3 || t > 3.6 ? 7 : 4), streak: 0.45, aberration: 0.012, sharpen: 0.5 });
    const p = phone({ color: '#b8622e', screen: priceScreen });
    const gold = new THREE.MeshPhysicalMaterial({ color: '#ffbe45', metalness: 1, roughness: 0.2, envMapIntensity: 2.6, emissive: '#5a3200', emissiveIntensity: 0.5 });
    const disc = new THREE.CylinderGeometry(0.0085, 0.0085, 0.0019, 28);
    const R = rng(12), N = 420, seeds = Array.from({ length: N }, () => ({ j: R(), a: R(), b: R(), c: R() }));
    const coins = swarm(disc, gold, N, (i, t, o) => {
      const q = seeds[i], arm = i % 3, u = i / N;
      const come = outQuart((t - 0.6 - q.j * 0.4) / 1.1), blast = outQuart((t - boom) / 0.8);
      const ang = arm * 2.094 + u * 9 + t * (2.1 - q.b * 0.5) + (q.a - 0.5) * 0.35;
      const r = (0.118 + 0.03 * Math.sin(u * 11 + t) + (q.b - 0.5) * 0.03) * lerp(4, 1, come) * (1 + blast * (0.55 + q.c * 0.9));
      o.position.set(Math.cos(ang) * r, (u - 0.5) * 0.56 + ((t * 0.04) % 0.02) + (q.c - 0.5) * 0.02, Math.sin(ang) * r * 0.9 - 0.02);
      o.rotation.set(t * 4 * (q.a - 0.5) + q.a * 6, t * 5 * (q.b - 0.5) + q.b * 6, q.c * 6); const front = Math.sin(ang) > 0.35 && Math.abs(Math.cos(ang) * r) < 0.062 && Math.abs(o.position.y) < 0.11; // ne jamais masquer l'écran
      o.scale.setScalar(come > 0.001 && !(front && blast < 0.3) ? 0.6 + q.c * 0.9 : 0);
    });
    const D = 700, dseed = Array.from({ length: D }, () => [R(), R(), R(), R()]);
    const dust = sparks(D, (i, t) => {
      const [a, b, c, d] = dseed[i], blast = outQuart((t - boom) / 0.7), ang = a * 6.28 + t * (0.6 + b), r = (0.05 + b * 0.3) * (1 + blast * d * 2.5);
      return [Math.cos(ang) * r, (c - 0.5) * 0.7 + t * 0.03 * d, Math.sin(ang) * r - 0.05, (0.0004 + d * d * 0.0017) * ramp(t, 0.5, 0.9)];
    }, { color: '#ffa63a', power: 1.6 });
    const ring = mesh(new THREE.TorusGeometry(0.1, 0.0016, 10, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc46a').multiplyScalar(2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0, 0], false);
    const light = beams({ n: 6, color: '#ff9a45', from: [0, 0.55, -0.4], length: 1.1, radius: 0.09, spread: 1.1, intensity: 0.07 });
    // halo derrière le téléphone et deux liserés de lumière qui le détachent du fond
    const haloTex = canvasTexture(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,170,70,.75)'); r.addColorStop(0.45, 'rgba(255,100,20,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
    const halo = mesh(new THREE.PlaneGeometry(0.34, 0.46), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0, -0.09], false);
    const left = new THREE.PointLight('#ffb45a', 0.06, 0.6), right = new THREE.PointLight('#4f8bff', 0.08, 0.6); left.position.set(-0.11, 0.05, -0.02); right.position.set(0.11, -0.02, -0.02);
    s.add(p, coins, dust, ring, light, halo, left, right);
    s.on((t) => {
      s.scene.environmentRotation.y = -0.9 + t * 0.75;
      halo.material.opacity = ramp(t, 1.0, 0.9) * (1 + 0.6 * Math.exp(-Math.max(0, t - boom) * 3) * (t > boom ? 1 : 0));
      coins.userData.tick(t); dust.userData.tick(t); light.userData.tick(t); p.userData.tick(t);
      const turn = inOut((t - 0.8) / 1.2);
      p.rotation.y = lerp(Math.PI - 0.35, 0, turn) + Math.sin(t * 2) * 0.05; p.rotation.z = lerp(-0.22, 0.05, turn); p.position.y = Math.sin(t * 2.4) * 0.003;
      const w = clamp((t - boom) / 0.55); ring.visible = t > boom && w < 1; ring.scale.setScalar(1 + outQuart(w) * 2.6); ring.material.opacity = 1 - w; ring.rotation.x = 0.25;
    });
    const k = (x) => x / 4.2;
    s.cam([
      { k: 0, pos: [0.075, 0.085, 0.13], look: [0.018, 0.058, 0], fov: 30 },
      { k: k(0.85), pos: [0.01, 0.068, 0.14], look: [0.016, 0.05, 0] },
      { k: k(2.0), pos: [-0.14, 0.02, 0.68], look: [0, 0, 0], ease: outQuart },
      { k: k(boom), pos: [-0.05, 0, 0.62], look: [0, 0, 0] },
      { k: k(boom + 0.16), pos: [0, -0.01, 0.52], look: [0, 0.004, 0], roll: 0.04, ease: outQuart },
      { k: k(3.6), pos: [0.05, -0.015, 0.58], look: [0, 0, 0] },
      { k: 1, pos: [0, 0.012, 0.13], look: [0, 0.02, 0], ease: (x) => x * x * x },
    ], { tremble: 0.0018 });
    return s;
  },

  // Le prix : une plaque suspendue pivote (IDC → 682 $) pendant que l'or s'entasse.
  prix: async (at) => {
    const flip = at[2] - 0.3, slam = at[3];
    const s = await shot({ light: softbox(PRESETS.or, '#030206'), env: 0.55, bg: ['#04030a', '#0a0508', 'rgba(255,140,40,.20)'], size: 0.45, lift: 275, transition: 'flash',
      sun: { pos: [-0.8, 1.4, 1], color: '#ffe0b0', intensity: 1.8 }, rim: { pos: [1, 0.6, -1], color: '#4f7dff', intensity: 3 },
      exposure: 0.9, bloom: [0.18, 0.4, 0.96], dof: 0.8, vignette: 0.5, saturation: 1.1, blur: (t) => (Math.abs(t - flip - 0.3) < 0.45 || Math.abs(t - slam) < 0.3 ? 7 : 4), streak: 0.4, aberration: 0.01, sharpen: 0.5 });
    const face = (draw) => new THREE.MeshStandardMaterial({ map: canvasTexture(960, 680, draw), roughness: 0.38, metalness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.22, emissiveMap: canvasTexture(960, 680, draw) });
    const front = face((g) => { g.fillStyle = '#0b1440'; g.fillRect(0, 0, 960, 680); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 250px M'; g.fillText('IDC', 480, 300); g.font = '600 80px M'; g.fillStyle = '#aab8ee'; g.fillText('PRÉVISION', 480, 425); g.fillStyle = '#ffd54a'; g.font = '900 210px M'; g.fillText('2027', 480, 620); });
    const rear = face((g) => { g.fillStyle = '#140b04'; g.fillRect(0, 0, 960, 680); g.textAlign = 'center'; g.fillStyle = '#ffd54a'; g.font = '900 300px M'; g.fillText('682 $', 480, 390, 900); g.fillStyle = '#fff'; g.font = '700 72px M'; g.fillText('prix moyen d’un smartphone', 480, 540, 880); g.fillStyle = '#c9a36a'; g.fillText('prévision 2027', 480, 630); });
    const card = new THREE.Group(), body = mesh(slab(0.256, 0.186, 0.012, 0.018), mat.metal('#e2a94a', 0.2));
    const f = mesh(new THREE.PlaneGeometry(0.236, 0.167), front, [0, 0, 0.0065], false), r = mesh(new THREE.PlaneGeometry(0.236, 0.167), rear, [0, 0, -0.0065], false); r.rotation.y = Math.PI;
    card.add(body, f, r);
    const wire = mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.7, 8), mat.metal('#d9c9a0', 0.3), [0, 0.443, 0], false);
    const sticker = sign(0.112, 0.056, (g, t, w, h) => { g.fillStyle = '#ff3d2e'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 210px M'; g.fillText('+16 %', w / 2, h * 0.72, w * 0.9); }, { color: '#ff3d2e', lit: 0.95, depth: 0.008 });
    const R = rng(77), mounds = [[-0.14, 0.02, 0.085, 0.055], [0.15, -0.01, 0.1, 0.06], [0, -0.15, 0.09, 0.09], [-0.2, -0.22, 0.14, 0.08], [0.23, -0.24, 0.12, 0.08], [0.02, 0.11, 0.022, 0.07]];
    const spots = []; while (spots.length < 1500) { const m = mounds[Math.floor(R() * mounds.length)], a = R() * 6.28, d = Math.abs(R() + R() - 1) * m[3] * 2; const x = m[0] + Math.cos(a) * d, z = m[1] + Math.sin(a) * d, hh = m[2] * Math.exp(-(d * d) / (m[3] * m[3])); const y = R() * hh; spots.push({ x, y, z, born: 0.1 + (y / 0.14) * 4.6 + R() * 1.6, s: R() * 6.28, rx: (R() - 0.5) * 0.6, rz: (R() - 0.5) * 0.6 }); }
    const gold = new THREE.MeshPhysicalMaterial({ color: '#dd9a2c', metalness: 1, roughness: 0.38, envMapIntensity: 0.8, emissive: '#3a1e00', emissiveIntensity: 0.3 });
    const coins = swarm(new THREE.CylinderGeometry(0.011, 0.011, 0.0026, 24), gold, spots.length, (i, t, o) => {
      const c = spots[i], u = clamp((t - c.born) / 0.5); if (u <= 0) { o.scale.setScalar(0); return; }
      o.position.set(c.x, c.y + 0.0013 + (1 - u * u) * 0.62, c.z); o.rotation.set(c.rx + (1 - u) * 7, c.s + (1 - u) * 5, c.rz);
    });
    const R2 = rng(5), bits = Array.from({ length: 500 }, () => [R2() * 6.28, R2(), R2(), R2()]);
    const burst = sparks(500, (i, t) => { const [a, b, c, d] = bits[i], u = clamp((t - slam) / 1.1), v = outQuart(u); return [0.078 + Math.cos(a) * v * (0.08 + b * 0.3), 0.1 + Math.sin(a) * v * (0.08 + c * 0.25) - u * u * 0.12, 0.05 + (d - 0.5) * v * 0.2, u > 0 && u < 1 ? 0.006 * (1 - u) : 0]; }, { color: '#ffcf6a', power: 3 });
    const air = sparks(350, (i, t) => { const [a, b, c, d] = bits[i]; return [(b - 0.5) * 0.9, (c * 0.5 + t * 0.012 * d) % 0.5, (d - 0.7) * 0.6, 0.0014 + a * 0.0004]; }, { color: '#ffb35a', power: 1.4 });
    const wave = shockwave(0.11, '#ff6a3a', [0.078, 0.096, 0.05]), glowBack = halo(0.6, 0.55, 'rgba(255,150,50,.45)', [0, 0.2, -0.2]);
    const rays = beams({ n: 5, color: '#ffb050', from: [0, 0.75, -0.3], length: 1.1, radius: 0.085, spread: 1.0, intensity: 0.075, seed: 14 });
    s.add(card, wire, sticker, coins, burst, air, wave, glowBack, rays, mirrorFloor({ size: 4, tint: '#06040a', reflect: 0.32, res: 720 }));
    s.on((t) => {
      s.scene.environmentRotation.y = -0.4 + t * 0.35;
      coins.userData.tick(t); burst.userData.tick(t); air.userData.tick(t); rays.userData.tick(t); wave.userData.tick(t, slam);
      const drop = back(clamp(t / 0.8));
      card.position.set(0, lerp(0.75, 0.2, drop) + Math.sin(t * 1.4) * 0.004, 0); wire.position.y = card.position.y + 0.443;
      card.rotation.y = Math.PI * back(clamp((t - flip) / 0.75)) + Math.sin(t * 0.9) * 0.14;
      card.rotation.z = Math.sin(t * 2.6) * 0.03 * Math.exp(-t * 0.4);
      const u = clamp((t - slam + 0.18) / 0.18); sticker.visible = u > 0; sticker.position.set(0.078, 0.096 + (card.position.y - 0.2), 0.03 + (1 - u) * 0.45); sticker.rotation.set(0, Math.sin(t * 0.9) * 0.14, -0.14 - (1 - u) * 1.4);
    });
    const k = (x) => x / 7;
    s.cam([
      { k: 0, pos: [-0.34, 0.34, 0.95], look: [0, 0.17, 0], roll: -0.05 },
      { k: k(flip), pos: [-0.06, 0.25, 0.9], look: [0, 0.165, 0] },
      { k: k(flip + 0.9), pos: [0.06, 0.22, 0.86], look: [0, 0.165, 0] },
      { k: k(slam + 0.14), pos: [0.05, 0.2, 0.78], look: [0.008, 0.16, 0], roll: 0.03, ease: outQuart },
      { k: 1, pos: [0.26, 0.17, 0.88], look: [0, 0.15, 0] },
    ], { tremble: 0.002 });
    return s;
  },

  // Les petits prix fondent : 533 téléphones allumés (un par million), puis il n'en reste que 180.
  duel: async (at) => {
    const vanish = at[4], COLS = 13, N = 533;
    const s = await shot({ light: softbox(PRESETS.cyan, '#02030a'), env: 0.5, bg: ['#01030c', '#06102a', 'rgba(70,120,255,.25)'], size: 2.4, fov: 40, lift: 200, transition: 'zoom',
      sun: { pos: [0.6, 1.6, 0.8], color: '#dbe6ff', intensity: 1.5 }, rim: { pos: [-1, 0.5, -1], color: '#8a4bff', intensity: 3 },
      exposure: 0.95, bloom: [0.3, 0.5, 0.9], dof: 0.35, vignette: 0.45, saturation: 1.1, blur: (t) => (t > vanish && t < vanish + 1.8 ? 6 : 4), streak: 0.4, aberration: 0.01, sharpen: 0.5, fog: ['#040a1c', 3.5, 10] });
    const R = rng(3), order = Array.from({ length: N }, (_, i) => i).sort(() => R() - 0.5), doomed = new Map(order.slice(0, N - 180).map((i, n) => [i, vanish + (n / (N - 180)) * 1.3 + R() * 0.2]));
    const spot = (i) => [((i % COLS) - (COLS - 1) / 2) * 0.1, 0.25 - Math.floor(i / COLS) * 0.13];
    const screen = canvasTexture(270, 585, (g) => { const l = g.createLinearGradient(0, 0, 270, 585); l.addColorStop(0, '#fff2d8'); l.addColorStop(0.45, '#ffab3a'); l.addColorStop(1, '#7a2a10'); g.fillStyle = l; g.fillRect(0, 0, 270, 585); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(210, 440, 150, 90, -0.7, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.roundRect(92, 14, 86, 24, 12); g.fill(); });
    const bodies = new THREE.InstancedMesh(slab(0.0755, 0.158, 0.009, 0.012), new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0.7, roughness: 0.28, clearcoat: 0.8 }), N);
    const glass = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.067, 0.148), new THREE.MeshBasicMaterial({ map: screen, color: '#d8d8d8' }), N);
    bodies.frustumCulled = glass.frustumCulled = false;
    const o = new THREE.Object3D(), c = new THREE.Color(), warm = new THREE.Color('#e8962e'), red = new THREE.Color('#ff2038'), white = new THREE.Color('#ffffff');
    const place = (t) => {
      for (let i = 0; i < N; i++) {
        const [x, z] = spot(i), born = -0.35 + Math.floor(i / COLS) / 41 * 3.1 + (i % 5) * 0.03, up = back(clamp((t - born) / 0.5));
        const gone = doomed.has(i) ? clamp((t - doomed.get(i)) / 0.55) : 0;
        o.position.set(x, lerp(-0.12, 0.081, up) - gone * gone * 0.2, z); o.rotation.set(0, Math.sin(i * 7.7) * 0.12 + Math.sin(t * 1.5 + i) * 0.05 + gone * 3, 0); o.scale.setScalar(up > 0.01 && gone < 1 ? 1 - gone * 0.6 : 0); o.updateMatrix(); bodies.setMatrixAt(i, o.matrix);
        o.translateZ(0.0049); o.updateMatrix(); glass.setMatrixAt(i, o.matrix);
        const flash = gone > 0 ? Math.min(1, gone * 5) : 0; bodies.setColorAt(i, c.copy(warm).lerp(red, flash)); glass.setColorAt(i, c.copy(white).lerp(red, flash));
      }
      for (const m of [bodies, glass]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    };
    place(0);
    const list = [...doomed.entries()], R2 = rng(9), bits = list.flatMap(() => [[R2(), R2(), R2()], [R2(), R2(), R2()], [R2(), R2(), R2()]]);
    const ash = sparks(bits.length, (j, t) => { const [i, t0] = list[Math.floor(j / 3)], [x, z] = spot(i), [a, b, d] = bits[j], u = clamp((t - t0) / 1.2); return [x + (a - 0.5) * 0.12 * u, 0.08 + u * (0.15 + b * 0.55), z + (d - 0.5) * 0.12 * u, u > 0 && u < 1 ? 0.028 * (1 - u) : 0]; }, { color: '#ff4a3a', power: 2 });
    const stars = sparks(600, (i, t) => { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 17.3) * 24634.6; return [((a - Math.floor(a)) - 0.5) * 9, 0.4 + (b - Math.floor(b)) * 3.2 + Math.sin(t * 0.4 + i) * 0.03, -6.5 - (i % 7) * 0.2, 0.012 + (i % 3) * 0.006]; }, { color: '#8fb4ff', power: 1.3 });
    const board = sign(1.2, 0.52, (g, t, w, h) => {
      g.fillStyle = '#050a1e'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
      const down = inOut((t - vanish) / 1.6), n = t < vanish ? Math.round(533 * clamp((t + 0.35) / 3.2)) : Math.round(lerp(533, 180, down));
      g.fillStyle = t < vanish ? '#ffb648' : '#ff5a66'; g.font = `900 ${h * 0.42}px M`; g.fillText(`${n} M`, w / 2, h * 0.47, w * 0.9);
      g.fillStyle = '#fff'; g.font = `800 ${h * 0.13}px M`; g.fillText(t < at[3] ? 'à moins de 200 $ · 2025' : 'à moins de 200 $ · 2027 (prévu)', w / 2, h * 0.7, w * 0.92);
      g.fillStyle = '#8fa2d8'; g.font = `600 ${h * 0.1}px M`; g.fillText('1 appareil = 1 million', w / 2, h * 0.88);
    }, { lit: 1.05, depth: 0.05, wires: 3 });
    board.position.set(0, 0.81, -3.6); board.scale.setScalar(1.24);
    s.add(bodies, glass, ash, stars, board, mirrorFloor({ size: 24, tint: '#03060f', reflect: 0.3, res: 540 }), halo(7, 3.4, 'rgba(70,110,255,.30)', [0, 0.7, -7]));
    s.on((t) => { place(t); ash.userData.tick(t); stars.userData.tick(t); board.userData.tick(t); s.scene.environmentRotation.y = t * 0.2; });
    const k = (x) => x / 8.8;
    s.cam([
      { k: 0, pos: [0.16, 0.2, 0.85], look: [0, 0.14, -0.8], roll: -0.06 },
      { k: k(at[1]), pos: [0.05, 0.34, 1.05], look: [0, 0.13, -1.2] },
      { k: k(at[2]), pos: [0.45, 0.78, 1.55], look: [0, 0.14, -1.8] },
      { k: k(vanish), pos: [0, 1.6, 1.85], look: [0, 0.33, -2.2] },
      { k: 1, pos: [-0.42, 1.75, 1.75], look: [0, 0.33, -2.2] },
    ], { tremble: 0.0015 });
    return s;
  },

  // La mémoire : vol au ras d'une ville-circuit, les puces RAM décollent en torrent vers le mur de serveurs.
  cause: async (at) => {
    const lift = at[2] - 0.4;
    const s = await shot({ light: softbox(PRESETS.cyan, '#02030a'), env: 0.45, bg: ['#01020a', '#050a22', 'rgba(60,90,255,.35)'], size: 2, lift: 160,
      sun: { pos: [0.6, 1.4, 0.4], color: '#bcd4ff', intensity: 1.6 }, rim: { pos: [-0.8, 0.5, -1], color: '#9a4bff', intensity: 3 },
      exposure: 0.95, bloom: [0.32, 0.5, 0.9], dof: 0.6, vignette: 0.5, saturation: 1.1, blur: (t) => (t > 2.2 && t < 5.8 ? 6 : 4), streak: 0.4, aberration: 0.012, sharpen: 0.5, transition: 'whip', fog: ['#040820', 1.6, 7.5] });
    const R = rng(41);
    // circuit imprimé : pistes dorées dessinées, impulsions lumineuses qui les parcourent
    const paths = Array.from({ length: 120 }, () => {
      let x = (R() - 0.5) * 3.6, z = 1.2 - R() * 4.6; const pts = [[x, z]];
      for (let j = 0; j < 4; j++) { if (j % 2) x += (R() - 0.5) * 0.9; else z -= 0.2 + R() * 0.8; pts.push([x, z]); }
      return pts;
    });
    const tex = canvasTexture(2048, 2560, (g) => {
      g.fillStyle = '#04121c'; g.fillRect(0, 0, 2048, 2560);
      const X = (x) => (x + 2) * 512, Y = (z) => (z + 3.6) * 512;
      g.strokeStyle = '#0f4a5c'; g.lineWidth = 7; paths.forEach((p) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)))); g.stroke(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(X(p.at(-1)[0]), Y(p.at(-1)[1]), 11, 0, 7); g.fill(); });
    });
    const boardMesh = mesh(new THREE.PlaneGeometry(4, 5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.35 }), [0, 0, -1.1]); boardMesh.rotation.x = -Math.PI / 2; boardMesh.castShadow = false;
    const pulses = sparks(360, (i, t) => {
      const p = paths[i % paths.length], u = ((t * (0.35 + (i % 7) * 0.05) + (i * 0.137)) % 1) * (p.length - 1), j = Math.floor(u), f = u - j;
      return [lerp(p[j][0], p[j + 1][0], f), 0.012, lerp(p[j][1], p[j + 1][1], f), 0.035];
    }, { color: '#4fe3ff', power: 1.6 });
    // composants : la « ville »
    const parts = [];
    while (parts.length < 520) { const x = (R() - 0.5) * 3.4, z = 1.1 - R() * 4.4; if (Math.abs(x) < 0.3 && z > -1.4) continue; parts.push([x, z, 0.02 + R() * 0.09, 0.012 + R() * R() * 0.17, 0.02 + R() * 0.09]); }
    const boxes = swarm(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ color: '#141a2a', metalness: 0.7, roughness: 0.28, clearcoat: 0.6 }), parts.length, (i, t, o) => { const [x, z, w, h, d] = parts[i]; o.position.set(x, h / 2, z); o.scale.set(w, h, d); });
    const tops = swarm(new THREE.BoxGeometry(1, 1, 1), mat.light('#3a7dff', 1.1), 170, (i, t, o) => { const [x, z, w, h, d] = parts[i * 3]; o.position.set(x, h + 0.001, z); o.scale.set(w * 0.7, 0.003, 0.006); });
    // barrettes de puces RAM : marquage commun, halo ambré
    const label = canvasTexture(512, 360, (g) => { g.fillStyle = '#10121a'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#ffb020'; g.lineWidth = 14; g.strokeRect(16, 16, 480, 328); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 170px M'; g.fillText('RAM', 256, 215); g.fillStyle = '#ffb020'; g.font = '800 56px M'; g.fillText('MÉMOIRE', 256, 300); });
    const chipMat = [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? new THREE.MeshStandardMaterial({ map: label, emissiveMap: label, emissive: '#ffffff', emissiveIntensity: 0.16, roughness: 0.55, metalness: 0.1 }) : new THREE.MeshPhysicalMaterial({ color: '#151821', metalness: 0.6, roughness: 0.3 }));
    const body = new THREE.BoxGeometry(0.16, 0.022, 0.112);
    const home = []; for (let r = 0; r < 15; r++) for (let c = 0; c < 3; c++) home.push([(c - 1) * 0.19, 0.67 - r * 0.14, r, c]);
    const rank = home.map((h, i) => i).sort((a, b) => R() - 0.5);
    const chips = swarm(body, chipMat, home.length, (i, t, o) => {
      const [x, z] = home[i], born = lift + (rank[i] / home.length) * 3.1, u = clamp((t - born) / 1.25), e = u * u * (3 - 2 * u);
      const tx = Math.sin(i * 2.3) * 0.25, ty = 0.95 + Math.sin(i * 1.7) * 0.2, tz = -3.45;
      o.position.set(lerp(x, tx, e) + Math.sin(e * 6.28 + i) * 0.22 * Math.sin(Math.PI * e), lerp(0.016, ty, e) + Math.sin(Math.PI * e) * 0.3 + ramp(t, born - 0.25, 0.25) * 0.05 * (1 - e), lerp(z, tz, e * e * 0.4 + e * 0.6));
      o.rotation.set(e * 7 * Math.sin(i), e * 5 + 0, e * 4 * Math.cos(i)); o.scale.setScalar(u >= 1 ? 0 : 1 - e * 0.35);
    });
    const glowTrail = sparks(900, (i, t) => {
      const n = i % home.length, lag = (i / home.length | 0) * 0.035, [x, z] = home[n], born = lift + (rank[n] / home.length) * 3.1, u = clamp((t - lag - born) / 1.25), e = u * u * (3 - 2 * u);
      const tx = Math.sin(n * 2.3) * 0.25, ty = 0.95 + Math.sin(n * 1.7) * 0.2;
      return [lerp(x, tx, e) + Math.sin(e * 6.28 + n) * 0.22 * Math.sin(Math.PI * e), lerp(0.016, ty, e) + Math.sin(Math.PI * e) * 0.3, lerp(z, -3.45, e * e * 0.4 + e * 0.6), u > 0.02 && u < 0.99 ? 0.045 * (1 - (i / home.length | 0) / 21) : 0];
    }, { color: '#ff9d2e', power: 1.1 });
    // torrent : d'autres puces arrivent de partout, sans arrêt, dès que les serveurs ont faim
    const seeds = Array.from({ length: 170 }, () => [R(), R(), R(), R()]);
    const stream = swarm(body, chipMat, seeds.length, (i, t, o) => {
      const [a, b, c, d] = seeds[i], u = (t * (0.42 + d * 0.2) + a) % 1, e = u * u * (1.6 - 0.6 * u), side = i % 2 ? 1 : -1;
      const sw = (1 - e) * (1 - e), th = u * 5 + b * 6.28;
      o.position.set(side * (0.5 + b * 0.9) * sw + Math.cos(th) * 0.16 * (1 - e), lerp(0.1 + c * 1.7, 0.95, e) + Math.sin(th) * 0.16 * (1 - e), lerp(-0.6 - c * 1.6, -3.42, e));
      o.rotation.set(t * 3 * d + i, t * 2 + i, i); o.scale.setScalar(ramp(t, lift + 0.5 + a * 0.9, 0.3) * 0.62 * (1 - clamp((u - 0.88) / 0.12)));
    });
    // mur de serveurs : des milliers de voyants autour d'une gueule lumineuse
    const slots = []; for (let c = -13; c <= 13; c++) for (let r = 0; r < 34; r++) slots.push([c * 0.16, 0.05 + r * 0.075, c, r]);
    const wall = swarm(new THREE.BoxGeometry(0.15, 0.065, 0.25), new THREE.MeshPhysicalMaterial({ color: '#0c1020', metalness: 0.8, roughness: 0.35 }), slots.length, (i, t, o) => { const [x, y] = slots[i]; o.position.set(x, y, -3.75 + Math.abs(Math.sin(i * 12.9)) * 0.1 + x * x * 0.12); o.rotation.y = -x * 0.22; });
    const leds = sparks(slots.length * 2, (i, t) => { const [x, y] = slots[i >> 1], on = Math.sin(t * (2 + (i % 9)) + i * 1.3) > -0.3; return [x - 0.05 + (i % 2) * 0.03, y, -3.6 + Math.abs(Math.sin((i >> 1) * 12.9)) * 0.1 + x * x * 0.12, on ? 0.024 : 0.006]; }, { color: '#4aa8ff', power: 1.6 });
    const maw = mesh(new THREE.TorusGeometry(0.34, 0.022, 16, 90), mat.light('#7a5bff', 2), [0, 0.95, -3.4], false), maw2 = mesh(new THREE.TorusGeometry(0.46, 0.006, 8, 90), mat.light('#3fd2ff', 1.8), [0, 0.95, -3.42], false);
    const reactor = [[0.22, 0.012, 3, '#c6b8ff', 2.4], [0.28, 0.006, 5, '#3fd2ff', -1.6], [0.4, 0.014, 2, '#7a5bff', 1.1], [0.54, 0.005, 7, '#3fd2ff', -0.7], [0.62, 0.003, 12, '#ffb020', 0.5]].map(([r, th, parts, col, speed]) => {
      const g = new THREE.Group(), m = mat.light(col, 1.8);
      for (let i = 0; i < parts; i++) { const a = mesh(new THREE.TorusGeometry(r, th, 8, 60, (Math.PI * 2 / parts) * 0.68), m, [0, 0, 0], false); a.rotation.z = (Math.PI * 2 / parts) * i; g.add(a); }
      g.position.set(0, 0.95, -3.36); g.userData.speed = speed; s.add(g); return g;
    });
    const ai = sign(1.0, 0.28, (g, t, w, h) => { g.fillStyle = '#060c26'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#bfe4ff'; g.font = '900 100px M'; g.fillText('SERVEURS IA', w / 2, h * 0.68, w * 0.9); }, { lit: 0.9, depth: 0.05 });
    ai.position.set(0, 1.52, -3.2);
    const rays = beams({ n: 5, color: '#6a7dff', from: [0, 2.6, -3.1], length: 2.6, radius: 0.2, spread: 1.2, intensity: 0.07, seed: 9 });
    s.add(boardMesh, pulses, boxes, tops, chips, stream, glowTrail, wall, leds, maw, maw2, ai, rays);
    s.on((t) => {
      s.scene.environmentRotation.y = t * 0.35;
      pulses.userData.tick(t); chips.userData.tick(t); stream.userData.tick(t); glowTrail.userData.tick(t); leds.userData.tick(t); rays.userData.tick(t);
      reactor.forEach((r) => { r.rotation.z = t * r.userData.speed * (1 + ramp(t, at[2], 2) * 1.5); r.scale.setScalar(0.9 + ramp(t, at[2], 1.6) * 0.2); });
      const hunger = ramp(t, at[2], 1.6); maw.scale.setScalar(0.85 + hunger * 0.25 + Math.sin(t * 9) * 0.015 * hunger); maw2.scale.setScalar(0.9 + hunger * 0.3); maw2.rotation.z = t;
    });
    const k = (x) => x / 7;
    s.cam([
      { k: 0, pos: [0.42, 0.34, 0.86], look: [0, 0.01, 0.18], fov: 34, roll: -0.08 },
      { k: k(2.3), pos: [0.12, 0.78, 1.1], look: [0, 0.02, -0.2] },
      { k: k(3.9), pos: [-0.18, 0.57, 0.9], look: [0, 0.55, -1.7], fov: 40 },
      { k: k(5.8), pos: [0.05, 0.82, -0.25], look: [0, 1.04, -3.4], fov: 46 },
      { k: 1, pos: [0, 0.93, -1.45], look: [0, 1.04, -3.4], fov: 48 },
    ], { tremble: 0.002 });
    return s;
  },
  // Chaque grande marque augmente : quatre appareils décollent le long de trois paliers lumineux.
  marques: async (at) => {
    const go = at[2] - 0.15;
    const s = await shot({ light: softbox(PRESETS.keynote, '#03020a'), env: 0.55, bg: ['#03020c', '#140a22', 'rgba(255,80,50,.22)'], size: 0.6, lift: 200, transition: 'flash',
      sun: { pos: [-0.8, 1.4, 1], color: '#fff0e0', intensity: 1.7 }, rim: { pos: [1.1, 0.5, -0.9], color: '#ff4a5a', intensity: 3.5 },
      exposure: 0.95, bloom: [0.32, 0.5, 0.9], dof: 0.6, vignette: 0.5, saturation: 1.1, blur: (t) => (t > go && t < go + 1.6 ? 7 : 4), streak: 0.45, aberration: 0.012, sharpen: 0.5 });
    const fleet = [[-0.09, 0.27, '#2b3350', ['#111a44', '#3b6cff']], [-0.018, 0.5, '#c8a27a', ['#3a1d10', '#ff8a3a']], [0.054, 0.38, '#2f6a5a', ['#06352c', '#25c58a']], [0.126, 0.45, '#7a4a78', ['#2b0f3d', '#e04fb0']]];
    const R = rng(21), jets = Array.from({ length: 260 }, () => [R(), R(), R(), R()]);
    const items = fleet.map(([x, top, color, colors], i) => {
      const pad = mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.022, 48), mat.metal('#232036', 0.28), [x, 0.011, 0]);
      const ring = mesh(new THREE.TorusGeometry(0.037, 0.0018, 8, 80), mat.light('#ff6a3a', 2.6), [x, 0.023, 0], false); ring.rotation.x = Math.PI / 2;
      const p = phone({ color, colors }); p.scale.setScalar(0.82); const t0 = go + [0.12, 0, 0.2, 0.07][i];
      const yOf = (t) => 0.089 + (top - 0.089) * inOut((t - t0) / 1.7) + ramp(t, t0, 1.7) * Math.sin(t * 2.2 + i) * 0.006;
      const flame = sparks(260, (j, t) => { const [a, b, c, d] = jets[j], u = ((t * (1.8 + b) + a) % 1), y0 = yOf(t - u * 0.22) - 0.07; const thrust = clamp((t - t0 + 0.5) / 0.5) * (t < t0 + 1.7 ? 1 : 0.45); return [x + (c - 0.5) * 0.05 * u, Math.max(0.025, y0 - u * 0.12), (d - 0.5) * 0.05 * u, 0.019 * (1 - u) * thrust]; }, { color: '#ff8a2a', power: 2.2 });
      const light = new THREE.PointLight('#ff7a30', 0, 0.45);
      s.add(pad, ring, p, flame, light); return { p, ring, flame, light, x, yOf, t0, i };
    });
    const plates = [[0.27, '+10 %'], [0.39, '+20 %'], [0.51, '+30 %']].map(([y, label], n) => {
      const bar = mesh(new THREE.BoxGeometry(0.4, 0.0026, 0.0026), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff5a46', emissiveIntensity: 0.5 }), [0.02, y, -0.075], false);
      const plate = sign(0.078, 0.036, (g, t, w, h) => { g.fillStyle = '#200912'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 190px M'; g.fillText(label, w / 2, h * 0.74, w * 0.9); }, { color: '#ff4a3a', lit: 1, depth: 0.008 });
      plate.position.set(-0.168, y + 0.021, -0.02); s.add(bar, plate); return { bar, plate, n };
    });
    const smoke = Array.from({ length: 46 }, (_, i) => { const g = glow(i % 2 ? '#ff7a40' : '#6a4a8a', 0.09 + R() * 0.08, 0.12); g.userData = { x: (R() - 0.5) * 0.5, z: (R() - 0.3) * 0.2, f: R() * 6 }; s.add(g); return g; });
    const stars = sparks(700, (i, t) => { const a = jets[i % 260], b = jets[(i * 7) % 260]; return [(a[0] - 0.5) * 3.2 + (i % 5) * 0.05, ((b[1] * 2.2 - 0.4 - t * 0.02 + (i % 3) * 0.1)), -1.4 - a[2], 0.004 + b[3] * 0.004]; }, { color: '#bcd0ff', power: 1.6 });
    const rays = beams({ n: 4, color: '#ff6a50', from: [0, 0.95, -0.3], length: 1.1, radius: 0.09, spread: 1.0, intensity: 0.06, seed: 31 });
    s.add(stars, rays, mirrorFloor({ size: 4, tint: '#0a0610', reflect: 0.3, res: 720 }), halo(1.3, 1.1, 'rgba(255,80,60,.32)', [0, 0.3, -0.5]));
    s.on((t) => {
      stars.userData.tick(t); rays.userData.tick(t); s.scene.environmentRotation.y = t * 0.4;
      items.forEach(({ p, ring, flame, light, x, yOf, t0, i }) => {
        p.position.set(x, yOf(t), 0); p.rotation.y = Math.sin(t * 1.1 + i) * 0.3; flame.userData.tick(t);
        ring.material.emissiveIntensity = t > at[1] + i * 0.18 ? 3 : 0.3;
        light.position.set(x, yOf(t) - 0.11, 0.04); light.intensity = t > t0 - 0.4 ? 0.035 : 0;
      });
      smoke.forEach((g) => { const d = g.userData, a = ramp(t, go - 0.3, 0.8); g.position.set(d.x * (0.6 + a * 0.7) + Math.sin(t + d.f) * 0.012, 0.02 + Math.sin(t * 1.4 + d.f) * 0.012, d.z); g.material.opacity = 0.03 + 0.11 * a * Math.exp(-Math.max(0, t - go - 1.2)); });
      plates.forEach(({ bar, plate, n }) => { const on = ramp(t, at[3] - 0.25 + n * 0.28, 0.3); bar.material.emissiveIntensity = 0.35 + on * 2.4; plate.visible = on > 0; plate.scale.setScalar(Math.max(1e-4, back(on))); });
    });
    const k = (x) => x / 6.5;
    s.cam([
      { k: 0, pos: [-0.3, 0.12, 0.62], look: [-0.02, 0.09, 0], roll: -0.06 },
      { k: k(go), pos: [0.08, 0.2, 0.98], look: [0, 0.13, 0] },
      { k: k(at[3] + 0.3), pos: [0.02, 0.3, 1.34], look: [0, 0.29, 0] },
      { k: 1, pos: [0.2, 0.33, 1.3], look: [0, 0.3, 0] },
    ], { tremble: 0.0025 });
    return s;
  },

  // Pas de répit : on traverse dix-huit mois de calendrier jusqu'à une boule de cristal (une prévision, pas une certitude).
  repit: async (at) => {
    const arrive = at[2] - 0.2;
    const s = await shot({ light: softbox(PRESETS.cyan, '#03030c'), env: 0.6, bg: ['#02020c', '#0c0826', 'rgba(130,90,255,.28)'], size: 0.5, lift: 200, transition: 'zoom',
      sun: { pos: [0.5, 1, 1], color: '#e6e0ff', intensity: 1.6 }, rim: { pos: [-1, 0.3, -1], color: '#ffb35a', intensity: 2.5 },
      exposure: 0.95, bloom: [0.3, 0.5, 0.9], dof: 0.7, vignette: 0.5, saturation: 1.1, blur: (t) => (t < arrive ? 7 : 4), streak: 0.45, aberration: 0.014, sharpen: 0.5, fog: ['#07051a', 0.9, 3.4] });
    const months = ['DÉC.', 'JANV.', 'FÉVR.', 'MARS', 'AVR.', 'MAI', 'JUIN', 'JUIL.', 'AOÛT', 'SEPT.', 'OCT.', 'NOV.'];
    const pages = Array.from({ length: 19 }, (_, i) => {
      const m = months[i % 12], y = i === 0 ? '2026' : i < 13 ? '2027' : '2028';
      const tex = canvasTexture(400, 440, (g) => { g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 400, 440); g.fillStyle = '#e8392b'; g.fillRect(0, 0, 400, 120); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 72px M'; g.fillText(m, 200, 86); g.fillStyle = '#10142a'; g.font = '900 140px M'; g.fillText(y, 200, 300); });
      return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.28, roughness: 0.7, side: THREE.DoubleSide });
    });
    const R = rng(13), geo = new THREE.PlaneGeometry(0.15, 0.165);
    const flying = Array.from({ length: 96 }, (_, i) => {
      const m = mesh(geo, pages[Math.floor((i / 96) * 19)], [0, 0, 0], false); s.add(m);
      return { m, a: i * 1.13 + R() * 0.4, r: 0.23 + R() * 0.16, z: -0.2 - i * 0.082, f: R() * 6 };
    });
    const O = [0, 0, -9];
    const shell = mesh(new THREE.SphereGeometry(0.122, 64, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 n, v; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec3 n, v; void main(){ float f = pow(1. - abs(dot(n, v)), 2.4); vec3 c = mix(vec3(.25,.35,1.), vec3(1.,.55,.95), n.y * .5 + .5) * f * 1.7; vec3 h = normalize(v + normalize(vec3(-.5,.8,.6))); c += vec3(1.) * pow(max(dot(n, h), 0.), 120.) * 2.; gl_FragColor = vec4(c, 1.); }' }), O, false);
    const inside = sign(0.145, 0.125, (g, t, w, h) => { g.fillStyle = '#f3efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8392b'; g.fillRect(0, 0, w, h * 0.3); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `900 ${h * 0.2}px M`; g.fillText('MI', w / 2, h * 0.23); g.fillStyle = '#10142a'; g.font = `900 ${h * 0.34}px M`; g.fillText('2028', w / 2, h * 0.72, w * 0.9); }, { color: '#d8d2c4', lit: 0.8, depth: 0.008 });
    inside.position.set(...O);
    const stand = mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.055, 64), mat.metal('#c9953f', 0.22), [0, -0.15, -9]), column = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 64), mat.metal('#181430', 0.3), [0, -0.48, -9]);
    const bits = Array.from({ length: 420 }, () => [R(), R(), R(), R()]);
    const swirl = sparks(420, (i, t) => { const [a, b, c, d] = bits[i], th = a * 6.28 + t * (0.6 + b * 1.6) * (d > 0.5 ? 1 : -1), ph = (c - 0.5) * 2.6, r = 0.082 + d * 0.035; return [Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, -9 + Math.sin(th) * Math.cos(ph) * r, 0.0016 + b * 0.0026]; }, { color: '#c9a8ff', power: 2.4 });
    const tunnel = sparks(900, (i, t) => { const a = bits[i % 420], b = bits[(i * 11) % 420]; const th = a[0] * 6.28 + i, r = 0.42 + b[1] * 0.5; return [Math.cos(th) * r, Math.sin(th) * r, -((i / 900) * 9.5), 0.006 + a[2] * 0.008]; }, { color: '#8a7aff', power: 1.6 });
    const orbit = [0.165, 0.2].map((r, i) => { const m = mesh(new THREE.TorusGeometry(r, 0.0012, 8, 140), mat.light(i ? '#ffb35a' : '#8fb4ff', 1.8), O, false); m.rotation.x = i ? 1.95 : 1.15; m.rotation.y = i ? -0.35 : 0.35; s.add(m); return m; });
    s.add(shell, inside, stand, column, swirl, tunnel, halo(1.1, 1.3, 'rgba(120,90,255,.42)', [0, 0, -9.4]), beams({ n: 4, color: '#9a7aff', from: [0, 0.7, -9.1], length: 0.9, radius: 0.07, spread: 1.1, intensity: 0.07, seed: 51 }));
    s.on((t) => {
      s.scene.environmentRotation.y = t * 0.4;
      for (const m of [shell, inside, stand, column, swirl, ...orbit]) m.visible = t > arrive - 0.55;
      flying.forEach(({ m, a, r, z, f }) => { const th = a + t * 0.35; m.position.set(Math.cos(th) * r, Math.sin(th) * r, z); m.rotation.set(Math.sin(t * 2 + f) * 0.35, -Math.cos(th) * 0.7 + Math.sin(t * 1.6 + f) * 0.25, Math.sin(th * 0.5) * 0.3); });
      swirl.userData.tick(t); tunnel.userData.tick(t); inside.rotation.y = Math.sin(t * 0.9) * 0.22; inside.position.y = Math.sin(t * 1.5) * 0.006;
      orbit.forEach((m, i) => (m.rotation.z = t * (i ? -0.7 : 0.9)));
    });
    const k = (x) => x / 6.8;
    s.cam([
      { k: 0, pos: [0, 0, 0.45], look: [0, 0, -1], fov: 46, roll: -0.25 },
      { k: k(arrive), pos: [0, 0.015, -8.0], look: [0, -0.005, -9], fov: 32, roll: 0, ease: (x) => x * 0.35 + inOut(x) * 0.65 },
      { k: k(at[3]), pos: [0.17, 0.05, -8.04], look: [0, -0.008, -9] },
      { k: 1, pos: [-0.14, 0.03, -8.02], look: [0, -0.008, -9] },
    ], { tremble: 0.0015 });
    return s;
  },

  // Fin : la cloche de La Notif sonne au-dessus du téléphone.
  cta: async (at) => {
    const press = at[1];
    const s = await shot({ light: softbox(PRESETS.keynote, '#04030a'), env: 0.6, bg: ['#05030f', '#16081c', 'rgba(255,70,50,.28)'], size: 0.4, lift: 200, transition: 'flash',
      sun: { pos: [0.6, 1.2, 1], color: '#ffe6d0', intensity: 1.7 }, rim: { pos: [-1, 0.5, -0.8], color: '#6a7dff', intensity: 3 },
      exposure: 0.95, bloom: [0.22, 0.45, 0.95], dof: 0.7, vignette: 0.5, saturation: 1.1, blur: (t) => (t < 1.3 ? 6 : 4), streak: 0.45, aberration: 0.01, sharpen: 0.5 });
    const screen = (g, t) => {
      const l = g.createLinearGradient(0, 0, 0, 1170); l.addColorStop(0, '#0a0f2e'); l.addColorStop(1, '#2a0d22'); g.fillStyle = l; g.fillRect(0, 0, 540, 1170); g.textAlign = 'center';
      g.fillStyle = '#fff'; g.font = '900 110px M'; g.fillText('La Notif', 270, 240); g.fillStyle = '#c3c9e6'; g.font = '600 44px M'; g.fillText('tech & sciences', 270, 310);
      const done = t > press + 0.25; g.fillStyle = done ? '#2a3050' : '#ff3d2e'; g.beginPath(); g.roundRect(70, 380, 400, 130, 65); g.fill(); g.fillStyle = '#fff'; g.font = '900 56px M'; g.fillText(done ? '✓ Abonné' : 'S’abonner', 270, 465);
    };
    const p = phone({ color: '#20242f', screen }); p.scale.setScalar(1.3); p.position.set(0, 0.106, 0);
    const red = new THREE.MeshPhysicalMaterial({ color: '#ff3224', metalness: 0.55, roughness: 0.16, clearcoat: 1, emissive: '#5a0a04', emissiveIntensity: 0.6 });
    const profile = [[0.0005, 0.092], [0.016, 0.09], [0.03, 0.08], [0.037, 0.062], [0.04, 0.04], [0.046, 0.022], [0.056, 0.01], [0.064, 0.004], [0.064, -0.002], [0.056, -0.001], [0.05, 0.004]].map(([x, y]) => new THREE.Vector2(x, y));
    const bell = new THREE.Group(), pivot = new THREE.Group();
    bell.add(mesh(new THREE.LatheGeometry(profile.slice().reverse(), 72), red, [0, -0.1, 0]), mesh(new THREE.SphereGeometry(0.014, 32, 24), mat.metal('#ffd9b0', 0.2), [0, -0.108, 0]), mesh(new THREE.TorusGeometry(0.011, 0.004, 12, 40), mat.metal('#ffd9b0', 0.2), [0, 0.002, 0]));
    pivot.position.set(0, 0.348, 0); pivot.add(bell);
    const R = rng(61), bits = Array.from({ length: 800 }, () => { const u = R(), a = R() * 6.28, n = Math.floor(u * (profile.length - 1)); return { a, r: profile[n].x, y: profile[n].y, sa: R() * 6.28, sr: 0.2 + R() * 0.35, sy: (R() - 0.5) * 0.7, d: R() * 0.4 }; });
    const gather = sparks(800, (i, t) => { const b = bits[i], u = outQuart((t - b.d) / 0.9); return [lerp(Math.cos(b.sa + t) * b.sr, Math.cos(b.a) * b.r * 1.04, u), lerp(0.2 + b.sy, 0.248 + b.y, u), lerp(Math.sin(b.sa + t) * b.sr, Math.sin(b.a) * b.r * 1.04, u), 0.004 * (1 - clamp((t - 1.1) / 0.3))]; }, { color: '#ff6a4a', power: 2.6 });
    const waves = [0, 1, 2].map(() => shockwave(0.075, '#ff5a46', [0, 0.3, -0.03]));
    const confetti = sparks(500, (i, t) => { const b = bits[i], u = clamp((t - press - 0.25) / 1.6), v = outQuart(u); return [Math.cos(b.a * 3 + i) * v * b.sr * 0.8, 0.1 + Math.sin(b.a * 3 + i) * v * b.sr * 0.9 - u * u * 0.15, 0.02 + Math.sin(i) * v * 0.15, u > 0 && u < 1 ? 0.007 * (1 - u) : 0]; }, { color: '#ffd54a', power: 3 });
    s.add(p, pivot, gather, ...waves, confetti, halo(0.7, 0.75, 'rgba(255,70,50,.34)', [0, 0.22, -0.18]), beams({ n: 5, color: '#ff6a50', from: [0, 0.8, -0.3], length: 1.0, radius: 0.075, spread: 1.2, intensity: 0.07, seed: 71 }), mirrorFloor({ size: 4, tint: '#07040c', reflect: 0.35, res: 720 }));
    s.on((t) => {
      s.scene.environmentRotation.y = -0.5 + t * 0.4;
      gather.userData.tick(t); confetti.userData.tick(t); p.userData.tick(t);
      const on = ramp(t, 0.7, 0.45); pivot.scale.setScalar(Math.max(1e-4, back(on)));
      const ring = (t0) => (t > t0 ? Math.sin((t - t0) * 14) * 0.38 * Math.exp(-(t - t0) * 2.6) : 0);
      pivot.rotation.z = ring(1.15) + ring(press + 0.35) + Math.sin(t * 1.8) * 0.03;
      waves.forEach((w, i) => w.userData.tick(t, (i === 2 ? press + 0.35 : 1.2 + i * 0.22), 0.8));
      p.rotation.y = lerp(0.55, -0.1, inOut(t / 2.4));
    });
    const k = (x) => x / 4.7;
    s.cam([
      { k: 0, pos: [0.23, 0.26, 0.98], look: [0, 0.188, 0], roll: 0.05 },
      { k: k(press), pos: [0.04, 0.215, 0.9], look: [0, 0.182, 0] },
      { k: 1, pos: [-0.07, 0.195, 0.84], look: [0, 0.182, 0] },
    ], { tremble: 0.002 });
    return s;
  },
};
