// A wound gramophone plays for three quarters of a minute, and everything that can hear it walks to it.
import { MACHINE } from '../data/machines.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';

export function playGramophone(state, dt) {
  if (state.gramophone < state.t) return;
  if (Math.floor(state.t / 1.5) !== Math.floor((state.t - dt) / 1.5)) makeNoise(state, 'gramophone', LOUD.gramophone, { ...MACHINE.gramophone, z: MACHINE.gramophone.z + 0.8 });
}
