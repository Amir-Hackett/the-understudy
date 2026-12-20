// The house's own machinery under your hand: which machine answers, and what the prompt says about it.
import { COSTUMES } from '../data/costumes.js';
import { countOf, takeOut } from '../items/bag.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { dropChandelier, crowdBeneath, CROWD_WANTED } from './chandelier.js';
import { turnArbor } from './counterweights.js';
import { pullLine, lineReady } from './stage-lines.js';
import { dropCorridorBag } from './sandbag.js';

const WORDS = {
  board(state) {
    if (state.act !== 2) return null;
    return countOf(state, 'fuse') > 0 ? `SET A FUSE IN THE BOARD (${state.fuses} OF 3 SET)` : `THE BOARD WANTS ${3 - state.fuses} MORE`;
  },
  gramophone: (state) => (state.act === 3 && state.gramophone < state.t ? 'WIND THE GRAMOPHONE: THEY WILL COME TO IT' : null),
  winch(state) {
    if (state.act !== 3) return null;
    const under = crowdBeneath(state).length;
    return under >= CROWD_WANTED ? `LET THE CHANDELIER GO: ${under} BENEATH IT` : `${under} BENEATH IT, ${CROWD_WANTED} WANTED`;
  },
  arbor: (state, m) => (state.act === 4 ? `LOAD ${m.name}: ${state.arbors[m.slot]} NOW${state.hasCueSheet ? `, ${state.cue[m.slot]} WANTED` : ''}` : null),
  lever: (state, m) => (state.act === 5 && state.inLastScene && lineReady(state, m) ? `PULL ${m.name}` : null),
  rope: (state) => (state.corridorBag ? 'CUT THE SANDBAG LOOSE' : null),
};

const WORK = {
  board(state) {
    if (state.act !== 2 || !takeOut(state, 'fuse')) return;
    state.fuses += 1;
    makeNoise(state, 'machine', LOUD.machine, state.player);
    state.cues.push({ type: 'fuse', set: state.fuses });
  },
  gramophone(state) {
    state.gramophone = state.t + 45;
    state.cues.push({ type: 'gramophone' });
  },
  winch: dropChandelier,
  arbor: turnArbor,
  lever: pullLine,
  rope: dropCorridorBag,
};

export const machineWords = (state, machine) => WORDS[machine.kind](state, machine);

export function workMachine(state, machine) {
  if (machineWords(state, machine)) WORK[machine.kind](state, machine);
}

export const canFallOn = (extra) => !['down', 'gone', 'bow'].includes(extra.mood) && Boolean(COSTUMES[extra.kind]);
