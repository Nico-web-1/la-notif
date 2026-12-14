// Appareils modélisés (génériques, sans marque) à l'échelle réelle : téléphone (entier ou éclaté), baie de serveurs, puce, mini-téléphones en série.
import { THREE, mat, mesh, slab, canvasTexture, rng, clamp } from '/engine/studio/index.js';

function roundedPlane(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ShapeGeometry(s, 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
export function wallpaper(g, colors = ['#1f3cff', '#b13cff', '#ff6a5a']) {
  const l = g.createLinearGradient(0, 0, 540, 1170); colors.forEach((c, i) => l.addColorStop(i / (colors.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, 540, 1170);
  for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(255,255,255,${0.06 + i * 0.02})`; g.beginPath(); g.ellipse(420 - i * 90, 900 - i * 40, 300 - i * 30, 190, -0.7, 0, 7); g.fill(); }
}
function screenMaterial(tex) {
  return new THREE.MeshPhysicalMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.95, roughness: 0.12, clearcoat: 0.2, envMapIntensity: 0.5 });
}
const PW = 0.0755, PH = 0.158, PD = 0.0082;

function front(screen, colors) {
  const tex = canvasTexture(540, 1170, (g, t = 0) => {
    g.beginPath(); g.rect(0, 0, 540, 1170); g.clip();
    if (screen) screen(g, t, 540, 1170); else wallpaper(g, colors);
    g.fillStyle = '#000'; g.beginPath(); g.roundRect(205, 22, 130, 38, 19); g.fill();
  });
  const g = new THREE.Group();
  g.add(mesh(slab(PW - 0.0014, PH - 0.0014, 0.0006, 0.0112), new THREE.MeshPhysicalMaterial({ color: '#05060a', roughness: 0.1, clearcoat: 0.6, envMapIntensity: 0.5 })),
    mesh(roundedPlane(PW - 0.0046, PH - 0.0046, 0.0098), screenMaterial(tex), [0, 0, 0.00034], false));
  g.userData.tex = tex; return g;
}
function back(color) {
  const g = new THREE.Group(), body = new THREE.MeshPhysicalMaterial({ color, metalness: 0.75, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  g.add(mesh(slab(PW, PH, 0.0024, 0.012), body), mesh(slab(0.037, 0.037, 0.0022, 0.009), body, [-0.0155, 0.0565, -0.0018]));
  for (const [x, y] of [[-0.024, 0.065], [-0.024, 0.048], [-0.0075, 0.0565]]) {
    const ring = mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.0024, 40), mat.metal('#d7dbe4', 0.18), [x, y, -0.0034]);
    const lens = mesh(new THREE.SphereGeometry(0.0046, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#04060c', metalness: 0.4, roughness: 0.02, clearcoat: 1 }), [x, y, -0.0042]);
    ring.rotation.x = Math.PI / 2; lens.scale.z = 0.4; g.add(ring, lens);
    // détails visibles en gros plan : bagues concentriques et traitement irisé de la lentille
    lens.material.iridescence = 1; lens.material.iridescenceIOR = 1.8;
    for (const [r, c] of [[0.0052, '#20232b'], [0.0037, '#8a92a6'], [0.0021, '#3a2f6b']]) g.add(mesh(new THREE.TorusGeometry(r, 0.00022, 8, 40), mat.metal(c, 0.2), [x, y, -0.0047 - (0.0052 - r) * 0.25]));
  }
  return g;
}
function frame(color) {
  const outer = slab(PW + 0.0012, PH + 0.0012, PD - 0.002, 0.0126, 0.0009);
  const g = new THREE.Group(); g.add(mesh(outer, mat.metal(color, 0.24)));
  for (const [y, h] of [[0.03, 0.011], [0.013, 0.011]]) g.add(mesh(new THREE.BoxGeometry(0.0012, h, 0.0028), mat.metal(color, 0.3), [-PW / 2 - 0.001, y, 0]));
  return g;
}
/** Téléphone complet, centré, écran vers +z. `screen(g, t, 540, 1170)` dessine l'écran ; phone.userData.tick(t) le redessine. */
export function phone({ color = '#8d93a3', screen, colors } = {}) {
  const g = new THREE.Group(), f = front(screen, colors), b = back(color), fr = frame(color);
  f.position.z = PD / 2 - 0.0002; b.position.z = -PD / 2 + 0.0008; g.add(fr, b, f);
  g.userData = { tick: (t) => f.userData.tex.redraw(t), w: PW, h: PH };
  return g;
}

/** Puce électronique avec marquage gravé. */
export function chip(label = 'RAM', { w = 0.026, h = 0.02, sub = '12 GB', glowColor = null } = {}) {
  const g = new THREE.Group(), R = rng(label.length + 3);
  g.add(mesh(slab(w, h, 0.0026, w * 0.06), new THREE.MeshPhysicalMaterial({ color: '#111216', roughness: 0.42, clearcoat: 0.3 })));
  const tex = canvasTexture(512, Math.round(512 * h / w), (c) => {
    const H = 512 * h / w; c.fillStyle = '#c9cdd8'; c.textAlign = 'center'; c.font = '900 130px M'; c.fillText(label, 256, H * 0.52);
    c.font = '600 56px M'; c.fillStyle = '#7d8290'; c.fillText(sub, 256, H * 0.78); c.beginPath(); c.arc(48, 48, 14, 0, 7); c.fill();
  });
  g.add(mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.92), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5 }), [0, 0, 0.00135], false));
  const gold = mat.metal('#e8b84b', 0.3), n = 12;
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(w / n * 0.45, 0.0022, 0.0005), gold, [-w / 2 + (i + 0.5) * w / n, s * (h / 2 + 0.001), -0.0008], false));
  if (glowColor) { const halo = mesh(slab(w * 1.12, h * 1.16, 0.0008, w * 0.1), mat.light(glowColor, 2.2), [0, 0, -0.0018], false); g.add(halo); g.userData.halo = halo; }
  return g;
}

function board() {
  const g = new THREE.Group(), R = rng(17);
  const tex = canvasTexture(512, 700, (c) => {
    c.fillStyle = '#0d3b2c'; c.fillRect(0, 0, 512, 700); c.strokeStyle = 'rgba(120,230,170,.35)'; c.lineWidth = 3;
    for (let i = 0; i < 90; i++) { let x = R() * 512, y = R() * 700; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 3; j++) { if (R() > 0.5) x += (R() - 0.5) * 220; else y += (R() - 0.5) * 220; c.lineTo(x, y); } c.stroke(); c.fillStyle = '#d8b15a'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  });
  g.add(mesh(slab(0.066, 0.09, 0.0014, 0.004), new THREE.MeshStandardMaterial({ color: '#0d3b2c', roughness: 0.55, metalness: 0.2 })));
  g.add(mesh(new THREE.PlaneGeometry(0.063, 0.087), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.25 }), [0, 0, 0.00076], false));
  for (let i = 0; i < 46; i++) g.add(mesh(new THREE.BoxGeometry(0.0022 + R() * 0.003, 0.0016 + R() * 0.002, 0.001), i % 3 ? mat.matte('#23242a', 0.5) : mat.metal('#b9a067', 0.4), [(R() - 0.5) * 0.058, (R() - 0.5) * 0.082, 0.0012]));
  return g;
}
/** Téléphone démonté en couches. userData.explode(k) 0..1 ; userData.memory = la puce mémoire (pour un repère). */
export function explodedPhone({ color = '#8d93a3', screen, colors } = {}) {
  const g = new THREE.Group(), b = back(color), fr = frame(color), f = front(screen, colors);
  const battery = new THREE.Group();
  battery.add(mesh(slab(0.058, 0.062, 0.004, 0.004), mat.matte('#1b1d24', 0.5)), mesh(new THREE.PlaneGeometry(0.05, 0.054), new THREE.MeshStandardMaterial({ map: canvasTexture(400, 432, (c) => { c.fillStyle = '#24262e'; c.fillRect(0, 0, 400, 432); c.fillStyle = '#aeb3c0'; c.textAlign = 'center'; c.font = '800 46px M'; c.fillText('BATTERIE', 200, 200); c.font = '600 30px M'; c.fillText('Li-ion  4 500 mAh', 200, 252); }), roughness: 0.55 }), [0, 0, 0.00205], false));
  battery.position.y = -0.04;
  const pcb = board(); pcb.position.y = 0.028;
  const ram = chip('RAM', { glowColor: '#ffb020' }), cpu = chip('SoC', { w: 0.022, h: 0.022, sub: 'processeur' }), flash = chip('FLASH', { w: 0.022, h: 0.016, sub: '256 GB' });
  ram.position.set(0.008, 0.018, 0.0022); cpu.position.set(-0.017, -0.012, 0.0022); flash.position.set(0.016, -0.026, 0.0022); pcb.add(ram, cpu, flash);
  const layers = [[b, -3], [fr, -1.6], [battery, -0.4], [pcb, 0.5], [f, 2.6]];
  layers.forEach(([o]) => g.add(o));
  g.userData = {
    memory: ram, board: pcb, tick: (t) => f.userData.tex.redraw(t),
    explode(k) { const base = [-0.0033, 0, -0.001, 0, 0.0039]; layers.forEach(([o, spread], i) => (o.position.z = base[i] + spread * 0.026 * k)); ram.position.z = 0.0022 + 0.012 * clamp(k * 1.5 - 0.5); },
  };
  g.userData.explode(0); return g;
}

/** Baie de serveurs allumée (~0,6 × 2 × 0,8 m). userData.tick(t) fait clignoter les voyants. */
export function serverRack({ seed = 5, units = 22, accent = '#39a0ff' } = {}) {
  const g = new THREE.Group(), R = rng(seed);
  const shell = mat.metal('#1a1d25', 0.42), face = mat.metal('#2a2f3b', 0.36);
  for (const [w, h, d, x, y, z] of [[0.04, 2.04, 0.8, -0.32, 1.02, 0], [0.04, 2.04, 0.8, 0.32, 1.02, 0], [0.68, 0.05, 0.8, 0, 2.02, 0], [0.68, 0.06, 0.8, 0, 0.03, 0], [0.62, 2, 0.04, 0, 1.02, -0.38]]) g.add(mesh(new THREE.BoxGeometry(w, h, d), shell, [x, y, z]));
  const colors = ['#2dff9a', accent, accent, '#ffb020'], leds = [];
  const led = new THREE.BoxGeometry(0.012, 0.008, 0.004), slot = new THREE.BoxGeometry(0.012, 0.05, 0.006), dark = mat.matte('#07080c', 0.6);
  for (let u = 0; u < units; u++) {
    const y = 0.12 + u * (1.86 / units);
    g.add(mesh(new THREE.BoxGeometry(0.58, 1.86 / units * 0.84, 0.66), face, [0, y, 0]));
    for (let i = 0; i < 12; i++) g.add(mesh(slot, dark, [-0.1 + i * 0.022, y, 0.331], false));
    for (let i = 0; i < 4; i++) { const m = mesh(led, mat.light(colors[Math.floor(R() * 4)], 2), [-0.25 + i * 0.022, y, 0.333], false); leds.push({ m, f: 1 + R() * 9, p: R() * 6.28 }); g.add(m); }
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.008, 0.004), mat.light(accent, 1.2), [0.22, y, 0.333], false));
  }
  g.userData.tick = (t) => leds.forEach(({ m, f, p }) => (m.material.emissiveIntensity = Math.sin(t * f + p) > -0.2 ? 2.6 : 0.15));
  return g;
}

/** Beaucoup de petits téléphones (infographie physique) : n instances. userData.set(i, position, rotationY, échelle). */
export function miniPhones(n, color = '#ffb02e') {
  const body = new THREE.InstancedMesh(slab(PW, PH, PD, 0.012), new THREE.MeshPhysicalMaterial({ color, metalness: 0.55, roughness: 0.28, clearcoat: 0.8 }), n);
  const glass = new THREE.InstancedMesh(roundedPlane(PW - 0.007, PH - 0.007, 0.009), new THREE.MeshPhysicalMaterial({ color: '#0a0f1e', roughness: 0.04, clearcoat: 1 }), n);
  const g = new THREE.Group(), o = new THREE.Object3D(); g.add(body, glass); body.castShadow = body.receiveShadow = true; body.frustumCulled = glass.frustumCulled = false;
  g.userData.set = (i, pos, ry = 0, scale = 1, rx = 0) => {
    o.position.set(...pos); o.rotation.set(rx, ry, 0, 'YXZ'); o.scale.setScalar(Math.max(scale, 1e-4)); o.updateMatrix(); body.setMatrixAt(i, o.matrix);
    o.translateZ((PD / 2 + 0.0002) * scale); o.updateMatrix(); glass.setMatrixAt(i, o.matrix); body.instanceMatrix.needsUpdate = glass.instanceMatrix.needsUpdate = true;
  };
  return g;
}
