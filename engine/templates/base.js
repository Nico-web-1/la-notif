// Base commune des templates : thèmes de fond, décor, repères en pixels, formats.
// Un template = un thème (fond + couleurs) + un plan signature. Le ciel de nuit n'est que l'un des thèmes.
import { THREE, W, H, C, SAFE, rng, clamp, easeOut, back, glow, glowTexture, camera, text, pill, tag } from '/engine/kit.js';
export { THREE, W, H, C, SAFE, rng, clamp, easeOut, back, glow, glowTexture, camera, text, pill, tag };

// bg : fond ; ink : texte ; soft : texte discret ; accent/accent2 : couleurs fortes ; glow : lueurs ; fade : fondu d'entrée (r,g,b)
export const THEMES = {
  nuit:      { bg: '#060918', ink: '#ffffff', soft: '#9aa3bd', accent: '#ffd54a', accent2: '#ff4d3d', glow: 0x4aa8ff, light: false, fade: '6,9,24' },
  blueprint: { bg: '#e8eef8', ink: '#13214a', soft: '#5b6a96', accent: '#1f5eff', accent2: '#ff4d3d', glow: 0xffffff, light: true, fade: '232,238,248', line: 0x9db2e0 },
  braise:    { bg: '#1c0709', ink: '#ffffff', soft: '#d9a39a', accent: '#ffb02e', accent2: '#ff4d3d', glow: 0xff5a3a, light: false, fade: '28,7,9' },
  foret:     { bg: '#03201a', ink: '#ffffff', soft: '#8fcfb6', accent: '#7dffb2', accent2: '#ffd54a', glow: 0x2ee6a0, light: false, fade: '3,32,26' },
  violet:    { bg: '#1a0b3b', ink: '#ffffff', soft: '#b9a6f0', accent: '#ff7ad9', accent2: '#ffd54a', glow: 0x9b6bff, light: false, fade: '26,11,59' },
  cobalt:    { bg: '#0a2468', ink: '#ffffff', soft: '#9db8ff', accent: '#ffd54a', accent2: '#ff6b5a', glow: 0x3d8bff, light: false, fade: '10,36,104' },
};

// À z = 14 (caméra standard, fov 50) : unités 3D par pixel. Sert à poser un objet 3D à un endroit précis de l'image.
export const U = (2 * 14 * Math.tan((25 * Math.PI) / 180)) / H;
export const toX = (px) => (px - W / 2) * U;
export const toY = (py) => (H / 2 - py) * U;
// Projection d'un point 3D vers l'image (à appeler dans overlay : la caméra est alors à jour).
export function proj(v, cam) { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H }; }

// Nombre à la française : 12 345,6
export const fr = (n, d = 0) => {
  const [i, f] = Math.abs(n).toFixed(d).split('.');
  return (n < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? ',' + f : '');
};

// Texte aux couleurs du thème.
export const inkText = (th) => (g, str, x, y, o = {}) => text(g, str, x, y, { color: th.ink, shadow: !th.light, ...o });

const DOT = glowTexture();

// Décor d'un thème : lueurs et poussière qui dérivent (thèmes sombres), quadrillage « plan technique » (thème clair).
export function decor(name, seed = 1) {
  const th = THEMES[name]; if (!th) throw new Error('thème inconnu : ' + name);
  const scene = new THREE.Scene(), cam = camera(50, 14), R = rng(seed);
  const moving = [];
  if (th.light) {
    const pts = [], step = 70 * U;
    for (let i = -8; i <= 8; i++) { pts.push(i * step, -9, -1, i * step, 9, -1); }
    for (let j = -14; j <= 14; j++) { pts.push(-6, j * step, -1, 6, j * step, -1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const grid = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: th.line, transparent: true, opacity: 0.55 })); scene.add(grid);
    moving.push((t) => { grid.position.y = Math.sin(t * 0.25) * 0.12; grid.position.x = Math.cos(t * 0.2) * 0.1; });
  } else {
    for (let i = 0; i < 3; i++) {
      const s = glow(th.glow, 9 + R() * 7, 0.3); const x0 = (R() - 0.5) * 7, y0 = (R() - 0.5) * 13, ph = R() * 6, sp = 0.12 + R() * 0.18;
      s.position.set(x0, y0, -7); scene.add(s);
      moving.push((t) => s.position.set(x0 + Math.sin(t * sp + ph) * 1.6, y0 + Math.cos(t * sp * 1.3 + ph) * 1.8, -7));
    }
    const N = 140, pos = new Float32Array(N * 3), seeds = Array.from({ length: N }, () => ({ x: (R() - 0.5) * 8, y: R() * 16, z: -4 + R() * 6, v: 0.15 + R() * 0.4 }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: DOT, color: th.glow, size: 5, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })));
    moving.push((t) => { seeds.forEach((s, i) => pos.set([s.x + Math.sin(t * 0.3 + i) * 0.2, ((s.y + t * s.v) % 16) - 8, s.z], i * 3)); geo.attributes.position.needsUpdate = true; });
  }
  return { scene, cam, th, tick: (t) => moving.forEach((f) => f(t)) };
}

// Habillage commun d'un plan : décor + paramètres de fond et de fondu lus par le moteur (stage.js).
export function plan(b, { update, overlay, veil }) {
  return { scene: b.scene, camera: b.cam, background: b.th.bg, fade: b.th.fade, veil: veil ?? (b.th.light ? false : undefined), update, overlay };
}
