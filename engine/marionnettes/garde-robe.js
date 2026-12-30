// Garde-robe : coiffures, tenues et objets supplémentaires (histoires de couple, mariages, familles). Ajouts seulement : perso.js les branche tout seul.
export default function garnir({ P, volume, plis, meches, brillant, halo, rgba, fonce, clair, TR, CHEVEUX, HAUTS, OBJETS, TORSE }) {
  const nuage = (cx, cy, rx, ry, n, r, d0 = 0, d1 = 360) => { let d = ''; for (let i = 0; i <= n; i++) { const a = ((d0 + ((d1 - d0) * i) / n) * Math.PI) / 180, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; d += i ? `A${r},${r} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)} ` : `M${x.toFixed(1)},${y.toFixed(1)} `; } return d; };
  const V = (c, k = 1) => volume(c, -110, -600, 110, -290, k);
  const court = CHEVEUX.court;
  // ---------- coiffures ----------
  Object.assign(CHEVEUX, {
    long: {
      fond(T, f) { const k = fonce(f.cheveux, 0.16); T.forme(P('M-90,-470 Q-104,-562 0,-568 Q104,-562 90,-470 Q104,-380 90,-292 Q74,-278 56,-290 L-56,-290 Q-74,-278 -90,-292 Q-104,-380 -90,-470Z'), k, (c) => { V(c); meches(c, f.cheveux, 'M-82,-420 Q-92,-350 -78,-296 M-70,-400 Q-78,-340 -64,-292 M82,-420 Q92,-350 78,-296 M70,-400 Q78,-340 64,-292'); }); },
      face(T, f) { const k = f.cheveux; T.forme(P('M-84,-430 Q-98,-530 -60,-553 Q0,-574 60,-553 Q98,-530 84,-430 Q96,-370 84,-318 Q74,-306 66,-320 Q74,-384 72,-440 Q74,-478 56,-500 Q34,-522 2,-530 Q-32,-522 -56,-498 Q-74,-478 -72,-440 Q-74,-384 -66,-320 Q-74,-306 -84,-318 Q-96,-370 -84,-430Z'), k, (c) => { V(c); brillant(c, k, 'M-56,-538 Q-20,-558 -4,-552 Q-30,-534 -62,-508Z M20,-556 Q52,-548 64,-526 Q40,-538 18,-544Z'); meches(c, k, 'M0,-564 Q-44,-548 -68,-498 M4,-564 Q48,-548 70,-498 M-76,-500 Q-86,-420 -80,-340 M76,-500 Q86,-420 80,-340 M-2,-560 Q-26,-544 -44,-518 M6,-560 Q30,-544 46,-518'); }); },
      dos(T, f) { const k = f.cheveux; T.forme(P('M-88,-450 Q-100,-560 0,-568 Q100,-560 88,-450 Q102,-370 88,-276 Q60,-258 36,-272 Q0,-256 -36,-272 Q-60,-258 -88,-276 Q-102,-370 -88,-450Z'), k, (c) => { V(c); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 5},-556 Q${i * 15},-440 ${i * 11.5},-280 `; meches(c, k, d); }); },
    },
    carre: {
      fond(T, f) { T.forme(P('M-90,-470 Q-104,-560 0,-566 Q104,-560 90,-470 Q100,-400 88,-346 Q60,-334 0,-338 Q-60,-334 -88,-346 Q-100,-400 -90,-470Z'), fonce(f.cheveux, 0.16), (c) => V(c)); },
      face(T, f) { const k = f.cheveux; T.forme(P('M-85,-430 Q-98,-530 -60,-552 Q0,-572 60,-552 Q98,-530 85,-430 Q94,-384 84,-350 Q74,-342 68,-354 Q74,-400 72,-446 L70,-486 Q0,-470 -70,-486 L-72,-446 Q-74,-400 -68,-354 Q-74,-342 -84,-350 Q-94,-384 -85,-430Z'), k, (c) => { V(c); brillant(c, k, 'M-58,-534 Q0,-554 52,-538 Q0,-532 -56,-516Z'); let d = ''; for (let i = -5; i <= 5; i++) d += `M${i * 9},-548 Q${i * 12},-520 ${i * 12.5},-484 `; meches(c, k, d + 'M-78,-480 Q-84,-410 -78,-360 M78,-480 Q84,-410 78,-360'); }); },
      dos(T, f) { const k = f.cheveux; T.forme(P('M-88,-450 Q-100,-558 0,-566 Q100,-558 88,-450 Q98,-390 86,-342 Q0,-326 -86,-342 Q-98,-390 -88,-450Z'), k, (c) => { V(c); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 5},-556 Q${i * 14},-450 ${i * 11.5},-342 `; meches(c, k, d); }); },
    },
    queue: {
      fond(T, f) { T.forme(P('M46,-556 Q112,-584 122,-510 Q128,-430 104,-376 Q96,-366 92,-380 Q98,-440 82,-486Z'), fonce(f.cheveux, 0.08), (c) => { volume(c, 40, -590, 130, -360, 1); meches(c, f.cheveux, 'M70,-548 Q108,-540 108,-400 M84,-556 Q120,-530 114,-420'); }); },
      face: (T, f) => CHEVEUX.chignon.face(T, f),
      dos(T, f) { CHEVEUX.chignon.dos(T, f); T.forme(P('M-20,-540 Q0,-556 20,-540 Q40,-440 18,-330 Q0,-312 -18,-330 Q-40,-440 -20,-540Z'), f.cheveux, (c) => { volume(c, -36, -556, 36, -312, 1); meches(c, f.cheveux, 'M-8,-534 Q-20,-430 -6,-332 M8,-534 Q20,-430 6,-332'); }); T.forme(P('M-20,-530 Q0,-522 20,-530 L20,-516 Q0,-508 -20,-516Z'), f.chouchou || '#c2473f', null, { ep: 3 }); },
    },
    boucle: {
      fond(T, f) { T.forme(P(nuage(0, -462, 98, 92, 16, 24) + 'Z'), fonce(f.cheveux, 0.14), (c) => V(c)); },
      face(T, f) { const k = f.cheveux; T.forme(P('M-82,-436 ' + 'A20,20 0 0 1 -92,-470 A22,22 0 0 1 -88,-512 A24,24 0 0 1 -62,-548 A26,26 0 0 1 -22,-566 A26,26 0 0 1 24,-566 A26,26 0 0 1 64,-546 A24,24 0 0 1 89,-510 A22,22 0 0 1 92,-468 A20,20 0 0 1 82,-436 Q78,-462 66,-478 A16,16 0 0 1 42,-494 A18,18 0 0 1 14,-500 A18,18 0 0 1 -16,-500 A18,18 0 0 1 -44,-494 A16,16 0 0 1 -67,-478 Q-78,-462 -82,-436Z'), k, (c) => { V(c); let d = ''; for (const [x, y] of [[-66, -520], [-36, -540], [0, -544], [36, -540], [66, -518], [-20, -520], [18, -522], [-50, -506], [50, -506], [-80, -476], [80, -476]]) d += `M${x - 9},${y} a9,9 0 1 1 12,8 `; meches(c, k, d, 2.6); brillant(c, k, 'M-52,-540 Q-20,-560 4,-554 Q-20,-544 -46,-528Z'); }); },
      dos(T, f) { const k = f.cheveux; T.forme(P(nuage(0, -466, 96, 96, 16, 25) + 'Z'), k, (c) => { V(c); let d = ''; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 16 * Math.sqrt(i); d += `M${(Math.cos(a) * r - 9).toFixed(0)},${(-466 + Math.sin(a) * r).toFixed(0)} a9,9 0 1 1 12,8 `; } meches(c, k, d, 2.6); }); },
    },
    coiffe: { // raie sur le côté, homme soigné
      face(T, f) { const k = f.cheveux; T.forme(P('M-81,-462 Q-90,-520 -70,-542 Q-52,-570 6,-574 Q70,-574 84,-528 Q88,-490 81,-460 L74,-474 Q76,-498 64,-510 Q22,-502 -20,-516 Q-44,-520 -58,-512 Q-74,-500 -74,-474Z'), k, (c) => { V(c); brillant(c, k, 'M-40,-552 Q10,-572 58,-556 Q14,-552 -30,-534Z'); meches(c, k, 'M-46,-548 Q-10,-520 60,-514 M-34,-558 Q10,-532 72,-522 M-14,-566 Q30,-546 78,-532 M-62,-540 Q-72,-510 -76,-484'); }); },
      dos: court.dos,
    },
    chauve: {
      face(T, f) { const k = f.cheveux; T.forme(P('M-80,-440 Q-88,-478 -78,-496 L-68,-488 Q-74,-470 -73,-444Z M80,-440 Q88,-478 78,-496 L68,-488 Q74,-470 73,-444Z'), k, (c) => V(c)); T.trait((c) => { c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(P('M-44,-528 Q-14,-540 10,-534 Q-16,-524 -40,-514Z')); }); },
      dos(T, f) { const k = f.cheveux; T.forme(P('M-80,-480 Q0,-462 80,-480 Q86,-420 62,-400 Q0,-390 -62,-400 Q-86,-420 -80,-480Z'), k, (c) => { V(c); let d = ''; for (let i = -7; i <= 7; i++) d += `M${i * 10},-470 L${i * 9.5},-404 `; meches(c, k, d, 1.8); }); },
    },
  });
  // ---------- tenues ----------
  const base = (T, k, dedans) => T.forme(P(TORSE), k, (c) => { volume(c, -58, -356, 58, -206, 1); dedans?.(c); });
  Object.assign(HAUTS, {
    tshirt(T, f, dos) { base(T, f.haut, (c) => { plis(c, 'M-38,-240 Q-10,-234 12,-240 M40,-256 Q20,-248 8,-250'); if (f.motif && !dos) { c.fillStyle = f.motif; c.beginPath(); c.arc(0, -290, 17, 0, 7); c.fill(); c.strokeStyle = rgba(TR, 0.6); c.lineWidth = 2.6; c.stroke(); } }); T.forme(P('M-26,-356 Q0,-334 26,-356 L30,-346 Q0,-322 -30,-346Z'), fonce(f.haut, 0.18), null, { ep: 3.4 }); },
    chemise(T, f, dos) { base(T, f.haut, (c) => { if (f.rayures) { c.strokeStyle = rgba(f.rayures, 0.5); c.lineWidth = 3; for (let x = -52; x < 56; x += 12) { c.beginPath(); c.moveTo(x, -360); c.lineTo(x, -200); c.stroke(); } } if (!dos) { c.strokeStyle = rgba(TR, 0.6); c.lineWidth = 2.4; c.stroke(P('M-6,-340 V-206 M6,-340 V-206')); c.fillStyle = clair(f.haut, 0.7); c.lineWidth = 1.6; for (let y = -322; y < -210; y += 24) { c.beginPath(); c.arc(0, y, 3.4, 0, 7); c.fill(); c.stroke(); } plis(c, 'M20,-316 h22 v20 h-22Z', 0.6, 2.4); } }); T.forme(P(dos ? 'M-32,-360 Q0,-348 32,-360 L34,-343 Q0,-333 -34,-343Z' : 'M-32,-362 L0,-340 L-16,-322 L-38,-344Z M32,-362 L0,-340 L16,-322 L38,-344Z'), clair(f.haut, 0.18), null, { ep: 3.6 }); },
    costume(T, f, dos) {
      const k = f.haut, ch = f.dessous || '#f6f0e4'; base(T, dos ? k : ch, (c) => { if (dos) { plis(c, 'M0,-330 V-212 M-36,-250 q12,6 22,4', 0.45); return; }
        const cr = f.cravate; if (cr) { c.fillStyle = cr; if (f.noeud) { const g = P('M0,-338 L-19,-348 V-326Z M0,-338 L19,-348 V-326Z'); c.fill(g); c.strokeStyle = TR; c.lineWidth = 3; c.stroke(g); } else { const g = P('M-7,-345 H7 L5,-334 L10,-262 L0,-246 L-10,-262 L-5,-334Z'); c.fill(g); c.strokeStyle = TR; c.lineWidth = 3; c.stroke(g); } }
        for (const s of [-1, 1]) { const g = P(`M${s * 62},-358 L${s * 26},-356 L${s * 2},-262 L${s * 4},-206 L${s * 62},-206Z`); c.fillStyle = k; c.fill(g); c.save(); c.clip(g); volume(c, -58, -356, 58, -206, 1.1); c.restore(); c.strokeStyle = TR; c.lineWidth = 3.6; c.stroke(P(`M${s * 26},-356 L${s * 2},-262 L${s * 4},-206`)); const r = P(`M${s * 26},-356 L${s * 44},-318 L${s * 30},-312 L${s * 34},-300 L${s * 3},-264Z`); c.fillStyle = f.revers || fonce(k, 0.22); c.fill(r); c.lineWidth = 3; c.stroke(r); }
        c.fillStyle = '#e8c066'; c.beginPath(); c.arc(0, -248, 4, 0, 7); c.fill(); c.lineWidth = 2; c.stroke(); if (f.fleur) { c.fillStyle = f.fleur; c.beginPath(); c.arc(38, -304, 8, 0, 7); c.fill(); c.lineWidth = 2.4; c.stroke(); } });
      if (!dos) T.forme(P('M-22,-362 L0,-344 L-12,-330 L-28,-346Z M22,-362 L0,-344 L12,-330 L28,-346Z'), ch, null, { ep: 3.2 });
    },
    robe(T, f, dos) { const k = f.haut; T.forme(P('M-46,-338 Q-20,-324 0,-332 Q20,-324 46,-338 Q54,-300 48,-262 L52,-210 Q0,-202 -52,-210 L-48,-262 Q-54,-300 -46,-338Z'), k, (c) => { volume(c, -58, -346, 58, -204, 1); plis(c, 'M-28,-326 Q-34,-280 -26,-232 M28,-326 Q34,-280 26,-232', 0.4); if (f.dentelle) { c.strokeStyle = rgba(fonce(k, 0.45), 0.55); c.lineWidth = 2; let d = ''; for (let y = -322; y < -270; y += 11) for (let x = -44; x < 46; x += 13) d += `M${x},${y} q6.5,-8 13,0 `; c.stroke(P(d)); } c.fillStyle = f.ceinture || fonce(k, 0.3); c.fillRect(-60, -236, 120, 15); c.strokeStyle = rgba(TR, 0.75); c.lineWidth = 2.6; c.strokeRect(-60, -236, 120, 15); }); if (!dos) { T.trait((c) => { c.strokeStyle = rgba(fonce(f.peau, 0.45), 0.55); c.lineWidth = 2.2; c.stroke(P('M-22,-342 Q-10,-338 -4,-341 M22,-342 Q10,-338 4,-341')); if (f.collier) { c.strokeStyle = TR; c.lineWidth = 5; c.stroke(P('M-20,-352 Q0,-332 20,-352')); c.strokeStyle = f.collier; c.lineWidth = 2.8; c.stroke(P('M-20,-352 Q0,-332 20,-352')); c.fillStyle = f.collier; c.beginPath(); c.arc(0, -340, 4.6, 0, 7); c.fill(); c.strokeStyle = TR; c.lineWidth = 2; c.stroke(); } }); } },
    peignoir(T, f, dos) { const k = f.haut; base(T, dos ? k : f.peau, (c) => { if (dos) { plis(c, 'M-30,-300 Q0,-292 30,-300'); } else for (const s of [1, -1]) { const g = P(`M${s * 62},-358 L${s * 30},-356 Q${s * 6},-300 ${-s * 16},-206 L${s * 62},-206Z`); c.fillStyle = k; c.fill(g); c.save(); c.clip(g); volume(c, -58, -356, 58, -206, 1.1); c.restore(); c.strokeStyle = TR; c.lineWidth = 3.6; c.stroke(P(`M${s * 30},-356 Q${s * 6},-300 ${-s * 16},-206`)); c.strokeStyle = clair(k, 0.5); c.lineWidth = 7; c.stroke(P(`M${s * 38},-354 Q${s * 13},-298 ${-s * 8},-206`)); } c.fillStyle = fonce(k, 0.28); c.fillRect(-60, -240, 120, 17); c.strokeStyle = TR; c.lineWidth = 2.8; c.strokeRect(-60, -240, 120, 17); }); },
    blouse(T, f, dos) { HAUTS.blouson(T, { ...f, chaine: false, bande: null }, dos); if (!dos) T.trait((c) => { c.strokeStyle = TR; c.lineWidth = 7; c.stroke(P('M-22,-350 Q-26,-300 -12,-286 M22,-350 Q26,-310 18,-292')); c.strokeStyle = '#5f7f9a'; c.lineWidth = 3.6; c.stroke(P('M-22,-350 Q-26,-300 -12,-286 M22,-350 Q26,-310 18,-292')); c.fillStyle = '#c9ccd4'; c.beginPath(); c.arc(-10, -280, 8, 0, 7); c.fill(); c.strokeStyle = TR; c.lineWidth = 2.6; c.stroke(); }); },
  });
  // ---------- objets ----------
  const coeur = (c, x, y, s, col) => { const g = new Path2D(`M${x},${y + s} C${x - s * 1.6},${y - s * 0.2} ${x - s * 0.8},${y - s * 1.2} ${x},${y - s * 0.35} C${x + s * 0.8},${y - s * 1.2} ${x + s * 1.6},${y - s * 0.2} ${x},${y + s}Z`); c.fillStyle = col; c.fill(g); c.strokeStyle = TR; c.lineWidth = 2.6; c.stroke(g); };
  Object.assign(OBJETS, {
    bague(T, o) { T.forme(P('M-24,-2 h48 v24 q0,5 -5,5 h-38 q-5,0 -5,-5Z'), o.couleur || '#8c2436', (c) => volume(c, -24, -2, 24, 28, 1)); T.forme(P('M-24,-34 h48 l0,30 h-48Z'), '#f4ead8', (c) => volume(c, -24, -34, 24, -2, 0.6)); T.trait((c) => { c.strokeStyle = TR; c.lineWidth = 7.4; c.beginPath(); c.arc(0, -8, 10, 0, 7); c.stroke(); c.strokeStyle = '#e8c066'; c.lineWidth = 4; c.stroke(); const g = P('M-9,-24 h18 l5,6 l-14,12 l-14,-12Z'); c.fillStyle = '#d5f0fb'; c.fill(g); c.strokeStyle = TR; c.lineWidth = 2.6; c.stroke(g); }); },
    bouquet(T, o) { T.forme(P('M-10,10 L-22,62 L22,62 L10,10Z'), '#6f9a5c', (c) => { volume(c, -22, 10, 22, 62, 1); c.fillStyle = '#f4ead8'; c.fillRect(-20, 26, 40, 12); }); const F = o.fleurs || ['#e8627a', '#f7dfe2', '#e8627a', '#f3b5bf', '#f7dfe2', '#e8627a', '#f3b5bf']; [[-26, -4], [26, -6], [-12, -24], [14, -26], [0, -2], [-34, -24], [34, -26]].forEach(([x, y], i) => T.forme(P(nuage(x, y, 13, 13, 7, 7) + 'Z'), F[i % F.length], (c) => { c.strokeStyle = rgba(TR, 0.45); c.lineWidth = 2; c.stroke(P(`M${x - 5},${y} a5,5 0 1 1 6,5`)); }, { ep: 3.2 })); },
    verre: (T, o) => T.forme(P('M-15,-34 H15 L11,24 Q0,29 -11,24Z'), '#dfeef4', (c) => { c.fillStyle = o.couleur || '#e88a4a'; c.fillRect(-20, -14, 40, 50); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-10, -32, 5, 50); }),
    valise(T, o) { T.forme(P('M-16,14 v-10 h32 v10'), 'rgba(0,0,0,0)', null, { ep: 7, sansLis: true }); T.forme(P('M-52,14 h104 q7,0 7,7 v66 q0,7 -7,7 h-104 q-7,0 -7,-7 v-66 q0,-7 7,-7Z'), o.couleur || '#b5744f', (c) => { volume(c, -60, 14, 60, 96, 1); c.strokeStyle = rgba(TR, 0.7); c.lineWidth = 3; c.stroke(P('M-34,14 V96 M34,14 V96')); c.fillStyle = '#e8c066'; c.fillRect(-8, 20, 16, 11); }); },
    enveloppe: (T, o) => T.forme(P('M-38,-26 h76 v52 h-76Z'), o.fond || '#f6efdf', (c) => { volume(c, -38, -26, 38, 26, 0.5); c.strokeStyle = rgba(TR, 0.65); c.lineWidth = 3; c.stroke(P('M-38,-26 L0,6 L38,-26')); if (o.coeur !== false) coeur(c, 0, 4, 9, '#c2333f'); }),
    photo: (T, o) => T.forme(P('M-30,-36 h60 v72 h-60Z'), '#fbf6ea', (c) => { c.fillStyle = o.fond || '#8fb7c9'; c.fillRect(-24, -30, 48, 48); for (const [x, k, h] of [[-9, o.c1 || '#e2a877', o.h1 || '#5b3620'], [10, o.c2 || '#ecb596', o.h2 || '#c98a3c']]) { c.fillStyle = h; c.beginPath(); c.arc(x, -10, 11, 0, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(x, -7, 8, 0, 7); c.fill(); c.fillStyle = fonce(k, 0.5); c.fillRect(x - 10, 5, 20, 14); } coeur(c, 0, -23, 5, '#c2333f'); }),
    ordinateur(T, o) { T.forme(P('M-52,-62 h104 q5,0 5,5 v62 h-114 v-62 q0,-5 5,-5Z'), '#3a3644', (c) => { c.fillStyle = o.ecran || '#bfe0ee'; c.fillRect(-49, -54, 98, 54); if (o.mot) { c.fillStyle = '#8a1f2d'; c.font = '800 21px Outfit'; c.textAlign = 'center'; c.fillText(o.mot, 0, -20, 90); } }); T.forme(P('M-62,5 h124 l8,13 h-140Z'), '#8b8494', null); },
    lettre: (T, o) => OBJETS.papier(T, { titre: 'MON AMOUR', ...o }), test: (T, o) => OBJETS.papier(T, { titre: 'TEST ADN', ...o }),
    micro: (T) => { T.forme(P('M-7,-6 h14 l-3,44 h-8Z'), '#3a3340', null); T.forme(P('M0,-34 a16,16 0 1 1 -0.1,0Z'), '#8b8494', (c) => { volume(c, -16, -36, 16, 0, 1); c.strokeStyle = rgba(TR, 0.4); c.lineWidth = 1.6; let d = ''; for (let i = -14; i < 16; i += 6) d += `M${i},-36 V0 M-18,${i - 18} H18 `; c.stroke(P(d)); }); },
    collier: (T, o) => { T.trait((c) => { c.strokeStyle = TR; c.lineWidth = 6; c.stroke(P('M-20,8 Q-34,56 0,64 Q34,56 20,8')); c.strokeStyle = '#e8c066'; c.lineWidth = 3; c.stroke(P('M-20,8 Q-34,56 0,64 Q34,56 20,8')); coeur(c, 0, 76, 20, '#e8c066'); if (o.mot) { c.fillStyle = TR; c.font = '800 13px Outfit'; c.textAlign = 'center'; c.fillText(o.mot, 0, 81, 32); } }); },
  });
  // ajouts du 25 décembre 2026 : appareil photo, clé USB, morceau de cœur en chocolat
  Object.assign(OBJETS, {
    appareil(T, o) { T.forme(P('M-14,-34 h28 l6,12 h-40Z'), '#3a3644', null, { ep: 3.4 }); T.forme(P('M-44,-24 h88 q6,0 6,6 v48 q0,6 -6,6 h-88 q-6,0 -6,-6 v-48 q0,-6 6,-6Z'), o.couleur || '#2a2734', (c) => { volume(c, -50, -24, 50, 36, 0.8); c.fillStyle = '#d8432f'; c.fillRect(-52, -10, 104, 7); }); T.forme(P('M0,-14 a22,22 0 1 1 -0.1,0Z'), '#8b8494', (c) => { c.fillStyle = '#1c2450'; c.beginPath(); c.arc(0, 8, 14, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-5, 3, 4, 0, 7); c.fill(); }, { ep: 3.6 }); T.forme(P('M24,-20 h18 v10 h-18Z'), '#ffe9a8', null, { ep: 2.6 }); },
    usb(T, o) { T.forme(P('M-9,-34 h18 v20 h-18Z'), '#d9dce4', (c) => { c.fillStyle = TR; c.fillRect(-5, -29, 4, 6); c.fillRect(2, -29, 4, 6); }, { ep: 3 }); T.forme(P('M-14,-14 h28 v44 q0,6 -6,6 h-16 q-6,0 -6,-6Z'), o.couleur || '#e8b84a', (c) => volume(c, -14, -14, 14, 36, 1), { ep: 3.6 }); },
    choco(T) { T.forme(P('M2,-44 C44,-74 70,-20 0,46 L8,24 L-6,8 L8,-10 L-4,-26Z'), '#6b3a22', (c) => { volume(c, -10, -60, 50, 46, 1); c.fillStyle = '#ffe3b0'; for (const [x, y] of [[28, -36], [34, -18], [26, 0], [14, 16]]) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } }); },
  });
  // ajouts du 26 décembre 2026 : mouchoir, bougie de veillée, ticket
  Object.assign(OBJETS, {
    mouchoir(T, o) { T.forme(P('M-34,-30 Q-18,-44 0,-34 Q20,-46 36,-28 Q30,-6 42,18 Q22,20 14,40 Q-4,26 -22,38 Q-26,16 -42,10 Q-30,-8 -34,-30Z'), o.couleur || '#fbf6ea', (c) => { volume(c, -42, -46, 42, 40, 0.8); c.strokeStyle = rgba(TR, 0.45); c.lineWidth = 2.6; c.stroke(P('M-16,-26 Q-8,0 -18,24 M12,-28 Q8,-4 18,24')); }); },
    bougie(T, o) { T.forme(P('M-9,-34 h18 v42 h-18Z'), '#fff3d6', (c) => volume(c, -9, -34, 9, 8, 0.8), { ep: 3.4 }); T.forme(P('M-22,-2 h44 l-9,30 h-26Z'), o.couleur || '#f0c9a0', (c) => volume(c, -22, -2, 22, 28, 1), { ep: 3.4 }); const h = 24 * (o.flamme || 1); T.trait((c) => { c.fillStyle = 'rgba(255,200,100,.16)'; c.beginPath(); c.arc(0, -36 - h * 0.5, h * 1.1, 0, 7); c.fill(); c.fillStyle = '#ff9a34'; c.fill(P(`M0,${-36 - h * 1.5} Q${h * 0.7},${-36 - h * 0.4} 0,-34 Q${-h * 0.7},${-36 - h * 0.4} 0,${-36 - h * 1.5}Z`)); c.fillStyle = '#fff1a8'; c.fill(P(`M0,${-36 - h * 0.8} Q${h * 0.35},${-36 - h * 0.2} 0,-34 Q${-h * 0.35},${-36 - h * 0.2} 0,${-36 - h * 0.8}Z`)); }); },
  });
  // ajouts du 26 décembre 2026 (soir) : robe de grossesse, résultat de test ADN, bonnet bleu
  Object.assign(HAUTS, {
    grossesse(T, f, dos) { HAUTS.robe(T, f, dos); if (dos) return; T.forme(P('M-50,-262 C-62,-316 62,-316 50,-262 C66,-206 34,-184 0,-184 C-34,-184 -66,-206 -50,-262Z'), f.haut, (c) => { volume(c, -60, -310, 60, -184, 1.2); brillant(c, f.haut, 'M-34,-278 Q-12,-300 14,-296 Q-10,-286 -26,-262Z'); c.strokeStyle = rgba(TR, 0.55); c.lineWidth = 2.6; c.stroke(P('M-4,-232 q4,5 8,0')); }); },
  });
  Object.assign(OBJETS, {
    adn(T, o) { T.forme(P('M-52,-66 h104 v112 h-104Z'), '#fffaf0', (c) => { c.fillStyle = '#2a3f8f'; c.fillRect(-54, -68, 110, 30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '800 20px Outfit'; c.fillText('TEST ADN', 0, -51); for (const [y, t, k, v] of [[-18, 'PÈRE', '#1f8f5a', 1], [20, 'MÈRE', '#d3222f', 0]]) { c.fillStyle = TR; c.textAlign = 'left'; c.font = '800 21px Outfit'; c.fillText(t, -46, y, 56); c.strokeStyle = k; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(P(v ? `M20,${y} l8,9 l15,-19` : `M22,${y - 10} l20,20 M42,${y - 10} l-20,20`)); } }); },
    bonnet(T, o) { T.forme(P('M-30,16 Q-34,-34 0,-36 Q34,-34 30,16Z'), o.couleur || '#5fa8e8', (c) => volume(c, -32, -36, 32, 16, 1)); T.forme(P('M-34,10 h68 v14 h-68Z'), '#fbf6ea', null, { ep: 3.4 }); T.forme(P('M0,-52 a11,11 0 1 1 -0.1,0Z'), '#fbf6ea', null, { ep: 3.4 }); },
  });
  // ajouts du 27 décembre 2026 (soir) : balai, jeton de pari
  const mention = (c, t, x, y, px, k, max) => { c.fillStyle = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${px}px Outfit`; c.fillText(t, x, y, max); };
  Object.assign(OBJETS, {
    balai(T, o) { T.forme(P('M-5,-120 h10 v196 h-10Z'), '#d99a5c', (c) => volume(c, -5, -120, 5, 76, 1), { ep: 3.6 }); T.forme(P('M-16,72 h32 l14,58 q-30,10 -60,0Z'), o.couleur || '#ffcf3a', (c) => { volume(c, -30, 72, 30, 136, 1); c.strokeStyle = rgba(TR, 0.5); c.lineWidth = 2.6; c.stroke(P('M-10,84 L-16,130 M0,84 V132 M10,84 L16,130')); }, { ep: 3.6 }); },
    jeton(T, o) { T.forme(P('M0,-26 a28,28 0 1 1 -0.1,0Z'), o.couleur || '#e2343f', (c) => { c.strokeStyle = '#fff6e0'; c.lineWidth = 9; c.setLineDash([11, 11]); c.beginPath(); c.arc(0, 2, 24, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(0, 2, 16, 0, 7); c.fill(); mention(c, o.mot || 'PARI', 0, 3, 12, TR, 28); }); },
  });
  // ajouts du 28 décembre 2026 : grands ciseaux de couture, main en mousse de supporter, seau de pop-corn
  Object.assign(OBJETS, {
    ciseaux(T, o) { const k = o.ouvre ?? 0.5; for (const s of [-1, 1]) { T.push(); T.rot(s * (4 + 16 * k)); T.forme(P(`M${-s * 7},14 L${s * 5},14 L${s * 2},96 Q0,106 ${-s * 3},92Z`), '#dfe6ee', (c) => volume(c, -10, 14, 10, 104, 0.8), { ep: 3.4 }); T.pop(); T.push(); T.rot(-s * (4 + 16 * k)); T.forme(P(`M${s * 12},-30 a15,20 0 1 1 -0.1,0Z M${s * 12},-20 a7,11 0 1 0 0.1,0Z`), o.couleur || '#ffb52e', null, { ep: 3.4 }); T.pop(); } T.forme(P('M0,6 a7,7 0 1 1 -0.1,0Z'), '#ffcf5a', null, { ep: 3 }); },
    mousse(T, o) { T.forme(P('M-30,54 L-34,4 Q-36,-14 -20,-14 L-16,-14 L-16,-74 Q-6,-92 6,-74 L8,-18 Q38,-22 38,2 L32,54 Q0,62 -30,54Z'), o.couleur || '#ffcf3a', (c) => { volume(c, -36, -90, 38, 60, 1); c.strokeStyle = rgba(TR, 0.55); c.lineWidth = 3; c.stroke(P('M8,-18 V4 M22,-16 V4')); mention(c, o.mot || 'BRAVO', 0, 28, 19, TR, 56); }); },
    popcorn(T, o) { for (const [x, y] of [[-18, -28], [0, -36], [18, -28], [-9, -22], [10, -22]]) T.forme(P(nuage(x, y, 10, 10, 6, 6) + 'Z'), '#fff3c4', null, { ep: 3 }); T.forme(P('M-28,-20 H28 L20,38 H-20Z'), '#fffaf0', (c) => { c.fillStyle = o.couleur || '#2f7fd0'; for (const x of [-26, -6, 14]) c.fillRect(x, -22, 10, 64); volume(c, -28, -20, 28, 38, 0.9); }); },
  });
  // ajout du 29 décembre 2026 : jumelles de théâtre
  Object.assign(OBJETS, {
    jumelles(T, o) { for (const s of [-1, 1]) T.forme(P(`M${s * 34 - 24},-22 h48 l5,44 h-58Z`), o.couleur || '#ffc23a', (c) => { volume(c, s * 34 - 30, -24, s * 34 + 30, 24, 1); }); T.trait((c) => { for (const s of [-1, 1]) { c.fillStyle = '#241a34'; c.beginPath(); c.arc(s * 34, 0, 18, 0, 7); c.fill(); c.strokeStyle = TR; c.lineWidth = 3.4; c.stroke(); c.fillStyle = '#9fe0f0'; c.beginPath(); c.arc(s * 34 - 5, -5, 6, 0, 7); c.fill(); } }); T.forme(P('M-10,-8 h20 v14 h-20Z'), '#8a5a1c', null, { ep: 3.4 }); },
  });
  // ajouts du 29 décembre 2026 (soir) : chemise à stylo dans la poche, stylo tenu, loupe, assiette de petits-fours
  Object.assign(HAUTS, {
    chemisestylo(T, f, dos) { HAUTS.chemise(T, f, dos); if (dos) return; T.forme(P('M27,-338 h9 v30 h-9Z'), '#ffc91f', null, { ep: 3.2 }); T.forme(P('M27,-345 h9 v9 h-9Z'), '#e8202e', null, { ep: 3 }); T.forme(P('M18,-316 h27 v24 h-27Z'), clair(f.haut, 0.16), (c) => { c.setLineDash([4, 3]); c.strokeStyle = rgba('#ffffff', 0.7); c.lineWidth = 1.8; c.strokeRect(21, -312, 21, 17); }, { ep: 3 }); },
  });
  Object.assign(OBJETS, {
    stylo(T, o) { T.forme(P('M-7,40 L0,62 L7,40Z'), '#fff3d0', null, { ep: 3.4 }); T.forme(P('M-9,-46 h18 v88 h-18Z'), o.couleur || '#ffc91f', (c) => { volume(c, -9, -46, 9, 42, 1); c.fillStyle = '#1c1a2c'; c.fillRect(-10, -14, 20, 14); }, { ep: 3.8 }); T.forme(P('M-9,-60 h18 v15 h-18Z'), '#e8202e', null, { ep: 3.6 }); T.forme(P('M8,-42 h7 v38 h-7Z'), '#fff3d0', null, { ep: 3 }); },
    loupe(T, o) { T.forme(P('M-7,20 h14 v58 h-14Z'), '#8a2f3f', (c) => volume(c, -7, 20, 7, 78, 1), { ep: 3.8 }); T.forme(P('M0,-66 a44,44 0 1 1 -0.1,0Z'), '#ffc91f', (c) => { volume(c, -44, -66, 44, 22, 0.8); c.fillStyle = '#d8f4ff'; c.beginPath(); c.arc(0, -22, 34, 0, 7); c.fill(); c.strokeStyle = TR; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.arc(0, -22, 24, 3.4, 4.6); c.stroke(); }); },
    assiette(T, o) { for (const [x, k] of [[-24, '#ff7a5a'], [0, '#ffd23f'], [24, '#7ac74a']]) T.forme(P(`M${x - 11},-8 v-13 q11,-12 22,0 v13Z`), k, null, { ep: 3.2 }); T.forme(P('M-48,-8 H48 Q40,10 0,10 Q-40,10 -48,-8Z'), '#fffaf0', (c) => volume(c, -48, -8, 48, 10, 0.8), { ep: 3.8 }); },
  });
  // ajouts du 29 décembre 2026 : légendes (revenants, monstres, costumes anciens). Voir aussi epouvante.js.
  Object.assign(HAUTS, {
    kimono(T, f, dos) {
      const k = f.haut, col = f.col || '#efe6d6';
      T.forme(P('M-44,-350 Q0,-358 44,-350 Q57,-346 58,-324 L53,-240 L68,-24 Q0,-8 -68,-24 L-53,-240 L-58,-324 Q-57,-346 -44,-350Z'), k, (c) => { volume(c, -70, -358, 70, -8, 1); plis(c, 'M-18,-198 Q-28,-116 -32,-26 M22,-190 Q30,-108 38,-26 M-2,-176 L2,-20', 0.42, 3); if (f.motif) { c.fillStyle = f.motif; for (const [x, y] of [[-40, -70], [-12, -44], [30, -92], [48, -46], [10, -130], [-46, -138]]) for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + 7 * Math.cos(i * 1.257), y + 7 * Math.sin(i * 1.257), 4.6, 0, 7); c.fill(); } } });
      if (!dos) { T.forme(P('M-33,-354 L-44,-340 L-4,-262 L12,-268Z'), col, (c) => volume(c, -46, -356, 14, -260, 0.6), { ep: 3.2 }); T.forme(P('M33,-354 L44,-340 L-6,-264 L-14,-280Z'), col, (c) => volume(c, -16, -356, 46, -260, 0.6), { ep: 3.2 }); }
      T.forme(P('M-55,-262 Q0,-252 55,-262 L54,-220 Q0,-210 -54,-220Z'), f.obi || '#8c2a3a', (c) => { volume(c, -56, -264, 56, -210, 1); plis(c, 'M-54,-241 Q0,-231 54,-241', 0.45, 3); });
    },
    linceul(T, f) { // longue robe de revenant, bas en lambeaux (mettre sansJambes: true)
      const k = f.haut;
      T.forme(P('M-44,-350 Q0,-360 44,-350 Q59,-344 59,-320 L58,-214 L78,-22 L58,-48 L48,-2 L32,-38 L16,6 L2,-36 L-14,2 L-30,-40 L-46,-4 L-58,-46 L-78,-18 L-58,-214 L-59,-320 Q-59,-344 -44,-350Z'), k, (c) => { volume(c, -78, -360, 78, 6, 1); plis(c, 'M-24,-296 Q-34,-180 -42,-40 M22,-288 Q34,-168 42,-46 M0,-244 Q-6,-146 2,-44', 0.3, 3); const g = c.createLinearGradient(0, -150, 0, 6); g.addColorStop(0, 'rgba(20,30,60,0)'); g.addColorStop(1, 'rgba(20,30,60,.55)'); c.fillStyle = g; c.fillRect(-90, -150, 180, 160); });
    },
    cape(T, f) { // grande cape sombre jusqu'aux pieds (mettre sansJambes: true)
      T.forme(P('M-46,-356 Q0,-366 46,-356 Q68,-344 72,-298 L88,-8 Q44,6 0,-4 Q-44,8 -88,-8 L-72,-298 Q-68,-344 -46,-356Z'), f.haut, (c) => { volume(c, -88, -366, 88, 8, 1.2); plis(c, 'M-20,-330 Q-30,-180 -42,-8 M20,-330 Q34,-180 44,-8 M0,-316 V-8 M-52,-290 Q-60,-170 -68,-14', 0.6, 3.6); });
    },
  });
  Object.assign(CHEVEUX, {
    rideau: { // longs cheveux noirs devant le visage, un seul œil entre les mèches
      fond(T, f) { CHEVEUX.long.fond(T, f); },
      face(T, f) { const k = f.cheveux; T.forme(P('M-88,-450 Q-98,-562 0,-570 Q98,-562 88,-450 L98,-288 L76,-306 L66,-280 L54,-318 L49,-468 Q40,-494 29,-468 L21,-318 L11,-292 L2,-332 L-9,-286 L-21,-322 L-34,-288 L-46,-318 L-61,-284 L-73,-310 L-98,-288Z'), k, (c) => { V(c); meches(c, k, 'M-70,-520 Q-78,-420 -74,-312 M-48,-548 Q-56,-430 -50,-322 M-20,-560 Q-28,-440 -22,-326 M4,-562 Q-2,-450 2,-334 M20,-552 Q18,-440 14,-300 M56,-540 Q62,-430 60,-300 M76,-500 Q84,-400 80,-312'); brillant(c, k, 'M-54,-545 Q-10,-566 30,-550 Q-6,-540 -48,-522Z'); }); },
      dos(T, f) { CHEVEUX.long.dos(T, f); },
    },
    shimada: { // chignon japonais, peigne rouge
      derriere(T, f) { const k = f.cheveux; T.forme(P('M-52,-540 Q-66,-616 0,-622 Q66,-616 52,-540Z'), k, (c) => { volume(c, -60, -625, 60, -538, 1); meches(c, k, 'M-40,-552 Q-38,-606 4,-614 M-14,-548 Q-4,-596 40,-600 M20,-548 Q34,-566 48,-566'); }); },
      face(T, f) { const k = f.cheveux; T.forme(P('M-82,-428 Q-108,-520 -68,-548 Q0,-578 68,-548 Q108,-520 82,-428 L75,-446 Q76,-494 52,-510 Q20,-524 0,-514 Q-20,-524 -52,-510 Q-76,-494 -75,-446Z'), k, (c) => { V(c); brillant(c, k, 'M-56,-540 Q-10,-564 36,-550 Q0,-540 -48,-522Z'); meches(c, k, 'M-6,-560 Q-50,-542 -76,-492 M6,-560 Q48,-546 74,-496'); }); T.forme(P('M-30,-566 Q0,-590 30,-566 L24,-556 Q0,-572 -24,-556Z'), '#b5303c', (c) => volume(c, -32, -592, 32, -554, 0.8), { ep: 3 }); },
      dos(T, f) { CHEVEUX.chignon.dos(T, f); },
    },
    chonmage: { // ancien Japon : front dégagé, petit toupet noué
      face(T, f) { const k = f.cheveux; T.forme(P('M-80,-436 Q-92,-506 -64,-536 L-54,-526 Q-72,-500 -73,-446Z M80,-436 Q92,-506 64,-536 L54,-526 Q72,-500 73,-446Z'), k, (c) => V(c)); T.forme(P('M-14,-536 Q-20,-552 -6,-556 Q-2,-590 18,-588 Q30,-580 16,-566 Q10,-560 10,-552 Q20,-546 14,-536Z'), k, (c) => V(c), { ep: 3.6 }); },
      dos: court.dos,
    },
    bandeau: { // cheveux courts et serviette nouée en bandeau
      face(T, f) { court.face(T, f); T.forme(P('M-80,-502 Q0,-526 80,-502 L81,-481 Q0,-505 -81,-481Z'), f.bandeauC || '#f2ece0', (c) => volume(c, -84, -526, 84, -480, 0.8), { ep: 3.4 }); T.forme(P('M74,-502 l24,-14 l-4,18 l14,8 l-28,4Z'), f.bandeauC || '#f2ece0', null, { ep: 3 }); },
      dos: court.dos,
    },
    capuche: { // grande capuche, visage dans l'ombre
      face(T, f) { const q = f.capucheC || f.haut; T.forme(P('M-92,-372 Q-116,-540 -40,-584 Q0,-604 40,-584 Q116,-540 92,-372 L70,-382 Q84,-500 40,-524 Q0,-540 -40,-524 Q-84,-500 -70,-382Z'), q, (c) => volume(c, -116, -604, 116, -370, 1.3)); T.trait((c) => { const g = c.createLinearGradient(0, -540, 0, -420); g.addColorStop(0, 'rgba(6,4,14,.78)'); g.addColorStop(1, 'rgba(6,4,14,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -500, 76, 62, 0, 0, 7); c.fill(); }); },
      dos(T, f) { const q = f.capucheC || f.haut; T.forme(P('M-92,-370 Q-116,-540 -40,-584 Q0,-604 40,-584 Q116,-540 92,-370 Q0,-340 -92,-370Z'), q, (c) => volume(c, -116, -604, 116, -360, 1.3)); },
    },
    feutre: { // chapeau à très large bord et longs cheveux blancs (l'Ankou)
      fond(T, f) { CHEVEUX.long.fond(T, f); },
      face(T, f) { const k = f.cheveux, q = f.chapeau || '#121019'; T.forme(P('M-84,-440 Q-92,-520 -60,-540 L-52,-500 Q-72,-470 -74,-380 Q-86,-360 -96,-340 Q-84,-390 -84,-440Z M84,-440 Q92,-520 60,-540 L52,-500 Q72,-470 74,-380 Q86,-360 96,-340 Q84,-390 84,-440Z'), k, (c) => V(c)); T.forme(P('M-58,-520 Q-62,-600 0,-604 Q62,-600 58,-520Z'), q, (c) => volume(c, -62, -606, 62, -518, 1)); T.forme(P('M-148,-506 Q0,-548 148,-506 Q96,-482 0,-488 Q-96,-482 -148,-506Z'), q, (c) => volume(c, -148, -548, 148, -480, 1)); },
      dos(T, f) { CHEVEUX.long.dos(T, f); T.forme(P('M-148,-506 Q0,-548 148,-506 Q96,-476 0,-480 Q-96,-476 -148,-506Z'), f.chapeau || '#121019', (c) => volume(c, -148, -548, 148, -476, 1)); },
    },
    kasa: { // grand chapeau de paille conique
      face(T, f) { court.face(T, f); T.forme(P('M-124,-492 Q-30,-590 0,-606 Q30,-590 124,-492 Q0,-522 -124,-492Z'), f.paille || '#c9a35c', (c) => { volume(c, -124, -606, 124, -490, 1); c.strokeStyle = rgba(TR, 0.4); c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(0, -606); c.lineTo(i * 24, -494); c.stroke(); } }); },
      dos(T, f) { court.dos(T, f); T.forme(P('M-124,-482 Q-30,-590 0,-606 Q30,-590 124,-482 Q0,-462 -124,-482Z'), f.paille || '#c9a35c', (c) => volume(c, -124, -606, 124, -470, 1)); },
    },
  });
  Object.assign(OBJETS, {
    lanterne(T, o) { T.forme(P('M-3,-4 h6 v22 h-6Z'), '#2a1a14', null, { ep: 3 }); T.forme(P('M-20,18 h40 v7 h-40Z'), '#1c1210', null, { ep: 3 }); T.forme(P('M-20,24 Q-34,52 -20,80 H20 Q34,52 20,24Z'), o.couleur || '#ffc46a', (c) => { halo(c, 0, 52, 30, '#fff3c0', 0.95); c.strokeStyle = rgba(TR, 0.45); c.lineWidth = 1.8; for (let y = 32; y < 80; y += 9) { c.beginPath(); c.moveTo(-32, y); c.quadraticCurveTo(0, y + 5, 32, y); c.stroke(); } }); T.forme(P('M-20,80 h40 v7 h-40Z'), '#1c1210', null, { ep: 3 }); T.trait((c) => halo(c, 0, 52, 110, o.couleur || '#ffb04a', 0.34)); },
    faux(T) { T.forme(P('M-6,-170 h12 v250 h-12Z'), '#5a3a26', (c) => volume(c, -6, -170, 6, 80, 1), { ep: 3.8 }); T.forme(P('M-2,-168 Q-90,-196 -132,-124 Q-78,-156 -2,-140Z'), '#c9d6e6', (c) => volume(c, -132, -196, 0, -124, 0.8), { ep: 3.8 }); },
    bol(T) { T.forme(P('M-34,-8 H34 Q30,30 0,30 Q-30,30 -34,-8Z'), '#27466b', (c) => { volume(c, -36, -8, 36, 30, 1); c.fillStyle = '#e9e2d0'; c.fillRect(-36, -2, 72, 7); }); T.trait((c) => { c.strokeStyle = 'rgba(230,240,255,.55)'; c.lineWidth = 3; c.stroke(P('M-10,-16 q-8,-12 2,-22 q8,-10 0,-20 M12,-14 q8,-12 -2,-24')); }); },
  });
  // ajouts du 30 décembre 2026 : lavandière (coiffe bretonne blanche, battoir, linge mouillé)
  Object.assign(CHEVEUX, {
    bretonne: {
      face(T, f) { CHEVEUX.chignon.face(T, f); T.forme(P('M-86,-470 Q-96,-556 -52,-584 Q0,-606 52,-584 Q96,-556 86,-470 Q70,-522 0,-528 Q-70,-522 -86,-470Z'), '#f4f1e6', (c) => { volume(c, -96, -606, 96, -470, 0.8); plis(c, 'M-60,-560 Q0,-586 60,-560 M-30,-590 L-22,-532 M30,-590 L22,-532', 0.35); }, { ep: 3.8 }); for (const s of [-1, 1]) T.forme(P(`M${s * 80},-490 Q${s * 138},-500 ${s * 128},-440 Q${s * 104},-458 ${s * 82},-452Z`), '#f4f1e6', (c) => volume(c, -138, -500, 138, -440, 0.7), { ep: 3.4 }); },
      dos(T, f) { CHEVEUX.chignon.dos(T, f); T.forme(P('M-86,-452 Q-100,-566 0,-600 Q100,-566 86,-452 Q0,-486 -86,-452Z'), '#f4f1e6', (c) => volume(c, -100, -600, 100, -450, 1), { ep: 3.8 }); },
    },
  });
  Object.assign(OBJETS, {
    battoir(T) { T.forme(P('M-7,-6 h14 v46 h-14Z'), '#8a5a34', (c) => volume(c, -7, -6, 7, 40, 1), { ep: 3.6 }); T.forme(P('M-22,36 H22 L19,104 Q0,112 -19,104Z'), '#b98550', (c) => volume(c, -22, 36, 22, 110, 1), { ep: 3.8 }); },
    linge(T, o) { T.forme(P('M-40,-6 Q0,-20 40,-6 L48,58 Q30,48 20,72 Q4,56 -10,78 Q-24,56 -46,66Z'), o.couleur || '#e9eef2', (c) => { volume(c, -48, -20, 48, 78, 0.8); plis(c, 'M-20,-8 Q-28,30 -18,62 M10,-12 Q18,30 8,58', 0.45); }, { ep: 3.6 }); },
  });
}
