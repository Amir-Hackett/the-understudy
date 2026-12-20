// The working parts of the house in iron and rope, and the things that only stand: pillars, statues, painted flats.
import { Solid } from '../solid.js';

const ring = (y, r, x = 0, z = 0) => ({ y, rx: r, rz: r, x, z });

export function board() {
  const s = new Solid().box(-0.72, 0.2, -0.18, 0.72, 2.05, 0.08, 0.36).box(-0.64, 0.95, 0.08, 0.64, 1.95, 0.11, 0.75);
  for (let i = 0; i < 3; i += 1) s.box(-0.5 + i * 0.36, 1.45, 0.11, -0.22 + i * 0.36, 1.85, 0.16, 0.12).box(-0.42 + i * 0.36, 1.05, 0.11, -0.3 + i * 0.36, 1.3, 0.22, 0.3);
  return s;
}

export const lever = () => new Solid().box(-0.2, 0, -0.18, 0.2, 0.55, 0.18, 0.4).box(-0.03, 0.5, -0.03, 0.03, 1.1, 0.03, 0.85).block(0, 1.06, 0, 0.12, 0.14, 0.12, 0.95);

export function winch() {
  const s = new Solid().box(-0.55, 0, -0.3, -0.42, 1, 0.3, 0.45).box(0.42, 0, -0.3, 0.55, 1, 0.3, 0.45);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    s.box(-0.42, 0.75 + Math.sin(a) * 0.2 - 0.07, Math.cos(a) * 0.2 - 0.07, 0.42, 0.75 + Math.sin(a) * 0.2 + 0.07, Math.cos(a) * 0.2 + 0.07, i % 2 ? 0.8 : 0.6);
  }
  return s.box(0.55, 0.7, 0, 0.6, 1.15, 0.06, 0.9);
}

export const gramophone = () => new Solid().box(-0.28, 0, -0.28, 0.28, 0.62, 0.28, 0.42).box(-0.32, 0.62, -0.32, 0.32, 0.72, 0.32, 0.65)
  .loft([ring(0.72, 0.03), ring(0.95, 0.05, 0, -0.04), ring(1.12, 0.14, 0, 0.06), ring(1.3, 0.36, 0, 0.16)], { sides: 9, tone: 0.88, closed: false });

export function arbor() {
  const s = new Solid().box(-0.33, 0, -0.3, -0.27, 2.3, 0.3, 0.55).box(0.27, 0, -0.3, 0.33, 2.3, 0.3, 0.55);
  for (let i = 0; i < 5; i += 1) s.box(-0.25, 0.3 + i * 0.2, -0.22, 0.25, 0.46 + i * 0.2, 0.22, 0.4 + (i % 2) * 0.3);
  return s.box(-0.02, 1.3, -0.02, 0.02, 2.3, 0.02, 0.9);
}

export function engine() {
  const s = new Solid().box(-1.6, 0, -1, 1.6, 0.5, 1, 0.34);
  for (const x of [-0.8, 0.8]) s.loft([ring(0.5, 0.62, x), ring(1.6, 0.62, x), ring(1.9, 0.4, x), ring(2.4, 0.16, x)], { sides: 10, tone: 0.52, pale: (i) => (i % 2 ? 0.46 : 0.6) });
  return s.box(-0.3, 1.1, -0.12, 0.3, 1.3, 0.12, 0.8);
}

export const pillar = () => new Solid().loft([ring(0, 0.36), ring(0.3, 0.36), ring(0.35, 0.26), ring(4.9, 0.22), ring(5, 0.36), ring(5.6, 0.4)], { sides: 10, pale: (i) => (i % 2 ? 0.88 : 0.7) });
export const post = () => new Solid().box(-0.15, 0, -0.15, 0.15, 3.5, 0.15, 0.5).box(-0.17, 1, -0.17, 0.17, 1.1, 0.17, 0.75);
export const statue = () => new Solid().box(-0.38, 0, -0.38, 0.38, 0.8, 0.38, 0.5).loft([ring(0.8, 0.28), ring(1.5, 0.17), ring(1.95, 0.24), ring(2.1, 0.08), ring(2.2, 0.12), ring(2.45, 0.1)], { sides: 8, tone: 0.9 });
export const stove = () => new Solid().box(-0.38, 0.1, -0.28, 0.38, 0.95, 0.28, 0.22).box(-0.42, 0.95, -0.32, 0.42, 1, 0.32, 0.5).box(-0.2, 0.35, 0.28, 0.2, 0.65, 0.31, 0.9);
export const rope = () => new Solid().loft([ring(0, 0.28), ring(0.2, 0.3), ring(0.35, 0.2)], { sides: 9, tone: 0.72 }).box(-0.02, 0.3, -0.02, 0.02, 3.4, 0.02, 0.85);

/** A painted forest on canvas, braced from behind. */
export function flat() {
  const s = new Solid().box(-1.3, 0, -0.06, 1.3, 2.6, 0, 0.42);
  for (let i = 0; i < 5; i += 1) {
    const x = -1 + i * 0.5;
    s.triangle([x - 0.3, 0.2, 0.02 + i * 0.004], [x + 0.3, 0.2, 0.02 + i * 0.004], [x, 1.6 + (i % 2) * 0.7, 0.02 + i * 0.004], i % 2 ? 0.85 : 0.6);
  }
  return s.triangle([-0.9, 0, -0.06], [-0.9, 0, -0.5], [-0.9, 1.6, -0.06], 0.5).triangle([0.9, 0, -0.06], [0.9, 0, -0.5], [0.9, 1.6, -0.06], 0.5);
}

/** The great chandelier, built round its own middle. */
export function chandelier() {
  const s = new Solid();
  for (const [y, r, tone] of [[0, 1.5, 0.95], [0.5, 1.05, 0.9], [0.9, 0.6, 0.95]]) {
    s.loft([ring(y - 0.14, r * 0.8), ring(y, r), ring(y + 0.1, r * 0.94)], { sides: 14, tone, closed: false });
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2;
      s.loft([ring(y - 0.4, 0.01, Math.cos(a) * r, Math.sin(a) * r), ring(y - 0.2, 0.06, Math.cos(a) * r, Math.sin(a) * r), ring(y, 0.02, Math.cos(a) * r, Math.sin(a) * r)], { sides: 4, tone: 1 });
    }
  }
  return s.loft([ring(-0.6, 0.02), ring(-0.2, 0.22), ring(1.3, 0.06)], { sides: 8, tone: 0.8 });
}
