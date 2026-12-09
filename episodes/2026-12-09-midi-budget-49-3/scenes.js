// Budget 2027 : rejet 458-0, Sénat, 49.3, délai du 17 décembre. Aucun crédit à l'écran.
import { THREE, W, H, C, rng, clamp, easeOut, back, pending, text, pill, tag } from '/engine/kit.js';

const ASPECT = { lecornu: 900 / 618, larcher: 900 / 712 };
const loader = new THREE.TextureLoader(), TX = {};
for (const n of Object.keys(ASPECT)) {
  pending.push(new Promise((ok, ko) => { TX[n] = loader.load(`/engine/banque/politiques/${n}.png`, ok, undefined, () => ko(new Error('portrait introuvable : ' + n))); }));
  TX[n].colorSpace = THREE.SRGBColorSpace; TX[n].anisotropy = 8;
}
function portrait(name, width) {
  const h = width * ASPECT[name], geo = new THREE.PlaneGeometry(width, h); geo.translate(0, h / 2, 0);
  const mat = (color, opacity) => new THREE.MeshBasicMaterial({ map: TX[name], color, transparent: true, opacity, toneMapped: false, depthWrite: false });
  const g = new THREE.Group(), shade = new THREE.Mesh(geo, mat(0x000000, 0.38)), main = new THREE.Mesh(geo, mat(0xffffff, 1));
  shade.position.set(width * 0.035, -width * 0.04, -1); g.add(shade, main); g.userData = { h, shade, main }; return g;
}
const place = (p, cx, foot, s = 1, rot = 0, alpha = 1) => {
  p.position.set(cx - W / 2, H / 2 - foot, 0); p.scale.setScalar(Math.max(1e-4, s)); p.rotation.z = rot; p.visible = s > 0.002 && alpha > 0.002;
  p.userData.main.material.opacity = alpha; p.userData.shade.material.opacity = 0.38 * alpha;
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
const INK = '#1c1a17', CREAM = '#f1e9d8', RED = '#d6283a', GREEN = '#1f8a5b', NAVY = '#0c1433';
const spc = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// 1. hémicycle de 460 points : 458 rouges (contre), 2 gris (abstentions), aucun vert (pour)
function hook(at) {
  const { scene, cam } = base('#f6efe0', '#e4d8bd');
  const CX = 510, CY = 810, rows = 10, r0 = 175, r1 = 372, dots = [];
  const rs = Array.from({ length: rows }, (_, i) => r0 + (r1 - r0) * i / (rows - 1)), sum = rs.reduce((a, b) => a + b, 0);
  let left = 460;
  rs.forEach((r, i) => { const n = i === rows - 1 ? left : Math.round(460 * r / sum); left -= n;
    for (let k = 0; k < n; k++) { const a = Math.PI * (1 - (k + 0.5) / n); dots.push({ x: CX + r * Math.cos(a), y: CY - r * Math.sin(a), a }); } });
  dots.sort((p, q) => q.a - p.a);
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      const p = easeOut((t - at[0] + 0.05) / 1.3), n = Math.round(458 * p);
      dots.forEach((d, i) => {
        const on = i < n || (p >= 1 && i >= 458), col = i >= 458 ? '#8b8575' : RED, k = on ? 1 : 0;
        g.fillStyle = on ? col : 'rgba(40,35,25,.16)'; g.beginPath(); g.arc(d.x, d.y, on ? 8 : 6, 0, 7); g.fill();
      });
      text(g, String(n), CX, CY - 52, { size: 108, weight: 900, color: RED, shadow: false });
      text(g, 'CONTRE', CX, CY + 22, { size: 40, weight: 800, color: INK, shadow: false, spacing: 4 });
      const k = back((t - at[1]) / 0.4);
      if (k > 0) { g.save(); g.translate(CX, CY + 128); g.scale(k, k); pill(g, -210, -44, 420, 88, 'rgba(255,255,255,.75)', 24);
        g.lineWidth = 6; g.strokeStyle = GREEN; g.beginPath(); g.roundRect(-210, -44, 420, 88, 24); g.stroke(); g.restore();
        text(g, 'POUR : 0', CX, CY + 130, { size: 60, weight: 900, color: GREEN, shadow: false, alpha: clamp(k) }); }
      tag(g, 'ASSEMBLÉE · 4 NOVEMBRE', 285, t - 0.1, RED);
    },
  };
}

// 2. le feuillet tamponné « REJETÉ » puis qui part vers le Sénat
function rejet(at) {
  const { scene, cam } = base('#10204a', '#070c1f');
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      const enter = easeOut(t / 0.5), out = easeOut((t - at[2]) / 0.7);
      g.save(); g.translate(540 + out * 900, 600 - (1 - enter) * 500); g.rotate(-0.04 + out * 0.35 + (1 - enter) * 0.1);
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = CREAM; g.beginPath(); g.roundRect(-330, -330, 660, 660, 10); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = INK; g.font = '900 34px M'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('PROJET DE LOI DE FINANCES', 0, -250); g.fillText('POUR 2027', 0, -205);
      g.font = '700 30px M'; g.fillStyle = '#5b5546'; g.fillText('Première partie : les recettes', 0, -140);
      g.fillStyle = 'rgba(28,26,23,.22)'; [-80, -40, 0, 40, 80].forEach((y, i) => g.fillRect(-250, y, 500 - (i % 2) * 90, 14));
      const s = clamp((t - at[0] - 0.25) / 0.25), k = s < 1 ? 2.6 - 1.6 * easeOut(s) : 1 + Math.max(0, 0.08 - (t - at[0] - 0.5) * 0.3);
      if (s > 0) { g.save(); g.translate(0, 190); g.rotate(-0.2); g.scale(k, k); g.globalAlpha = clamp(s * 3);
        g.lineWidth = 10; g.strokeStyle = RED; g.fillStyle = RED; g.beginPath(); g.roundRect(-230, -70, 460, 140, 14); g.stroke();
        g.font = '900 100px M'; g.fillText('REJETÉ', 0, 6); g.restore(); }
      g.restore();
      text(g, '458 contre · 0 pour · 2 abstentions', 540, 1000 - 40, { size: 36, weight: 700, color: C.grey, alpha: clamp((t - at[1]) / 0.3) });
      tag(g, '4 NOVEMBRE 2026', 285, t - 0.1, C.yellow);
    },
  };
}

// 3. Sénat : Larcher, compteur d'amendements, vote final
function senat(at) {
  const { scene, cam } = base('#16382e', '#07140f'), P = portrait('larcher', 380);
  scene.add(P);
  return {
    scene, camera: cam,
    update(t) { place(P, 300, 900, back((t - 0.1) / 0.45), Math.sin(t * 1.6) * 0.012); },
    overlay(g, t) {
      tag(g, 'SÉNAT', 285, t - 0.1, C.yellow);
      const p = easeOut((t - at[1] + 0.1) / 1.4), a = clamp((t - at[0]) / 0.3);
      text(g, spc(6000 * p) + '+', 665, 520, { size: 126, weight: 900, color: C.yellow, alpha: a });
      text(g, 'AMENDEMENTS', 665, 618, { size: 44, weight: 800, color: '#fff', alpha: a, spacing: 3 });
      const k = back((t - at[2]) / 0.4);
      if (k > 0) { g.save(); g.translate(665, 790); g.scale(k, k); pill(g, -215, -62, 430, 124, C.yellow, 26);
        g.fillStyle = '#14172b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px M'; g.fillText('VOTE FINAL', 0, -18); g.font = '800 38px M'; g.fillText('mercredi, 16 h 30', 0, 27); g.restore(); }
    },
  };
}

// 4. Lecornu et le 49.3
function lecornu(at) {
  const { scene, cam } = base('#6e0f1d', '#2a0509'), P = portrait('lecornu', 360);
  scene.add(P);
  return {
    scene, camera: cam,
    update(t) { place(P, 295, 930, back((t - 0.1) / 0.45), Math.sin(t * 1.5) * 0.012); },
    overlay(g, t) {
      tag(g, 'MARDI 8 DÉCEMBRE', 285, t - at[0], C.yellow);
      const k1 = back((t - at[1]) / 0.35);
      if (k1 > 0) { g.save(); g.translate(690, 470); g.scale(k1, k1); text(g, '49.3', 0, 0, { size: 190, weight: 900, color: C.yellow }); g.restore(); }
      const k2 = back((t - at[2]) / 0.35);
      if (k2 > 0) { g.save(); g.translate(690, 600); g.scale(k2, k2); pill(g, -190, -40, 380, 80, '#fff', 20); text(g, 'BUDGET DE LA SÉCU', 0, 3, { size: 29, weight: 900, color: '#5a0a14', shadow: false }); g.restore(); }
      const k3 = back((t - at[3]) / 0.35);
      if (k3 > 0) { g.save(); g.translate(690, 745); g.scale(k3, k3); pill(g, -190, -40, 380, 80, 'rgba(255,255,255,.18)', 20); text(g, 'BUDGET DE L’ÉTAT', 0, 3, { size: 29, weight: 900, shadow: false }); g.restore(); }
      const k4 = back((t - at[4]) / 0.35);
      if (k4 > 0) { g.save(); g.translate(690, 860); g.scale(k4, k4); text(g, '49.3', 0, 0, { size: 110, weight: 900, color: C.yellow }); g.restore();
        text(g, 'dès vendredi', 690, 935, { size: 40, weight: 800, color: '#fff', alpha: clamp(k4) }); }
    },
  };
}

// 5. censure + bande calendrier du 9 au 17 décembre
function calendrier(at) {
  const { scene, cam } = base('#0c1433', '#060918');
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      const k = back((t - 0.05) / 0.45);
      g.save(); g.translate(540, 470); g.scale(k, k); g.rotate(-0.03);
      text(g, 'MOTION', 0, -80, { size: 128, weight: 900, color: '#fff' }); text(g, 'DE CENSURE', 0, 50, { size: 112, weight: 900, color: C.red }); g.restore();
      const days = [9, 10, 11, 12, 13, 14, 15, 16, 17], x0 = 150, w = 84, y = 790, on = at[3];
      text(g, 'DÉCEMBRE 2026', 540, y - 80, { size: 34, weight: 800, color: C.grey, alpha: clamp((t - at[2]) / 0.3), spacing: 3 });
      days.forEach((d, i) => {
        const ti = at[2] + 0.1 + i * 0.07, s = back((t - ti) / 0.3); if (s <= 0) return;
        const last = d === 17, hot = last && t > on;
        g.save(); g.translate(x0 + i * 94 + w / 2, y + 40); g.scale(s * (hot ? 1 + 0.08 * Math.sin((t - on) * 9) : 1), s * (hot ? 1 + 0.08 * Math.sin((t - on) * 9) : 1));
        pill(g, -w / 2, -40, w, 80, hot ? C.red : 'rgba(255,255,255,.14)', 16);
        g.fillStyle = '#fff'; g.font = '900 38px M'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(d), 0, 3); g.restore();
      });
      text(g, 'FIN DU DÉLAI : 17 DÉC.', 540, y + 150, { size: 42, weight: 900, color: C.red, alpha: clamp((t - on) / 0.3) });
    },
  };
}

// 6. clair : le mot « ORDONNANCE » surligné, puis le 19 décembre
function fin(at) {
  const { scene, cam } = base('#f6efe0', '#e4d8bd');
  return {
    scene, camera: cam, update() {},
    overlay(g, t) {
      g.save(); g.fillStyle = 'rgba(28,26,23,.14)';
      for (let i = 0; i < 9; i++) g.fillRect(150, 300 + i * 46, 780 - ((i * 37) % 5) * 70, 16); g.restore();
      const s = easeOut((t - at[1]) / 0.6);
      g.save(); g.fillStyle = C.yellow; g.globalAlpha = 0.95; g.fillRect(120, 510, 780 * s, 130); g.restore();
      const k = back((t - at[2]) / 0.4);
      if (k > 0) { g.save(); g.translate(540, 576); g.scale(k, k); text(g, 'ORDONNANCE', 0, 0, { size: 100, weight: 900, color: INK, shadow: false }); g.restore(); }
      text(g, 'PASSÉ LE 17 DÉCEMBRE', 540, 420, { size: 44, weight: 800, color: '#5b5546', shadow: false, alpha: clamp((t - at[0]) / 0.3), spacing: 2 });
      const c = back((t - at[3]) / 0.4);
      if (c > 0) { g.save(); g.translate(540, 840); g.scale(c, c); pill(g, -300, -80, 600, 160, INK, 30);
        text(g, 'SAMEDI 19 DÉCEMBRE', 0, -26, { size: 46, weight: 900, color: C.yellow, shadow: false });
        text(g, 'adoption définitive possible', 0, 34, { size: 38, weight: 700, color: '#fff', shadow: false, alpha: clamp((t - at[4] + 0.2) / 0.3) }); g.restore(); }
    },
  };
}

export const scenes = { hook, rejet, senat, lecornu, calendrier, fin };
