// Little ink drawings for the cut-open house: what each room is known by, as shapes alone.

const poly = (pen, points) => {
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.fill();
};
const box = (pen, x, y, w, h) => pen.fillRect(x, y, w, h);

function stairs(pen, w, h, flip) {
  const n = 7;
  for (let i = 0; i < n; i += 1) {
    const x = flip ? w - ((i + 1) * w) / n : (i * w) / n;
    box(pen, x, h - ((i + 1) * h * 0.86) / n, w / n + 0.5, ((i + 1) * h * 0.86) / n);
  }
}

const DRAW = {
  auditorium(pen, w, h) {
    for (let r = 0; r < 4; r += 1) for (let i = 0; i < 6; i += 1) box(pen, w * (0.08 + i * 0.125) + r * w * 0.02, h * (0.66 + r * 0.085), w * 0.09, h * 0.06);
    poly(pen, [[w * 0.62, h * 0.24], [w * 0.92, h * 0.24], [w * 0.84, h * 0.36], [w * 0.7, h * 0.36]]);
    box(pen, w * 0.765, 0, w * 0.015, h * 0.24);
  },
  stage(pen, w, h) {
    box(pen, 0, h * 0.86, w, h * 0.14);
    for (const x of [0, 0.9]) poly(pen, [[w * x, 0], [w * (x + 0.1), 0], [w * (x + (x ? 0.1 : 0.05)), h * 0.86], [w * (x + (x ? 0.05 : 0)), h * 0.86]]);
    for (const x of [0.3, 0.5, 0.7]) poly(pen, [[w * (x - 0.07), h * 0.86], [w * (x + 0.07), h * 0.86], [w * x, h * 0.4]]);
  },
  foyer(pen, w, h) {
    for (const x of [0.14, 0.48, 0.8]) box(pen, w * x, h * 0.12, w * 0.07, h * 0.88);
    box(pen, 0, h * 0.1, w, h * 0.06);
  },
  corridor(pen, w, h) {
    for (let i = 0; i < 5; i += 1) box(pen, w * (0.06 + i * 0.2), h * 0.34, w * 0.08, h * 0.66);
  },
  flyloft(pen, w, h) {
    for (let i = 0; i < 11; i += 1) box(pen, w * (0.05 + i * 0.09), 0, 1.6, h * (i % 3 ? 0.62 : 0.8));
    box(pen, 0, h * 0.8, w, h * 0.05);
  },
  machinery(pen, w, h) {
    for (const x of [0.3, 0.68]) {
      pen.beginPath();
      pen.arc(w * x, h * 0.6, h * 0.27, 0, 7);
      pen.fill();
      box(pen, w * x - h * 0.08, 0, h * 0.16, h * 0.5);
    }
  },
  traproom(pen, w, h) {
    for (const x of [0.2, 0.5, 0.8]) box(pen, w * x, 0, w * 0.035, h);
    box(pen, w * 0.55, h * 0.45, w * 0.2, h * 0.08);
  },
  wardrobe(pen, w, h) {
    box(pen, w * 0.08, h * 0.26, w * 0.84, h * 0.04);
    for (let i = 0; i < 7; i += 1) poly(pen, [[w * (0.14 + i * 0.115), h * 0.3], [w * (0.19 + i * 0.115), h * 0.86], [w * (0.09 + i * 0.115), h * 0.86]]);
  },
  boxoffice(pen, w, h) {
    box(pen, w * 0.15, h * 0.62, w * 0.7, h * 0.38);
    poly(pen, [[w * 0.5, h * 0.2], [w * 0.64, h * 0.44], [w * 0.36, h * 0.44]]);
  },
  greenroom(pen, w, h) {
    box(pen, w * 0.12, h * 0.7, w * 0.5, h * 0.3);
    box(pen, w * 0.12, h * 0.52, w * 0.5, h * 0.14);
    poly(pen, [[w * 0.78, h * 0.3], [w * 0.9, h * 0.5], [w * 0.66, h * 0.5]]);
  },
  boxcorridor(pen, w, h) {
    for (let i = 0; i < 4; i += 1) {
      pen.beginPath();
      pen.arc(w * (0.15 + i * 0.235), h * 0.5, w * 0.07, Math.PI, 0);
      pen.fill();
      box(pen, w * (0.08 + i * 0.235), h * 0.5, w * 0.14, h * 0.5);
    }
  },
  paintroom(pen, w, h) {
    for (const x of [0.12, 0.42, 0.7]) box(pen, w * x, h * 0.22, w * 0.2, h * 0.5);
  },
  scenedock(pen, w, h) {
    for (const x of [0.14, 0.34, 0.54]) poly(pen, [[w * x, h], [w * (x + 0.3), h], [w * (x + 0.15), h * 0.28]]);
  },
  proproom(pen, w, h) {
    for (let i = 0; i < 3; i += 1) box(pen, w * 0.1, h * (0.3 + i * 0.22), w * 0.8, h * 0.05);
    for (let i = 0; i < 6; i += 1) box(pen, w * (0.14 + (i % 3) * 0.26), h * (0.19 + Math.floor(i / 3) * 0.22), w * 0.13, h * 0.11);
  },
  cloakroom(pen, w, h) {
    for (let i = 0; i < 4; i += 1) poly(pen, [[w * (0.2 + i * 0.2), h * 0.3], [w * (0.28 + i * 0.2), h * 0.8], [w * (0.12 + i * 0.2), h * 0.8]]);
  },
  grandstair: (pen, w, h) => stairs(pen, w, h, false),
  flystair: (pen, w, h) => stairs(pen, w, h, false),
  backstair: (pen, w, h) => stairs(pen, w, h, false),
  underpass: (pen, w, h) => stairs(pen, w, h, true),
  ironstair: (pen, w, h) => {
    for (let i = 0; i < 8; i += 1) box(pen, i % 2 ? w * 0.1 : w * 0.45, h * (0.1 + i * 0.115), w * 0.45, h * 0.025);
  },
};

/** A mirror over a table: the three dressing rooms, which have no drawing of their own. */
const table = (pen, w, h) => {
  box(pen, w * 0.14, h * 0.66, w * 0.5, h * 0.06);
  box(pen, w * 0.18, h * 0.66, w * 0.05, h * 0.34);
  box(pen, w * 0.55, h * 0.66, w * 0.05, h * 0.34);
  box(pen, w * 0.22, h * 0.22, w * 0.34, h * 0.4);
};

export function drawInside(pen, id, x, y, w, h, color) {
  pen.save();
  pen.translate(x, y);
  pen.beginPath();
  pen.rect(0, 0, w, h);
  pen.clip();
  pen.fillStyle = color;
  (DRAW[id] ?? table)(pen, w, h);
  pen.restore();
}
