// One sheet among the covered furniture is not furniture. It moves only after you have walked past it.
import { far, turnGap, yawTo } from '../base/measure.js';
import { canSee } from '../rooms/line-of-sight.js';

const CLOSE = 3.6;

export function youWalkedPast(state, extra) {
  const { player } = state;
  if (player.hiding || player.room !== extra.room) return false;
  const gap = far(extra, player);
  if (gap < 1.9) extra.passed = true;
  if (!extra.passed || gap > CLOSE || gap < 1.2) return false;
  const behind = Math.abs(turnGap(player.yaw, yawTo(player, extra))) > 1.7;
  return behind && canSee(state, extra, player, CLOSE);
}
