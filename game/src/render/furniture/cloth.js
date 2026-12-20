// Furniture made of cloth or covered in it: coats on a rail, drapes, dust sheets, baskets of laundry.
import { Solid } from '../solid.js';

export function coats() {
  const s = new Solid();
  s.box(-1.2, 1.66, -0.03, 1.2, 1.72, 0.03, 0.8).box(-1.2, 0, -0.25, -1.14, 1.72, 0.25, 0.5).box(1.14, 0, -0.25, 1.2, 1.72, 0.25, 0.5);
  for (let i = 0; i < 8; i += 1) {
    const x = -0.98 + i * 0.28;
    const low = 0.35 + ((i * 5) % 4) * 0.12;
    s.loft([{ y: low, rx: 0.15, rz: 0.3 }, { y: 1.1, rx: 0.1, rz: 0.22 }, { y: 1.5, rx: 0.09, rz: 0.24 }, { y: 1.63, rx: 0.03, rz: 0.06 }].map((r) => ({ ...r, x })), { sides: 7, tone: [0.35, 0.75, 0.2, 0.55][i % 4] });
  }
  return s;
}

export function drape() {
  const s = new Solid();
  s.box(-0.7, 2.3, -0.28, 0.7, 2.4, 0.28, 0.8);
  s.loft([{ y: 0.02, rx: 0.66, rz: 0.28 }, { y: 1.1, rx: 0.6, rz: 0.22 }, { y: 2.3, rx: 0.64, rz: 0.24 }], { sides: 26, tone: 0.62, folds: 13, depth: 0.14, pale: (i) => (i % 2 ? 0.8 : 0.5) });
  return s;
}

export function sheeted() {
  const s = new Solid();
  return s.loft([{ y: 0.01, rx: 0.5, rz: 0.48, fold: 1 }, { y: 0.55, rx: 0.4, rz: 0.36, fold: 0.6 }, { y: 1, rx: 0.36, rz: 0.3, fold: 0.3 }, { y: 1.3, rx: 0.22, rz: 0.18, fold: 0 }, { y: 1.45, rx: 0.05, rz: 0.05, fold: 0 }], { sides: 14, tone: 0.86, folds: 7, depth: 0.1 });
}

export function basket() {
  const s = new Solid();
  s.loft([{ y: 0, rx: 0.72, rz: 0.5 }, { y: 0.72, rx: 0.86, rz: 0.6 }], { sides: 4, turn: Math.PI / 4, tone: 0.48 });
  for (let i = 0; i < 4; i += 1) s.box(-0.62, 0.12 + i * 0.17, 0.36 + i * 0.016, 0.62, 0.16 + i * 0.17, 0.4 + i * 0.016, 0.7);
  return s.loft([{ y: 0.7, rx: 0.5, rz: 0.34 }, { y: 0.98, rx: 0.2, rz: 0.14, x: 0.15 }], { sides: 7, tone: 0.88 });
}

export function sofa() {
  const s = new Solid();
  return s.box(-1.05, 0.12, -0.45, 1.05, 0.46, 0.4, 0.5).box(-1.05, 0.4, -0.45, 1.05, 0.95, -0.2, 0.62).box(-1.05, 0.4, -0.45, -0.85, 0.68, 0.42, 0.7).box(0.85, 0.4, -0.45, 1.05, 0.68, 0.42, 0.7);
}
