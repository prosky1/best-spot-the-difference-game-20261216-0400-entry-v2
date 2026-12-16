// The found-log: a parchment ledger strip under the charts where every
// discovery is written as a clerk's sentence, newest first, with the
// keeper-habit tag that feeds the deduction.

import { GOLD, PARCHMENT, withAlpha } from "../paint/palette.js";
import { paintCard } from "./frame.js";
import { drawText, drawSpaced } from "./text.js";
import { keeperByHabit } from "../data/keepers.js";

export const LEDGER_BOX = { x: 20, y: 548, w: 560, h: 104 };

export function paintLedgerLog(ctx, entries, message) {
  const { x, y, w, h } = LEDGER_BOX;
  paintCard(ctx, x, y, w, h);
  drawSpaced(ctx, "THE LEDGER — WHAT THE TIDE CHANGED", x + 16, y + 22, { size: 11, align: "left", spacing: 1.8 });
  ctx.strokeStyle = withAlpha(GOLD, 0.4); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 30); ctx.lineTo(x + w - 14, y + 30); ctx.stroke();

  const shown = entries.slice(-3).reverse();
  if (!shown.length) {
    drawText(ctx, "Nothing entered yet. Click a difference in either chart —", x + 16, y + 56, { size: 14.5, colour: withAlpha(PARCHMENT, 0.8) });
    drawText(ctx, "or drag the tide gauge: some entries only surface at low or high water.", x + 16, y + 78, { size: 14.5, colour: withAlpha(PARCHMENT, 0.8) });
  }
  shown.forEach((entry, i) => {
    const ly = y + 52 + i * 22;
    const keeper = keeperByHabit(entry.diff.type);
    ctx.fillStyle = keeper.colour;
    ctx.beginPath(); ctx.arc(x + 26, ly - 5, 10, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, String(entry.diff.n), x + 26, ly, { size: 12, bold: true, colour: "#101c26", align: "center" });
    drawText(ctx, entry.diff.narration, x + 46, ly, { size: 15, colour: i === 0 ? "#fff3d6" : withAlpha(PARCHMENT, 0.82) });
    drawText(ctx, keeper.sigil, x + w - 24, ly, { size: 16, bold: true, colour: keeper.colour, align: "center" });
  });
  if (message) {
    drawText(ctx, message, x + w - 16, y + 22, { size: 12.5, bold: true, colour: "#ffb35c", align: "right" });
  }
}
