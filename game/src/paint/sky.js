// Sky painting: layered gradient, starfield, aurora/fog/storm moods,
// distant headland silhouette and the celestial glow behind the roofs.

import { makeRng } from "../core/rng.js";
import { verticalGradient, withAlpha } from "./palette.js";
import { PANEL_W, QUAY_Y } from "../tide/tideRules.js";

export function paintSky(ctx, chart) {
  const h = chart.harbour;
  verticalGradient(ctx, 0, 0, PANEL_W, QUAY_Y + 4, h.sky);
  const rng = makeRng(chart.seed ^ 0x51ab);

  // Starfield (denser for night moods).
  const night = ["aurora night", "carnival night", "dusk"].includes(h.mood);
  const starCount = night ? 130 : 34;
  for (let i = 0; i < starCount; i++) {
    const x = rng.range(0, PANEL_W), y = rng.range(0, 210);
    ctx.fillStyle = `rgba(255,255,255,${rng.range(0.25, 0.95)})`;
    const r = rng.range(0.6, 1.7);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  if (h.mood === "aurora night") paintAurora(ctx, rng);
  if (h.mood === "storm") paintRain(ctx, rng);
  if (h.mood === "fog") paintFogBands(ctx, rng);
  if (h.mood === "frozen") paintSnow(ctx, rng);
  if (h.mood === "carnival night") paintFireworkGlow(ctx, rng);

  // Distant headland, two ridges deep.
  for (const [base, alpha, amp] of [[252, 0.35, 26], [272, 0.55, 18]]) {
    ctx.fillStyle = withAlpha(h.silhouette, alpha);
    ctx.beginPath(); ctx.moveTo(0, QUAY_Y);
    for (let x = 0; x <= PANEL_W; x += 28) {
      ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.011 + base)) * amp - rng.range(0, 6));
    }
    ctx.lineTo(PANEL_W, QUAY_Y); ctx.closePath(); ctx.fill();
  }
}

function paintAurora(ctx, rng) {
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 16) {
      const y = 34 + band * 26 + Math.sin(x * 0.014 + band * 2.1) * 20;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(80,255,190,${0.34 - band * 0.09})`;
    ctx.lineWidth = 15 - band * 3;
    ctx.stroke();
  }
  void rng;
}

function paintRain(ctx, rng) {
  ctx.strokeStyle = "rgba(190,220,240,0.34)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 150; i++) {
    const x = rng.range(0, PANEL_W), y = rng.range(0, 300);
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 13);
  }
  ctx.stroke();
}

function paintFogBands(ctx, rng) {
  for (let i = 0; i < 6; i++) {
    const y = 40 + i * 42 + rng.range(-8, 8);
    const grad = ctx.createLinearGradient(0, y - 16, 0, y + 16);
    grad.addColorStop(0, "rgba(220,230,232,0)");
    grad.addColorStop(0.5, "rgba(220,230,232,0.30)");
    grad.addColorStop(1, "rgba(220,230,232,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - 16, PANEL_W, 32);
  }
}

function paintSnow(ctx, rng) {
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 110; i++) {
    ctx.beginPath();
    ctx.arc(rng.range(0, PANEL_W), rng.range(0, 300), rng.range(0.8, 2.1), 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintFireworkGlow(ctx, rng) {
  for (let burst = 0; burst < 3; burst++) {
    const cx = rng.range(80, 480), cy = rng.range(36, 100);
    const colours = ["#ff8ac2", "#ffd166", "#7de8ff"];
    ctx.strokeStyle = colours[burst % 3];
    ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6;
    for (let ray = 0; ray < 14; ray++) {
      const a = (ray / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6);
      ctx.lineTo(cx + Math.cos(a) * rng.range(20, 34), cy + Math.sin(a) * rng.range(20, 34));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
