// Briques 3D et 2D réutilisables d'un épisode à l'autre. Tout est déterministe (fonction du temps).
import * as THREE from 'three';
export { THREE };
export const W = 1080, H = 1920;
// Zones sûres TikTok (1080x1920). Le texte et tout élément important restent dans ce cadre : en dehors, l'interface de l'appli
// (nom du compte et légende en bas, colonne de boutons à droite, onglets et recherche en haut) les masque.
// Valeurs prudentes recoupées sur plusieurs sources (marges haut 130-270, bas 320-672, gauche 44-120, droite 120-195).
export const SAFE = { top: 250, bottom: 1260, left: 120, right: 900, cx: 510, sub: 1110 };
export const C = { night: '#060918', red: '#ff4d3d', yellow: '#ffd54a', white: '#ffffff', grey: '#9aa3bd' };

export const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const back = (x) => { x = clamp(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };

const loader = new THREE.TextureLoader();
export const pending = [];
export function texture(name) {
  let done; pending.push(new Promise((r) => (done = r)));
  const t = loader.load('/node_modules/three-globe/example/img/' + name, () => done());
  t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function glowTexture(stops = [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const GLOW = glowTexture();
export function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(size, size, 1); return s;
}

export function stars(count = 1600, radius = 90, seed = 3) {
  const R = rng(seed), group = new THREE.Group();
  [[0.72, 2.2, 0.55], [0.23, 3.6, 0.8], [0.05, 6, 1]].forEach(([share, size, opacity]) => {
    const n = Math.floor(count * share), p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      p.set([radius * s * Math.cos(a), radius * u, radius * s * Math.sin(a)], i * 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    group.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: GLOW, color: 0xdfe8ff, size: size * 1.7, sizeAttenuation: false, transparent: true, opacity, depthWrite: false })));
  });
  return group;
}

function streakTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const g = c.getContext('2d');
  for (let x = 0; x < 512; x++) {
    const k = x / 511, half = 1 + 11 * Math.pow(k, 2);
    const grad = g.createLinearGradient(0, 32 - half, 0, 32 + half);
    const a = Math.pow(k, 2.2);
    grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(0.5, `rgba(255,255,255,${a})`); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(x, 32 - half, 1, half * 2);
  }
  return new THREE.CanvasTexture(c);
}
const STREAK = streakTexture();
export function streak(color = 0xffffff, width = 0.3) {
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(-0.5, 0, 0); // la tête est à l'origine
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: STREAK, color, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  const head = glow(color, width * 2.2); m.userData.head = head; m.userData.w = width;
  const g = new THREE.Group(); g.add(m, head); g.userData = { m, head, width }; return g;
}
export function placeStreak(s, x, y, z, angle, length, alpha) {
  const { m, head, width } = s.userData;
  s.visible = alpha > 0.01; s.position.set(x, y, z); s.rotation.z = angle;
  m.scale.set(Math.max(length, 0.001), width, 1); m.material.opacity = alpha; head.material.opacity = alpha;
}

// Pluie de météores qui partent d'un radiant (plan z = constant).
export function shower(scene, { n = 26, radiant = [1.5, 5], z = 0, seed = 11, period = 2.2, speed = 9, length = 3, width = 0.22 }) {
  const R = rng(seed);
  const list = Array.from({ length: n }, () => {
    const s = streak(R() > 0.75 ? 0xffd9a0 : 0xcfe0ff, width * (0.6 + R())); scene.add(s);
    return { s, a: Math.PI * (1.05 + R() * 0.9), off: R() * period, r0: 0.6 + R() * 5, v: speed * (0.7 + R() * 0.6), life: 0.55 + R() * 0.5, len: length * (0.5 + R()) };
  });
  return (t) => list.forEach((m) => {
    const u = ((t + m.off) % period) / m.life;
    if (u > 1) { m.s.visible = false; return; }
    const d = m.r0 + u * m.v * m.life;
    placeStreak(m.s, radiant[0] + Math.cos(m.a) * d, radiant[1] + Math.sin(m.a) * d, z, m.a, m.len * Math.min(1, u * 2.5), Math.sin(Math.PI * u));
  });
}

export function atmosphere(radius, color = 0x4aa8ff, power = 3.2, strength = 1.4) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.045, 96, 64), new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, p: { value: power }, k: { value: strength } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = -mv.xyz; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float p; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), p); gl_FragColor = vec4(c, clamp(f*k,0.,1.)); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
}

export function camera(fov = 50, z = 14) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 400); c.position.set(0, 0, z); return c;
}

// ---- 2D ----
export function text(g, str, x, y, { size = 60, weight = 800, color = C.white, align = 'center', alpha = 1, spacing = 0, shadow = true } = {}) {
  g.save(); g.globalAlpha = alpha; g.font = `${weight} ${size}px M`; g.textAlign = align; g.textBaseline = 'middle'; g.letterSpacing = spacing + 'px';
  if (shadow) { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 24; g.shadowOffsetY = 4; }
  g.fillStyle = color; g.fillText(str, x, y); g.restore();
}
export function pill(g, x, y, w, h, fill, r = h / 2) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
export function tag(g, label, y, t, color = C.red) {
  const k = back(t / 0.4); if (t <= 0) return;
  g.save(); g.font = '900 40px M'; g.letterSpacing = '3px'; const w = g.measureText(label).width + 72;
  g.translate(W / 2, y); g.scale(k, k); pill(g, -w / 2, -40, w, 80, color, 18);
  g.fillStyle = color === C.yellow ? '#14172b' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, 3); g.restore();
}
export function bell(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); pill(g, -50, -50, 100, 100, C.red, 24);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-26, 16); g.quadraticCurveTo(-18, 8, -18, -6); g.bezierCurveTo(-18, -34, 18, -34, 18, -6);
  g.quadraticCurveTo(18, 8, 26, 16); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 22, 8, 0, Math.PI); g.fill();
  g.beginPath(); g.arc(0, -27, 4.5, 0, Math.PI * 2); g.fill(); g.restore();
}

// ---- plans communs à tous les épisodes ----
export function horizon(scene) {
  const earth = new THREE.Mesh(new THREE.SphereGeometry(16, 128, 96), new THREE.MeshBasicMaterial({ map: texture('earth-night.jpg'), color: new THREE.Color(2.4, 2.4, 2.6), toneMapped: false }));
  const air = atmosphere(16, 0x4aa8ff, 4.5, 2.2);
  earth.position.set(0, -20.2, -5); air.position.copy(earth.position);
  earth.rotation.set(-0.45, -1.7, 0); scene.add(earth, air); return earth;
}

// Plan final, identique d'une vidéo à l'autre (scène "cta").
export function outro() {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  const sky = stars(1700); scene.add(sky); horizon(scene);
  const rain = shower(scene, { n: 18, radiant: [-2, 6], seed: 71, period: 2, speed: 10, length: 3 });
  return {
    scene, camera: cam,
    update(t) { rain(t + 0.3); sky.rotation.y = t * 0.008; },
    overlay(g, t) {
      const k = back(t / 0.55), ring = Math.sin(t * 18) * 0.22 * clamp(1.2 - t);
      g.save(); g.translate(W / 2, 560); g.rotate(ring); g.scale(k, k); bell(g, 0, 0, 280); g.restore();
      text(g, 'La Notif', W / 2, 830, { size: 130, weight: 900, alpha: clamp((t - 0.25) / 0.3) });
      text(g, 'tech & sciences', W / 2, 930, { size: 50, weight: 600, color: C.grey, alpha: clamp((t - 0.45) / 0.3) });
    },
  };
}
