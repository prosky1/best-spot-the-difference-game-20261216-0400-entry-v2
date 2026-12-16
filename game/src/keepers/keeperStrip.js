// The keeper strip along the bottom of the play screen: six suspects,
// each with their habit and a live evidence tally. The strip fills as
// you find differences — deduction you can watch happening.

import { KEEPERS } from "../data/keepers.js";
import { GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { paintCard } from "../ui/frame.js";
import { drawText } from "../ui/text.js";
import { evidenceLine, leadingKeeper } from "./deduction.js";

export const STRIP = { x: 20, y: 660, w: 1240, h: 126 };

export function paintKeeperStrip(ctx, tally, foundCount, sealedAccusation) {
  const { x, y, w, h } = STRIP;
  paintCard(ctx, x, y, w, h);
  drawText(ctx, "THE CURRENT KEEPERS — one of them re-drew this chart. Whose habit dominates the ledger?",
    x + 16, y + 24, { size: 15, bold: true, colour: GOLD_BRIGHT });
  drawText(ctx, evidenceLine(tally, foundCount), x + w - 16, y + 24,
    { size: 13, colour: withAlpha(PARCHMENT, 0.8), align: "right" });

  const { keeper: leader, count: leadCount } = leadingKeeper(tally);
  const cardW = (w - 32 - 5 * 10) / 6;
  KEEPERS.forEach((keeper, i) => {
    const cx = x + 16 + i * (cardW + 10);
    const cy = y + 36;
    const isLeader = foundCount >= 3 && keeper.id === leader.id && leadCount >= 2;
    const isSealed = sealedAccusation === keeper.id;
    paintCard(ctx, cx, cy, cardW, 76, {
      fill: isLeader ? "rgba(74,58,28,0.95)" : "rgba(16,36,50,0.92)",
      stroke: isSealed ? "#ff8ac2" : isLeader ? GOLD_BRIGHT : keeper.colour,
    });
    // Sigil medallion.
    ctx.fillStyle = keeper.colour;
    ctx.beginPath(); ctx.arc(cx + 24, cy + 26, 15, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, keeper.sigil, cx + 24, cy + 32, { size: 16, bold: true, colour: "#101c26", align: "center" });
    drawText(ctx, keeper.name, cx + 46, cy + 23, { size: 14.5, bold: true, colour: PARCHMENT });
    drawText(ctx, keeper.habitLabel, cx + 46, cy + 41, { size: 11, colour: withAlpha(PARCHMENT, 0.75) });
    // Evidence pips: one per matching find, seven possible.
    const n = tally[keeper.habit] || 0;
    for (let p = 0; p < 7; p++) {
      ctx.fillStyle = p < n ? keeper.colour : "rgba(232,220,192,0.16)";
      ctx.beginPath(); ctx.arc(cx + 18 + p * 17, cy + 62, 6, 0, Math.PI * 2); ctx.fill();
    }
    drawText(ctx, `×${n}`, cx + cardW - 14, cy + 67, { size: 15, bold: true, colour: keeper.colour, align: "right" });
    if (isSealed) drawText(ctx, "SEALED", cx + cardW - 14, cy + 20, { size: 10.5, bold: true, colour: "#ff8ac2", align: "right" });
  });
}
