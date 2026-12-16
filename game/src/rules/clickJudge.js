// Click judging: a click in either panel is tested against every unfound
// difference at its current tide-adjusted position. Tide-gated entries
// clicked at the wrong water level answer with a stir, not a penalty —
// the game teaches the gauge instead of punishing curiosity.

import { gateSatisfied, itemScreenPos } from "../tide/tideRules.js";

export function judgeClick(chart, localX, localY, tide) {
  let gatedNear = null;
  for (const diff of chart.diffs) {
    if (diff.found) continue;
    const pos = itemScreenPos(diff.item, tide);
    const dist = Math.hypot(localX - pos.x, localY - pos.y);
    if (dist <= diff.radius) {
      if (gateSatisfied(diff.item, tide)) return { verdict: "found", diff };
      gatedNear = diff;
    }
  }
  if (gatedNear) return { verdict: "gated", diff: gatedNear };
  return { verdict: "wrong", diff: null };
}

export function nearestUnfound(chart, tide) {
  const open = chart.diffs.filter((d) => !d.found);
  if (!open.length) return null;
  // Prefer a difference visible at the current tide; hints narrow, they
  // do not point — but they never waste themselves on a hidden entry
  // without also telling you which way to move the gauge.
  const visible = open.filter((d) => gateSatisfied(d.item, tide));
  return (visible.length ? visible : open)[0];
}
