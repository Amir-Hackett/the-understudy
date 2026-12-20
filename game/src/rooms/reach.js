// Can the show still be finished? Floods the house from where you stand, picking up keys and drawing bolts on the
// way, and asks whether every room can be walked to.
import { ROOMS } from '../data/rooms.js';
import { otherSide } from '../data/doors.js';
import { doorsOf } from './walls.js';

const OPENS = { housekey: 'house', gallerykey: 'gallery', flykey: 'shutter' };

export function reachable(state) {
  const seen = new Set([state.player.room]);
  const keys = new Set(state.keys.map((k) => OPENS[k]));
  let grew = true;
  while (grew) {
    grew = false;
    for (const item of state.items) if (OPENS[item.kind] && !item.taken && seen.has(item.room)) keys.add(OPENS[item.kind]);
    for (const room of [...seen]) {
      for (const d of doorsOf(room)) {
        const now = state.doors[d.id];
        const next = otherSide(d, room);
        if (!next || seen.has(next) || now.barred || now.shut) continue;
        if (now.locked && !keys.has(d.id)) continue;
        if (now.bolted && d.bolt !== room) continue;
        seen.add(next);
        grew = true;
      }
    }
  }
  return seen;
}

export const showCanFinish = (state) => reachable(state).size === ROOMS.length;
