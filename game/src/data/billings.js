// Which performance tonight is, and what the Understudy has already seen when the doors lock.

export const BILLINGS = [
  { id: 'matinee', name: 'MATINEE', line: 'More light. A full house of Extras.', lamps: 1.7, full: true, pace: 0.9, drain: 0.75, taught: [] },
  { id: 'evening', name: 'EVENING', line: 'The house as it was left.', lamps: 1, full: false, pace: 1, drain: 1, taught: [] },
  {
    id: 'final', name: 'FINAL NIGHT', line: 'It already knows three things.', lamps: 0.8, full: false, pace: 1.08, drain: 1.1,
    taught: ['hide:linen', 'door:wing', 'fight:shot'],
  },
];

export const MEMORIES = [
  { id: 'nothing', name: 'IT KNOWS NOTHING', taught: [] },
  { id: 'places', name: 'IT KNOWS YOUR HIDING PLACES', taught: ['hide:linen', 'hide:robe1', 'hide:trunk2', 'hide:chest', 'hide:pitrail'] },
  { id: 'doors', name: 'IT KNOWS YOUR DOORS', taught: ['door:dock', 'door:under', 'stair:backstair', 'stair:grandstair'] },
  { id: 'tricks', name: 'IT KNOWS YOUR TRICKS', taught: ['fight:shot', 'fight:leg', 'fight:flash', 'light:beam'] },
];
