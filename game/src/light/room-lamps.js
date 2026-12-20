// The small lights of the house: exit lamps, footlights, a lamp in each safe room. Mending the board wakes more.
// `red` light belongs to the stage.

const lamp = (room, x, y, z, reach, strength, more = {}) => ({ room, x, y, z, reach, strength, red: 0, power: false, ...more });

export const LAMPS = [
  lamp('foyer', 0.6, 3.2, 11, 9, 0.75),
  lamp('foyer', 8, 4.6, 11, 11, 0.5, { power: true }),
  lamp('cloakroom', 2.2, 2.5, -0.4, 4.5, 0.6),
  lamp('boxoffice', 8.4, 2.2, -2.2, 7, 1.15),
  lamp('grandstair', 11, 6.6, 20, 9, 0.6),
  lamp('auditorium', 31.4, 0.5, 5, 13, 1.1, { red: 1 }),
  lamp('auditorium', 31.4, 0.5, 13, 13, 1.1, { red: 1 }),
  lamp('auditorium', 27.6, 7, 9, 12, 0.7, { power: true }),
  lamp('stage', 33.4, 0.4, 9, 9, 0.9, { red: 1 }),
  lamp('stage', 44.6, 3.2, 9, 8, 0.6, { power: true }),
  lamp('corridor', 47.5, 2.9, 22.6, 6, 0.8),
  lamp('corridor', 47.5, 2.9, -5, 5, 0.65, { power: true }),
  lamp('scenedock', 39, 3.3, 22, 7, 0.45, { power: true }),
  lamp('proproom', 26.6, 2.4, 21.4, 5, 0.5),
  lamp('dressing1', 52, 1.5, -5.3, 4.5, 0.6),
  lamp('dressing2', 51.4, 1.5, 5.3, 4.5, 0.6, { power: true }),
  lamp('wardrobe', 49.8, 2.6, 13, 5, 0.45),
  lamp('greenroom', 52.4, 1.9, 17.2, 7, 1.15),
  lamp('dressing3', 53, 1.5, 25.2, 4.5, 0.6),
  lamp('traproom', 38, -1.2, 14, 7, 0.45),
  lamp('machinery', 28, -1.4, 7, 6, 0.6, { red: 1 }),
  lamp('underpass', 27, -1.8, -2, 5, 0.5),
  lamp('boxcorridor', 30.6, 6.3, 20, 6, 0.6),
  lamp('flystair', 44.6, 10.4, 20, 6, 0.5),
  lamp('flyloft', 45, 10.6, 13, 8, 0.6),
  lamp('paintroom', 51, 10.6, 12, 7, 0.6),
  lamp('ironstair', 57.5, 2.6, -4.6, 5, 0.5),
];

export const burning = (state, light) => !light.power || state.power;

/** 0 in a dark room, up to 1 under a good lamp. */
export function roomGlow(state, room) {
  let sum = 0;
  for (const light of LAMPS) if (light.room === room && burning(state, light)) sum += light.strength * 0.4;
  return Math.min(1, sum * state.lamps);
}
