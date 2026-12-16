// The chart-table frame: deep harbour backdrop, gilt double rules and
// corner rosettes. Every screen sits inside this frame so the game reads
// as one bound ledger from atlas to accusation.

import { GOLD, withAlpha } from "../paint/palette.js";
import { roundRect } from "../tide/tideGauge.js";

export function paintBackdrop(ctx, w, h) {
  const grad = ctx.createRadialGradient(w / 2, h * 0.32, 120, w / 2, h / 2, w * 0.72);
  grad.addColorStop(0, "#16303f");
  grad.addColorStop(0.55, "#0d2230");
  grad.addColorStop(1, "#060f16");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Faint chart grid.
  ctx.strokeStyle = "rgba(140,190,210,0.055)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // Gilt double frame.
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.strokeRect(7, 7, w - 14, h - 14);
  ctx.strokeStyle = withAlpha(GOLD, 0.45); ctx.lineWidth = 1.2;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  for (const [x, y] of [[7, 7], [w - 7, 7], [7, h - 7], [w - 7, h - 7]]) {
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0d2230";
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintPanelFrame(ctx, x, y, w, h, label) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6;
  roundRect(ctx, x - 5, y - 5, w + 10, h + 10, 8); ctx.stroke();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = withAlpha(GOLD, 0.4); ctx.lineWidth = 1;
  roundRect(ctx, x - 1.5, y - 1.5, w + 3, h + 3, 5); ctx.stroke();
  // Brass label plate.
  const labelW = 218;
  ctx.fillStyle = "#2c2110";
  roundRect(ctx, x + w / 2 - labelW / 2, y - 15, labelW, 22, 6); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#f4d98a";
  ctx.font = "bold 12.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y);
  ctx.restore();
}

export function paintCard(ctx, x, y, w, h, { fill = "rgba(13,32,44,0.92)", stroke = GOLD } = {}) {
  ctx.save();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = withAlpha(stroke, 0.75); ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}
