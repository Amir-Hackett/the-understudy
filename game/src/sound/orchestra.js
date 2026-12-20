// Opens the sound on the first key or click, and lets M put the music out without touching anything you need to hear.
import { holdSound, openSound } from './instruments.js';
import { playCloth, playCue } from './effects.js';
import { makeMusic } from './music.js';

export function makeOrchestra() {
  const playMusic = makeMusic();
  let open = false;
  let music = true;
  const start = () => { open = Boolean(openSound()); };
  window.addEventListener('keydown', (event) => {
    start();
    if (event.code === 'KeyM' && !event.repeat) music = !music;
  });
  window.addEventListener('mousedown', start);
  document.addEventListener('visibilitychange', () => holdSound(document.hidden));
  return {
    hear(cue, state) {
      if (open) playCue(cue, state);
    },
    frame(view, dt) {
      if (!open) return;
      if (view.screen === 'play') playCloth(view.state);
      if (music) playMusic(view, dt);
    },
  };
}
