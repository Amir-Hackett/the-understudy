// The show is saved at a kettle, in this browser only. Storage can be off; then there is simply nothing to go back to.

const SHELF = 'understudy.show';

export function saveShow(state) {
  try {
    window.localStorage.setItem(SHELF, JSON.stringify({ ...state, cues: [], noises: [] }));
    return true;
  } catch {
    return false;
  }
}

export function savedShow() {
  try {
    const text = window.localStorage.getItem(SHELF);
    const show = text ? JSON.parse(text) : null;
    return show?.phase === 'play' ? show : null;
  } catch {
    return null;
  }
}
