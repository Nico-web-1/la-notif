// Visuels de l'épisode : Voyager 1 à une journée-lumière de la Terre.
import { THREE, W, C, rng, clamp, easeOut, back, texture, glow, stars, camera, text, pill, tag, outro } from '/engine/kit.js';

// Sonde simplifiée : grande antenne, corps, mât. Pointe vers +x quand rotation.y = 0 (antenne côté -x).
function probe(scale = 1) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8dde8, roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.5, metalness: 0.7 });
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.32), metal);
  dish.rotation.z = Math.PI / 2; dish.position.x = -0.2; g.add(dish);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 10), gold); bus.rotation.z = Math.PI / 2; bus.position.x = -0.05; g.add(bus);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), metal); feed.rotation.z = Math.PI / 2; feed.position.x = -0.85; g.add(feed);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6), metal); boom.position.set(0.6, 0.15, 0); boom.rotation.z = Math.PI / 2; boom.rotation.x = 0.15; g.add(boom);
  const boom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 6), metal); boom2.position.set(0.5, -0.1, 0.5); boom2.rotation.z = Math.PI / 2; boom2.rotation.y = 0.5; g.add(boom2);
  const rtg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), gold); rtg.position.set(1.7, 0.25, 0); rtg.rotation.z = Math.PI / 2; g.add(rtg);
  g.scale.setScalar(scale); return g;
}
function lights(scene, k = 1) {
  const key = new THREE.DirectionalLight(0xfff1dd, 3.4 * k); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fb0ff, 1.2 * k); rim.position.set(5, -2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x4a5a8a, 0.7 * k));
}
const earthMesh = (r) => new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), new THREE.MeshStandardMaterial({ map: texture('earth-blue-marble.jpg'), roughness: 1 }));
function ringPulse(color, thick = 0.06) {
  const m = new THREE.Mesh(new THREE.RingGeometry(1 - thick, 1, 96), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  return m;
}

function hook() {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  const sky = stars(1600, 90, 7); scene.add(sky); lights(scene);
  const p = probe(0.75); scene.add(p);
  const e = earthMesh(0.9); e.position.set(-4.6, -2.2, -14); scene.add(e, glow(0x4aa8ff, 3.6, 0.55)); scene.children[scene.children.length - 1].position.copy(e.position);
  const rings = [0, 1, 2].map(() => { const r = ringPulse(0x7fd4ff); scene.add(r); return r; });
  return {
    scene, camera: cam,
    update(t, pr) {
      p.position.set(0.5 + pr * 0.5, 1.1 - pr * 0.3, 0); p.rotation.set(0.25 + t * 0.15, 2.6 + Math.sin(t * 0.8) * 0.2, 0.1);
      cam.position.set(0, 0.2, 13.5 - pr * 1.6); cam.lookAt(0, 0.4, 0);
      rings.forEach((r, i) => { const u = ((t * 0.55 + i / 3) % 1); r.position.set(p.position.x - 0.8, p.position.y, 0); r.scale.setScalar(0.6 + u * 7); r.material.opacity = 0.7 * (1 - u); });
      sky.rotation.y = t * 0.01;
    },
    overlay(g, t) { tag(g, 'ALLER-RETOUR : 48 HEURES', 380, t - 0.5, C.yellow); },
  };
}

function depart(at) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(1300, 90, 9)); lights(scene);
  const p = probe(0.9); scene.add(p);
  const e = earthMesh(4.2); e.position.set(-3.2, -5.4, -6); scene.add(e);
  const air = glow(0x4aa8ff, 12, 0.5); air.position.copy(e.position); scene.add(air);
  return {
    scene, camera: cam,
    update(t, pr) {
      p.position.set(0.3 + pr * 0.6, 0.6 + pr * 0.6, 0); p.rotation.set(0.3, 2.5 + t * 0.35, 0.15);
      e.rotation.y = t * 0.05; cam.position.set(0, 0, 14 - pr * 0.8);
    },
    overlay(g, t) {
      const a = clamp((t - at[1] * 0.4) / 0.4);
      text(g, '1977', W / 2, 400, { size: 200, weight: 900, color: C.yellow, alpha: clamp(t / 0.35) });
      text(g, 'VOYAGER 1', W / 2, 560, { size: 70, weight: 900, spacing: 8, alpha: a });
    },
  };
}

function jalon(at) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(1200, 90, 15));
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), new THREE.MeshBasicMaterial({ map: texture('earth-blue-marble.jpg') }));
  e.position.set(-2.2, 0, 0); scene.add(e); const eg = glow(0x4aa8ff, 2.4, 0.7); eg.position.copy(e.position); scene.add(eg);
  const pr = glow(0xffd54a, 0.55, 1); pr.position.set(2.2, 0, 0); scene.add(pr);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.03), new THREE.MeshBasicMaterial({ color: 0x6c8cd9, transparent: true, opacity: 0.6 })); line.position.set(0, 0, 0); scene.add(line);
  const beam = glow(0xffffff, 1.4, 1); scene.add(beam); const trail = glow(0x9fe0ff, 3, 0.5); scene.add(trail);
  return {
    scene, camera: cam,
    update(t) { const u = clamp((t - 0.3) / (at[2] ? at[2] + 1.2 : 3)); const x = -2.2 + 4.4 * easeOut(u * 0.999); beam.position.set(x, 0, 0.1); trail.position.set(x - 0.5, 0, 0.1); e.rotation.y = t * 0.2; cam.position.z = 14 - u * 0.5; },
    overlay(g, t) {
      tag(g, '18 NOVEMBRE 2026', 380, t - 0.2, C.yellow);
      const a = clamp((t - at[2]) / 0.4);
      text(g, '1 jour-lumière', W / 2, 700, { size: 92, weight: 900, alpha: a });
      text(g, 'Terre', 250, 560, { size: 40, weight: 700, color: C.grey, alpha: clamp(t / 0.4) });
      text(g, 'Voyager 1', 790, 560, { size: 40, weight: 700, color: C.grey, alpha: clamp(t / 0.4) });
    },
  };
}

function distance(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1500, 90, 19));
  const sun = glow(0xffc46b, 7, 0.9); sun.position.set(-3.6, 1.5, -2); scene.add(sun);
  // 173 petits points : 173 distances Terre-Soleil
  const N = 173, cols = 29, pts = [];
  for (let i = 0; i < N; i++) { const s = glow(i === 0 ? 0xffc46b : 0x9fd0ff, 0.2, 0); const c = i % cols, r = Math.floor(i / cols); s.position.set((c - (cols - 1) / 2) * 0.15, 1.7 - r * 0.2, 0); scene.add(s); pts.push(s); }
  return {
    scene, camera: cam,
    update(t) { sun.visible = false; const k = clamp((t - at[2]) / 1.6) * N; pts.forEach((s, i) => { s.material.opacity = clamp(k - i + 1) * 0.95; }); cam.position.z = 14 - t * 0.12; },
    overlay(g, t) {
      const k = easeOut((t - at[1] + 0.1) / 1.3), a = clamp((t - at[1] + 0.2) / 0.25);
      text(g, (25.9 * k).toFixed(1).replace('.', ','), W / 2, 380, { size: 190, weight: 900, color: C.yellow, alpha: a });
      text(g, 'milliards de km', W / 2, 520, { size: 56, weight: 800, alpha: a });
      const b = clamp((t - at[2]) / 0.3);
      text(g, '× 173 Terre-Soleil', W / 2, 890, { size: 54, weight: 800, alpha: b });
    },
  };
}

function signal(at) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(1200, 90, 25));
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 32), new THREE.MeshBasicMaterial({ map: texture('earth-blue-marble.jpg') })); e.position.set(-2.2, 1.4, 0); scene.add(e);
  const p = new THREE.Group(); p.position.set(2.2, 1.4, 0); scene.add(p); p.add(glow(0xffd54a, 0.6, 1));
  const bm = glow(0xffffff, 1.2, 1); scene.add(bm); const tr = glow(0x9fe0ff, 2.6, 0.5); scene.add(tr);
  return {
    scene, camera: cam,
    update(t) {
      const go = clamp((t - 0.2) / (at[1] - 0.2)), back_ = clamp((t - at[1]) / 1.8);
      const x = back_ > 0 ? 2.2 - 4.4 * easeOut(back_) : -2.2 + 4.4 * go;
      bm.position.set(x, 1.4, 0.1); tr.position.set(x + (back_ > 0 ? 0.5 : -0.5), 1.4, 0.1); e.rotation.y = t * 0.2;
    },
    overlay(g, t) {
      const go = clamp((t - 0.2) / (at[1] - 0.2)), bk = clamp((t - at[1]) / 1.8);
      pill(g, 150, 640, 780, 70, 'rgba(12,17,42,.85)', 35);
      g.fillStyle = C.yellow; g.beginPath(); g.roundRect(150, 640, 390 * go, 70, 35); g.fill();
      g.fillStyle = '#7fd4ff'; if (bk > 0) { g.beginPath(); g.roundRect(540, 640, 390 * bk, 70, 35); g.fill(); }
      text(g, 'aller : 24 h', 345, 675, { size: 38, weight: 900, color: go > 0.5 ? '#14172b' : C.white, shadow: false });
      text(g, 'retour : 24 h', 735, 675, { size: 38, weight: 900, color: bk > 0.5 ? '#14172b' : C.white, shadow: false, alpha: clamp((t - at[1]) / 0.3) });
      tag(g, 'À LA VITESSE DE LA LUMIÈRE', 380, t - 0.2, C.yellow);
    },
  };
}

function vitesse(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(900, 90, 33)); lights(scene);
  const p = probe(0.9); scene.add(p);
  const R = rng(77), lines = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.025), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(m); return { m, x: (R() - 0.5) * 24, y: (R() - 0.5) * 22, z: -R() * 14, v: 8 + R() * 14 }; });
  return {
    scene, camera: cam,
    update(t) {
      p.position.set(0.3, 1.0, 0); p.rotation.set(0.2 + Math.sin(t) * 0.05, 2.9, 0.1);
      lines.forEach((l) => { const x = ((l.x - t * l.v + 12) % 24 + 24) % 24 - 12; l.m.position.set(x, l.y, l.z); l.m.scale.x = 2 + l.v * 0.35; });
    },
    overlay(g, t) {
      const k = easeOut((t - at[1] + 0.1) / 1.0), a = clamp((t - at[1] + 0.2) / 0.25);
      text(g, '≈ ' + Math.round(17 * k), W / 2, 460, { size: 230, weight: 900, color: C.yellow, alpha: a });
      text(g, 'km par seconde', W / 2, 620, { size: 58, weight: 800, alpha: a });
    },
  };
}

function silence(at) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(1400, 90, 41));
  const key = new THREE.DirectionalLight(0x7f9fd8, 1.4); key.position.set(-4, 3, 5); scene.add(key, new THREE.AmbientLight(0x303a5a, 0.8));
  const p = probe(0.9); scene.add(p);
  const rings = [0, 1, 2].map(() => { const r = ringPulse(0xffd54a, 0.03); scene.add(r); return r; });
  return {
    scene, camera: cam,
    update(t, pr) {
      p.position.set(0, 2.5, 0); p.rotation.set(0.2, 2.7 + t * 0.12, 0.1); cam.position.z = 14 - pr * 1.2;
      rings.forEach((r, i) => { const u = ((t * 0.5 + i / 3) % 1); r.position.set(-0.6, 2.5, 0); r.scale.setScalar(0.4 + u * 4); r.material.opacity = 0.6 * (1 - u); });
    },
    overlay(g, t) {
      tag(g, 'DEPUIS LE 14 NOVEMBRE', 380, t - 0.2, C.red);
      const a = clamp((t - at[2]) / 0.4);
      text(g, 'données : 0', W / 2, 760, { size: 70, weight: 900, color: C.grey, alpha: a });
      text(g, 'signal radio : oui', W / 2, 850, { size: 56, weight: 800, color: C.yellow, alpha: clamp((t - at[3] + 0.2) / 0.4) });
    },
  };
}

export const scenes = { hook, depart, jalon, distance, signal, vitesse, silence, cta: outro };
