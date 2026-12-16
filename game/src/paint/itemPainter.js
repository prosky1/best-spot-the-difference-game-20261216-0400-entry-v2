// Dispatches each harbour item to its painter. Items that float ride the
// tide; tide-gated items only exist at their end of the gauge.

import { gateSatisfied, itemScreenPos } from "../tide/tideRules.js";
import { paintBoat, paintPortholes, paintReflection, paintBuoy } from "./boats.js";
import * as props from "./props.js";

const PAINTERS = {
  boat: paintBoat,
  portholes: paintPortholes,
  reflection: paintReflection,
  buoy: paintBuoy,
  barrels: props.paintBarrels,
  crates: props.paintCrates,
  lamp: props.paintLamp,
  bunting: props.paintBunting,
  windows: props.paintWindows,
  door: props.paintDoor,
  awning: props.paintAwning,
  sign: props.paintSign,
  smoke: props.paintSmoke,
  birds: props.paintBirds,
  moon: props.paintMoon,
  stars: props.paintStars,
  crowd: props.paintCrowd,
  lighthouseLamp: props.paintLighthouseLamp,
  lighthouseStripes: props.paintLighthouseStripes,
  mudbank: props.paintMudbank,
  anchor: props.paintAnchor,
  lanterns: props.paintLanterns,
  crateFloat: props.paintFloatingCrate,
};

export function paintItem(ctx, item, tide) {
  if (!item || !gateSatisfied(item, tide)) return;
  const painter = PAINTERS[item.kind];
  if (!painter) return;
  const pos = itemScreenPos(item, tide);
  painter(ctx, item, pos.y);
}

// Paint order: sky details behind roofs, buildings' furniture, quay props,
// then the floating world on top of the water.
const LAYER = {
  moon: 0, stars: 0, birds: 1, smoke: 1, lighthouseStripes: 2, lighthouseLamp: 3,
  windows: 2, door: 2, awning: 3, sign: 3, bunting: 4,
  barrels: 5, crates: 5, lamp: 6, crowd: 6,
  reflection: 7, mudbank: 7, anchor: 7, boat: 8, portholes: 9, buoy: 9,
  lanterns: 9, crateFloat: 8,
};

export function paintItems(ctx, items, tide) {
  const sorted = items.filter(Boolean).slice().sort((a, b) => (LAYER[a.kind] ?? 5) - (LAYER[b.kind] ?? 5));
  for (const item of sorted) paintItem(ctx, item, tide);
}
