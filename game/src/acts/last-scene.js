// Act five. Its own stage, with three hiding places and a line hung over each. Teach it where you hide, be somewhere
// else, and pull. Three missed cues end the show and the street doors open.
import { MACHINES } from '../data/machines.js';
import { HIDEOUT } from '../data/hideouts.js';
import { belief, SURE } from '../hunter/memory.js';
import { underTheLine } from '../machines/stage-lines.js';

const MISSED_CUES = 3;
const LEVERS = MACHINES.filter((m) => m.kind === 'lever');

export const nextLine = (state) => LEVERS.find((m) => !state.lines[m.weapon]?.spent);

export const lastScene = {
  title: 'THE LAST SCENE',
  aim: 'TEACH IT A LIE, THREE TIMES.',
  begin() {},
  step(state) {
    if (!state.inLastScene && state.player.room === 'stage') {
      state.inLastScene = true;
      Object.assign(state.hunter, { on: true, stageBound: true, room: 'stage', x: 44, z: 4.5, y: 0, mood: 'roam', since: state.t, waited: 0, leg: null, stun: 9, wentRound: false });
      state.cues.push({ type: 'lastscene' });
    }
    if (state.caught >= MISSED_CUES && !state.showOver) {
      state.showOver = true;
      state.doors.street.shut = false;
      Object.assign(state.hunter, { mood: 'finale', stun: 0, x: 39, z: 9, yaw: Math.PI });
      for (const extra of state.extras) if (extra.mood !== 'gone' && extra.mood !== 'down') extra.mood = 'bow';
      state.player.heldBy = null;
      state.cues.push({ type: 'curtaincall' });
    }
  },
  goal(state) {
    if (state.showOver) return { text: 'THE SHOW IS OVER. WALK OUT BY THE STREET DOORS', room: 'foyer', door: 'street' };
    if (!state.inLastScene) return { text: 'GO DOWN TO THE STAGE', room: 'stage' };
    const line = nextLine(state);
    const mark = HIDEOUT[line.mark];
    if (underTheLine(state, line)) return { text: `NOW: PULL ${line.name}`, room: 'stage', machine: line.id };
    if (belief(state, `hide:${line.mark}`) >= SURE) return { text: `IT IS SURE OF ${mark.name}. WHISTLE, AND WAIT AT ${line.name}`, room: 'stage', machine: line.id };
    return { text: `HIDE IN ${mark.name} UNTIL IT IS SURE: CUE ${state.caught + 1} OF ${MISSED_CUES}`, room: 'stage', hideout: line.mark };
  },
};
