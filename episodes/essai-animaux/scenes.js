// Essai animaux « peluche » : 4 espèces posées côte à côte, puis un chiot triste devant une gamelle vide.
import { THREE, shot, mat, mesh, mirrorFloor, floor, inOut, clamp, lerp } from '/engine/studio/index.js';
import { softbox, PRESETS } from '/engine/studio/fx.js';
import { animal } from '/engine/studio/animaux.js';

const base = (extra = {}) => ({ beauty: { samples: 24, aperture: 0.006, sunSize: 0.25, gloss: 0.012, shutter: 0.3 }, sky: { color: '#ffe9d2', intensity: 1.0 },
  light: softbox(PRESETS.or, '#030206'), env: 0.55, bg: ['#1a1220', '#2a1a20', 'rgba(255,170,110,.25)'], size: 0.45, lift: 275, transition: 'cut',
  sun: { pos: [-0.8, 1.4, 1], color: '#ffe0b0', intensity: 2.2 }, rim: { pos: [1, 0.6, -1], color: '#ff9a6a', intensity: 3 },
  exposure: 0.95, bloom: [0.18, 0.4, 0.96], dof: 0.5, vignette: 0.45, saturation: 1.08, streak: 0.2, aberration: 0.006, sharpen: 0.4, ...extra });

export const scenes = {
  quatre: async () => {
    const s = await shot(base());
    const a = [animal('chiot', { at: [-0.18, 0, 0.0], ry: 0.5, humeur: 'content', graine: 1 }), animal('chaton', { at: [0.2, 0, -0.06], ry: -0.4, humeur: 'curieux', graine: 2 }),
      animal('hamster', { at: [0.02, 0, 0.26], ry: 0.05, graine: 3 }), animal('cochon', { at: [0.0, 0, -0.1], ry: 0.2, graine: 4 })];
    s.add(...a, mirrorFloor({ size: 4, tint: '#120a12', reflect: 0.18, res: 720 }));
    s.on((t) => a.forEach((x) => x.userData.tick(t)));
    s.cam([{ k: 0, pos: [-0.1, 0.34, 1.75], look: [0, 0.14, 0.05] }, { k: 1, pos: [0.04, 0.26, 1.45], look: [0, 0.14, 0.05] }]);
    return s;
  },
  triste: async () => {
    const s = await shot(base({ bg: ['#0a0f1c', '#141626', 'rgba(120,150,255,.18)'], sun: { pos: [-0.8, 1.4, 1], color: '#c8d4ff', intensity: 1.6 } }));
    const chien = animal('chiot', { at: [0, 0, 0], ry: 0.25, humeur: 'triste', taille: 0.3 });
    const gamelle = mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.04, 40), mat.metal('#c9ccd6', 0.25), [0.19, 0.02, 0.17]);
    chien.userData.regard = [0.19, 0.02, 0.17];
    s.add(chien, gamelle, mirrorFloor({ size: 4, tint: '#0a0c14', reflect: 0.2, res: 720 }));
    s.on((t) => chien.userData.tick(t));
    s.cam([{ k: 0, pos: [0.1, 0.24, 1.2], look: [0.08, 0.17, 0] }, { k: 1, pos: [0.08, 0.22, 0.9], look: [0.08, 0.18, 0.02] }]);
    return s;
  },
};
