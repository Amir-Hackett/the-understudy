// It learns what you look for. Take three of a thing and it carries the next one off, and leaves it by a hiding
// place it knows you use.
import { HIDEOUT, frontOf } from '../data/hideouts.js';
import { believed, learn } from './memory.js';

const TAKEN_BEFORE_IT_NOTICES = 3;
const WATCHED = ['live', 'battery', 'bandage', 'blank'];

export function noticeTaking(state, kind) {
  if (!WATCHED.includes(kind)) return;
  state.taken[kind] = (state.taken[kind] ?? 0) + 1;
  if (state.taken[kind] < TAKEN_BEFORE_IT_NOTICES || state.act < 2) return;
  learn(state, `take:${kind}`);
  const spot = believed(state, 'hide').find((id) => HIDEOUT[id].room !== state.player.room);
  const next = state.items.find((item) => item.kind === kind && !item.taken && !item.moved && item.room !== state.player.room);
  if (!spot || !next) return;
  Object.assign(next, { room: HIDEOUT[spot].room, ...frontOf(HIDEOUT[spot], 1.1), moved: true });
  state.cues.push({ type: 'moved', kind });
}
