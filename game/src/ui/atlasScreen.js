// The atlas: eight harbours × three charts = 24 charts, 288 registered
// differences, plus the daily seed and rush tide. Locked charts show
// their harbour colours behind a seal; cleared charts show their stars.

import { HARBOURS, TOTAL_DIFFS } from "../data/harbours.js";
import { KEEPERS } from "../data/keepers.js";
import { GOLD, GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { paintCard } from "./frame.js";
import { makeButton, paintButtons } from "./buttons.js";
import { drawText, drawSpaced, wrapText } from "./text.js";
import { totalStars } from "../core/storage.js";
import { roundRect } from "../tide/tideGauge.js";

export function atlasButtons(progress) {
  const buttons = [];
  const colW = 148, gap = 8, x0 = 26, y0 = 238;
  for (let i = 0; i < 24; i++) {
    const col = Math.floor(i / 3), row = i % 3;
    buttons.push(makeButton(`chart-${i}`, x0 + col * (colW + gap), y0 + row * 104, colW, 94,
      "", { disabled: i + 1 > progress.unlocked }));
  }
  buttons.push(makeButton("daily", 26, 566, 300, 54, "☀ Daily Chart", { sub: "today's seeded harbour — same for everyone" }));
  buttons.push(makeButton("rush", 342, 566, 300, 54, "≈ Rush Tide", { sub: "90 seconds · +4s per find" }));
  buttons.push(makeButton("continue", 658, 566, 300, 54, "▶ Continue Campaign", { sub: "next uncleared chart" }));
  buttons.push(makeButton("howto", 974, 566, 280, 54, "? How to Play", { sub: "tide gauge · keepers · accusation" }));
  return buttons;
}

export function paintAtlas(ctx, charts, progress, auditLine, hoverId, showHelp) {
  drawSpaced(ctx, "TWIN HARBOUR CHARTS · ONE TIDE APART", 640, 52, { size: 13, spacing: 4 });
  drawText(ctx, "THE TIDE LEDGER", 640, 102, { size: 54, bold: true, colour: GOLD_BRIGHT, align: "center" });
  drawText(ctx, "Two drawings of the same harbour disagree in twelve places. Drag the tide gauge — some entries",
    640, 130, { size: 16, colour: PARCHMENT, align: "center" });
  drawText(ctx, "only surface at low or high water. Read the kinds of change, then accuse the keeper whose habit dominates.",
    640, 152, { size: 16, colour: PARCHMENT, align: "center" });

  // Content census: the numbers a clerk would stamp on the cover.
  const census = [
    ["8", "harbours"], ["24", "charts"], [`${TOTAL_DIFFS}`, "differences"],
    ["6", "current keepers"], ["∞", "daily seeds"], [`${totalStars(progress)}/72`, "stars earned"],
  ];
  census.forEach(([num, label], i) => {
    const cx = 150 + i * 196;
    drawText(ctx, num, cx, 186, { size: 28, bold: true, colour: GOLD_BRIGHT, align: "center" });
    drawText(ctx, label, cx, 204, { size: 12, colour: withAlpha(PARCHMENT, 0.75), align: "center" });
  });

  const buttons = atlasButtons(progress);
  const colW = 148, gap = 8, x0 = 26, y0 = 238;
  HARBOURS.forEach((harbour, col) => {
    const cx = x0 + col * (colW + gap);
    drawText(ctx, harbour.name, cx + colW / 2, y0 - 12, { size: 14.5, bold: true, colour: harbour.accent, align: "center" });
    for (let row = 0; row < 3; row++) {
      const i = col * 3 + row;
      const chart = charts[i];
      const bx = cx, by = y0 + row * 104;
      const locked = i + 1 > progress.unlocked;
      const stars = progress.stars[chart.id] || 0;
      // Miniature sky/sea swatch in the harbour's own colours.
      const sky = ctx.createLinearGradient(bx, by, bx, by + 58);
      harbour.sky.forEach((c, s) => sky.addColorStop(s / (harbour.sky.length - 1), c));
      ctx.save();
      roundRect(ctx, bx, by, colW, 94, 9);
      ctx.clip();
      ctx.fillStyle = sky; ctx.fillRect(bx, by, colW, 60);
      ctx.fillStyle = harbour.sea[0]; ctx.fillRect(bx, by + 60, colW, 34);
      ctx.fillStyle = harbour.silhouette;
      for (let b = 0; b < 5; b++) ctx.fillRect(bx + 8 + b * 28, by + 34 - (b % 3) * 9, 20, 28 + (b % 3) * 9);
      ctx.fillStyle = harbour.windowLit;
      for (let wn = 0; wn < 9; wn++) ctx.fillRect(bx + 12 + wn * 15, by + 40 + (wn % 2) * 8, 4, 6);
      if (locked) { ctx.fillStyle = "rgba(6,14,20,0.62)"; ctx.fillRect(bx, by, colW, 94); }
      ctx.restore();
      ctx.strokeStyle = hoverId === `chart-${i}` && !locked ? GOLD_BRIGHT : withAlpha(GOLD, 0.7);
      ctx.lineWidth = hoverId === `chart-${i}` && !locked ? 2.4 : 1.4;
      roundRect(ctx, bx, by, colW, 94, 9); ctx.stroke();
      drawText(ctx, `${i + 1}. ${chart.name}`, bx + colW / 2, by + 76,
        { size: 12.5, bold: true, colour: locked ? withAlpha(PARCHMENT, 0.5) : PARCHMENT, align: "center" });
      if (locked) drawText(ctx, "🔒 sealed", bx + colW / 2, by + 40, { size: 15, colour: PARCHMENT, align: "center" });
      else if (stars) drawText(ctx, "★".repeat(stars) + "☆".repeat(3 - stars), bx + colW / 2, by + 90,
        { size: 13, colour: GOLD_BRIGHT, align: "center" });
      else drawText(ctx, `${Math.floor(chart.timeLimit / 60)}:${String(chart.timeLimit % 60).padStart(2, "0")} · 12 entries`, bx + colW / 2, by + 90,
        { size: 11.5, colour: withAlpha(PARCHMENT, 0.75), align: "center" });
    }
  });

  paintButtons(ctx, buttons.slice(24), hoverId);
  drawText(ctx, auditLine, 640, 652, { size: 13.5, colour: withAlpha(PARCHMENT, 0.8), align: "center" });
  drawText(ctx, "Keepers: " + KEEPERS.map((k) => `${k.sigil} ${k.name}`).join("   ·   ") +
    " — each with a habit the ledger can betray",
    640, 678, { size: 12.5, colour: withAlpha(PARCHMENT, 0.65), align: "center" });
  drawText(ctx, "Click either chart to mark a difference · wrong click −5s · hint narrows the search for −15s · hold SPACE to blink-compare · hover for the twin loupe",
    640, 704, { size: 13, colour: withAlpha(PARCHMENT, 0.7), align: "center" });
  drawText(ctx, "Keyboard: WASD/arrows move the crosshair, Enter marks, Q/E works the tide gauge, H hint, P pause, R restart, M mute.",
    640, 726, { size: 13, colour: withAlpha(PARCHMENT, 0.7), align: "center" });

  if (showHelp) paintHelp(ctx);
  return buttons;
}

function paintHelp(ctx) {
  paintCard(ctx, 290, 150, 700, 470, { fill: "rgba(8,22,32,0.97)" });
  drawText(ctx, "How the ledger works", 640, 196, { size: 28, bold: true, colour: GOLD_BRIGHT, align: "center" });
  const lines = [
    "1 · COMPARE. The left chart was drawn before the tide turned; the right chart after.",
    "Twelve entries disagree. Click a difference in EITHER chart to seal it in the ledger.",
    "",
    "2 · WORK THE TIDE. Drag the brass gauge (or Q/E) to raise and lower the sea in both",
    "charts. Starfish and the drowned anchor only show at low water; floating lanterns",
    "and the drifting crate only at high water. Boats and buoys ride the surface.",
    "",
    "3 · READ THE KINDS. Every find is written into the ledger — “barrels: 4 → 3”.",
    "Six current keepers each have a habit: sliding, vanishing, adding, turning,",
    "recounting, repainting. One habit dominates each chart (about 7 of 12).",
    "",
    "4 · ACCUSE. After six finds you may seal an accusation; after twelve you must.",
    "Name the right keeper for +500 and a shot at the third star.",
    "",
    "Tools: hint ring narrows (−15s) · hold SPACE blink-compares · hover loupe",
    "magnifies both charts together · wrong clicks cost 5 seconds.",
  ];
  lines.forEach((line, i) => {
    const wrapped = wrapText(ctx, line, 640, 15);
    wrapped.forEach((w, j) => drawText(ctx, w, 330, 232 + (i + j * 0.0) * 21 + j * 0, { size: 15, colour: PARCHMENT }));
  });
  drawText(ctx, "Click anywhere to close", 640, 592, { size: 13, colour: withAlpha(PARCHMENT, 0.7), align: "center" });
}
