// The running of the house: which screen is up, what the keys do on it, and the fixed beat the show is played at.
import { BILLINGS, MEMORIES } from '../data/billings.js';
import { waysPast } from '../player/ways-past.js';
import { meet, meeting, newMeetings, pace } from '../player/first-meeting.js';
import { followShoulder, newCamera } from '../render/shoulder-camera.js';
import { makePrompter } from '../ui/prompter.js';
import { accountOf } from './account.js';
import { makeMoments } from './keep-moments.js';
import { newShow } from './new-show.js';
import { savedShow, saveShow } from './save-show.js';
import { stepShow, STEP } from './step.js';

const LONGEST_FRAME = 0.1;
/** After the first meeting the choices come up only when a costume is this close. */
const CLOSE = 4.2;
const around = (n, length) => (n + length) % length;

export function openHouse({ controls, sound }) {
  const moments = makeMoments();
  const view = { screen: 'title', state: newShow({}), choice: { billing: 1, memory: 0 }, hasSave: Boolean(savedShow()), prompter: makePrompter(), camera: newCamera(), ways: null, meeting: false, account: null };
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

  const again = () => raise(newShow({ billing: view.state.billing, memory: view.state.memoryId, seed: view.state.seed + 1 }));
  const start = () => raise(newShow({ billing: BILLINGS[view.choice.billing].id, memory: MEMORIES[view.choice.memory].id, seed: Math.floor(performance.now() * 7) % 100000 }));
  const flip = (screen) => { view.screen = view.screen === screen ? 'play' : screen; };

  const KEYS = {
    title: {
      Enter: start, Click: start,
      ArrowLeft: () => { view.choice.billing = around(view.choice.billing - 1, BILLINGS.length); },
      ArrowRight: () => { view.choice.billing = around(view.choice.billing + 1, BILLINGS.length); },
      ArrowUp: () => { view.choice.memory = around(view.choice.memory - 1, MEMORIES.length); },
      ArrowDown: () => { view.choice.memory = around(view.choice.memory + 1, MEMORIES.length); },
      KeyL: () => { const saved = savedShow(); if (saved) raise(saved); },
    },
    play: { Tab: () => flip('book'), KeyN: () => flip('house'), Escape: () => flip('paused'), KeyP: () => flip('paused') },
    book: { Tab: () => flip('book'), KeyN: () => flip('house'), Escape: () => flip('book') },
    house: { KeyN: () => flip('house'), Tab: () => flip('book'), Escape: () => flip('house') },
    paused: { Click: () => flip('paused'), KeyP: () => flip('paused'), Enter: () => flip('paused') },
    dead: { Enter: again, Click: again, KeyR: again },
    escaped: { Enter: () => { view.screen = 'title'; }, Click: () => { view.screen = 'title'; } },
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
    showReplay(play, screen, firstMeeting = false) {
      moments.clear();
      view.prompter.clear();
      const { state, mind } = play((s, dt) => {
        afterStep(s, dt);
        followShoulder(view.camera, s, dt);
      });
      const found = state.phase === 'play' ? waysPast(state) : null;
      const ways = found && (firstMeeting || found.gap < CLOSE) ? found : null;
      Object.assign(view, { state, ways, meeting: firstMeeting, screen: screen ?? (state.phase === 'play' ? 'play' : view.screen) });
      controls.face(state.player.yaw, state.player.pitch);
      return mind;
    },
    frame(dt) {
      clock += dt;
      for (const tap of controls.taps()) KEYS[view.screen][tap]?.();
      if (view.screen === 'play') {
        stepAll(dt);
        if (view.screen === 'play') {
          const ways = waysPast(view.state);
          meet(meetings, view.state, ways, clock);
          view.ways = ways && (ways.gap < CLOSE || meeting(meetings, clock)) ? ways : null;
        }
      } else controls.forget();
      view.meeting = meeting(meetings, clock);
      followShoulder(view.camera, view.state, dt);
    },
  };
}
