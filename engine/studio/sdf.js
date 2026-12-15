// Formes organiques (mains, gants, aliments…) : on décrit un volume par une fonction de distance, sdfMesh() en fait un maillage lisse.
//   const f = (x, y, z) => smin(capsule(x, y, z, [0,0,0], [0,.05,0], .01, .008), ellipsoid(...), .006);
//   mesh(sdfMesh(f, [[-.05,-.05,-.05],[.05,.1,.05]], 110, { uv: (x, y, z) => [u, v] }), matière)
import { THREE } from '/engine/studio/index.js';

const { hypot, min, max, abs } = Math;
/** union lissée : k = largeur du raccord */
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
/** capsule de rayon r1 (en a) à r2 (en b) */
export function capsule(x, y, z, a, b, r1, r2 = r1) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = max(0, min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return hypot(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h);
}
export function ellipsoid(x, y, z, c, r) { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = hypot(a, b, d); return (k - 1) * min(r[0], r[1], r[2]); }
export function roundBox(x, y, z, c, h, r) { const a = abs(x - c[0]) - h[0] + r, b = abs(y - c[1]) - h[1] + r, d = abs(z - c[2]) - h[2] + r; return hypot(max(a, 0), max(b, 0), max(d, 0)) + min(max(a, b, d), 0) - r; }

/** Maillage (surface nets) de f < 0 dans la boîte [[xmin,ymin,zmin],[xmax,ymax,zmax]], `res` cellules sur le plus grand côté. Normales tirées du champ. */
export function sdfMesh(f, [lo, hi], res = 100, { uv } = {}) {
  const size = hi.map((v, i) => v - lo[i]), h = max(...size) / res, n = size.map((v) => Math.ceil(v / h) + 1), [nx, ny, nz] = n;
  const id = (i, j, k) => i + nx * (j + ny * k), val = new Float32Array(nx * ny * nz), cell = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const pos = [], idx = [], C = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]), E = [];
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = C.map(([a, b, c]) => val[id(i + a, j + b, k + c)]); let s = 0; for (const q of v) if (q < 0) s++;
    if (s === 0 || s === 8) continue;
    let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += C[a][0] + (C[b][0] - C[a][0]) * t; y += C[a][1] + (C[b][1] - C[a][1]) * t; z += C[a][2] + (C[b][2] - C[a][2]) * t; m++; }
    cell[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = val[id(i, j, k)] < 0;
    if (s !== val[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], !s);
    if (s !== val[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], !s);
    if (s !== val[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry(), nor = new Float32Array(pos.length), uvs = new Float32Array((pos.length / 3) * 2), e = h * 0.7;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1;
    nor[i] = a / l; nor[i + 1] = b / l; nor[i + 2] = c / l;
    const q = uv ? uv(x, y, z, a / l, b / l, c / l) : [x, y]; uvs[(i / 3) * 2] = q[0]; uvs[(i / 3) * 2 + 1] = q[1];
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx);
  return g;
}
