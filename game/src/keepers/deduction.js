// Deduction bookkeeping: tally the kinds of change found so far. The
// keeper strip and accusation screen read this tally as evidence — the
// culprit's habit should tower over the rest by the twelfth find.

import { KEEPERS } from "../data/keepers.js";

export function tallyEvidence(diffs) {
  const tally = {};
  for (const keeper of KEEPERS) tally[keeper.habit] = 0;
  for (const diff of diffs) if (diff.found) tally[diff.type] = (tally[diff.type] || 0) + 1;
  return tally;
}

export function leadingKeeper(tally) {
  let best = null, bestCount = -1;
  for (const keeper of KEEPERS) {
    if ((tally[keeper.habit] || 0) > bestCount) {
      best = keeper; bestCount = tally[keeper.habit] || 0;
    }
  }
  return { keeper: best, count: bestCount };
}

export function evidenceLine(tally, foundCount) {
  if (foundCount === 0) return "No evidence yet — find a difference and the ledger will speak.";
  const { keeper, count } = leadingKeeper(tally);
  if (count >= 4) return `The pattern is loud: ${count} changes bear ${keeper.name}'s habit.`;
  if (count >= 2) return `${keeper.name}'s habit leads the ledger (${count}) — keep watching the kinds.`;
  return "One entry is not a pattern. Find more before you accuse.";
}
