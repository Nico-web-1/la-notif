// Effets « grand spectacle » des plans studio : éclairage de studio publicitaire (HDR), faisceaux volumétriques, essaims d'objets, étincelles.
// Tout est fonction de t (déterministe).
import { THREE, rng } from '/engine/studio/index.js';

/** Environnement HDR fabriqué à partir de boîtes à lumière : ce sont elles qui dessinent les grands reflets sur le verre et le métal.
 *  panels : [{ az, el, w, h, color, power }] angles en degrés. base : lumière d'ambiance. */
export function softbox(panels = PRESETS.keynote, base = '#05060c') {
  const W = 1024, H = 512, data = new Uint16Array(W * H * 4), amb = new THREE.Color(base);
  const P = panels.map((p) => ({ ...p, c: new THREE.Color(p.color) }));
  const edge = (d, half) => THREE.MathUtils.clamp((half - Math.abs(d)) / Math.max(half * 0.35, 1) + 0.5, 0, 1);
  for (let y = 0; y < H; y++) {
    const el = ((y + 0.5) / H) * 180 - 90;
    for (let x = 0; x < W; x++) {
      const az = ((x + 0.5) / W) * 360 - 180; let r = amb.r, g = amb.g, b = amb.b;
      for (const p of P) {
        const da = ((az - p.az + 540) % 360) - 180, a = edge(da, p.w / 2) * edge(el - p.el, p.h / 2);
        if (a > 0) { const k = a * p.power; r += p.c.r * k; g += p.c.g * k; b += p.c.b * k; }
      }
      const i = (y * W + x) * 4, f = THREE.DataUtils.toHalfFloat;
      data[i] = f(r); data[i + 1] = f(g); data[i + 2] = f(b); data[i + 3] = f(1);
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
export const PRESETS = {
  keynote: [{ az: -55, el: 10, w: 14, h: 110, color: '#ffffff', power: 9 }, { az: 75, el: 0, w: 8, h: 120, color: '#7fb4ff', power: 12 }, { az: 150, el: 20, w: 40, h: 40, color: '#ff7a3a', power: 5 }, { az: 0, el: 78, w: 120, h: 24, color: '#ffffff', power: 3 }],
  or: [{ az: -40, el: 25, w: 30, h: 70, color: '#ffd9a0', power: 8 }, { az: 80, el: 0, w: 10, h: 130, color: '#ff8a2a', power: 10 }, { az: -130, el: 5, w: 12, h: 100, color: '#5a7dff', power: 8 }, { az: 0, el: 80, w: 160, h: 18, color: '#fff2dd', power: 4 }],
  // looks JOYEUX (demande du 16 décembre) : ABANDONNÉS le 19 décembre, ne plus utiliser (soleil, bonbon)
  soleil: [{ az: -45, el: 28, w: 34, h: 70, color: '#fff0c2', power: 9 }, { az: 85, el: 5, w: 12, h: 120, color: '#ff9a5a', power: 9 }, { az: -140, el: 8, w: 14, h: 100, color: '#4fd6e8', power: 8 }, { az: 0, el: 80, w: 160, h: 20, color: '#ffffff', power: 5 }],
  bonbon: [{ az: -50, el: 25, w: 30, h: 80, color: '#fff4e0', power: 9 }, { az: 80, el: 0, w: 12, h: 120, color: '#ff6fae', power: 9 }, { az: -135, el: 10, w: 14, h: 100, color: '#4fc8ff', power: 9 }, { az: 160, el: 35, w: 60, h: 40, color: '#ffe45e', power: 5 }, { az: 0, el: 80, w: 160, h: 20, color: '#ffffff', power: 5 }],
  // looks PREMIUM ET SÉRIEUX (demande du 19 décembre) : clé dure, contre-jour de couleur, base sombre ('#05060c'), reflets nets
  studio: [{ az: -50, el: 22, w: 16, h: 90, color: '#ffffff', power: 11 }, { az: 100, el: 4, w: 7, h: 120, color: '#9fc4ff', power: 13 }, { az: 175, el: 18, w: 40, h: 30, color: '#ffe2bf', power: 3 }, { az: 0, el: 78, w: 120, h: 18, color: '#ffffff', power: 2 }],
  acier: [{ az: -45, el: 30, w: 22, h: 80, color: '#e8f0ff', power: 10 }, { az: 80, el: 0, w: 8, h: 130, color: '#b9c7da', power: 11 }, { az: -150, el: 10, w: 10, h: 110, color: '#6f86a6', power: 7 }, { az: 0, el: 80, w: 140, h: 16, color: '#ffffff', power: 3 }],
  ambre: [{ az: -50, el: 20, w: 18, h: 90, color: '#fff1dc', power: 10 }, { az: 85, el: 2, w: 8, h: 130, color: '#ff8a1f', power: 13 }, { az: -140, el: 8, w: 12, h: 100, color: '#3b4a6b', power: 5 }, { az: 0, el: 80, w: 120, h: 16, color: '#ffe6c4', power: 2 }],
  glace: [{ az: -55, el: 18, w: 18, h: 90, color: '#f2fbff', power: 10 }, { az: 85, el: 3, w: 8, h: 130, color: '#4cc9ff', power: 13 }, { az: 170, el: 25, w: 50, h: 30, color: '#9fb4ff', power: 4 }, { az: 0, el: 80, w: 120, h: 16, color: '#dff4ff', power: 2 }],
  cyan: [{ az: -60, el: 15, w: 20, h: 90, color: '#5fe6ff', power: 8 }, { az: 70, el: 5, w: 10, h: 120, color: '#8a5bff', power: 11 }, { az: 180, el: 30, w: 80, h: 30, color: '#ffffff', power: 3 }, { az: 0, el: 80, w: 100, h: 20, color: '#cfe8ff', power: 3 }],
};

/** Faisceaux de lumière dans l'air (cônes additifs). userData.tick(t) les fait respirer. */
export function beams({ n = 5, color = '#6f9dff', from = [0, 1.4, -0.8], length = 2.2, radius = 0.16, spread = 0.9, intensity = 0.22, seed = 4 } = {}) {
  const R = rng(seed), g = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) {
    const geo = new THREE.CylinderGeometry(radius * 0.06, radius * (0.6 + R()), length, 40, 1, true); geo.translate(0, -length / 2, 0);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { color: { value: new THREE.Color(color) }, power: { value: intensity * (0.5 + R()) } },
      vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 color; uniform float power; varying vec2 u; varying vec3 n, v; void main(){ float a = pow(abs(dot(n, v)), 3.) * smoothstep(0., .75, u.y) * smoothstep(1., .93, u.y); gl_FragColor = vec4(color * a * power, 1.); }',
    });
    const c = new THREE.Mesh(geo, m); c.position.set(...from); c.position.x += (i - (n - 1) / 2) * radius * 0.7;
    const rz = (i - (n - 1) / 2) / n * spread + (R() - 0.5) * 0.15; c.rotation.z = rz; c.rotation.x = (R() - 0.5) * 0.25; g.add(c); list.push({ c, rz, f: R() * 6 });
  }
  g.userData.tick = (t) => list.forEach(({ c, rz, f }) => (c.rotation.z = rz + Math.sin(t * 0.7 + f) * 0.05));
  return g;
}

/** Essaim d'objets identiques (pièces, éclats, composants…). place(i, t, o) règle o.position / o.rotation / o.scale. */
export function swarm(geometry, material, n, place) {
  const m = new THREE.InstancedMesh(geometry, material, n), o = new THREE.Object3D(); m.frustumCulled = false;
  m.userData.tick = (t) => { for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); place(i, t, o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  m.userData.tick(0); return m;
}

/** Nuée d'étincelles lumineuses. move(i, t) renvoie [x, y, z, taille (m)]. */
export function sparks(n, move, { color = '#ffb35a', power = 2.2 } = {}) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), size = new Float32Array(n);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { color: { value: new THREE.Color(color).multiplyScalar(power) }, h: { value: 1920 } },
    vertexShader: 'attribute float size; uniform float h; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * h * projectionMatrix[1][1] * .5 / -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 color; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., 0., d); gl_FragColor = vec4(color * a * a, 1.); }',
  });
  const p = new THREE.Points(geo, m); p.frustumCulled = false;
  p.userData.tick = (t) => { for (let i = 0; i < n; i++) { const [x, y, z, s] = move(i, t); pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; size[i] = s; } geo.attributes.position.needsUpdate = geo.attributes.size.needsUpdate = true; };
  p.userData.tick(0); return p;
}
