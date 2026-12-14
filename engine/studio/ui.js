// Habillage 2D « média » posé sur la 3D. Tout reste dans la zone sûre TikTok (x 120-900, y 250-960 ; en dessous : sous-titres).
import { SAFE, clamp, easeOut, back } from '/engine/kit.js';

const k = (t, d = 0.35) => easeOut(clamp(t / d));
function font(g, size, weight = 900, spacing = 0) { g.font = `${weight} ${size}px M`; g.letterSpacing = spacing + 'px'; g.textBaseline = 'middle'; }
function fit(g, str, size, max, weight = 900) { font(g, size, weight); const w = g.measureText(str).width; if (w > max) font(g, size = Math.floor(size * max / w), weight); return size; }

/** Grand titre ligne par ligne, chaque ligne surgit de derrière un cache. lines: [['TON PROCHAIN', '#fff'], ['PLUS CHER ?', '#ffd54a']] */
export function headline(g, lines, { x = SAFE.left, y = 300, size = 92, t = 0, align = 'left', step = 0.14, box } = {}) {
  let cy = y;
  lines.forEach(([str, color = '#fff', s = size], i) => {
    g.save(); const real = fit(g, str, s, SAFE.right - SAFE.left - (box ? 40 : 0)), h = real * 1.14, u = k(t - i * step);
    const w = g.measureText(str).width, left = align === 'center' ? SAFE.cx - w / 2 : x;
    if (box && u > 0) { g.fillStyle = box; g.fillRect(left - 20, cy - h / 2, (w + 40) * u, h); }
    g.beginPath(); g.rect(left - 40, cy - h / 2 - 4, w + 80, h + 8); g.clip();
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = box ? 0 : 30; g.fillStyle = color; g.textAlign = 'left'; g.fillText(str, left, cy + (1 - u) * h * 1.2);
    g.restore(); cy += h + (box ? 10 : 0);
  });
}
/** Petit surtitre de rubrique avec barre de couleur. */
export function kicker(g, label, { x = SAFE.left, y = 270, color = '#ff4d3d', t = 0 } = {}) {
  if (t <= 0) return; g.save(); font(g, 30, 800, 4); g.textAlign = 'left'; const w = g.measureText(label).width;
  g.fillStyle = color; g.fillRect(x, y - 24, 8, 48 * k(t));
  g.globalAlpha = k(t - 0.1); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.fillText(label, x + 24, y + 2, w + 10); g.restore();
}
/** Mention de source discrète, comme dans les médias. */
export function source(g, label, { x = SAFE.left, y = 945, t = 1 } = {}) {
  if (t <= 0) return; g.save(); font(g, 26, 600); g.textAlign = 'left'; g.globalAlpha = 0.9 * k(t);
  const w = g.measureText(label).width; g.fillStyle = 'rgba(8,10,20,.62)'; g.beginPath(); g.roundRect(x, y - 22, w + 32, 44, 8); g.fill();
  g.fillStyle = '#dfe4f2'; g.fillText(label, x + 16, y + 2); g.restore();
}
/** Gros chiffre animé. format(v) reçoit la valeur en cours de comptage. */
export function counter(g, { to, from = 0, format = (v) => Math.round(v).toLocaleString('fr-FR'), x = SAFE.cx, y = 460, size = 200, color = '#fff', t = 0, d = 0.9, align = 'center' }) {
  if (t <= 0) return; g.save(); const v = from + (to - from) * easeOut(clamp(t / d));
  fit(g, format(to), size, SAFE.right - SAFE.left); g.textAlign = align; g.translate(x, y); const s = back(clamp(t / 0.4)); g.scale(s, s);
  g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 40; g.shadowOffsetY = 8; g.fillStyle = color; g.fillText(format(v), 0, 0); g.restore();
}
/** Étiquette pleine (chiffre secondaire, mot clé). Centrée sur x. */
export function chip(g, label, { x = SAFE.cx, y = 620, size = 46, fill = '#ffffff', ink = '#0b0e1a', t = 0 } = {}) {
  if (t <= 0) return; g.save(); fit(g, label, size, SAFE.right - SAFE.left - 60); const w = g.measureText(label).width + 56, h = size * 1.65, s = back(clamp(t / 0.35));
  g.translate(clamp(x, SAFE.left + w / 2, SAFE.right - w / 2), y); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.fillStyle = fill; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 14); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = ink; g.textAlign = 'center'; g.fillText(label, 0, 3); g.restore();
}
/** Repère accroché à un point 3D : point, trait, étiquette. `at` = shot.project(objet). */
export function callout(g, at, label, { dx = 120, dy = -150, t = 0, color = '#ffd54a', sub } = {}) {
  const [px, py, visible] = at; if (t <= 0 || !visible) return;
  g.save(); font(g, 40, 900); const w = Math.max(g.measureText(label).width, sub ? (font(g, 28, 600), g.measureText(sub).width) : 0) + 40, h = sub ? 100 : 68;
  const tx = clamp(px + dx - w / 2, SAFE.left, SAFE.right - w), ty = clamp(py + dy - h / 2, SAFE.top, 900 - h);
  const ex = clamp(px, tx + 16, tx + w - 16), ey = py > ty + h / 2 ? ty + h : ty, u = k(t, 0.3);
  g.strokeStyle = color; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (ex - px) * u, py + (ey - py) * u); g.stroke();
  g.fillStyle = color; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill(); g.lineWidth = 3; g.beginPath(); g.arc(px, py, 14 + ((t * 26) % 20), 0, 7); g.globalAlpha = 1 - ((t * 26) % 20) / 20; g.stroke();
  g.globalAlpha = k(t - 0.18, 0.2); g.fillStyle = 'rgba(8,11,24,.9)'; g.beginPath(); g.roundRect(tx, ty, w, h, 12); g.fill(); g.fillStyle = color; g.fillRect(tx, ty + 12, 6, h - 24);
  g.textAlign = 'left'; font(g, 40, 900); g.fillStyle = '#fff'; g.fillText(label, tx + 22, ty + (sub ? 34 : h / 2 + 2)); if (sub) { font(g, 28, 600); g.fillStyle = '#aab4d0'; g.fillText(sub, tx + 22, ty + 74); }
  g.restore();
}
