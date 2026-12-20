// What hangs and lies about each room to say who was here: playbills, coats on hooks, curtains, ropes, footlights.

function playbill(solid, x, y, z, side) {
  const s = side;
  const at = (u, v, lift = 0) => [x + s * (0.03 + lift), y + v, z + u];
  solid.quad(at(-0.36, 0), at(0.36, 0), at(0.36, 1.02), at(-0.36, 1.02), 0.16);
  solid.quad(at(-0.31, 0.05, 0.01), at(0.31, 0.05, 0.01), at(0.31, 0.97, 0.01), at(-0.31, 0.97, 0.01), 0.95);
  solid.quad(at(-0.24, 0.8, 0.02), at(0.24, 0.8, 0.02), at(0.24, 0.9, 0.02), at(-0.24, 0.9, 0.02), 0.1);
  solid.triangle(at(-0.18, 0.2, 0.02), at(0.18, 0.2, 0.02), at(0, 0.66, 0.02), 0.12);
  solid.quad(at(-0.2, 0.1, 0.02), at(0.2, 0.1, 0.02), at(0.2, 0.14, 0.02), at(-0.2, 0.14, 0.02), 0.3);
}

function coatOnHook(solid, x, y, z, side, tone) {
  solid.loft([{ y: y - 1, rx: 0.1, rz: 0.2, x: x + side * 0.14, z }, { y: y - 0.3, rx: 0.1, rz: 0.17, x: x + side * 0.12, z }, { y: y - 0.06, rx: 0.06, rz: 0.2, x: x + side * 0.1, z }, { y, rx: 0.03, rz: 0.05, x: x + side * 0.08, z }], { sides: 7, tone });
}

function curtain(solid, x, y0, y1, z0, z1, folds, red) {
  const along = z1 - z0;
  for (let i = 0; i < folds; i += 1) {
    const a = z0 + (along * i) / folds;
    const b = z0 + (along * (i + 0.5)) / folds;
    const c = z0 + (along * (i + 1)) / folds;
    solid.quad([x, y0, a], [x - 0.22, y0, b], [x - 0.22, y1, b], [x, y1, a], 0.85, red);
    solid.quad([x - 0.22, y0, b], [x, y0, c], [x, y1, c], [x - 0.22, y1, b], 0.6, red);
  }
}

function boxFront(solid, x, y) {
  solid.box(x - 1.5, y, 0.05, x + 1.5, y + 0.95, 0.75, 0.62);
  solid.box(x - 1.6, y + 0.95, 0.02, x + 1.6, y + 1.06, 0.85, 0.85);
  solid.quad([x - 1.3, y + 1.06, 0.1], [x + 1.3, y + 1.06, 0.1], [x + 1.3, y + 2.7, 0.1], [x - 1.3, y + 2.7, 0.1], 0.04);
  for (const s of [-1, 1]) solid.triangle([x + s * 1.35, y + 2.75, 0.14], [x + s * 1.35, y + 1.1, 0.14], [x + s * 0.5, y + 2.75, 0.14], 0.75, 1);
  solid.block(x, y + 0.3, 0.8, 0.5, 0.35, 0.06, 0.9);
}

const DRESS = {
  foyer(solid) {
    solid.box(0.04, 0, 9.6, 0.16, 3, 12.4, 0.3);
    for (let i = 0; i < 4; i += 1) solid.quad([0.2, 1, 9.75 + i * 0.67], [0.2, 1, 10.3 + i * 0.67], [0.2, 2.8, 10.3 + i * 0.67], [0.2, 2.8, 9.75 + i * 0.67], 0.95);
    for (const z of [6.4, 15.2]) playbill(solid, 0.06, 1.4, z, 1);
    solid.loft([{ y: 3.9, rx: 0.2, rz: 0.2 }, { y: 4.2, rx: 1, rz: 1 }, { y: 4.35, rx: 1.05, rz: 1.05 }, { y: 4.5, rx: 0.2, rz: 0.2 }, { y: 5.6, rx: 0.03, rz: 0.03 }].map((r) => ({ ...r, x: 6.3, z: 11 })), { sides: 12, tone: 0.8 });
  },
  boxoffice(solid) {
    for (const x of [7.4, 10.6]) solid.quad([x - 0.5, 1.4, -3.9], [x + 0.5, 1.4, -3.9], [x + 0.5, 2.4, -3.9], [x - 0.5, 2.4, -3.9], 0.9);
    solid.block(11.3, 1, 2.9, 0.26, 0.24, 0.26, 0.85).block(7.2, 1.1, -3.1, 0.12, 0.12, 0.12, 0.95);
  },
  cloakroom(solid) {
    for (let i = 0; i < 4; i += 1) coatOnHook(solid, 1.2 + i * 0.01, 1.9, -3.2 + i * 0.7, 1, 0.3 + (i % 3) * 0.2);
  },
  corridor(solid) {
    for (const z of [-4.4, 1, 13.4, 16.6]) playbill(solid, 46.06, 1.35, z, 1);
    for (const z of [0.6, 5.4, 13, 19.4]) playbill(solid, 48.94, 1.35, z, -1);
    for (const z of [11.8, 12.25, 14.6]) coatOnHook(solid, 48.94, 1.95, z, -1, z > 12.5 ? 0.75 : 0.35);
    solid.box(46.1, 3, -6, 46.24, 3.14, 24, 0.5).box(46.1, 2.72, -6, 46.2, 2.82, 24, 0.62);
  },
  auditorium(solid) {
    for (const x of [15, 19.2, 23.4, 27.6]) boxFront(solid, x, 3.6);
    for (const x of [15, 19.2, 23.4, 27.6]) boxFront(solid, x, 7.1);
    solid.box(31.6, 0, 3, 31.98, 7.2, 3.5, 0.85).box(31.6, 0, 14.5, 31.98, 7.2, 15, 0.85).box(31.6, 6, 3, 31.98, 7.2, 15, 0.85);
    solid.box(31.5, 6.4, 7.8, 31.6, 7.6, 10.2, 0.95);
    curtain(solid, 31.95, 0, 6, 3.5, 5, 4, 1);
    curtain(solid, 31.95, 0, 6, 13, 14.5, 4, 1);
    curtain(solid, 31.95, 4.9, 6, 5, 13, 14, 1);
    solid.box(17.5, 4.9, 17.8, 26.5, 5, 18.1, 0.85);
  },
  stage(solid) {
    for (let i = 0; i < 9; i += 1) solid.block(32.5, 0, 4.4 + i * 1.15, 0.2, 0.22, 0.34, 0.95);
    const flat = (x, z, w, h, tone) => solid.triangle([x, 0, z - w], [x, 0, z + w], [x, h, z], tone);
    for (let i = 0; i < 6; i += 1) flat(45.9, 10.6 + i * 1.3, 0.9, 4 + (i % 3), 0.7 - (i % 2) * 0.2);
    for (const x of [37, 41]) for (const z of [0.2, 17.8]) solid.box(x - 0.05, 2.6, z - 0.15, x + 0.05, 7.6, z + 0.15, 0.35);
    solid.box(39.2, 0.005, 8.1, 40.8, 0.02, 9.9, 0.7);
  },
  scenedock(solid) {
    for (let i = 0; i < 4; i += 1) solid.quad([33 + i * 0.5, 0, 18.2 + i * 0.1], [36 + i * 0.5, 0, 18.2 + i * 0.1], [36 + i * 0.5, 3.2, 18.12 + i * 0.1], [33 + i * 0.5, 3.2, 18.12 + i * 0.1], 0.4 + i * 0.12);
  },
  flyloft(solid) {
    for (let i = 0; i < 7; i += 1) solid.box(33 + i * 2, 11.6, 0.3, 33.08 + i * 2, 11.7, 17.7, 0.5);
    for (let i = 0; i < 12; i += 1) solid.box(32.2, 8, 1 + i * 1.3, 32.26, 12.5, 1.06 + i * 1.3, 0.72);
  },
  traproom(solid) {
    for (let i = 0; i < 6; i += 1) solid.box(31 + i * 2.6, -0.75, 0, 31.2 + i * 2.6, -0.5, 18, 0.5);
  },
  boxcorridor(solid) {
    for (let i = 0; i < 5; i += 1) solid.box(13.4 + i * 3.4, 4, 21.86, 14.5 + i * 3.4, 6.1, 21.95, 0.3).block(14.4 + i * 3.4, 5, 21.84, 0.06, 0.06, 0.06, 0.95);
    solid.box(17.5, 4, 18.02, 26.5, 5, 18.1, 0.5);
  },
  dressing1: (solid) => playbill(solid, 49.06, 1.35, -5.2, 1),
  dressing2: (solid) => playbill(solid, 49.06, 1.35, 5, 1),
  dressing3: (solid) => playbill(solid, 55.94, 1.35, 21, -1),
  greenroom(solid) {
    playbill(solid, 49.06, 1.35, 19, 1);
    solid.block(55.4, 1, 15, 0.26, 0.24, 0.26, 0.85).block(52.6, 0.78, 17.4, 0.12, 0.1, 0.12, 0.95);
  },
  paintroom(solid) {
    for (let i = 0; i < 5; i += 1) solid.quad([47 + i * 1.8, 8.6, 8.1], [48.6 + i * 1.8, 8.6, 8.1], [48.6 + i * 1.8, 11, 8.1], [47 + i * 1.8, 11, 8.1], 0.5 + (i % 3) * 0.18);
  },
};

export function buildDressing(solid, room) {
  DRESS[room.id]?.(solid);
}
