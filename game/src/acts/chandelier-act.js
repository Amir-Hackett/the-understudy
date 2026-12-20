// Act three. Call the crowd under the chandelier with the gramophone, run round to the winch, and let it go.
import { fillTheHouse } from '../extras/come-on.js';
import { CROWD_WANTED, crowdBeneath } from '../machines/chandelier.js';

const CROWD_SENT = 5;

export const chandelierAct = {
  title: 'THE CHANDELIER',
  aim: 'BRING THE CROWD UNDER IT, AND BRING IT DOWN.',
  begin: (state) => fillTheHouse(state, CROWD_SENT),
  goal(state) {
    if (state.chandelier) return null;
    if (!state.keys.includes('gallerykey')) return { text: 'FIND THE GALLERY KEY IN THE CHORUS ROOM', room: 'dressing3', item: 'gallerykey' };
    if (crowdBeneath(state).length < CROWD_WANTED && state.gramophone < state.t) return { text: 'WIND THE GRAMOPHONE IN THE AUDITORIUM', room: 'auditorium', machine: 'gramophone' };
    const beneath = crowdBeneath(state).length;
    return { text: `${beneath < CROWD_WANTED ? `WAIT FOR ${CROWD_WANTED} OF THEM` : `${beneath} ARE UNDER IT`}. THE WINCH IS BEHIND THE BOXES`, room: 'boxcorridor', machine: 'winch' };
  },
  end(state) {
    state.doors.proscenium.shut = true;
    state.doors.passdoor.bolted = false;
    state.cues.push({ type: 'iron', down: true });
  },
};
