// Taking a thing from where it was left: keys go on the ring, tools on the belt, the rest in the bag.
import { WORDS } from '../data/pickups.js';
import { putIn } from './bag.js';
import { unlock } from '../rooms/door-state.js';
import { noticeTaking } from '../hunter/move-supplies.js';

const OPENS = { housekey: 'house', gallerykey: 'gallery', flykey: 'shutter' };
const FIRST_ROUNDS = { live: 4, blank: 3 };

const ONTO_THE_BELT = {
  torch(state) {
    state.hasTorch = true;
    state.player.torch = true;
    state.player.battery = Math.max(state.player.battery, 0.85);
  },
  gun(state) {
    state.hasGun = true;
    for (const [kind, count] of Object.entries(FIRST_ROUNDS)) putIn(state, kind, count);
  },
  book: (state) => { state.hasBook = true; },
  cuesheet: (state) => { state.hasCueSheet = true; },
};

export function pickUp(state, item) {
  if (OPENS[item.kind]) {
    state.keys.push(item.kind);
    unlock(state, OPENS[item.kind]);
  } else if (ONTO_THE_BELT[item.kind]) ONTO_THE_BELT[item.kind](state);
  else {
    if (!putIn(state, item.kind, item.count)) {
      state.cues.push({ type: 'note', text: 'THE BAG IS FULL. LEAVE SOMETHING: KEYS 1 TO 8.' });
      return false;
    }
    noticeTaking(state, item.kind);
  }
  item.taken = true;
  state.cues.push({ type: 'took', kind: item.kind, text: WORDS[item.kind] + (item.count > 1 ? ` X${item.count}` : '') });
  return true;
}
