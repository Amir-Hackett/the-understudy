// A sandbag on a rope over the dressing-room corridor. It falls once, on whatever is under it.
import { MACHINE } from '../data/machines.js';
import { fall } from '../extras/fall-and-rise.js';
import { makeNoise, LOUD } from '../sound/noise-travel.js';
import { stagger, trickWorks } from '../hunter/shrug-off.js';

const WIDTH = 1.5;

export function dropCorridorBag(state) {
  const drop = MACHINE.corridorbag.drop;
  state.corridorBag = false;
  makeNoise(state, 'machine', LOUD.crash / 2, { room: 'corridor', ...drop });
  state.cues.push({ type: 'sandbag', ...drop });
  const under = (body) => body.room === 'corridor' && Math.hypot(body.x - drop.x, body.z - drop.z) < WIDTH;
  for (const extra of state.extras) if (!['down', 'gone'].includes(extra.mood) && under(extra)) fall(state, extra);
  if (state.hunter.on && under(state.hunter)) stagger(state, 10 * trickWorks(state, 'sandbag'));
}
