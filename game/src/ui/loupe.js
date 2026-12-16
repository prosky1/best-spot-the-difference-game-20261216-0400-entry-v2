// Synchronised loupe: hovering either chart magnifies that spot in BOTH
// charts at once, so the eye compares like with like. Samples the
// pre-rendered panel canvases; never repaints the scene.

import { GOLD } from "../paint/palette.js";

export function paintLoupe(ctx, panelCanvas, panelX, panelY, localX, localY, zoom = 2.1, radius = 62) {
  const cx = panelX + localX, cy = panelY + localY;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#0a1a26"; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.clip();
  const srcR = radius / zoom;
  ctx.drawImage(panelCanvas,
    localX - srcR, localY - srcR, srcR * 2, srcR * 2,
    cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(244,217,138,0.85)"; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy);
  ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9);
  ctx.stroke();
  ctx.restore();
}
