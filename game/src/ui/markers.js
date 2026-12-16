// Found markers: numbered gilt rings stamped on both charts at once,
// with a pop-in scale and a soft halo so a find feels like a seal pressed
// into wax. Wrong clicks leave a fading red cross; gated clicks ripple.

import { GOLD_BRIGHT } from "../paint/palette.js";
import { itemScreenPos } from "../tide/tideRules.js";
import { drawText } from "./text.js";

export function paintMarkers(ctx, chart, panelX, panelY, tide, now) {
  for (const diff of chart.diffs) {
    if (!diff.found) continue;
    const pos = itemScreenPos(diff.item, tide);
    const x = panelX + pos.x, y = panelY + pos.y;
    const age = diff.foundAt ? (now - diff.foundAt) / 1000 : 9;
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
    const r = 25 * pop;
    ctx.save();
    ctx.strokeStyle = "rgba(10,20,28,0.65)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(244,217,138,0.4)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke();
    // Number badge at the ring's shoulder.
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3d2f16"; ctx.lineWidth = 1.6; ctx.stroke();
    drawText(ctx, String(diff.n), x + r * 0.72, y - r * 0.72 + 4.5, { size: 12.5, bold: true, colour: "#241a08", align: "center" });
    ctx.restore();
  }
}

export function paintClickRipples(ctx, ripples, now) {
  for (const ripple of ripples) {
    const age = (now - ripple.at) / 1000;
    if (age > 0.8) continue;
    const t = age / 0.8;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    if (ripple.kind === "wrong") {
      ctx.strokeStyle = "#ff7d6b"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
      const s = 11 + t * 5;
      ctx.beginPath();
      ctx.moveTo(ripple.x - s, ripple.y - s); ctx.lineTo(ripple.x + s, ripple.y + s);
      ctx.moveTo(ripple.x + s, ripple.y - s); ctx.lineTo(ripple.x - s, ripple.y + s);
      ctx.stroke();
      drawText(ctx, "−5s", ripple.x, ripple.y - 20 - t * 14, { size: 15, bold: true, colour: "#ff9d8a", align: "center" });
    } else if (ripple.kind === "gated") {
      ctx.strokeStyle = "#5cc8e8"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 12 + t * 30, 0, Math.PI * 2); ctx.stroke();
      drawText(ctx, "≈", ripple.x, ripple.y + 6 - t * 10, { size: 22, bold: true, colour: "#9fdcf2", align: "center" });
    } else {
      ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 16 + t * 42, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}
