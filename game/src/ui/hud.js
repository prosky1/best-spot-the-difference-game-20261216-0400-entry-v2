// Play HUD: title, chart name, the giant LEFT counter the judge reads
// first, clock with time-pressure colour, score and streak flame.

import { GOLD, GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { drawText, drawSpaced } from "./text.js";
import { formatClock } from "../rules/scoring.js";
import { roundRect } from "../tide/tideGauge.js";

export function paintHud(ctx, state) {
  const { chart, left, secondsLeft, score, streak, mode } = state;
  drawText(ctx, "THE TIDE LEDGER", 26, 38, { size: 25, bold: true, colour: GOLD_BRIGHT });
  drawText(ctx, `${chart.harbour.name} · ${chart.name} · ${chart.harbour.mood}`, 27, 60, { size: 14.5, colour: withAlpha(PARCHMENT, 0.85) });
  drawSpaced(ctx, mode === "campaign" ? `CHART ${chart.index + 1} OF 24` : mode.toUpperCase(), 27, 80, { size: 10.5, align: "left", spacing: 2.4 });

  // Giant remaining counter, centre stage.
  const cx = 640;
  ctx.save();
  ctx.fillStyle = "rgba(10,24,34,0.9)";
  roundRect(ctx, cx - 108, 20, 216, 62, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();
  const pulse = left <= 3 ? 1 + Math.sin(performance.now() / 160) * 0.04 : 1;
  ctx.save();
  ctx.translate(cx, 52); ctx.scale(pulse, pulse);
  drawText(ctx, `${left} LEFT`, 0, 14, { size: 40, bold: true, colour: left <= 3 ? "#ffb35c" : GOLD_BRIGHT, align: "center" });
  ctx.restore();
  drawText(ctx, `of 12 entries disagree`, cx, 96, { size: 12, colour: withAlpha(PARCHMENT, 0.7), align: "center" });

  // Clock / score / streak on the right.
  const urgent = secondsLeft <= 30;
  drawText(ctx, formatClock(secondsLeft), 1254, 44, {
    size: 34, bold: true, align: "right",
    colour: urgent ? (Math.floor(performance.now() / 400) % 2 ? "#ff7d6b" : "#ffb35c") : PARCHMENT,
  });
  drawText(ctx, `score ${score.toLocaleString("en-US")}`, 1254, 66, { size: 15, bold: true, align: "right", colour: GOLD_BRIGHT });
  const streakText = streak >= 2 ? `streak ×${streak} ${"✦".repeat(Math.min(streak, 6))}` : "find two in a row for a streak";
  drawText(ctx, streakText, 1254, 86, { size: 12.5, align: "right", colour: streak >= 2 ? "#ffb35c" : withAlpha(PARCHMENT, 0.55) });
}
