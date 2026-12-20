// Opens the house: one canvas for the picture, one for the print over it, and a frame each time the screen asks.
import { openHouse } from './show/performance.js';
import { TOTALS } from './data/totals.js';
import { accountOf } from './show/account.js';
import { REPLAYS, playTo } from './rehearsal/replays.js';
import { listen } from './player/controls.js';
import { openGl } from './render/canvas-gl.js';
import { makePress } from './render/press.js';
import { makeOverlay } from './ui/overlay.js';
import { makeOrchestra } from './sound/orchestra.js';

const picture = document.getElementById('picture');
const print = document.getElementById('print');
const asked = new URLSearchParams(window.location.search);
const sharpness = Number(asked.get('sharp')) || Math.min(2, window.devicePixelRatio || 1);
picture.setAttribute('aria-label', `The Understudy: a survival horror game in a closed opera house of ${TOTALS.rooms} rooms and ${TOTALS.hideouts} hiding places, against something that can learn ${TOTALS.habits} of your habits.`);

const gl = openGl(picture);
if (!gl) document.getElementById('status').textContent = 'This game needs WebGL 2.';
else run();

function run() {
  const press = makePress(gl);
  const overlay = makeOverlay(print);
  const controls = listen(document.body);
  const sound = makeOrchestra();
  const house = openHouse({ controls, sound, accountOf });
  const { view } = house;
  window.theShow = Object.assign(house, { paint, playTo });

  function paint() {
    const wide = Math.round(window.innerWidth * sharpness);
    const high = Math.round(window.innerHeight * sharpness);
    if (picture.width !== wide || picture.height !== high) Object.assign(picture, { width: wide, height: high });
    if (!['dead', 'escaped', 'house'].includes(view.screen)) press(view.state, view.camera, wide, high);
    overlay(view, wide, high);
  }

  const replay = REPLAYS[asked.get('replay')];
  if (replay) {
    house.showReplay((eachStep) => playTo(replay, eachStep), replay.screen);
    paint();
    window.replayReady = true;
    return;
  }
  let last = performance.now();
  document.body.addEventListener('click', () => {
    if (view.screen === 'play') picture.requestPointerLock?.()?.catch?.(() => {}); // a browser may refuse; the arrow keys still turn you
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && view.screen === 'play') view.screen = 'paused';
  });
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    last = now;
    house.frame(dt);
    sound.frame(view, dt);
    paint();
  });
}
