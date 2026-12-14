// Vraie physique (Rapier) pour les plans « poussés » : des pièces qui tombent, se cognent et s'empilent.
// La simulation est calculée d'avance puis relue : tout reste une fonction de t (déterministe).
import RAPIER from '../../node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs';

const S = 100; // la simulation travaille en centimètres (les pièces sont trop petites en mètres)

/** spawn(i) → { born (s), pos [x,y,z] (m), vel [m/s], rot [x,y,z,w], spin [rad/s] }. boxes : [{ pos, half }] obstacles fixes (m).
 *  Renvoie sample(i, t, o) : place l'objet o (position, quaternion) ; o.scale = 0 tant que la pièce n'est pas tombée. */
export async function rain({ count, radius, halfHeight, spawn, boxes = [], dur, fps = 30, gravity = 0.6, step = 240 }) {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81 * S * gravity, z: 0 });
  world.timestep = 1 / step; world.lengthUnit = 1;
  const fixed = (pos, half) => world.createCollider(RAPIER.ColliderDesc.cuboid(...half.map((v) => v * S)).setTranslation(...pos.map((v) => v * S)).setFriction(0.6).setRestitution(0.15));
  fixed([0, -0.05, 0], [2, 0.05, 2]); // le sol
  for (const b of boxes) fixed(b.pos, b.half);
  const coins = Array.from({ length: count }, (_, i) => ({ ...spawn(i), i, body: null })), order = [...coins].sort((a, b) => a.born - b.born);
  const frames = Math.ceil(dur * fps) + 2, data = new Float32Array(frames * count * 8); // x y z, quaternion, présent
  let next = 0;
  for (let f = 0; f < frames; f++) {
    for (let s = 0; s < step / fps; s++) {
      const t = f / fps + s / step;
      while (next < count && order[next].born <= t) {
        const c = order[next++];
        const d = RAPIER.RigidBodyDesc.dynamic().setTranslation(...c.pos.map((v) => v * S)).setRotation({ x: c.rot[0], y: c.rot[1], z: c.rot[2], w: c.rot[3] })
          .setLinvel(...c.vel.map((v) => v * S)).setAngvel({ x: c.spin[0], y: c.spin[1], z: c.spin[2] }).setCcdEnabled(true).setAngularDamping(0.4);
        c.body = world.createRigidBody(d);
        world.createCollider(RAPIER.ColliderDesc.cylinder(halfHeight * S, radius * S).setFriction(0.55).setRestitution(0.22), c.body);
      }
      world.step();
    }
    for (const c of coins) {
      if (!c.body) continue;
      const p = c.body.translation(), q = c.body.rotation();
      data.set([p.x / S, p.y / S, p.z / S, q.x, q.y, q.z, q.w, 1], (f * count + c.i) * 8);
    }
  }
  world.free();
  const qa = [0, 0, 0, 0], qb = [0, 0, 0, 0];
  return function sample(i, t, o) {
    const u = Math.min(Math.max(t * fps, 0), frames - 1.001), f = Math.floor(u), k = u - f, a = (f * count + i) * 8, b = ((f + 1) * count + i) * 8;
    if (!data[a + 7]) { o.scale.setScalar(0); return; }
    o.position.set(data[a] + (data[b] - data[a]) * k, data[a + 1] + (data[b + 1] - data[a + 1]) * k, data[a + 2] + (data[b + 2] - data[a + 2]) * k);
    let dot = 0; for (let j = 0; j < 4; j++) { qa[j] = data[a + 3 + j]; qb[j] = data[b + 3 + j]; dot += qa[j] * qb[j]; }
    const sg = dot < 0 ? -1 : 1;
    o.quaternion.set(qa[0] + (qb[0] * sg - qa[0]) * k, qa[1] + (qb[1] * sg - qa[1]) * k, qa[2] + (qb[2] * sg - qa[2]) * k, qa[3] + (qb[3] * sg - qa[3]) * k).normalize();
  };
}
