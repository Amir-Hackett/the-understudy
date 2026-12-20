// The working parts of the house: what a hand can wind, pull or set.

const machine = (id, kind, room, x, z, turn, name, more = {}) => ({ id, kind, room, x, z, turn, name, ...more });

export const MACHINES = [
  machine('board', 'board', 'stage', 45.7, 9, 3, 'THE LIGHTING BOARD'),
  machine('gramophone', 'gramophone', 'auditorium', 27.6, 9, 3, 'THE GRAMOPHONE'),
  machine('winch', 'winch', 'boxcorridor', 22, 18.5, 0, 'THE CHANDELIER WINCH'),
  machine('arbor1', 'arbor', 'flyloft', 36, 17.3, 2, 'THE FIRST COUNTERWEIGHT', { slot: 0 }),
  machine('arbor2', 'arbor', 'flyloft', 33.2, 8.4, 1, 'THE SECOND COUNTERWEIGHT', { slot: 1 }),
  machine('arbor3', 'arbor', 'flyloft', 42, 0.7, 0, 'THE THIRD COUNTERWEIGHT', { slot: 2 }),
  machine('leverleft', 'lever', 'stage', 45.5, 12.6, 3, 'THE SANDBAG LINE', { mark: 'markleft', weapon: 'sandbag' }),
  machine('levertrap', 'lever', 'stage', 45.5, 15.6, 3, 'THE TRAP LEVER', { mark: 'marktrap', weapon: 'trapdoor' }),
  machine('leverright', 'lever', 'stage', 45.5, 2.4, 3, 'THE IRON LINE', { mark: 'markright', weapon: 'iron' }),
  machine('corridorbag', 'rope', 'corridor', 46.4, 19.2, 1, 'THE SANDBAG ROPE', { drop: { x: 47.5, z: 15.6 } }),
];

export const MACHINE = Object.fromEntries(MACHINES.map((m) => [m.id, m]));

/** The floor the chandelier falls on. */
export const CHANDELIER = { room: 'auditorium', x: 27.6, z: 9, reach: 3.6 };
