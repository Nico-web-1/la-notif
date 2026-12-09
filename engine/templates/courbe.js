// Template « courbe » : une courbe se trace sur un fond de plan technique (thème « blueprint » par défaut) et monte ou s'effondre.
// valeurs : suite de nombres ; debut / fin : textes affichés aux deux bouts ; titre : ce que mesure la courbe.
// Variantes (look.courbe) : « tube » (ligne lumineuse), « aire » (ligne + surface remplie dessous), « barres » (colonnes qui poussent).
import { THREE, W, C, clamp, easeOut, back, glow, decor, plan, toX, toY, U, inkText, look, pick } from '/engine/templates/base.js';

export const VARIANTES_COURBE = ['tube', 'aire', 'barres'];

export function courbe(o) {
  const L = look(o), { from = 0, titre = '', valeurs, debut = '', fin = '', baisse = false, duree = 2.8 } = o;
  const variante = o.variante ?? L.courbe ?? pick(L.seed, VARIANTES_COURBE, 41);
  return (at) => {
    const b = decor(L.theme, L.seed + 19, L), th = b.th, T = inkText(th), T0 = at[from] ?? 0, col = baisse ? th.accent2 : th.accent;
    const x0 = 160, x1 = 860, yTop = 360, yBot = 880;
    const lo = Math.min(...valeurs), hi = Math.max(...valeurs), pad = (hi - lo || 1) * 0.12;
    const px = valeurs.map((v, i) => [x0 + (i / (valeurs.length - 1)) * (x1 - x0), yBot - ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (yBot - yTop)]);
    const curve = new THREE.CatmullRomCurve3(px.map(([x, y]) => new THREE.Vector3(toX(x), toY(y), 0)));
    const SEG = 240, RAD = 8, tube = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.05, RAD, false), new THREE.MeshBasicMaterial({ color: col }));
    if (variante !== 'barres') b.scene.add(tube);
    const lines = [];
    for (let i = 0; i <= 4; i++) { const y = toY(yTop + ((yBot - yTop) * i) / 4); lines.push(toX(x0), y, 0, toX(x1), y, 0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    b.scene.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: th.light ? 0x13214a : 0xffffff, transparent: true, opacity: 0.22 })));
    const head = glow(col, 1.2, 1), dot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshBasicMaterial({ color: th.ink })); b.scene.add(head, dot);
    const prog = (t) => { const p = clamp((t - T0) / duree); return p * p * (3 - 2 * p); };
    // échantillons de la courbe en pixels (pour l'aire)
    const samples = Array.from({ length: 121 }, (_, i) => { const q = curve.getPoint(i / 120); return [q.x / U + W / 2, 960 - q.y / U]; });
    const pointAt = (p) => curve.getPoint(clamp(p, 0, 1));
    return plan(b, {
      update(t) {
        b.tick(t); const p = prog(t);
        tube.geometry.setDrawRange(0, Math.floor(p * SEG) * RAD * 6);
        const pt = variante === 'barres' ? new THREE.Vector3(toX(x0 + p * (x1 - x0)), toY(px[Math.min(px.length - 1, Math.round(p * (px.length - 1)))][1]), 0) : pointAt(p);
        head.position.copy(pt); dot.position.copy(pt); head.visible = !th.light && p > 0.005; dot.visible = p > 0.005 && variante !== 'barres';
      },
      overlay(g, t) {
        const p = prog(t);
        if (titre) T(g, titre, W / 2, 290, { size: 44, weight: 800, color: th.ink });
        if (variante === 'aire' && p > 0.005) {
          const m = Math.max(1, Math.floor(p * 120)); g.save(); g.globalAlpha = 0.28; g.fillStyle = col;
          g.beginPath(); g.moveTo(samples[0][0], yBot); for (let i = 0; i <= m; i++) g.lineTo(samples[i][0], samples[i][1]); g.lineTo(samples[m][0], yBot); g.closePath(); g.fill(); g.restore();
        }
        if (variante === 'barres') {
          const nb = px.length, bw = ((x1 - x0) / nb) * 0.62;
          px.forEach(([x, y], i) => {
            const u = clamp(p * nb - i); if (u <= 0) return; const e = easeOut(u), h = (yBot - y) * e;
            g.save(); g.fillStyle = i === nb - 1 ? col : th.soft; g.globalAlpha = i === nb - 1 ? 1 : 0.8; g.fillRect(x - bw / 2, yBot - h, bw, h); g.restore();
          });
        }
        if (debut) { T(g, debut, px[0][0], px[0][1] - 62, { size: 54, weight: 900, align: 'left', alpha: clamp((t - T0) / 0.3) }); }
        if (fin && p > 0.97) { const k = back((t - T0 - duree * 0.95) / 0.45); g.save(); g.translate(x1, px.at(-1)[1] + (baisse ? 70 : -70)); g.scale(k, k); T(g, fin, 0, 0, { size: 84, weight: 900, color: col, align: 'right' }); g.restore(); }
      },
    });
  };
}
