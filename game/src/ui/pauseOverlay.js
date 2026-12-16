// Pause and time-up overlays. Pause dims the charts (no free studying);
// time-up reveals how close the ledger came and offers a fresh tide.

import { GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { paintCard } from "./frame.js";
import { makeButton, paintButtons } from "./buttons.js";
import { drawText } from "./text.js";

export function pauseButtons() {
  return [
    makeButton("resume", 490, 380, 300, 54, "▶ Resume", { sub: "back to the charts" }),
    makeButton("restart", 490, 448, 300, 54, "↻ Restart Chart", { sub: "same harbour, fresh tide" }),
    makeButton("atlas", 490, 516, 300, 54, "☰ Atlas", { sub: "leave this chart" }),
  ];
}

export function paintPause(ctx, hoverId) {
  ctx.fillStyle = "rgba(4,10,16,0.78)";
  ctx.fillRect(0, 0, 1280, 800);
  paintCard(ctx, 420, 210, 440, 400, { fill: "rgba(10,26,38,0.97)" });
  drawText(ctx, "❚❚ PAUSED", 640, 292, { size: 40, bold: true, colour: GOLD_BRIGHT, align: "center" });
  drawText(ctx, "The tide waits for no one — except now.", 640, 330, { size: 16, colour: PARCHMENT, align: "center" });
  const buttons = pauseButtons();
  paintButtons(ctx, buttons, hoverId);
  return buttons;
}

export function loseButtons() {
  return [
    makeButton("restart", 360, 520, 280, 56, "↻ Try Again", { sub: "same chart, fresh clock" }),
    makeButton("atlas", 660, 520, 280, 56, "☰ Atlas", { sub: "pick another harbour" }),
  ];
}

export function paintLose(ctx, chart, foundCount, score, hoverId) {
  ctx.fillStyle = "rgba(4,10,16,0.72)";
  ctx.fillRect(0, 0, 1280, 800);
  paintCard(ctx, 300, 190, 680, 420, { fill: "rgba(10,26,38,0.97)" });
  drawText(ctx, "THE TIDE HAS TURNED", 640, 268, { size: 40, bold: true, colour: "#ff9d8a", align: "center" });
  drawText(ctx, `${chart.harbour.name} · ${chart.name}`, 640, 304, { size: 17, colour: PARCHMENT, align: "center" });
  drawText(ctx, `You sealed ${foundCount} of 12 entries for ${score.toLocaleString("en-US")} points.`,
    640, 352, { size: 19, colour: "#fff3d6", align: "center" });
  drawText(ctx, foundCount >= 9
    ? "So close the ink was still wet. Work the gauge earlier next tide."
    : "Drag the tide gauge — some entries only surface at low or high water.",
    640, 388, { size: 15.5, colour: withAlpha(PARCHMENT, 0.8), align: "center" });
  drawText(ctx, "Hold SPACE to blink-compare. Hover to magnify both charts at once.",
    640, 416, { size: 15.5, colour: withAlpha(PARCHMENT, 0.8), align: "center" });
  const buttons = loseButtons();
  paintButtons(ctx, buttons, hoverId);
  return buttons;
}
