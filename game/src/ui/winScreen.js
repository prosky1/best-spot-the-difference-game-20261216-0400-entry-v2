// Chart complete: the full ledger read back, the accusation verdict,
// score breakdown and stars — the page a clerk would stamp and file.

import { GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { paintCard } from "./frame.js";
import { makeButton, paintButtons } from "./buttons.js";
import { drawText, drawSpaced } from "./text.js";
import { keeperByHabit } from "../data/keepers.js";
import { formatClock } from "../rules/scoring.js";

export function winButtons(hasNext) {
  return [
    makeButton("next", 330, 688, 280, 54, hasNext ? "▶ Next Chart" : "☰ Back to Atlas", { sub: hasNext ? "the tide turns again" : "choose another harbour" }),
    makeButton("replay", 630, 688, 200, 54, "↻ Replay", { sub: "beat your score" }),
    makeButton("atlas", 850, 688, 200, 54, "☰ Atlas", { sub: "24 charts" }),
  ];
}

export function paintWin(ctx, result, hoverId) {
  const { chart, score, stars, accused, culprit, correct, secondsLeft, wrongClicks, hintsUsed, mode } = result;
  drawSpaced(ctx, `${chart.harbour.name.toUpperCase()} · ${chart.name.toUpperCase()} · LEDGER COMPLETE`, 640, 52, { size: 12, spacing: 3 });
  drawText(ctx, correct ? "THE KEEPER CONFESSES" : "THE TIDE KEEPS ITS SECRET", 640, 100,
    { size: 42, bold: true, colour: GOLD_BRIGHT, align: "center" });
  drawText(ctx, correct
    ? `You named ${culprit.name}, who ${culprit.habitLabel}. +500 deduction bonus.`
    : `You accused ${accused ? accused.name : "no one"} — but the hand was ${culprit.name}'s, who ${culprit.habitLabel}.`,
    640, 132, { size: 17, colour: PARCHMENT, align: "center" });
  drawText(ctx, "★".repeat(stars) + "☆".repeat(3 - stars), 640, 176, { size: 40, colour: GOLD_BRIGHT, align: "center" });
  drawText(ctx, `score ${score.toLocaleString("en-US")} · time to spare ${formatClock(secondsLeft)} · wrong clicks ${wrongClicks} · hints ${hintsUsed}${mode === "daily" ? " · daily chart" : ""}`,
    640, 206, { size: 15.5, colour: withAlpha(PARCHMENT, 0.85), align: "center" });

  // The complete ledger, two columns of six.
  paintCard(ctx, 90, 228, 1100, 428);
  drawSpaced(ctx, "THE TWELVE ENTRIES, AS SEALED", 640, 262, { size: 12, spacing: 3 });
  chart.diffs.forEach((diff, i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const x = 130 + col * 545, y = 302 + row * 58;
    const keeper = keeperByHabit(diff.type);
    ctx.fillStyle = keeper.colour;
    ctx.beginPath(); ctx.arc(x + 16, y - 6, 14, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, String(diff.n), x + 16, y, { size: 14, bold: true, colour: "#101c26", align: "center" });
    drawText(ctx, diff.narration, x + 42, y, { size: 16.5, colour: "#fff3d6" });
    drawText(ctx, `${keeper.sigil} ${keeper.habitLabel}`, x + 42, y + 22, { size: 12.5, colour: withAlpha(keeper.colour, 0.9) });
  });
  const buttons = winButtons(result.hasNext);
  paintButtons(ctx, buttons, hoverId);
  return buttons;
}
