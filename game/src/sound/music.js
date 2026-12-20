// The house's own music, and there is little of it: a far low chord while you explore, a pulse when you are hunted, a
// small tune by the lamp in a safe room, and one close that comes home when you reach the street.
import { ROOM } from '../data/rooms.js';
import { isHunting } from '../hunter/hunt.js';
import { tone } from './instruments.js';

const hertz = (note) => 440 * 2 ** ((note - 69) / 12);
const TUNE = [64, 67, 71, 69, 67, 64, 62, null, 64, 67, 72, 71, 67, 69, null, null];
const UNDER = [40, 47, 45, 43];
const HOME = [[52, 0], [59, 0.25], [64, 0.5], [68, 0.75], [71, 1], [76, 1.4], [80, 1.8], [83, 2.3], [88, 3]];

const PARTS = {
  quiet: { beat: 5.5, play: (n) => tone(hertz([38, 41, 36, 37][n % 4]), { loud: 0.07, attack: 2.2, seconds: 4.5, shape: 'triangle' }) },
  hunted: {
    beat: 0.46,
    play(n) {
      tone(hertz(n % 8 < 4 ? 33 : 34), { loud: n % 2 ? 0.1 : 0.2, seconds: 0.2, shape: 'triangle' });
      if (n % 8 === 6) tone(hertz(58), { loud: 0.03, attack: 0.1, seconds: 0.7, shape: 'sawtooth' });
    },
  },
  safe: {
    beat: 0.5,
    play(n) {
      const note = TUNE[n % TUNE.length];
      if (note) tone(hertz(note), { loud: 0.06, attack: 0.01, seconds: 1.1, shape: 'triangle' });
      if (n % 4 === 0) tone(hertz(UNDER[(n / 4) % UNDER.length] + 12), { loud: 0.05, attack: 0.05, seconds: 1.9 });
    },
  },
};

function partFor({ screen, state }) {
  if (screen !== 'play') return screen === 'title' ? 'quiet' : null;
  if (ROOM[state.player.room].safe) return state.hunter.on && state.hunter.leg?.why === 'outside' ? null : 'safe'; // the tune stops while it stands at the door
  return isHunting(state) || state.inLastScene ? 'hunted' : 'quiet';
}

export function makeMusic() {
  let part = null;
  let beat = 0;
  let wait = 0;
  let resolved = false;
  return function playMusic(view, dt) {
    if (view.screen === 'escaped' && !resolved) HOME.forEach(([note, at]) => tone(hertz(note), { loud: 0.09, attack: 0.03, seconds: 4 - at * 0.6, shape: 'triangle', wait: at }));
    resolved = view.screen === 'escaped';
    const next = partFor(view);
    if (next !== part) [part, beat, wait] = [next, 0, next === 'hunted' ? 0 : 0.8];
    if (!part) return;
    wait -= dt;
    if (wait > 0) return;
    PARTS[part].play(beat);
    beat += 1;
    wait += PARTS[part].beat;
  };
}
