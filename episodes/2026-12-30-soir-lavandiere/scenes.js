// « Celle qui lavait la nuit » : tout se cale sur les mots de la voix.
import { THREE, Film, clamp, lerp, entre, lin, plat, plaque, toile } from '/engine/marionnettes/monde.js';
import { seuilDeGranit, cheminCreux, lavoirDuPont, foyerBreton } from './decors.js';
import { FANTA, LAVEUSE, VOILEE, MARI } from './fiches.js';

export default async ({ V, qualite }) => {
  const film = new Film({ duree: V.duree, qualite }), net = (s) => s.toLowerCase().replace(/[^\wàâäéèêëîïôöùûüçœ']/g, '');
  const mot = (m, n = 1) => { let k = 0; for (const w of V.mots) if (net(w.aff) === net(m) && ++k === n) return w.t0; throw new Error(`mot introuvable : ${m} (${n})`); };
  const parle = (t) => { const f = t * 30, i = Math.floor(f), e = V.energie; return clamp(lerp(e[i] || 0, e[i + 1] || 0, f - i) * 1.15 - 0.08); };
  const K = [], cam = (l, ...cles) => K.push(...cles.map(([t, pos, vise, o]) => ({ t, l, pos, vise, ...o })));
  const bas = { a: [8, 6] }, ouverte = 'ouverte';

  // le paquet de linge porté sur la tête
  const texBallot = toile(360, 220, (c) => { c.fillStyle = '#dfe5ea'; c.strokeStyle = '#1f111d'; c.lineWidth = 7; c.beginPath(); c.moveTo(30, 180); c.quadraticCurveTo(0, 90, 90, 60); c.quadraticCurveTo(140, 8, 215, 40); c.quadraticCurveTo(330, 44, 345, 140); c.quadraticCurveTo(352, 205, 270, 208); c.quadraticCurveTo(180, 222, 90, 208); c.quadraticCurveTo(40, 210, 30, 180); c.fill(); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#8b96a8'; for (const [a, b, d, e, f, g] of [[60, 150, 120, 110, 150, 200], [120, 70, 190, 90, 210, 205], [220, 55, 250, 120, 320, 160], [150, 40, 160, 60, 120, 100]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.stroke(); } }, 1.5);
  const ballot = (L) => { const o = plaque(0.8, 0.49, plat(texBallot), 0, 0, 0); o.renderOrder = 6; L.add(o); o.pose = (x, y, z, r = 0) => { o.position.set(x, y, z); o.rotation.z = r; }; return o; };

  // ---------- lieux ----------
  const A = seuilDeGranit(film, 'la porte'), B = cheminCreux(film, 'le chemin'), C = lavoirDuPont(film, 'le lavoir'), D = foyerBreton(film, 'la maison'), E = seuilDeGranit(film, 'dehors'), F = lavoirDuPont(film, 'la question');
  const T1 = mot('Bretagne') - 0.04, T2 = mot('Plic') - 0.22, T3 = mot('À', 3) - 0.04, T4 = mot('vent', 2) - 0.3, T5 = mot('Et', 3) - 0.12;
  const passages = [[A, [4.6, 0.2], B, [0, 5.2], 'UN SAMEDI SOIR', T1], [B, [4.6, 0.3], C, [0, 5.2], 'LA RIVIÈRE', T2], [C, [4.6, 0.2], D, [0.4, 4.6], 'À LA MAISON', T3], [D, [3.9, 0.2], E, [0, 5.2], 'DEHORS', T4], [E, [4.6, 0.2], F, [0, 5.2], 'ET TOI ?', T5]];
  for (const [a, pa, b, pb, txt] of passages) film.relier(a, pa, b, pb, txt, { fond: '#161a2a', encre: '#e3e8d8' });
  const R1 = mot("n'ouvre") - 0.02, R2 = mot('linge', 2) - 0.06, R3 = mot('ouvre') - 0.02, R4 = Math.min(mot('oui', 2) + 0.3, V.duree - 1.1);
  film.sons = [];

  // ---------- 1. on frappe ; elle rapporte ton linge ----------
  { const fr = mot('frappe'), fe = mot('femme'), li = mot('linge'), su = mot('Surtout');
    const v = A.perso(VOILEE, { x: 0, z: -0.85, y: -0.12 }), f = A.perso(LAVEUSE, { x: 0, z: -0.85, y: -0.12 }), b = ballot(A);
    const coups = [0.25, fr + 0.05, fr + 0.45];
    A.quand((t) => { const tour = entre(t, su - 0.1, R1 - 0.1); v.angle = f.angle = Math.PI * (1 - tour); v.visible = t < R1; f.visible = t >= R1;
      const toc = Math.max(0, ...coups.map((c) => (t > c - 0.18 && t < c + 0.14 ? Math.sin(((t - c + 0.18) / 0.32) * Math.PI) : 0)));
      v.pose = t < li - 0.2 ? { sansJambes: true, hoche: 2 * Math.sin(t * 2.4), tete: 3 * Math.sin(t * 1.4), g: bas, d: { a: [70 + 45 * toc, -70], main: 'poing' } } : { sansJambes: true, hoche: 2 * Math.sin(t * 2.4), tete: lerp(0, -5, tour), g: { a: [18, 10] }, d: { a: [18, 10] } };
      f.pose = { sansJambes: true, orbites: true, cligne: false, bouche: t > R1 + 0.25 ? 'gouffre' : undefined, parle: 0.35, tete: lerp(-6, 9, entre(t, R1, R1 + 0.5)), g: { a: [18, 10] }, d: { a: [18, 10] } };
      b.pose(0, 1.92 + 0.012 * Math.sin(t * 2.4), -0.7, 0.02 * Math.sin(t * 1.7)); });
    cam(A, [0, [0.25, 1.45, 2.7], [0, 1.2, -0.85]], [fe + 0.1, [0.16, 1.5, 2.35], [0, 1.28, -0.85]], [li + 0.15, [0.08, 1.62, 2.0], [0, 1.45, -0.85]], [su + 0.2, [0.03, 1.42, 1.8], [0, 1.33, -0.85]], [R1 - 0.08, [0, 1.36, 1.35], [0, 1.33, -0.85]], [R1 + 0.14, [0, 1.33, 0.55], [0, 1.33, -0.85]], [T1 - 0.24, [0, 1.33, 0.4], [0, 1.33, -0.85]]);
    film.sons.push(['frappe', coups[0] - 0.05], ['frappe', coups[1]], ['frappe', coups[2]], ['souffle_froid', fe], ['montee', R1 - 1.55, 1.56], ['apparition', R1]); }

  // ---------- 2. le chemin creux : Fanta descend laver ; quelque chose regarde ----------
  { const un = mot('Un'), fa = mot('Fanta'), ri = mot('rivière'), lu = mot('lune'), il = mot('Il'), me = mot('messe');
    const f = B.perso(FANTA, { x: 0, z: 1.2 });
    B.quand((t) => { const k = lin(t, T1, T2); f.z = lerp(1.4, -0.7, k); f.x = lerp(-0.1, 0.2, k); B.yeux.visible = t > il - 0.1;
      f.pose = { humeur: t > il ? 'inquiet' : 'neutre', marche: t * 1.6, regard: t > il + 0.3 ? [0.9, 0.2] : [0, 0], g: { a: [34, 112], main: 'poing', tient: 'linge', oech: 1.25 }, d: { a: [10, 14], main: 'poing', tient: 'battoir', droit: true } }; });
    cam(B, [T1 + 0.36, [0.1, 1.7, 4.6], [0, 1.45, -1.9]], [fa, [-0.2, 1.7, 4.1], [-0.15, 1.55, -1.9]], [ri + 0.2, [0.1, 1.45, 3.9], [0.05, 1.2, -1]], [il, [0.35, 1.6, 3.6], [0.55, 1.5, -3]], [me + 0.2, [0.55, 1.45, 2.4], [0.55, 1.15, -1.2]], [T2 - 0.27, [0.55, 1.4, 2.1], [0.55, 1.1, -1.1]]);
    film.sons.push(['glas', un], ['pas_lents', T1 + 0.1, T2 - T1 - 0.3], ['chouette', lu], ['murmure', il + 0.3, 1.4]); }

  // ---------- 3. au lavoir ----------
  { const so = mot('Son'), un = mot('Une', 2), mi = mot('mince'), sur = mot('Sur'), pl = mot('plume'), fa = mot('Fanta', 2), jo = mot('jour'), ne = mot('Ne'), nu = mot('nuit', 2), co = mot('connaît'), pu = mot('Puis'), ri = mot('rit'), et = mot('Et'), pr = mot('propose'), di = mot('dit'), na = mot("n'a"), so2 = mot('soupé'), va = mot('Va'), je = mot('Je'), ra = mot('rapporte', 2);
    const f = C.perso(FANTA, { x: -0.22, z: -1.36, y: -0.36 }), w = C.perso(VOILEE, { x: 1.8, z: -0.95, y: -0.1 }), n = C.perso(LAVEUSE, { x: 0.5, z: -0.95, y: -0.1 }), b = ballot(C);
    const coups = []; for (let t = mot('Plic') - 0.05; t < un - 0.1; t += 0.46) coups.push(t);
    C.quand((t) => {
      C.guetteur.visible = t > so - 0.05 && t < un - 0.15;
      const leve = entre(t, so2 - 0.3, va), part = entre(t, va + 0.5, R2 - 0.15);
      f.y = lerp(-0.36, -0.08, leve); f.z = lerp(-1.36, -0.55, leve); f.x = lerp(-0.22, -0.3, leve) - 1.25 * part;
      const bat = coups.reduce((m, c) => Math.max(m, t > c - 0.3 && t < c + 0.12 ? (t < c ? (t - c + 0.3) / 0.3 : 1 - (t - c) / 0.12) : 0), 0);
      f.visible = t < R2 + 0.1;
      f.pose = t < un + 0.15 ? { humeur: 'neutre', penche: 6, tete: 5, regard: [0, 0.6], g: { a: [30, 70], main: 'poing' }, d: { a: [30 + 100 * bat, 40 + 20 * bat], main: 'poing', tient: 'battoir', droit: false } } : t < va ? { humeur: t < co - 0.1 ? 'surpris' : t < pu ? 'inquiet' : t < di ? 'attentif' : t < so2 - 0.4 ? 'content' : 'blase', regard: [0.9, -0.1], tourne: 0.45, tete: 3, parle: (t > di - 0.1 && t < di + 0.5) || (t > na - 0.1 && t < so2 + 0.4) ? parle(t) * 0.8 : 0, g: { a: [24, 100], main: 'poing' }, d: { a: [26, 96], main: 'poing', tient: 'battoir' } } : { humeur: 'content', marche: t * 1.9, g: bas, d: bas };
      const vient = entre(t, un - 0.1, pl + 0.2), pose = entre(t, pr - 0.1, pr + 0.6);
      w.x = lerp(1.55, 0.46, vient); w.visible = t > un - 0.12 && t < R2;
      const rire = t > ri - 0.1 && t < et ? 1 : 0, dit = t > fa - 0.1 && t < nu + 0.5;
      w.pose = t < va - 0.2 ? { marche: vient < 1 ? t * 1.2 : null, sansJambes: true, hoche: rire * 4 * Math.abs(Math.sin(t * 13)), tete: rire ? -9 : -5 * entre(t, pl, fa), tourne: -0.35, parle: dit ? parle(t) * 0.7 : 0, g: t > pr ? { a: [62, -10], main: ouverte } : bas, d: bas } : { sansJambes: true, tete: 8, tourne: -0.2, g: { a: [40, 108], main: 'poing', tient: 'linge', oech: 1.35 }, d: { a: [40, 108], main: 'poing' } };
      n.x = 0.46; n.visible = t >= R2; n.pose = { sansJambes: true, orbites: true, cligne: false, bouche: t > R2 + 0.2 ? 'gouffre' : undefined, parle: 0.35, tete: lerp(-8, 8, entre(t, R2, R2 + 0.5)), g: { a: [40, 108], main: 'poing', tient: 'linge', oech: 1.35 }, d: { a: [40, 108], main: 'poing' } };
      b.visible = t > un - 0.12; const hy = 1.93 + 0.015 * Math.abs(Math.sin(t * 3.4));
      b.pose(lerp(w.x, 1.02, pose), lerp(hy, 0.3, pose), lerp(-0.92, -0.8, pose), Math.sin(t * 2) * 0.03 * (1 - pose)); });
    cam(C, [T2 + 0.36, [-0.2, 1.3, 2.6], [-0.2, 0.95, -1.36]], [so + 0.1, [-0.35, 1.45, 2.4], [-0.42, 1.1, -1.8]], [so + 0.85, [-0.4, 1.5, 2.2], [-0.5, 1.15, -2.4]], [mi + 0.1, [0.3, 1.55, 3.9], [0.4, 1.2, -1.1]], [sur + 0.3, [0.45, 1.6, 2.9], [0.55, 1.4, -0.95]], [pl + 0.2, [0.46, 1.68, 2.5], [0.46, 1.52, -0.95]], [fa + 0.1, [0.42, 1.4, 1.2], [0.45, 1.32, -0.95]], [nu + 0.4, [0.44, 1.36, 0.65], [0.46, 1.34, -0.95]], [co + 0.05, [-0.2, 1.2, 0.75], [-0.22, 1.1, -1.36]], [pu - 0.05, [-0.2, 1.18, 0.6], [-0.22, 1.11, -1.36]], [ri + 0.25, [0.25, 1.42, 1.7], [0.4, 1.3, -0.95]], [pr + 0.5, [0.15, 1.45, 3.2], [0.2, 1.05, -1.1]], [di + 0.2, [-0.15, 1.25, 1.25], [-0.2, 1.08, -1.36]], [so2, [-0.2, 1.3, 1.8], [-0.24, 1.15, -1.0]], [je, [0.1, 1.5, 3.1], [0.0, 1.15, -0.9]], [ra + 0.15, [0.4, 1.42, 2.0], [0.45, 1.25, -0.95]], [R2 - 0.08, [0.45, 1.38, 1.3], [0.46, 1.33, -0.95]], [R2 + 0.14, [0.46, 1.35, 0.5], [0.46, 1.34, -0.95]], [T3 - 0.24, [0.46, 1.35, 0.38], [0.46, 1.35, -0.95]]);
    for (const c of coups) film.sons.push(['tape', c]);
    film.sons.push(['murmure', so, 1.2], ['souffle_froid', un], ['grincement', co, 0.8], ['coeur', co + 0.2, 2.0], ['sanglot', ri - 0.1, 0.8], ['goutte', di], ['montee', R2 - 1.55, 1.56], ['apparition', R2]); }

  // ---------- 4. à la maison : les consignes, les trois coups, les réponses ----------
  { const ma = mot('mari'), li = mot('lit'), tu = mot('Tu', 3), ac = mot('accepté'), vi = mot('Vite'), rg = mot('Range'), fo = mot('foyer'), pe = mot('Pends'), tr = mot('trépied'), ba = mot('Balaie'), me = mot('Mets'), eb = mot('bas'), la = mot('Lave', 2), je = mot('jette'), se = mot('seuil'), cou = mot('couchetoi'), t1 = mot('Toc'), t2 = mot('Toc', 2), t3 = mot('Toc', 3), ou = mot('ouvre'), pers = mot('Personne'), ve = mot('vent'), fm = mot('femme', 4), ap = mot('appelle'), pn = mot('pendu'), bl = mot('balai', 2), ja = mot("J'ai"), eau = mot("L'eau", 2), go = mot('gouttes');
    const m = D.perso(MARI, { x: -1.78, z: -2.02, y: -0.3 }), f = D.perso(FANTA, { x: 0.3, z: -1.2 });
    const aller = [[T3, 0.6, -1.2], [tu - 0.3, -0.85, -1.5], [vi - 0.1, -0.85, -1.5], [rg + 0.3, -0.85, -2.1], [pe - 0.1, -0.3, -2.1], [tr + 0.2, -0.28, -2.1], [ba + 0.1, -0.1, -2.1], [me + 0.4, 0.05, -2.2], [la, 0.45, -1.8], [je + 0.3, 0.55, -1.9], [cou, -0.3, -1.3], [t1 - 0.05, -0.55, -1.35]];
    const chemin = (t) => { let i = aller.findLastIndex((a) => a[0] <= t); if (i < 0) return [aller[0][1], aller[0][2], false]; const a = aller[i], b = aller[i + 1]; if (!b) return [a[1], a[2], false]; const k = entre(t, a[0], b[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.abs(b[1] - a[1]) > 0.1 && k > 0.02 && k < 0.98]; };
    D.quand((t) => {
      const peur = entre(t, t1, t1 + 0.2);
      m.pose = t < t1 ? { humeur: t < ma + 0.4 ? 'neutre' : t < tu ? 'surpris' : 'crie', parle: t > tu - 0.1 && t < cou + 0.6 ? parle(t) : 0, regard: [0.9, 0], tourne: 0.4, penche: 7 * entre(t, ma + 0.3, li), g: bas, d: t > ac - 0.2 && t < cou ? { a: [78, -12], main: 'index' } : bas } : { humeur: 'panique', cligne: false, sueur: true, regard: [0.9, 0], tourne: 0.4, g: { a: [34, 118], main: ouverte }, d: { a: [34, 118], main: ouverte } };
      const [x, z, marche] = chemin(t); f.va(x, z); f.angle = 0;
      f.pose = t < vi ? { humeur: t < ac ? 'content' : 'panique', marche: marche ? t * 2 : null, regard: [-0.9, -0.2], tourne: -0.35, g: bas, d: bas } : t < t1 - 0.05 ? { humeur: 'inquiet', sueur: true, cligne: false, marche: marche ? t * 2.6 : null, penche: (t > rg && t < pe) || (t > la && t < je) ? 11 : 0, g: t > pe && t < ba ? { a: [112, -30], main: ouverte } : { a: [30, 92], main: ouverte }, d: t > pe && t < ba ? { a: [112, -30], main: ouverte } : t > je - 0.1 && t < je + 0.6 ? { a: [88, 0], main: ouverte } : { a: [30, 92], main: ouverte } } : { humeur: 'panique', cligne: false, sueur: true, regard: [0.9, 0], tourne: 0.35, penche: -3 * peur, g: { a: [30, 130], main: ouverte }, d: { a: [30, 130], main: ouverte } };
      // trépied : des braises au clou
      const k = entre(t, pe - 0.05, tr + 0.3), sw = Math.sin((t - pn) * 7) * (t > pn - 0.1 ? Math.exp(-Math.max(0, t - pn) * 1.4) : 0);
      D.trepied.position.set(lerp(-0.3, 0.4, k) + 0.05 * sw, lerp(0.42, 1.2, k), lerp(-2.3, -2.42, k)); D.trepied.rotation.set(lerp(0.15, 0.42, k), 0, 0.3 * sw);
      // balai : de travers, puis la tête en bas dans le coin
      const kb = entre(t, me - 0.1, eb + 0.15), sb = Math.sin((t - ja) * 9) * (t > ja - 0.1 ? Math.exp(-Math.max(0, t - ja) * 2) : 0);
      D.balai.position.set(lerp(0.1, 0.66, kb), lerp(0.55, 0.92, kb), -2.62); D.balai.rotation.z = lerp(2.0, 0.08, kb) + 0.08 * sb;
      // eau jetée sur le seuil
      D.mouille.material.opacity = 0.55 * entre(t, je + 0.25, se);
      D.gouttes.forEach((g, i) => { const u = (t - je - i * 0.025) / 0.45; g.visible = u > 0 && u < 1; const c = clamp(u); g.position.set(lerp(0.85, 1.05 + (i % 5) * 0.07, c), lerp(0.95 + (i % 3) * 0.05, 0.05, c * c), lerp(-1.6, -2.55, c)); });
      // la porte tremble ; des yeux à la fenêtre
      const coup = [t1, t2, t3, ou].reduce((a, c) => (t >= c && t < c + 0.35 ? Math.max(a, Math.exp(-(t - c) * 11)) : a), 0), rafale = entre(t, ve - 0.2, ve + 0.5) * (1 - entre(t, T4 - 0.3, T4));
      D.porte.position.x = 1.18 + Math.sin(t * 61) * (0.028 * coup + 0.008 * rafale); D.porte.rotation.z = Math.sin(t * 47) * (0.014 * coup + 0.005 * rafale);
      D.oeil.visible = t > ou - 0.02 && t < T4 - 0.1 && !(t > pers && t < ap); D.oeil.userData.cligne(t);
      D.force = 1 - 0.45 * rafale * (0.6 + 0.4 * Math.sin(t * 17)); });
    cam(D, [T3 + 0.36, [0.1, 1.5, 2.8], [0.1, 1.15, -1.8]], [ma + 0.1, [-0.75, 1.45, 2.4], [-1.0, 1.15, -1.9]], [li + 0.2, [-1.5, 1.35, 0.9], [-1.72, 1.12, -2.0]], [ac + 0.4, [-1.55, 1.3, 0.3], [-1.76, 1.13, -2.0]], [vi + 0.1, [-0.8, 1.4, 1.5], [-0.85, 1.05, -1.5]], [fo, [-0.15, 1.2, 0.3], [-0.2, 0.55, -2.35]], [pe + 0.2, [0.22, 1.35, 0.2], [0.24, 0.95, -2.4]], [tr + 0.4, [0.3, 1.32, -0.1], [0.34, 1.08, -2.42]], [ba + 0.2, [0.5, 1.3, 0.3], [0.52, 0.85, -2.5]], [eb + 0.15, [0.56, 1.1, 0.0], [0.6, 0.65, -2.6]], [la - 0.05, [0.58, 1.12, 0.0], [0.62, 0.66, -2.6]], [la + 0.5, [0.75, 1.45, 1.6], [0.82, 0.85, -2.0]], [se, [1.05, 1.5, 0.8], [1.08, 0.45, -2.4]], [cou + 0.3, [-0.1, 1.5, 2.3], [-0.3, 1.05, -1.6]], [t1 - 0.05, [0.9, 1.4, 1.3], [1.15, 1.2, -2.9]], [t3 + 0.1, [1.12, 1.38, 0.3], [1.18, 1.3, -2.9]], [R3 - 0.05, [1.15, 1.45, -0.6], [1.18, 1.46, -2.9]], [R3 + 0.14, [1.17, 1.48, -1.35], [1.18, 1.48, -2.9]], [pers - 0.1, [1.15, 1.45, -1.0], [1.18, 1.45, -2.9]], [pers + 0.35, [-0.5, 1.25, 1.0], [-0.55, 1.08, -1.35]], [ve + 0.5, [-0.3, 1.45, 2.6], [-0.1, 1.1, -1.8]], [fm + 0.2, [0.7, 1.45, 0.6], [1.05, 1.3, -2.8]], [ap + 0.45, [0.35, 1.3, 0.8], [0.4, 1.18, -2.4]], [pn + 0.3, [0.36, 1.28, 0.4], [0.4, 1.17, -2.4]], [bl + 0.2, [0.6, 1.15, 0.8], [0.66, 0.75, -2.6]], [ja + 0.6, [0.62, 1.1, 0.4], [0.66, 0.72, -2.6]], [eau + 0.25, [1.05, 1.3, 0.6], [1.15, 0.3, -2.5]], [T4 - 0.27, [1.1, 1.25, 0.1], [1.18, 0.25, -2.5]]);
    film.sons.push(['porte', T3 + 0.2], ['coeur', tu, 2.4], ['ferraille', tr], ['pas', vi + 0.1, 1.2], ['goutte', je + 0.45], ['goutte', se], ['frappe', t1], ['frappe', t2], ['frappe', t3], ['montee', R3 - 1.55, 1.56], ['apparition', R3], ['coeur', pers, 1.8], ['hurlement', ve, 2.6], ['grincement', ap, 0.9], ['chaine', pn - 0.2], ['grincement', ja - 0.2, 0.7], ['goutte', go], ['goutte', go + 0.35]); }

  // ---------- 5. elle s'éloigne ----------
  { const vo = mot('voix'), el = mot("s'éloigne"), gr = mot('grondant');
    const v = E.perso(VOILEE, { x: 0, z: -0.3, y: -0.08 }), n = E.perso(LAVEUSE, { x: 0, z: -0.3, y: -0.08 }), b = ballot(E);
    E.quand((t) => { const k = lin(t, T4, gr), R = gr - 0.02; const x = lerp(0.05, 0.75, k), z = lerp(-0.7, 0.5, k); v.va(x, z); n.va(x, z); const tour = entre(t, R - 0.35, R); v.angle = n.angle = Math.PI * (1 - tour); v.visible = t < R; n.visible = t >= R;
      v.pose = { sansJambes: true, marche: t < R - 0.35 ? t * 1.1 : null, g: bas, d: bas }; n.pose = { sansJambes: true, orbites: true, cligne: false, bouche: 'gouffre', parle: 0.3, tete: 7, g: bas, d: bas }; b.visible = false; });
    cam(E, [T4 + 0.36, [0.3, 1.5, 3.8], [0.2, 1.15, -0.6]], [el + 0.2, [0.45, 1.45, 3.4], [0.4, 1.2, -0.3]], [gr, [0.68, 1.4, 2.5], [0.68, 1.3, 0.2]], [T5 - 0.27, [0.75, 1.38, 1.9], [0.75, 1.34, 0.5]]);
    film.sons.push(['souffle_froid', vo], ['murmure', el, 1.4]); }

  // ---------- 6. toi ----------
  { const to = mot('toi', 2), inc = mot('inconnue'), dis = mot('dis');
    const v = F.perso(VOILEE, { x: 0, z: -1.36, y: -0.36 }), n = F.perso(LAVEUSE, { x: 0, z: -1.36, y: -0.36 });
    F.quand((t) => { const tour = entre(t, R4 - 0.26, R4 - 0.02); v.angle = n.angle = Math.PI * (1 - tour); v.visible = t < R4 - 0.02; n.visible = t >= R4 - 0.02; const bat = Math.max(0, Math.sin(t * 6.8)) ** 3 * (t < dis ? 1 : 0);
      v.pose = { sansJambes: true, penche: 5, tete: 4 + 3 * Math.sin(t * 1.4), g: { a: [34 + 60 * bat, 66], main: 'poing' }, d: { a: [34 + 60 * bat, 66], main: 'poing' } };
      n.pose = { sansJambes: true, orbites: true, cligne: false, bouche: 'gouffre', parle: 0.3 + 0.5 * entre(t, R4, V.duree), tete: lerp(9, -8, entre(t, R4, V.duree)), g: { a: [56, -20], main: ouverte }, d: { a: [56, -20], main: ouverte } }; });
    cam(F, [T5 + 0.36, [0.1, 1.45, 3.0], [0, 1.0, -1.36]], [inc + 0.2, [0.08, 1.3, 2.1], [0, 1.02, -1.36]], [R4 - 0.28, [0.06, 1.22, 1.45], [0, 1.02, -1.36]], [R4 + 0.08, [0, 1.09, 0.1], [0, 1.09, -1.36]], [V.duree, [0, 1.09, -0.12], [0, 1.09, -1.36]]);
    film.sons.push(['tape', to], ['tape', to + 0.95], ['tape', to + 1.85], ['coeur', inc, R4 - inc - 0.3], ['montee', R4 - 1.0, 1.01], ['apparition', R4]); }

  for (const [L, [x, z], , , , T] of passages) K.push({ t: T - 0.2, l: L, pos: [x - 0.9, 1.6, z + 3.9], vise: [x - 0.4, 1.6, z - 0.8] }, { t: T - 0.04, l: L, pos: [x, 1.66, z + 5.8], vise: [x, 1.68, z] }, { t: T + 0.16, l: L, pos: [x, 1.6, z + 4.7], vise: [x, 1.62, z - 1] });
  film.camera(K); film.choc(R1, 1); film.choc(R2, 1); film.choc(mot('Toc'), 0.5); film.choc(mot('Toc', 2), 0.5); film.choc(mot('Toc', 3), 0.55); film.choc(R3, 1); film.choc(R4, 1);
  const pic = (t, t0) => (t >= t0 ? Math.exp(-(t - t0) * 3.2) : 0), ec = (t, t0) => (t >= t0 ? Math.exp(-(t - t0) * 14) : 0);
  film.reglages = (t, L) => ({ peur: 1, nuit: 0, ouv: 1, chaud: L.chaud || 0, effroi: Math.min(1.4, pic(t, R1) + pic(t, R2) + pic(t, R3) + pic(t, R4)), flash: 0.42 * (ec(t, R1) + ec(t, R2) + ec(t, R3) + ec(t, R4)) });
  return film;
};
