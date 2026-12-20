// The running order: which act is on, when it ends, and what the Understudy does with the interval.
import { overture } from './overture.js';
import { lights } from './lights.js';
import { chandelierAct } from './chandelier-act.js';
import { flies } from './flies.js';
import { lastScene } from './last-scene.js';
import { bringOn } from '../extras/come-on.js';
import { barFavouriteDoor } from '../hunter/bar-door.js';

export const ACTS = [overture, lights, chandelierAct, flies, lastScene];
export const actNow = (state) => ACTS[state.act - 1];
export const goalNow = (state) => actNow(state).goal(state);

export function openAct(state, number) {
  state.act = number;
  state.actAt = state.t;
  bringOn(state, number);
  ACTS[number - 1].begin(state);
  state.cues.push({ type: 'act', number });
}

export function stepActs(state) {
  const act = actNow(state);
  act.step?.(state);
  if (state.act === ACTS.length || act.goal(state)) return;
  act.end?.(state);
  state.actsDone.push({ act: state.act, t: state.t });
  if (state.act > 1) barFavouriteDoor(state);
  openAct(state, state.act + 1);
}

/** Out by the street doors once the show is over. */
export function leaveHouse(state) {
  const { player } = state;
  if (!state.showOver || player.room !== 'foyer' || player.x > 0.9 || Math.abs(player.z - 11) > 1.5) return;
  state.phase = 'escaped';
  state.actsDone.push({ act: state.act, t: state.t });
  state.ending = { cause: 'escaped', t: state.t };
  state.cues.push({ type: 'escaped' });
}
