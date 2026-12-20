// Keyboard and mouse, turned into what the show understands. Nothing is smoothed: you turn and stop when you say so.
// Creeping is C and never Ctrl, which together with W would shut the tab.
import { clamp } from '../base/measure.js';

const LOOK = 0.0023;
const KEY_TURN = 2.3;
const PITCH = 0.7;

const PRESSES = { KeyE: 'use', KeyF: 'torch', KeyQ: 'beam', KeyR: 'swap', KeyG: 'flash', KeyB: 'bandage', KeyT: 'battery', KeyV: 'whistle', KeyH: 'hook', Space: 'struggle' };

export function listen(target) {
  const down = new Set();
  let press = {};
  let taps = [];
  let yaw = 0;
  let pitch = 0;
  let aim = false;

  window.addEventListener('keydown', (event) => {
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    down.add(event.code);
    taps.push(event.code);
    if (PRESSES[event.code]) press[PRESSES[event.code]] = true;
    if (event.code.startsWith('Digit')) press.leave = Number(event.code[5]);
  });
  window.addEventListener('keyup', (event) => down.delete(event.code));
  window.addEventListener('blur', () => {
    down.clear();
    aim = false;
  });
  window.addEventListener('mousemove', (event) => {
    yaw += event.movementX * LOOK;
    pitch = clamp(pitch - event.movementY * LOOK, -PITCH, PITCH);
  });
  target.addEventListener('mousedown', (event) => {
    taps.push(event.button === 2 ? 'Right' : 'Click');
    if (event.button === 2) aim = true;
    else if (event.button === 0) press.fire = true;
  });
  window.addEventListener('mouseup', (event) => { if (event.button === 2) aim = false; });
  target.addEventListener('contextmenu', (event) => event.preventDefault());
  target.addEventListener('wheel', () => { press.beam = true; }, { passive: true });

  const held = (...codes) => (codes.some((code) => down.has(code)) ? 1 : 0);
  return {
    face(newYaw, newPitch = 0) {
      yaw = newYaw;
      pitch = newPitch;
    },
    /** Keys and clicks since last asked, in order. */
    taps() {
      const list = taps;
      taps = [];
      return list;
    },
    forget: () => { press = {}; },
    read(dt) {
      yaw += (held('ArrowRight') - held('ArrowLeft')) * KEY_TURN * dt;
      pitch = clamp(pitch + (held('ArrowUp') - held('ArrowDown')) * dt, -PITCH, PITCH);
      const now = { forward: held('KeyW') - held('KeyS'), side: held('KeyD') - held('KeyA'), yaw, pitch, run: Boolean(held('ShiftLeft', 'ShiftRight')), crouch: Boolean(held('KeyC')), aim: aim || Boolean(held('KeyX')), press };
      press = {};
      return now;
    },
  };
}
