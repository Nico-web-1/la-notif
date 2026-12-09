// Template « échelle » : du minuscule au gigantesque.
// etapes : [{ nom, taille, exp }]  exp = puissance de dix en mètres (atome ≈ -10, humain ≈ 0, Terre ≈ 7).
// Variantes (look.echelle) : « tunnel » (tunnel de lumière + règle à gauche) ou « cercles » (anneaux concentriques qui s'ajoutent).
import { THREE, W, C, clamp, easeOut, back, glow, glowTexture, decor, plan, toY, inkText, rng, look, pick } from '/engine/templates/base.js';

const DOT = glowTexture();
export const VARIANTES_ECHELLE = ['tunnel', 'cercles'];

export function echelle(o) {
  const L = look(o), { from = 0, titre = '', etapes } = o, variante = o.variante ?? L.echelle ?? pick(L.seed, VARIANTES_ECHELLE, 23);
  return (at) => {
    const b = decor(L.theme, L.seed + 9, L), th = b.th, T = inkText(th), n = etapes.length;
    const t0s = etapes.map((_, i) => at[from + i] ?? (at[from] ?? 0) + i * 1.6);
    const exps = etapes.map((e) => e.exp), lo = Math.min(...exps), hi = Math.max(...exps), frac = (e) => (e - lo) / (hi - lo || 1);
    const idx = (t) => { let k = 0; t0s.forEach((ts, i) => { if (t >= ts - 0.02) k = i; }); return k; };
    // tunnel
    const R = rng(L.seed + 40), N = 650, pos = new Float32Array(N * 3), pts = Array.from({ length: N }, () => ({ a: R() * 6.2832, r: 0.7 + Math.pow(R(), 1.6) * 6, z0: R() * 70 }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const tunnel = new THREE.Points(geo, new THREE.PointsMaterial({ map: DOT, color: th.glow, size: 0.3, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    const flight = (t) => t * 2.2 + t0s.reduce((s, ts) => s + 12 * (1 - Math.exp(-3 * Math.max(0, t - ts))), 0);
    const cy = variante === 'cercles' ? 640 : 560;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 160), new THREE.MeshBasicMaterial({ color: th.accent, transparent: true, opacity: 0.9 })); ring.position.y = toY(cy);
    const core = glow(th.accent, 3, 0.55); core.position.y = toY(cy);
    // cercles
    const orbs = etapes.map((e) => { const rad = 0.45 + 1.95 * frac(e.exp); const m = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.035, 8, 140), new THREE.MeshBasicMaterial({ color: th.soft, transparent: true, opacity: 0 })); m.position.y = toY(cy); return { m, rad }; });
    const dot = glow(th.accent, 0.9, 1); dot.position.y = toY(cy);
    if (variante === 'tunnel') b.scene.add(tunnel, ring, core); else { orbs.forEach((x) => b.scene.add(x.m)); b.scene.add(dot, core); }
    const rulerY = (e) => 880 - frac(e) * 540;
    return plan(b, {
      update(t) {
        b.tick(t); const k = idx(t), pulse = Math.exp(-4 * Math.max(0, t - t0s[k]));
        if (variante === 'tunnel') {
          const F = flight(t); pts.forEach((p, i) => pos.set([Math.cos(p.a) * p.r, Math.sin(p.a) * p.r + toY(cy), -60 + ((p.z0 + F) % 70)], i * 3)); geo.attributes.position.needsUpdate = true;
          ring.scale.setScalar(0.9 + pulse * 3.5); ring.material.opacity = 0.35 + 0.6 * pulse; core.scale.setScalar(3 + pulse * 5);
        } else {
          orbs.forEach((x, i) => { const u = clamp((t - t0s[i]) / 0.5); x.m.material.opacity = u * (i === k ? 1 : 0.4); x.m.material.color.set(i === k ? th.accent : th.soft); x.m.scale.setScalar(0.4 + 0.6 * easeOut(u)); });
          const r = orbs[k].rad * (0.4 + 0.6 * easeOut((t - t0s[k]) / 0.5)), a = t * 2.4;
          dot.position.set(Math.cos(a) * r, toY(cy) + Math.sin(a) * r, 0.1); core.scale.setScalar(2 + pulse * 4);
        }
      },
      overlay(g, t) {
        if (titre) T(g, titre, W / 2, 272, { size: 38, weight: 700, color: th.soft });
        const k = idx(t), e = etapes[k], ts = t0s[k], f = clamp((t - ts) / 0.4), s = back((t - ts) / 0.45);
        if (variante === 'tunnel') {
          g.save(); g.strokeStyle = th.soft; g.globalAlpha = 0.6; g.lineWidth = 4; g.beginPath(); g.moveTo(165, 340); g.lineTo(165, 880); g.stroke(); g.restore();
          etapes.forEach((st, i) => { g.fillStyle = i <= k ? th.accent : th.soft; g.globalAlpha = i <= k ? 1 : 0.45; g.beginPath(); g.arc(165, rulerY(st.exp), i === k ? 13 : 8, 0, 6.2832); g.fill(); g.globalAlpha = 1; });
          const prev = etapes[Math.max(0, k - 1)], m = easeOut((t - ts) / 0.6), my = rulerY(prev.exp) + (rulerY(e.exp) - rulerY(prev.exp)) * (k === 0 ? 1 : m);
          g.strokeStyle = th.ink; g.lineWidth = 5; g.beginPath(); g.arc(165, my, 22, 0, 6.2832); g.stroke();
          const size = Math.min(112, 640 / (e.nom.length * 0.68));
          g.save(); g.translate(580, 560); g.scale(s, s);
          T(g, e.nom, 0, 0, { size, weight: 900, alpha: f }); T(g, e.taille, 0, size * 0.62 + 34, { size: 62, weight: 800, color: th.accent, alpha: f }); g.restore();
        } else {
          const size = Math.min(104, 760 / (e.nom.length * 0.68));
          g.save(); g.translate(W / 2, 345); g.scale(s, s); T(g, e.nom, 0, 0, { size, weight: 900, alpha: f }); g.restore();
          T(g, e.taille, W / 2, 345 + size * 0.62 + 30, { size: 56, weight: 800, color: th.accent, alpha: f });
        }
      },
    });
  };
}
