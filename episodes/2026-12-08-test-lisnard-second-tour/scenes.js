// Test compte politique : un sondage place Lisnard au second tour (Ifop-Fiducial, 27-30 nov. 2026). Aucun crédit à l'écran.
import { THREE, W, H, C, rng, clamp, easeOut, back, pending, glow, stars, camera as cam3, text, pill, tag, bell } from '/engine/kit.js';
import { froisse } from '/engine/papier.js';

// ---- portraits détourés (banque du dépôt) : une texture par personne, partagée ----
const ASPECT = { lisnard: 900 / 728, 'le-pen': 900 / 682, melenchon: 900 / 691, philippe: 900 / 687, attal: 900 / 681, glucksmann: 900 / 742 };
const loader = new THREE.TextureLoader(), TX = {};
for (const n of Object.keys(ASPECT)) {
  pending.push(new Promise((ok, ko) => { TX[n] = loader.load(`/engine/banque/politiques/${n}.png`, ok, undefined, () => ko(new Error('portrait introuvable : ' + n))); }));
  TX[n].colorSpace = THREE.SRGBColorSpace; TX[n].anisotropy = 8;
}
function portrait(name, width) { // origine = pied de l'image, au centre
  const h = width * ASPECT[name], geo = new THREE.PlaneGeometry(width, h); geo.translate(0, h / 2, 0);
  const mat = (color, opacity) => new THREE.MeshBasicMaterial({ map: TX[name], color, transparent: true, opacity, toneMapped: false, depthWrite: false });
  const g = new THREE.Group(), shade = new THREE.Mesh(geo, mat(0x000000, 0.38)), main = new THREE.Mesh(geo, mat(0xffffff, 1));
  shade.position.set(width * 0.035, -width * 0.04, -1); g.add(shade, main); g.userData = { h, shade, main }; return g;
}
const place = (p, cx, foot, s = 1, rot = 0, alpha = 1) => {
  p.position.set(cx - W / 2, H / 2 - foot, 0); p.scale.setScalar(Math.max(1e-4, s)); p.rotation.z = rot; p.visible = s > 0.002 && alpha > 0.002;
  p.userData.main.material.opacity = alpha; p.userData.shade.material.opacity = 0.38 * alpha;
};
const fmt = (v) => String(v).replace('.', ',');

// ---- décor : même dégradé que le papier froissé, quelques particules ----
function backdrop() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 512;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512);
  l.addColorStop(0, '#121e4a'); l.addColorStop(1, '#080a18'); g.fillStyle = l; g.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function base(seed) {
  const scene = new THREE.Scene(); scene.background = backdrop();
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000); cam.position.z = 10;
  const R = rng(seed), n = 110, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (R() - 0.5) * W; pos[i * 3 + 1] = (R() - 0.5) * H; pos[i * 3 + 2] = -50; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9fb4ff, size: 4, transparent: true, opacity: 0.32, depthWrite: false, sizeAttenuation: false }));
  scene.add(pts);
  return { scene, cam, drift: (t) => pts.position.set(Math.sin(t * 0.4) * 16, Math.cos(t * 0.33) * 12, 0) };
}
const BLUE = '#3b6cf0', RED = '#ff4d3d', INK = '#0b1030';

// 1. accroche : Lisnard sort d'une boule de papier
function hook(at) {
  const f = froisse('/engine/banque/politiques/lisnard.png', { width: 780, top: 280 });
  return { ...f, overlay(g, t, d) { f.overlay(g, t, d); tag(g, 'PRÉSIDENTIELLE 2027', 215, t - 0.3, C.yellow); } };
}

// 2. Ifop : trois barres, chaque personnage monte avec sa barre
function ifop(at) {
  const { scene, cam, drift } = base(11);
  const cols = [{ n: 'le-pen', v: 34, c: BLUE, x: 190, k: 3, nom: 'LE PEN', ink: '#fff' }, { n: 'lisnard', v: 22, c: C.yellow, x: 540, k: 4, nom: 'LISNARD', ink: INK }, { n: 'melenchon', v: 20, c: RED, x: 890, k: 5, nom: 'MÉLENCHON', ink: '#fff' }];
  const foot0 = 1130, MAXH = 440, BW = 250;
  cols.forEach((c, i) => { c.p = portrait(c.n, 270); c.t0 = 0.15 + i * 0.15; scene.add(c.p); });
  const prog = (c, t) => easeOut((t - at[c.k]) / 0.6);
  return {
    scene, camera: cam,
    update(t) { drift(t); cols.forEach((c) => place(c.p, c.x, foot0 - prog(c, t) * c.v / 34 * MAXH, back((t - c.t0) / 0.35))); },
    overlay(g, t) {
      tag(g, 'IFOP · 27-30 NOVEMBRE', 250, t - 0.1, C.yellow);
      cols.forEach((c) => {
        const p = prog(c, t), h = p * c.v / 34 * MAXH;
        if (h > 2) { pill(g, c.x - BW / 2, foot0 - h, BW, h, c.c, 30); text(g, Math.round(c.v * p) + ' %', c.x, foot0 - h + 78, { size: 84, weight: 900, color: c.ink, shadow: false, alpha: clamp(p * 3) }); }
        text(g, c.nom, c.x, 1190, { size: 36, weight: 800, color: C.grey, alpha: clamp((t - c.t0) / 0.3) });
      });
    },
  };
}

// 3. second tour : 50/50 qui bascule à 53/47
function duel(at) {
  const { scene, cam, drift } = base(13);
  const L = portrait('le-pen', 440), R = portrait('lisnard', 440), foot = 900, a = at[3];
  scene.add(L, R);
  return {
    scene, camera: cam,
    update(t) {
      drift(t); const kL = easeOut((t - 0.1) / 0.5), kR = easeOut((t - 0.3) / 0.5), bob = Math.sin(t * 2.2) * 0.012;
      place(L, 290 - (1 - kL) * 520, foot, 1, -0.03 * kL + bob); place(R, 790 + (1 - kR) * 520, foot, 1, 0.03 * kR - bob);
    },
    overlay(g, t) {
      tag(g, 'SECOND TOUR · IFOP', 250, t - 0.1, C.yellow);
      text(g, 'VS', W / 2, 640, { size: 110, weight: 900, alpha: clamp((t - 0.5) / 0.3) });
      const p = easeOut((t - a) / 0.6), x0 = 90, tot = 900, w1 = tot * (50 + 3 * p) / 100, y = 970, h = 100, appear = clamp((t - 0.6) / 0.3);
      g.save(); g.globalAlpha = appear;
      pill(g, x0, y, w1 - 4, h, BLUE, 28); pill(g, x0 + w1 + 4, y, tot - w1 - 4, h, C.yellow, 28); g.restore();
      const lab = (v, x, ink) => text(g, t < a ? '?' : Math.round(v) + ' %', x, y + 52, { size: 66, weight: 900, color: ink, shadow: false, alpha: appear });
      lab(50 + 3 * p, x0 + w1 / 2, '#fff'); lab(50 - 3 * p, x0 + w1 + (tot - w1) / 2, INK);
      text(g, 'LE PEN', 290, 1130, { size: 36, weight: 800, color: C.grey, alpha: appear }); text(g, 'LISNARD', 790, 1130, { size: 36, weight: 800, color: C.grey, alpha: appear });
    },
  };
}

// 4. trois instituts : Lisnard troisième partout
function trois(at) {
  const { scene, cam, drift } = base(17);
  const rows = [
    { nom: 'IFOP · 30 NOV.', a: at[1], v: [['le-pen', '34'], ['melenchon', '17'], ['lisnard', '15']] },
    { nom: 'HARRIS · 3 DÉC.', a: at[2], v: [['le-pen', '31'], ['melenchon', '17'], ['lisnard', '16']] },
    { nom: 'IPSOS · 3 DÉC.', a: at[3], v: [['le-pen', '29,5'], ['melenchon', '17,5'], ['lisnard', '13,5']] }];
  const xs = [250, 540, 830], top = (r) => 275 + r * 300, foot = (r) => top(r) + 215;
  const items = [];
  rows.forEach((row, r) => row.v.forEach(([n, val], i) => {
    const it = { n, val, r, i, t0: row.a - 0.05 + i * 0.1, p: portrait(n, 130) }; scene.add(it.p);
    if (n === 'lisnard') { it.gl = glow(0xffd54a, 260, 0.5); it.gl.position.set(xs[i] - W / 2, H / 2 - (foot(r) - 80), -5); scene.add(it.gl); }
    items.push(it);
  }));
  const badge = at[4];
  return {
    scene, camera: cam,
    update(t) { drift(t); items.forEach((it) => { const s = back((t - it.t0) / 0.3); place(it.p, xs[it.i], foot(it.r), s); if (it.gl) it.gl.material.opacity = 0.5 * clamp(s); }); },
    overlay(g, t) {
      rows.forEach((row, r) => {
        text(g, row.nom, W / 2, top(r), { size: 38, weight: 800, color: C.grey, alpha: clamp((t - row.a + 0.05) / 0.25) });
        row.v.forEach(([n, val], i) => text(g, val + ' %', xs[i], foot(r) + 36, { size: 46, weight: 900, color: n === 'lisnard' ? C.yellow : '#fff', alpha: clamp((t - row.a - 0.15 - i * 0.1) / 0.2) }));
        const k = back((t - badge - r * 0.12) / 0.3);
        if (k > 0) { g.save(); g.translate(xs[2] + 76, top(r) + 62); g.scale(k, k); g.fillStyle = C.yellow; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill();
          g.fillStyle = INK; g.font = '900 46px M'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3e', 0, 3); g.restore(); }
      });
    },
  };
}

// 5. la hausse : octobre -> décembre
function hausse(at) {
  const { scene, cam, drift } = base(19);
  const P = portrait('lisnard', 400), foot = 800, x0 = 90, K = 900 / 16, a = at[0], b = at[2];
  scene.add(P);
  const bar = (t, y, lo, hi, t0, col, nom, src) => { // lo = plein, hi = prolongement clair
    const p = easeOut((t - t0) / 0.7);
    return { y, lo, hi, p, col, nom, src };
  };
  return {
    scene, camera: cam,
    update(t) { drift(t); place(P, W / 2, foot, back((t - 0.1) / 0.4), Math.sin(t * 1.6) * 0.01); },
    overlay(g, t) {
      tag(g, 'LISNARD AU PREMIER TOUR', 250, t - 0.1, C.yellow);
      [bar(t, 890, 6.5, 9, a, '#6b7aa8', 'OCTOBRE', 'Ipsos 6,5 % · Ifop 9 %'), bar(t, 1085, 13.5, 16, b, C.yellow, 'DÉCEMBRE', 'Ipsos 13,5 % · Harris 16 %')].forEach((r) => {
        text(g, r.nom, x0, r.y - 38, { size: 36, weight: 800, color: '#fff', align: 'left', alpha: clamp(r.p * 4) });
        if (r.p <= 0.01) return;
        g.save(); g.fillStyle = r.col; g.globalAlpha = 0.45; g.beginPath(); g.roundRect(x0, r.y, r.hi * K * r.p, 70, 22); g.fill();
        g.globalAlpha = 1; g.beginPath(); g.roundRect(x0, r.y, r.lo * K * r.p, 70, 22); g.fill(); g.restore();
        text(g, fmt(r.lo) + ' à ' + fmt(r.hi) + ' %', x0 + 26, r.y + 37, { size: 42, weight: 900, color: r.col === C.yellow ? INK : '#fff', align: 'left', shadow: false, alpha: clamp(r.p * 3) });
        text(g, r.src, x0, r.y + 104, { size: 30, weight: 600, color: C.grey, align: 'left', alpha: clamp(r.p * 3) });
      });
    },
  };
}

// 6. un sondage n'est pas un vote : le casting
function vote(at) {
  const { scene, cam, drift } = base(23);
  const cast = ['le-pen', 'melenchon', 'lisnard', 'glucksmann', 'philippe', 'attal'], xs = [190, 540, 890];
  const ps = cast.map((n, i) => { const p = portrait(n, 270); scene.add(p); return p; });
  return {
    scene, camera: cam,
    update(t) { drift(t); ps.forEach((p, i) => place(p, xs[i % 3], i < 3 ? 640 : 1060, back((t - 0.15 - i * 0.14) / 0.35), Math.sin(t * 1.5 + i) * 0.015)); },
    overlay(g, t) { tag(g, 'UN SONDAGE N’EST PAS UN VOTE', 215, t - 0.1, C.yellow); },
  };
}

// 7. final : abonnement (compte politique)
function cta() {
  const scene = new THREE.Scene(), cam = cam3(50, 14), sky = stars(1700); scene.add(sky);
  return {
    scene, camera: cam,
    update(t) { sky.rotation.y = t * 0.008; },
    overlay(g, t) {
      const k = back(t / 0.55), ring = Math.sin(t * 18) * 0.22 * clamp(1.2 - t);
      g.save(); g.translate(W / 2, 560); g.rotate(ring); g.scale(k, k); bell(g, 0, 0, 280); g.restore();
      text(g, '@la.motion1', W / 2, 830, { size: 100, weight: 900, alpha: clamp((t - 0.25) / 0.3) });
      text(g, 'politique FR & US', W / 2, 930, { size: 50, weight: 600, color: C.grey, alpha: clamp((t - 0.45) / 0.3) });
    },
  };
}

export const scenes = { hook, ifop, duel, trois, hausse, vote, cta };
