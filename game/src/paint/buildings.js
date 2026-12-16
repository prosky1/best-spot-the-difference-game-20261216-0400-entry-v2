// Building row + lighthouse structure. The bodies are scenery; the
// nameable details (windows, doors, awnings, signs) are items painted
// by itemPainter so differences can mutate them.

import { makeRng } from "../core/rng.js";
import { shade, withAlpha } from "./palette.js";
import { QUAY_Y } from "../tide/tideRules.js";

export function paintBuildings(ctx, chart) {
  const h = chart.harbour;
  const rng = makeRng(chart.seed ^ 0x2f19);
  for (const b of chart.buildings) {
    const top = QUAY_Y - b.h;
    // Body with a lit left edge and shadowed right edge.
    ctx.fillStyle = b.colour;
    ctx.fillRect(b.x, top, b.w, b.h);
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.fillRect(b.x, top, 5, b.h);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(b.x + b.w - 7, top, 7, b.h);
    // Timber / stone texture: faint horizontal courses.
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let y = top + 14; y < QUAY_Y - 6; y += 15) ctx.fillRect(b.x + 3, y, b.w - 6, 1.4);
    // Dark unlit windows as texture behind the lit-window item.
    for (let wy = top + 52; wy < QUAY_Y - 46; wy += 30) {
      for (let wx = b.x + 10; wx < b.x + b.w - 12; wx += 22) {
        ctx.fillStyle = rng.chance(0.4) ? withAlpha(h.windowLit, 0.5) : "rgba(10,18,28,0.72)";
        ctx.fillRect(wx, wy, 11, 15);
        ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 1;
        ctx.strokeRect(wx, wy, 11, 15);
      }
    }
    // Pitched roof + chimney.
    ctx.fillStyle = h.roof;
    ctx.beginPath();
    ctx.moveTo(b.x - 4, top + 2);
    ctx.lineTo(b.x + b.w / 2, top - rng.int(20, 32));
    ctx.lineTo(b.x + b.w + 4, top + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(h.roof, 1.5);
    ctx.fillRect(b.x + b.w - 18, top - 26, 9, 22);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(b.x + b.w - 19, top - 28, 11, 4);
  }
  paintLighthouse(ctx, chart);
}

function paintLighthouse(ctx, chart) {
  const h = chart.harbour;
  const x = 524, baseY = QUAY_Y + 6, topY = 128;
  // Rock.
  ctx.fillStyle = shade(h.silhouette, 1.4);
  ctx.beginPath();
  ctx.moveTo(x - 30, baseY); ctx.lineTo(x - 12, baseY - 26); ctx.lineTo(x + 16, baseY - 22);
  ctx.lineTo(x + 30, baseY); ctx.closePath(); ctx.fill();
  // Tapered tower (stripes are an item, painted over this).
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath();
  ctx.moveTo(x - 15, baseY - 18); ctx.lineTo(x - 10, topY + 16);
  ctx.lineTo(x + 10, topY + 16); ctx.lineTo(x + 15, baseY - 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.moveTo(x + 3, baseY - 18); ctx.lineTo(x + 4, topY + 16);
  ctx.lineTo(x + 10, topY + 16); ctx.lineTo(x + 15, baseY - 18);
  ctx.closePath(); ctx.fill();
  // Gallery + lamp room frame (the lamp itself is an item).
  ctx.fillStyle = "#22303c";
  ctx.fillRect(x - 14, topY + 10, 28, 6);
  ctx.fillRect(x - 9, topY - 14, 18, 25);
  ctx.beginPath();
  ctx.moveTo(x - 13, topY - 14); ctx.lineTo(x, topY - 30); ctx.lineTo(x + 13, topY - 14);
  ctx.closePath(); ctx.fill();
  // Beam sweeping the water.
  const beam = ctx.createLinearGradient(x, topY, x - 300, topY + 130);
  beam.addColorStop(0, withAlpha(h.accent, 0.30));
  beam.addColorStop(1, withAlpha(h.accent, 0));
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x - 6, topY - 4); ctx.lineTo(x - 310, topY + 96); ctx.lineTo(x - 300, topY + 168);
  ctx.closePath(); ctx.fill();
}
