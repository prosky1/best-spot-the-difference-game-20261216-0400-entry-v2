// The accusation: six keeper cards with their evidence tallies. Seal a
// name — if the chart is complete the verdict follows at once; if you
// accuse early, the seal rides along and pays out at the end.

import { KEEPERS } from "../data/keepers.js";
import { GOLD, GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { paintCard } from "../ui/frame.js";
import { makeButton, paintButtons } from "../ui/buttons.js";
import { drawText, drawSpaced } from "../ui/text.js";
import { evidenceLine } from "./deduction.js";

export function accuseButtons() {
  const buttons = KEEPERS.map((keeper, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    return makeButton(`keeper-${keeper.id}`, 70 + col * 392, 238 + row * 196, 368, 176, "");
  });
  buttons.push(makeButton("back", 490, 662, 300, 52, "← Back to the charts", { sub: "keep hunting" }));
  return buttons;
}

export function paintAccuse(ctx, chart, tally, foundCount, sealed, hoverId) {
  drawSpaced(ctx, `${chart.harbour.name.toUpperCase()} · ${chart.name.toUpperCase()}`, 640, 58, { size: 12, spacing: 3 });
  drawText(ctx, "ACCUSE THE KEEPER", 640, 108, { size: 44, bold: true, colour: GOLD_BRIGHT, align: "center" });
  drawText(ctx, foundCount >= 12
    ? "All twelve entries are sealed. One habit dominates the ledger — name its keeper."
    : `${foundCount} of 12 entries sealed. Seal an accusation now and it rides to the end of the chart (+500 if right).`,
    640, 140, { size: 16.5, colour: PARCHMENT, align: "center" });
  drawText(ctx, evidenceLine(tally, foundCount), 640, 168, { size: 15, colour: "#9fdcf2", align: "center" });
  drawText(ctx, "Evidence so far — one pip per matching find:", 640, 200, { size: 13.5, colour: withAlpha(PARCHMENT, 0.75), align: "center" });

  const buttons = accuseButtons();
  KEEPERS.forEach((keeper, i) => {
    const b = buttons[i];
    const n = tally[keeper.habit] || 0;
    const hover = hoverId === b.id;
    paintCard(ctx, b.x, b.y, b.w, b.h, {
      fill: hover ? "rgba(40,52,66,0.97)" : "rgba(13,32,44,0.94)",
      stroke: sealed === keeper.id ? "#ff8ac2" : hover ? GOLD_BRIGHT : keeper.colour,
    });
    ctx.fillStyle = keeper.colour;
    ctx.beginPath(); ctx.arc(b.x + 52, b.y + 54, 32, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, keeper.sigil, b.x + 52, b.y + 66, { size: 32, bold: true, colour: "#101c26", align: "center" });
    drawText(ctx, keeper.name, b.x + 100, b.y + 48, { size: 24, bold: true, colour: PARCHMENT });
    drawText(ctx, keeper.habitLabel, b.x + 100, b.y + 74, { size: 15, colour: keeper.colour });
    drawText(ctx, `“${keeper.motto}”`, b.x + 100, b.y + 98, { size: 13.5, colour: withAlpha(PARCHMENT, 0.7) });
    for (let p = 0; p < 7; p++) {
      ctx.fillStyle = p < n ? keeper.colour : "rgba(232,220,192,0.15)";
      ctx.beginPath(); ctx.arc(b.x + 40 + p * 34, b.y + 138, 11, 0, Math.PI * 2); ctx.fill();
    }
    drawText(ctx, `${n} matching`, b.x + b.w - 22, b.y + 144, { size: 16, bold: true, colour: keeper.colour, align: "right" });
    if (sealed === keeper.id) drawText(ctx, "⚖ SEALED", b.x + b.w - 22, b.y + 34, { size: 14, bold: true, colour: "#ff8ac2", align: "right" });
    void GOLD;
  });
  paintButtons(ctx, buttons.slice(6), hoverId);
  return buttons;
}
