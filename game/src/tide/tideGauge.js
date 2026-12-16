// The tide gauge between the panels: a brass staff gauge you drag (or
// nudge with Q/E) to raise and lower the sea in both charts at once.
// Marks show where gated secrets surface: starfish low, lanterns high.

import { clamp } from "../core/rng.js";
import { tideLabel, tideMetres } from "./tideRules.js";
import { GOLD, GOLD_BRIGHT, PARCHMENT } from "../paint/palette.js";

export const GAUGE = { x: 596, y: 104, w: 88, h: 430 };

export function gaugeTideAt(pointerY) {
  const trackY = GAUGE.y + 54, trackH = GAUGE.h - 108;
  return clamp(1 - (pointerY - trackY) / trackH, 0, 1);
}

export function paintTideGauge(ctx, tide, hover) {
  const { x, y, w, h } = GAUGE;
  ctx.save();
  // Brass plate.
  const plate = ctx.createLinearGradient(x, y, x + w, y);
  plate.addColorStop(0, "#3d2f16"); plate.addColorStop(0.5, "#6e5626"); plate.addColorStop(1, "#3d2f16");
  ctx.fillStyle = plate;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();

  ctx.fillStyle = PARCHMENT;
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TIDE", x + w / 2, y + 24);
  ctx.font = "11px Georgia, serif";
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText("drag · Q / E", x + w / 2, y + 40);

  const trackX = x + w / 2 - 13, trackY = y + 54, trackW = 26, trackH = h - 108;
  // Glass tube.
  ctx.fillStyle = "rgba(10,26,38,0.9)";
  roundRect(ctx, trackX, trackY, trackW, trackH, 10); ctx.fill();
  // Water in the tube.
  const fillH = trackH * tide;
  const water = ctx.createLinearGradient(0, trackY + trackH - fillH, 0, trackY + trackH);
  water.addColorStop(0, "#5cc8e8"); water.addColorStop(1, "#1a5a7d");
  ctx.fillStyle = water;
  roundRect(ctx, trackX + 2, trackY + trackH - fillH, trackW - 4, fillH, 8); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillRect(trackX + 3, trackY + trackH - fillH, trackW - 6, 2.4);

  // Staff marks + gated-secret icons.
  ctx.font = "10px Georgia, serif";
  for (let i = 0; i <= 10; i++) {
    const my = trackY + trackH - (i / 10) * trackH;
    ctx.strokeStyle = "rgba(232,220,192,0.65)"; ctx.lineWidth = i % 5 === 0 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(trackX - 9, my); ctx.lineTo(trackX - 3, my); ctx.stroke();
    if (i % 5 === 0) {
      ctx.fillStyle = PARCHMENT; ctx.textAlign = "right";
      ctx.fillText(`${(i / 2).toFixed(1)}`, trackX - 12, my + 3);
    }
  }
  ctx.textAlign = "left";
  ctx.font = "15px Georgia, serif";
  ctx.fillText("✦", trackX + trackW + 6, trackY + trackH * 0.12); // lanterns, high
  ctx.fillText("★", trackX + trackW + 6, trackY + trackH * 0.9);  // starfish, low

  // Handle.
  const handleY = trackY + trackH - fillH;
  ctx.fillStyle = hover ? GOLD_BRIGHT : GOLD;
  ctx.beginPath(); ctx.arc(x + w / 2, handleY, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3d2f16"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#3d2f16";
  ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("≈", x + w / 2, handleY + 4.5);

  ctx.fillStyle = PARCHMENT;
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText(`${tideMetres(tide)} m`, x + w / 2, y + h - 30);
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText(tideLabel(tide), x + w / 2, y + h - 13);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
