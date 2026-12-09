// Template « duel » : deux barres 3D face à face, l'écart (× N) s'affiche en haut.
// a, b : { nom, valeur, unite?, couleur? }   log : échelle logarithmique quand l'écart est énorme.
// Variantes (look.duel) : « vertical-boite », « vertical-cylindre », « horizontal-boite », « horizontal-cylindre ».
import { THREE, W, C, clamp, easeOut, back, decor, plan, toX, toY, U, proj, fr, inkText, look, pick } from '/engine/templates/base.js';

export const VARIANTES_DUEL = ['vertical-boite', 'vertical-cylindre', 'horizontal-boite', 'horizontal-cylindre'];

export function duel(o) {
  const L = look(o), { from = 0, titre = '', a, b, log = false, decimales = 0 } = o;
  const [ori, forme] = (o.variante ?? L.duel ?? pick(L.seed, VARIANTES_DUEL, 22)).split('-'), vert = ori === 'vertical';
  return (at) => {
    const bd = decor(L.theme, L.seed + 7, L), th = bd.th, T = inkText(th), T0 = at[from] ?? 0;
    const maxLen = vert ? 360 : 640, base = 880, x0 = 170, thick = vert ? 230 : 150, cx = [330, 750], cy = [500, 720];
    const items = [a, b], vals = items.map((i) => i.valeur), mx = Math.max(...vals), mn = Math.min(...vals), span = Math.log10(mx) - Math.log10(mn) || 1;
    const hs = vals.map((v) => (log ? maxLen * (0.16 + 0.84 * (Math.log10(v) - Math.log10(mn)) / span) : Math.max((maxLen * v) / mx, 14)));
    const cols = items.map((it, i) => it.couleur ?? (i ? th.accent2 : th.accent));
    bd.scene.add(new THREE.DirectionalLight(0xffffff, 3.2).translateX(-4).translateY(6).translateZ(8), new THREE.AmbientLight(0xffffff, th.light ? 1.6 : 0.9));
    const ground = new THREE.Mesh(new THREE.BoxGeometry(vert ? 7 : 0.04, vert ? 0.04 : 7.6, 2), new THREE.MeshBasicMaterial({ color: th.light ? 0x13214a : 0xffffff, transparent: true, opacity: 0.5 }));
    if (vert) ground.position.y = toY(base) - 0.02; else { ground.position.x = toX(x0) - 0.02; ground.position.y = toY(600); }
    bd.scene.add(ground);
    const bars = items.map((it, i) => {
      const geo = forme === 'cylindre' ? new THREE.CylinderGeometry((thick * U) / 2, (thick * U) / 2, 1, 40) : new THREE.BoxGeometry(vert ? thick * U : 1, vert ? 1 : thick * U, 1.4);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.35, metalness: 0.1 }));
      if (forme === 'cylindre' && !vert) m.rotation.z = Math.PI / 2;
      if (vert) m.position.x = toX(cx[i]); else m.position.y = toY(cy[i]);
      bd.scene.add(m); return m;
    });
    const grow = (t) => [clamp(easeOut((t - T0 - 0.15) / 1.1)), clamp(easeOut((t - T0 - 0.7) / 1.1))];
    const ratio = mx / mn, ratioTxt = '× ' + (ratio >= 10 ? fr(Math.round(ratio)) : fr(ratio, 1));
    const topOf = (i, g) => new THREE.Vector3(toX(cx[i]), toY(base) + hs[i] * U * g, 0.7);
    return plan(bd, {
      update(t) {
        bd.tick(t); const gg = grow(t).map((x) => Math.max(x, 0.0001));
        bars.forEach((m, i) => {
          const len = hs[i] * U * gg[i];
          if (vert) { m.scale.y = len; m.position.y = toY(base) + len / 2; }
          else if (forme === 'cylindre') { m.scale.y = len; m.position.x = toX(x0) + len / 2; }
          else { m.scale.x = len; m.position.x = toX(x0) + len / 2; }
        });
        bd.cam.position.set(vert ? Math.sin(t * 0.5) * 0.7 : 0.4, vert ? 0.25 : Math.sin(t * 0.5) * 0.5, 14);
      },
      overlay(g, t) {
        if (titre) T(g, titre, W / 2, 272, { size: 38, weight: 700, color: th.soft });
        const gg = grow(t);
        items.forEach((it, i) => {
          const txt = fr(it.valeur * gg[i], decimales) + (it.unite ? ' ' + it.unite : '');
          if (vert) {
            const top = proj(topOf(i, Math.max(gg[i], 0.0001)), bd.cam);
            if (gg[i] > 0.04) T(g, txt, cx[i], top.y - 62, { size: 72, weight: 900, color: cols[i] });
            T(g, it.nom, cx[i], 945, { size: it.nom.length > 12 ? 36 : 44, weight: 800, alpha: clamp((t - T0) / 0.3) });
          } else {
            T(g, it.nom, x0, cy[i] - 112, { size: 46, weight: 800, align: 'left', alpha: clamp((t - T0) / 0.3) });
            if (gg[i] > 0.04) T(g, txt, x0 + hs[i] * gg[i] - 18, cy[i], { size: Math.min(64, hs[i] * gg[i] / (txt.length * 0.62)), weight: 900, align: 'right', color: th.light ? '#ffffff' : '#14172b', shadow: false });
          }
        });
        const k = back((t - T0 - 1.5) / 0.5); if (t > T0 + 1.5) { g.save(); g.translate(W / 2, vert ? 350 : 345); g.scale(k, k); T(g, ratioTxt, 0, 0, { size: 120, weight: 900, color: th.light ? th.accent2 : th.accent }); g.restore(); }
      },
    });
  };
}
