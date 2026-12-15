// Écrans dessinés (540×1170) : interface inventée, sans marque.
import { clamp, inOut, back, rng } from '/engine/studio/index.js';
const W = 540, H = 1170, ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
function ciel(g, a = '#0b1c4a', b = '#2a6fb0', c = '#ff9a6a') { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, a); l.addColorStop(0.62, b); l.addColorStop(1, c); g.fillStyle = l; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 3; k++) { g.fillStyle = ['rgba(12,28,70,.55)', 'rgba(9,20,52,.7)', 'rgba(5,11,32,.9)'][k]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, 800 + k * 90 - 90 * Math.abs(Math.sin(x / (110 + k * 40) + k * 2)) - 26 * Math.sin(x / 37 + k)); g.lineTo(W, H); g.fill(); } }
function cadenas(g, x, y, s, ouvert, col = '#fff') { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 13; g.lineCap = 'round'; g.save(); g.translate(0, -ouvert * 16); g.translate(26, 0); g.rotate(ouvert * 0.35); g.translate(-26, 0); g.beginPath(); g.moveTo(-26, 2); g.lineTo(-26, -24); g.arc(0, -24, 26, Math.PI, 0); g.lineTo(26, 2); g.stroke(); g.restore(); g.fillStyle = col; g.beginPath(); g.roundRect(-46, 0, 92, 74, 16); g.fill(); g.fillStyle = 'rgba(10,20,50,.85)'; g.beginPath(); g.arc(0, 32, 10, 0, 7); g.fill(); g.fillRect(-4, 34, 8, 20); g.restore(); }
/** écran verrouillé ; k = avance du curseur, dx = secousse, dim = luminosité */
export function verrou(g, t, k = 0, dx = 0, dim = 1) {
  ciel(g); g.save(); g.translate(dx, 0); cadenas(g, 270, 330, 1.5, 0, dx ? '#ff6a5a' : '#fff');
  g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.roundRect(50, 500, 440, 120, 60); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = `rgba(255,255,255,${0.9 * (1 - clamp(k * 2.4))})`; g.font = '800 34px M'; g.fillText('déverrouiller', 305, 562, 250);
  const x = 112 + k * 316; if (k > 0.02) { g.fillStyle = 'rgba(110,235,190,.55)'; g.beginPath(); g.roundRect(54, 504, x - 54 + 56, 112, 56); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 560, 50, 0, 7); g.fill(); g.strokeStyle = '#2a6fb0'; g.lineWidth = 10; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 12, 538); g.lineTo(x + 12, 560); g.lineTo(x - 12, 582); g.stroke(); g.restore();
  if (dim < 1) { g.fillStyle = `rgba(0,0,0,${1 - dim})`; g.fillRect(0, 0, W, H); }
}
const COUL = ['#ff5a5f', '#ffb020', '#2dc46c', '#3fa7ff', '#a06bff', '#ff7ac0', '#20c5c5', '#ffd84a', '#5b6cff', '#ff8a3a', '#57d06a', '#e84a7a'];
export function accueil(g, k) { // icônes génériques qui jaillissent
  ciel(g, '#123a8a', '#46a8e0', '#ffc08a');
  for (let i = 0; i < 12; i++) { const e = Math.max(0, back(clamp(k * 2.2 - i * 0.06))), x = 112 + (i % 3) * 158, y = 230 + Math.floor(i / 3) * 190; g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = COUL[i]; g.beginPath(); g.roundRect(-58, -58, 116, 116, 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath();
    if (i % 4 === 0) { g.arc(0, 0, 28, 0, 7); g.stroke(); } else if (i % 4 === 1) { g.roundRect(-30, -22, 60, 44, 10); g.fill(); } else if (i % 4 === 2) { g.moveTo(-18, -28); g.lineTo(28, 0); g.lineTo(-18, 28); g.fill(); } else { for (let q = 0; q < 3; q++) g.rect(-30 + q * 23, 24 - (q + 1) * 17, 14, (q + 1) * 17); g.fill(); } g.restore(); }
}
export function arcVerrou(g, t, ouvre) {
  const d = ouvre - 0.75; // le curseur suit la saucisse
  if (t < ouvre + 0.05) return verrou(g, t, inOut(clamp((t - d + 0.1) / (ouvre - d + 0.1))));
  accueil(g, (t - ouvre) * 1.25); const f = 1 - clamp((t - ouvre - 0.05) * 4); if (f > 0) { g.fillStyle = `rgba(255,255,255,${f * 0.8})`; g.fillRect(0, 0, W, H); }
  const r = (t - ouvre) * 1500; if (r < 1500) { g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - r / 1500)})`; g.lineWidth = 26; g.beginPath(); g.arc(428, 560, r, 0, 7); g.stroke(); }
}
/** message envoyé depuis le stand */
export function carte(g, t) { ciel(g, '#133a7a', '#4ab0d8', '#ffd09a'); const e = back(clamp(t * 3)); g.save(); g.translate(270, 470); g.scale(e, e); cadenas(g, 0, -40, 2, 1); g.restore(); const r = t * 1300; if (r < 1300) { g.strokeStyle = `rgba(255,255,255,${1 - r / 1300})`; g.lineWidth = 22; g.beginPath(); g.arc(285, 440, r, 0, 7); g.stroke(); } }
/** écran noir, puis champ électrique qui s'étend depuis le point touché */
export function champ(g, t, zap) {
  g.fillStyle = '#010204'; g.fillRect(0, 0, W, H); const q = t - zap; if (q < 0) return; const R = q * 1500, cx = 300, cy = 970;
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); const l = g.createRadialGradient(cx, cy, 0, cx, cy, 1150); l.addColorStop(0, '#eaffff'); l.addColorStop(0.09, '#4fe3ff'); l.addColorStop(0.35, '#1567d8'); l.addColorStop(0.7, '#4a2bb0'); l.addColorStop(1, '#ff5a8a'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  g.lineWidth = 5; for (let i = 0; i < 16; i++) { const r = ((i * 80 + q * 260) % 1280); g.strokeStyle = `rgba(220,250,255,${0.6 * (1 - r / 1280)})`; g.beginPath(); for (let a = 0; a <= 64; a++) { const b = (a / 64) * 6.283, e = r * (1 + 0.05 * Math.sin(b * 5 + i + q * 4)); g.lineTo(cx + Math.cos(b) * e, cy + Math.sin(b) * e); } g.stroke(); }
  g.restore(); if (R < 1300) { g.strokeStyle = '#d8fbff'; g.lineWidth = 18; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); }
}
/** messagerie qui se remplit de charabia à chaque goutte */
export function pluieTouches(g, t, coups) {
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#101a33'); l.addColorStop(1, '#22365f'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.textBaseline = 'middle';
  const n = coups.filter((c) => t > c.t).length, K = ['azertyuiop', 'qsdfghjklm', 'wxcvbn'], Q = rng(12), txt = Array.from({ length: n }, () => 'gfdhjkqsmwxbvtrpzn'[Math.floor(Q() * 18)]).join('');
  g.fillStyle = '#2f9bff'; g.beginPath(); g.roundRect(40, 120, 460, 330, 46); g.fill(); g.fillStyle = '#fff'; g.font = '900 74px M'; g.textAlign = 'left'; for (let i = 0; i < 4; i++) g.fillText(txt.slice(i * 8, i * 8 + 8) + (Math.floor(n / 8) === i && (t * 5) % 1 < 0.6 ? '|' : ''), 72, 172 + i * 76, 400);
  g.textAlign = 'center'; K.forEach((r, j) => [...r].forEach((c, i) => { const w = 50, x = 270 + (i - (r.length - 1) / 2) * (w + 1.5), y = 560 + j * 104; const hit = coups.some((q) => t > q.t && t < q.t + 0.2 && Math.abs(q.x - x) < 45 && Math.abs(q.y - y) < 70); g.fillStyle = hit ? '#ffd54a' : 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect(x - w / 2 + 2, y - 44, w - 4, 88, 10); g.fill(); g.fillStyle = '#16213d'; g.font = '800 40px M'; g.fillText(c, x, y); }));
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(130, 826, 280, 80, 12); g.fill();
  for (const c of coups) { const q = t - c.t; if (q < 0 || q > 0.7) continue; g.strokeStyle = `rgba(150,240,255,${1 - q / 0.7})`; g.lineWidth = 9; for (const z of [1, 0.55]) { g.beginPath(); g.arc(c.x, c.y, 18 + q * 230 * z, 0, 7); g.stroke(); } }
}
/** page « La Notif » et son bouton */
export function abonne(g, t, t1, t2) {
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#0d1230'); l.addColorStop(1, '#3a1c4f'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  const b = 1 + 0.03 * Math.sin(t * 4); g.save(); g.translate(270, 270); g.scale(b, b); const c = g.createLinearGradient(-90, -90, 90, 90); c.addColorStop(0, '#ff4d3d'); c.addColorStop(1, '#ffb030'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-46, 34); g.quadraticCurveTo(-34, 14, -34, -12); g.arc(0, -12, 34, Math.PI, 0); g.quadraticCurveTo(34, 14, 46, 34); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 46, 14, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#fff'; g.font = '900 92px M'; g.fillText('La Notif', 270, 470, 460); g.fillStyle = '#c9cff0'; g.font = '800 38px M'; g.fillText('tech & sciences', 270, 552, 420);
  const p = (c) => Math.exp(-Math.pow((t - c) / 0.11, 2)), ok = t > t2, s = 1 - 0.07 * (p(t1) + p(t2)) + (ok ? 0.1 * Math.max(0, back(clamp((t - t2) * 3)) - 1) : 0); g.save(); g.translate(270, 700); g.scale(s, s); g.fillStyle = ok ? '#2dc46c' : p(t1) > 0.4 ? '#ff7a6a' : '#ff4d3d'; g.beginPath(); g.roundRect(-210, -68, 420, 136, 68); g.fill(); g.fillStyle = '#fff'; g.font = '900 60px M'; g.fillText(ok ? 'Abonné !' : "S'abonner", 0, 4, 350); g.restore();
  for (const c of [t1, t2]) { const q = t - c; if (q > 0 && q < 0.9) { g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.9)})`; g.lineWidth = 12; g.beginPath(); g.roundRect(60 - q * 160, 632 - q * 160, 420 + q * 320, 136 + q * 320, 68 + q * 160); g.stroke(); } }
}
