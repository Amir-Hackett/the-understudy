// Act two. Three fuses, a small bag, and the lighting board on the stage. From here on it hunts.
import { countOf } from '../items/bag.js';

const FUSES = ['fuse1', 'fuse2', 'fuse3'];
const WHERE = { dressing2: 'IN DRESSING ROOM TWO', proproom: 'IN THE PROP ROOM', traproom: 'UNDER THE STAGE' };

export const lights = {
  title: 'THE LIGHTS',
  aim: 'CARRY THREE FUSES TO THE BOARD.',
  begin(state) {
    Object.assign(state.hunter, { on: true, room: 'machinery', x: 20, z: 7.4, y: -4, mood: 'roam', since: state.t, waited: 0, leg: null });
  },
  goal(state) {
    if (state.fuses >= 3) return null;
    if (countOf(state, 'fuse') > 0) return { text: `SET THE FUSE IN THE BOARD ON THE STAGE: ${state.fuses} OF 3`, room: 'stage', machine: 'board' };
    const next = state.items.find((i) => i.kind === 'fuse' && !i.taken);
    const place = FUSES.includes(next?.id) ? WHERE[next.room] : 'WHERE YOU LEFT IT';
    return { text: `FIND A FUSE ${place}: ${state.fuses} OF 3 SET`, room: next?.room, item: next?.id };
  },
  end(state) {
    state.power = true;
    state.cues.push({ type: 'power' });
  },
};
