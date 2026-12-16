// Simulation Rapier générale (boîtes, éclats convexes) : calculée d'avance, relue en fonction de t. Pour les casses, dominos, avalanches d'objets.
import RAPIER from '../../node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs';

/** corps : [{ half: [x,y,z] | points: Float32Array (coque convexe), pos, quat, vel, spin, born, rebond, friction, densite }]. fixes : [{ pos, half, quat }].
 *  Renvoie sample(i, t, o) : place o ; avant `born`, l'objet reste à sa pose de départ (o.userData.ne dit s'il est lâché). */
export async function simule({ corps, fixes = [], dur, fps = 60, gravite = 9.81, step = 240, sol = true }) {
  await RAPIER.init();
  const w = new RAPIER.World({ x: 0, y: -gravite, z: 0 }); w.timestep = 1 / step;
  const fixe = ({ pos, half, quat = [0, 0, 0, 1] }) => w.createCollider(RAPIER.ColliderDesc.cuboid(...half).setTranslation(...pos).setRotation({ x: quat[0], y: quat[1], z: quat[2], w: quat[3] }).setFriction(0.7).setRestitution(0.15));
  if (sol) fixe({ pos: [0, -0.5, 0], half: [60, 0.5, 60] }); fixes.forEach(fixe);
  const n = corps.length, F = Math.ceil(dur * fps) + 2, D = new Float32Array(F * n * 7), L = corps.map((c, i) => ({ quat: [0, 0, 0, 1], vel: [0, 0, 0], spin: [0, 0, 0], born: 0, ...c, i, b: null }));
  const naitre = (c) => {
    c.b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...c.pos).setRotation({ x: c.quat[0], y: c.quat[1], z: c.quat[2], w: c.quat[3] }).setLinvel(...c.vel).setAngvel({ x: c.spin[0], y: c.spin[1], z: c.spin[2] }).setCcdEnabled(true).setAngularDamping(0.2));
    const d = c.points ? RAPIER.ColliderDesc.convexHull(c.points) : RAPIER.ColliderDesc.cuboid(...c.half);
    w.createCollider(d.setFriction(c.friction ?? 0.6).setRestitution(c.rebond ?? 0.2).setDensity(c.densite ?? 1), c.b);
  };
  for (let f = 0; f < F; f++) {
    for (const c of L) {
      const p = c.b ? c.b.translation() : { x: c.pos[0], y: c.pos[1], z: c.pos[2] }, q = c.b ? c.b.rotation() : { x: c.quat[0], y: c.quat[1], z: c.quat[2], w: c.quat[3] };
      D.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], (f * n + c.i) * 7);
    }
    for (let s = 0; s < step / fps; s++) { const t = f / fps + s / step; for (const c of L) if (!c.b && c.born <= t) naitre(c); w.step(); }
  }
  w.free();
  return (i, t, o) => {
    const u = Math.min(Math.max(t * fps, 0), F - 1.001), f = Math.floor(u), k = u - f, a = (f * n + i) * 7, b = a + n * 7, m = (j) => D[a + j] + (D[b + j] - D[a + j]) * k;
    o.position.set(m(0), m(1), m(2)); let dot = 0; for (let j = 3; j < 7; j++) dot += D[a + j] * D[b + j]; const g = dot < 0 ? -1 : 1, q = (j) => D[a + j] + (D[b + j] * g - D[a + j]) * k;
    o.quaternion.set(q(3), q(4), q(5), q(6)).normalize();
  };
}
