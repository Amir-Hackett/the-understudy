// The Understudy: too tall, too thin, in a tailcoat cut for somebody shorter. No face, only a smooth turn of the head.
// Its long gloves are red. It puts on what you leave on the floor.
import { Solid } from '../render/solid.js';
import { multiply, place, tipped, between } from '../render/matrix.js';
import { tube, ball, jointed, footfall } from './limbs.js';

const ring = (y, rx, rz = rx, x = 0) => ({ y, rx, rz, x });
const FINGERS = [-0.06, -0.02, 0.02, 0.06];
/** Its gloves catch what light there is while it searches, so the red reads across a dark stage. */
const GLOVES_GLOW = 0.55;

export function understudyParts() {
  const coat = new Solid().loft([ring(0, 0.11, 0.14), ring(0.3, 0.13, 0.19), ring(0.62, 0.12, 0.25), ring(0.74, 0.07, 0.17), ring(0.8, 0.045, 0.055)], { sides: 10, pale: (i) => (i % 2 ? 0.3 : 0.2) });
  coat.box(0.1, 0.2, -0.05, 0.14, 0.7, 0.05, 0.95).box(0.125, 0.64, -0.07, 0.16, 0.7, 0.07, 1, 1);
  const tail = new Solid().loft([ring(-0.8, 0.012, 0.024), ring(-0.42, 0.016, 0.038), ring(0, 0.02, 0.05)], { sides: 6, tone: 0.24 });
  const head = new Solid().loft([ring(-0.17, 0.045, 0.045, 0.02), ring(-0.08, 0.085, 0.075, 0.02), ring(0.06, 0.1, 0.085), ring(0.16, 0.07, 0.06, -0.02), ring(0.2, 0.02, 0.02, -0.02)], { sides: 9, tone: 0.42 });
  return {
    coat, tail, head,
    neck: tube(0.035, 0.04, 0.4),
    upperArm: tube(0.042, 0.034, 0.24, 0, 10), lowerArm: tube(0.036, 0.026, 1, 1, 10), palm: ball(0.055, 1, 1), finger: tube(0.016, 0.007, 1, 1, 5),
    thigh: tube(0.056, 0.042, 0.2, 0, 10), shin: tube(0.042, 0.03, 0.17, 0, 10), shoe: new Solid().box(-0.07, 0, -0.045, 0.24, 0.07, 0.045, 0.12),
  };
}

function hand(parts, at, way, spread) {
  const list = [{ mesh: parts.palm, m: place(...at) }];
  for (const z of FINGERS) {
    const knuckle = [at[0] + way[0] * 0.04, at[1] + way[1] * 0.04, at[2] + z * spread + way[2] * 0.04];
    const tip = [at[0] + way[0] * 0.27, at[1] + way[1] * 0.27 - Math.abs(z) * 0.5, at[2] + z * 2.1 * spread + way[2] * 0.27];
    list.push({ mesh: parts.finger, m: between(knuckle, tip) });
  }
  return list;
}

/** `grip` is a point on a door frame, in its own space, when it stands in a doorway. */
export function poseUnderstudy(parts, costumes, hunter, t, grip) {
  const prying = hunter.stun <= 0 && ((hunter.mood === 'search' && hunter.opening > 0) || hunter.mood === 'puzzled') ? 1 : 0;
  const moving = ['chase', 'search', 'roam', 'listen', 'cutoff', 'withdraw', 'lookon'].includes(hunter.mood) && hunter.stun <= 0 && !(hunter.waited > 0) && !prying ? 1 : 0;
  const chasing = hunter.mood === 'chase' && moving;
  const fallen = hunter.stun > 0 ? Math.min(1, hunter.stun) : 0;
  const bowing = hunter.mood === 'finale' ? 0.5 + 0.5 * Math.sin(t * 0.7) : 0;
  const low = hunter.furniture ? 0.5 : 0;
  const hip = 1.28 - fallen * 0.5 - low * 0.7 + Math.abs(Math.sin(hunter.stride * 2.2)) * 0.03;
  const lean = (chasing ? 0.34 : 0.14) + fallen * 0.5 + bowing * 0.9 + low * 0.6 + prying * 0.5;
  const trunk = tipped([0, hip, 0], lean, Math.sin(t * 0.6) * 0.04);
  const on = (p) => { const m = multiply(trunk, place(...p)); return [m[12], m[13], m[14]]; };
  const list = [{ mesh: parts.coat, m: trunk }];
  for (const z of [-0.055, 0.055]) {
    const swing = Math.sin(hunter.stride * 2.2 + z * 30) * 0.12 * moving + Math.sin(t * 1.3 + z * 40) * 0.03;
    list.push({ mesh: parts.tail, m: multiply(trunk, tipped([-0.13, 0.06, z], -lean * 0.92 + swing, z * 1.5)) });
  }
  const nape = on([0, 0.78, 0]);
  const crown = on([0.12 + lean * 0.12 + prying * 0.1, 1 - prying * 0.08, 0]);
  list.push({ mesh: parts.neck, m: between(nape, crown) }, { mesh: parts.head, m: tipped([crown[0], crown[1] + 0.1, crown[2]], lean * 0.5 + prying * 0.2, 0.26 * (1 - prying) + Math.sin(t * 0.37) * 0.2 * (1 - prying)) });
  const feet = footfall(hunter.stride, 1.15, 0.2, moving);
  feet.forEach((foot, i) => {
    const z = i ? 0.09 : -0.09;
    list.push(...jointed([parts.thigh, parts.shin], [0, hip, z], [foot.x, 0.07 + foot.y, z], 0.66, 0.64, [1, 0, 0]), { mesh: parts.shoe, m: place(foot.x, foot.y, z) });
  });
  for (const side of [-1, 1]) {
    const root = on([0, 0.66, side * 0.24]);
    const held = grip && Math.sign(grip[2] || 1) === side;
    // Prying: one long hand over the top of the wardrobe, the other out on the door it has pulled open.
    const doors = side > 0 ? [0.5, 1.05 + Math.sin(t * 2.6) * 0.03, 0.78] : [0.62, 2.14 + Math.sin(t * 3 + 1) * 0.02, -0.3];
    const tip = held ? grip : prying ? doors : chasing ? [0.95, 1.5 + side * 0.12, side * 0.22] : [0.16 + Math.sin(hunter.stride * 2.2 + side) * 0.12 * moving, 0.82 - low * 0.3, side * 0.36];
    const way = held ? [0.35, 0.75, -side * 0.55] : prying ? [0.25, -0.9, side * 0.35] : chasing ? [0.95, 0.2, 0] : [0.15, -0.98, 0];
    const elbow = prying ? (side > 0 ? [0.1, -0.2, 1] : [-0.2, 0.4, -1]) : [-0.5, -0.4, side];
    const gloves = prying ? { glow: GLOVES_GLOW } : {};
    const arm = jointed([parts.upperArm, parts.lowerArm], root, tip, 0.56, 0.6, elbow);
    arm[1] = { ...arm[1], ...gloves };
    list.push(...arm, ...hand(parts, tip, way, 1).map((p) => ({ ...p, ...gloves })));
  }
  return list.concat(worn(costumes, hunter, trunk, hip, crown));
}

/** The costumes it has put on, each over the last. */
function worn(costumes, hunter, trunk, hip, crown) {
  const list = [];
  const wear = (mesh, m) => list.push({ mesh, m, tone: 0.8 });
  for (const kind of hunter.wears) {
    const cloth = costumes[kind].cloth;
    if (kind === 'gown') wear(cloth[0], place(0, 0.1, 0, 0, 0.86, hip / 1.05, 0.86));
    if (kind === 'soldier') wear(cloth[1], multiply(trunk, place(0, -0.86, 0, 0, 0.9, 1.04, 0.95)));
    if (kind === 'dancer') wear(cloth[2], place(crown[0], crown[1] - 1.6, crown[2]));
    if (kind === 'chorus') wear(cloth[2], multiply(trunk, place(0, -0.74, 0)));
    if (kind === 'sheet') wear(cloth[0], multiply(trunk, place(-0.1, -0.62, 0, 0, 0.55, 0.8, 0.62)));
  }
  return list;
}
