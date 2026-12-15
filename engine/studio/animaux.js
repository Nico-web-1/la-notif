// Animaux de compagnie « peluche » : chiot, chaton, hamster, cochon d'Inde. Aucun modèle n'existe dans la bibliothèque Poly Haven : tout est construit ici.
// Style : formes douces et arrondies, grosse tête, grands yeux brillants, poil suggéré (reflet de peluche + grain). Pas de photoréalisme : ça ferait « jouet raté ».
//
//   const chien = animal('chiot', { humeur: 'triste', ry: 0.4, at: [0, 0, 0], taille: 0.3 });
//   s.add(chien);  s.on((t) => chien.userData.tick(t));         // respiration, clignement, queue, oreilles, regard
//   chien.userData.regard = [x, y, z];                          // point du monde que l'animal regarde (facultatif)
//
// espèces : 'chiot' | 'chaton' | 'hamster' | 'cochon'   (taille = hauteur réelle en mètres ; défauts 0,30 / 0,24 / 0,075 / 0,10)
// humeur  : 'content' (queue qui remue, langue du chiot) | 'triste' (tête basse et penchée, oreilles tombantes, gros yeux humides, queue immobile) | 'curieux' (tête penchée, oreilles dressées)
// look    : { couleur, claire, accent, yeux } pour changer le pelage ; `pelage` = suite de couleurs facultative pour les taches du cochon d'Inde
// Tout est fonction du temps t (rien ne s'accumule) : compatible avec le rendu image par image.
import { THREE, canvasTexture, clamp, mesh } from '/engine/studio/index.js';

const HAUTEUR = { chiot: 0.3, chaton: 0.24, hamster: 0.075, cochon: 0.1 };
const PALETTES = {
  chiot: { couleur: '#d9a066', claire: '#f6e2c4', accent: '#a8703c', yeux: '#2a1a10' },
  chaton: { couleur: '#b9bcc4', claire: '#f1eee9', accent: '#e9a3a8', yeux: '#7fc46b' },
  hamster: { couleur: '#e2b27a', claire: '#fbeedd', accent: '#f1a5ad', yeux: '#140c0a' },
  cochon: { couleur: '#c98b52', claire: '#f6efe3', accent: '#2f2018', yeux: '#140c0a' },
};

let fuzz;
const grain = () => {
  if (fuzz) return fuzz;
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  fuzz = canvasTexture(256, 256, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5200; i++) { const v = 90 + r() * 110 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 4); }
  });
  fuzz.colorSpace = THREE.NoColorSpace; fuzz.wrapS = fuzz.wrapT = THREE.RepeatWrapping; fuzz.repeat.set(5, 4);
  return fuzz;
};
const pelage = (c, extra = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.93, metalness: 0, sheen: 1, sheenRoughness: 0.42,
  sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.55), bumpMap: grain(), bumpScale: 0.9, ...extra });
const doux = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#ffffff'), clearcoat: 0.15 });
const noirBrillant = new THREE.MeshPhysicalMaterial({ color: '#08080a', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
const reflet = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const sphere = new THREE.SphereGeometry(1, 40, 28);

const ell = (m, r, at = [0, 0, 0], rot) => { const e = mesh(sphere, m, at); e.scale.set(...r); if (rot) e.rotation.set(...rot); return e; };
const groupe = (at = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...at); return g; };

// Œil : perle noire brillante (ou iris coloré + pupille pour le chaton) avec deux reflets ; `humide` agrandit le reflet (regard de pitié).
function oeil(rayon, { iris, humide = false } = {}) {
  const o = groupe(), ouvert = groupe();
  if (iris) {
    ouvert.add(ell(new THREE.MeshPhysicalMaterial({ color: iris, roughness: 0.2, clearcoat: 1 }), [rayon, rayon, rayon * 0.7]));
    ouvert.add(ell(noirBrillant, [rayon * 0.42, rayon * 0.82, rayon * 0.5], [0, 0, rayon * 0.3]));
  } else ouvert.add(ell(noirBrillant, [rayon, rayon * 1.08, rayon]));
  const z = rayon * 0.72;
  ouvert.add(ell(reflet, [rayon * (humide ? 0.3 : 0.25), rayon * (humide ? 0.3 : 0.25), rayon * 0.2], [rayon * 0.3, rayon * 0.38, z]));
  ouvert.add(ell(reflet, [rayon * 0.12, rayon * 0.12, rayon * 0.12], [-rayon * 0.32, -rayon * 0.34, z * 0.9]));
  o.add(ouvert); o.userData.ouvert = ouvert;
  return o;
}
const moustaches = (parent, at, n = 3, long = 0.11, ecart = 0.03, couleur = '#f4f4f0') => {
  const m = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.6 });
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const w = mesh(new THREE.CylinderGeometry(0.0016, 0.0009, long, 5), m, [at[0] + s * long * 0.5, at[1] + (i - (n - 1) / 2) * ecart, at[2]], false);
    w.rotation.z = Math.PI / 2 + s * (0.25 - i * 0.2) * -1; w.rotation.y = s * 0.35; parent.add(w);
  }
};

export function animal(espece = 'chiot', { at = [0, 0, 0], ry = 0, taille, humeur = 'content', look = {}, graine = 1 } = {}) {
  if (!HAUTEUR[espece]) throw new Error(`animal : espèce inconnue « ${espece} »`);
  const p = { ...PALETTES[espece], ...look };
  const racine = groupe(at), corps = groupe(), tete = groupe(), yeux = [], oreilles = [], queue = groupe(), pattes = [];
  const fourrure = pelage(p.couleur), clair = pelage(p.claire), accent = pelage(p.accent), rose = doux('#f2a0a8');
  const triste = humeur === 'triste', curieux = humeur === 'curieux';
  const ajouterYeux = (r, ecart, y, z, iris) => { for (const s of [-1, 1]) { const o = oeil(r, { iris, humide: triste }); o.position.set(s * ecart, y, z); o.rotation.y = s * 0.18; tete.add(o); yeux.push(o); } };

  if (espece === 'chiot') {
    corps.add(ell(fourrure, [0.17, 0.2, 0.19], [0, 0.2, -0.02]), ell(clair, [0.11, 0.14, 0.08], [0, 0.19, 0.12]));
    for (const s of [-1, 1]) {
      corps.add(ell(fourrure, [0.085, 0.09, 0.12], [s * 0.12, 0.09, -0.05]));
      const j = mesh(new THREE.CapsuleGeometry(0.035, 0.17, 8, 14), fourrure, [s * 0.07, 0.12, 0.12]); corps.add(j);
      corps.add(ell(clair, [0.045, 0.03, 0.058], [s * 0.07, 0.03, 0.15]));
    }
    tete.position.set(0, 0.42, 0.06);
    tete.add(ell(fourrure, [0.17, 0.15, 0.15]), ell(clair, [0.085, 0.062, 0.08], [0, -0.05, 0.12]), ell(new THREE.MeshPhysicalMaterial({ color: '#17100e', roughness: 0.3, clearcoat: 0.8 }), [0.024, 0.017, 0.018], [0, -0.03, 0.198]));
    ajouterYeux(0.04, 0.075, 0.035, 0.122);
    for (const s of [-1, 1]) { const b = ell(accent, [0.022, 0.008, 0.01], [s * 0.075, 0.095, 0.128], [0, 0, s * (triste ? 0.45 : 0.1)]); tete.add(b); }
    for (const s of [-1, 1]) { const o = ell(accent, [0.06, 0.115, 0.03], [s * 0.15, 0.0, 0.0], [0, 0, s * 0.5]); o.userData.base = s * 0.5; o.userData.s = s; tete.add(o); oreilles.push(o); }
    if (!triste) { const l = ell(rose, [0.028, 0.008, 0.045], [0, -0.083, 0.172], [0.3, 0, 0]); l.userData.langue = true; tete.add(l); }
    queue.position.set(0, 0.1, -0.19); const q = mesh(new THREE.CapsuleGeometry(0.03, 0.14, 8, 12), fourrure, [0, 0.07, -0.03]); q.rotation.x = -0.6; queue.add(q);
  } else if (espece === 'chaton') {
    corps.add(ell(fourrure, [0.14, 0.19, 0.17], [0, 0.19, -0.03]), ell(clair, [0.09, 0.14, 0.07], [0, 0.19, 0.1]));
    for (const s of [-1, 1]) {
      corps.add(ell(fourrure, [0.075, 0.085, 0.12], [s * 0.1, 0.085, -0.05]));
      corps.add(mesh(new THREE.CapsuleGeometry(0.028, 0.15, 8, 14), fourrure, [s * 0.055, 0.11, 0.1]));
      corps.add(ell(clair, [0.04, 0.026, 0.05], [s * 0.055, 0.028, 0.13]));
    }
    tete.position.set(0, 0.4, 0.05);
    tete.add(ell(fourrure, [0.15, 0.125, 0.125]), ell(clair, [0.06, 0.04, 0.05], [0, -0.04, 0.1]), ell(rose, [0.016, 0.012, 0.012], [0, -0.012, 0.145]));
    ajouterYeux(0.036, 0.062, 0.015, 0.092, p.yeux);
    for (const s of [-1, 1]) {
      const o = groupe([s * 0.085, 0.1, 0.0]), c = mesh(new THREE.ConeGeometry(0.052, 0.115, 24), fourrure, [0, 0.045, 0]), d = mesh(new THREE.ConeGeometry(0.032, 0.08, 24), rose, [0, 0.036, 0.012], false);
      c.scale.z = 0.5; d.scale.z = 0.4; o.add(c, d); o.rotation.z = -s * 0.3; o.userData.base = o.rotation.z; o.userData.s = s; tete.add(o); oreilles.push(o);
    }
    moustaches(tete, [0, -0.035, 0.105], 3, 0.11, 0.02);
    queue.position.set(0, 0.07, -0.18);
    const courbe = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.03, -0.1], [0.07, 0.1, -0.2], [0.17, 0.18, -0.17], [0.2, 0.3, -0.1]].map((a) => new THREE.Vector3(...a)));
    const q = mesh(new THREE.TubeGeometry(courbe, 32, 0.022, 12), fourrure, [0, 0, 0]); queue.add(q); queue.add(ell(clair, [0.024, 0.024, 0.024], [0.2, 0.3, -0.1]));
  } else if (espece === 'hamster') {
    corps.add(ell(fourrure, [0.2, 0.19, 0.2], [0, 0.19, 0]), ell(clair, [0.13, 0.14, 0.08], [0, 0.17, 0.14]));
    for (const s of [-1, 1]) corps.add(ell(rose, [0.035, 0.03, 0.045], [s * 0.1, 0.03, 0.12]), ell(rose, [0.026, 0.024, 0.032], [s * 0.05, 0.14, 0.2]));
    tete.position.set(0, 0.32, 0.1);
    tete.add(ell(fourrure, [0.17, 0.14, 0.15]), ell(clair, [0.07, 0.05, 0.06], [0, -0.035, 0.1]), ell(rose, [0.016, 0.012, 0.012], [0, -0.005, 0.155]));
    for (const s of [-1, 1]) { tete.add(ell(clair, [0.085, 0.075, 0.08], [s * 0.115, -0.04, 0.05])); tete.add(ell(new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: 0.4 }), [0.008, 0.016, 0.006], [s * 0.008, -0.05, 0.15])); }
    ajouterYeux(0.024, 0.066, 0.03, 0.125);
    for (const s of [-1, 1]) { const o = groupe([s * 0.1, 0.115, -0.015]); o.add(ell(fourrure, [0.042, 0.048, 0.015]), ell(rose, [0.028, 0.032, 0.012], [0, 0, 0.007])); o.rotation.z = -s * 0.25; o.userData.base = o.rotation.z; o.userData.s = s; tete.add(o); oreilles.push(o); }
    moustaches(tete, [0, -0.025, 0.13], 3, 0.085, 0.022);
    queue.position.set(0, 0.1, -0.19); queue.add(ell(fourrure, [0.03, 0.03, 0.03], [0, 0, 0]));
  } else { // cochon d'Inde
    corps.add(ell(fourrure, [0.2, 0.14, 0.3], [0, 0.14, -0.02]), ell(clair, [0.205, 0.145, 0.13], [0, 0.145, -0.14]));
    corps.add(ell(accent, [0.206, 0.146, 0.11], [0, 0.146, 0.07]));
    for (const s of [-1, 1]) corps.add(ell(rose, [0.034, 0.026, 0.045], [s * 0.075, 0.025, 0.28]));
    tete.position.set(0, 0.16, 0.3);
    tete.add(ell(fourrure, [0.135, 0.12, 0.14]), ell(clair, [0.075, 0.062, 0.07], [0, -0.03, 0.1]), ell(rose, [0.02, 0.014, 0.014], [0, -0.005, 0.165]));
    tete.add(ell(clair, [0.025, 0.07, 0.02], [0, 0.07, 0.115]));              // liste blanche sur le nez
    ajouterYeux(0.027, 0.075, 0.03, 0.105);
    for (const s of [-1, 1]) { const o = groupe([s * 0.1, 0.075, -0.02]); o.add(ell(accent, [0.05, 0.038, 0.016]), ell(rose, [0.036, 0.026, 0.012], [0, 0, 0.007])); o.rotation.set(0.2, 0, s * 0.7); o.userData.base = o.rotation.z; o.userData.s = s; tete.add(o); oreilles.push(o); }
    moustaches(tete, [0, -0.02, 0.14], 3, 0.1, 0.022);
    queue.position.set(0, 0.1, -0.3);
  }

  corps.add(queue, tete); racine.add(corps);
  const hNat = HAUTEUR[espece], k = (taille ?? hNat) / (espece === 'cochon' ? 0.32 : espece === 'hamster' ? 0.5 : 0.62);
  racine.scale.setScalar(k); racine.rotation.y = ry;
  racine.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const hautTete = tete.position.y, vitesse = espece === 'chiot' ? 9 : espece === 'chaton' ? 3.2 : 0;

  racine.userData.tick = (t) => {
    const r = Math.sin(t * (triste ? 3.2 : 2.3) + graine), ph = ((t * 0.29 + graine * 0.37) % 1);
    corps.scale.set(1 + 0.007 * r, 1 + 0.018 * r, 1 + 0.007 * r);
    const fermeture = ph < 0.035 ? Math.sin((ph / 0.035) * Math.PI) : 0;                                   // un clignement toutes les ~3,4 s
    for (const o of yeux) { o.userData.ouvert.scale.y = (1 - 0.92 * fermeture) * (triste ? 1.12 : 1); }
    let lacet = 0.12 * Math.sin(t * 0.6 + graine), tangage = 0.03 * Math.sin(t * 0.9), roulis = 0;
    const cible = racine.userData.regard;
    if (cible) { const dx = cible[0] - racine.position.x, dz = cible[2] - racine.position.z; lacet = clamp(Math.atan2(dx, dz) - racine.rotation.y, -0.75, 0.75); tangage += clamp(-(cible[1] - racine.position.y - hautTete * k) * 0.8, -0.3, 0.3); }
    if (triste) { tangage += 0.14; roulis = 0.1 * (1 + 0.1 * Math.sin(t * 0.8)); lacet *= 0.5; }
    if (curieux) { roulis = 0.3 * Math.sin(Math.min(t, 1.2) * 1.3); tangage -= 0.06; }
    tete.rotation.set(tangage, lacet, roulis);
    tete.position.y = hautTete - (triste ? 0.03 : 0);
    for (const o of oreilles) {
      const dev = triste ? o.userData.s * 0.55 : 0, tic = ((t * 0.17 + graine * 0.61 + (o.userData.s > 0 ? 0.3 : 0)) % 1) < 0.05 ? 0.35 * o.userData.s : 0;
      o.rotation.z = o.userData.base + dev + tic + (curieux ? -o.userData.s * 0.15 : 0);
    }
    queue.rotation.y = vitesse ? (triste ? 0.04 : 0.5) * Math.sin(t * vitesse) : 0;
    queue.rotation.x = triste ? 0.5 : 0;
    const l = tete.children.find((c) => c.userData.langue); if (l) l.scale.y = 0.008 * (1 + 0.6 * Math.max(0, Math.sin(t * 5)));
  };
  racine.userData.tick(0);
  return racine;
}
