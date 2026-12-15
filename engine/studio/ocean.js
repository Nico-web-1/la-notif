// Boîte à outils « océan » : fond marin en relief, caustiques, neige marine, surface de l'eau, câble sous-marin parcouru de lumière, requin.
// Tout est fonction de t (déterministe).
import { THREE, rng, surface, model, canvasTexture, mat, mesh, clamp } from '/engine/studio/index.js';
import { sparks } from '/engine/studio/fx.js';

// ---------- bruit ----------
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
export const fbm = (x, y, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; };

// ---------- caustiques ----------
/** Ajoute à une matière les reflets mouvants du soleil à travers l'eau. Renvoie la matière ; material.userData.time.value = t à chaque image. */
export function caustics(material, { strength = 0.8, scale = 2.2, color = '#9fe8ff' } = {}) {
  const u = { cTime: { value: 0 }, cPower: { value: strength }, cScale: { value: scale }, cColor: { value: new THREE.Color(color) } };
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (s, r) => {
    before?.call(material, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 cWorld, cNormal;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w = vec4(transformed, 1.); vec3 nn = objectNormal;
        #ifdef USE_INSTANCING
          w = instanceMatrix * w; nn = mat3(instanceMatrix) * nn;
        #endif
        cWorld = (modelMatrix * w).xyz; cNormal = normalize(mat3(modelMatrix) * nn); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 cWorld, cNormal; uniform float cTime, cPower, cScale; uniform vec3 cColor;
        vec2 cHash(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
        float cCell(vec2 p, float t){ vec2 i = floor(p), f = fract(p); float d = 1.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = .5 + .45 * sin(t + 6.283 * cHash(i + g)); d = min(d, length(g + o - f)); } return d; }
        float cWave(vec2 p, float t){ p += .18 * sin(p.yx * 2.1 + t); float a = cCell(p, t), b = cCell(p * 1.37 + 4.2, -t * .8); return pow(a, 3.2) * .9 + pow(a * b, 1.8) * 2.2; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * cColor * cWave(cWorld.xz * cScale + cWorld.y * .4, cTime * 1.1) * cPower * smoothstep(-.1, .8, cNormal.y);`);
  };
  const key = 'caustiques' + before.toString(); material.customProgramCacheKey = () => key; // sinon deux matières enveloppées partageraient le même programme
  material.userData.time = u.cTime; material.userData.causticPower = u.cPower;
  return material;
}

// ---------- fond marin ----------
/** Sol sableux en relief. height(x, z) donne l'altitude (pour y poser des objets). */
export async function seabed({ size = 6, seg = 220, amp = 0.12, ripples = 0.006, freq = 0.9, id = 'coast_sand_03', repeat = 3, color = '#8fb7c0', shape = null, seed = 0, caustic = 0.8, cscale = 2.2 } = {}) {
  const relief = (x, z) => (fbm(x * freq + 31 + seed, z * freq + 11, 4) - 0.47) * amp + ripples * Math.sin((z + 0.35 * Math.sin(x * 2.1 + seed) + 0.5 * noise(x * 1.5, z * 1.5)) * 42) * (0.5 + 0.5 * noise(x * 1.1 + 5, z * 1.1)) + (shape ? shape(x, z) : 0);
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, relief(p.getX(i), p.getZ(i)));
  // altitude lue sur le maillage : un objet posé ne s'enfonce pas entre deux sommets
  const height = (x, z) => { const u = clamp((x / size + 0.5) * seg, 0, seg - 0.001), v = clamp((z / size + 0.5) * seg, 0, seg - 0.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, Y = (q, r) => p.getY(r * (seg + 1) + q); return (Y(i, j) * (1 - a) + Y(i + 1, j) * a) * (1 - b) + (Y(i, j + 1) * (1 - a) + Y(i + 1, j + 1) * a) * b; };
  geo.computeVertexNormals();
  const m = await surface(id, { repeat, color }); if (caustic) caustics(m, { strength: caustic, scale: cscale });
  const o = mesh(geo, m); o.castShadow = false; o.userData = { height, tick: (t) => { if (m.userData.time) m.userData.time.value = t; } };
  return o;
}

/** Neige marine : particules fines qui dérivent autour de `at`. */
export function marineSnow({ n = 500, box = [3, 2, 4], at = [0, 0.8, 0], size = 0.006, color = '#a9d8e6', power = 0.7, drift = [0.03, -0.02, 0.01], seed = 5 } = {}) {
  const R = rng(seed), q = Array.from({ length: n }, () => [R(), R(), R(), R()]), wrap = (v) => ((v % 1) + 1) % 1;
  return sparks(n, (i, t) => { const [a, b, c, d] = q[i]; return [at[0] + (wrap(a + t * drift[0] / box[0] * (0.5 + d)) - 0.5) * box[0] + Math.sin(t * 0.6 + a * 40) * 0.01, at[1] + (wrap(b + t * drift[1] / box[1] * (0.5 + d)) - 0.5) * box[1], at[2] + (wrap(c + t * drift[2] / box[2]) - 0.5) * box[2], size * (0.35 + d * d * 1.3)]; }, { color, power });
}

/** Rayons de soleil sous l'eau : lames de lumière additives, inclinées. */
export function godRays({ n = 9, at = [0, 2, -1.5], width = 4, length = 3.4, color = '#8fe6ff', intensity = 0.12, tilt = 0.28, seed = 3 } = {}) {
  const R = rng(seed), g = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) {
    const w = width * (0.05 + R() * 0.13), geo = new THREE.PlaneGeometry(w, length); geo.translate(0, -length / 2, 0);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color) }, k: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; vec3 p = position; p.x *= mix(1.9, .7, uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float a = pow(sin(3.1416 * v.x), 2.) * smoothstep(0., .8, v.y) * smoothstep(1., .9, v.y); gl_FragColor = vec4(c * a * k, 1.); }' });
    const o = new THREE.Mesh(geo, m); o.position.set(at[0] + ((i + 0.5) / n - 0.5) * width + (R() - 0.5) * 0.3, at[1], at[2] + (R() - 0.5) * 1.2); o.rotation.z = -tilt + (R() - 0.5) * 0.1; g.add(o); list.push({ m, f: R() * 6, s: 0.5 + R() * 0.6, b: 0.5 + R() });
  }
  g.userData.tick = (t) => list.forEach(({ m, f, s, b }) => (m.uniforms.k.value = intensity * b * (0.55 + 0.45 * Math.sin(t * s + f))));
  g.userData.tick(0); return g;
}

// ---------- surface de l'eau ----------
/** Mer ondulée. userData.tick(t), userData.height(x, z, t). `amp` = hauteur des vagues (m), `length` = longueur de la plus grande. */
export function water({ w = 30, d = 30, seg = 170, amp = 0.12, length = 4, color = '#04303c', roughness = 0.14, ripple = 0.35, repeat = 9, opacity = 1, wind = 0.5, shape = null } = {}) {
  const geo = new THREE.PlaneGeometry(w, d, seg, Math.round(seg * d / w)); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, n = geo.attributes.normal, base = p.array.slice();
  const waves = [[0, 1, 1], [0.6, 0.62, 0.55], [-0.75, 0.41, 0.36], [1.3, 0.27, 0.2], [-0.35, 0.18, 0.13], [2.2, 0.12, 0.08]].map(([da, l, a]) => { const L = length * l, k = (2 * Math.PI) / L; return { x: Math.cos(wind + da) * k, z: Math.sin(wind + da) * k, a: amp * a, s: Math.sqrt(9.81 * k) * 0.8, f: da * 7 }; });
  const fade = (x, z) => (shape ? shape(x, z) : 1);
  const height = (x, z, t) => { let y = 0; for (const v of waves) y += v.a * Math.sin(v.x * x + v.z * z - v.s * t + v.f); return y * fade(x, z); };
  // relief fin : somme de sinus à fréquences entières (texture raccordable)
  const R = rng(77), T = 256, waves2 = Array.from({ length: 34 }, () => { const f = 2 + Math.floor(R() * 15), a = R() * 6.283; return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), R() * 6.283, 1 / (f + 2)]; });
  const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'), im = g.createImageData(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { let dx = 0, dy = 0; for (const [fx, fy, ph, a] of waves2) { const q = Math.cos(((fx * x + fy * y) / T) * 6.283 + ph) * a; dx += q * fx; dy += q * fy; } const i = (y * T + x) * 4; im.data[i] = 128 + clamp(-dx * 0.16, -1, 1) * 127; im.data[i + 1] = 128 + clamp(dy * 0.16, -1, 1) * 127; im.data[i + 2] = 235; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const normalMap = new THREE.CanvasTexture(c); normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping; normalMap.repeat.set(repeat, repeat * d / w); normalMap.anisotropy = 8;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness, normalMap, normalScale: new THREE.Vector2(ripple, ripple), transparent: opacity < 1, opacity, ior: 1.33, specularIntensity: 1, vertexColors: true });
  const col = new Float32Array(p.count * 3).fill(1); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const o = mesh(geo, m); o.castShadow = false; o.frustumCulled = false;
  const at = new THREE.Vector3();
  const tick = (t) => {
    at.copy(o.position);
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3] + at.x, z = base[i * 3 + 2] + at.z, f = fade(x, z); let y = 0, nx = 0, nz = 0;
      for (const v of waves) { const q = v.x * x + v.z * z - v.s * t + v.f, cs = Math.cos(q) * v.a; y += v.a * Math.sin(q); nx += cs * v.x; nz += cs * v.z; }
      p.array[i * 3 + 1] = y * f; const l = 1 / Math.hypot(nx * f, 1, nz * f); n.array[i * 3] = -nx * f * l; n.array[i * 3 + 1] = l; n.array[i * 3 + 2] = -nz * f * l;
      const crest = 1 + Math.max(0, y / amp - 0.5) * 1.6; col[i * 3] = crest; col[i * 3 + 1] = crest * 1.02; col[i * 3 + 2] = crest;
    }
    p.needsUpdate = n.needsUpdate = geo.attributes.color.needsUpdate = true; normalMap.offset.set(t * 0.016, t * 0.023);
  };
  o.userData = { tick, height }; tick(0); return o;
}

/** Ciel de crépuscule au large (dôme dessiné : dégradé, bancs de nuages éclairés par en dessous, premières étoiles). Horizon à y=0. */
export function duskSky({ radius = 60, top = [10, 17, 44], mid = [72, 62, 104], low = [255, 146, 84], glowAz = 0.5, power = 1, seed = 3 } = {}) {
  const W = 1536, H = 384, tex = canvasTexture(W, H, (g) => { const im = g.createImageData(W, H); for (let y = 0; y < H; y++) { const e = 1 - y / H; for (let x = 0; x < W; x++) {
    const u = x / W, d = Math.abs(((u - glowAz + 1.5) % 1) - 0.5), chaud = Math.exp(-d * d * 22), w = clamp(Math.abs(u - 0.5) * 24 - 11), n = (X) => fbm(X, e * 15 / (0.45 + e) + seed, 5);
    const c0 = n(u * 13 + 4), c = clamp(((c0 * (1 - w) + n((u > 0.5 ? u - 1 : u) * 13 + 4) * w) - 0.42) * 4.5) * clamp(e * 12) * clamp((0.75 - e) * 3), a = Math.exp(-e * (15 - 5 * chaud)), b = Math.exp(-e * 4.2), i = (y * W + x) * 4;
    for (let k = 0; k < 3; k++) { let v = top[k] * (1 - b) + mid[k] * b; v = v * (1 - a) + low[k] * a * (0.42 + 0.58 * chaud) + mid[k] * a * (1 - chaud) * 0.5; const nu = [255, 120, 92][k] * Math.exp(-e * 3.2) * (0.35 + 0.65 * chaud) * 0.9 + [22, 24, 48][k]; im.data[i + k] = v * (1 - c * 0.8) + nu * c * 0.8; } im.data[i + 3] = 255; } } g.putImageData(im, 0, 0);
    const R = rng(seed + 8); for (let i = 0; i < 260; i++) { const y = R() * H * 0.55; g.fillStyle = `rgba(230,236,255,${(0.2 + R() * 0.7) * (1 - y / (H * 0.6))})`; g.beginPath(); g.arc(R() * W, y, 0.5 + R() * 0.8, 0, 7); g.fill(); } });
  const o = mesh(new THREE.SphereGeometry(radius, 96, 40, 0, Math.PI * 2, 0, Math.PI / 2 + 0.02), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, color: new THREE.Color(power, power, power) }), [0, 0, 0], false); o.frustumCulled = false; return o;
}

// ---------- câble sous-marin ----------
let yarn;
function yarnMaps() { // gaine de fils goudronnés tressés en hélice, deux fils jaunes
  if (yarn) return yarn;
  const N = 16, draw = (bump) => canvasTexture(256, 256, (g) => {
    g.fillStyle = bump ? '#000' : '#14161a'; g.fillRect(0, 0, 256, 256);
    for (let k = -N; k < N * 2; k++) { const w = 256 / N;
      for (let s = 0; s < w; s++) { const h = Math.sin((s / w) * Math.PI), strand = (k + N * 4) % N, y = k * w + s;
        g.strokeStyle = bump ? `rgb(${h * 235},${h * 235},${h * 235})` : strand === 3 || strand === 11 ? `rgb(${120 + h * 90},${82 + h * 70},${12 + h * 12})` : `rgb(${16 + h * 22},${18 + h * 23},${22 + h * 26})`;
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 256); g.stroke(); } }
    if (!bump) { const R = rng(8); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(150,170,160,${R() * 0.1})`; g.fillRect(R() * 256, R() * 256, 1 + R() * 5, 1 + R() * 3); } }
  });
  const fix = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
  return (yarn = { map: fix(draw(false)), bump: fix(draw(true)) });
}
/** Câble posé le long d'une courbe. Options : radius (m), pulses (impulsions lumineuses qui courent dans la gaine), speed (m/s), period (m).
 *  userData.tick(t) anime la lumière ; userData.set(points) change sa forme (tableau de Vector3) ; userData.cut = [a, b] longueurs éteintes. */
export function cable(points, { radius = 0.011, segs = 260, sides = 22, pulses = 1, speed = 1.6, period = 1.3, width = 0.09, glow = '#ffab45', color = '#ffffff', roughness = 0.62, caustic = 0, cscale = 2.2, body = null } = {}) {
  const n = segs + 1, m1 = sides + 1, pos = new Float32Array(n * m1 * 3), nor = new Float32Array(n * m1 * 3), uv = new Float32Array(n * m1 * 2), idx = [];
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = i * m1 + j, b = a + m1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) geo.setAttribute(k, new THREE.BufferAttribute(a, s));
  const maps = body ? {} : yarnMaps();
  const material = body ?? new THREE.MeshPhysicalMaterial({ color, map: maps.map, bumpMap: maps.bump, bumpScale: 3.5, roughness, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const u = { lTime: { value: 0 }, lColor: { value: new THREE.Color(glow) }, lPower: { value: pulses }, lSpeed: { value: speed }, lPeriod: { value: period }, lWidth: { value: width }, lCut: { value: 1e6 }, lLen: { value: 2 * Math.PI * radius } };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float lDist;').replace('#include <uv_vertex>', '#include <uv_vertex>\nlDist = uv.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float lDist; uniform float lTime, lPower, lSpeed, lPeriod, lWidth, lCut, lLen; uniform vec3 lColor;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float m = lDist * lLen, x = fract((m - lSpeed * lTime) / lPeriod) * lPeriod, d = lPeriod - x; float tail = exp(-d / lWidth) + .6 * exp(-x / (lWidth * .12));
          totalEmissiveRadiance += lColor * tail * lPower * 3. * step(m, lCut); }`);
  };
  if (caustic) caustics(material, { strength: caustic, scale: cscale });
  const o = mesh(geo, material); o.frustumCulled = false;
  const P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0.13, 1, 0.07).normalize(), Q = new THREE.Vector3(); let curve, L = 1;
  const set = (pts) => {
    curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); let len = 0; N.copy(up);
    for (let i = 0; i < n; i++) {
      curve.getPoint(i / segs, P); curve.getTangent(i / segs, T); if (i) len += P.distanceTo(Q); Q.copy(P);
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); B.crossVectors(T, N);
      for (let j = 0; j < m1; j++) { const a = (j / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * m1 + j) * 3, x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s;
        nor[k] = x; nor[k + 1] = y; nor[k + 2] = z; pos[k] = P.x + x * radius; pos[k + 1] = P.y + y * radius; pos[k + 2] = P.z + z * radius;
        uv[(i * m1 + j) * 2] = len / (2 * Math.PI * radius); uv[(i * m1 + j) * 2 + 1] = j / sides; }
    }
    L = len; for (const a of Object.values(geo.attributes)) a.needsUpdate = true;
  };
  set(points);
  o.userData = { set, u, curve: () => curve, length: () => L, tick: (t) => { u.lTime.value = t; if (material.userData.time) material.userData.time.value = t; },
    /** position de la j-ième impulsion à l'instant t (Vector3) ou null si elle est hors du câble */
    pulse: (t, j, out = new THREE.Vector3()) => { const s = ((speed * t) % period) + j * period; return s <= L ? curve.getPoint(clamp(curve.getUtoTmapping(s / L)), out) : null; } };
  return o;
}

// ---------- requin ----------
/** Requin (statue Poly Haven sans son socle, rhabillée), tête vers +z, longueur `length` (m). userData.tick(t) fait onduler le corps. */
export async function shark({ length = 2.6, caustic = 0.5, cscale = 2.2, tint = '#8fa3ad' } = {}) {
  const src = await model('bronze_shark_statue'); let m; src.traverse((o) => { if (o.isMesh) m = o; });
  const geo = m.geometry.clone(), p = geo.attributes.position, id = geo.index.array, keep = [];
  const par = new Map(), key = (i) => `${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`, find = (x) => { while (par.get(x) !== x) x = par.get(x); return x; };
  const ks = Array.from({ length: p.count }, (_, i) => { const k = key(i); if (!par.has(k)) par.set(k, k); return k; });
  for (let i = 0; i < id.length; i += 3) { const a = find(ks[id[i]]); for (const j of [1, 2]) { const b = find(ks[id[i + j]]); if (b !== a) par.set(b, a); } }
  const low = new Map(); for (let i = 0; i < p.count; i++) { const r = find(ks[i]); low.set(r, Math.min(low.get(r) ?? 9, p.getY(i))); }
  for (let i = 0; i < id.length; i += 3) if (low.get(find(ks[id[i]])) > 0.15) keep.push(id[i], id[i + 1], id[i + 2]);
  geo.setIndex(keep); geo.translate(0, -0.3, 0.03); geo.scale(length / 0.76, length / 0.76, length / 0.76);
  const old = m.material, mat2 = new THREE.MeshPhysicalMaterial({ map: old.map, normalMap: old.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), color: tint, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const u = { sTime: { value: 0 }, sLen: { value: length } };
  mat2.onBeforeCompile = (s) => { // dos sombre, ventre clair ; nage : onde latérale qui grandit vers la queue
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float sTime, sLen; varying float sSide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float q = .5 - position.z / sLen; float a = .012 + .085 * q * q; transformed.x += sin(q * 4.6 - sTime * 4.2) * a * sLen; sSide = objectNormal.y; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float sSide;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = diffuse * clamp(.5 + dot(diffuseColor.rgb, vec3(1.6)), .45, 1.5); diffuseColor.rgb *= mix(vec3(1.75, 1.8, 1.8), vec3(.34, .42, .5), smoothstep(-.55, .25, sSide));');
  };
  if (caustic) caustics(mat2, { strength: caustic, scale: cscale });
  const o = mesh(geo, mat2); o.frustumCulled = false;
  // yeux noirs enfoncés dans la peau, un par côté (la tête de la statue est légèrement tournée) ; ils suivent l'ondulation du corps
  const P = geo.attributes.position, NN = geo.attributes.normal, used = [...new Set(keep)], z0 = used.reduce((m, i) => Math.max(m, P.getZ(i)), -9) - length * 0.048, r = length * 0.0088;
  const eyes = [-1, 1].map((s) => { const near = used.filter((i) => Math.abs(P.getZ(i) - z0) < length * 0.014), v = near.reduce((m, i) => (s * P.getX(i) > s * P.getX(m) ? i : m)); const e = mesh(new THREE.SphereGeometry(r, 24, 18), new THREE.MeshPhysicalMaterial({ color: '#030405', roughness: 0.04, clearcoat: 1 }), [P.getX(v) - NN.getX(v) * r * 0.55, P.getY(v) - NN.getY(v) * r * 0.55, P.getZ(v) - NN.getZ(v) * r * 0.55]); e.userData.x = e.position.x; o.add(e); return e; });
  const g = new THREE.Group(); g.add(o); g.userData.tick = (t) => { u.sTime.value = t; for (const e of eyes) { const q = 0.5 - e.position.z / length; e.position.x = e.userData.x + Math.sin(q * 4.6 - t * 4.2) * (0.012 + 0.085 * q * q) * length; } if (mat2.userData.time) mat2.userData.time.value = t; }; return g;
}
