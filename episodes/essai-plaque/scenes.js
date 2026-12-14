// Essai « Three.js poussé » : le plan de la plaque 682 $, pour comparaison avec celui d'episodes/test-45s.
import { THREE, shot, mat, mesh, slab, sign, canvasTexture, mirrorFloor, glow, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { phone } from '/engine/studio/devices.js';
import { rain } from '/engine/studio/physics.js';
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
  // Le prix : une plaque suspendue pivote (IDC → 682 $) pendant que l'or s'entasse.
  prix: async (at) => {
    const flip = at[2] - 0.3, slam = at[3];
    const s = await shot({ beauty: { samples: 24, aperture: 0.008, sunSize: 0.2, gloss: 0.012, shutter: 0.3 }, sky: { color: '#c9d4ff', intensity: 1.0 },
      light: softbox(PRESETS.or, '#030206'), env: 0.42, bg: ['#04030a', '#0a0508', 'rgba(255,140,40,.20)'], size: 0.45, lift: 275, transition: 'cut',
      sun: { pos: [-0.8, 1.4, 1], color: '#ffe0b0', intensity: 1.8 }, rim: { pos: [1, 0.6, -1], color: '#4f7dff', intensity: 3 },
      exposure: 0.9, bloom: [0.18, 0.4, 0.96], dof: 0.8, vignette: 0.5, saturation: 1.1, streak: 0.4, aberration: 0.01, sharpen: 0.4 });
    const face = (draw) => new THREE.MeshStandardMaterial({ map: canvasTexture(960, 680, draw), roughness: 0.38, metalness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.22, emissiveMap: canvasTexture(960, 680, draw) });
    const front = face((g) => { g.fillStyle = '#0b1440'; g.fillRect(0, 0, 960, 680); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 250px M'; g.fillText('IDC', 480, 300); g.font = '600 80px M'; g.fillStyle = '#aab8ee'; g.fillText('PRÉVISION', 480, 425); g.fillStyle = '#ffd54a'; g.font = '900 210px M'; g.fillText('2027', 480, 620); });
    const rear = face((g) => { g.fillStyle = '#140b04'; g.fillRect(0, 0, 960, 680); g.textAlign = 'center'; g.fillStyle = '#ffd54a'; g.font = '900 300px M'; g.fillText('682 $', 480, 390, 900); g.fillStyle = '#fff'; g.font = '700 72px M'; g.fillText('prix moyen d’un smartphone', 480, 540, 880); g.fillStyle = '#c9a36a'; g.fillText('prévision 2027', 480, 630); });
    const card = new THREE.Group(), body = mesh(slab(0.256, 0.186, 0.012, 0.018), mat.metal('#e2a94a', 0.2));
    const f = mesh(new THREE.PlaneGeometry(0.236, 0.167), front, [0, 0, 0.0065], false), r = mesh(new THREE.PlaneGeometry(0.236, 0.167), rear, [0, 0, -0.0065], false); r.rotation.y = Math.PI;
    card.add(body, f, r);
    const wire = mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.7, 8), mat.metal('#d9c9a0', 0.3), [0, 0.443, 0], false);
    const sticker = sign(0.112, 0.056, (g, t, w, h) => { g.fillStyle = '#ff3d2e'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 210px M'; g.fillText('+16 %', w / 2, h * 0.72, w * 0.9); }, { color: '#ff3d2e', lit: 0.95, depth: 0.008 });
    const R = rng(77), mounds = [[-0.14, 0.02, 0.085, 0.055], [0.15, -0.01, 0.1, 0.06], [0, -0.15, 0.09, 0.09], [-0.2, -0.22, 0.14, 0.08], [0.23, -0.24, 0.12, 0.08], [0.02, 0.11, 0.022, 0.13]];
    const COUNT = 1500, drops = [];
    while (drops.length < COUNT) {
      const m = mounds[Math.floor(R() * mounds.length)], a = R() * 6.28, d = Math.abs(R() + R() - 1) * m[3] * 1.3, x = m[0] + Math.cos(a) * d, z = m[1] + Math.sin(a) * d;
      if (Math.abs(z) < 0.035 && Math.abs(x) < 0.16) continue; // jamais à travers la plaque
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - 0.5) * 2.4, R() * 6.28, (R() - 0.5) * 2.4));
      drops.push({ born: -0.5 + Math.pow(drops.length / COUNT, 0.85) * 6.4, pos: [x, 0.34 + R() * 0.2, z], vel: [(R() - 0.5) * 0.12, -0.45 - R() * 0.2, (R() - 0.5) * 0.12], rot: q.toArray(), spin: [(R() - 0.5) * 8, (R() - 0.5) * 8, (R() - 0.5) * 8] });
    }
    // les 0,5 premières secondes sont déjà tombées au début du plan
    const lead = 0.5, fall = await rain({ count: COUNT, radius: 0.011, halfHeight: 0.0013, dur: 7 + lead, boxes: [{ pos: [0, 0.2, 0], half: [0.128, 0.093, 0.007] }], spawn: (i) => ({ ...drops[i], born: drops[i].born + lead }) });
    // pièces frappées : listel, grènetis et « $ » en relief sur les faces, tranche cannelée
    const relief = (color) => canvasTexture(256, 256, (g) => {
      const tone = (v) => (color ? { 0: '#8c6420', 1: '#d8a845', 2: '#ffe29a' }[v] : ['#303030', '#808080', '#f0f0f0'][v]);
      g.fillStyle = tone(1); g.fillRect(0, 0, 256, 256);
      g.lineWidth = 18; g.strokeStyle = tone(2); g.beginPath(); g.arc(128, 128, 117, 0, 7); g.stroke();
      g.lineWidth = 9; g.strokeStyle = tone(0); g.beginPath(); g.arc(128, 128, 102, 0, 7); g.stroke();
      g.fillStyle = tone(2); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; g.beginPath(); g.arc(128 + Math.cos(a) * 87, 128 + Math.sin(a) * 87, 4.5, 0, 7); g.fill(); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 132px M'; g.lineJoin = 'round';
      g.lineWidth = 12; g.strokeStyle = tone(0); g.strokeText('$', 128, 134); g.fillStyle = tone(2); g.fillText('$', 128, 134);
    });
    const ridges = canvasTexture(1024, 8, (g) => { for (let i = 0; i < 128; i++) { g.fillStyle = i % 2 ? '#404040' : '#d0d0d0'; g.fillRect(i * 8, 0, 8, 8); } });
    const metal = { metalness: 1, envMapIntensity: 0.85, emissive: '#3a1e00', emissiveIntensity: 0.14 };
    const bump = relief(false); bump.colorSpace = THREE.NoColorSpace; ridges.colorSpace = THREE.NoColorSpace;
    const struck = new THREE.MeshStandardMaterial({ ...metal, map: relief(true), bumpMap: bump, bumpScale: 2.2, roughness: 0.3 });
    const edge = new THREE.MeshStandardMaterial({ ...metal, color: '#dd9a2c', bumpMap: ridges, bumpScale: 1.5, roughness: 0.34 });
    const coins = swarm(new THREE.CylinderGeometry(0.011, 0.011, 0.0026, 36), [edge, struck, struck], COUNT, (i, t, o) => fall(i, t + lead, o));
    coins.castShadow = coins.receiveShadow = true;
    const R2 = rng(5), bits = Array.from({ length: 500 }, () => [R2() * 6.28, R2(), R2(), R2()]);
    const burst = sparks(500, (i, t) => { const [a, b, c, d] = bits[i], u = clamp((t - slam) / 1.1), v = outQuart(u); return [0.078 + Math.cos(a) * v * (0.08 + b * 0.3), 0.1 + Math.sin(a) * v * (0.08 + c * 0.25) - u * u * 0.12, 0.05 + (d - 0.5) * v * 0.2, u > 0 && u < 1 ? 0.006 * (1 - u) : 0]; }, { color: '#ffcf6a', power: 3 });
    const air = sparks(350, (i, t) => { const [a, b, c, d] = bits[i]; return [(b - 0.5) * 0.9, (c * 0.5 + t * 0.012 * d) % 0.5, (d - 0.7) * 0.6, 0.0014 + a * 0.0004]; }, { color: '#ffb35a', power: 1.4 });
    const wave = shockwave(0.11, '#ff6a3a', [0.078, 0.096, 0.05]), glowBack = halo(0.6, 0.55, 'rgba(255,150,50,.45)', [0, 0.2, -0.2]);
    const rays = beams({ n: 5, color: '#ffb050', from: [0, 0.75, -0.3], length: 1.1, radius: 0.085, spread: 1.0, intensity: 0.075, seed: 14 });
    card.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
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

};
