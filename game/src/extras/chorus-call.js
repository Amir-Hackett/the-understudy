// The Chorus does not come for you. It sees you, and it sings, and the others come.
import { makeNoise, LOUD } from '../sound/noise-travel.js';

const VERSE = 4.5;
const BREATH = 12;

export function sing(state, extra, dt) {
  if (extra.rest > 0) {
    extra.rest -= dt;
    return;
  }
  const sung = state.t - extra.since;
  if (Math.floor(sung) !== Math.floor(sung - dt)) {
    makeNoise(state, 'song', LOUD.song, state.player.hiding ? extra : state.player);
    state.cues.push({ type: 'song', x: extra.x, z: extra.z });
  }
  if (sung < VERSE) return;
  extra.mood = 'perform';
  extra.rest = BREATH;
  extra.since = state.t;
}
