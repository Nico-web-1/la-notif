// « La vitre » : téléphones jumeaux, casque, platine, disques, vitre épaisse, carte gravée, interrupteur, immeuble, cartes de verre.
import { THREE, mat, mesh, slab, canvasTexture, clamp, lerp } from '/engine/studio/index.js';
import { softbox } from '/engine/studio/fx.js';
import { phone } from '/engine/studio/devices.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
export const VERT = '#1ed760', CUIVRE = '#e07a3a';
export const SPOTIFY = 'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z';
// azimut 90 = côté caméra (+z), 0 = droite, 180 = gauche
export const SALON = [{ az: 140, el: 28, w: 30, h: 76, color: '#f4f7ff', power: 9 }, { az: 45, el: 12, w: 8, h: 110, color: '#e8eef8', power: 5 }, { az: -4, el: 4, w: 10, h: 130, color: VERT, power: 4 }, { az: -170, el: 8, w: 14, h: 110, color: '#5b6b8c', power: 6 }, { az: 90, el: 55, w: 70, h: 16, color: '#ffffff', power: 3 }, { az: 95, el: 0, w: 60, h: 50, color: '#9aa3ad', power: 0.4 }];
export const env = () => softbox(SALON, '#05060c');
export const acier = (c = '#b9c0cc', r = 0.26, m = 0.7) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r });
export const laque = (c = '#101217', r = 0.2) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.06 });
export const pierre = (c = '#1d1e22') => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25, metalness: 0.05 });
export const lueur = (c = VERT, i = 3) => mat.light(c, i);
export const verre = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#dfe6ea', metalness: 0, roughness: 0.04, transmission: 0.92, thickness: 0.4, ior: 1.5, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, ...o });

// ---------- écran du téléphone : carte « jumeau audio » (dessin générique, pas une capture) ----------
export function ecran(allume = () => 1) {
  return (g, t, w, h) => {
    const k = clamp(allume(t));
    g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
    if (k <= 0) return;
    g.globalAlpha = k;
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0f3a22'); gr.addColorStop(0.55, '#08140d'); gr.addColorStop(1, '#040605'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = VERT; g.lineWidth = 10; g.globalAlpha = k * 0.9;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2, h * 0.36, 90 + i * 55 + 20 * S(t * 3 + i), 0, 7); g.globalAlpha = k * (0.8 - i * 0.22); g.stroke(); }
    g.globalAlpha = k; g.fillStyle = VERT; g.beginPath(); g.arc(w / 2, h * 0.36, 70, 0, 7); g.fill();
    g.fillStyle = '#f2f5f3'; g.font = '900 64px M'; g.textAlign = 'center'; g.fillText('TON', w / 2, h * 0.62, w * 0.85); g.fillText('JUMEAU', w / 2, h * 0.68, w * 0.85); g.fillText('AUDIO', w / 2, h * 0.74, w * 0.85);
    g.globalAlpha = 1;
  };
}
export function tel(allume, couleur = '#2b2e35') { const p = phone({ color: couleur, screen: ecran(allume) }); return p; }

// ---------- casque d'écoute ----------
export function casque() {
  const g = new THREE.Group(), al = acier('#9aa1ab', 0.3), cuir = mat.matte('#16171a', 0.7), noir = laque('#0d0e11', 0.3);
  const arc = new THREE.TorusGeometry(0.095, 0.011, 14, 64, PI); g.add(mesh(arc, al, [0, 0.03, 0]));
  g.add(mesh(new THREE.TorusGeometry(0.088, 0.016, 12, 64, PI * 0.8).rotateZ(PI * 0.1), cuir, [0, 0.03, 0]));
  for (const q of [-1, 1]) {
    const tige = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 10), al, [q * 0.095, 0.005, 0]); g.add(tige);
    const prof = [[0, 0], [0.042, 0], [0.05, 0.004], [0.052, 0.02], [0.05, 0.034], [0.04, 0.038], [0, 0.038]].map(([x, y]) => new THREE.Vector2(x, y));
    const coque = mesh(new THREE.LatheGeometry(prof, 48).rotateZ(q * PI / 2), noir, [q * 0.07, -0.045, 0]); g.add(coque);
    const cous = mesh(new THREE.TorusGeometry(0.036, 0.013, 12, 40).rotateY(PI / 2), cuir, [q * 0.068, -0.045, 0]); g.add(cous);
    const anneau = mesh(new THREE.TorusGeometry(0.05, 0.0025, 8, 48).rotateY(PI / 2), lueur(VERT, 2.5), [q * (0.07 + 0.038 * 1), -0.045, 0], false); g.add(anneau);
  }
  return g;
}

// ---------- disque vinyle ----------
export function texDisque(etiquette = VERT) {
  return canvasTexture(1024, 1024, (g) => {
    g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 1024, 1024);
    for (let r = 200; r < 505; r += 2.2) { g.strokeStyle = `rgba(255,255,255,${0.025 + 0.03 * Math.abs(S(r * 0.37))})`; g.lineWidth = 1; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }
    for (const r of [300, 380, 450]) { g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = 5; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }
    g.fillStyle = etiquette; g.beginPath(); g.arc(512, 512, 175, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(512, 512, 120, 0, 7); g.fill();
    g.fillStyle = '#050505'; g.beginPath(); g.arc(512, 512, 14, 0, 7); g.fill();
  });
}
export function disque(etiquette = VERT, r = 0.15) {
  const t = texDisque(etiquette), m = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, color: '#ffffff' });
  const g = new THREE.Group(), d = mesh(new THREE.CylinderGeometry(r, r, 0.002, 96), [laque('#0b0b0d', 0.35), m, m]); g.add(d); g.userData.m = m; return g;
}
/** anneau lumineux posé dans le sillon */
export const anneau = (r, c = VERT, i = 3, ep = 0.004) => { const a = mesh(new THREE.TorusGeometry(r, ep, 8, 120).rotateX(PI / 2), lueur(c, i), [0, 0.0016, 0], false); return a; };

// ---------- platine ----------
export function platine(etiquette = VERT) {
  const g = new THREE.Group();
  g.add(mesh(slab(0.46, 0.07, 0.36, 0.02), laque('#0e0f12', 0.18), [0, 0.035, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.47, 0.012, 0.37), acier('#7d838d', 0.35), [0, 0.006, 0]));
  const pl = new THREE.Group(); pl.position.set(-0.05, 0.075, 0); g.add(pl);
  pl.add(mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.012, 96), acier('#a8afb9', 0.25), [0, 0, 0]));
  const d = disque(etiquette); d.position.y = 0.007; pl.add(d);
  pl.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 12), acier('#d8dde4', 0.15), [0, 0.012, 0]));
  const bras = new THREE.Group(); bras.position.set(0.16, 0.09, -0.12); g.add(bras);
  g.add(mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.03, 32), acier('#8e959f', 0.3), [0.16, 0.08, -0.12]));
  const tube = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.25, 12).rotateX(PI / 2), acier('#dfe3e8', 0.18), [0, 0.01, 0.125]); bras.add(tube);
  bras.add(mesh(new THREE.BoxGeometry(0.018, 0.01, 0.035), laque('#15161a'), [0, 0.006, 0.25]));
  bras.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 20).rotateX(PI / 2), acier('#6c727c', 0.3), [0, 0.01, -0.02]));
  g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16), lueur(VERT, 4), [0.19, 0.072, 0.15], false));
  g.userData = { pl, bras, disque: d, pose: (k) => { bras.rotation.y = lerp(0.05, 0.42, k); bras.rotation.x = lerp(-0.08, 0.02, k); } };
  return g;
}

// ---------- vitre épaisse ----------
export function vitre(w = 3, h = 3, ep = 0.06) {
  const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(w, h, ep), verre(), [0, h / 2, 0]));
  const chant = lueur(VERT, 0.5); g.add(mesh(new THREE.BoxGeometry(w, 0.004, ep * 1.02), chant, [0, h, 0], false)); for (const q of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.004, h, ep * 1.02), chant, [q * w / 2, h / 2, 0], false));
  return g;
}

// ---------- carte gravée du jumeau ----------
export function texCarte(lignes) {
  return canvasTexture(900, 1300, (g, k = []) => {
    g.fillStyle = '#0c0f0d'; g.fillRect(0, 0, 900, 1300);
    g.strokeStyle = 'rgba(30,215,96,.55)'; g.lineWidth = 6; g.beginPath(); g.roundRect(30, 30, 840, 1240, 50); g.stroke();
    g.textBaseline = 'middle';
    lignes.forEach(([a, b], i) => {
      const y = 170 + i * 220, on = clamp(Array.isArray(k) ? (k[i] ?? 1) : 1);
      g.fillStyle = `rgba(150,170,160,${0.45 + 0.55 * on})`; g.font = '700 54px M'; g.textAlign = 'left'; g.fillText(a, 90, y, 720);
      if (b === null) { g.fillStyle = '#26292c'; g.fillRect(90, y + 45, 600, 90); }
      else { g.fillStyle = `rgb(${Math.round(lerp(70, 30, on))},${Math.round(lerp(78, 215, on))},${Math.round(lerp(74, 96, on))})`; g.font = '900 104px M'; g.fillText(b, 90, y + 90, 720); }
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(90, y + 165, 720, 3);
    });
  });
}
export function plaque(lignes, w = 0.9, h = 1.3) {
  const tex = texCarte(lignes), face = new THREE.MeshPhysicalMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.5, roughness: 0.18, clearcoat: 1 });
  const g = new THREE.Group(); g.add(mesh(slab(w * 1.04, h * 1.03, 0.05, 0.06), new THREE.MeshPhysicalMaterial({ color: '#6f8d7d', roughness: 0.08, metalness: 0.1, clearcoat: 1, transmission: 0.5, thickness: 0.05, transparent: true, opacity: 0.9 }), [0, 0, -0.026]));
  g.add(mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), face, [0, 0, 0.001], false));
  g.userData = { tex, set: (k) => tex.redraw(k) };
  return g;
}

// ---------- interrupteur à levier ----------
export function levier() {
  const g = new THREE.Group(); g.add(mesh(slab(0.5, 0.12, 0.7, 0.04), acier('#3a3e46', 0.35), [0, 0.06, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.18, 0.04, 0.3), laque('#08090b'), [0, 0.13, 0]));
  const pv = new THREE.Group(); pv.position.set(0, 0.14, 0); g.add(pv);
  pv.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 24).rotateZ(PI / 2), acier('#c9cfd7', 0.2), [0, 0, 0]));
  pv.add(mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.42, 24), acier('#dde2e8', 0.15), [0, 0.21, 0]));
  pv.add(mesh(new THREE.SphereGeometry(0.05, 24, 16), laque('#0c0d10', 0.15), [0, 0.43, 0]));
  const voy = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 24), lueur(VERT, 0), [0, 0.125, 0.26], false); g.add(voy);
  g.userData = { pv, set: (k) => { pv.rotation.x = lerp(-0.55, 0.55, k); voy.material.emissiveIntensity = 4 * clamp((k - 0.7) / 0.3); voy.material.color?.set(k > 0.7 ? VERT : '#222'); } };
  return g;
}

// ---------- façade d'immeuble de nuit ----------
export function facade(nx = 14, ny = 18, seed = 3) {
  const g = new THREE.Group(), W = nx * 1.4, H = ny * 1.3;
  g.add(mesh(new THREE.BoxGeometry(W + 1, H + 1, 1), pierre('#15161a'), [0, H / 2, -0.5]));
  const vitreF = new THREE.MeshPhysicalMaterial({ color: '#0b0d12', roughness: 0.1, metalness: 0.3, clearcoat: 1 }), cad = acier('#3c4048', 0.4);
  const geo = new THREE.BoxGeometry(0.9, 0.9, 0.05), cg = new THREE.BoxGeometry(1.05, 1.05, 0.04);
  const inst = new THREE.InstancedMesh(geo, vitreF, nx * ny), ci = new THREE.InstancedMesh(cg, cad, nx * ny), o = new THREE.Object3D(); let i = 0;
  const tiedes = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { o.position.set(-W / 2 + 0.7 + x * 1.4, 0.8 + y * 1.3, 0.03); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); o.position.z = 0.01; o.updateMatrix(); ci.setMatrixAt(i, o.matrix); i++; if ((x * 7 + y * 13 + seed) % 23 === 0) tiedes.push([-W / 2 + 0.7 + x * 1.4, 0.8 + y * 1.3]); }
  g.add(ci, inst);
  tiedes.forEach(([x, y]) => g.add(mesh(new THREE.PlaneGeometry(0.85, 0.85), lueur('#ffcf9a', 0.35), [x, y, 0.06], false)));
  return g;
}

// ---------- carte de verre (avalanche) ----------
export const CARTE = [0.42, 0.6, 0.012];
export function texMini(i) {
  const c = ['#1ed760', '#e8ece9', '#2b2f36', '#9aa3a0', '#16181c'][i % 5];
  return canvasTexture(256, 360, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 360); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(128, 130, 70, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 3; k++) g.fillRect(40, 240 + k * 30, 176 - k * 40, 12); });
}
