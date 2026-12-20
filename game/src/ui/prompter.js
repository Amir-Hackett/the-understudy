// The prompter's voice: one short line at a time when it learns, when it is fooled, when something changes.
import { saidAloud, wordsFor } from '../hunter/habit-words.js';
import { COSTUMES } from '../data/costumes.js';
import { DOOR } from '../data/doors.js';
import { WORDS } from '../data/pickups.js';
import { INK, write } from './ink.js';

const STAYS = 4.2;

const LINES = {
  learned: (c) => [c.belief > 1 ? 'IT IS SURE' : 'IT HAS LEARNED', saidAloud(c.habit, c.belief), true],
  fooled: (c) => ['YOU FOOLED IT', `${wordsFor(c.habit).name}: IT LOOKED, AND YOU WERE NOT THERE`, false],
  wears: (c) => [`IT PUT ON ${COSTUMES[c.kind].name}`, COSTUMES[c.kind].gives, true],
  barred: (c) => ['IT HAS BARRED A DOOR', `${DOOR[c.door].name}: YOU USED IT TOO OFTEN`, true],
  moved: (c) => ['IT KNOWS WHAT YOU LOOK FOR', `${WORDS[c.kind]}: MOVED TO A PLACE WHERE YOU HIDE`, true],
  outside: () => ['IT IS OUTSIDE THE DOOR', 'IT CANNOT COME IN. IT CAN WAIT', true],
  power: () => ['THE LIGHTS ARE BACK', 'NOW IT CAN SEE THE HOUSE TOO', false],
  iron: (c) => (c.down ? ['THE IRON CURTAIN IS DOWN', 'THE COUNTERWEIGHTS IN THE LOFT WILL LIFT IT', false] : ['THE IRON CURTAIN IS UP', 'IT IS WAITING ON THE STAGE', false]),
  crash: (c) => [`THE CHANDELIER TOOK ${c.crushed}`, 'THEIR COSTUMES ARE ON THE FLOOR. IT WILL WANT THEM', false],
  lastscene: () => ['ITS STAGE, ITS SCENE', 'HIDE TWICE IN ONE PLACE. BE SOMEWHERE ELSE. PULL THE LINE', true],
  caught: (c) => [`MISSED CUE ${c.count} OF 3`, 'IT WENT WHERE YOU TAUGHT IT TO GO', false],
  curtaincall: () => ['THE SHOW IS OVER', 'THE STREET DOORS ARE OPEN', false],
  took: (c) => [c.text, '', false],
  note: (c) => [c.text, '', false],
  kettle: () => ['THE KETTLE STILL WORKS', 'RESTED, AND SAVED', false],
  clang: () => ['THE BREASTPLATE TOOK IT', 'THAT SHOT WAS WASTED', true],
};

export function makePrompter() {
  const queue = [];
  return {
    hear(cue, t) {
      const line = LINES[cue.type]?.(cue);
      if (!line) return;
      if (queue.length > 2) queue.splice(1, queue.length - 2);
      queue.push({ line, from: null, heard: t });
    },
    draw(pen, t, wide, high) {
      const now = queue[0];
      if (!now) return;
      now.from ??= t;
      const age = t - now.from;
      if (age > (queue.length > 1 ? STAYS * 0.6 : STAYS)) {
        queue.shift();
        return;
      }
      const [head, rest, red] = now.line;
      write(pen, head, wide / 2, high * 0.3, { size: 46, align: 'center', color: red ? INK.red : INK.bone, edge: INK.black, fit: wide * 0.8 });
      if (rest) write(pen, rest, wide / 2, high * 0.3 + 34, { size: 25, align: 'center', color: INK.bone, edge: INK.black, fit: wide * 0.8 });
    },
    clear: () => { queue.length = 0; },
  };
}
