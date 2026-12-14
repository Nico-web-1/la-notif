// Vidéo de démonstration du studio 3D (non publiée) : prix des smartphones 2027 (prévision IDC).
import { THREE, shot, model, surface, mat, mesh, slab, sign, floor, mirrorFloor, dust, canvasTexture, ramp, inOut, clamp, lerp, back, rng } from '/engine/studio/index.js';
import { phone, explodedPhone, serverRack, chip as ramChip, miniPhones, wallpaper } from '/engine/studio/devices.js';

const RED = '#ff4d3d', YELLOW = '#ffd54a';

// piles de pièces qui montent : [x, z] de chaque pile
function coinPiles(spots, n, start, step) {
  const R = rng(52), gold = mat.metal('#f2b93b', 0.26), disc = new THREE.CylinderGeometry(0.014, 0.014, 0.0032, 40), g = new THREE.Group();
  const list = Array.from({ length: n }, (_, i) => {
    const [x, z] = spots[i % spots.length], m = mesh(disc, gold); g.add(m);
    return { m, x: x + (R() - 0.5) * 0.004, z: z + (R() - 0.5) * 0.004, y: 0.0017 + Math.floor(i / spots.length) * 0.0033, born: start + i * step, spin: (R() - 0.5) * 7 };
  });
  g.userData.tick = (t) => list.forEach((c) => { const u = clamp((t - c.born) / 0.4); c.m.visible = u > 0; c.m.position.set(c.x, c.y + (1 - u * u) * 0.3, c.z); c.m.rotation.set((1 - u) * c.spin, 0, (1 - u) * c.spin * 0.6); });
  return g;
}

// écran : une courbe de prix qui grimpe
const priceScreen = (g, t) => {
  wallpaper(g, ['#0a0f2e', '#1b2a7a', '#5a1f7a']);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 40px M'; g.fillText('PRIX DES SMARTPHONES', 270, 220);
  const k = clamp((t - 0.3) / 1.8), pts = [[60, 780], [150, 740], [230, 755], [310, 650], [390, 590], [480, 390]];
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; for (let y = 400; y <= 800; y += 100) { g.beginPath(); g.moveTo(50, y); g.lineTo(490, y); g.stroke(); }
  g.strokeStyle = '#ff7a45'; g.lineWidth = 14; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
  const n = k * (pts.length - 1); for (let i = 1; i <= Math.ceil(n); i++) { const u = Math.min(1, n - i + 1); g.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); }
  g.stroke(); g.font = '900 120px M'; g.fillStyle = '#ff7a45'; g.fillText('↗', 270, 960);
};

function arrowUp(color) {
  const s = new THREE.Shape(); [[-0.012, 0], [0.012, 0], [0.012, 0.055], [0.028, 0.055], [0, 0.09], [-0.028, 0.055], [-0.012, 0.055]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3 }); g.translate(0, 0, -0.006);
  return mesh(g, new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.14, roughness: 0.25, clearcoat: 1 }));
}

export const scenes = {
  // 1. Accroche : le téléphone tourne et se présente, gros plan produit.
  hook: async () => {
    const s = await shot({ hdri: 'studio_small_08', env: 0.55, bg: ['#04050a', '#0d1022', 'rgba(255,110,40,.20)'], size: 0.3, transition: 'cut', dof: 0.7,
      sun: { pos: [0.8, 1.4, 1], color: '#ffe4cc', intensity: 2 }, rim: { pos: [-1, 0.5, -0.8], color: '#ff6a2a', intensity: 4 } });
    const p = phone({ color: '#c46a3c', screen: priceScreen }), d = dust({ box: [0.7, 0.6, 0.5], at: [0, 0.2, -0.1], size: 0.005, color: '#ffc9a0' });
    const coins = coinPiles([[-0.062, 0.03], [0.064, 0.015], [0.082, -0.03], [-0.084, -0.02]], 44, 0.7, 0.045);
    s.add(p, coins, mirrorFloor({ size: 6, tint: '#06060c', reflect: 0.28 }), d);
    s.on((t) => coins.userData.tick(t));
    s.on((t) => { p.position.set(0, 0.084 + Math.sin(t * 2) * 0.002, 0); p.rotation.y = lerp(Math.PI * 1.15, -0.28, inOut(t / 1.7)) + t * 0.04; p.userData.tick(t); d.userData.update(t); });
    s.cam([{ k: 0, pos: [-0.16, 0.06, 0.42], look: [0, 0.11, 0], roll: -0.12 }, { k: 0.55, pos: [0.02, 0.15, 0.66], look: [0, 0.098, 0] }, { k: 1, pos: [0.07, 0.17, 0.6], look: [0, 0.096, 0] }]);
    return s;
  },

  // 2. Le prix : la fiche IDC sur la table, puis une grande étiquette de prix qui tombe au bout de son fil.
  prix: async (at) => {
    const s = await shot({ hdri: 'brown_photostudio_02', env: 0.6, bg: 'hdri', bgBlur: 0.45, bgIntensity: 0.22, size: 0.6, transition: 'whip', accent: YELLOW, lift: 310,
      sun: { pos: [-1, 1.6, 0.9], color: '#ffd9b0', intensity: 2.4 } });
    const wood = await surface('wood_table_001', { repeat: 2.5 });
    const p = phone({ color: '#3a3f4b', screen: priceScreen });
    p.rotation.set(-0.12, 0.4, 0); p.position.set(-0.085, 0.081, -0.08);
    const card = sign(0.15, 0.1, (g, t, w, h) => {
      g.fillStyle = '#14245c'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
      g.fillStyle = '#fff'; g.font = '900 130px M'; g.fillText('IDC', w / 2, h * 0.38); g.font = '600 52px M'; g.fillText('Prévision', w / 2, h * 0.58); g.fillStyle = '#ffd54a'; g.font = '900 140px M'; g.fillText('2027', w / 2, h * 0.9);
    }, { color: '#2a3b7a', roughness: 0.8 });
    card.position.set(0.035, 0.052, 0.1); card.rotation.set(-0.18, -0.25, 0);
    // étiquette de prix : carton, œillet et fil ; l'autocollant de hausse vient s'y coller
    const tag = new THREE.Group(), body = sign(0.17, 0.104, (g, t, w, h) => {
      g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#10142a'; g.font = '900 190px M'; g.fillText('682 $', w / 2, h * 0.62);
      g.font = '600 44px M'; g.fillStyle = '#6a6f80'; g.fillText('smartphone · moyenne 2027', w / 2, h * 0.84, w * 0.86);
    }, { color: '#e8dcc2', roughness: 0.75, depth: 0.004 });
    const eye = mesh(new THREE.TorusGeometry(0.006, 0.0016, 10, 30), mat.metal('#d9b25c', 0.3), [0, 0.04, 0.0035]);
    const wire = mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.5, 8), mat.matte('#d8cfc0', 0.6), [0, 0.29, 0.002]);
    body.position.y = -0.04; eye.position.y -= 0.04; wire.position.y -= 0.04; tag.add(body, eye, wire);
    const sticker = sign(0.068, 0.034, (g, t, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 170px M'; g.fillText('+16 %', w / 2, h * 0.7); }, { color: RED, depth: 0.003 });
    sticker.position.set(0.05, -0.104, 0.009); sticker.rotation.z = -0.14; tag.add(sticker);
    const arrow = arrowUp(RED); arrow.position.set(0.125, 0, -0.04); arrow.rotation.y = -0.25;
    const coins = coinPiles([[-0.092, 0.07], [-0.062, 0.11], [0.072, 0.09], [0.1, 0.05]], 48, at[2] + 0.3, 0.08);
    s.add(floor(wood), p, card, tag, arrow, coins);
    s.on((t) => {
      p.userData.tick(t + 2); coins.userData.tick(t);
      const out = ramp(t, at[2] - 0.2, 0.5, inOut);
      card.position.x = 0.035 + out * 0.5; p.position.x = -0.085 - out * 0.5; card.visible = p.visible = out < 0.99;
      const drop = back(ramp(t, at[2], 0.8, (x) => x));
      tag.visible = t > at[2]; tag.position.set(0, lerp(0.5, 0.168, drop), 0.05);
      tag.rotation.z = Math.sin((t - at[2]) * 4.2) * 0.14 * Math.exp(-(t - at[2]) * 0.55) + Math.sin(t * 1.3) * 0.012; tag.rotation.y = Math.sin(t * 0.9) * 0.16;
      const stick = ramp(t, at[3], 0.3, (x) => x); sticker.visible = stick > 0; sticker.scale.setScalar(1 + (1 - stick) * 2);
      const a = back(ramp(t, at[3], 0.5, (x) => x)); arrow.visible = t > at[3]; arrow.scale.setScalar(Math.max(a, 1e-4) * 1.15); arrow.position.y = 0.02 + Math.sin(t * 5) * 0.004;
    });
    const k = (x) => x / 7.9;
    s.cam([{ k: 0, pos: [0.26, 0.21, 0.86], look: [-0.012, 0.07, 0.04], fov: 30 }, { k: k(at[2] - 0.35), pos: [0.08, 0.2, 0.84], look: [-0.012, 0.075, 0.04] },
      { k: k(at[2] + 0.8), pos: [-0.24, 0.25, 0.96], look: [0, 0.1, 0.02] }, { k: 1, pos: [0.22, 0.2, 0.86], look: [0, 0.1, 0.02], ease: (x) => x }]);
    return s;
  },

  // 3. Infographie physique : un téléphone posé = 10 millions. 53 contre 18.
  duel: async (at) => {
    const s = await shot({ hdri: 'studio_small_09', env: 0.5, bg: ['#0a0d1c', '#05060d', 'rgba(70,110,255,.22)'], size: 0.5, transition: 'zoom', dof: 0.8, lift: 130,
      sun: { pos: [0.7, 1.8, 0.8], color: '#ffffff', intensity: 2.4 } });
    const A = miniPhones(53, '#ffab2e'), B = miniPhones(18, '#ff4d5e'), R = rng(8);
    const jitter = Array.from({ length: 53 }, () => [(R() - 0.5) * 0.005, (R() - 0.5) * 0.14, (R() - 0.5) * 0.005]);
    const stack = (group, n, x, start, dur, t) => {
      for (let i = 0; i < n; i++) {
        const born = start + (i / n) * dur, u = clamp((t - born) / 0.32), [jx, jr, jz] = jitter[i];
        const col = i % 2 ? 1 : -1, y = 0.085 + Math.floor(i / 2) * 0.0092 + (1 - u * u) * 0.38;
        group.userData.set(i, [x + col * 0.04 + jx, y, jz], jr, u > 0 ? 1 : 0, -Math.PI / 2);
      }
    };
    const plinth = (x, color) => { const m = mesh(new THREE.CylinderGeometry(0.115, 0.122, 0.016, 64), mat.metal('#232838', 0.3), [x, 0.072, 0]); const ring = mesh(new THREE.TorusGeometry(0.117, 0.0022, 8, 90), mat.light(color, 2.2), [x, 0.08, 0], false); ring.rotation.x = Math.PI / 2; const foot = mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.064, 64), mat.metal('#161a28', 0.35), [x, 0.032, 0]); return [foot, m, ring]; };
    // un afficheur suspendu au-dessus de chaque pile, qui descend quand elle commence à monter
    const board = (x, total, t0, dur, year, color) => {
      const b = sign(0.17, 0.076, (g, t, w, h) => {
        g.fillStyle = '#070a14'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
        const n = Math.round(total * clamp((t - t0) / dur));
        g.fillStyle = color; g.font = '900 140px M'; g.fillText(t > t0 ? `${n} M` : '—', w / 2, h * 0.58); g.fillStyle = '#c9d1ea'; g.font = '800 54px M'; g.fillText(year, w / 2, h * 0.88);
      }, { lit: 1.15, depth: 0.008, wires: 0.6 });
      b.userData.drop = (t) => { b.visible = t > t0 - 0.35; b.position.set(x * 0.84, lerp(0.75, 0.39, back(ramp(t, t0 - 0.35, 0.6, (v) => v))), 0.1); b.userData.tick(t); }; // devant les téléphones qui tombent
      return b;
    };
    const boards = [board(-0.125, 533, at[1], at[3] - at[1] - 0.2, '2025', '#ffb648'), board(0.125, 180, at[4] + 0.3, 1.6, '2027 (prévu)', '#ff6b78')];
    s.add(A, B, ...boards, ...plinth(-0.125, '#ffab2e'), ...plinth(0.125, '#ff4d5e'), mirrorFloor({ size: 6, tint: '#05070f', reflect: 0.2 }));
    s.on((t) => { stack(A, 53, -0.125, at[1], at[3] - at[1] - 0.2, t); stack(B, 18, 0.125, at[4] + 0.3, 1.6, t); boards.forEach((b) => b.userData.drop(t)); });
    const k = (x) => x / 10.57;
    s.cam([{ k: 0, pos: [-0.4, 0.3, 1.12], look: [-0.025, 0.12, 0], fov: 34 }, { k: k(at[1] + 1), pos: [-0.32, 0.43, 1.42], look: [-0.03, 0.17, 0] },
      { k: k(at[4]), pos: [-0.1, 0.48, 1.52], look: [0, 0.175, 0] }, { k: 1, pos: [0.26, 0.46, 1.44], look: [0, 0.172, 0] }]);
    return s;
  },

  // 4. La cause : le téléphone démonté dans une allée de serveurs, la mémoire s'envole vers les baies.
  cause: async (at) => {
    const s = await shot({ hdri: 'studio_small_08', env: 0.55, bg: ['#02040c', '#060a1a', 'rgba(40,120,255,.30)'], size: 2.2, transition: 'flash', accent: YELLOW,
      lift: 140,
      sun: { pos: [0.5, 1.6, 1], color: '#cfe0ff', intensity: 1.8 }, rim: { pos: [-1, 0.6, -1], color: '#2f7bff', intensity: 3 }, bloom: [0.55, 0.5, 0.8], fog: ['#040817', 5, 17] });
    const p = explodedPhone({ color: '#8d93a3', colors: ['#10205e', '#2e62d9', '#19c3c9'] }); p.scale.setScalar(9); p.position.set(0, 1.15, 0);
    s.add(p, mirrorFloor({ size: 30, tint: '#03050d', reflect: 0.3 }));
    const racks = [];
    for (let i = 0; i < 7; i++) for (const side of [-1, 1]) { const r = serverRack({ seed: i * 2 + side + 3 }); r.position.set(side * 1.12, 0, -1.2 - i * 0.85); r.rotation.y = -side * Math.PI / 2 * 0.86; s.add(r); racks.push(r); }
    for (let i = -2; i <= 2; i++) { const r = serverRack({ seed: 40 + i }); r.position.set(i * 0.7, 0, -7.4); s.add(r); racks.push(r); }
    const ai = sign(0.95, 0.3, (g, t, w, h) => { g.fillStyle = '#04102e'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#8fc4ff'; g.font = '900 112px M'; g.fillText('SERVEURS IA', w / 2, h * 0.68, w * 0.9); }, { lit: 1.3, depth: 0.05, wires: 1.5 });
    ai.position.set(-0.4, 2.2, -2.2); s.add(ai);
    const flying = Array.from({ length: 34 }, (_, i) => { const c = ramChip('RAM', { glowColor: '#ffb020' }); s.add(c); return c; });
    const R = rng(31), paths = flying.map((_, i) => ({ born: at[2] - 0.15 + i * 0.07, side: i % 2 ? 1 : -1, y: 0.45 + R() * 0.9, z: -1.5 - R() * 4, spin: 4 + R() * 6 }));
    s.on((t) => {
      p.userData.explode(inOut((t - 0.1) / 1.1)); p.rotation.y = -0.75 + t * 0.07; p.userData.tick(t); racks.forEach((r) => r.userData.tick(t));
      const from = p.userData.memory.getWorldPosition(new THREE.Vector3());
      flying.forEach((c, i) => {
        const m = paths[i], u = (t - m.born) / 1.3; c.visible = u > 0 && u < 1; if (!c.visible) return;
        const e = inOut(u); c.position.set(lerp(from.x, m.side * 0.62, e), lerp(from.y, m.y, e) + Math.sin(Math.PI * e) * 0.18, lerp(from.z + 0.05, m.z, e));
        c.scale.setScalar(9 * (1 - e * 0.35)); c.rotation.set(t * m.spin * 0.3, t * m.spin * 0.4, i);
      });
    });
    const k = (x) => x / 4.3;
    s.cam([{ k: 0, pos: [1.9, 1.45, 4.9], look: [0, 1.12, 0], fov: 34 }, { k: k(at[2]), pos: [1.35, 1.55, 5.3], look: [0, 1.18, 0] }, { k: 1, pos: [0.2, 2.1, 7.4], look: [0, 1.15, -1.5], fov: 36 }], { tremble: 0.0015 });
    return s;
  },

  // 5. Les marques : quatre appareils sur socle, les flèches de prix montent.
  marques: async (at) => {
    const s = await shot({ hdri: 'studio_small_03', env: 0.45, bg: ['#3a0d18', '#10040a', 'rgba(255,90,60,.34)'], size: 0.45, transition: 'whip', accent: YELLOW, dof: 0.45, bloom: [0.2, 0.4, 0.92],
      sun: { pos: [-0.8, 1.6, 1], color: '#fff4e6', intensity: 2.1 }, rim: { pos: [1.2, 0.7, -0.8], color: '#ff5a5a', intensity: 3 } });
    const spots = [[-0.072, 0.045, 0.05, '#2b2f3a', ['#111a44', '#3b6cff']], [0.072, 0.025, 0.08, '#c8b6a0', ['#3a1d10', '#ff8a3a']], [-0.085, 0.095, -0.14, '#31506b', ['#06352c', '#25c58a']], [0.085, 0.08, -0.12, '#7a4a78', ['#2b0f3d', '#e04fb0']]];
    const items = spots.map(([x, h, z, color, colors], i) => {
      const stand = mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 64), mat.metal('#3a2a32', 0.3), [x, h / 2, z]);
      const p = phone({ color, colors }); p.position.set(x, h + 0.081, z); const a = arrowUp(RED); a.position.set(x, h + 0.175, z); s.add(stand, p, a); return { p, a, h, i };
    });
    const rate = sign(0.19, 0.068, (g, t, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 108px M'; g.fillText('+10 à 30 %', w / 2, h * 0.66); }, { color: RED, depth: 0.014, wires: 0.6 });
    s.add(rate);
    s.on((t) => { const u = back(ramp(t, at[3] - 0.2, 0.55, (x) => x)); rate.visible = t > at[3] - 0.2; rate.position.set(0, lerp(0.7, 0.37, u), 0); });
    s.add(mirrorFloor({ size: 6, tint: '#14060b', reflect: 0.25 }));
    s.on((t) => items.forEach(({ p, a, h, i }) => {
      p.rotation.y = Math.sin(t * 0.9 + i) * 0.3; const u = ramp(t, at[2] + i * 0.14, 0.55, (x) => x);
      a.visible = u > 0; a.scale.setScalar(Math.max(back(u), 1e-4) * 0.8); a.position.y = h + 0.17 + u * 0.012 + Math.sin(t * 4 + i) * 0.003;
    }));
    s.cam([{ k: 0, pos: [-0.45, 0.2, 0.75], look: [-0.02, 0.2, 0], fov: 30 }, { k: 0.6, pos: [-0.05, 0.33, 1.34], look: [0, 0.22, 0] }, { k: 1, pos: [0.17, 0.31, 1.3], look: [0, 0.22, 0] }]);
    return s;
  },

  // 6. Pas de répit : un calendrier qui s'effeuille jusqu'à mi-2028, sur un bureau de nuit.
  repit: async (at) => {
    const s = await shot({ hdri: 'shanghai_bund', env: 0.45, bg: 'hdri', bgBlur: 0.28, bgIntensity: 0.35, size: 0.45, transition: 'zoom',
      sun: { pos: [0.9, 1.3, 1], color: '#ffd2a0', intensity: 2.2 }, rim: { pos: [-1, 0.8, -0.8], color: '#4f86ff', intensity: 2.5 } });
    const wood = await surface('wood_table_001', { repeat: 2.5, color: '#8a7060' });
    const [clock, books] = await Promise.all([model('alarm_clock_01', { at: [-0.092, 0, 0.14], ry: 0.55, height: 0.078 }), model('book_encyclopedia_set_01', { at: [0.2, 0, -0.34], ry: -0.4, scale: 0.7 })]);
    const sheet = (month, year, hot) => new THREE.MeshStandardMaterial({ roughness: 0.75, map: canvasTexture(500, 560, (g) => {
      g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, 500, 560); g.fillStyle = hot ? RED : '#1f2a52'; g.fillRect(0, 0, 500, 130); g.textAlign = 'center';
      g.fillStyle = '#fff'; g.font = '900 68px M'; g.fillText(month, 250, 92); g.fillStyle = hot ? RED : '#10142a'; g.font = '900 170px M'; g.fillText(year, 250, 400); }) });
    const pages = [['DÉC.', '2026'], ['JUIN', '2027'], ['DÉC.', '2027'], ['MI', '2028', true]].map(([m, y, hot], i) => {
      const geo = new THREE.PlaneGeometry(0.135, 0.152); geo.translate(0, -0.076, 0);
      const page = mesh(geo, sheet(m, y, hot), [0.04, 0.17, 0.06 - i * 0.0012]); page.add(mesh(geo, new THREE.MeshStandardMaterial({ color: '#e9e4d8', roughness: 0.8, side: THREE.BackSide }))); s.add(page); return page;
    });
    const bar = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.155, 20), mat.metal('#c9a55a', 0.3), [0.04, 0.171, 0.06]); bar.rotation.z = Math.PI / 2;
    const back3 = mesh(slab(0.15, 0.185, 0.008, 0.008), mat.matte('#2a2320', 0.7), [0.04, 0.094, 0.047]);
    s.add(floor(wood), clock, books, bar, back3);
    s.on((t) => pages.forEach((page, i) => {
      if (i === 3) return; const u = clamp((t - (0.35 + i * 0.5)) / 0.55);
      page.rotation.x = -inOut(u) * 2.6; page.position.y = 0.17 - 0.02 * Math.max(0, u - 0.7); page.visible = u < 0.98;
    }));
    s.cam([{ k: 0, pos: [-0.3, 0.23, 0.82], look: [0.01, 0.11, 0.02], fov: 30 }, { k: 0.45, pos: [-0.02, 0.22, 0.76], look: [0.025, 0.112, 0.04] }, { k: 1, pos: [0.16, 0.18, 0.66], look: [0.035, 0.108, 0.05] }]);
    return s;
  },

  // 7. Fin : la ville la nuit, le téléphone affiche l'abonnement.
  cta: async (at) => {
    const s = await shot({ hdri: 'shanghai_bund', env: 0.22, envRotation: 2.2, bg: 'hdri', bgBlur: 0.22, bgIntensity: 0.11, size: 0.3, transition: 'fondu', dof: 0.8, bloom: [0.18, 0.35, 0.95],
      sun: { pos: [0.6, 1.2, 1], color: '#ffe0c0', intensity: 1.6 }, rim: { pos: [-1, 0.5, -0.8], color: '#ff5a46', intensity: 3 } });
    const card = (g, t) => {
      wallpaper(g, ['#060918', '#111a44', '#2a1640']); g.textAlign = 'center';
      const k = back(clamp((t - 0.2) / 0.5)), ring = Math.sin(t * 17) * 0.25 * clamp(1.4 - t);
      g.save(); g.translate(270, 250); g.rotate(ring); g.scale(k * 1.5, k * 1.5);
      g.fillStyle = RED; g.beginPath(); g.roundRect(-60, -60, 120, 120, 30); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-32, 20); g.quadraticCurveTo(-22, 10, -22, -8); g.bezierCurveTo(-22, -42, 22, -42, 22, -8); g.quadraticCurveTo(22, 10, 32, 20); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 26, 10, 0, Math.PI); g.fill(); g.restore();
      g.fillStyle = '#fff'; g.font = '900 78px M'; g.fillText('La Notif', 270, 440); g.fillStyle = '#9aa3bd'; g.font = '600 34px M'; g.fillText('tech & sciences', 270, 495);
      const done = t > 1.5; g.fillStyle = done ? '#2a3050' : RED; g.beginPath(); g.roundRect(110, 545, 320, 110, 55); g.fill(); g.fillStyle = '#fff'; g.font = '900 44px M'; g.fillText(done ? '✓ Abonné' : 'S’abonner', 270, 615);
    };
    const p = phone({ color: '#20242f', screen: card }); p.position.set(0, 0.083, 0);
    const d = dust({ box: [0.6, 0.5, 0.4], at: [0, 0.18, -0.12], size: 0.006, color: '#ffd0b0' });
    s.add(p, mirrorFloor({ size: 4, tint: '#05060c', reflect: 0.35 }), d);
    s.on((t) => { p.userData.tick(t); p.rotation.y = lerp(0.6, -0.12, inOut(t / 2.2)); d.userData.update(t); });
    s.cam([{ k: 0, pos: [0.18, 0.2, 0.7], look: [0, 0.12, 0] }, { k: 1, pos: [-0.02, 0.13, 0.52], look: [0, 0.112, 0] }]);
    return s;
  },
};
