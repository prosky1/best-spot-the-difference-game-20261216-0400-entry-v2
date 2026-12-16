// Renders one panel of a chart to an offscreen canvas. Panel A is the
// harbour as first drawn; panel B is the same harbour after one keeper
// re-drew twelve entries. Re-rendered only when the tide moves, so the
// main loop stays cheap and the loupe can sample these canvases.

import { paintSky } from "./sky.js";
import { paintSea } from "./sea.js";
import { paintBuildings } from "./buildings.js";
import { paintItems } from "./itemPainter.js";
import { paintTexture, paintCompassRose } from "./effects.js";
import { PANEL_W, PANEL_H } from "../tide/tideRules.js";

export function itemsForPanel(chart, panel) {
  if (panel === "A") return chart.items;
  const mutatedById = new Map();
  const added = [];
  for (const diff of chart.diffs) {
    if (diff.type === "add") added.push(diff.mutated);
    else mutatedById.set(diff.item.id, diff.mutated);
  }
  const base = chart.items.map((item) =>
    mutatedById.has(item.id) ? mutatedById.get(item.id) : item);
  return base.concat(added);
}

export function renderPanel(chart, panel, tide) {
  const canvas = document.createElement("canvas");
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  const ctx = canvas.getContext("2d");
  paintSky(ctx, chart);
  paintBuildings(ctx, chart);
  paintSea(ctx, chart, tide);
  paintItems(ctx, itemsForPanel(chart, panel), tide);
  paintCompassRose(ctx, 492, 392, 26, 0.4);
  paintTexture(ctx);
  return canvas;
}
