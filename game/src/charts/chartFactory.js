// Assembles a playable chart: harbour + tier + seed → items, culprit,
// twelve differences. The whole 24-chart campaign (288 differences) is
// generated deterministically at boot and fairness-audited before play.

import { makeRng, hashSeed } from "../core/rng.js";
import { HARBOURS, TOTAL_CHARTS } from "../data/harbours.js";
import { KEEPERS } from "../data/keepers.js";
import { buildItems } from "./itemFactory.js";
import { buildDifferences } from "./diffFactory.js";
import { auditCampaign } from "./fairness.js";

export function buildChart({ harbourIndex, tier, seed, name, id, index = 0, mode = "campaign" }) {
  const harbour = HARBOURS[harbourIndex % HARBOURS.length];
  const rng = makeRng(seed);
  const culprit = KEEPERS[rng.int(0, KEEPERS.length - 1)];
  const { items, buildings } = buildItems(rng, harbour, tier);
  const diffs = buildDifferences(rng, items, culprit.habit, tier);
  return {
    id, index, mode, name, harbour, harbourIndex, tier, seed,
    culprit, culpritHabit: culprit.habit, items, buildings, diffs,
    timeLimit: mode === "rush" ? 90 : [330, 290, 250][tier],
  };
}

export function buildCampaign() {
  const charts = [];
  for (let i = 0; i < TOTAL_CHARTS; i++) {
    const harbourIndex = Math.floor(i / 3);
    const tier = i % 3;
    charts.push(buildChart({
      harbourIndex, tier, index: i,
      seed: hashSeed(`tide-ledger-chart-${i}`),
      name: HARBOURS[harbourIndex].chartNames[tier],
      id: `chart-${i}`,
    }));
  }
  return charts;
}

export function campaignAuditLine(charts) {
  const audit = auditCampaign(charts);
  return audit.ok
    ? `Fairness audit: ${audit.reachable}/${audit.total} differences registered, spaced & clickable`
    : `Fairness audit: ${audit.failures.length} chart(s) flagged`;
}
