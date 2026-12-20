// A room seen from straight above, to scale, with its furniture, doors and hiding places: the plan on the playbill.
import { ROOM } from '../data/rooms.js';
import { HIDEOUTS } from '../data/hideouts.js';
import { SOLIDS } from '../rooms/standing-things.js';
import { doorsOf } from '../rooms/walls.js';
import { INK } from './ink.js';

const FLOOR = '#d8ccb5';

/** Fits the rooms asked for into a space on the page, turned on their side if that lets them be larger. */
export function planFrame(ids, x, y, w, h) {
  const rooms = ids.map((id) => ROOM[id]);
  const x0 = Math.min(...rooms.map((r) => r.x0));
  const x1 = Math.max(...rooms.map((r) => r.x1));
  const z0 = Math.min(...rooms.map((r) => r.z0));
  const z1 = Math.max(...rooms.map((r) => r.z1));
  const turned = z1 - z0 > x1 - x0 !== h > w;
  const [across, down] = turned ? [z1 - z0, x1 - x0] : [x1 - x0, z1 - z0];
  const k = Math.min(w / across, h / down);
  const ox = x + (w - across * k) / 2;
  const oy = y + (h - down * k) / 2;
  const at = (px, pz) => (turned ? { x: ox + (pz - z0) * k, y: oy + (px - x0) * k } : { x: ox + (px - x0) * k, y: oy + (pz - z0) * k });
  return { at, k, ids };
}

function block(pen, frame, x0, z0, x1, z1) {
  const a = frame.at(x0, z0);
  const b = frame.at(x1, z1);
  pen.fillRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
}

export function drawPlan(pen, frame, knownAt) {
  for (const id of frame.ids) {
    const r = ROOM[id];
    pen.fillStyle = INK.black;
    block(pen, frame, r.x0 - 0.16, r.z0 - 0.16, r.x1 + 0.16, r.z1 + 0.16);
  }
  for (const id of frame.ids) {
    const r = ROOM[id];
    pen.fillStyle = FLOOR;
    block(pen, frame, r.x0 + 0.06, r.z0 + 0.06, r.x1 - 0.06, r.z1 - 0.06);
    pen.fillStyle = '#9d917d';
    for (const box of SOLIDS[id]) block(pen, frame, box.x0, box.z0, box.x1, box.z1);
    for (const h of HIDEOUTS) {
      if (h.room !== id) continue;
      const box = SOLIDS[id].find((b) => b.id === h.id);
      pen.fillStyle = knownAt(h.id) ? INK.red : INK.black;
      block(pen, frame, box.x0, box.z0, box.x1, box.z1);
    }
  }
  pen.fillStyle = FLOOR;
  for (const id of frame.ids) {
    for (const d of doorsOf(id)) {
      if (d.wall === 'x') block(pen, frame, d.at - 0.2, d.mid - d.width / 2, d.at + 0.2, d.mid + d.width / 2);
      else block(pen, frame, d.mid - d.width / 2, d.at - 0.2, d.mid + d.width / 2, d.at + 0.2);
    }
  }
}
