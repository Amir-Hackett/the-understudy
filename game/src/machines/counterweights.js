// Three counterweights hold the iron curtain. Load each to the number on the cue sheet and the curtain lifts.
import { makeNoise, LOUD } from '../sound/noise-travel.js';

const MOST = 4;

export function turnArbor(state, machine) {
  state.arbors[machine.slot] = (state.arbors[machine.slot] + 1) % (MOST + 1);
  makeNoise(state, 'machine', LOUD.machine, state.player);
  state.cues.push({ type: 'clank', right: state.arbors[machine.slot] === state.cue[machine.slot] });
}

export const balanced = (state) => state.arbors.every((load, i) => load === state.cue[i]);
