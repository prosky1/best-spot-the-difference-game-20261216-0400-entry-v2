// Play controls panel: hint, blink-compare, accuse, pause, restart and
// atlas buttons, plus the keyboard legend. Buttons are registered here
// and dispatched by main.js.

import { paintCard } from "./frame.js";
import { makeButton, paintButtons } from "./buttons.js";
import { drawText } from "./text.js";
import { PARCHMENT, withAlpha } from "../paint/palette.js";

export const CONTROLS_BOX = { x: 700, y: 548, w: 560, h: 104 };

export function playButtons(state) {
  const { x, y } = CONTROLS_BOX;
  const bw = 128, gap = 10;
  const canAccuse = state.foundCount >= 6 || state.left === 0;
  return [
    makeButton("hint", x + 14, y + 14, bw, 46, "◍ Hint", { sub: "narrows · −15s" }),
    makeButton("blink", x + 14 + (bw + gap), y + 14, bw, 46, "◐ Blink", { sub: "hold SPACE" }),
    makeButton("accuse", x + 14 + 2 * (bw + gap), y + 14, bw, 46, "⚖ Accuse",
      { sub: canAccuse ? "name the keeper" : "find 6 first", disabled: !canAccuse, accent: "#ff8ac2" }),
    makeButton("pause", x + 14 + 3 * (bw + gap), y + 14, bw, 46, "❚❚ Pause", { sub: "P" }),
    makeButton("restart", x + 14, y + 68, bw, 28, "↻ Restart"),
    makeButton("atlas", x + 14 + (bw + gap), y + 68, bw, 28, "☰ Atlas"),
    makeButton("sound", x + 14 + 2 * (bw + gap), y + 68, bw, 28, state.muted ? "♪ Sound off" : "♪ Sound on"),
    makeButton("daily", x + 14 + 3 * (bw + gap), y + 68, bw, 28, "☀ Daily"),
  ];
}

export function paintControls(ctx, state, hoverId) {
  const { x, y, w, h } = CONTROLS_BOX;
  paintCard(ctx, x, y, w, h);
  paintButtons(ctx, playButtons(state), hoverId);
  void drawText; void PARCHMENT; void withAlpha;
}
