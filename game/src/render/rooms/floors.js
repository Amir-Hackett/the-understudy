// Floors and ceilings: boards, flagstones, carpet, iron grating, and the steps of each stair.
import { floorAt } from '../../rooms/floor-height.js';

const RISER = 0.18;

function level(solid, room, y) {
  const { x0, x1, z0, z1, floor } = room;
  if (floor === 'stone') {
    for (let x = x0, i = 0; x < x1; x += 1, i += 1) {
      for (let z = z0, j = 0; z < z1; z += 1, j += 1) solid.quad([x, y, z], [x, y, Math.min(z1, z + 1)], [Math.min(x1, x + 1), y, Math.min(z1, z + 1)], [Math.min(x1, x + 1), y, z], (i + j) % 2 ? 0.62 : 0.3);
    }
    return;
  }
  const long = x1 - x0 > z1 - z0;
  const wide = floor === 'iron' ? 0.5 : floor === 'carpet' ? 1.2 : 0.32;
  const tones = floor === 'iron' ? [0.34, 0.4] : floor === 'carpet' ? [0.36, 0.4] : [0.52, 0.45, 0.49];
  const [from, to] = long ? [z0, z1] : [x0, x1];
  for (let u = from, i = 0; u < to; u += wide, i += 1) {
    const v = Math.min(to, u + wide);
    const tone = tones[(i * 7) % tones.length];
    if (long) solid.quad([x0, y, u], [x0, y, v], [x1, y, v], [x1, y, u], tone);
    else solid.quad([u, y, z0], [u, y, z1], [v, y, z1], [v, y, z0], tone);
  }
}

function steps(solid, room) {
  const { ramp, x0, x1, z0, z1 } = room;
  const count = Math.round(Math.abs(ramp.y1 - ramp.y0) / RISER);
  const flat = (a, b, y, tone) => {
    const [u0, u1] = [Math.min(a, b), Math.max(a, b)];
    if (ramp.axis === 'x') solid.box(u0, y - 0.3, z0, u1, y, z1, tone);
    else solid.box(x0, y - 0.3, u0, x1, y, u1, tone);
  };
  const [first, last] = ramp.axis === 'x' ? [x0, x1] : [z0, z1];
  const up = ramp.to > ramp.from;
  flat(up ? first : last, ramp.from, ramp.y0, 0.5);
  flat(ramp.to, up ? last : first, ramp.y1, 0.5);
  for (let i = 0; i < count; i += 1) {
    const a = ramp.from + ((ramp.to - ramp.from) * i) / count;
    const b = ramp.from + ((ramp.to - ramp.from) * (i + 1)) / count;
    const high = Math.max(ramp.y0 + ((ramp.y1 - ramp.y0) * i) / count, ramp.y0 + ((ramp.y1 - ramp.y0) * (i + 1)) / count);
    flat(a, b, high - 0.05, i % 2 ? 0.42 : 0.6);
  }
}

function ceiling(solid, room) {
  const { x0, x1, z0, z1, h } = room;
  if (room.ramp) {
    const parts = 12;
    const long = room.ramp.axis === 'x';
    for (let i = 0; i < parts; i += 1) {
      const [a, b] = long ? [x0 + ((x1 - x0) * i) / parts, x0 + ((x1 - x0) * (i + 1)) / parts] : [z0 + ((z1 - z0) * i) / parts, z0 + ((z1 - z0) * (i + 1)) / parts];
      const ya = (long ? floorAt(room, a, z0) : floorAt(room, x0, a)) + h;
      const yb = (long ? floorAt(room, b, z0) : floorAt(room, x0, b)) + h;
      if (long) solid.quad([a, ya, z0], [b, yb, z0], [b, yb, z1], [a, ya, z1], 0.3);
      else solid.quad([x0, ya, a], [x1, ya, a], [x1, yb, b], [x0, yb, b], 0.3);
    }
    return;
  }
  const y = room.y + h;
  solid.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], 0.34);
  if (h > 5) return;
  const long = x1 - x0 > z1 - z0;
  for (let u = (long ? x0 : z0) + 1.2; u < (long ? x1 : z1) - 0.3; u += 2.4) {
    if (long) solid.box(u - 0.09, y - 0.2, z0, u + 0.09, y, z1, 0.5);
    else solid.box(x0, y - 0.2, u - 0.09, x1, y, u + 0.09, 0.5);
  }
}

export function buildFloor(solid, room) {
  if (room.ramp) steps(solid, room);
  else level(solid, room, room.y);
  ceiling(solid, room);
}
