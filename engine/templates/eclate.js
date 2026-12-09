// Template « vue éclatée » : un objet fait de couches se sépare, chaque couche est nommée par un trait.
// parts : [{ nom, forme: 'plaque' | 'disque' | 'boule', l, h, couleur }]  (de bas en haut ; l = largeur ou diamètre, h = épaisseur)
import { THREE, W, C, clamp, easeOut, back, glow, decor, plan, toX, toY, U, proj, inkText } from '/engine/templates/base.js';

export function eclate({ theme = 'braise', seed = 17, from = 0, titre = '', parts }) {
  return (at) => {
    const b = decor(theme, seed), th = b.th, T = inkText(th), T0 = at[from] ?? 0, n = parts.length;
    const group = new THREE.Group(); group.position.set(toX(330), toY(640), 0); b.scene.add(group);
    b.scene.add(new THREE.DirectionalLight(0xffffff, 3.4).translateX(-4).translateY(7).translateZ(6), new THREE.AmbientLight(0xffffff, th.light ? 1.5 : 0.8));
    const meshes = parts.map((p, i) => {
      const l = (p.l ?? 2.4) * 0.82, h = p.h ?? 0.28, mat = new THREE.MeshStandardMaterial({ color: p.couleur ?? [th.accent, th.accent2, 0x8fa3d9, 0xdadfea, 0x57657f][i % 5], roughness: 0.4, metalness: 0.25 });
      const geo = p.forme === 'disque' ? new THREE.CylinderGeometry(l / 2, l / 2, h, 48) : p.forme === 'boule' ? new THREE.SphereGeometry(l / 2, 40, 28) : new THREE.BoxGeometry(l, h, l);
      const m = new THREE.Mesh(geo, mat); group.add(m); return m;
    });
    const spacing = (e) => 0.1 + e * 0.78; // espace entre couches : serré -> éclaté
    const place = (e) => {
      const hs = parts.map((p) => p.forme === 'boule' ? (p.l ?? 2.4) * 0.82 : (p.h ?? 0.28)), total = hs.reduce((a, x) => a + x, 0) + spacing(e) * (n - 1);
      let y = -total / 2; meshes.forEach((m, i) => { m.position.y = y + hs[i] / 2; y += hs[i] + spacing(e); });
    };
    return plan(b, {
      update(t) {
        b.tick(t); const e = easeOut((t - T0 - 0.5) / 1.6);
        place(e); group.rotation.set(0.5, t * 0.45, 0);
      },
      overlay(g, t) {
        if (titre) T(g, titre, W / 2, 272, { size: 38, weight: 700, color: th.soft });
        parts.forEach((p, i) => {
          const ts = at[from + 1 + i] ?? T0 + 1.2 + i * 0.5; if (t < ts) return;
          const a = clamp((t - ts) / 0.3), pt = proj(meshes[i].getWorldPosition(new THREE.Vector3()), b.cam), ly = pt.y;
          g.save(); g.globalAlpha = a; g.strokeStyle = th.accent; g.lineWidth = 4; g.fillStyle = th.accent;
          g.beginPath(); g.arc(pt.x, ly, 8, 0, 6.2832); g.fill();
          g.beginPath(); g.moveTo(pt.x, ly); g.lineTo(560, ly); g.stroke(); g.restore();
          T(g, p.nom, 572, ly, { size: p.nom.length > 16 ? 36 : 42, align: 'left', weight: 800, alpha: a });
        });
      },
    });
  };
}
