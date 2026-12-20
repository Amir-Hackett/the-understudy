// Act four. The crash brought the iron curtain down. Three counterweights in the loft lift it again.
import { MACHINES } from '../data/machines.js';
import { balanced } from '../machines/counterweights.js';

export const flies = {
  title: 'THE FLIES',
  aim: 'SET THE COUNTERWEIGHTS. LIFT THE IRON CURTAIN.',
  begin() {},
  goal(state) {
    if (balanced(state)) return null;
    if (!state.keys.includes('flykey')) return { text: 'FIND THE FLY KEY IN THE MACHINE ROOM', room: 'machinery', item: 'flykey' };
    if (!state.hasCueSheet) return { text: 'FIND THE CUE SHEET IN THE PAINT ROOM', room: 'paintroom', item: 'cuesheet' };
    const next = MACHINES.find((m) => m.kind === 'arbor' && state.arbors[m.slot] !== state.cue[m.slot]);
    return { text: `IN THE FLY LOFT, LOAD THE WEIGHTS ${state.cue.join(' - ')}. NOW ${state.arbors.join(' - ')}`, room: 'flyloft', machine: next.id };
  },
  end(state) {
    state.doors.proscenium.shut = false;
    state.cues.push({ type: 'iron', down: false });
  },
};
