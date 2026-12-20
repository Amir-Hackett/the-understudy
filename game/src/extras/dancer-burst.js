// The Dancer waits for the beat: a long stillness, then a moment of great speed.

const STILL = 2.5;
const LEAP = 1;
const LEAP_SPEED = 4.3;

export function dancerSpeed(state, extra) {
  const beat = (state.t - extra.since) % (STILL + LEAP);
  if (beat < STILL) return 0;
  if (beat - STILL < 1 / 50) state.cues.push({ type: 'leap' });
  return LEAP_SPEED;
}
