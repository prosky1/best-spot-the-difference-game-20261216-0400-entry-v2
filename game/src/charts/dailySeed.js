// Daily chart: the calendar date becomes a deterministic seed, so every
// player who opens the ledger on the same day hunts the same harbour —
// endless content with zero server. Rush mode draws from the clock seed.

import { hashSeed } from "../core/rng.js";

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function dailyChartSpec(date = new Date()) {
  const key = todayKey(date);
  const seed = hashSeed(`tide-ledger-daily-${key}`);
  return {
    id: `daily-${key}`,
    name: `Daily Chart · ${key}`,
    seed,
    harbourIndex: seed % 8,
    tier: 1 + (Math.floor(seed / 8) % 2),
    mode: "daily",
  };
}

export function rushChartSpec(now = Date.now()) {
  const seed = hashSeed(`tide-ledger-rush-${now}`);
  return {
    id: `rush-${now}`,
    name: "Rush Chart · 90 seconds",
    seed,
    harbourIndex: seed % 8,
    tier: 1,
    mode: "rush",
  };
}
