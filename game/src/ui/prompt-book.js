// The prompt book, held open: on the left what it knows of you, on the right what it wears and what is in your bag.
import { COSTUMES } from '../data/costumes.js';
import { PLACES, WORDS } from '../data/pickups.js';
import { BAG_PLACES } from '../items/bag.js';
import { wordsFor } from '../hunter/habit-words.js';
import { INK, paper, write } from './ink.js';

const LINES_SHOWN = 9;

function knownLines(state) {
  return Object.entries(state.memory).filter(([, known]) => known.belief > 0).sort((a, b) => b[1].belief - a[1].belief || b[1].at - a[1].at);
}

export function drawBag(pen, state, x, y, cell = 62) {
  let slot = 0;
  state.bag.forEach((stack, i) => {
    const places = PLACES[stack.kind];
    pen.fillStyle = INK.black;
    pen.fillRect(x + (slot % 4) * (cell + 6), y + Math.floor(slot / 4) * (cell + 6), cell * places + 6 * (places - 1), cell);
    write(pen, WORDS[stack.kind].replace(/^AN? /, '').split(' ').pop(), x + (slot % 4) * (cell + 6) + 5, y + Math.floor(slot / 4) * (cell + 6) + 24, { size: 18, color: INK.bone, fit: cell * places - 10 });
    write(pen, `${i + 1}`, x + (slot % 4) * (cell + 6) + 5, y + Math.floor(slot / 4) * (cell + 6) + cell - 6, { size: 18, color: INK.ash });
    if (stack.count > 1) write(pen, `X${stack.count}`, x + (slot % 4) * (cell + 6) + cell - 6, y + Math.floor(slot / 4) * (cell + 6) + cell - 6, { size: 24, color: INK.bone, align: 'right' });
    slot += places;
  });
  for (; slot < BAG_PLACES; slot += 1) {
    pen.strokeStyle = INK.black;
    pen.lineWidth = 2;
    pen.strokeRect(x + (slot % 4) * (cell + 6) + 1, y + Math.floor(slot / 4) * (cell + 6) + 1, cell - 2, cell - 2);
  }
}

export function drawPromptBook(pen, state, wide, high) {
  pen.fillStyle = 'rgba(7,6,6,0.78)';
  pen.fillRect(0, 0, wide, high);
  const x = wide / 2 - 580;
  const y = high / 2 - 350;
  paper(pen, x, y, 720, 700);
  paper(pen, x + 728, y, 432, 700);
  write(pen, 'THE PROMPT BOOK', x + 34, y + 74, { size: 56, color: INK.black });
  write(pen, 'WHAT IT KNOWS OF YOU', x + 34, y + 106, { size: 24, color: INK.red });
  const lines = knownLines(state);
  if (!lines.length) write(pen, 'NOTHING YET. THE FIRST TIME IS ALWAYS FREE.', x + 34, y + 170, { size: 28, color: INK.black });
  lines.slice(0, LINES_SHOWN).forEach(([habit, known], i) => {
    const words = wordsFor(habit);
    const top = y + 152 + i * 58;
    write(pen, words.name, x + 34, top, { size: 28, color: INK.black, fit: 650 });
    write(pen, known.belief > 1 ? words.sure : words.knows, x + 34, top + 24, { size: 22, color: INK.red, fit: 650 });
  });
  if (lines.length > LINES_SHOWN) write(pen, `AND ${lines.length - LINES_SHOWN} MORE`, x + 34, y + 676, { size: 22, color: INK.black });
  const r = x + 760;
  write(pen, 'WHAT IT WEARS', r, y + 60, { size: 34, color: INK.black });
  if (!state.hunter.wears.length) write(pen, 'NOTHING OF YOURS YET', r, y + 92, { size: 22, color: INK.black });
  state.hunter.wears.slice(0, 5).forEach((kind, i) => write(pen, COSTUMES[kind].gives, r, y + 92 + i * 28, { size: 22, color: INK.red, fit: 370 }));
  write(pen, 'THE BAG', r, y + 286, { size: 34, color: INK.black });
  write(pen, 'KEYS 1 TO 8 LEAVE A THING BEHIND', r, y + 312, { size: 20, color: INK.black });
  drawBag(pen, state, r, y + 328, 84);
  const hints = ['F TORCH   Q BEAM   R LIVE OR BLANK', 'G FLASH PAN   B BANDAGE   T BATTERY', 'C CREEP   SHIFT RUN   V WHISTLE', 'TEACH IT A PLACE. THEN DO NOT BE THERE.'];
  hints.forEach((hint, i) => write(pen, hint, r, y + 562 + i * 32, { size: 21, color: i === 3 ? INK.red : INK.black, fit: 370 }));
}
