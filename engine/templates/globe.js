// Template « globe » : la Terre tourne et s'arrête sur un lieu précis, marqué par des ondes.
// lat, lon en degrés (lon est positive à l'est). lieu : nom affiché ; detail : précision en dessous.
import { THREE, W, C, clamp, easeOut, back, glow, camera, decor, plan, toY, inkText } from '/engine/templates/base.js';
import { texture, atmosphere } from '/engine/kit.js';

function ringTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, 6.2832); g.stroke(); return new THREE.CanvasTexture(c);
}

export function globe({ theme = 'nuit', seed = 13, from = 0, lat, lon, lieu = '', detail = '', jour = true }) {
  return (at) => {
    const b = decor(theme, seed), th = b.th, T = inkText(th), T0 = at[from] ?? 0;
    const R = 2.8, cy = toY(590);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: texture(jour ? 'earth-blue-marble.jpg' : 'earth-night.jpg'), roughness: 1, emissive: jour ? 0x000000 : 0xffffff, emissiveMap: jour ? null : texture('earth-night.jpg'), emissiveIntensity: jour ? 0 : 0.9 }));
    const air = atmosphere(R, th.glow, 3.4, 1.7);
    const holder = new THREE.Group(); holder.position.y = cy; holder.add(earth, air); b.scene.add(holder);
    const sun = new THREE.DirectionalLight(0xffffff, 3); sun.position.set(-5, 5, 8); b.scene.add(sun, new THREE.AmbientLight(0x6b7fb8, 0.7));
    // position du lieu sur la sphère (repère de SphereGeometry : longitude 0 vers +x)
    const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
    const local = new THREE.Vector3(Math.cos(lo) * Math.cos(la), Math.sin(la), -Math.sin(lo) * Math.cos(la)).multiplyScalar(R * 1.004);
    const alpha = Math.atan2(local.x, local.z); // azimut du lieu : on tourne de -alpha autour de y, puis on incline de lat autour de x
    const pin = glow(th.accent, 0.55, 1); pin.position.copy(local); earth.add(pin);
    const tex = ringTexture();
    const waves = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: th.accent, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); s.position.copy(local); earth.add(s); return s; });
    return plan(b, {
      update(t, p) {
        b.tick(t);
        const k = easeOut((t - T0 + 0.2) / 2.2);
        earth.rotation.set(0, 0, 0); holder.rotation.set(la * k, 0, 0);
        earth.rotation.y = -alpha + (1 - k) * 3.6;
        const arrived = clamp((t - T0 - 1.6) / 0.4);
        pin.material.opacity = arrived; pin.scale.setScalar(0.4 + 0.25 * Math.sin(t * 6) * arrived);
        waves.forEach((s, i) => { const u = (((t - T0) * 0.8 + i / 3) % 1 + 1) % 1; s.scale.setScalar(0.3 + u * 2.2); s.material.opacity = arrived * 0.9 * (1 - u); });
        b.cam.position.z = 14 - p * 1.4;
      },
      overlay(g, t) {
        const a = clamp((t - T0 - 1.4) / 0.3), k = back((t - T0 - 1.4) / 0.45);
        if (!lieu || t < T0 + 1.4) return;
        g.save(); g.translate(W / 2, 330); g.scale(k, k); T(g, lieu, 0, 0, { size: Math.min(100, 760 / (lieu.length * 0.66)), weight: 900, color: th.accent, alpha: a }); g.restore();
        if (detail) T(g, detail, W / 2, 410, { size: 42, weight: 700, color: th.soft, alpha: clamp((t - T0 - 1.8) / 0.3) });
      },
    });
  };
}
