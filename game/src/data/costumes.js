// The five costumes that kept performing: how each one moves, what puts it down, and what the Understudy gains by
// putting it on.

export const COSTUMES = {
  gown: { name: 'THE GOWN', shots: 2, speed: 0.75, half: 0.72, sight: 8, notice: 1.2, gives: 'WIDE SKIRTS: IT REACHES FURTHER' },
  soldier: { name: 'THE SOLDIER', shots: 4, speed: 0.9, half: 0.42, sight: 8, notice: 1, gives: 'A BREASTPLATE: THE FIRST SHOT IS WASTED' },
  dancer: { name: 'THE DANCER', shots: 2, speed: 0.6, half: 0.36, sight: 9, notice: 1.6, gives: 'DANCING SHOES: IT BREAKS INTO A RUN' },
  chorus: { name: 'THE CHORUS', shots: 1, speed: 0.6, half: 0.4, sight: 12, notice: 1, gives: 'A VOICE: IT CALLS THE OTHERS' },
  sheet: { name: 'THE DUST SHEET', shots: 2, speed: 0.95, half: 0.5, sight: 5, notice: 0.2, gives: 'A DUST SHEET: IT STANDS AS FURNITURE' },
};

export const COSTUME_KINDS = Object.keys(COSTUMES);
