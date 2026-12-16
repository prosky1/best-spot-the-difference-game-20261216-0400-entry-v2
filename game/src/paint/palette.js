// Small colour helpers shared by every painter: alpha, shade, gradients.

export function withAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  stops.forEach((colour, i) => grad.addColorStop(i / (stops.length - 1), colour));
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  return grad;
}

export const GOLD = "#d8b25a";
export const GOLD_BRIGHT = "#f4d98a";
export const PARCHMENT = "#e8dcc0";
export const INK = "#101c26";
