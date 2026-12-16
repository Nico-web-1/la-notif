// Essai « couleurs joyeuses » : deux ambiances claires et saturées (soleil, bonbon) avec des objets glossy et des peluches.
import { THREE, shot, mat, mesh, mirrorFloor } from '/engine/studio/index.js';
import { softbox, PRESETS } from '/engine/studio/fx.js';
import { animal } from '/engine/studio/animaux.js';

const base = (preset, bg, extra = {}) => ({ beauty: { samples: 24, aperture: 0.006, sunSize: 0.25, gloss: 0.012, shutter: 0.3 }, sky: { color: '#fff3d6', intensity: 1.2 },
  light: softbox(PRESETS[preset], '#2a1f3a'), env: 0.55, bg, size: 0.45, lift: 275, transition: 'cut',
  sun: { pos: [-0.8, 1.4, 1], color: '#fff0c8', intensity: 2.6 }, rim: { pos: [1, 0.6, -1], color: '#ff9ac0', intensity: 2.2 },
  exposure: 0.9, bloom: [0.1, 0.4, 0.98], dof: 0.5, vignette: 0.3, saturation: 1.3, streak: 0.1, aberration: 0.004, sharpen: 0.4, ...extra });
const bille = (c, r, at) => mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }), at);

export const scenes = {
  soleil: async () => {
    const s = await shot(base('soleil', ['#ffc83a', '#ff6f4f', 'rgba(255,255,200,.35)']));
    const h = animal('hamster', { at: [-0.1, 0, 0.1], ry: 0.4, graine: 3, taille: 0.1 }), c = animal('chaton', { at: [0.2, 0, -0.05], ry: -0.4, humeur: 'curieux', graine: 2, taille: 0.3 });
    const b = [bille('#3fd0e0', 0.05, [-0.3, 0.05, 0.12]), bille('#ff5fa2', 0.04, [0.02, 0.04, 0.3]), bille('#7a5cff', 0.06, [0.38, 0.06, 0.2])];
    s.add(h, c, ...b, mirrorFloor({ size: 4, tint: '#1fb6a8', reflect: 0.3, res: 720 }));
    s.on((t) => { h.userData.tick(t); c.userData.tick(t); });
    s.cam([{ k: 0, pos: [-0.05, 0.3, 1.5], look: [0.05, 0.13, 0.05] }, { k: 1, pos: [0.05, 0.25, 1.2], look: [0.05, 0.13, 0.05] }]);
    return s;
  },
  bonbon: async () => {
    const s = await shot(base('bonbon', ['#35b8ff', '#ff5fa8', 'rgba(255,255,255,.3)']));
    const c = animal('chiot', { at: [0, 0, 0], ry: 0.3, humeur: 'content', taille: 0.3 });
    const b = [bille('#ffe14d', 0.06, [-0.3, 0.06, 0.1]), bille('#37d67a', 0.045, [0.28, 0.045, 0.15]), bille('#ff6a3d', 0.07, [0.22, 0.07, -0.1])];
    s.add(c, ...b, mirrorFloor({ size: 4, tint: '#7a4bd8', reflect: 0.3, res: 720 }));
    s.on((t) => c.userData.tick(t));
    s.cam([{ k: 0, pos: [0.1, 0.28, 1.35], look: [0.02, 0.17, 0] }, { k: 1, pos: [0.06, 0.24, 1.05], look: [0.02, 0.18, 0] }]);
    return s;
  },
};
