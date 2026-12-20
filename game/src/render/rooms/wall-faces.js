// The four walls of a room, cut where the doors and windows are, papered in stripes or laid in blocks.
import { DOORS, WINDOWS } from '../../data/doors.js';
import { floorAt } from '../../rooms/floor-height.js';

const INSET = 0.06;
const STRIPE = 0.6;

const PAPERS = {
  foyer: { upper: [0.66, 0.6], dado: 0.4, rail: 0.8 },
  cloakroom: { upper: [0.6, 0.52], dado: 0.34, rail: 0.72 },
  boxoffice: { upper: [0.74, 0.64], dado: 0.4, rail: 0.85 },
  grandstair: { upper: [0.66, 0.58], dado: 0.42, rail: 0.82 },
  auditorium: { upper: [0.5, 0.44], dado: 0.32, rail: 0.7 },
  corridor: { upper: [0.78, 0.68], dado: 0.4, rail: 0.88 },
  greenroom: { upper: [0.74, 0.64], dado: 0.4, rail: 0.85 },
  boxcorridor: { upper: [0.68, 0.58], dado: 0.36, rail: 0.8 },
  dressing: { upper: [0.72, 0.64], dado: 0.42, rail: 0.8 },
  bare: { upper: [0.5, 0.44], dado: 0.4, rail: 0.46, blocks: true },
};

function paperOf(id) {
  if (PAPERS[id]) return PAPERS[id];
  return id.startsWith('dressing') || id === 'wardrobe' || id === 'proproom' ? PAPERS.dressing : PAPERS.bare;
}

const holesIn = (room, wall, at) => [...DOORS, ...WINDOWS]
  .filter((o) => (o.a === room.id || o.b === room.id) && o.wall === wall && Math.abs(o.at - at) < 0.01)
  .map((o) => ({ from: o.mid - o.width / 2, to: o.mid + o.width / 2, low: o.y ?? 0, high: (o.y ?? 0) + o.height }));

function column(solid, paper, n, u0, u1, at, base, top, low, high) {
  const marks = [[0, 0.14, 0.26], [0.14, 1.02, paper.dado], [1.02, 1.1, paper.rail]];
  const bands = marks.map(([a, b, tone]) => [base[0] + a, base[0] + b, base[1] + a, base[1] + b, tone]);
  if (paper.blocks) {
    for (let y = 1.1, row = 0; base[0] + y < top[0]; y += 0.55, row += 1) bands.push([base[0] + y, base[0] + y + 0.55, base[1] + y, base[1] + y + 0.55, paper.upper[(row + n) % 2]]);
  } else {
    bands.push([base[0] + 1.1, top[0] - 0.22, base[1] + 1.1, top[1] - 0.22, paper.upper[n % 2]], [top[0] - 0.22, top[0], top[1] - 0.22, top[1], paper.rail * 0.8]);
  }
  for (const [a0, b0, a1, b1, tone] of bands) {
    const clip = (y) => Math.max(low, Math.min(high, y));
    if (clip(b0) - clip(a0) < 0.005 && clip(b1) - clip(a1) < 0.005) continue;
    solid.quad(at(u0, clip(a0)), at(u1, clip(a1)), at(u1, clip(b1)), at(u0, clip(b0)), tone);
  }
}

export function buildWalls(solid, room) {
  const paper = paperOf(room.id);
  for (const [wall, plane, u0, u1, sign] of [['x', room.x0, room.z0, room.z1, 1], ['x', room.x1, room.z0, room.z1, -1], ['z', room.z0, room.x0, room.x1, 1], ['z', room.z1, room.x0, room.x1, -1]]) {
    const holes = holesIn(room, wall, plane);
    const p = plane + INSET * sign;
    const at = wall === 'x' ? (u, y) => [p, y, u] : (u, y) => [u, y, p];
    const floor = wall === 'x' ? (u) => floorAt(room, plane, u) : (u) => floorAt(room, u, plane);
    const cuts = new Set([u0, u1]);
    for (let u = u0 + STRIPE; u < u1; u += STRIPE) cuts.add(u);
    for (const h of holes) cuts.add(h.from).add(h.to);
    const marks = [...cuts].sort((a, b) => a - b);
    for (let i = 0; i + 1 < marks.length; i += 1) {
      const [a, b] = [marks[i], marks[i + 1]];
      if (b - a < 0.001) continue;
      const base = [floor(a), floor(b)];
      const top = [base[0] + room.h, base[1] + room.h];
      const n = Math.floor((a + 0.01 - u0) / STRIPE);
      const hole = holes.find((h) => a >= h.from - 0.001 && b <= h.to + 0.001);
      if (!hole) column(solid, paper, n, a, b, at, base, top, -99, 99);
      else {
        column(solid, paper, n, a, b, at, base, top, hole.high, 99);
        column(solid, paper, n, a, b, at, base, top, -99, hole.low);
      }
    }
  }
}
