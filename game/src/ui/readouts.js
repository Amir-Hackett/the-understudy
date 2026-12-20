// Health, torch and rounds, large in the corner, with what the act wants and what the hand would do.
import { COSTUMES } from '../data/costumes.js';
import { countOf } from '../items/bag.js';
import { goalNow } from '../acts/running-order.js';
import { ACT_NAMES } from '../data/totals.js';
import { knownCount } from '../hunter/memory.js';
import { HEAVY, INK, bar, write } from './ink.js';

function dial(pen, x, y, label, value, part, low) {
  const color = low ? INK.red : INK.bone;
  pen.fillStyle = 'rgba(7,6,6,0.82)';
  pen.fillRect(x - 12, y - 96, 176, 112);
  write(pen, label, x, y - 66, { size: 25, color: INK.bone, space: 1 });
  write(pen, value, x, y - 4, { size: 62, color });
  if (part !== null) bar(pen, x, y + 2, 152, 8, part, color);
}

function goalWidth(pen, goal) {
  pen.font = `22px ${HEAVY}`;
  return Math.max(250, goal ? pen.measureText(goal.text).width : 0);
}

export function drawReadouts(pen, state, wide, high, drop = 0) {
  const { player } = state;
  const live = countOf(state, 'live');
  const y = high - 36;
  dial(pen, 34, y, 'HEALTH', `${Math.ceil(player.health)}`, player.health / 100, player.health < 35);
  if (state.hasTorch) dial(pen, 218, y, player.torch ? (player.wide ? 'TORCH: WIDE' : 'TORCH') : 'TORCH: OFF', `${Math.ceil(player.battery * 100)}%`, player.battery, player.battery < 0.15);
  if (state.hasGun) {
    dial(pen, 402, y, state.gun.load === 'live' ? 'ROUNDS' : 'BLANKS', `${state.gun.load === 'live' ? live : countOf(state, 'blank')}`, null, live === 0);
    write(pen, `+${state.gun.load === 'live' ? countOf(state, 'blank') : live}`, 478, y - 4, { size: 32, color: INK.ash });
    write(pen, state.gun.load === 'live' ? 'BLANK' : 'LIVE', 478, y - 38, { size: 18, color: INK.ash });
  }
  const goal = goalNow(state);
  pen.fillStyle = 'rgba(7,6,6,0.82)';
  pen.fillRect(wide - 44 - goalWidth(pen, goal), drop + 12, goalWidth(pen, goal) + 24, 104);
  write(pen, `ACT ${state.act}. ${ACT_NAMES[state.act - 1]}`, wide - 32, drop + 44, { size: 28, align: 'right', color: INK.bone, edge: INK.black });
  if (goal) write(pen, goal.text, wide - 32, drop + 74, { size: 22, align: 'right', color: INK.bone, fit: wide * 0.6, edge: INK.black });
  write(pen, `IT KNOWS ${knownCount(state)}`, wide - 32, drop + 106, { size: 24, align: 'right', color: INK.red, edge: INK.black });
}

export function drawHand(pen, state, hand, wide, high) {
  const { player } = state;
  if (player.heldBy) {
    const kind = state.extras.find((e) => e.id === player.heldBy)?.kind;
    write(pen, `PULL FREE OF ${COSTUMES[kind]?.name ?? 'IT'}: SPACE`, wide / 2, high * 0.62, { size: 44, align: 'center', color: INK.bone, edge: INK.black });
    bar(pen, wide / 2 - 160, high * 0.62 + 16, 320, 14, player.pull, INK.red);
    if (countOf(state, 'hook') > 0) write(pen, 'OR H: THE STAGE HOOK FREES YOU AT ONCE', wide / 2, high * 0.62 + 64, { size: 28, align: 'center', color: INK.bone, edge: INK.black });
    return;
  }
  if (!hand) return;
  const red = hand.known > 0;
  const text = `E  ${hand.words}`;
  write(pen, text, wide / 2, high - 168, { size: 28, align: 'center', color: red ? INK.red : INK.bone, edge: INK.black, fit: wide * 0.8 });
}

export function drawAim(pen, state, wide, high) {
  if (!state.player.aiming) return;
  pen.strokeStyle = INK.bone;
  pen.lineWidth = 2;
  const r = 12 + state.player.pace * 8 + state.gun.kick * 20;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    pen.beginPath();
    pen.moveTo(wide / 2 + dx * r, high / 2 + dy * r);
    pen.lineTo(wide / 2 + dx * (r + 10), high / 2 + dy * (r + 10));
    pen.stroke();
  }
}
