// La Notif : Dunkin' Chile envoie ses recettes vers l'espace (template « échelle », plan propre : l'antenne-gobelet).
import { accroche, echelle, liste } from '/engine/templates/index.js';
import { decor, plan, toY, inkText, THREE, W, clamp, easeOut, back, glow, rng, tag } from '/engine/templates/base.js';
import { outro } from '/engine/kit.js';
const LOOK = {"seed":978718329,"theme":"violet","teinte":0.007,"motif":"points","accroche":"trait","kicker":"crochets","camera":"recule","liste":"barres","echelle":"cercles"};

// Plan propre : une antenne en forme de gobelet de café qui émet des ondes et du code binaire.
function antenne(o) {
  return (at) => {
    const b = decor(LOOK.theme, LOOK.seed + 21, LOOK), th = b.th, T = inkText(th), T0 = at[0] ?? 0;
    b.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3, 4, 6); b.scene.add(sun);
    const cup = new THREE.Group(), base = toY(930);
    // profil du gobelet : étroit en bas, large en haut
    const prof = [[0, 0], [0.78, 0], [0.82, 0.08], [1.12, 2.5], [1.12, 2.56]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshStandardMaterial({ color: th.accent, roughness: 0.45, metalness: 0.1 }));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 0.97, 0.42, 64, 1, true), new THREE.MeshStandardMaterial({ color: th.accent2, roughness: 0.4, side: THREE.DoubleSide }));
    band.position.y = 1.25;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.2, 0.28, 64), new THREE.MeshStandardMaterial({ color: 0xf4eefc, roughness: 0.35 }));
    lid.position.y = 2.7;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
    dome.position.y = 2.84;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    mast.position.y = 3.6;
    const tip = glow(th.accent2, 1.2, 1); tip.position.y = 4.05;
    // armature métallique (l'antenne est une structure)
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.LatheGeometry(prof, 10)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
    cup.add(body, band, lid, dome, mast, tip, frame);
    cup.position.y = base; cup.scale.setScalar(0.8); cup.position.x = -1.0; b.scene.add(cup);
    // ondes radio
    const waves = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 120), new THREE.MeshBasicMaterial({ color: th.accent2, transparent: true, opacity: 0 })); m.rotation.x = Math.PI / 2.4; b.scene.add(m); return m; });
    const R = rng(LOOK.seed + 77), bits = Array.from({ length: 26 }, () => ({ x: (R() - 0.5) * 520, v: 120 + R() * 140, o: R() * 3, d: R() > 0.5 ? '1' : '0', s: 34 + R() * 26 }));
    const tipY = 930 - 4.05 * 0.8 / ((2 * 14 * Math.tan(25 * Math.PI / 180)) / 1920);
    return plan(b, {
      update(t) {
        b.tick(t);
        const k = back(clamp(t / 0.9));
        cup.position.y = base - (1 - k) * 4; cup.rotation.y = -1.2 + k * 1.2 + Math.sin(t * 0.6) * 0.35;
        cup.rotation.z = Math.sin(t * 1.1) * 0.03;
        waves.forEach((m, i) => { const u = (((t - 0.6) * 0.55 + i / waves.length) % 1 + 1) % 1; m.position.set(-1.0, toY(tipY) + u * 0.6, 0); m.scale.setScalar(0.25 + u * 2.1); m.material.opacity = t < 0.6 ? 0 : 0.85 * (1 - u); });
        tip.scale.setScalar(1 + 0.5 * Math.abs(Math.sin(t * 4)));
      },
      overlay(g, t) {
        bits.forEach((p) => { const u = ((t * p.v / 600 + p.o) % 1); const y = tipY - 10 - u * 100; if (t < 0.8) return; T(g, p.d, W / 2 - 147 + p.x * (0.3 + 0.6 * u), y, { size: p.s, weight: 800, color: th.accent2, alpha: 0.75 * (1 - u), shadow: false }); });
        tag(g, 'MAMALLUCA · CHILI', 300, t - T0, th.accent);
        const t8 = at[2] ?? T0 + 2, f = clamp((t - t8) / 0.3), s = back((t - t8) / 0.45);
        if (t >= t8) { g.save(); g.translate(W / 2 + 195, 700); g.scale(s, s); T(g, '+ de 8 m', 0, 0, { size: 74, weight: 900, color: th.ink, alpha: f }); g.restore(); }
      },
    });
  };
}

export const scenes = {
  hook:    accroche({ look: LOOK, kicker: 'DUNKIN’', titre: 'DES DONUTS\nPOUR LES\nALIENS' }),
  antenne: antenne({}),
  message: liste({ look: LOOK, titre: 'LE MESSAGE', from: 0, items: ['Depuis le 30 novembre', 'Menu et recettes', 'Charte de la marque'] }),
  trajet:  echelle({ look: LOOK, titre: 'temps de trajet du signal', from: 0, etapes: [
    { nom: 'LUNE', taille: '1,3 seconde', exp: 0.107 },
    { nom: 'PLUTON', taille: '≈ 5 heures', exp: 4.246 },
    { nom: 'ALPHA DU CENTAURE', taille: '4,4 ans', exp: 8.14 },
  ] }),
  seti:    liste({ look: LOOK, titre: 'SETI INSTITUTE', from: 1, items: ['Signal trop faible', 'Indétectable dès Pluton', 'Se signaler : risqué'] }),
  cta: outro,
};
