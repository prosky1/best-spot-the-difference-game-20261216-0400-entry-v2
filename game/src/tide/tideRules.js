// Tide rules: the gauge (0 = low water, 1 = high water) moves the sea
// surface, floats boats and buoys, and gates which secrets are visible.
// Both charts share one tide — you compare the same moment, redrawn.

import { clamp, lerp } from "../core/rng.js";

export const PANEL_W = 560;
export const PANEL_H = 430;
export const QUAY_Y = 292;

export function waterY(tide) {
  return lerp(352, 306, clamp(tide, 0, 1));
}

export function floatOffset(tide) {
  // Floating things ride the surface relative to the mid-tide drawing.
  return waterY(tide) - waterY(0.5);
}

export function gateSatisfied(item, tide) {
  if (!item || item.tideGate === "any") return true;
  if (item.tideGate === "low") return tide <= 0.42;
  if (item.tideGate === "high") return tide >= 0.58;
  return true;
}

export function itemScreenPos(item, tide) {
  return { x: item.x, y: item.y + (item.floats ? floatOffset(tide) : 0) };
}

export function tideLabel(tide) {
  if (tide <= 0.2) return "LOW WATER";
  if (tide <= 0.42) return "EBBING";
  if (tide < 0.58) return "HALF TIDE";
  if (tide < 0.82) return "FLOODING";
  return "HIGH WATER";
}

export function tideMetres(tide) {
  return (0.4 + tide * 4.6).toFixed(1);
}
