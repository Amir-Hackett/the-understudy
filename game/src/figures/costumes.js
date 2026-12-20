// The five empty costumes. Each is cloth holding the shape of a body that is not there: open cuffs, an upright collar,
// and above it only dark.
import { Solid } from '../render/solid.js';
import { place, tipped, multiply } from '../render/matrix.js';
import { tube, jointed } from './limbs.js';

const ring = (y, rx, rz = rx, fold = 0, x = 0) => ({ y, rx, rz, fold, x });
const VOID = () => new Solid().loft([ring(-0.13, 0.04), ring(-0.05, 0.1), ring(0.06, 0.115), ring(0.15, 0.06)], { sides: 8, tone: 0 });
const ruff = (r, y, tone = 0.97) => new Solid().loft([ring(y, r, r, 1), ring(y + 0.05, r * 1.04, r * 1.04, 1), ring(y + 0.09, r * 0.5, r * 0.5, 0)], { sides: 22, tone, folds: 11, depth: 0.1, pale: (i) => (i % 2 ? tone : tone * 0.72) });

function sleeves(tone, wide = 0.07) {
  return [tube(wide, wide * 0.85, tone), tube(wide * 1.15, wide * 0.8, tone * 0.92)];
}

function gown() {
  const skirt = new Solid().loft([ring(0.02, 0.7, 0.72, 1), ring(0.35, 0.6, 0.62, 0.9), ring(0.72, 0.42, 0.45, 0.6), ring(0.96, 0.2, 0.23, 0.2), ring(1.05, 0.125, 0.15, 0)], { sides: 30, folds: 10, depth: 0.1, pale: (i) => [0.97, 0.78, 0.62][i % 3] });
  const bodice = new Solid().loft([ring(1.03, 0.125, 0.15), ring(1.2, 0.135, 0.175), ring(1.36, 0.12, 0.19), ring(1.44, 0.09, 0.2)], { sides: 12, closed: false, pale: (i) => (i % 2 ? 0.9 : 0.72) });
  for (let i = 0; i < 4; i += 1) bodice.box(0.1, 1.08 + i * 0.075, -0.05, 0.15, 1.1 + i * 0.075, 0.05, 0.2);
  const puff = new Solid().loft([ring(-0.14, 0.05), ring(-0.05, 0.12), ring(0.06, 0.12), ring(0.13, 0.05)], { sides: 8, tone: 0.92 });
  const collar = new Solid().loft([ring(1.42, 0.09, 0.2), ring(1.5, 0.08, 0.1), ring(1.62, 0.1, 0.13)], { sides: 10, tone: 0.85, closed: false });
  const plume = new Solid();
  for (let i = -2; i <= 2; i += 1) plume.triangle([0, 1.9, i * 0.04 - 0.03], [0, 1.9, i * 0.04 + 0.03], [-0.06, 2.22 - Math.abs(i) * 0.05, i * 0.11], 0.95);
  return { cloth: [skirt, bodice, collar, plume], head: 1.74, sleeve: sleeves(0.86, 0.05), puff, shoulder: [0, 1.38, 0.23], hang: [0.12, 0.98, 0.4] };
}

function soldier() {
  const coat = new Solid().loft([ring(0.62, 0.21, 0.25), ring(0.98, 0.15, 0.2), ring(1.2, 0.17, 0.25), ring(1.46, 0.13, 0.29), ring(1.53, 0.07, 0.09)], { sides: 10, tone: 0.45, closed: false });
  const plate = new Solid().loft([ring(1, 0.18, 0.21), ring(1.22, 0.225, 0.26), ring(1.42, 0.17, 0.25)], { sides: 10, pale: (i) => (i % 2 ? 0.98 : 0.76) });
  for (const z of [-0.3, 0.3]) plate.loft([{ y: 1.44, rx: 0.11, rz: 0.1, z }, { y: 1.5, rx: 0.12, rz: 0.11, z }, { y: 1.53, rx: 0.04, rz: 0.04, z }], { sides: 8, tone: 0.95 });
  for (let i = 0; i < 4; i += 1) coat.box(0.13, 0.7 + i * 0.07, -0.12, 0.2, 0.72 + i * 0.07, 0.12, 0.95);
  const shako = new Solid().loft([ring(1.82, 0.125), ring(2.06, 0.15), ring(2.08, 0.15)], { sides: 10, tone: 0.4 }).box(0.1, 1.9, -0.04, 0.16, 2, 0.04, 1).loft([ring(2.06, 0.03, 0.03, 0, 0.08), ring(2.2, 0.06, 0.06, 0, 0.08), ring(2.36, 0.02, 0.02, 0, 0.06)], { sides: 6, tone: 0.97 }).box(0.08, 1.8, -0.1, 0.24, 1.83, 0.1, 0.8);
  const collar = new Solid().loft([ring(1.5, 0.08, 0.1), ring(1.62, 0.1, 0.12)], { sides: 9, tone: 0.9, closed: false });
  return { cloth: [coat, plate, shako, collar], head: 1.74, sleeve: sleeves(0.5, 0.065), shoulder: [0, 1.42, 0.31], hang: [0.06, 0.82, 0.38], legs: [tube(0.085, 0.07, 0.85), tube(0.075, 0.06, 0.2)], hip: 0.82 };
}

function dancer() {
  const tutu = new Solid().loft([ring(0.98, 0.1, 0.12, 0), ring(0.97, 0.5, 0.5, 1), ring(1.02, 0.52, 0.52, 1), ring(1.08, 0.12, 0.13, 0)], { sides: 28, folds: 14, depth: 0.1, pale: (i) => (i % 2 ? 0.98 : 0.74) });
  const bodice = new Solid().loft([ring(1.04, 0.1, 0.12), ring(1.26, 0.11, 0.14), ring(1.42, 0.08, 0.16)], { sides: 10, tone: 0.88, closed: false });
  const crown = new Solid();
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    crown.triangle([Math.cos(a) * 0.1, 1.8, Math.sin(a) * 0.1], [Math.cos(a + 0.7) * 0.1, 1.8, Math.sin(a + 0.7) * 0.1], [Math.cos(a + 0.35) * 0.15, 1.96, Math.sin(a + 0.35) * 0.15], 1);
  }
  return { cloth: [tutu, bodice, crown], head: 1.68, sleeve: sleeves(0.8, 0.035), shoulder: [0, 1.4, 0.17], hang: [0.1, 1.5, 0.5], legs: [tube(0.06, 0.045, 0.9), tube(0.045, 0.028, 0.9)], hip: 1 };
}

function chorus() {
  const robe = new Solid().loft([ring(0.02, 0.36, 0.42, 1), ring(0.7, 0.28, 0.33, 0.8), ring(1.2, 0.18, 0.26, 0.3), ring(1.44, 0.1, 0.22, 0)], { sides: 20, folds: 10, depth: 0.08, pale: (i) => (i % 2 ? 0.42 : 0.26) });
  const surplice = new Solid().loft([ring(0.8, 0.31, 0.37, 1), ring(1.2, 0.2, 0.28, 0.4), ring(1.46, 0.09, 0.2, 0)], { sides: 18, folds: 9, depth: 0.07, pale: (i) => (i % 2 ? 0.98 : 0.84) });
  const score = new Solid().box(0.36, 1.12, -0.2, 0.4, 1.42, -0.01, 0.97).box(0.36, 1.12, 0.01, 0.4, 1.42, 0.2, 0.9);
  return { cloth: [robe, surplice, ruff(0.2, 1.46), score], head: 1.7, sleeve: sleeves(0.9, 0.075), shoulder: [0, 1.36, 0.22], hang: [0.36, 1.2, 0.2] };
}

function sheet() {
  const cover = new Solid().loft([ring(0.01, 0.46, 0.5, 1), ring(0.6, 0.34, 0.4, 0.7), ring(1.1, 0.26, 0.34, 0.4), ring(1.42, 0.16, 0.26, 0.2), ring(1.6, 0.13, 0.14, 0), ring(1.76, 0.07, 0.08, 0)], { sides: 16, folds: 8, depth: 0.1, pale: (i) => [0.96, 0.8, 0.88, 0.7][i % 4] });
  return { cloth: [cover], head: null };
}

export const costumeParts = () => ({ gown: gown(), soldier: soldier(), dancer: dancer(), chorus: chorus(), sheet: sheet(), void: VOID(), heap: heap() });

/** What is left on the floor when one falls. */
function heap() {
  return new Solid().loft([ring(0.01, 0.62, 0.5, 1), ring(0.12, 0.45, 0.36, 1), ring(0.24, 0.16, 0.12, 0)], { sides: 18, folds: 5, depth: 0.22, pale: (i) => [0.9, 0.6, 0.75][i % 3] });
}

const REACHING = [0.55, 1.28, 0.2];

/** Stands one costume up as it is this instant: swaying, walking with no feet, or closing its sleeves on you. */
export function poseCostume(all, extra, t) {
  if (extra.mood === 'down') return [{ mesh: all.heap, m: place(0, 0, 0) }];
  const parts = all[extra.kind];
  const beat = t * 0.9 + extra.x * 1.7;
  const coming = ['come', 'return', 'hold'].includes(extra.mood);
  const sway = Math.sin(beat) * (coming ? 0.07 : 0.03);
  const lean = extra.mood === 'bow' ? 0.9 : extra.mood === 'stagger' || extra.mood === 'dazzled' ? -0.28 : extra.mood === 'hold' ? 0.22 : coming ? 0.12 : 0.02;
  const low = extra.kind === 'sheet' && extra.mood === 'perform' ? 0.8 : 1;
  const body = multiply(tipped([0, Math.abs(Math.sin(extra.stride * 3)) * 0.02, 0], lean, sway), place(0, 0, 0, 0, 1, low, 1));
  const list = parts.cloth.map((mesh) => ({ mesh, m: body }));
  if (parts.head) list.push({ mesh: all.void, m: multiply(body, place(0, parts.head, 0)), rim: 0 });
  for (const side of [-1, 1]) {
    if (!parts.shoulder) continue;
    const root = [parts.shoulder[0], parts.shoulder[1], parts.shoulder[2] * side];
    const reach = extra.mood === 'hold' ? 1 : extra.mood === 'come' ? 0.55 : 0;
    const tip = parts.hang.map((v, i) => v * (1 - reach) + REACHING[i] * reach);
    tip[1] += Math.sin(beat * 1.3 + side) * 0.04;
    const look = { within: body };
    if (parts.puff) list.push({ mesh: parts.puff, m: multiply(body, place(...root)) });
    list.push(...jointed(parts.sleeve, root, [tip[0], tip[1], tip[2] * side], 0.31, 0.3, [-0.4, -0.5, side], look));
  }
  if (parts.legs) {
    for (const side of [-1, 1]) {
      const step = Math.sin(extra.stride * 4 + (side > 0 ? Math.PI : 0)) * (coming ? 0.2 : 0.02);
      list.push(...jointed(parts.legs, [0, parts.hip, side * 0.1], [step, 0.03, side * (extra.kind === 'dancer' ? 0.04 : 0.11)], parts.hip * 0.52, parts.hip * 0.5, [1, 0, 0]));
    }
  }
  return list.map((part) => (part.within ? { ...part, m: multiply(part.within, part.m) } : part));
}
