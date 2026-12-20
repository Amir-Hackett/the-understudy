// Where each empty costume performs, and from which act. `extra` ones only come on for a full house (the matinee).

const on = (kind, room, x, z, act, more = {}) => ({ kind, room, x, z, act, ...more });

export const CAST = [
  on('gown', 'foyer', 6.3, 11, 1),
  on('gown', 'corridor', 47.4, 12.5, 2),
  on('soldier', 'scenedock', 38, 21, 2),
  on('dancer', 'stage', 37, 5, 2),
  on('sheet', 'proproom', 29, 19.4, 2),
  on('soldier', 'traproom', 41, 15.4, 2),
  on('chorus', 'auditorium', 28, 4, 2),
  on('gown', 'auditorium', 20.4, 9, 3),
  on('soldier', 'auditorium', 29.6, 13, 3),
  on('dancer', 'auditorium', 14, 6, 3),
  on('gown', 'auditorium', 30, 9, 3),
  on('sheet', 'boxcorridor', 20, 20.6, 3),
  on('soldier', 'flyloft', 39, 9, 4),
  on('dancer', 'paintroom', 51, 14, 4),
  on('sheet', 'flyloft', 44, 5, 4),
  on('gown', 'foyer', 6.3, 12, 5),
  on('chorus', 'wardrobe', 54, 9, 2, { extra: true }),
  on('gown', 'dressing3', 52.6, 22.4, 2, { extra: true }),
  on('soldier', 'corridor', 47.5, 17.6, 3, { extra: true }),
  on('sheet', 'foyer', 2.6, 15.6, 3, { extra: true }),
  on('dancer', 'machinery', 27, 8, 2, { extra: true }),
];
