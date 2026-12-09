// Plans génériques aux couleurs d'un thème : de quoi remplir une vidéo autour du plan signature d'un template.
import { THREE, W, C, clamp, easeOut, back, tag, pill, decor, plan, toY, fr, inkText } from '/engine/templates/base.js';

// Accroche : un titre qui claque (kicker facultatif au-dessus, précision facultative en dessous).
export function accroche({ theme = 'braise', seed = 3, from = 0, kicker = '', titre = '', sous = '' }) {
  return (at) => {
    const b = decor(theme, seed), th = b.th, T = inkText(th), T0 = at[from] ?? 0;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 8, 160), new THREE.MeshBasicMaterial({ color: th.accent, transparent: true, opacity: 0.8 }));
    ring.position.y = toY(560); b.scene.add(ring);
    return plan(b, {
      update(t, p) {
        b.tick(t); const k = 0.6 + ((t - T0) * 5) % 5.5; ring.scale.setScalar(k); ring.material.opacity = 0.8 * clamp(1 - k / 6);
        b.cam.position.z = 14 - p * 0.8;
      },
      overlay(g, t) {
        if (kicker) tag(g, kicker, 330, t - T0 + 0.2, th.light ? th.accent2 : th.accent);
        const lines = titre.split('\n'), size = Math.min(150, 760 / (Math.max(...lines.map((l) => l.length)) * 0.68));
        const k = back((t - T0) / 0.5), a = clamp((t - T0 + 0.1) / 0.2);
        g.save(); g.translate(W / 2, 560); g.scale(k, k);
        lines.forEach((l, i) => T(g, l, 0, (i - (lines.length - 1) / 2) * size * 1.12, { size, weight: 900, alpha: a, color: i === lines.length - 1 && lines.length > 1 ? th.accent : th.ink }));
        g.restore();
        if (sous) T(g, sous, W / 2, 560 + lines.length * size * 0.62 + 60, { size: 46, weight: 700, color: th.soft, alpha: clamp((t - T0 - 0.4) / 0.3) });
      },
    });
  };
}

// Chiffre géant qui défile (monte ou chute) avec ondes qui rayonnent.
export function chiffre({ theme = 'braise', seed = 5, from = 0, valeur, depart = 0, decimales = 0, prefixe = '', suffixe = '', unite = '', etiquette = '', note = '', chute = false, duree = 1.5 }) {
  return (at) => {
    const b = decor(theme, seed), th = b.th, T = inkText(th), T0 = at[from] ?? 0, col = chute ? th.accent2 : th.accent;
    const rings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0 })); m.position.y = toY(560); b.scene.add(m); return m; });
    return plan(b, {
      update(t) {
        b.tick(t);
        rings.forEach((m, i) => { const u = (((t - T0) * 0.7 + i / 3) % 1 + 1) % 1; m.scale.setScalar(0.6 + u * 6); m.material.opacity = t < T0 ? 0 : 0.75 * (1 - u); });
      },
      overlay(g, t) {
        if (t < T0 - 0.05) return;
        const k = easeOut((t - T0) / duree), v = depart + (valeur - depart) * k, s = prefixe + fr(v, decimales) + suffixe;
        const size = Math.min(320, 800 / (s.length * 0.7)), a = clamp((t - T0 + 0.05) / 0.2);
        const dy = (1 - clamp((t - T0) / 0.5)) * (chute ? -70 : 70);
        if (etiquette) tag(g, etiquette, 330, t - T0, th.light ? th.accent2 : th.accent2);
        const shake = chute && k > 0.97 ? Math.sin(t * 70) * 6 * clamp(1 - (t - T0 - duree) / 0.4) : 0;
        T(g, s, W / 2 + shake, 560 + dy, { size, weight: 900, color: col, alpha: a });
        if (unite) T(g, unite, W / 2, 560 + size * 0.55 + 50, { size: 58, weight: 800, alpha: clamp((t - T0 - 0.3) / 0.3) });
        if (note) T(g, note, W / 2, 560 + size * 0.55 + 125, { size: 38, weight: 600, color: th.soft, alpha: clamp((t - T0 - 0.6) / 0.3) });
      },
    });
  };
}

// Liste de points qui glissent un par un (à garder entre y=430 et y=900, au-dessus de la bande des sous-titres).
export function liste({ theme = 'foret', seed = 8, from = 0, titre = '', items = [] }) {
  return (at) => {
    const b = decor(theme, seed), th = b.th, T = inkText(th);
    return plan(b, {
      update(t) { b.tick(t); },
      overlay(g, t) {
        if (titre) tag(g, titre, 330, t - (at[from] ?? 0) + 0.3, th.light ? th.accent2 : th.accent2);
        items.forEach((label, i) => {
          const t0 = at[from + i] ?? (at[from] ?? 0) + i * 1.2, k = back((t - t0) / 0.4); if (t < t0) return;
          const y = 440 + i * 112; g.save(); g.translate((1 - k) * -700, 0);
          pill(g, 150, y, 750, 92, th.light ? 'rgba(255,255,255,.92)' : 'rgba(10,14,34,.78)', 24);
          g.strokeStyle = th.accent; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(196, y + 47); g.lineTo(214, y + 64); g.lineTo(246, y + 30); g.stroke();
          T(g, label, 282, y + 48, { size: label.length > 22 ? 38 : 46, align: 'left', shadow: false });
          g.restore();
        });
      },
    });
  };
}
