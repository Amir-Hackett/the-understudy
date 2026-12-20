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
import { INK, write } from './ink.js';

const PAGE = { wide: 1280, high: 800 };
const HOOK_SHOWS = 7;

function slats(pen, wide, high) {
  pen.fillStyle = INK.black;
  for (let x = -20; x < wide; x += 190) pen.fillRect(x, 0, 92, high);
  pen.fillRect(0, 0, wide, high * 0.14);
  pen.fillRect(0, high * 0.84, wide, high * 0.16);
  write(pen, 'HIDDEN. E TO CLIMB OUT', wide / 2, high * 0.93, { size: 30, align: 'center', color: INK.bone });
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
      if (state.player.hiding) slats(pen, wide, high);
      drawAim(pen, state, wide, high);
      const hook = view.meeting || state.t - state.actAt < HOOK_SHOWS || screen === 'paused';
      if (hook) drawHook(pen, wide);
      pen.save();
      if (hook) pen.translate(0, 160);
      view.prompter.draw(pen, wide);
      pen.restore();
      if (!state.player.hiding) drawReadoutsBelow(pen, state, wide, high, hook);
      if (view.ways && screen !== 'paused') drawWaysPast(pen, view.ways, wide, high);
      drawHand(pen, state, view.ways || state.player.hiding ? null : atHand(state), wide, high);
      if (screen === 'paused') write(pen, 'INTERVAL. CLICK TO GO ON', wide - 32, high - 40, { size: 52, align: 'right', color: INK.bone, edge: INK.black });
    }
  };
}

/** The goal moves down out of the way while the hook is up. */
function drawReadoutsBelow(pen, state, wide, high, hook) {
  drawReadouts(pen, state, wide, high, hook ? 160 : 0);
}
