// Essai de niveau visuel : l'accroche (tornade d'or) et la pénurie de mémoire (ville-circuit vers le mur de serveurs).
import { THREE, shot, mat, mesh, slab, sign, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { phone } from '/engine/studio/devices.js';
import { softbox, PRESETS, beams, swarm, sparks } from '/engine/studio/fx.js';

const outQuart = (x) => 1 - Math.pow(1 - clamp(x), 4);

function priceScreen(g, t) {
  const bg = g.createLinearGradient(0, 0, 0, 1170); bg.addColorStop(0, '#0a1140'); bg.addColorStop(1, '#3a1406'); g.fillStyle = bg; g.fillRect(0, 0, 540, 1170);
  const glowUp = g.createRadialGradient(270, 620, 0, 270, 620, 520); glowUp.addColorStop(0, 'rgba(255,120,30,.38)'); glowUp.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = glowUp; g.fillRect(0, 0, 540, 1170);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let y = 280; y < 900; y += 100) { g.beginPath(); g.moveTo(40, y); g.lineTo(500, y); g.stroke(); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 40px M'; g.fillText('PRIX DES SMARTPHONES', 270, 180);
  const pts = [[50, 860], [130, 800], [200, 830], [270, 720], [330, 740], [400, 520], [480, 270]], k = clamp((t - 1.0) / 1.2) * (pts.length - 1);
  const path = [pts[0]]; for (let i = 1; i < pts.length; i++) if (k >= i) path.push(pts[i]); else { const u = k - (i - 1); if (u > 0) path.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); break; }
  g.lineJoin = g.lineCap = 'round';
  g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(path.at(-1)[0], 900); g.lineTo(50, 900); const fill = g.createLinearGradient(0, 270, 0, 900); fill.addColorStop(0, 'rgba(255,150,40,.55)'); fill.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = fill; g.fill();
  g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = '#ffb347'; g.lineWidth = 18; g.stroke();
  const [x, y] = path.at(-1); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
}

export const scenes = {
  // Gros plan sur les objectifs, recul brutal : le téléphone au cœur d'une tornade d'or, puis l'onde de choc sur « plus cher ».
  hook: async (at) => {
    const boom = at[2];
    const s = await shot({ light: softbox(PRESETS.or, '#020207'), env: 0.5, bg: ['#010105', '#06040c', 'rgba(255,110,20,.14)'], size: 0.3, lift: 300, transition: 'cut',
      sun: { pos: [0.6, 1, 1], color: '#ffe2b8', intensity: 1.4 }, rim: { pos: [-1, 0.4, -1], color: '#3f6bff', intensity: 3 },
      exposure: 0.95, bloom: [0.22, 0.45, 0.93], dof: 0.9, vignette: 0.5, saturation: 1.1, blur: 4, streak: 0.45, aberration: 0.012 });
    const p = phone({ color: '#b8622e', screen: priceScreen });
    const gold = new THREE.MeshPhysicalMaterial({ color: '#ffbe45', metalness: 1, roughness: 0.2, envMapIntensity: 2.6, emissive: '#5a3200', emissiveIntensity: 0.5 });
    const disc = new THREE.CylinderGeometry(0.0085, 0.0085, 0.0019, 28);
    const R = rng(12), N = 420, seeds = Array.from({ length: N }, () => ({ j: R(), a: R(), b: R(), c: R() }));
    const coins = swarm(disc, gold, N, (i, t, o) => {
      const q = seeds[i], arm = i % 3, u = i / N;
      const come = outQuart((t - 0.45 - q.j * 0.35) / 0.9), blast = outQuart((t - boom) / 0.8);
      const ang = arm * 2.094 + u * 9 + t * (2.1 - q.b * 0.5) + (q.a - 0.5) * 0.35;
      const r = (0.118 + 0.03 * Math.sin(u * 11 + t) + (q.b - 0.5) * 0.03) * lerp(4, 1, come) * (1 + blast * (0.55 + q.c * 0.9));
      o.position.set(Math.cos(ang) * r, (u - 0.5) * 0.56 + ((t * 0.04) % 0.02) + (q.c - 0.5) * 0.02, Math.sin(ang) * r * 0.9 - 0.02);
      o.rotation.set(t * 4 * (q.a - 0.5) + q.a * 6, t * 5 * (q.b - 0.5) + q.b * 6, q.c * 6); const front = Math.sin(ang) > 0.35 && Math.abs(Math.cos(ang) * r) < 0.062 && Math.abs(o.position.y) < 0.11; // ne jamais masquer l'écran
      o.scale.setScalar(come > 0.001 && !(front && blast < 0.3) ? 0.6 + q.c * 0.9 : 0);
    });
    const D = 700, dseed = Array.from({ length: D }, () => [R(), R(), R(), R()]);
    const dust = sparks(D, (i, t) => {
      const [a, b, c, d] = dseed[i], blast = outQuart((t - boom) / 0.7), ang = a * 6.28 + t * (0.6 + b), r = (0.05 + b * 0.3) * (1 + blast * d * 2.5);
      return [Math.cos(ang) * r, (c - 0.5) * 0.7 + t * 0.03 * d, Math.sin(ang) * r - 0.05, (0.0004 + d * d * 0.0017) * ramp(t, 0.3, 0.8)];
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
      halo.material.opacity = ramp(t, 0.7, 0.8) * (1 + 0.6 * Math.exp(-Math.max(0, t - boom) * 3) * (t > boom ? 1 : 0));
      coins.userData.tick(t); dust.userData.tick(t); light.userData.tick(t); p.userData.tick(t);
      const turn = inOut((t - 0.55) / 1.05);
      p.rotation.y = lerp(Math.PI - 0.35, 0, turn) + Math.sin(t * 2) * 0.05; p.rotation.z = lerp(-0.22, 0.05, turn); p.position.y = Math.sin(t * 2.4) * 0.003;
      const w = clamp((t - boom) / 0.55); ring.visible = t > boom && w < 1; ring.scale.setScalar(1 + outQuart(w) * 2.6); ring.material.opacity = 1 - w; ring.rotation.x = 0.25;
    });
    const k = (x) => x / 2.7;
    s.cam([
      { k: 0, pos: [0.075, 0.085, 0.13], look: [0.018, 0.058, 0], fov: 30 },
      { k: k(0.55), pos: [0.015, 0.07, 0.135], look: [0.016, 0.052, 0] },
      { k: k(1.45), pos: [-0.13, 0.015, 0.66], look: [0, 0, 0], ease: outQuart },
      { k: k(boom), pos: [-0.05, 0, 0.62], look: [0, 0, 0] },
      { k: k(boom + 0.16), pos: [0, -0.01, 0.52], look: [0, 0.004, 0], roll: 0.04, ease: outQuart },
      { k: 1, pos: [0.035, -0.015, 0.57], look: [0, 0, 0] },
    ], { tremble: 0.0018 });
    return s;
  },

  // La mémoire : vol au ras d'une ville-circuit, les puces RAM décollent en torrent vers le mur de serveurs.
  cause: async (at) => {
    const lift = at[2] - 0.35;
    const s = await shot({ light: softbox(PRESETS.cyan, '#02030a'), env: 0.45, bg: ['#01020a', '#050a22', 'rgba(60,90,255,.35)'], size: 2, lift: 160, transition: 'flash',
      sun: { pos: [0.6, 1.4, 0.4], color: '#bcd4ff', intensity: 1.6 }, rim: { pos: [-0.8, 0.5, -1], color: '#9a4bff', intensity: 3 },
      exposure: 0.95, bloom: [0.32, 0.5, 0.9], dof: 0.6, vignette: 0.5, saturation: 1.1, blur: 4, streak: 0.4, aberration: 0.012, fog: ['#040820', 1.6, 7.5] });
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
      const [x, z] = home[i], born = lift + (rank[i] / home.length) * 1.9, u = clamp((t - born) / 1.25), e = u * u * (3 - 2 * u);
      const tx = Math.sin(i * 2.3) * 0.25, ty = 0.95 + Math.sin(i * 1.7) * 0.2, tz = -3.45;
      o.position.set(lerp(x, tx, e) + Math.sin(e * 6.28 + i) * 0.22 * Math.sin(Math.PI * e), lerp(0.016, ty, e) + Math.sin(Math.PI * e) * 0.3 + ramp(t, born - 0.25, 0.25) * 0.05 * (1 - e), lerp(z, tz, e * e * 0.4 + e * 0.6));
      o.rotation.set(e * 7 * Math.sin(i), e * 5 + 0, e * 4 * Math.cos(i)); o.scale.setScalar(u >= 1 ? 0 : 1 - e * 0.35);
    });
    const glowTrail = sparks(900, (i, t) => {
      const n = i % home.length, lag = (i / home.length | 0) * 0.035, [x, z] = home[n], born = lift + (rank[n] / home.length) * 1.9, u = clamp((t - lag - born) / 1.25), e = u * u * (3 - 2 * u);
      const tx = Math.sin(n * 2.3) * 0.25, ty = 0.95 + Math.sin(n * 1.7) * 0.2;
      return [lerp(x, tx, e) + Math.sin(e * 6.28 + n) * 0.22 * Math.sin(Math.PI * e), lerp(0.016, ty, e) + Math.sin(Math.PI * e) * 0.3, lerp(z, -3.45, e * e * 0.4 + e * 0.6), u > 0.02 && u < 0.99 ? 0.045 * (1 - (i / home.length | 0) / 21) : 0];
    }, { color: '#ff9d2e', power: 1.1 });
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
    const ai = sign(1.15, 0.3, (g, t, w, h) => { g.fillStyle = '#060c26'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#bfe4ff'; g.font = '900 100px M'; g.fillText('SERVEURS IA', w / 2, h * 0.68, w * 0.9); }, { lit: 0.9, depth: 0.05 });
    ai.position.set(0, 1.52, -3.2);
    const rays = beams({ n: 5, color: '#6a7dff', from: [0, 2.6, -3.1], length: 2.6, radius: 0.2, spread: 1.2, intensity: 0.07, seed: 9 });
    s.add(boardMesh, pulses, boxes, tops, chips, glowTrail, wall, leds, maw, maw2, ai, rays);
    s.on((t) => {
      s.scene.environmentRotation.y = t * 0.35;
      pulses.userData.tick(t); chips.userData.tick(t); glowTrail.userData.tick(t); leds.userData.tick(t); rays.userData.tick(t);
      reactor.forEach((r) => { r.rotation.z = t * r.userData.speed * (1 + ramp(t, at[2], 2) * 1.5); r.scale.setScalar(0.9 + ramp(t, at[2], 1.6) * 0.2); });
      const hunger = ramp(t, at[2], 1.6); maw.scale.setScalar(0.85 + hunger * 0.25 + Math.sin(t * 9) * 0.015 * hunger); maw2.scale.setScalar(0.9 + hunger * 0.3); maw2.rotation.z = t;
    });
    const k = (x) => x / 4.3;
    s.cam([
      { k: 0, pos: [0.42, 0.34, 0.86], look: [0, 0.01, 0.18], fov: 34, roll: -0.08 },
      { k: k(at[1] + 0.55), pos: [0.12, 0.78, 1.1], look: [0, 0.02, -0.2] },
      { k: k(at[2] + 0.75), pos: [-0.42, 0.55, 0.9], look: [0, 0.55, -1.7], fov: 40 },
      { k: 1, pos: [0.05, 0.82, -0.25], look: [0, 1.04, -3.4], fov: 46 },
    ], { tremble: 0.002 });
    return s;
  },
};
