// « La femme sans visage » (Mujina) : tout se cale sur les mots de la voix.
import { THREE, Film, clamp, lerp, entre, lin, elan } from '/engine/marionnettes/monde.js';
import { fosseSousLaLune, coteNoire, boisAuxYeux, etalDeNouilles } from './decors.js';
import { FEMME, MARCHAND, VENDEUR } from './fiches.js';

export default async ({ V, qualite }) => {
  const film = new Film({ duree: V.duree, qualite }), net = (s) => s.toLowerCase().replace(/[^\wàâäéèêëîïôöùûüçœ']/g, '');
  const mot = (m, n = 1) => { let k = 0; for (const w of V.mots) if (net(w.aff) === net(m) && ++k === n) return w.t0; throw new Error(`mot introuvable : ${m} (${n})`); };
  const parle = (t) => { const f = t * 30, i = Math.floor(f), e = V.energie; return clamp(lerp(e[i] || 0, e[i + 1] || 0, f - i) * 1.15 - 0.08); };
  const K = [], cam = (l, ...cles) => K.push(...cles.map(([t, pos, vise, o]) => ({ t, l, pos, vise, ...o })));
  const bas = { a: [8, 6] }, ouverte = 'ouverte', cache = { a: [118, -128], main: ouverte }, cacheDos = { a: [118, -128], main: ouverte, derriere: true }, front = { a: [165, -62], main: ouverte }, giron = { a: [24, 112], main: 'poing' };
  const sanglot = (t, k = 1) => k * (2.6 * Math.max(0, Math.sin(t * 8.4)) ** 2) * (0.55 + 0.45 * Math.sin(t * 1.9));

  // ---------- lieux ----------
  const A = fosseSousLaLune(film, 'fossé'), B = coteNoire(film, 'côte'), C = fosseSousLaLune(film, 'le même fossé'), D = boisAuxYeux(film, 'bois'), E = etalDeNouilles(film, 'étal'), F = fosseSousLaLune(film, 'la question');
  const T1 = mot('Tokyo') - 0.05, T2 = mot('Au', 2) - 0.02, T3 = mot('hurle') - 0.36, T4 = mot('Enfin') - 0.02, T5 = mot('toi') - 0.16;
  const passages = [[A, [4.6, 0.2], B, [0, 5.2], 'TOKYO, JADIS', T1], [B, [4.6, 0.3], C, [0, 5.2], 'LE FOSSÉ', T2], [C, [4.6, 0.2], D, [0, 5.2], 'IL S’ENFUIT', T3], [D, [4.6, 0.3], E, [0, 5.2], 'UNE LUMIÈRE', T4], [E, [4.6, 0.2], F, [0, 5.2], 'ET TOI ?', T5]];
  for (const [a, pa, b, pb, txt] of passages) film.relier(a, pa, b, pb, txt, { fond: '#1b1218', encre: '#e7d9bd' });
  const R1 = mot('visage') - 0.04, R2 = mot("d'yeux") - 0.08, R3 = mot('Lisse') - 0.04; // les trois révélations
  const R4 = Math.min(mot('chemin') + 0.45, V.duree - 1.1); // la quatrième, pour toi, après la question
  film.sons = [];
  const penombre = new THREE.Color(), clair = new THREE.Color('#bccdf0');
  const flamme = (t) => { const a = mot('lumière') - 0.05, b = mot("s'éteint") + 0.12; return t < a ? 1 : t > b ? 0 : (Math.sin(t * 47) > 0.1 ? 0.75 : 0.15) * (1 - lin(t, a, b) * 0.5); };

  // ---------- 1. l'accroche : elle pleure, elle se retourne ----------
  { const tu = mot('Tu'), el = mot('Elle'), el2 = mot('elle');
    const f = A.perso(FEMME, { x: 0, z: -0.65, y: -0.3 });
    A.quand((t) => { const tour = entre(t, el - 0.02, el + 0.62); f.angle = Math.PI * (1 - tour);
      const lache = entre(t, R1, R1 + 0.5), dA = { a: [lerp(118, 24, lache), lerp(-128, 108, lache)], main: ouverte }; f.pose = tour < 0.5 ? { humeur: 'neutre', hoche: sanglot(t, 1.7), dy: sanglot(t, 1.2), tete: 5 + 2 * Math.sin(t * 1.3), g: giron, d: cacheDos } : { sansVisage: true, manche: 1 - entre(t, el2 - 0.02, R1 + 0.06), tete: lerp(9, -7, entre(t, R1 - 0.2, R1 + 0.5)), hoche: sanglot(t, 1 - entre(t, el, el + 0.6)), g: giron, d: dA, cligne: false }; });
    cam(A, [0, [0.36, 1.33, 1.25], [0.01, 1.11, -0.65]], [mot('bord'), [0.14, 1.26, 2.3], [0, 1.02, -0.65]], [tu + 0.25, [0.1, 1.22, 2.05], [0, 1.03, -0.65]], [el + 0.25, [0.03, 1.16, 1.5], [0, 1.06, -0.65]], [R1 - 0.1, [0.02, 1.15, 1.25], [0, 1.08, -0.65]], [R1 + 0.2, [0, 1.15, 0.86], [-0.01, 1.14, -0.65]], [T1 - 0.26, [0, 1.15, 0.78], [-0.01, 1.14, -0.65]]);
    film.sons.push(['sanglot', 0.15, 2.8], ['goutte', 1.1], ['goutte', 2.2], ['pas_lents', tu - 0.05, 1.0], ['grincement', el, 0.7], ['montee', R1 - 1.55, 1.56], ['apparition', R1]); }

  // ---------- 2. la côte : quelqu'un attend en haut ; le marchand monte quand même ----------
  { const no = mot('noire'), so = mot('soir'), mo = mot('monte'), un = mot('Un'), pa = mot('passe');
    const m = B.perso(MARCHAND, { x: 0.1, z: 2.4 });
    B.quand((t) => { B.guetteur.visible = t > no - 0.1 && t < mo + 0.3 && !(t > mo + 0.02 && t < mo + 0.12); m.visible = t > un - 0.05; m.angle = Math.PI; const k = lin(t, un - 0.05, T2); m.z = lerp(1.5, -1.1, k); m.x = lerp(-0.12, 0.14, k); m.pose = { marche: t * 1.35, g: bas, d: { a: [52, 96], main: 'poing', tient: 'lanterne', droit: true } }; });
    cam(B, [T1 + 0.36, [0, 1.5, 4.4], [0.06, 1.5, -2]], [no, [0.05, 1.8, 2.8], [0.15, 2.0, -3.8]], [so + 0.2, [0.11, 2.08, 0.6], [0.19, 2.26, -5.4]], [mo + 0.2, [0.18, 2.24, -2.3], [0.2, 2.27, -5.9]], [un + 0.22, [0.12, 1.8, 3.3], [0.1, 1.45, -2]], [T2 - 0.27, [0.1, 1.7, 2.9], [0.12, 1.45, -2.4]]);
    film.sons.push(['chouette', T1 + 0.5], ['murmure', no - 0.1, 1.6], ['souffle_froid', mo + 0.02], ['pas_lents', un, T2 - un - 0.2], ['grincement', pa + 0.2, 0.8]); }

  // ---------- 3. au fossé : la main sur l'épaule, le visage qu'on efface ----------
  { const sg = mot('sanglote'), vc = mot('visage', 2), pl = mot('parle'), tj = mot('toujours'), ps = mot('pose'), mn = mot('main'), rt = mot('retourne', 2), bs = mot('baisse'), ma = mot('manche', 2), pm = mot('passe', 2), fi = mot('figure'), nz = mot('nez'), bo = mot('bouche');
    const f = C.perso(FEMME, { x: -0.06, z: -0.65, y: -0.3 }), m = C.perso(MARCHAND, { x: 1.6, z: -0.5 });
    C.quand((t) => {
      const tour = entre(t, rt - 0.45, rt + 0.15); f.angle = Math.PI * (1 - tour); const calme = entre(t, ps + 0.2, ps + 0.8);
      const main = entre(t, pm - 0.15, pm + 0.3), glisse = entre(t, pm + 0.25, R2), tombe = entre(t, R2 - 0.08, R2 + 0.14), bras2 = { a: [lerp(lerp(lerp(118, 165, main), 118, glisse), 24, tombe), lerp(lerp(lerp(-128, -62, main), -128, glisse), 108, tombe)], main: ouverte };
      f.pose = tour < 0.5 ? { hoche: sanglot(t, 1.7 * (1 - calme)), dy: sanglot(t, 1.2 * (1 - calme)), tete: 5, g: giron, d: cacheDos } : { humeur: 'inquiet', cligne: t < R2 ? true : false, sansVisage: t >= R2, efface: t >= R2 ? 0 : glisse, manche: 1 - entre(t, bs - 0.05, ma + 0.25), tete: lerp(6, -8, entre(t, R2, R2 + 0.8)), g: giron, d: bras2 };
      const vient = entre(t, T2 + 0.2, vc + 0.6), recul = entre(t, R2, R2 + 0.35), touche = entre(t, ps - 0.1, mn + 0.15) * (1 - entre(t, rt - 0.55, rt - 0.2));
      m.x = lerp(1.7, 0.52, vient) + 0.4 * recul; m.pose = vient < 1 ? { humeur: 'inquiet', marche: t * 1.6, regard: [-0.8, 0.3], g: bas, d: bas } : t < R2 ? { humeur: t > rt ? 'surpris' : 'inquiet', parle: t > pl - 0.3 && t < tj ? parle(t) * 0.8 : 0, regard: [-0.9, 0.45], tourne: -0.45, tete: -7, penche: -5 - 7 * touche, g: { a: [lerp(14, 52, touche), lerp(20, -14, touche)], main: touche > 0.5 ? ouverte : 'repos' }, d: bas } : { humeur: 'panique', cligne: false, sueur: true, regard: [-0.9, 0.2], penche: 9 * recul, bouche: 'gouffre', parle: 0.2 + 0.3 * recul, g: { a: [96, -46], main: ouverte }, d: { a: [112, -100], main: ouverte } }; });
    cam(C, [T2 + 0.36, [0.3, 1.4, 3.7], [0.25, 1.15, -0.6]], [sg + 0.15, [-0.46, 1.3, 1.3], [-0.03, 1.09, -0.65]], [vc + 0.45, [-0.36, 1.28, 1.15], [-0.04, 1.09, -0.65]], [mot('Il') + 0.1, [0.24, 1.4, 2.8], [0.2, 1.18, -0.6]], [tj + 0.4, [0.22, 1.35, 2.55], [0.18, 1.14, -0.6]], [mn + 0.2, [0.2, 1.18, 1.85], [0.17, 0.98, -0.6]], [rt + 0.1, [0.0, 1.18, 1.4], [-0.05, 1.08, -0.65]], [ma, [-0.04, 1.14, 1.0], [-0.07, 1.1, -0.65]], [fi + 0.2, [-0.05, 1.13, 0.9], [-0.07, 1.11, -0.65]], [R2 + 0.2, [-0.06, 1.15, 0.96], [-0.07, 1.13, -0.65]], [nz - 0.05, [-0.06, 1.15, 0.92], [-0.07, 1.13, -0.65]], [nz + 0.14, [-0.06, 1.14, 0.76], [-0.07, 1.13, -0.65]], [bo - 0.04, [-0.06, 1.14, 0.74], [-0.07, 1.13, -0.65]], [bo + 0.16, [-0.06, 1.135, 0.56], [-0.07, 1.13, -0.65]], [T3 - 0.27, [0.15, 1.25, 1.7], [0.12, 1.1, -0.65]]);
    film.sons.push(['sanglot', sg - 0.2, 2.6], ['sanglot', tj - 0.3, 1.4], ['coeur', ps - 0.1, rt - ps - 0.2], ['grincement', rt - 0.4, 0.8], ['souffle_froid', bs], ['montee', R2 - 1.55, 1.56], ['apparition', R2], ['souffle_froid', nz], ['glas', bo]); }

  // ---------- 4. la fuite dans le bois ----------
  { const cr = mot('court'), no = mot('noir');
    const m = D.perso(MARCHAND, { x: -1.5, z: -0.35 });
    D.quand((t) => { const k = lin(t, T3 + 0.1, T4 + 0.2); m.x = lerp(-1.25, 1.5, k); m.pose = { humeur: 'panique', cligne: false, sueur: true, marche: t * 2.9, course: true, regard: [-0.9, 0.1], tourne: 0.35, penche: 9, bouche: 'gouffre', parle: 0.5, g: { a: [100 + 30 * Math.sin(t * 17), -40], main: ouverte }, d: { a: [100 - 30 * Math.sin(t * 17), -40], main: ouverte } }; D.lesYeux.forEach((y, i) => (y.visible = t > T3 + 0.15 + i * 0.19)); });
    cam(D, [T3 + 0.36, [-0.75, 1.45, 3.4], [-0.6, 1.25, -1]], [cr, [0.05, 1.42, 3.0], [0.15, 1.22, -1]], [no + 0.3, [0.55, 1.45, 3.2], [0.6, 1.3, -1.2]], [T4 - 0.27, [0.8, 1.45, 3.2], [0.85, 1.3, -1.2]]);
    film.sons.push(['hurlement', T3 + 0.1, 1.9], ['pas', T3 + 0.3, 1.6], ['violons', no + 0.05], ['chouette', no]); }

  // ---------- 5. l'étal : « quelque chose comme ça ? » ----------
  { const nu = mot('nouilles'), fm = mot('femme', 3), mt = mot('montré'), qc = mot('Quelque'), ca = mot('ça'), ho = mot("L'homme"), vs = mot('visage', 3), lu = mot('lumière'), et = mot("s'éteint");
    const m = E.perso(MARCHAND, { x: -0.4, z: 0.02 }), v = E.perso(VENDEUR, { x: 0.3, z: -0.86 });
    E.quand((t) => {
      m.angle = 0; const vers = entre(t, qc - 0.1, qc + 0.4), peur = entre(t, R3, R3 + 0.3);
      m.x = lerp(-0.4, -0.56, peur); m.pose = t < qc - 0.1 ? { humeur: 'panique', sueur: true, cligne: false, souffle: Math.sin(t * 9), parle: t > fm - 0.6 ? parle(t) : 0, regard: [0.9, 0], tourne: 0.4, penche: 5 + 2 * Math.sin(t * 9), g: t > mt - 0.15 ? { a: [150 - 25 * entre(t, mt, mt + 0.7), -80 - 45 * entre(t, mt, mt + 0.7)], main: ouverte } : { a: [50, 120], main: ouverte }, d: t > mt - 0.15 ? bas : { a: [44, 118], main: ouverte } } : { humeur: t < ho ? 'inquiet' : 'panique', sueur: true, cligne: false, regard: [0.9, -0.1], tourne: 0.45, penche: 5 * peur - 2 * vers, bouche: t > R3 ? 'gouffre' : undefined, g: { a: [lerp(14, 100, peur), lerp(12, -40, peur)], main: ouverte }, d: { a: [lerp(14, 74, peur), lerp(12, -20, peur)], main: ouverte } };
      const tour = entre(t, qc - 0.05, qc + 0.6); v.angle = Math.PI * (1 - tour); const main = entre(t, ho - 0.1, ho + 0.45), glisse = entre(t, ho + 0.7, R3), tombe = entre(t, R3 - 0.08, R3 + 0.14);
      v.pose = tour < 0.5 ? { g: { a: [30 + 8 * Math.sin(t * 5), 96], main: 'poing' }, d: { a: [34 - 8 * Math.sin(t * 5), 100], main: 'poing' } } : { humeur: 'narquois', cligne: false, parle: t > qc + 0.4 && t < ca + 0.45 ? parle(t) : 0, sansVisage: t >= R3, efface: t >= R3 ? 0 : glisse, tete: lerp(-4, 8, entre(t, R3, R3 + 1.2)), g: bas, d: { a: [lerp(lerp(lerp(8, 165, main), 118, glisse), 10, tombe), lerp(lerp(lerp(6, -62, main), -128, glisse), 8, tombe)], main: ouverte } };
      const eteint = flamme(t); m.teinte = v.teinte = eteint >= 1 ? null : penombre.set('#3b4a74').lerp(clair, eteint); E.lanterne.userData.force = eteint; E.halo.material.opacity = 0.34 * eteint; E.chaude.intensity = 2.6 * eteint; });
    cam(E, [T4 + 0.36, [0.18, 1.6, 4.25], [0.14, 1.42, -0.5]], [nu + 0.1, [0.14, 1.56, 3.8], [0.12, 1.42, -0.5]], [fm + 0.1, [-0.28, 1.45, 2.3], [-0.32, 1.34, -0.3]], [mt + 0.5, [-0.3, 1.45, 2.15], [-0.34, 1.36, -0.3]], [qc + 0.35, [0.0, 1.48, 2.5], [0.0, 1.36, -0.6]], [ca, [0.25, 1.47, 1.5], [0.28, 1.39, -0.86]], [vs, [0.29, 1.44, 0.95], [0.3, 1.41, -0.86]], [R3 + 0.2, [0.3, 1.44, 0.76], [0.3, 1.43, -0.86]], [et + 0.15, [0.3, 1.44, 0.92], [0.3, 1.42, -0.86]], [T5 - 0.27, [0.2, 1.5, 1.7], [0.2, 1.36, -0.8]]);
    film.sons.push(['goutte', nu - 0.3], ['murmure', fm - 0.2, 1.4], ['grincement', qc - 0.05, 0.9], ['coeur', qc + 0.2, R3 - qc - 0.3], ['montee', R3 - 1.55, 1.56], ['apparition', R3], ['souffle_froid', lu], ['glas', et + 0.1]); }

  // ---------- 6. toi ----------
  { const tt = mot("t'arrêtes");
    const f = F.perso(FEMME, { x: 0, z: -0.65, y: -0.3 });
    F.quand((t) => { const tour = entre(t, R4 - 0.22, R4 + 0.02); f.angle = Math.PI * (1 - tour); const k = t < tt ? 1 : 0; f.pose = tour < 0.5 ? { hoche: sanglot(t, 1.7 * k), dy: sanglot(t, 1.2 * k), tete: 5 + 2 * Math.sin(t * 1.3), g: giron, d: cacheDos } : { sansVisage: true, cligne: false, tete: lerp(10, -9, entre(t, R4, V.duree)), g: giron, d: { a: [24, 108], main: ouverte } }; });
    cam(F, [T5 + 0.36, [0.14, 1.34, 3.5], [0, 1.08, -0.65]], [tt, [0.08, 1.28, 2.7], [0, 1.05, -0.65]], [R4 - 0.25, [0.1, 1.25, 2.4], [0, 1.02, -0.65]], [R4 + 0.06, [0, 1.15, 0.95], [-0.01, 1.14, -0.65]], [V.duree, [0, 1.15, 0.76], [-0.01, 1.14, -0.65]]);
    film.sons.push(['sanglot', T5 + 0.3, 2.4], ['coeur', tt + 0.2, R4 - tt - 0.35], ['montee', R4 - 1.0, 1.01], ['apparition', R4]); }

  for (const [L, [x, z], , , , T] of passages) K.push({ t: T - 0.2, l: L, pos: [x - 0.9, 1.6, z + 3.9], vise: [x - 0.4, 1.6, z - 0.8] }, { t: T - 0.04, l: L, pos: [x, 1.66, z + 5.8], vise: [x, 1.68, z] }, { t: T + 0.16, l: L, pos: [x, 1.6, z + 4.7], vise: [x, 1.62, z - 1] });
  film.camera(K); film.choc(R1, 1); film.choc(R2, 1); film.choc(mot('nez'), 0.5); film.choc(mot('bouche'), 0.6); film.choc(R3, 1); film.choc(R4, 1);
  const pic = (t, t0) => (t >= t0 ? Math.exp(-(t - t0) * 3.2) : 0);
  film.reglages = (t, L) => ({ peur: 1, nuit: L === E ? 0.34 * (1 - flamme(t)) : 0, ouv: 1, chaud: L.chaud || 0, effroi: Math.min(1.4, pic(t, R1) + pic(t, R2) + pic(t, R3) + pic(t, R4) + 0.5 * pic(t, mot('nez')) + 0.5 * pic(t, mot('bouche'))), flash: 0.42 * (t >= R1 ? Math.exp(-(t - R1) * 14) : 0) + 0.42 * (t >= R2 ? Math.exp(-(t - R2) * 14) : 0) + 0.42 * (t >= R3 ? Math.exp(-(t - R3) * 14) : 0) + 0.42 * (t >= R4 ? Math.exp(-(t - R4) * 14) : 0) });
  return film;
};
