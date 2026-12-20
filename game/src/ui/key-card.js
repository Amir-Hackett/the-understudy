// Every key in the house on one card, shown at the interval (P or Esc). The short form is kept in the prompt book, and
// the title names the one most missed: the revolver is raised with the right mouse button or X before a click fires it.
import { INK, paper, write } from './ink.js';

export const KEYS_IN_FULL = [
  ['WASD', 'WALK'], ['MOUSE OR ARROWS', 'LOOK'], ['SHIFT', 'RUN'], ['C', 'CREEP'], ['E', 'USE, HIDE, CLIMB OUT'],
  ['F', 'TORCH ON AND OFF'], ['Q OR WHEEL', 'NARROW OR WIDE BEAM'], ['RIGHT MOUSE OR X', 'HOLD TO AIM'], ['CLICK', 'FIRE WHILE AIMING'],
  ['R', 'LIVE ROUNDS OR BLANKS'], ['G', 'FLASH PAN'], ['B', 'BANDAGE'], ['T', 'NEW BATTERY'], ['H', 'STAGE HOOK'],
  ['SPACE', 'PULL FREE WHEN HELD'], ['V', 'WHISTLE: CALL IT'], ['1 TO 8', 'LEAVE A THING BEHIND'], ['TAB', 'THE PROMPT BOOK'],
  ['N', 'THE HOUSE'], ['M', 'MUSIC'], ['P OR ESC', 'INTERVAL'],
];

export const KEYS_IN_SHORT = [
  'RIGHT MOUSE OR X AIM   CLICK FIRE',
  'F TORCH   Q BEAM   R LIVE OR BLANK',
  'G FLASH PAN   B BANDAGE   T BATTERY',
  'H STAGE HOOK   SPACE PULL FREE',
  'C CREEP   SHIFT RUN   V WHISTLE',
];

export function drawKeyCard(pen, wide, high) {
  pen.fillStyle = 'rgba(7,6,6,0.72)';
  pen.fillRect(0, 0, wide, high);
  const w = 900;
  const h = 560;
  const x = wide / 2 - w / 2;
  const y = high / 2 - h / 2 - 20;
  paper(pen, x, y, w, h);
  write(pen, 'INTERVAL', x + 40, y + 70, { size: 56, color: INK.black });
  write(pen, 'CLICK TO GO ON', x + w - 40, y + 70, { size: 30, color: INK.red, align: 'right' });
  const half = Math.ceil(KEYS_IN_FULL.length / 2);
  KEYS_IN_FULL.forEach(([key, does], i) => {
    const cx = x + 40 + (i < half ? 0 : w / 2);
    const cy = y + 128 + (i % half) * 40;
    write(pen, key, cx, cy, { size: 24, color: INK.red, fit: 170 });
    write(pen, does, cx + 180, cy, { size: 24, color: INK.black, fit: w / 2 - 230 });
  });
}
