// Les visuels propres à cet épisode : casse-tête 3x3, robot, chronos.
import { THREE, W, C, rng, clamp, easeOut, back, glow, stars, camera, text, pill, tag, outro } from '/engine/kit.js';

// ---- cube 3x3 : mélange déterministe, résolution = mélange à l'envers ----
const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const R0 = rng(77);
const SCRAMBLE = [];
for (let i = 0, last = -1; i < 18; i++) {
  let a = Math.floor(R0() * 3); if (a === last) a = (a + 1) % 3; last = a;
  SCRAMBLE.push({ a, l: R0() > 0.5 ? 1 : -1, d: R0() > 0.5 ? 1 : -1 });
}
const SOLVE = SCRAMBLE.slice().reverse().map((m) => ({ ...m, d: -m.d }));
const N = SOLVE.length;

const COLORS = { '0+': 0xe8232f, '0-': 0xff7a00, '1+': 0xf4f6fb, '1-': 0xffd500, '2+': 0x00a651, '2-': 0x0a5bd8 };
function stickerGeo() {
  const s = 0.41, r = 0.1, sh = new THREE.Shape();
  sh.moveTo(-s + r, -s); sh.lineTo(s - r, -s); sh.quadraticCurveTo(s, -s, s, -s + r); sh.lineTo(s, s - r); sh.quadraticCurveTo(s, s, s - r, s);
  sh.lineTo(-s + r, s); sh.quadraticCurveTo(-s, s, -s, s - r); sh.lineTo(-s, -s + r); sh.quadraticCurveTo(-s, -s, -s + r, -s);
  return new THREE.ShapeGeometry(sh);
}
function cube() {
  const group = new THREE.Group(), cubies = [], geo = stickerGeo(), box = new THREE.BoxGeometry(0.97, 0.97, 0.97);
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0d14, roughness: 0.45 });
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const c = new THREE.Group(); c.add(new THREE.Mesh(box, black)); const home = [x, y, z];
    home.forEach((v, a) => {
      if (!v) return;
      const col = COLORS[a + (v > 0 ? '+' : '-')];
      const st = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
      const n = AX[a].clone().multiplyScalar(v);
      st.position.copy(n).multiplyScalar(0.49); st.quaternion.setFromUnitVectors(AX[2], n);
      // léger ombrage par face pour garder le relief
      st.onBeforeRender = (r, s, cam) => { const w = AX[2].clone().applyQuaternion(st.getWorldQuaternion(new THREE.Quaternion())); st.material.color.setHex(col).multiplyScalar(0.55 + 0.45 * clamp(w.dot(new THREE.Vector3(0.25, 0.6, 0.75).normalize()))); };
      c.add(st);
    });
    c.userData.home = new THREE.Vector3(x, y, z); group.add(c); cubies.push(c);
  }
  const q = new THREE.Quaternion();
  const turn = (m, f) => cubies.forEach((c) => {
    if (Math.round(c.position.getComponent(m.a)) !== m.l) return;
    const ang = m.d * f * Math.PI / 2;
    c.position.applyAxisAngle(AX[m.a], ang); c.quaternion.premultiply(q.setFromAxisAngle(AX[m.a], ang));
  });
  // k = nombre de mouvements de résolution effectués (0 = mélangé, N = résolu)
  group.userData.set = (k) => {
    cubies.forEach((c) => { c.position.copy(c.userData.home); c.quaternion.identity(); });
    SCRAMBLE.forEach((m) => turn(m, 1));
    k = clamp(k, 0, N);
    for (let i = 0; i < Math.floor(k); i++) turn(SOLVE[i], 1);
    if (k < N && k % 1 > 0) turn(SOLVE[Math.floor(k)], k % 1);
  };
  group.userData.set(0);
  return group;
}

function lights(scene) {
  const key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff5a40, 2.4); rim.position.set(7, -2, -3); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x4aa8ff, 2.4); rim2.position.set(-7, -3, -2); scene.add(rim2);
  scene.add(new THREE.AmbientLight(0x6070a0, 1.1));
}
const metal = (color = 0xaeb8cc) => new THREE.MeshStandardMaterial({ color, metalness: 0.65, roughness: 0.32 });
function motor(color = 0x2b3350) {
  const g = new THREE.Group(); // axe vers +y, arbre vers -y
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.95), metal(color));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 32), metal(0xff4d3d)); cap.position.y = 0.66;
  const flange = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.1), metal()); flange.position.y = -0.58;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.5, 24), metal(0xdfe5f2)); shaft.position.y = -1.35;
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.36), metal(0xffd54a)); mark.position.y = -1.2;
  const spin = new THREE.Group(); spin.add(shaft, mark); g.add(body, cap, flange, spin); g.userData.spin = spin; return g;
}
// robot : le cube tenu par cinq moteurs (la face avant reste dégagée)
function rig() {
  const g = new THREE.Group(), c = cube(); g.add(c);
  const dirs = [[0, 1], [0, -1], [1, 1], [1, -1], [2, -1]];
  const motors = dirs.map(([a, s]) => { const m = motor(); const n = AX[a].clone().multiplyScalar(s); m.quaternion.setFromUnitVectors(AX[1], n); m.position.copy(n).multiplyScalar(3.55); g.add(m); return { m, a, s }; });
  g.userData.set = (k) => {
    c.userData.set(k);
    const cur = k > 0 && k < N ? SOLVE[Math.floor(k)] : null;
    motors.forEach(({ m, a, s }) => { let ang = 0; for (let i = 0; i < Math.floor(clamp(k, 0, N)); i++) if (SOLVE[i].a === a && SOLVE[i].l === s) ang += SOLVE[i].d; if (cur && cur.a === a && cur.l === s) ang += cur.d * (k % 1); m.userData.spin.rotation.y = ang * s * Math.PI / 2; });
  };
  return g;
}
function base(seed) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(800, 90, seed)); lights(scene); return { scene, cam };
}
// hauteur écran (px) -> y monde à z=0
const Y = (px, dist = 14) => (960 - px) / 1920 * 2 * dist * Math.tan(Math.PI / 8);

function eye(g, x, y, open) {
  g.save(); g.translate(x, y); g.lineWidth = 11; g.lineCap = 'round'; g.strokeStyle = '#fff';
  const h = 62 * open;
  g.beginPath(); g.moveTo(-105, 0); g.quadraticCurveTo(0, -h * 1.7, 105, 0); g.quadraticCurveTo(0, h * 1.7 + (1 - open) * 40, -105, 0); g.closePath();
  g.fillStyle = 'rgba(12,17,42,.85)'; g.fill(); g.stroke();
  if (open > 0.15) { g.save(); g.clip(); g.fillStyle = '#4aa8ff'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.fillStyle = '#060918'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.restore(); }
  g.restore();
}

function hook(at) {
  const { scene, cam } = base(31);
  const r = rig(); r.position.y = Y(700); r.scale.setScalar(0.55); scene.add(r);
  const halo = glow(0x4aa8ff, 9, 0.28); halo.position.set(0, Y(690), -3); scene.add(halo);
  const flash = glow(0xffffff, 1, 0); flash.position.set(0, Y(690), 2); scene.add(flash);
  const go = Math.max(1.0, at[1] - 0.35), snap = 0.16; // un peu plus lent que le vrai, pour qu'on voie
  return {
    scene, camera: cam,
    update(t) {
      r.userData.set(clamp((t - go) / snap) * N);
      const s = t < go ? Math.sin(t * 40) * 0.015 : 0;
      r.rotation.set(0.5 + s, -0.7 + t * 0.2 + 1.2 * (1 - easeOut(t / 0.8)), 0);
      const f = t - go - snap; flash.material.opacity = f > 0 ? clamp(1 - f / 0.5) : 0; flash.scale.setScalar(1 + Math.max(0, f) * 18);
    },
    overlay(g, t) {
      tag(g, t < go + snap ? 'REGARDE BIEN…' : 'RÉSOLU !', 270, t + 0.4, t < go + snap ? C.red : C.yellow);
      const b = t - at[2], open = b < 0 ? 1 : b < 0.15 ? 1 - b / 0.15 : b < 0.3 ? 0.02 : clamp((b - 0.3) / 0.2);
      eye(g, W / 2, 1145, Math.max(0.02, open));
    },
  };
}

function temps(at) {
  const { scene, cam } = base(37);
  // les trois images vidéo que dure la résolution (30 images par seconde)
  const xs = [-2.05, 0, 2.05], ks = [0, N * 0.55 + 0.5, N];
  const cubes = xs.map((x, i) => { const c = cube(); c.userData.set(ks[i]); c.scale.setScalar(0.39); c.position.set(x, Y(900), 0); c.rotation.set(0.5, -0.65, 0); scene.add(c); return c; });
  const from = at[3] ?? at[at.length - 1];
  // avant les trois images : un grand cube qui se résout en rafale
  const big = cube(); big.position.set(0, Y(945), 0); scene.add(big);
  const halo = glow(0x4aa8ff, 8, 0.3); halo.position.set(0, Y(900), -3); scene.add(halo);
  const flash = glow(0xffffff, 1, 0); flash.position.set(0, Y(900), 2.5); scene.add(flash);
  return {
    scene, camera: cam,
    update(t) {
      const u = (t + 0.5) % 1.3; big.userData.set(u < 0.6 ? 0 : clamp((u - 0.6) / 0.2) * N);
      big.visible = halo.visible = t < from - 0.25; big.scale.setScalar(0.72); big.rotation.set(0.5, -0.65 + t * 0.35, 0);
      const f = u - 0.8; flash.material.opacity = big.visible && f > 0 ? clamp(1 - f / 0.35) * 0.7 : 0; flash.scale.setScalar(1 + Math.max(0, f) * 14);
      cubes.forEach((c, i) => { const a = from - 0.25 + i * 0.28; c.visible = t > a; c.scale.setScalar(0.39 * back((t - a) / 0.3)); c.rotation.y = -0.65 + Math.sin(t * 1.5 + i) * 0.12; });
    },
    overlay(g, t) {
      const k = easeOut(t / 1.0), v = (0.081 * k).toFixed(3).replace('.', ',');
      text(g, v, W / 2, 440, { size: 250, weight: 900, color: C.yellow });
      text(g, 'seconde', W / 2, 600, { size: 64, weight: 800 });
      xs.forEach((x, i) => {
        const a = from - 0.25 + i * 0.28; if (t < a) return;
        const cx = W / 2 + x * (1920 / (2 * 14 * Math.tan(Math.PI / 8)));
        g.save(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.globalAlpha = 0.9; g.beginPath(); g.roundRect(cx - 160, 735, 320, 335, 22); g.stroke(); g.restore();
        text(g, 'image ' + (i + 1), cx, 1120, { size: 40, weight: 800, color: C.grey });
      });
    },
  };
}

function quart(at) {
  const { scene, cam } = base(41);
  const c = cube(); c.position.y = Y(730); c.scale.setScalar(0.8); scene.add(c);
  const halo = glow(0x4aa8ff, 9, 0.4); halo.position.set(0, Y(730), -4); scene.add(halo);
  // un seul quart de tour : la face du dessus d'un cube résolu, au super ralenti
  const top = c.children.map((x) => x), q = new THREE.Quaternion();
  const solved = () => top.forEach((x) => { x.position.copy(x.userData.home); x.quaternion.identity(); });
  return {
    scene, camera: cam,
    update(t, p) {
      solved();
      const f = easeOut(clamp((t - 0.25) / 1.1)), second = clamp((t - at[3]) / 0.9);
      const ang = -(f + easeOut(second)) * Math.PI / 2;
      top.forEach((x) => { if (x.userData.home.y !== 1) return; x.position.applyAxisAngle(AX[1], ang); x.quaternion.premultiply(q.setFromAxisAngle(AX[1], ang)); });
      c.rotation.set(0.62, -0.7 + p * 0.25, 0); cam.position.z = 14 - p * 0.8;
    },
    overlay(g, t) {
      tag(g, 'AU SUPER RALENTI', 300, t - 0.15);
      const a = clamp((t - at[3]) / 0.25);
      text(g, '0,004 s', W / 2, 1100, { size: 150, weight: 900, color: C.yellow, alpha: a });
      text(g, 'par quart de tour', W / 2, 1195, { size: 54, weight: 800, alpha: clamp((t - at[1]) / 0.25) });
    },
  };
}

function humain(at) {
  const { scene, cam } = base(43);
  const a = cube(), b = cube(); scene.add(a, b);
  a.position.set(-1.6, Y(660), 0); b.position.set(1.6, Y(660), 0); a.scale.setScalar(0.68); b.scale.setScalar(0.68);
  const go = at[1] - 0.15; // les deux partent ensemble, chronos en temps réel
  const px = (x) => W / 2 + x * (1920 / (2 * 14 * Math.tan(Math.PI / 8)));
  return {
    scene, camera: cam,
    update(t) {
      a.userData.set(clamp((t - go) / 0.081) * N); b.userData.set(clamp((t - go) / 2.51) * N);
      a.rotation.set(0.5, -0.65, 0); b.rotation.set(0.5, -0.65, 0);
    },
    overlay(g, t) {
      const e = Math.max(0, t - go);
      [[-1.6, 'ROBOT', 0.081, C.yellow], [1.6, 'HUMAIN', 2.51, '#fff']].forEach(([x, name, max, col]) => {
        const v = Math.min(e, max);
        text(g, name, px(x), 390, { size: 60, weight: 900, color: col, spacing: 3 });
        text(g, v.toFixed(max < 1 ? 3 : 2).replace('.', ',') + ' s', px(x), 975, { size: 86, weight: 900, color: col });
        if (e >= max) text(g, 'terminé', px(x), 1060, { size: 40, weight: 800, color: '#58e08a' });
      });
      const k = t - at[3];
      if (k > 0) { g.save(); g.translate(W / 2, 1165); const s = back(k / 0.4); g.scale(s, s); pill(g, -270, -62, 540, 124, C.red, 30); text(g, '≈ 30× plus vite', 0, 4, { size: 58, weight: 900, shadow: false }); g.restore(); }
    },
  };
}

function record(at) {
  const { scene, cam } = base(47);
  const bars = [[-2.05, 0.305, '2024', 'Mitsubishi', 0x56648f], [0, 0.103, '2025', 'étudiants US', 0x56648f], [2.05, 0.081, '2026', 'Mitsubishi', 0xffc928]];
  const floor = Y(1020);
  const meshes = bars.map(([x, v, , , col]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1, 1.1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 })); m.position.x = x; scene.add(m); return m; });
  const c = cube(); c.userData.set(N); c.scale.setScalar(0.26); scene.add(c);
  const px = (x) => W / 2 + x * (1920 / (2 * 14 * Math.tan(Math.PI / 8)));
  const when = [0.1, 0.35, 0.6];
  const H = (v) => v / 0.305 * 3.5;
  return {
    scene, camera: cam,
    update(t) {
      meshes.forEach((m, i) => { const h = Math.max(0.01, H(bars[i][1]) * easeOut((t - when[i]) / 0.7)); m.scale.y = h; m.position.y = floor + h / 2; });
      c.position.set(2.05, floor + meshes[2].scale.y + 0.65 + Math.sin(t * 2) * 0.08, 0); c.rotation.set(0.5, t * 1.3, 0);
    },
    overlay(g, t) {
      tag(g, t < at[4] ? 'AU PREMIER ESSAI' : 'CERTIFIÉ GUINNESS', 285, t - (t < at[4] ? at[3] : at[4]), t < at[4] ? C.red : C.yellow);
      bars.forEach(([x, v, year, who], i) => {
        if (t < when[i] + 0.2) return;
        const top = 1020 - H(v) / (2 * 14 * Math.tan(Math.PI / 8)) * 1920;
        text(g, String(v).replace('.', ',') + ' s', px(x), i === 2 ? top - 255 : top - 65, { size: 58, weight: 900, color: i === 2 ? C.yellow : '#fff' });
        text(g, year, px(x), 1075, { size: 44, weight: 900 });
        text(g, who, px(x), 1130, { size: 32, weight: 600, color: C.grey });
      });
    },
  };
}

function usine(at) {
  const { scene, cam } = base(53);
  const grid = new THREE.GridHelper(40, 40, 0x2f4a8a, 0x1c2a52); grid.position.y = Y(1130); scene.add(grid);
  const line = new THREE.Group(); scene.add(line);
  const motors = Array.from({ length: 9 }, (_, i) => { const m = motor(i % 2 ? 0x5a6a9c : 0x7586bd); m.scale.setScalar(0.9); line.add(m); return m; });
  const big = motor(0x8fa0d8); big.scale.setScalar(1.35); big.position.set(0, Y(620), 1); scene.add(big);
  const halo = glow(0x4aa8ff, 8, 0.35); halo.position.set(0, Y(650), -2); scene.add(halo);
  const fill = new THREE.DirectionalLight(0xffffff, 2.5); fill.position.set(2, 1, 8); scene.add(fill);
  return {
    scene, camera: cam,
    update(t) {
      big.rotation.set(0.28, t * 0.7, 0.18); big.userData.spin.rotation.y = t * 14;
      motors.forEach((m, i) => { const x = ((i * 1.9 + t * 1.6) % 17.1) - 8.55; m.position.set(x, Y(1060) + 0.9, -3); m.rotation.y = 0.6; m.userData.spin.rotation.y = t * 10 + i; });
    },
    overlay(g, t) { tag(g, 'DES MOTEURS D’USINE', 300, t - at[1], C.yellow); },
  };
}

export const scenes = { hook, temps, quart, humain, record, usine, cta: outro };
