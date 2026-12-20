// What is printed over the picture on each screen, scaled so that type is the same size on any window.
import { atHand } from '../player/reach-for.js';
import { drawAim, drawHand, drawReadouts } from './readouts.js';
import { drawHook } from './hook-banner.js';
import { drawWaysPast } from './choice-panel.js';
import { drawPromptBook } from './prompt-book.js';
import { drawHouseMap } from './house-map.js';
import { drawPlaybill } from './playbill.js';
import { drawCurtainCall } from './curtain-call.js';
import { drawTitle } from './title-bill.js';
import { drawKeyCard } from './key-card.js';
import { INK, write } from './ink.js';

const PAGE = { wide: 1280, high: 800 };
const HOOK_SHOWS = 7;

const SLAT = 24;
const SLAT_EVERY = 320;
/** One slat stands just left of the middle, so what you watch is half behind it. */
const FIRST_SLAT = -150;

/** Thin slats with the middle left open to look through, and one large line under them. */
function slats(pen, wide, high, prompter) {
  pen.fillStyle = INK.black;
  const first = wide / 2 + FIRST_SLAT;
  for (let x = first - Math.ceil(first / SLAT_EVERY) * SLAT_EVERY; x < wide + SLAT; x += SLAT_EVERY) pen.fillRect(x - SLAT / 2, 0, SLAT, high);
  pen.fillRect(0, 0, wide, high * 0.06);
  pen.fillRect(0, high * 0.84, wide, high * 0.16);
  const said = prompter.lines()[0];
  if (said) write(pen, said[3] ?? said[0], wide / 2, high * 0.945, { size: 64, align: 'center', color: said[2] ? INK.red : INK.bone, fit: wide - 60 });
  else write(pen, 'HIDDEN. E TO CLIMB OUT', wide / 2, high * 0.93, { size: 30, align: 'center', color: INK.bone });
}

export function makeOverlay(canvas) {
  const pen = canvas.getContext('2d');
  return function drawOverlay(view, width, height) {
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    const k = Math.min(width / PAGE.wide, height / PAGE.high);
    pen.setTransform(k, 0, 0, k, 0, 0);
    const wide = width / k;
    const high = height / k;
    pen.clearRect(0, 0, wide, high);
    const { screen, state } = view;
    if (screen === 'title') drawTitle(pen, view.choice, view.hasSave, wide, high);
    else if (screen === 'dead') drawPlaybill(pen, state, view.account, wide, high);
    else if (screen === 'escaped') drawCurtainCall(pen, state, wide, high);
    else if (screen === 'house') drawHouseMap(pen, state, wide, high);
    else if (screen === 'book') drawPromptBook(pen, state, wide, high);
    else {
      if (state.player.hiding) slats(pen, wide, high, view.prompter);
      drawAim(pen, state, wide, high);
      const hook = view.meeting || state.t - state.actAt < HOOK_SHOWS || screen === 'paused';
      if (hook) drawHook(pen, wide);
      pen.save();
      if (hook) pen.translate(0, 160);
      if (!state.player.hiding) view.prompter.draw(pen, wide);
      pen.restore();
      if (!state.player.hiding) drawReadoutsBelow(pen, state, wide, high, hook);
      if (view.ways && screen !== 'paused') drawWaysPast(pen, view.ways, wide, high);
      drawHand(pen, state, view.ways || state.player.hiding ? null : atHand(state), wide, high);
      if (screen === 'paused') drawKeyCard(pen, wide, high);
    }
  };
}

/** The goal moves down out of the way while the hook is up. */
function drawReadoutsBelow(pen, state, wide, high, hook) {
  drawReadouts(pen, state, wide, high, hook ? 160 : 0);
}
