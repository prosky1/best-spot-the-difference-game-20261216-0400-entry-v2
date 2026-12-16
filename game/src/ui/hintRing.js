// Hint behaviour: a ring that starts wide and narrows over the chart —
// it shrinks the search, never points at the answer. Costs 15 seconds.
// If the entry is tide-gated, the hint also names the water it needs.

import { tideGateHint } from "../charts/narration.js";
import { itemScreenPos } from "../tide/tideRules.js";
import { drawText } from "./text.js";

export const HINT_SECONDS = 2.6;

export function paintHintRing(ctx, hint, panelX, panelY, tide, now) {
  if (!hint) return;
  const age = (now - hint.at) / 1000;
  if (age > HINT_SECONDS) return;
  const t = age / HINT_SECONDS;
  const pos = itemScreenPos(hint.diff.item, tide);
  const x = panelX + pos.x, y = panelY + pos.y;
  const radius = 150 - t * 104; // 150 → 46: narrows, never lands on it
  ctx.save();
  ctx.globalAlpha = age > HINT_SECONDS - 0.4 ? (HINT_SECONDS - age) / 0.4 : 1;
  ctx.strokeStyle = "#5cc8e8"; ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -now / 40;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(92,200,232,0.4)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, radius + 9, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  const gate = tideGateHint(hint.diff);
  if (gate) {
    drawText(ctx, `hint: this entry ${gate}`, 640, 500, { size: 15, bold: true, colour: "#9fdcf2", align: "center" });
  }
}
