// The running of the house: which screen is up, what the keys do on it, and the fixed beat the show is played at.
import { stepShow, STEP } from './step.js';
import { newShow } from './new-show.js';
import { BILLINGS, MEMORIES } from '../data/billings.js';
import { waysPast } from '../player/ways-past.js';
import { meet, meeting, newMeetings, pace } from '../player/first-meeting.js';
import { makeMoments } from './keep-moments.js';
import { savedShow, saveShow } from './save-show.js';
import { followShoulder, newCamera } from '../render/shoulder-camera.js';
import { makePrompter } from '../ui/prompter.js';
import { faceTheRoom } from '../player/face-the-room.js';

const LONGEST_FRAME = 0.1;
const AIM_REMINDER = 3;
/** After the first meeting the choices come up only when a costume is this close. */
const CLOSE = 4.2;
const around = (n, length) => (n + length) % length;

/** What the title hangs in front of: the foyer as you find it, with a torch held on the first empty gown. */
function behindTheTitle() {
  const state = newShow({});
  const gown = state.extras.find((e) => e.kind === 'gown');
  Object.assign(state, { hasTorch: true });
  Object.assign(state.player, { x: gown.x - 4, z: gown.z - 1.1, yaw: -0.12, torch: true, wide: true, battery: 1 });
  return state;
}

export function openHouse({ controls, sound, accountOf }) {
  const moments = makeMoments();
  const view = { screen: 'title', state: behindTheTitle(), choice: { billing: 1, memory: 0 }, hasSave: Boolean(savedShow()), prompter: makePrompter(), camera: newCamera(), ways: null, meeting: false, account: null };
  let meetings = newMeetings();
  let owed = 0;
  let clock = 0;

  function raise(state) {
    moments.clear();
    view.prompter.clear();
    meetings = newMeetings();
    Object.assign(view, { state, screen: 'play', ways: null, account: null });
    controls.face(state.player.yaw, 0);
    controls.forget();
  }

  function afterStep(state, dt) {
    moments.keep(state, dt);
    view.prompter.turn(state.t);
    for (const cue of state.cues) {
      view.prompter.hear(cue);
      sound.hear(cue, state);
      if (cue.type === 'save') view.hasSave = saveShow(state) || view.hasSave;
      if (cue.type === 'cameout') controls.face(state.player.yaw, 0);
    }
    if (state.phase === 'dead') Object.assign(view, { screen: 'dead', account: accountOf(state, moments) });
    if (state.phase === 'escaped') view.screen = 'escaped';
  }

  /** What stands in the way, whether it is the first time, and whether the choices come up. */
  function lookAhead(state) {
    const ways = waysPast(state);
    meet(meetings, state, ways, clock);
    view.ways = ways && (ways.gap < CLOSE || meeting(meetings, clock)) ? ways : null;
  }

  const again = () => raise(newShow({ billing: view.state.billing, memory: view.state.memoryId, seed: view.state.seed + 1 }));
  const start = () => raise(newShow({ billing: BILLINGS[view.choice.billing].id, memory: MEMORIES[view.choice.memory].id, seed: Math.floor(performance.now() * 7) % 100000 }));
  const flip = (screen) => { view.screen = view.screen === screen ? 'play' : screen; };
  let remindedAt = -9;
  /** A click with the revolver lowered fires nothing; say once more how it is raised. */
  function remindToAim() {
    const { state } = view;
    if (!state.hasGun || state.player.aiming || state.player.hiding || clock - remindedAt < AIM_REMINDER) return;
    remindedAt = clock;
    view.prompter.hear({ type: 'aim' });
  }
  const leaveTheStreet = () => {
    view.state = behindTheTitle();
    view.screen = 'title';
  };

  const KEYS = {
    title: {
      Enter: start, Click: start,
      ArrowLeft: () => { view.choice.billing = around(view.choice.billing - 1, BILLINGS.length); },
      ArrowRight: () => { view.choice.billing = around(view.choice.billing + 1, BILLINGS.length); },
      ArrowUp: () => { view.choice.memory = around(view.choice.memory - 1, MEMORIES.length); },
      ArrowDown: () => { view.choice.memory = around(view.choice.memory + 1, MEMORIES.length); },
      KeyL: () => {
        const saved = savedShow();
        if (!saved) return;
        faceTheRoom(saved);
        raise(saved);
      },
    },
    play: { Click: remindToAim, Tab: () => flip('book'), KeyN: () => flip('house'), Escape: () => flip('paused'), KeyP: () => flip('paused') },
    book: { Tab: () => flip('book'), KeyN: () => flip('house'), Escape: () => flip('book') },
    house: { KeyN: () => flip('house'), Tab: () => flip('book'), Escape: () => flip('house') },
    paused: { Click: () => flip('paused'), KeyP: () => flip('paused'), Enter: () => flip('paused') },
    dead: { Enter: again, Click: again, KeyR: again },
    escaped: { Enter: leaveTheStreet, Click: leaveTheStreet },
  };

  function stepAll(dt) {
    owed += Math.min(dt, LONGEST_FRAME) * pace(meetings, clock);
    while (owed >= STEP && view.screen === 'play') {
      owed -= STEP;
      stepShow(view.state, controls.read(STEP), STEP);
      afterStep(view.state, STEP);
    }
    if (view.screen !== 'play') owed = 0;
  }

  return {
    view,
    raise,
    /** Carries on from a show the test player has played, with everything a person's show would have kept. */
    showReplay(play, screen) {
      moments.clear();
      view.prompter.clear();
      meetings = newMeetings();
      clock = 0;
      const { state, mind } = play((s, dt) => {
        clock += dt / pace(meetings, clock);
        afterStep(s, dt);
        followShoulder(view.camera, s, dt);
        if (s.phase === 'play') lookAhead(s);
      });
      Object.assign(view, { state, meeting: meeting(meetings, clock), screen: screen ?? (state.phase === 'play' ? 'play' : view.screen) });
      controls.face(state.player.yaw, state.player.pitch);
      return mind;
    },
    frame(dt) {
      clock += dt;
      for (const tap of controls.taps()) KEYS[view.screen][tap]?.();
      if (view.screen === 'play') {
        stepAll(dt);
        if (view.screen === 'play') lookAhead(view.state);
      } else controls.forget();
      view.meeting = meeting(meetings, clock);
      followShoulder(view.camera, view.state, dt);
    },
  };
}
