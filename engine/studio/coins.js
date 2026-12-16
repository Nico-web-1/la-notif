// Pièces frappées : listel, grènetis et « $ » en relief sur les faces (`signe: '€'` pour changer), tranche cannelée.
import { THREE, canvasTexture } from '/engine/studio/index.js';

/** { geometry, materials } pour swarm() ; `look` ajuste le métal (color de tranche, envMapIntensity, emissive…). */
export function struckCoin(radius = 0.011, thickness = 0.0026, { signe = '$', ...look } = {}) {
  const relief = (color) => canvasTexture(256, 256, (g) => {
    const tone = (v) => (color ? ['#8c6420', '#d8a845', '#ffe29a'][v] : ['#303030', '#808080', '#f0f0f0'][v]);
    g.fillStyle = tone(1); g.fillRect(0, 0, 256, 256);
    g.lineWidth = 18; g.strokeStyle = tone(2); g.beginPath(); g.arc(128, 128, 117, 0, 7); g.stroke();
    g.lineWidth = 9; g.strokeStyle = tone(0); g.beginPath(); g.arc(128, 128, 102, 0, 7); g.stroke();
    g.fillStyle = tone(2); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; g.beginPath(); g.arc(128 + Math.cos(a) * 87, 128 + Math.sin(a) * 87, 4.5, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 132px M'; g.lineJoin = 'round';
    g.lineWidth = 12; g.strokeStyle = tone(0); g.strokeText(signe, 128, 134); g.fillStyle = tone(2); g.fillText(signe, 128, 134);
  });
  const ridges = canvasTexture(1024, 8, (g) => { for (let i = 0; i < 128; i++) { g.fillStyle = i % 2 ? '#404040' : '#d0d0d0'; g.fillRect(i * 8, 0, 8, 8); } });
  const bump = relief(false); bump.colorSpace = THREE.NoColorSpace; ridges.colorSpace = THREE.NoColorSpace;
  const { color = '#dd9a2c', ...metal } = { metalness: 1, envMapIntensity: 0.85, emissive: '#3a1e00', emissiveIntensity: 0.14, ...look };
  const face = new THREE.MeshStandardMaterial({ ...metal, map: relief(true), bumpMap: bump, bumpScale: 2.2, roughness: look.roughness ?? 0.3 });
  const edge = new THREE.MeshStandardMaterial({ ...metal, color, bumpMap: ridges, bumpScale: 1.5, roughness: look.roughness ?? 0.34 });
  return { geometry: new THREE.CylinderGeometry(radius, radius, thickness, 36), materials: [edge, face, face] };
}
