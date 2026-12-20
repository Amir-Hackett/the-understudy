// Which rooms could be seen from this one: those beyond an open door, an arch or a window, and the ones beyond them.
import { WINDOWS, otherSide } from '../data/doors.js';
import { doorsOf } from '../rooms/walls.js';

/** Through how many openings in a row the eye is followed. */
const DEEPEST = 3;

export function roomsInView(state, room) {
  const seen = new Set([room]);
  let edge = [room];
  for (let n = 0; n < DEEPEST; n += 1) {
    const next = [];
    for (const id of edge) {
      for (const d of doorsOf(id)) {
        const now = state.doors[d.id];
        if (d.b && !now.shut && (d.arch || now.swing > 0.01)) next.push(otherSide(d, id));
      }
      for (const w of WINDOWS) if (w.a === id || w.b === id) next.push(otherSide(w, id));
    }
    edge = next.filter((id) => !seen.has(id));
    for (const id of edge) seen.add(id);
  }
  return seen;
}
