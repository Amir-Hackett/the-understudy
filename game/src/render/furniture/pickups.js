// Small things worth bending down for, drawn a little larger than life so they read in a beam of light.
import { Solid } from '../solid.js';

const ring = (y, r) => ({ y, rx: r, rz: r });
const rod = (r, h, tone, sides = 7) => new Solid().loft([ring(0, r), ring(h, r)], { sides, tone });

const SHAPES = {
  torch: () => new Solid().loft([ring(0, 0.06), ring(0.24, 0.06), ring(0.32, 0.1), ring(0.38, 0.1)], { sides: 8, tone: 0.9 }),
  book: () => new Solid().box(-0.2, 0, -0.14, 0.2, 0.07, 0.14, 0.9).box(-0.22, 0.07, -0.16, 0.22, 0.1, 0.16, 0.8, 1),
  gun: () => new Solid().box(-0.2, 0.04, -0.03, 0.16, 0.12, 0.03, 0.85).box(0.06, -0.02, -0.03, 0.16, 0.06, 0.03, 0.6),
  key: () => new Solid().box(-0.16, 0, -0.02, 0.1, 0.05, 0.02, 0.97).loft([{ y: 0, rx: 0.08, rz: 0.08, x: 0.16 }, { y: 0.05, rx: 0.08, rz: 0.08, x: 0.16 }], { sides: 8, tone: 0.97 }),
  battery: () => rod(0.07, 0.2, 0.85).add(rod(0.03, 0.04, 1), 0, 0.2, 0),
  live: () => new Solid().box(-0.12, 0, -0.08, 0.12, 0.1, 0.08, 0.95),
  blank: () => new Solid().box(-0.12, 0, -0.08, 0.12, 0.1, 0.08, 0.5),
  bandage: () => rod(0.11, 0.12, 1),
  flash: () => rod(0.14, 0.05, 0.7).add(rod(0.03, 0.2, 0.9), 0, 0.05, 0),
  hook: () => new Solid().box(-0.4, 0, -0.02, 0.4, 0.04, 0.02, 0.8).box(0.36, 0, -0.14, 0.42, 0.04, 0, 0.95),
  fuse: () => rod(0.1, 0.34, 0.95).add(rod(0.12, 0.07, 0.4), 0, 0, 0).add(rod(0.12, 0.07, 0.4), 0, 0.28, 0),
  cuesheet: () => new Solid().box(-0.16, 0, -0.2, 0.16, 0.02, 0.2, 1),
};

export const pickupShapes = () => Object.fromEntries(Object.entries(SHAPES).map(([kind, build]) => [kind, build()]));
export const shapeFor = (kind) => (kind.endsWith('key') ? 'key' : kind);
