// Arms and legs for every figure: upright one-metre parts stretched between joints, and the bend of an elbow or knee.
// In a figure's own space x is forward, y is up, z is its right hand.
import { Solid } from '../render/solid.js';
import { between } from '../render/matrix.js';

/** One length of sleeve or trouser, `low` and `high` its half-widths at either end. */
export function tube(low, high, tone, red = 0, sides = 7) {
  return new Solid().loft([{ y: 0, rx: low, rz: low }, { y: 0.5, rx: (low + high) * 0.53, rz: (low + high) * 0.53 }, { y: 1, rx: high, rz: high }], { sides, tone, red });
}

export const ball = (r, tone, red = 0, sides = 8) => new Solid().loft([{ y: -r, rx: r * 0.3, rz: r * 0.3 }, { y: -r * 0.5, rx: r * 0.86, rz: r * 0.86 }, { y: r * 0.1, rx: r, rz: r }, { y: r * 0.7, rx: r * 0.7, rz: r * 0.7 }, { y: r, rx: r * 0.2, rz: r * 0.2 }], { sides, tone, red });

/** Where the elbow goes when a hand reaches for a point. */
export function bend(root, tip, upper, lower, toward) {
  const d = [tip[0] - root[0], tip[1] - root[1], tip[2] - root[2]];
  const span = Math.max(0.01, Math.min(upper + lower - 0.005, Math.hypot(...d)));
  const k = 1 / (Math.hypot(...d) || 1);
  const along = (upper * upper - lower * lower + span * span) / (2 * span);
  const out = Math.sqrt(Math.max(0, upper * upper - along * along));
  const dir = [d[0] * k, d[1] * k, d[2] * k];
  const lean = toward[0] * dir[0] + toward[1] * dir[1] + toward[2] * dir[2];
  const side = [toward[0] - dir[0] * lean, toward[1] - dir[1] * lean, toward[2] - dir[2] * lean];
  const s = out / (Math.hypot(...side) || 1);
  return [root[0] + dir[0] * along + side[0] * s, root[1] + dir[1] * along + side[1] * s, root[2] + dir[2] * along + side[2] * s];
}

export function jointed(meshes, root, tip, upper, lower, toward, look = {}) {
  const middle = bend(root, tip, upper, lower, toward);
  return [{ mesh: meshes[0], m: between(root, middle), ...look }, { mesh: meshes[1], m: between(middle, tip), ...look }];
}

/** Both feet of a walk: how far forward and how high each is at this point of the stride. */
export function footfall(stride, length, lift, moving) {
  return [0, Math.PI].map((phase) => {
    const a = (stride / length) * Math.PI + phase;
    return { x: Math.cos(a) * length * 0.5 * moving, y: Math.max(0, -Math.sin(a)) * lift * moving };
  });
}
