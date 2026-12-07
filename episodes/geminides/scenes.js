// Les visuels propres à cet épisode.
import { THREE, W, C, rng, clamp, easeOut, back, texture, glow, stars, streak, placeStreak, shower, atmosphere, camera, text, pill, tag, horizon, outro } from '/engine/kit.js';

const night = () => texture('earth-night.jpg');
const day = () => texture('earth-blue-marble.jpg');

function hook() {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  const sky = stars(1700); scene.add(sky);
  const earth = horizon(scene);
  const rain = shower(scene, { n: 30, radiant: [2.2, 5.5], seed: 11, period: 1.7, speed: 11, length: 3.2 });
  return {
    scene, camera: cam,
    update(t, p) { rain(t + 0.6); sky.rotation.y = t * 0.008; earth.rotation.y = -1.7 + t * 0.012; cam.position.z = 14 - p * 0.8; },
    overlay(g, t) { tag(g, 'NUIT DU 13 AU 14 DÉCEMBRE', 380, t - 0.4, C.yellow); },
  };
}

function comete() {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1100, 90, 5));
  const sun = glow(0xffc46b, 13, 0.9); sun.position.set(-8, 10, -8); scene.add(sun);
  const comet = new THREE.Group(); scene.add(comet);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 3), new THREE.MeshBasicMaterial({ color: 0xeaf6ff })); comet.add(core, glow(0x7fd4ff, 5.5), glow(0xffffff, 2.2));
  const dir = new THREE.Vector2(8, -9).normalize(), nrm = new THREE.Vector2(-dir.y, dir.x);
  const R = rng(21), N = 520;
  const dust = Array.from({ length: N }, () => { const s = glow(R() > 0.8 ? 0xffe2b0 : 0x6fc4ff, 0.2); comet.add(s); return { s, o: R(), side: (R() - 0.5) * 2, size: 0.12 + R() * 0.5 }; });
  return {
    scene, camera: cam,
    update(t, p) {
      comet.position.set(-1.6 + p * 1.3, 3.2 - p * 1.4, 0);
      dust.forEach((d) => {
        const u = (d.o + t * 0.22) % 1, dist = u * 9, spread = d.side * (0.15 + u * 1.5);
        d.s.position.set(dir.x * dist + nrm.x * spread, dir.y * dist + nrm.y * spread, 0);
        d.s.scale.setScalar(d.size * (0.6 + u * 1.3)); d.s.material.opacity = 0.85 * (1 - u);
      });
    },
    overlay(g, t) { tag(g, 'D’HABITUDE : UNE COMÈTE', 420, t - 0.35, '#2b6cb0'); },
  };
}

function rock(radius, seed) {
  const geo = new THREE.IcosahedronGeometry(radius, 48), pos = geo.attributes.position, v = new THREE.Vector3();
  const R = rng(seed);
  const waves = Array.from({ length: 40 }, (_, i) => { const f = 1 + Math.pow(i / 40, 1.5) * 9; return { d: new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(f), ph: R() * 7, a: 0.065 / f }; });
  const craters = Array.from({ length: 28 }, () => ({ c: new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), r: 0.08 + R() * R() * 0.4 }));
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let h = 1; for (const w of waves) h += w.a * Math.sin(v.dot(w.d) * 3 + w.ph);
    for (const c of craters) { const d = v.distanceTo(c.c) / c.r; if (d < 1.3) h += c.r * (d < 1 ? -0.2 * (1 - d * d) : 0.05 * (1 - (d - 1) / 0.3)); }
    const shade = clamp(0.27 + (h - 1) * 0.95, 0.13, 0.44);
    col.set([shade * 1.08, shade * 0.96, shade * 0.86], i * 3);
    v.multiplyScalar(radius * h); pos.setXYZ(i, v.x, v.y * 0.88, v.z);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, flatShading: true }));
}

function phaeton(at) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(1100, 90, 8));
  const a = rock(2.15, 99); a.position.y = -0.35; scene.add(a);
  const key = new THREE.DirectionalLight(0xfff1dd, 4.2); key.position.set(-6, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a50, 1.1); rim.position.set(7, -2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x405080, 0.5));
  return {
    scene, camera: cam,
    update(t, p) { a.rotation.set(0.3, t * 0.38 + 0.6, 0.12); cam.position.z = 17 - easeOut(p) * 4.4; },
    overlay(g, t) {
      tag(g, 'ICI, C’EST UN ASTÉROÏDE', 380, t - at[1]);
      const a1 = clamp((t - at[2]) / 0.35);
      text(g, 'PHAÉTON', W / 2, 520, { size: 130, weight: 900, alpha: a1, spacing: 6 });
      text(g, 'découvert en 1983', W / 2, 615, { size: 46, weight: 600, color: C.yellow, alpha: a1 });
    },
  };
}

function orbite(at) {
  const scene = new THREE.Scene(), cam = camera(45, 20);
  scene.add(stars(900, 120, 13));
  const sys = new THREE.Group(); sys.rotation.x = -0.62; sys.position.set(-0.45, 0.5, 0); sys.scale.setScalar(0.84); scene.add(sys);
  sys.add(glow(0xffb347, 5.5), glow(0xfff2c0, 2));
  const ring = (pts, color, opacity, thick) => { const c = new THREE.CatmullRomCurve3(pts, true); return new THREE.Mesh(new THREE.TubeGeometry(c, 300, thick, 6, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity })); };
  const RE = 4.1; // orbite de la Terre
  sys.add(ring(Array.from({ length: 90 }, (_, i) => new THREE.Vector3(Math.cos(i / 90 * 6.2832) * RE, Math.sin(i / 90 * 6.2832) * RE, 0)), 0x3f8cff, 0.75, 0.035));
  // orbite très allongée, type Phaéton, foyer au Soleil
  const a = 5.2, e = 0.87, tilt = 1.15;
  const orbit = (E, jitter = 0) => { const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E) * 1.35; const c = Math.cos(tilt), s = Math.sin(tilt); return new THREE.Vector3(-(x * c - y * s) + jitter, -(x * s + y * c), 0); };
  const R = rng(31), N = 2600, pos = new Float32Array(N * 3), seeds = Array.from({ length: N }, () => ({ E: R() * 6.2832, dx: (R() - 0.5) * (R()) * 1.1, dy: (R() - 0.5) * R() * 1.1, dz: (R() - 0.5) * 0.5 }));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sys.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: glow(0xffffff, 1).material.map, color: 0xffc27a, size: 0.17, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  // point de croisement entre les deux orbites
  let best = null; for (let i = 0; i < 2000; i++) { const p = orbit(i / 2000 * 6.2832); const d = Math.abs(p.length() - RE); if (p.x > 0 && (!best || d < best.d)) best = { d, ang: Math.atan2(p.y, p.x) }; }
  const earth = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), new THREE.MeshBasicMaterial({ map: day() })); const halo = glow(0x4aa8ff, 1.9, 0.8); sys.add(earth, halo);
  const flash = glow(0xffffff, 1, 0); sys.add(flash);
  return {
    scene, camera: cam,
    update(t) {
      seeds.forEach((s, i) => { const p = orbit(s.E + t * 0.12); pos.set([p.x + s.dx, p.y + s.dy, s.dz], i * 3); }); geo.attributes.position.needsUpdate = true;
      const arrive = at[2], ang = best.ang - (arrive - t) * 0.55;
      earth.position.set(Math.cos(ang) * RE, Math.sin(ang) * RE, 0.15); halo.position.copy(earth.position); earth.rotation.set(1.57, t, 0);
      flash.position.copy(earth.position); const f = t - arrive; flash.material.opacity = f > 0 ? clamp(1 - f / 0.9) : 0; flash.scale.setScalar(1 + f * 6);
    },
    overlay(g, t) { tag(g, 'MI-DÉCEMBRE : ON TRAVERSE', 380, t - at[1], C.yellow); },
  };
}

function vitesse(at) {
  const scene = new THREE.Scene(), cam = camera(45, 14);
  scene.add(stars(900, 90, 17));
  const earth = new THREE.Mesh(new THREE.SphereGeometry(7, 128, 96), new THREE.MeshStandardMaterial({ map: day(), roughness: 1 }));
  earth.position.set(2.6, -7.6, -3); earth.rotation.set(0.5, -1.7, 0.2);
  const air = atmosphere(7.12, 0x57b4ff, 3, 1.8); air.position.copy(earth.position); scene.add(earth, air);
  const sun = new THREE.DirectionalLight(0xffffff, 2.8); sun.position.set(-5, 6, 5); scene.add(sun, new THREE.AmbientLight(0x223055, 0.9));
  const R = rng(41);
  const grains = Array.from({ length: 16 }, () => {
    const s = streak(R() > 0.5 ? 0xffb35c : 0xfff0cf, 0.2 + R() * 0.25); scene.add(s);
    const th = 1.35 + R() * 1.25; // point d'impact sur le haut du globe
    return { s, ix: 2.6 + Math.cos(th) * 7.55, iy: -7.6 + Math.sin(th) * 7.55, off: R() * 1.3 };
  });
  const ang = Math.atan2(-1, 0.75);
  return {
    scene, camera: cam,
    update(t) {
      earth.rotation.y = -1.7 + t * 0.03;
      grains.forEach((m) => {
        const u = ((t + m.off) % 1.3) / 0.8; if (u > 1) { m.s.visible = false; return; }
        const d = (1 - u) * 6;
        placeStreak(m.s, m.ix - Math.cos(ang) * d, m.iy - Math.sin(ang) * d, 4.2, ang, 2.6 * (1 - u * 0.5), u < 0.85 ? Math.min(1, u * 3) : (1 - u) / 0.15);
      });
    },
    overlay(g, t) {
      const k = easeOut((t - at[2]) / 1.2), a = clamp((t - at[2]) / 0.25);
      text(g, '≈ ' + Math.round(35 * k), W / 2, 460, { size: 220, weight: 900, color: C.yellow, alpha: a });
      text(g, 'km par seconde', W / 2, 610, { size: 58, weight: 800, alpha: a });
    },
  };
}

function compte(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1900, 90, 23));
  const rain = shower(scene, { n: 55, radiant: [0, 2.6], seed: 51, period: 1.4, speed: 12, length: 2.8, width: 0.2 });
  const core = glow(0x9db8ff, 2.6, 0.7); core.position.set(0, 2.6, 0); scene.add(core);
  return {
    scene, camera: cam,
    update(t) { rain(t + 1); cam.position.z = 15 - t * 0.25; },
    overlay(g, t) {
      if (t < at[1]) return;
      const n = Math.round(150 * easeOut((t - at[1] + 0.15) / 1.2));
      text(g, String(n), W / 2, 560, { size: 300, weight: 900 });
      text(g, 'par heure, maximum', W / 2, 745, { size: 56, weight: 800, color: C.yellow });
      text(g, 'théorique : ciel parfait', W / 2, 822, { size: 38, weight: 600, color: C.grey });
    },
  };
}

function observer(at) {
  const scene = new THREE.Scene(), cam = camera(50, 14);
  scene.add(stars(1500, 90, 29));
  // Gémeaux : positions réelles (ascension droite en heures, déclinaison en degrés)
  const S = { castor: [7.576, 31.89], pollux: [7.755, 28.03], alhena: [6.629, 16.40], wasat: [7.335, 21.98], mebsuta: [6.732, 25.13], tejat: [6.383, 22.51], propus: [6.248, 22.51], mekbuda: [7.068, 20.57] };
  const P = {}; for (const [k, [ra, dec]] of Object.entries(S)) P[k] = new THREE.Vector3(-(ra - 7.0) * 15 * 0.9 * 0.25, (dec - 24) * 0.23 + 2.0, 0);
  for (const [k, p] of Object.entries(P)) { const big = k === 'castor' || k === 'pollux'; const s = glow(big ? 0xffffff : 0xbcd2ff, big ? 0.9 : 0.55); s.position.copy(p); scene.add(s); }
  const lines = [['castor', 'mebsuta'], ['mebsuta', 'tejat'], ['tejat', 'propus'], ['pollux', 'wasat'], ['wasat', 'mekbuda'], ['mekbuda', 'alhena'], ['castor', 'pollux']];
  for (const [a, b] of lines) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([P[a], P[b]]), new THREE.LineBasicMaterial({ color: 0x6c8cd9, transparent: true, opacity: 0.8 })));
  const rain = shower(scene, { n: 14, radiant: [P.castor.x, P.castor.y], seed: 61, period: 2.4, speed: 8, length: 2.2, width: 0.16 });
  const hill = (base, amp, color, z, ph) => { const sh = new THREE.Shape(); sh.moveTo(-8, -12); for (let x = -8; x <= 8; x += 0.2) sh.lineTo(x, base + Math.sin(x * 0.5 + ph) * amp + Math.sin(x * 1.3 + ph) * amp * 0.25); sh.lineTo(8, -12); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color, toneMapped: false })); m.position.z = z; scene.add(m); };
  hill(-3.4, 0.6, 0x1c2a5e, 0.1, 1); hill(-4.7, 0.45, 0x0d1536, 0.2, 3.4);
  const items = [['Loin des lumières', at[1]], ['Sans jumelles', at[2]], ['15 min pour tes yeux', at[4]]];
  return {
    scene, camera: cam,
    update(t) { rain(t + 0.5); },
    overlay(g, t) {
      tag(g, 'NUIT DU 13 AU 14 DÉCEMBRE', 330, t, C.yellow);
      items.forEach(([label, from], i) => {
        const k = back((t - from) / 0.4); if (t < from) return;
        const y = 960 + i * 108; g.save(); g.translate((1 - k) * -700, 0);
        pill(g, 150, y, 780, 90, 'rgba(12,17,42,.88)', 24);
        g.strokeStyle = C.yellow; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(196, y + 47); g.lineTo(214, y + 63); g.lineTo(244, y + 29); g.stroke();
        text(g, label, 282, y + 48, { size: 46, align: 'left', shadow: false }); g.restore();
      });
    },
  };
}

export const scenes = { hook, comete, phaeton, orbite, vitesse, compte, observer, cta: outro };
