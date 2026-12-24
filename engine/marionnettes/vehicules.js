// Véhicules : dessin de profil (même trait que les personnages) plaqué sur un volume, roues qui tournent. Avant du véhicule à gauche de l'image. Cotes en cm, y vers le haut.
import { THREE, toile, plat, mele, tache, lueur } from '/engine/marionnettes/monde.js';
const TR = '#1f111d', M = 60; // marge du dessin (cm)
const fonce = (c, k) => mele(c, '#1d0c26', k), clair = (c, k) => mele(c, '#fff3dc', k);
function trace(c, pts, r = 9) { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); c.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) { const p = pts[i]; c.arcTo(p[0], p[1], ...m(p, pts[(i + 1) % n]), p[2] ?? r); } c.closePath(); }
const PROFILS = {
  suv: { L: 400, H: 172, prof: 1.75, r: 37, roues: [-124, 122], bas: 26,
    p: [[-190, 28], [-201, 46], [-199, 86], [-184, 104], [-96, 114], [-50, 166], [-30, 172], [132, 170], [160, 160], [190, 110], [198, 92], [199, 44], [188, 28]], verre: [4, 9],
    vitres: [[[-78, 114], [-42, 158], [12, 159], [12, 114]], [[22, 114], [22, 159], [78, 158], [84, 114]], [[94, 114], [90, 158], [134, 156], [162, 114]]], portes: [[-84, 34, -84, 108], [17, 30, 17, 164], [90, 34, 90, 108]], phare: [-196, 88, 26, 15], feu: [184, 100, 13, 24], barres: true },
  citadine: { L: 312, H: 142, prof: 1.5, r: 30, roues: [-97, 96], bas: 22,
    p: [[-146, 23], [-157, 40], [-154, 74], [-138, 88], [-84, 94], [-44, 136], [-24, 142], [66, 142], [98, 134], [140, 90], [153, 76], [155, 38], [146, 23]], verre: [4, 9],
    vitres: [[[-66, 95], [-34, 130], [10, 131], [10, 95]], [[20, 95], [20, 131], [64, 131], [92, 124], [116, 95]]], portes: [[-72, 30, -72, 90], [15, 26, 15, 136]], phare: [-152, 74, 22, 20], feu: [142, 80, 12, 19] },
  depanneuse: { L: 520, H: 190, prof: 1.8, r: 38, roues: [-178, 100, 184], bas: 30,
    p: [[-248, 32], [-260, 56], [-256, 108], [-206, 118], [-176, 186], [-158, 192], [-74, 192], [-62, 184], [-60, 92], [252, 92], [260, 78], [258, 34]], verre: [3, 99],
    vitres: [[[-190, 118], [-164, 178], [-122, 178], [-122, 118]], [[-112, 118], [-112, 178], [-76, 178], [-76, 118]]], portes: [[-196, 42, -196, 112], [-68, 40, -68, 180]], phare: [-255, 92, 24, 18], feu: [250, 84, 12, 16] },
};
function dessinRoue(r, couleur) { return toile(2 * r + 8, 2 * r + 8, (c, w) => { const m = w / 2; c.translate(m, m); const rond = (R, f, l) => { c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = f; c.fill(); if (l) { c.lineWidth = l; c.strokeStyle = TR; c.stroke(); } }; rond(r, '#2c2430', 4); c.strokeStyle = 'rgba(255,240,220,.16)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * 0.86, 3.4, 4.8); c.stroke(); rond(r * 0.64, '#b9b2b4', 3); c.fillStyle = '#5a5059'; for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * Math.PI * 2) / 5); c.beginPath(); c.moveTo(-r * 0.1, -r * 0.18); c.lineTo(-r * 0.22, -r * 0.54); c.lineTo(r * 0.22, -r * 0.54); c.lineTo(r * 0.1, -r * 0.18); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = TR; c.stroke(); c.restore(); } rond(r * 0.15, couleur, 2); }, 2.4); }
function dessin(S, o) {
  const k = o.couleur;
  return toile(S.L + 2 * M, S.H + 2 * M, (c, w, h) => {
    c.translate(w / 2, h - M); c.scale(1, -1); const rim = () => { trace(c, S.p); c.strokeStyle = o.lisere || '#f3c792'; c.lineWidth = 10; c.stroke(); }; rim();
    trace(c, S.p); c.fillStyle = k; c.fill(); c.save(); trace(c, S.p); c.clip();
    let g = c.createLinearGradient(0, S.H, 0, 0); g.addColorStop(0, 'rgba(255,243,220,.22)'); g.addColorStop(0.3, 'rgba(255,243,220,0)'); g.addColorStop(0.62, 'rgba(38,10,48,.05)'); g.addColorStop(1, 'rgba(38,10,48,.55)'); c.fillStyle = g; c.fillRect(-S.L, 0, 2 * S.L, S.H + 20);
    const ceint = S.p[S.verre[0]][1]; c.fillStyle = clair(k, 0.45); c.globalAlpha = 0.6; c.fillRect(-S.L, ceint - 13, 2 * S.L, 4.5); c.globalAlpha = 1; // reflet de ceinture
    c.fillStyle = fonce(k, 0.62); c.fillRect(-S.L, 0, 2 * S.L, S.bas + 15); c.strokeStyle = TR; c.lineWidth = 3; c.beginPath(); c.moveTo(-S.L, S.bas + 15); c.lineTo(S.L, S.bas + 15); c.stroke();
    if (o.type === 'depanneuse') { c.fillStyle = '#4d4552'; c.fillRect(-58, 0, 400, 96); c.strokeRect(-58, 40, 400, 60); c.fillStyle = '#f0c23c'; for (let x = -60; x < 270; x += 34) { c.beginPath(); c.moveTo(x, 58); c.lineTo(x + 17, 58); c.lineTo(x + 31, 78); c.lineTo(x + 14, 78); c.closePath(); c.fill(); } c.strokeStyle = TR; c.lineWidth = 3; c.strokeRect(-70, 58, 400, 20); }
    for (const x of S.roues) { c.fillStyle = '#1a0f1b'; c.beginPath(); c.arc(x, S.r, S.r * 1.24, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = TR; c.stroke(); }
    c.restore();
    for (const v of S.vitres) { trace(c, v, 7); g = c.createLinearGradient(-60, S.H, 40, 90); g.addColorStop(0, '#a9c6d6'); g.addColorStop(0.5, '#5f7d95'); g.addColorStop(1, '#3a4560'); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.3)'; const x0 = v[0][0]; c.beginPath(); c.moveTo(x0 + 20, 60); c.lineTo(x0 + 36, 60); c.lineTo(x0 + 76, 200); c.lineTo(x0 + 60, 200); c.fill(); c.restore(); trace(c, v, 7); c.lineWidth = 4.4; c.strokeStyle = TR; c.stroke(); }
    c.strokeStyle = 'rgba(31,17,29,.75)'; c.lineWidth = 3; for (const [a, b, d, e] of S.portes) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    for (const [a, b, , e] of S.portes.slice(1)) { c.fillStyle = fonce(k, 0.4); c.beginPath(); c.roundRect(a - 30, Math.min(ceint - 26, e - 12), 20, 6, 3); c.fill(); c.lineWidth = 2.4; c.strokeStyle = TR; c.stroke(); }
    const lum = ([x, y, a, b], f) => { c.beginPath(); c.roundRect(x, y - b, a, b, 5); c.fillStyle = f; c.fill(); c.lineWidth = 3.4; c.strokeStyle = TR; c.stroke(); }; lum(S.phare, '#fff0bd'); lum(S.feu, '#d8382e');
    c.fillStyle = fonce(k, 0.25); c.beginPath(); c.ellipse(S.vitres[0][0][0] + 8, ceint + 8, 13, 9, 0, 0, 7); c.fill(); c.lineWidth = 3.6; c.stroke(); // rétroviseur
    if (S.barres) { c.fillStyle = '#4b4450'; c.beginPath(); c.roundRect(-26, S.H + 1, 150, 6, 3); c.fill(); c.lineWidth = 3; c.stroke(); }
    c.lineWidth = 6; c.strokeStyle = TR; trace(c, S.p); c.stroke();
    c.scale(1, -1); if (o.mention) { c.fillStyle = '#fff3dc'; c.font = '800 25px Outfit'; c.textAlign = 'center'; c.fillText(o.mention, o.mx ?? -30, o.my ?? -60); }
  }, 2.6);
}
export class Vehicule {
  constructor(o) {
    const S = PROFILS[o.type]; this.S = S; this.groupe = new THREE.Group(); this.tangage = new THREE.Group(); this.groupe.add(this.tangage); this.roues = []; this.x = 0; this.leve = 0;
    const T = dessin(S, o), w = (S.L + 2 * M) / 100, h = (S.H + 2 * M) / 100, tm = o.teinte || '#ffffff', face = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - M / 100, 0), plat(T, { color: tm })); face.renderOrder = 3; const corps = new THREE.Group(); this.corps = corps; corps.add(face); const dos = face.clone(); dos.position.z = -S.prof; dos.renderOrder = 0; corps.add(dos);
    const bande = (f) => toile(64, 64, (c) => { c.fillStyle = f; c.fillRect(0, 0, 64, 64); c.strokeStyle = TR; c.lineWidth = 5; c.strokeRect(0, 0, 64, 64); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(6, 6, 52, 10); }, 1), mats = {}; const mb = (f) => (mats[f] ||= new THREE.MeshBasicMaterial({ map: bande(f), color: tm, side: THREE.DoubleSide }));
    S.p.forEach((a, i) => { const b = S.p[(i + 1) % S.p.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); if (a[1] < 60 && b[1] < 60 && Math.abs(dy) < 5) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(len / 100, S.prof), mb(i === S.verre[0] || i === S.verre[1] ? '#54708a' : dx > Math.abs(dy) ? clair(o.couleur, 0.14) : fonce(o.couleur, 0.24))); m.position.set((a[0] + b[0]) / 200, (a[1] + b[1]) / 200, -S.prof / 2); m.rotation.set(Math.PI / 2, 0, 0); const g = new THREE.Group(); g.position.copy(m.position); m.position.set(0, 0, 0); g.rotation.z = Math.atan2(dy, dx); g.add(m); corps.add(g); });
    this.tangage.add(corps); const tr = dessinRoue(S.r, o.couleur);
    for (const x of S.roues) for (const z of [0.03, -S.prof - 0.02]) { const q = new THREE.Mesh(new THREE.PlaneGeometry((2 * S.r + 8) / 100, (2 * S.r + 8) / 100), plat(tr, { color: tm })); q.position.set(x / 100, S.r / 100, z); q.renderOrder = z > 0 ? 4 : 0; this.roues.push(q); this.tangage.add(q); }
    this.tache = tache(S.L / 100 * 1.12, S.prof * 1.5, 0, -S.prof / 2 + 0.1, 0.8); this.groupe.add(this.tache);
    this.phares = lueur(0.75, '#ffdf9a', S.phare[0] / 100, S.phare[1] / 100 - 0.07, 0.1, 0); this.corps.add(this.phares); this.t0 = 0;
    if (o.type === 'depanneuse') this.grue(tm);
  }
  grue(tm) {
    const b = toile(250, 40, (c) => { c.beginPath(); c.roundRect(4, 6, 242, 28, 8); c.fillStyle = '#e8b32e'; c.fill(); c.fillStyle = 'rgba(38,10,48,.3)'; c.fillRect(6, 21, 238, 12); c.strokeStyle = TR; c.lineWidth = 5; c.beginPath(); c.roundRect(4, 6, 242, 28, 8); c.stroke(); c.fillStyle = TR; for (let x = 30; x < 240; x += 42) { c.beginPath(); c.arc(x, 20, 4, 0, 7); c.fill(); } }, 2.4);
    this.bras = new THREE.Group(); this.bras.position.set(0.3, 0.95, 0.04); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.4).translate(1.15, 0, 0), plat(b, { color: tm })); m.renderOrder = 5; this.bras.add(m); this.corps.add(this.bras);
    this.cable = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: '#2a1a26' })); this.cable.renderOrder = 5; this.corps.add(this.cable);
    const cr = toile(44, 60, (c) => { c.strokeStyle = TR; c.lineWidth = 15; const d = () => { c.beginPath(); c.moveTo(22, 4); c.lineTo(22, 24); c.arc(20, 38, 13, -1.3, 2.7); c.stroke(); }; d(); c.strokeStyle = '#c9c1c6'; c.lineWidth = 7; d(); }, 2.4); this.crochet = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.6).translate(0, -0.25, 0), plat(cr, { color: tm })); this.crochet.renderOrder = 6; this.corps.add(this.crochet);
    const gy = toile(60, 34, (c) => { c.beginPath(); c.roundRect(8, 4, 44, 26, 9); c.fillStyle = '#ff9a2e'; c.fill(); c.strokeStyle = TR; c.lineWidth = 5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(15, 9, 8, 13); }, 2.4), q = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), plat(gy, { color: tm })); q.position.set(-1.16, 2.07, 0.03); q.renderOrder = 5; this.corps.add(q); this.gyro = lueur(1.5, '#ff8a1e', -1.16, 2.12, 0.12, 0); this.corps.add(this.gyro);
    this.angleBras = 0.42; this.longCable = 0.7;
  }
  // x : position ; sens : 1 = avant à gauche, -1 = avant à droite ; leve : hauteur (m) dont l'avant est soulevé (pivot = roue arrière)
  maj({ x = this.x, z, leve = 0, sens = 1, phares = 0, secoue = 0, t = 0, gyro = false } = {}) {
    this.x = x; this.groupe.position.x = x; if (z != null) this.groupe.position.z = z; this.groupe.scale.x = sens; const S = this.S, ar = S.roues.at(-1) / 100, em = (S.roues.at(-1) - S.roues[0]) / 100, a = Math.asin(Math.min(0.6, leve / em));
    this.tangage.position.set(ar, S.r / 100, 0); this.tangage.rotation.z = -a; for (const c of this.tangage.children) c.userData.b ||= c.position.clone(), c.position.set(c.userData.b.x - ar, c.userData.b.y - S.r / 100, c.userData.b.z);
    this.corps.position.y += secoue; for (const r of this.roues) r.rotation.z = (-(x * sens) / (S.r / 100)) * -1; this.phares.material.opacity = phares; this.tache.material.opacity = 0.8 - Math.min(0.35, leve * 0.6);
    if (this.bras) { this.bras.rotation.z = this.angleBras; const px = 0.3 + Math.cos(this.angleBras) * 2.32, py = 0.95 + Math.sin(this.angleBras) * 2.32; this.cable.position.set(px, py, 0.05); this.cable.scale.y = this.longCable; this.crochet.position.set(px, py - this.longCable, 0.06); this.gyro.material.opacity = gyro ? 0.35 + 0.65 * Math.max(0, Math.sin(t * 9)) ** 2 : 0; }
  }
}
