// Everything that can be picked up, where it was left, and how many places it takes in the bag.

const left = (id, kind, room, x, z, count = 1) => ({ id, kind, room, x, z, count });

export const PLACES = { battery: 1, live: 1, blank: 1, bandage: 1, flash: 1, hook: 1, fuse: 2 };
export const STACK = { live: 6, blank: 6, battery: 1, bandage: 1, flash: 1, hook: 1, fuse: 1 };
export const WORDS = {
  torch: 'THE TORCH', book: 'THE PROMPT BOOK', gun: 'THE PROP REVOLVER', battery: 'A BATTERY', live: 'LIVE ROUNDS', blank: 'BLANKS',
  bandage: 'A BANDAGE', flash: 'A FLASH PAN', hook: 'A STAGE HOOK', fuse: 'A FUSE', cuesheet: 'THE CUE SHEET',
  housekey: 'THE HOUSE KEY', gallerykey: 'THE GALLERY KEY', flykey: 'THE FLY KEY',
};

export const PICKUPS = [
  left('torch', 'torch', 'cloakroom', 2.2, -0.4),
  left('book', 'book', 'boxoffice', 7.6, -1.4),
  left('gun', 'gun', 'boxoffice', 9.8, -2.9),
  left('housekey', 'housekey', 'boxoffice', 8.6, -1.2),
  left('fuse1', 'fuse', 'dressing2', 55, 3.2),
  left('fuse2', 'fuse', 'proproom', 25, 22.4),
  left('fuse3', 'fuse', 'traproom', 33, 2.2),
  left('gallerykey', 'gallerykey', 'dressing3', 52.6, 23.4),
  left('flykey', 'flykey', 'machinery', 21.4, 12.6),
  left('cuesheet', 'cuesheet', 'paintroom', 53.8, 11),
  left('bat1', 'battery', 'boxoffice', 10.8, 1.4),
  left('bat2', 'battery', 'greenroom', 53.6, 16.4),
  left('bat3', 'battery', 'machinery', 28.6, 2),
  left('bat4', 'battery', 'boxcorridor', 29, 19),
  left('bat5', 'battery', 'proproom', 28.8, 23.6),
  left('bat6', 'battery', 'paintroom', 48.4, 13),
  left('liv1', 'live', 'dressing1', 55, -2, 3),
  left('liv2', 'live', 'proproom', 23.2, 23.4, 3),
  left('liv3', 'live', 'traproom', 45, 16.6, 2),
  left('liv4', 'live', 'boxcorridor', 14.4, 21, 2),
  left('liv5', 'live', 'flyloft', 44.8, 8, 3),
  left('bla1', 'blank', 'scenedock', 33.4, 23.4, 3),
  left('bla2', 'blank', 'wardrobe', 50, 13.2, 2),
  left('ban1', 'bandage', 'greenroom', 50.4, 18.8),
  left('ban2', 'bandage', 'dressing1', 50, -5, 1),
  left('ban3', 'bandage', 'machinery', 19, 2, 1),
  left('ban4', 'bandage', 'boxoffice', 11.2, -0.6),
  left('ban5', 'bandage', 'paintroom', 55, 9.6),
  left('fla1', 'flash', 'scenedock', 44.6, 23.4),
  left('fla2', 'flash', 'auditorium', 30.6, 16.8),
  left('hoo1', 'hook', 'corridor', 46.6, -5, 1),
  left('hoo2', 'hook', 'flyloft', 38, 16.2),
  left('hoo3', 'hook', 'foyer', 1, 16.6),
];
