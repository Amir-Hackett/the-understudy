// The kettle in a safe room: once an act it mends you a little, and the show is saved.

const WARMTH = 30;

export function restAtStove(state) {
  if (state.rested !== state.act) {
    state.rested = state.act;
    state.player.health = Math.min(100, state.player.health + WARMTH);
    state.cues.push({ type: 'kettle' });
  }
  state.cues.push({ type: 'save' });
}
