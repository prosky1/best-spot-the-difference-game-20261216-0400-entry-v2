// Brass ledger buttons, drawn on canvas and hit-tested by rectangle.
// Each screen registers its buttons for the frame; main.js dispatches.

import { GOLD, GOLD_BRIGHT, PARCHMENT, withAlpha } from "../paint/palette.js";
import { roundRect } from "../tide/tideGauge.js";
import { ledgerFont } from "./text.js";

export function makeButton(id, x, y, w, h, label, opts = {}) {
  return { id, x, y, w, h, label, sub: opts.sub || "", disabled: !!opts.disabled, accent: opts.accent || GOLD };
}

export function paintButton(ctx, button, hoverId) {
  const hover = hoverId === button.id && !button.disabled;
  ctx.save();
  ctx.globalAlpha = button.disabled ? 0.42 : 1;
  const grad = ctx.createLinearGradient(button.x, button.y, button.x, button.y + button.h);
  grad.addColorStop(0, hover ? "#4a3a1c" : "#332814");
  grad.addColorStop(1, hover ? "#2c2110" : "#211a0c");
  ctx.fillStyle = grad;
  roundRect(ctx, button.x, button.y, button.w, button.h, 8); ctx.fill();
  ctx.strokeStyle = hover ? GOLD_BRIGHT : withAlpha(button.accent, 0.85);
  ctx.lineWidth = hover ? 2.2 : 1.5;
  ctx.stroke();
  ctx.fillStyle = hover ? GOLD_BRIGHT : PARCHMENT;
  ctx.font = ledgerFont(button.sub ? 15 : 14.5, true);
  ctx.textAlign = "center";
  ctx.fillText(button.label, button.x + button.w / 2, button.y + (button.sub ? 21 : button.h / 2 + 5));
  if (button.sub) {
    ctx.font = ledgerFont(11);
    ctx.fillStyle = withAlpha(PARCHMENT, 0.75);
    ctx.fillText(button.sub, button.x + button.w / 2, button.y + 38);
  }
  ctx.restore();
}

export function paintButtons(ctx, buttons, hoverId) {
  for (const button of buttons) paintButton(ctx, button, hoverId);
}

export function buttonAt(buttons, x, y) {
  return buttons.find((b) => !b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}
