// Finishing texture over each chart: film grain, vignette, and the
// parchment edge that makes a panel read as a drawn harbour chart
// rather than a flat screenshot.

import { makeRng } from "../core/rng.js";
import { PANEL_W, PANEL_H } from "../tide/tideRules.js";

let grainPattern = null;
function makeGrain() {
  const c = document.createElement("canvas");
  c.width = c.height = 140;
  const g = c.getContext("2d");
  const img = g.createImageData(140, 140);
  const rng = makeRng(1234567);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(rng.range(0, 255));
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 14;
  }
  g.putImageData(img, 0, 0);
  return c;
}

export function paintTexture(ctx) {
  if (!grainPattern) grainPattern = ctx.createPattern(makeGrain(), "repeat");
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = grainPattern;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();

  const vignette = ctx.createRadialGradient(
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(4,8,14,0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function paintCompassRose(ctx, x, y, r, alpha = 0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#e8dcc0";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 ? r * 0.62 : r;
    ctx.fillStyle = i % 2 ? "rgba(232,220,192,0.5)" : "#d8b25a";
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + 0.16) * r * 0.2, Math.sin(a + 0.16) * r * 0.2);
    ctx.lineTo(Math.cos(a - 0.16) * r * 0.2, Math.sin(a - 0.16) * r * 0.2);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#e8dcc0";
  ctx.font = `bold ${Math.round(r * 0.5)}px Georgia, serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("N", 0, -r - 9);
  ctx.restore();
}
