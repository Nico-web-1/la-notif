// Template « duel » : deux barres 3D face à face, l'écart (× N) s'affiche en haut.
// a, b : { nom, valeur, unite?, couleur? }   log : échelle logarithmique quand l'écart est énorme.
import { THREE, W, C, clamp, easeOut, back, decor, plan, toX, toY, U, proj, fr, inkText, text } from '/engine/templates/base.js';

export function duel({ theme = 'violet', seed = 7, from = 0, titre = '', a, b, log = false, decimales = 0 }) {
  return (at) => {
    const bd = decor(theme, seed), th = bd.th, T = inkText(th), T0 = at[from] ?? 0;
    const maxH = 360, base = 880, wpx = 230, cx = [330, 750];
    const items = [a, b], vals = items.map((i) => i.valeur), mx = Math.max(...vals), mn = Math.min(...vals);
    const span = Math.log10(mx) - Math.log10(mn) || 1;
    const hs = vals.map((v) => (log ? maxH * (0.16 + 0.84 * (Math.log10(v) - Math.log10(mn)) / span) : Math.max((maxH * v) / mx, 14)));
    const cols = items.map((it, i) => it.couleur ?? (i ? th.accent2 : th.accent));
    bd.scene.add(new THREE.DirectionalLight(0xffffff, 3.2).translateX(-4).translateY(6).translateZ(8), new THREE.AmbientLight(0xffffff, th.light ? 1.6 : 0.9));
    const ground = new THREE.Mesh(new THREE.BoxGeometry(7, 0.04, 2), new THREE.MeshBasicMaterial({ color: th.light ? 0x13214a : 0xffffff, transparent: true, opacity: 0.5 }));
    ground.position.y = toY(base) - 0.02; bd.scene.add(ground);
    const bars = items.map((it, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(wpx * U, 1, 1.4), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.35, metalness: 0.1 }));
      m.position.x = toX(cx[i]); bd.scene.add(m);
      return m;
    });
    const ratio = mx / mn, ratioTxt = '× ' + (ratio >= 10 ? fr(Math.round(ratio)) : fr(ratio, 1));
    const topOf = (i, g) => new THREE.Vector3(toX(cx[i]), toY(base) + hs[i] * U * g, 0.7);
    return plan(bd, {
      update(t) {
        bd.tick(t);
        const g = [easeOut((t - T0 - 0.15) / 1.1), easeOut((t - T0 + 0.35) / 1.1)];
        // la barre « b » se lève après « a » ; l'ordre d'apparition suit le texte
        const gg = [clamp(g[0], 0.0001, 1), clamp(easeOut((t - T0 - 0.7) / 1.1), 0.0001, 1)];
        bars.forEach((m, i) => { const hu = hs[i] * U * gg[i]; m.scale.y = hu; m.position.y = toY(base) + hu / 2; });
        bd.cam.position.set(Math.sin(t * 0.5) * 0.7, 0.25, 14);
      },
      overlay(g, t) {
        if (titre) T(g, titre, W / 2, 272, { size: 38, weight: 700, color: th.soft });
        const gg = [clamp(easeOut((t - T0 - 0.15) / 1.1)), clamp(easeOut((t - T0 - 0.7) / 1.1))];
        items.forEach((it, i) => {
          const top = proj(topOf(i, Math.max(gg[i], 0.0001)), bd.cam);
          if (gg[i] > 0.04) T(g, fr(it.valeur * gg[i], decimales) + (it.unite ? ' ' + it.unite : ''), cx[i], top.y - 62, { size: 72, weight: 900, color: cols[i] });
          T(g, it.nom, cx[i], 945, { size: it.nom.length > 12 ? 36 : 44, weight: 800, alpha: clamp((t - T0) / 0.3) });
        });
        const k = back((t - T0 - 1.5) / 0.5); if (t > T0 + 1.5) { g.save(); g.translate(W / 2, 350); g.scale(k, k); T(g, ratioTxt, 0, 0, { size: 120, weight: 900, color: th.light ? th.accent2 : th.accent }); g.restore(); }
      },
    });
  };
}
