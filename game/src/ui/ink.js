// Pens, papers and type for everything printed over the picture.

export const INK = { black: '#070606', soot: '#2a2622', ash: '#8b8070', bone: '#efe4cf', red: '#c8141a', wine: '#58080c' };
export const HEAVY = 'Impact, Haettenschweiler, "Arial Narrow Bold", "Franklin Gothic Bold", sans-serif';
export const BOOKISH = '"Bodoni 72", Didot, "Bodoni MT", Georgia, serif';

/** Writes a line and returns its width. `fit` squeezes the size until the line is no wider than that. */
export function write(pen, text, x, y, { size = 24, color = INK.bone, face = HEAVY, align = 'left', fit = 0, space = 0, weight = '', edge = null } = {}) {
  let s = size;
  const set = () => {
    pen.font = `${weight} ${s}px ${face}`;
    pen.letterSpacing = `${space}px`;
  };
  set();
  while (fit && pen.measureText(text).width > fit && s > 8) {
    s -= 1;
    set();
  }
  pen.textAlign = align;
  pen.textBaseline = 'alphabetic';
  if (edge) {
    pen.strokeStyle = edge;
    pen.lineWidth = s * 0.16;
    pen.lineJoin = 'round';
    pen.strokeText(text, x, y);
  }
  pen.fillStyle = color;
  pen.fillText(text, x, y);
  const wide = pen.measureText(text).width;
  pen.letterSpacing = '0px';
  return wide;
}

/** Breaks a sentence into lines no wider than `wide`. */
export function wrap(pen, text, wide, size, face = HEAVY) {
  pen.font = `${size}px ${face}`;
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (pen.measureText(longer).width > wide && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

export function paper(pen, x, y, w, h, color = INK.bone, rule = INK.black) {
  pen.fillStyle = color;
  pen.fillRect(x, y, w, h);
  pen.strokeStyle = rule;
  pen.lineWidth = 2;
  pen.strokeRect(x + 6, y + 6, w - 12, h - 12);
}

export function bar(pen, x, y, w, h, part, color, back = INK.soot) {
  pen.fillStyle = back;
  pen.fillRect(x, y, w, h);
  pen.fillStyle = color;
  pen.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, part))), h);
}
