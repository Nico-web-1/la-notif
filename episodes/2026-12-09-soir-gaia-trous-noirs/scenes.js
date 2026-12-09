// Gaia et ses trous noirs dormants : visuels propres à cet épisode.
import { THREE, W, C, rng, clamp, easeOut, back, glow, glowTexture, stars, camera, text, pill, tag, outro } from '/engine/kit.js';

const DISK = glowTexture([[0, 'rgba(0,0,0,0)'], [0.3, 'rgba(255,170,60,0)'], [0.42, 'rgba(255,225,160,.95)'], [0.62, 'rgba(255,120,30,.55)'], [1, 'rgba(255,80,20,0)']]);

// Trou noir : sphère noire, disque chaud incliné, halo.
function blackHole(r, tilt = 1.25) {
  const g = new THREE.Group();
  g.add(glow(0xff8a30, r * 7, 0.35));
  const disk = new THREE.Mesh(new THREE.PlaneGeometry(r * 7, r * 7), new THREE.MeshBasicMaterial({ map: DISK, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  disk.rotation.x = tilt;
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(r * 4.2, r * 4.2), new THREE.MeshBasicMaterial({ map: DISK, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
  const core = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  g.add(disk, lens, core); g.userData = { disk, lens }; return g;
}

function hook(at) {
  const scene = new THREE.Scene(), cam = camera(50, 16);
  const sky = stars(1700); scene.add(sky);
  const bh = blackHole(0.9); bh.position.set(0, 3.7, 0); scene.add(bh);
  const R = rng(5), pts = Array.from({ length: 23 }, (_, i) => {
    const s = glow(0xffd9a0, 0.5); const a = i / 23 * 6.283 + R(), d = 3.6 + R() * 1.1; scene.add(s); return { s, a, d, o: i * 0.07 };
  });
  return {
    scene, camera: cam,
    update(t, p) {
      sky.rotation.y = t * 0.02; bh.userData.disk.rotation.z = t * 0.6; bh.rotation.z = Math.sin(t * 0.5) * 0.1;
      cam.position.z = 16 - easeOut(t / 1.4) * 3.5; cam.position.x = Math.sin(t * 0.9) * 0.4;
      pts.forEach((q) => { const k = easeOut((t - 0.15 - q.o) / 0.5); q.s.position.set(Math.cos(q.a) * q.d, 3.7 + Math.sin(q.a) * q.d * 0.8, 0); q.s.material.opacity = k * (0.5 + 0.5 * Math.sin(t * 5 + q.a * 3)); });
    },
    overlay(g, t) {
      const n = Math.round(23 * easeOut(t / 0.9));
      text(g, String(n), W / 2, 770, { size: 330, weight: 900, color: C.yellow });
      text(g, 'trous noirs inconnus', W / 2, 925, { size: 62, weight: 800 });
      tag(g, 'DÉCOUVERTE DU 2 DÉCEMBRE', 330, t - 0.3, C.red);
    },
  };
}

function gaia(at) {
  const scene = new THREE.Scene(), cam = camera(50, 16);
  scene.add(stars(900, 120, 9));
  const gal = new THREE.Group(); gal.rotation.x = -1.1; gal.position.y = 3.6; scene.add(gal);
  const R = rng(17), N = 4200, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const arm = i % 3, d = Math.pow(R(), 0.7) * 6.2, a = arm * 2.094 + d * 0.62 + (R() - 0.5) * 0.5 * (0.4 + d * 0.15);
    pos.set([Math.cos(a) * d, Math.sin(a) * d, (R() - 0.5) * 0.35 * (1.2 - d / 8)], i * 3);
    const k = 1 - d / 7; col.set([0.65 + 0.35 * k, 0.7 + 0.2 * k, 1 - 0.3 * k], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  gal.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTexture(), vertexColors: true, size: 0.16, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), glow(0xffe3b0, 4, 0.8));
  const sat = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xcfd6ea }));
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.5), new THREE.MeshBasicMaterial({ color: 0x3a6fd8 })); sat.add(body, panel, glow(0x9ec3ff, 1.6, 0.6)); scene.add(sat);
  return {
    scene, camera: cam,
    update(t, p) { gal.rotation.z = t * 0.12; cam.position.z = 17 - p * 3; sat.position.set(-2.4 + Math.sin(t * 0.8) * 0.3, 4.9, 3.5 - Math.min(t, 3) * 0.1); sat.rotation.set(0.4 + t * 0.4, t * 0.6, 0); sat.scale.setScalar(clamp(t / 0.5)); },
    overlay(g, t) {
      text(g, 'GAIA', W / 2 + 120, 360, { size: 90, weight: 900, spacing: 14, alpha: clamp(t / 0.3) });
      const a = clamp((t - at[2]) / 0.3), k = easeOut((t - at[2]) / 1.1);
      if (t >= at[2]) { text(g, (2.8 * k).toFixed(1).replace('.', ','), W / 2, 820, { size: 230, weight: 900, color: C.yellow, alpha: a }); text(g, 'milliards d’objets', W / 2, 950, { size: 56, weight: 800, alpha: a }); }
    },
  };
}

function dormant(at) {
  const scene = new THREE.Scene(), cam = camera(50, 16);
  scene.add(stars(1200, 100, 21));
  const sys = new THREE.Group(); sys.position.set(0, 1.2, 0); scene.add(sys);
  const bh = blackHole(0.55, 1.45); sys.add(bh);
  const star = new THREE.Group(); star.add(glow(0x9ec8ff, 2.4, 0.9), glow(0xffffff, 1, 1)); sys.add(star);
  const trail = Array.from({ length: 40 }, () => { const s = glow(0x9ec8ff, 0.3, 0); sys.add(s); return s; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.012, 8, 128), new THREE.MeshBasicMaterial({ color: 0x6c8cd9, transparent: true, opacity: 0.4 })); ring.rotation.x = 1.2; sys.add(ring);
  const pos = (t) => [Math.cos(t * 1.5) * 2.2, Math.sin(t * 1.5) * 2.2 * Math.cos(1.2)];
  return {
    scene, camera: cam,
    update(t) {
      cam.position.x = Math.sin(t * 0.4) * 0.8; cam.lookAt(0, 0, 0);
      bh.userData.disk.material.opacity = clamp(1 - (t - at[0]) / 1.2, 0.0, 1) * 0.9; bh.userData.lens.material.opacity = bh.userData.disk.material.opacity;
      const [x, y] = pos(t); star.position.set(x, y, Math.sin(t * 1.5) * 0.9);
      trail.forEach((s, i) => { const [a, b] = pos(t - i * 0.05); s.position.set(a, b, Math.sin((t - i * 0.05) * 1.5) * 0.9); s.material.opacity = (1 - i / 40) * 0.4 * clamp((t - at[3]) / 0.5); });
    },
    overlay(g, t) {
      tag(g, 'TROU NOIR DORMANT', 330, t - 0.2, '#2b6cb0');
      text(g, 'invisible', W / 2, 480, { size: 100, weight: 900, alpha: clamp((t - at[2]) / 0.3), color: C.grey });
      text(g, 'son étoile tourne… et trahit sa présence', W / 2, 575, { size: 42, weight: 700, alpha: clamp((t - at[3]) / 0.4) });
    },
  };
}

function lourd(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1100, 100, 33));
  const cols = 7, dots = Array.from({ length: 37 }, (_, i) => {
    const s = glow(i % 5 === 0 ? 0xffe4a0 : 0xffc870, 0.95); const x = ((i % cols) - 3) * 0.95 + (Math.floor(i / cols) % 2) * 0.3, y = 4.5 - Math.floor(i / cols) * 0.8;
    scene.add(s); return { s, x, y, i };
  });
  const bh = blackHole(0.8, 1.35); bh.position.set(0, 3.7, 0); bh.scale.setScalar(0.001); scene.add(bh);
  return {
    scene, camera: cam,
    update(t) {
      const merge = easeOut((t - at[1] - 0.2) / 0.9);
      dots.forEach((d) => {
        const k = easeOut((t - 0.05 * d.i) / 0.3);
        d.s.position.set(d.x * (1 - merge), d.y + (3.7 - d.y) * merge, 0); d.s.material.opacity = k * (1 - merge * 0.9); d.s.scale.setScalar(0.95 * (1 - 0.6 * merge));
      });
      bh.scale.setScalar(Math.max(0.001, merge)); bh.userData.disk.rotation.z = t;
    },
    overlay(g, t) {
      const a = clamp((t - at[1]) / 0.3);
      text(g, '37 soleils', W / 2, 800, { size: 130, weight: 900, color: C.yellow, alpha: a * clamp(1 - (t - at[2]) / 0.3) });
      if (t >= at[2]) { const k = easeOut((t - at[2]) / 0.8); text(g, String(Math.round(26 * k)), W / 2, 720, { size: 300, weight: 900, color: C.yellow }); text(g, 'trous noirs dormants connus', W / 2, 880, { size: 52, weight: 800 }); }
    },
  };
}

function proche(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1200, 100, 41));
  const earth = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 28), new THREE.MeshBasicMaterial({ color: 0x3f8cff })); earth.position.set(-2.3, 2.2, 0); const eh = glow(0x4aa8ff, 2.4, 0.8); eh.position.copy(earth.position); scene.add(earth, eh);
  const bh = blackHole(0.45, 1.4); bh.position.set(2.3, 2.2, 0); scene.add(bh);
  const beam = glow(0xffffff, 0.6); scene.add(beam);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.7, 2.2, 0), new THREE.Vector3(1.7, 2.2, 0)]), new THREE.LineDashedMaterial({ color: 0x9aa3bd, dashSize: 0.18, gapSize: 0.14 })); line.computeLineDistances(); scene.add(line);
  return {
    scene, camera: cam,
    update(t) { bh.userData.disk.rotation.z = t * 0.8; cam.position.x = Math.sin(t * 0.5) * 0.5; cam.lookAt(0, 0, 0); beam.position.set(-1.7 + ((t * 0.5) % 1) * 3.4, 2.2, 0.1); },
    overlay(g, t) {
      text(g, 'Terre', W / 2 - 330, 640, { size: 40, weight: 700, color: C.grey, alpha: clamp(t / 0.3) });
      if (t >= at[1]) { const k = easeOut((t - at[1]) / 1.0); text(g, String(Math.round(650 * k)), W / 2, 390, { size: 220, weight: 900, color: C.yellow }); text(g, 'années-lumière', W / 2, 520, { size: 56, weight: 800 }); }
      if (t >= at[4]) tag(g, 'LE PLUS PROCHE CONNU', 860, t - at[4], C.red);
    },
  };
}

function planete(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1300, 100, 55));
  const sys = new THREE.Group(); sys.position.set(0, 3.4, 0); sys.rotation.x = -1.0; scene.add(sys);
  sys.add(glow(0xffd48a, 2.6, 0.9), glow(0xffffff, 0.9, 1));
  const R = rng(77), planets = Array.from({ length: 140 }, (_, i) => {
    const s = glow(i % 4 === 0 ? 0x9ee0ff : 0xffb078, 0.22 + R() * 0.2); sys.add(s); return { s, d: 0.9 + R() * 3.8, sp: 0.4 + R() * 1.1 / (0.5 + 1), ph: R() * 6.28, o: i * 0.012 };
  });
  return {
    scene, camera: cam,
    update(t) {
      cam.position.z = 14 + Math.sin(t * 0.4) * 0.5;
      planets.forEach((p) => { const a = p.ph + t * p.sp / Math.sqrt(p.d); p.s.position.set(Math.cos(a) * p.d, Math.sin(a) * p.d, 0); p.s.material.opacity = easeOut((t - p.o) / 0.3); });
    },
    overlay(g, t) {
      text(g, 'plusieurs milliers', W / 2, 330, { size: 78, weight: 900, color: C.yellow, alpha: clamp((t - at[1]) / 0.3) });
      text(g, 'de planètes candidates', W / 2, 415, { size: 52, weight: 800, alpha: clamp((t - at[1]) / 0.3) });
      if (t >= at[3]) tag(g, 'DES CENTAINES : QUASI CONFIRMÉES', 900, t - at[3], '#2b6cb0');
    },
  };
}

export const scenes = { hook, gaia, dormant, lourd, proche, planete, cta: outro };
