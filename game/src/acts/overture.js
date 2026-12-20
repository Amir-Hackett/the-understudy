// Act one. The doors lock, the house is dark, and the torch is in the cloakroom.
import { takePerch } from '../hunter/watch-from-afar.js';

export const overture = {
  title: 'OVERTURE',
  aim: 'FIND THE TORCH. REACH THE BOX OFFICE.',
  begin: takePerch,
  goal(state) {
    if (!state.hasTorch) return { text: 'FIND THE TORCH IN THE CLOAKROOM', room: 'cloakroom', item: 'torch' };
    for (const [has, item, name] of [[state.hasBook, 'book', 'THE PROMPT BOOK'], [state.hasGun, 'gun', 'THE PROP REVOLVER'], [state.keys.includes('housekey'), 'housekey', 'THE HOUSE KEY']]) {
      if (!has) return { text: `BOX OFFICE: TAKE ${name}`, room: 'boxoffice', item };
    }
    return null;
  },
};
