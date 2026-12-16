// Canvas text helpers: serif ledger type, letterspaced small caps,
// and word wrapping for narration lines.

export function ledgerFont(size, bold = false) {
  return `${bold ? "bold " : ""}${size}px Georgia, "Times New Roman", serif`;
}

export function drawText(ctx, text, x, y, { size = 15, bold = false, colour = "#e8dcc0", align = "left", alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = ledgerFont(size, bold);
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawSpaced(ctx, text, x, y, { size = 12, colour = "#d8b25a", align = "center", spacing = 3 } = {}) {
  ctx.save();
  ctx.font = ledgerFont(size, true);
  ctx.fillStyle = colour;
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing;
  let cx = align === "center" ? x - total / 2 : x;
  ctx.textAlign = "left";
  [...text].forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i]; });
  ctx.restore();
}

export function wrapText(ctx, text, maxWidth, size = 14) {
  ctx.font = ledgerFont(size);
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line); line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}
