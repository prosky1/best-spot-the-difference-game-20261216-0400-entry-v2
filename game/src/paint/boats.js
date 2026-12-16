// Boats, buoys and reflections: the floating furniture of the harbour.
// Hulls carry porthole items; sails carry the recolourable stripes.

import { withAlpha, shade } from "./palette.js";

export function paintBoat(ctx, item, y) {
  const s = item.s;
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(item.rot * 0.35);
  ctx.scale(s, s);
  // Mast + rigging.
  ctx.strokeStyle = "#3a2c20"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -86); ctx.stroke();
  ctx.strokeStyle = "rgba(232,220,192,0.6)"; ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -84); ctx.lineTo(-40, -4);
  ctx.moveTo(0, -84); ctx.lineTo(42, -4);
  ctx.stroke();
  // Main sail with stripes in the item colour.
  ctx.beginPath();
  ctx.moveTo(3, -84); ctx.lineTo(3, -12); ctx.lineTo(40, -12);
  ctx.closePath();
  ctx.fillStyle = "#efe6d2"; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = item.color;
  for (let i = 0; i < 4; i++) ctx.fillRect(0, -84 + i * 20, 46, 9);
  ctx.restore();
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(3, -84); ctx.lineTo(3, -12); ctx.lineTo(40, -12); ctx.closePath(); ctx.stroke();
  // Jib.
  ctx.beginPath();
  ctx.moveTo(-3, -78); ctx.lineTo(-3, -12); ctx.lineTo(-34, -12);
  ctx.closePath();
  ctx.fillStyle = withAlpha(item.color2, 0.92); ctx.fill();
  // Pennant.
  ctx.fillStyle = item.color;
  ctx.beginPath(); ctx.moveTo(0, -86); ctx.lineTo(17, -81); ctx.lineTo(0, -76); ctx.closePath(); ctx.fill();
  // Hull.
  ctx.beginPath();
  ctx.moveTo(-46, -8); ctx.lineTo(48, -8); ctx.lineTo(36, 14); ctx.lineTo(-32, 14);
  ctx.closePath();
  ctx.fillStyle = shade(item.color2, 0.85); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(-46, -8, 94, 4);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(-38, 6, 78, 3);
  ctx.restore();
}

export function paintPortholes(ctx, item, y) {
  const n = item.count;
  for (let i = 0; i < n; i++) {
    const x = item.x + (i - (n - 1) / 2) * 17;
    ctx.beginPath(); ctx.arc(x, y, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = item.color; ctx.fill();
    ctx.strokeStyle = "#22303c"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 1.4, y - 1.4, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill();
  }
}

export function paintReflection(ctx, item, y) {
  for (let i = 0; i < 7; i++) {
    const w = 54 - i * 6;
    ctx.strokeStyle = withAlpha(item.color, 0.5 - i * 0.06);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(item.x - w / 2 + Math.sin(i * 2.3) * 5, y + i * 6);
    ctx.lineTo(item.x + w / 2 + Math.cos(i * 1.7) * 5, y + i * 6);
    ctx.stroke();
  }
}

export function paintBuoy(ctx, item, y) {
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(item.rot);
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.moveTo(-11, 8); ctx.lineTo(11, 8); ctx.lineTo(6, -8); ctx.lineTo(-6, -8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ecf0f1";
  ctx.fillRect(-9, -1, 18, 4);
  ctx.strokeStyle = "#22303c"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -20); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -24, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd98a"; ctx.fill();
  const glow = ctx.createRadialGradient(0, -24, 1, 0, -24, 18);
  glow.addColorStop(0, "rgba(255,217,138,0.55)"); glow.addColorStop(1, "rgba(255,217,138,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, -24, 18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
