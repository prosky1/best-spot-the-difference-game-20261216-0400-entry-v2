// Chooses the twelve differences for a chart. The culprit keeper's habit
// dominates (7 of 12) so deduction is possible but never trivial; the
// other five are spread across rival habits. Differences are spaced
// apart, spread over sky/buildings/quay/sea, and two are tide-gated so
// the gauge is part of the hunt, not decoration.

import { ADDABLE_KINDS } from "./itemFactory.js";
import { narrate } from "./narration.js";

const RECOLOR_POOL = ["#c0392b", "#2471a3", "#1e8449", "#b7950b", "#7d3c98", "#ca6f1e", "#148f77", "#e74c3c", "#f39c12", "#2ecc71", "#3498db", "#e91e63"];

function mutate(rng, item, type, tier) {
  const after = { ...item };
  const diff = { type, item, before: null, after: null, dx: 0, mutated: after };
  if (type === "vanish") { diff.mutated = null; }
  else if (type === "shift") {
    diff.dx = (tier === 2 ? rng.int(16, 24) : rng.int(24, 38)) * (rng.chance(0.5) ? 1 : -1);
    after.x = Math.max(26, Math.min(534, item.x + diff.dx));
    if (Math.abs(after.x - item.x) < 14) after.x = Math.max(26, Math.min(534, item.x - diff.dx));
    diff.dx = after.x - item.x;
  } else if (type === "rotate") {
    after.rot = item.rot + (tier === 2 ? 0.38 : 0.62) * (rng.chance(0.5) ? 1 : -1);
  } else if (type === "count") {
    diff.before = item.count;
    diff.after = item.count + (item.count > 3 && rng.chance(0.5) ? -1 : 1) * (tier === 0 ? rng.int(1, 2) : 1);
    diff.after = Math.max(1, diff.after);
    if (diff.after === diff.before) diff.after = diff.before + 1;
    after.count = diff.after;
  } else if (type === "recolor") {
    diff.before = item.color;
    const pool = RECOLOR_POOL.filter((c) => c !== item.color);
    diff.after = rng.pick(pool);
    after.color = diff.after;
  }
  diff.x = item.x; diff.y = item.y;
  diff.radius = tier === 2 ? 30 : 34;
  diff.narration = narrate(diff);
  return diff;
}

function addDiff(rng, tier, taken) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const spec = rng.pick(ADDABLE_KINDS);
    const x = rng.int(60, 500);
    const y = spec.zone === "sky" ? rng.int(60, 130) : spec.zone === "sea" ? rng.int(350, 398) : spec.zone === "quay" ? 292 : rng.int(150, 220);
    if (taken.some((t) => Math.hypot(t.x - x, t.y - y) < 78)) continue;
    const item = {
      id: `added-${x}-${y}`, kind: spec.kind, x, y, s: 1, color: rng.pick(RECOLOR_POOL),
      color2: "#ecf0f1", count: spec.count ?? 1, rot: 0, label: spec.label,
      zone: spec.zone, tideGate: "any", floats: !!spec.floats, habits: ["add"], lit: true,
    };
    const diff = { type: "add", item, before: null, after: null, dx: 0, mutated: item, x, y, radius: tier === 2 ? 30 : 34 };
    diff.narration = narrate(diff);
    return diff;
  }
  return null;
}

export function buildDifferences(rng, items, culpritHabit, tier) {
  const habits = ["shift", "vanish", "add", "rotate", "count", "recolor"];
  const plan = [];
  for (let i = 0; i < 7; i++) plan.push(culpritHabit);
  const rivals = rng.shuffle(habits.filter((h) => h !== culpritHabit));
  for (let i = 0; i < 5; i++) plan.push(rivals[i % rivals.length]);
  const ordered = rng.shuffle(plan);

  const diffs = [];
  const usedItems = new Set();
  // Guarantee two tide-gated differences so the gauge always matters.
  const gated = rng.shuffle(items.filter((it) => it.tideGate !== "any"));
  const gatedPlan = gated.slice(0, 2);

  const tryAdd = (type, forcedItem = null) => {
    if (type === "add" && !forcedItem) {
      const d = addDiff(rng, tier, diffs);
      if (d) { diffs.push(d); return true; }
      return false;
    }
    const candidates = rng.shuffle(items.filter((it) =>
      !usedItems.has(it.id) && it.habits.includes(type) &&
      diffs.every((d) => Math.hypot(d.x - it.x, d.y - it.y) >= 72)));
    const chosen = forcedItem && !usedItems.has(forcedItem.id) ? forcedItem : candidates[0];
    if (!chosen) return false;
    usedItems.add(chosen.id);
    diffs.push(mutate(rng, chosen, type, tier));
    return true;
  };

  for (const g of gatedPlan) {
    const type = g.habits.includes(culpritHabit) ? culpritHabit : g.habits[0];
    const idx = ordered.indexOf(type);
    if (idx >= 0) ordered.splice(idx, 1);
    tryAdd(type, g);
  }
  for (const type of ordered) {
    if (diffs.length >= 12) break;
    if (!tryAdd(type)) {
      // Fall back to any habit with a free, well-spaced item.
      for (const alt of rng.shuffle(habits)) if (tryAdd(alt)) break;
    }
  }
  // Deterministic fill if spacing starved us (should not happen).
  let guard = 0;
  while (diffs.length < 12 && guard++ < 60) {
    for (const alt of habits) { if (diffs.length < 12) tryAdd(alt); }
  }
  diffs.forEach((d, i) => { d.n = i + 1; d.found = false; });
  return diffs.slice(0, 12);
}
