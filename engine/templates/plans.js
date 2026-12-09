// Plans génériques aux couleurs du look de la vidéo : accroche (7 styles), chiffre (4 variantes), liste (4 présentations).
import { THREE, W, C, clamp, easeOut, back, tag, pill, decor, plan, toY, fr, inkText, inkOn, look, pick, r01, text } from '/engine/templates/base.js';

export const STYLES_ACCROCHE = ['cercle', 'bande', 'mots', 'machine', 'rideau', 'zoom', 'trait'];
export const STYLES_KICKER = ['pilule', 'barres', 'crochets', 'dessous'];
export const MOUVEMENTS = ['avance', 'recule', 'balance'];
export const STYLES_LISTE = ['pilules', 'numeros', 'barres', 'cartes'];
export const VARIANTES_CHIFFRE = ['ondes', 'arc', 'pluie', 'slot'];

// Étiquette au-dessus ou sous le titre, sous quatre formes.
function kickerDraw(g, th, style, label, y, t) {
  if (!label || t <= 0) return;
  const a = clamp(t / 0.25), k = back(t / 0.4), col = th.light ? th.accent2 : th.accent;
  if (style === 'pilule' || style === 'dessous') return tag(g, label, y, t, col);
  g.save(); g.globalAlpha = a; g.font = '900 40px M'; g.letterSpacing = '6px'; const w = g.measureText(label).width;
  if (style === 'barres') { g.fillStyle = col; g.fillRect(W / 2 - w / 2 - 110, y - 3, 80, 6); g.fillRect(W / 2 + w / 2 + 30, y - 3, 80, 6); g.restore(); text(g, label, W / 2, y, { size: 40, weight: 900, color: col, spacing: 6, alpha: a, shadow: !th.light }); return; }
  g.restore(); text(g, '[ ' + label + ' ]', W / 2, y, { size: 42, weight: 900, color: col, spacing: 5, alpha: a, shadow: !th.light });
}

// Accroche : le titre d'ouverture. Sept mises en scène, tirées au sort par vidéo (look.accroche) ou imposées (style).
export function accroche(o) {
  const L = look(o), { kicker = '', titre = '', sous = '', from = 0 } = o, style = o.style ?? L.accroche ?? pick(L.seed, STYLES_ACCROCHE, 11);
  return (at) => {
    const b = decor(L.theme, L.seed + 3, L), th = b.th, T = inkText(th), T0 = at[from] ?? 0;
    const lines = titre.split('\n'), n = lines.length, maxLen = Math.max(...lines.map((l) => l.length));
    const size = Math.min(style === 'bande' ? 130 : 150, (style === 'bande' ? 800 : 760) / (maxLen * 0.68)), lh = size * 1.12;
    const y0 = 520 + Math.round(r01(L.seed, 5) * 90), ly = (i) => y0 + (i - (n - 1) / 2) * lh;
    const col = (i) => (i === n - 1 && n > 1 ? th.accent : th.ink);
    const kStyle = L.kicker ?? pick(L.seed, STYLES_KICKER, 12), kY = kStyle === 'dessous' ? y0 + n * lh * 0.5 + 120 : 330;
    const mv = L.camera ?? pick(L.seed, MOUVEMENTS, 13);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 8, 160), new THREE.MeshBasicMaterial({ color: th.accent, transparent: true, opacity: 0.8 }));
    ring.position.y = toY(y0); ring.visible = style === 'cercle'; b.scene.add(ring);
    return plan(b, {
      update(t, p) {
        b.tick(t);
        if (style === 'cercle') { const k = 0.6 + ((t - T0) * 5) % 5.5; ring.scale.setScalar(k); ring.material.opacity = 0.8 * clamp(1 - k / 6); }
        b.cam.position.z = mv === 'avance' ? 14 - p * 0.8 : mv === 'recule' ? 13 + p * 0.8 : 14;
        if (mv === 'balance') b.cam.position.x = Math.sin(t * 0.7) * 0.5;
      },
      overlay(g, t) {
        const s = t - T0;
        kickerDraw(g, th, kStyle, kicker, kY, s + 0.2);
        const full = (i, dx = 0, dy = 0, extra = {}) => T(g, lines[i], W / 2 + dx, ly(i) + dy, { size, weight: 900, color: col(i), ...extra });
        if (style === 'cercle') {
          const k = back(s / 0.5), a = clamp((s + 0.1) / 0.2);
          g.save(); g.translate(W / 2, y0); g.scale(k, k); lines.forEach((l, i) => T(g, l, 0, (i - (n - 1) / 2) * lh, { size, weight: 900, alpha: a, color: col(i) })); g.restore();
        } else if (style === 'bande') {
          const k = easeOut((s + 0.05) / 0.45), h = n * lh + 56, c = inkOn(th.accent);
          g.save(); g.translate(W / 2, y0); g.transform(1, 0, -0.16, 1, 0, 0);
          g.fillStyle = th.accent; g.fillRect(-470, -h / 2, 940 * k, h); g.fillStyle = th.accent2; g.fillRect(-470, h / 2 + 12, 940 * k * 0.55, 14); g.restore();
          const a = clamp((s - 0.12) / 0.2);
          lines.forEach((l, i) => T(g, l, W / 2 + (1 - k) * -90, ly(i), { size, weight: 900, color: c, alpha: a, shadow: false }));
        } else if (style === 'mots') {
          lines.forEach((l, i) => {
            const ti = i * 0.22, u = clamp((s - ti) / 0.42); if (s < ti) return;
            g.save(); g.translate(W / 2, ly(i) - (1 - easeOut(u)) * 300); const k = 0.85 + 0.15 * back(u); g.scale(k, k);
            T(g, l, 0, 0, { size, weight: 900, color: col(i), alpha: clamp(u * 3) }); g.restore();
          });
        } else if (style === 'machine') {
          const total = lines.join('').length, shown = Math.floor(clamp(s, 0, 9) * 26); let left = shown;
          g.save(); g.font = `900 ${size}px M`;
          lines.forEach((l, i) => {
            const part = l.slice(0, Math.max(0, left)); const wFull = g.measureText(l).width, wPart = g.measureText(part).width;
            T(g, part, W / 2 - wFull / 2, ly(i), { size, weight: 900, color: col(i), align: 'left' });
            if (left >= 0 && left <= l.length && shown < total + 6 && Math.floor(s * 3) % 2 === 0) { g.fillStyle = th.accent; g.fillRect(W / 2 - wFull / 2 + wPart + 6, ly(i) - size * 0.42, size * 0.09, size * 0.84); }
            left -= l.length;
          });
          g.restore();
        } else if (style === 'rideau') {
          const k = back((s - 0.15) / 0.5), open = easeOut((s - 0.25) / 0.6), h = n * lh + 80;
          g.save(); g.translate(W / 2, y0); g.scale(Math.max(k, 0.0001), Math.max(k, 0.0001)); lines.forEach((l, i) => T(g, l, 0, (i - (n - 1) / 2) * lh, { size, weight: 900, color: col(i) })); g.restore();
          g.fillStyle = th.light ? th.accent : th.accent2;
          g.fillRect(0, y0 - h / 2, W / 2 * (1 - open), h); g.fillRect(W - W / 2 * (1 - open), y0 - h / 2, W / 2 * (1 - open), h);
        } else if (style === 'zoom') {
          const k = easeOut((s + 0.05) / 0.5), sc = 5 - 4 * k, a = clamp((s + 0.1) / 0.15), sh = Math.sin(s * 70) * 9 * clamp(1 - s / 0.45);
          g.save(); g.translate(W / 2 + sh, y0); g.scale(sc, sc); lines.forEach((l, i) => T(g, l, 0, (i - (n - 1) / 2) * lh, { size, weight: 900, color: col(i), alpha: a })); g.restore();
          if (s < 0.35) { g.fillStyle = `rgba(255,255,255,${0.5 * clamp(1 - s / 0.35)})`; g.fillRect(0, 0, W, 1920); }
        } else { // trait : révélation de gauche à droite + souligné + léger décalage de couleurs
          const p = easeOut(s / 0.6), h = n * lh + 40, x0 = W / 2 - 440;
          if (s < 0.55) { lines.forEach((l, i) => { full(i, -7, 0, { color: th.accent2, alpha: 0.55 * clamp(1 - s / 0.55) }); full(i, 7, 0, { color: '#55e6ff', alpha: 0.45 * clamp(1 - s / 0.55) }); }); }
          g.save(); g.beginPath(); g.rect(x0, y0 - h / 2, 880 * p, h); g.clip(); lines.forEach((l, i) => full(i)); g.restore();
          g.fillStyle = th.accent; g.fillRect(x0, y0 + h / 2 + 8, 880 * p, 12);
        }
        if (sous) T(g, sous, W / 2, y0 + n * lh * 0.5 + (kStyle === 'dessous' ? 220 : 70), { size: 46, weight: 700, color: th.soft, alpha: clamp((s - 0.5) / 0.3) });
      },
    });
  };
}

// Chiffre géant. Quatre variantes : ondes qui rayonnent, jauge en arc, pluie de nombres, rouleaux de machine à sous.
export function chiffre(o) {
  const L = look(o), { from = 0, valeur, depart = 0, decimales = 0, prefixe = '', suffixe = '', unite = '', etiquette = '', note = '', chute = false, duree = 1.5 } = o;
  const variante = o.variante ?? L.chiffre ?? pick(L.seed, VARIANTES_CHIFFRE, 21);
  return (at) => {
    const b = decor(L.theme, L.seed + 4, L), th = b.th, T = inkText(th), T0 = at[from] ?? 0, colr = chute ? th.accent2 : th.accent;
    const rings = Array.from({ length: variante === 'ondes' ? 3 : 0 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: colr, transparent: true, opacity: 0 })); m.position.y = toY(560); b.scene.add(m); return m; });
    const drops = Array.from({ length: variante === 'pluie' ? 22 : 0 }, (_, i) => ({ x: 130 + r01(L.seed, 40 + i) * 760, v: 90 + r01(L.seed, 70 + i) * 160, o: r01(L.seed, 100 + i) * 900, s: 26 + r01(L.seed, 130 + i) * 30, n: Math.floor(r01(L.seed, 160 + i) * 900 + 10) }));
    return plan(b, {
      update(t) { b.tick(t); rings.forEach((m, i) => { const u = (((t - T0) * 0.7 + i / 3) % 1 + 1) % 1; m.scale.setScalar(0.6 + u * 6); m.material.opacity = t < T0 ? 0 : 0.75 * (1 - u); }); },
      overlay(g, t) {
        if (variante === 'pluie') drops.forEach((d) => { const y = 250 + ((d.o + t * d.v) % 760); T(g, String(d.n), d.x, y, { size: d.s, weight: 800, color: th.soft, alpha: 0.28, shadow: false }); });
        if (t < T0 - 0.05) return;
        const k = easeOut((t - T0) / duree), v = depart + (valeur - depart) * k, s = prefixe + fr(v, decimales) + suffixe, final = prefixe + fr(valeur, decimales) + suffixe;
        const size = Math.min(320, 800 / (final.length * 0.7)), a = clamp((t - T0 + 0.05) / 0.2), dy = (1 - clamp((t - T0) / 0.5)) * (chute ? -70 : 70);
        if (etiquette) tag(g, etiquette, 330, t - T0, th.accent2);
        const shake = chute && k > 0.97 ? Math.sin(t * 70) * 6 * clamp(1 - (t - T0 - duree) / 0.4) : 0;
        if (variante === 'arc') {
          g.save(); g.lineCap = 'round'; g.lineWidth = 26; g.strokeStyle = th.soft; g.globalAlpha = 0.25; g.beginPath(); g.arc(W / 2, 600, 340, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
          g.globalAlpha = 1; g.strokeStyle = colr; g.beginPath(); g.arc(W / 2, 600, 340, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * k)); g.stroke(); g.restore();
        }
        if (variante === 'slot') {
          g.save(); g.font = `900 ${size}px M`; const wFull = g.measureText(final).width; let x = W / 2 - wFull / 2; g.restore();
          [...final].forEach((ch, i) => {
            g.save(); g.font = `900 ${size}px M`; const w = g.measureText(ch).width; g.restore();
            const ki = clamp(k * 1.25 - i * 0.1), digit = /\d/.test(ch);
            g.save(); g.beginPath(); g.rect(x - 6, 560 - size * 0.62, w + 12, size * 1.24); g.clip();
            if (digit && ki < 1) { const r = (1 - ki) * 14, d1 = (Number(ch) + Math.floor(r)) % 10, fr1 = r - Math.floor(r); T(g, String(d1), x + w / 2, 560 + fr1 * size * 0.9 - size * 0.45, { size, weight: 900, color: colr, alpha: a }); T(g, String((d1 + 9) % 10), x + w / 2, 560 + fr1 * size * 0.9 - size * 1.35, { size, weight: 900, color: colr, alpha: a * 0.6 }); }
            else T(g, ch, x + w / 2, 560, { size, weight: 900, color: colr, alpha: a });
            g.restore(); x += w;
          });
        } else T(g, s, W / 2 + shake, 560 + dy, { size, weight: 900, color: colr, alpha: a });
        if (unite) T(g, unite, W / 2, 560 + size * 0.55 + 50, { size: 58, weight: 800, alpha: clamp((t - T0 - 0.3) / 0.3) });
        if (note) T(g, note, W / 2, 560 + size * 0.55 + 125, { size: 38, weight: 600, color: th.soft, alpha: clamp((t - T0 - 0.6) / 0.3) });
      },
    });
  };
}

// Liste de points (3 maximum, à garder sous y = 900), en quatre présentations.
export function liste(o) {
  const L = look(o), { from = 0, titre = '', items = [] } = o, style = o.style ?? L.liste ?? pick(L.seed, STYLES_LISTE, 31);
  return (at) => {
    const b = decor(L.theme, L.seed + 8, L), th = b.th, T = inkText(th), kStyle = L.kicker ?? pick(L.seed, STYLES_KICKER, 12);
    return plan(b, {
      update(t) { b.tick(t); },
      overlay(g, t) {
        kickerDraw(g, th, kStyle === 'dessous' ? 'pilule' : kStyle, titre, 330, t - (at[from] ?? 0) + 0.3);
        items.forEach((label, i) => {
          const t0 = at[from + i] ?? (at[from] ?? 0) + i * 1.2, k = back((t - t0) / 0.4); if (t < t0) return;
          const y = 440 + i * 112, from_ = style === 'barres' ? 700 : -700; g.save(); g.translate((1 - k) * from_, 0);
          const sz = label.length > 22 ? 38 : 46;
          if (style === 'pilules') {
            pill(g, 150, y, 750, 92, th.light ? 'rgba(255,255,255,.92)' : 'rgba(10,14,34,.78)', 24);
            g.strokeStyle = th.accent; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(196, y + 47); g.lineTo(214, y + 64); g.lineTo(246, y + 30); g.stroke();
            T(g, label, 282, y + 48, { size: sz, align: 'left', shadow: false });
          } else if (style === 'numeros') {
            g.fillStyle = th.accent; g.beginPath(); g.arc(205, y + 46, 40, 0, 6.2832); g.fill();
            T(g, String(i + 1), 205, y + 49, { size: 48, weight: 900, color: inkOn(th.accent), shadow: false });
            T(g, label, 270, y + 48, { size: sz, align: 'left' });
          } else if (style === 'barres') {
            g.fillStyle = th.accent; g.fillRect(150, y + 8, 12, 76);
            T(g, label, 190, y + 48, { size: sz, align: 'left' });
          } else {
            g.save(); g.translate(0, 0); pill(g, 150 + i * 14, y, 730 - i * 14, 92, i % 2 ? th.accent : (th.light ? 'rgba(255,255,255,.92)' : 'rgba(10,14,34,.78)'), 14); g.restore();
            T(g, label, 190 + i * 14, y + 48, { size: sz, align: 'left', shadow: false, color: i % 2 ? inkOn(th.accent) : th.ink });
          }
          g.restore();
        });
      },
    });
  };
}
