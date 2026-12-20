// You: a former stagehand, mostly seen from behind. A long work coat, a flat cap, a tool belt, a ring of keys.
import { Solid } from '../render/solid.js';
import { between, multiply, place, tipped } from '../render/matrix.js';
import { tube, ball, jointed, footfall } from './limbs.js';

export function stagehandParts() {
  const coat = new Solid().loft([
    { y: -0.46, rx: 0.21, rz: 0.27, fold: 1 }, { y: -0.16, rx: 0.175, rz: 0.222, fold: 0.6 }, { y: 0.02, rx: 0.135, rz: 0.172, fold: 0 }, { y: 0.08, rx: 0.135, rz: 0.172, fold: 0 },
    { y: 0.26, rx: 0.15, rz: 0.205, fold: 0 }, { y: 0.4, rx: 0.145, rz: 0.228, fold: 0 }, { y: 0.47, rx: 0.12, rz: 0.2, fold: 0 }, { y: 0.52, rx: 0.085, rz: 0.12, fold: 0 }, { y: 0.56, rx: 0.07, rz: 0.075, fold: 0 },
  ], { sides: 20, tone: 0.5, folds: 10, depth: 0.05, pale: (i, r) => (r < 2 ? (i % 2 ? 0.62 : 0.46) : r === 2 ? 0.2 : 0.58) });
  coat.box(-0.168, 0.24, -0.1, -0.13, 0.262, 0.1, 0.2).box(-0.21, -0.44, -0.01, -0.17, -0.04, 0.01, 0.12);
  for (const z of [-0.205, 0.205]) coat.loft([{ y: 0.3, rx: 0.06, rz: 0.04, z }, { y: 0.38, rx: 0.088, rz: 0.066, z }, { y: 0.45, rx: 0.07, rz: 0.06, z: z * 0.96 }, { y: 0.49, rx: 0.03, rz: 0.03, z: z * 0.88 }], { sides: 12, tone: 0.6 });
  const belt = new Solid().loft([{ y: 0, rx: 0.175, rz: 0.225 }, { y: 0.07, rx: 0.175, rz: 0.225 }], { sides: 14, tone: 0.2 });
  belt.box(-0.13, -0.15, 0.17, 0, 0.03, 0.27, 0.66).box(-0.11, -0.02, 0.18, -0.02, 0.06, 0.26, 0.4);
  belt.box(-0.235, -0.2, -0.13, -0.19, 0.05, -0.09, 0.8).box(-0.27, -0.24, -0.19, -0.18, -0.18, -0.04, 0.6);
  belt.box(-0.22, -0.11, 0.04, -0.2, 0.02, 0.06, 0.95).box(-0.225, -0.2, 0.02, -0.205, -0.09, 0.045, 1).box(-0.225, -0.18, 0.055, -0.205, -0.08, 0.08, 1);
  const bag = new Solid().box(-0.14, -0.2, -0.31, 0.12, 0.02, -0.2, 0.64).box(-0.15, -0.08, -0.325, 0.13, 0.04, -0.19, 0.82);
  const head = new Solid().loft([{ y: -0.17, rx: 0.062, rz: 0.064, x: -0.01 }, { y: -0.08, rx: 0.07, rz: 0.066 }, { y: -0.04, rx: 0.1, rz: 0.084 }, { y: 0.04, rx: 0.112, rz: 0.094 }, { y: 0.1, rx: 0.1, rz: 0.088 }], { sides: 14, tone: 0.95 });
  head.loft([{ y: -0.045, rx: 0.085, rz: 0.08, x: -0.034 }, { y: 0, rx: 0.1, rz: 0.094, x: -0.026 }, { y: 0.06, rx: 0.108, rz: 0.1, x: -0.016 }], { sides: 14, tone: 0.14 });
  for (const z of [-0.1, 0.1]) head.box(-0.012, -0.035, z - 0.012, 0.022, 0.03, z + 0.012, 0.95);
  head.loft([{ y: 0.035, rx: 0.122, rz: 0.108, x: -0.008 }, { y: 0.06, rx: 0.13, rz: 0.116, x: -0.008 }], { sides: 16, tone: 0.3 });
  head.loft([{ y: 0.06, rx: 0.13, rz: 0.116, x: -0.008 }, { y: 0.1, rx: 0.17, rz: 0.15, x: -0.02 }, { y: 0.135, rx: 0.15, rz: 0.13, x: -0.012 }, { y: 0.155, rx: 0.08, rz: 0.07, x: 0 }], { sides: 16, pale: (i) => (i % 4 < 2 ? 0.72 : 0.58) });
  head.box(0.08, 0.045, -0.08, 0.215, 0.065, 0.08, 0.4);
  return {
    coat, belt, bag, head,
    collar: new Solid().loft([{ y: 0, rx: 0.1, rz: 0.13 }, { y: 0.09, rx: 0.09, rz: 0.105 }], { sides: 9, tone: 0.74, closed: false }),
    strap: tube(0.022, 0.022, 0.78, 0, 4),
    upperArm: tube(0.066, 0.058, 0.6, 0, 12), lowerArm: tube(0.06, 0.044, 0.56, 0, 12), hand: ball(0.047, 0.95, 0, 10),
    thigh: tube(0.095, 0.075, 0.28), shin: tube(0.07, 0.055, 0.24), boot: new Solid().box(-0.08, 0, -0.055, 0.17, 0.09, 0.055, 0.14),
    torch: new Solid().loft([{ y: -0.1, rx: 0.028, rz: 0.028 }, { y: 0.1, rx: 0.028, rz: 0.028 }, { y: 0.16, rx: 0.052, rz: 0.052 }, { y: 0.2, rx: 0.052, rz: 0.052 }], { sides: 8, tone: 0.7 }),
    lens: new Solid().loft([{ y: 0.2, rx: 0.045, rz: 0.045 }, { y: 0.21, rx: 0.045, rz: 0.045 }], { sides: 8, tone: 1 }),
    gun: new Solid().box(-0.03, -0.1, -0.018, 0.03, 0.03, 0.018, 0.4).box(-0.02, 0.02, -0.02, 0.2, 0.06, 0.02, 0.86),
  };
}

export function poseStagehand(parts, player, kick, hasTorch, hasGun) {
  const { crouch, pitch, aiming } = player;
  const moving = Math.min(1, player.pace / 1.6);
  const run = player.running ? 1 : 0;
  const bob = Math.abs(Math.sin((player.stride / 0.8) * Math.PI)) * 0.025 * moving;
  const hip = 0.95 - crouch * 0.32 - run * 0.03 + bob;
  const lean = 0.05 + crouch * 0.35 + run * 0.2 + (aiming ? 0.05 : 0);
  const trunk = tipped([0, hip, 0], lean);
  const on = (p) => [trunk[0] * p[0] + trunk[4] * p[1] + trunk[12], trunk[1] * p[0] + trunk[5] * p[1] + trunk[13], p[2]];
  const list = [{ mesh: parts.coat, m: trunk }, { mesh: parts.belt, m: trunk }, { mesh: parts.bag, m: trunk }, { mesh: parts.collar, m: multiply(trunk, place(0, 0.5, 0)) }];
  list.push({ mesh: parts.strap, m: multiply(trunk, between([-0.1, 0.47, 0.12], [-0.15, 0.04, -0.2])) });
  list.push({ mesh: parts.head, m: tipped(on([0.02, 0.7, 0]), lean * 0.4 - pitch * 0.5) });
  const feet = footfall(player.stride, 0.8 + run * 0.35, 0.14 + run * 0.08, moving);
  feet.forEach((foot, i) => {
    const z = i ? 0.1 : -0.1;
    const ankle = [foot.x - 0.02, 0.1 + foot.y, z];
    list.push(...jointed([parts.thigh, parts.shin], [0, hip - 0.04, z], ankle, 0.46, 0.44, [1, 0, 0]), { mesh: parts.boot, m: tipped([ankle[0], foot.y, z], foot.y * 1.5) });
  });
  const aim = [Math.cos(pitch), Math.sin(pitch)];
  const right = on([0, 0.39, 0.22]);
  const left = on([0, 0.39, -0.22]);
  const swing = Math.sin((player.stride / 0.8) * Math.PI) * 0.22 * moving;
  const rightHand = aiming ? [0.52 + aim[0] * 0.1 - kick * 0.08, 1.4 - crouch * 0.4 + aim[1] * 0.5 + kick * 0.06, 0.16] : hasTorch ? [0.45, 1.2 - crouch * 0.45 + aim[1] * 0.2, 0.27] : [0.08 + swing, hip - 0.12, 0.33];
  const leftHand = aiming ? [0.46, 1.3 - crouch * 0.4 + aim[1] * 0.4, 0.04] : [0.06 - swing, hip - 0.1, -0.35];
  list.push(...jointed([parts.upperArm, parts.lowerArm], right, rightHand, 0.31, 0.29, [-0.3, -1, 0.5]), { mesh: parts.hand, m: place(...rightHand) });
  list.push(...jointed([parts.upperArm, parts.lowerArm], left, leftHand, 0.31, 0.29, [-0.6, -1, -0.4]), { mesh: parts.hand, m: place(...leftHand) });
  if (hasTorch) {
    const at = aiming ? leftHand : rightHand;
    const tip = [at[0] + aim[0], at[1] + aim[1], at[2]];
    list.push({ mesh: parts.torch, m: between(at, tip) }, { mesh: parts.lens, m: between(at, tip), glow: player.torch ? 1 : 0 });
  }
  if (aiming && hasGun) list.push({ mesh: parts.gun, m: tipped(rightHand, -pitch - kick * 0.4) });
  return list;
}
