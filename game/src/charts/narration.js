// Found-log narration: every difference, once found, is written into the
// ledger as a sentence a harbour clerk would make — "sail stripes:
// crimson → teal". The log is both reward and deduction evidence.

import { colourName } from "./itemFactory.js";

export function narrate(diff) {
  const it = diff.item;
  switch (diff.type) {
    case "shift":
      return `${it.label}: slid ${diff.dx > 0 ? "east" : "west"} along the ${it.zone === "sea" ? "water" : "quay"}`;
    case "vanish":
      return `${it.label}: gone at the second tide`;
    case "add":
      return `${it.label}: appeared between tides`;
    case "rotate":
      return `${it.label}: turned askew`;
    case "count":
      return `${it.label}: ${diff.before} → ${diff.after}`;
    case "recolor":
      return `${it.label}: ${colourName(diff.before)} → ${colourName(diff.after)}`;
    default:
      return `${it.label}: changed`;
  }
}

export function tideGateHint(diff) {
  if (diff.item.tideGate === "low") return "only surfaces at LOW water — drop the gauge";
  if (diff.item.tideGate === "high") return "only floats at HIGH water — raise the gauge";
  return "";
}

export function ledgerOpening(chart) {
  return [
    `Chart ${chart.index + 1} · ${chart.harbour.name} — ${chart.name}`,
    `Two drawings, one tide apart. Twelve entries do not agree.`,
    `One keeper's habit will dominate. Watch the kinds, not just the places.`,
  ];
}
