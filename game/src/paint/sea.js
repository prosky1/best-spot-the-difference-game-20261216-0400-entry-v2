// Sea painting: gradient water whose surface follows the tide gauge,
// sparkle lanes, quay wall with tide stains, exposed mud at low water
// and foam at high water. The moving surface is the game's signature.

import { makeRng } from "../core/rng.js";
import { verticalGradient, withAlpha, shade } from "./palette.js";
import { PANEL_W, PANEL_H, QUAY_Y, waterY } from "../tide/tideRules.js";

export function paintSea(ctx, chart, tide) {
  const h = chart.harbour;
  const wy = waterY(tide);
  const rng = makeRng(chart.seed ^ 0x77c3);

  // Harbour floor / mud revealed as the tide drops.
  verticalGradient(ctx, 0, QUAY_Y, PANEL_W, PANEL_H - QUAY_Y, [shade(h.quay, 1.25), shade(h.quay, 0.7)]);
  if (tide < 0.45) {
    ctx.fillStyle = "rgba(70,54,40,0.55)";
    for (let i = 0; i < 26; i++) {
      const x = rng.range(0, PANEL_W), y = rng.range(wy + 6, PANEL_H - 8);
      ctx.beginPath(); ctx.ellipse(x, y, rng.range(14, 44), rng.range(3, 7), 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Water body.
  verticalGradient(ctx, 0, wy, PANEL_W, PANEL_H - wy, h.sea);

  // Sparkle lanes: short horizontal glints, denser near the surface.
  for (let i = 0; i < 170; i++) {
    const y = wy + 3 + Math.pow(rng.next(), 1.6) * (PANEL_H - wy - 8);
    const x = rng.range(0, PANEL_W);
    const len = rng.range(4, 20) * (1 - (y - wy) / 260);
    ctx.strokeStyle = withAlpha(h.accent, rng.range(0.12, 0.5));
    ctx.lineWidth = rng.range(1, 2.2);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }

  // Surface line + foam flecks (more foam when the tide is high).
  ctx.strokeStyle = withAlpha("#ffffff", 0.65);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= PANEL_W; x += 14) {
    const y = wy + Math.sin(x * 0.05 + chart.seed) * 1.6;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  const foam = Math.floor(18 + tide * 46);
  for (let i = 0; i < foam; i++) {
    ctx.beginPath();
    ctx.ellipse(rng.range(0, PANEL_W), wy + rng.range(1, 7), rng.range(2, 7), 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  paintQuayWall(ctx, chart, tide, wy);
}

function paintQuayWall(ctx, chart, tide, wy) {
  const h = chart.harbour;
  // Stone quay face from the promenade down to the water.
  verticalGradient(ctx, 0, QUAY_Y, PANEL_W, Math.max(0, wy - QUAY_Y), [shade(h.quay, 1.3), shade(h.quay, 0.75)]);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  for (let x = 0; x < PANEL_W; x += 34) ctx.fillRect(x, QUAY_Y, 2, Math.max(0, wy - QUAY_Y));
  // Promenade boards.
  ctx.fillStyle = shade(h.quay, 1.45);
  ctx.fillRect(0, QUAY_Y - 5, PANEL_W, 6);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(0, QUAY_Y - 5, PANEL_W, 1.5);
  // Mooring posts whose exposed length reads the tide at a glance.
  for (let x = 26; x < PANEL_W; x += 62) {
    ctx.fillStyle = "#3a2c20";
    ctx.fillRect(x, QUAY_Y - 16, 7, Math.max(16, wy - QUAY_Y + 12));
    ctx.fillStyle = "#57422e";
    ctx.fillRect(x, QUAY_Y - 18, 9, 5);
    ctx.strokeStyle = "rgba(232,220,192,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 8, QUAY_Y - 12); ctx.quadraticCurveTo(x + 26, QUAY_Y + 2, x + 44, QUAY_Y - 8); ctx.stroke();
  }
  void tide;
}
