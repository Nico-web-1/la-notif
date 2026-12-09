// Débat de la droite et du centre : 187 signataires, trois oui, Lisnard sans réponse. Aucun crédit à l'écran.
import { THREE, W, H, C, rng, clamp, easeOut, back, pending, text, pill, tag } from '/engine/kit.js';

const ASPECT = { philippe: 900 / 687, attal: 900 / 681, retailleau: 750 / 900, lisnard: 900 / 728 };
const loader = new THREE.TextureLoader(), TX = {};
for (const n of Object.keys(ASPECT)) {
  pending.push(new Promise((ok, ko) => { TX[n] = loader.load(`/engine/banque/politiques/${n}.png`, ok, undefined, () => ko(new Error('portrait introuvable : ' + n))); }));
  TX[n].colorSpace = THREE.SRGBColorSpace; TX[n].anisotropy = 8;
}
function portrait(name, width) {
  const h = width * ASPECT[name], geo = new THREE.PlaneGeometry(width, h); geo.translate(0, h / 2, 0);
  const mat = (color, opacity) => new THREE.MeshBasicMaterial({ map: TX[name], color, transparent: true, opacity, toneMapped: false, depthWrite: false });
  const g = new THREE.Group(), shade = new THREE.Mesh(geo, mat(0x000000, 0.38)), main = new THREE.Mesh(geo, mat(0xffffff, 1));
  shade.position.set(width * 0.035, -width * 0.04, -1); g.add(shade, main); g.userData = { h, shade, main, name }; return g;
}
const place = (p, cx, foot, s = 1, rot = 0, alpha = 1, grey = 1) => {
  p.position.set(cx - W / 2, H / 2 - foot, 0); p.scale.setScalar(Math.max(1e-4, s)); p.rotation.z = rot; p.visible = s > 0.002 && alpha > 0.002;
  p.userData.main.material.opacity = alpha; p.userData.shade.material.opacity = 0.38 * alpha;
  p.userData.main.material.color.setScalar(grey);
};
function gradient(top, bottom) {
  const c = document.createElement('canvas'); c.width = 8; c.height = 512;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512);
  l.addColorStop(0, top); l.addColorStop(1, bottom); g.fillStyle = l; g.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function base(top, bottom) {
  const scene = new THREE.Scene(); scene.background = gradient(top, bottom);
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000); cam.position.z = 10;
  return { scene, cam };
}
const INK = '#1b1230', ORANGE = '#ff8a3d', MINT = '#3ddc97', PLUM = '#d8c8ff';

// 1. 187 points qui se remplissent en grille, compteur orange (fond prune)
function hook(at) {
  const { scene, cam } = base('#3a1a6e', '#150a33');
  const cols = 17, rows = 11, dots = [], R = 14, gx = 50, gy = 36, x0 = 540 - (cols - 1) * gx / 2, y0 = 580;
  const r = rng(7); const order = [];
  for (let i = 0; i < 187; i++) { const c = i % cols, rw = Math.floor(i / cols); dots.push({ x: x0 + c * gx, y: y0 + rw * gy }); order.push(i); }
  order.sort((a, b) => r() - 0.5);
  const rank = new Array(187); order.forEach((id, k) => { rank[id] = k; });
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      const p = easeOut((t - at[0] + 0.05) / 1.5), n = Math.round(187 * p);
      dots.forEach((d, i) => { const on = rank[i] < n; g.fillStyle = on ? ORANGE : 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(d.x, d.y, on ? R : 6, 0, 7); g.fill(); });
      text(g, String(n), 540, 420, { size: 220, weight: 900, color: '#fff' });
      text(g, 'PARLEMENTAIRES', 540, 540, { size: 46, weight: 800, color: PLUM, spacing: 4 });
      const k = back((t - at[2]) / 0.4);
      if (k > 0) { g.save(); g.translate(540, 940); g.scale(k, k); pill(g, -230, -48, 460, 96, ORANGE, 24); text(g, 'UN DÉBAT', 0, 3, { size: 56, weight: 900, color: INK, shadow: false }); g.restore(); }
      tag(g, 'TRIBUNE · 5 DÉCEMBRE', 285, t - 0.1, ORANGE);
    },
  };
}

// 2. la tribune : barres par groupe (fond clair bleuté)
function tribune(at) {
  const { scene, cam } = base('#eaf0fb', '#cfdaf0');
  const rowsD = [['LR', 'près de la moitié', 0.5, '#1f4fa8'], ['Renaissance', '≈ 60', 60 / 187 * 1, '#f2b800'], ['Horizons', '≈ 40', 40 / 187, '#1aa3c9'], ['Liot', '4', 4 / 187, '#8a5bd1'], ['MoDem', '3', 3 / 187, '#e8731a']];
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      tag(g, 'LES SIGNATAIRES', 285, t - 0.05, '#1f4fa8');
      rowsD.forEach(([n, lab, v, col], i) => {
        const y = 420 + i * 108, s = easeOut((t - (0.25 + i * 0.2)) / 0.6), maxw = 480;
        text(g, n, 110, y, { size: 32, weight: 900, color: INK, align: 'left', shadow: false, alpha: clamp(s * 3) });
        const w = Math.max(10, maxw * v * 2 * s);
        pill(g, 330, y - 30, w, 60, col, 14);
        text(g, lab, i === 0 ? 346 : 330 + w + 16, y, { size: 32, weight: 800, color: i === 0 ? '#fff' : INK, align: 'left', shadow: false, alpha: clamp(s * 2 - 0.5) });
      });
      const k = back((t - at[5]) / 0.4);
      if (k > 0) { g.save(); g.translate(540, 960); g.scale(k, k); pill(g, -340, -50, 680, 100, INK, 22); text(g, 'La Tribune Dimanche', 0, 3, { size: 46, weight: 900, color: '#fff', shadow: false }); g.restore(); }
    },
  };
}

// 3. trois portraits, trois « OUI » (fond bleu-vert)
function oui(at) {
  const { scene, cam } = base('#0b4a52', '#04181c');
  const defs = [['philippe', 245, 540, 250], ['attal', 510, 660, 250], ['retailleau', 765, 540, 270]];
  const P = defs.map(([n, cx, foot, w]) => { const p = portrait(n, w); scene.add(p); return p; });
  return {
    scene, camera: cam,
    update(t) { defs.forEach(([n, cx, foot], i) => place(P[i], cx, foot + (i === 1 ? 160 : 0), back((t - at[i] + 0.1) / 0.45), Math.sin(t * 1.5 + i) * 0.012)); },
    overlay(g, t) {
      tag(g, 'LES TROIS CANDIDATS', 285, t - 0.05, MINT);
      defs.forEach(([n, cx, foot], i) => {
        const k = back((t - at[i] - 0.2) / 0.35); if (k <= 0) return;
        const y = i === 1 ? foot + 160 + 100 : foot + 70;
        g.save(); g.translate(cx, y); g.rotate((i - 1) * 0.08); g.scale(k, k);
        pill(g, -120, -48, 240, 96, MINT, 20); text(g, 'OUI', 0, 4, { size: 70, weight: 900, color: '#04281c', shadow: false }); g.restore();
      });
      const names = ['Philippe', 'Attal', 'Retailleau'];
      defs.forEach(([n, cx], i) => text(g, names[i], cx, i === 1 ? 850 : 705, { size: 34, weight: 800, color: '#cfeee6', alpha: clamp((t - at[i]) / 0.3) }));
    },
  };
}

// 4. Lisnard : silhouette grisée, point d'interrogation (fond aubergine sombre, rouge)
function lisnard(at) {
  const { scene, cam } = base('#4a0f2a', '#1a0412'), P = portrait('lisnard', 400);
  scene.add(P);
  return {
    scene, camera: cam,
    update(t) { place(P, 300, 880, back((t - 0.1) / 0.45), Math.sin(t * 1.3) * 0.01, 1, t > at[1] - 0.05 ? 0.55 : 1); },
    overlay(g, t) {
      tag(g, 'DAVID LISNARD', 285, t - 0.05, '#ff5d73');
      const q = back((t - at[0]) / 0.4);
      if (q > 0) { g.save(); g.translate(700, 470); g.scale(q, q); text(g, '?', 0, 0, { size: 320, weight: 900, color: '#ff5d73' }); g.restore(); }
      const k = back((t - at[1]) / 0.4);
      if (k > 0) { g.save(); g.translate(690, 700); g.scale(k, k); pill(g, -230, -50, 460, 100, '#fff', 22); text(g, 'PAS DE RÉPONSE', 0, 3, { size: 42, weight: 900, color: '#4a0f2a', shadow: false }); g.restore(); }
      const c = back((t - at[4]) / 0.4);
      if (c > 0) { g.save(); g.translate(690, 850); g.scale(c, c); pill(g, -230, -44, 460, 88, 'rgba(255,255,255,.16)', 20); text(g, 'Philippe refuse la primaire', 0, 3, { size: 28, weight: 800, shadow: false }); g.restore(); }
    },
  };
}

// 5. la date : feuille de calendrier + échelle du départage (fond crème-pêche, clair)
function date(at) {
  const { scene, cam } = base('#fff1e0', '#f6d9b8');
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      const s = back((t - 0.05) / 0.5);
      g.save(); g.translate(540, 520); g.scale(s, s); g.rotate(-0.03);
      g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-250, -230, 500, 460, 24); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#d6283a'; g.beginPath(); g.roundRect(-250, -230, 500, 110, [24, 24, 0, 0]); g.fill();
      text(g, 'JANVIER 2027', 0, -172, { size: 46, weight: 900, shadow: false, spacing: 3 });
      text(g, '12', 0, -10, { size: 260, weight: 900, color: INK, shadow: false });
      text(g, 'mardi', 0, 160, { size: 44, weight: 800, color: '#6b5a4a', shadow: false });
      g.restore();
      const k = back((t - at[2]) / 0.4);
      if (k > 0) { g.save(); g.translate(540, 940); g.scale(k, k);
        pill(g, -380, -50, 330, 100, INK, 22); text(g, 'PRIMAIRE ?', -215, 3, { size: 36, weight: 900, shadow: false });
        text(g, 'ou', -20, 3, { size: 34, weight: 700, color: '#6b5a4a', shadow: false });
        pill(g, 40, -50, 340, 100, ORANGE, 22); text(g, 'SONDAGES', 210, 3, { size: 38, weight: 900, color: INK, shadow: false }); g.restore(); }
    },
  };
}

// 6. clair jaune : ce qui n'est pas tranché, trois lignes qui se barrent d'un « ? »
function fin(at) {
  const { scene, cam } = base('#ffe9a8', '#f6cf63');
  const lines = [['La date', 'avancée'], ['Lisnard', 'sans réponse'], ['Le départage', 'à décider']];
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      const s = easeOut((t - at[0]) / 0.6);
      g.save(); g.fillStyle = INK; g.globalAlpha = 0.95; g.fillRect(120, 330, 780 * s, 120); g.restore();
      text(g, 'RIEN N’EST TRANCHÉ', 510, 390, { size: 64, weight: 900, color: '#ffe9a8', shadow: false, alpha: clamp(s * 2) });
      lines.forEach(([a, b], i) => {
        const k = back((t - at[1 + i] - 0.05) / 0.4); if (k <= 0) return;
        const y = 600 + i * 150;
        g.save(); g.translate(510, y); g.scale(k, k); pill(g, -380, -56, 760, 112, 'rgba(27,18,48,.1)', 22);
        text(g, a, -340, 0, { size: 46, weight: 900, color: INK, align: 'left', shadow: false });
        text(g, b, 340, 0, { size: 38, weight: 800, color: '#7a2a00', align: 'right', shadow: false }); g.restore();
      });
    },
  };
}

export const scenes = { hook, tribune, oui, lisnard, date, fin };
