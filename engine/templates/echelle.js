// Template « échelle » : zoom du minuscule au gigantesque. Un tunnel de lumière file vers toi à chaque changement d'échelle,
// une règle à gauche suit la progression.
// etapes : [{ nom, taille, exp }]  exp = puissance de dix en mètres (atome ≈ -10, humain ≈ 0, Terre ≈ 7).
import { THREE, W, C, clamp, easeOut, back, glow, glowTexture, decor, plan, toY, inkText, text, rng } from '/engine/templates/base.js';

const DOT = glowTexture();

export function echelle({ theme = 'cobalt', seed = 9, from = 0, titre = '', etapes }) {
  return (at) => {
    const b = decor(theme, seed), th = b.th, T = inkText(th), n = etapes.length;
    const t0s = etapes.map((_, i) => at[from + i] ?? (at[from] ?? 0) + i * 1.6);
    // tunnel
    const R = rng(seed + 40), N = 650, pos = new Float32Array(N * 3), pts = Array.from({ length: N }, () => ({ a: R() * 6.2832, r: 0.7 + Math.pow(R(), 1.6) * 6, z0: R() * 70 }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    b.scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ map: DOT, color: th.glow, size: 0.3, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })));
    const flight = (t) => t * 2.2 + t0s.reduce((s, ts) => s + 12 * (1 - Math.exp(-3 * Math.max(0, t - ts))), 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 160), new THREE.MeshBasicMaterial({ color: th.accent, transparent: true, opacity: 0.9 })); ring.position.y = toY(560); b.scene.add(ring);
    const core = glow(th.accent, 3, 0.55); core.position.y = toY(560); b.scene.add(core);
    const exps = etapes.map((e) => e.exp), lo = Math.min(...exps), hi = Math.max(...exps);
    const rulerY = (e) => 880 - ((e - lo) / (hi - lo || 1)) * 540; // 880 (petit) -> 340 (grand)
    const idx = (t) => { let k = 0; t0s.forEach((ts, i) => { if (t >= ts - 0.02) k = i; }); return k; };
    return plan(b, {
      update(t) {
        b.tick(t); const F = flight(t);
        pts.forEach((p, i) => pos.set([Math.cos(p.a) * p.r, Math.sin(p.a) * p.r + toY(560), -60 + ((p.z0 + F) % 70)], i * 3)); geo.attributes.position.needsUpdate = true;
        const k = idx(t), pulse = Math.exp(-4 * Math.max(0, t - t0s[k]));
        ring.scale.setScalar(0.9 + 0.35 * Math.sin(t * 2) * 0.1 + pulse * 3.5); ring.material.opacity = 0.35 + 0.6 * pulse; core.scale.setScalar(3 + pulse * 5);
      },
      overlay(g, t) {
        if (titre) T(g, titre, W / 2, 272, { size: 38, weight: 700, color: th.soft });
        const k = idx(t), e = etapes[k], ts = t0s[k], f = clamp((t - ts) / 0.4);
        // règle logarithmique à gauche
        g.save(); g.strokeStyle = th.soft; g.globalAlpha = 0.6; g.lineWidth = 4; g.beginPath(); g.moveTo(165, 340); g.lineTo(165, 880); g.stroke(); g.restore();
        etapes.forEach((s, i) => { g.fillStyle = i <= k ? th.accent : th.soft; g.globalAlpha = i <= k ? 1 : 0.45; g.beginPath(); g.arc(165, rulerY(s.exp), i === k ? 13 : 8, 0, 6.2832); g.fill(); g.globalAlpha = 1; });
        const prev = etapes[Math.max(0, k - 1)], m = easeOut((t - ts) / 0.6), my = rulerY(prev.exp) + (rulerY(e.exp) - rulerY(prev.exp)) * (k === 0 ? 1 : m);
        g.strokeStyle = th.ink; g.lineWidth = 5; g.beginPath(); g.arc(165, my, 22, 0, 6.2832); g.stroke();
        // nom et taille
        const size = Math.min(112, 640 / (e.nom.length * 0.68)), s = back((t - ts) / 0.45);
        g.save(); g.translate(580, 560); g.scale(s, s);
        T(g, e.nom, 0, 0, { size, weight: 900, alpha: f });
        T(g, e.taille, 0, size * 0.62 + 34, { size: 62, weight: 800, color: th.accent, alpha: f });
        g.restore();
      },
    });
  };
}
