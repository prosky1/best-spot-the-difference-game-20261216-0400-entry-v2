// Quay props and sky details: barrels, crates, lamps, bunting, signs,
// awnings, doors, windows, smoke, gulls, moon, stars, crowd, and the
// tide-gated secrets (starfish, anchor, lanterns, drifting crate).

import { withAlpha, shade } from "./palette.js";

export function paintBarrels(ctx, item, y) {
  const spots = [[-16, 0], [2, 0], [20, 0], [-7, -24], [11, -24]];
  for (let i = 0; i < Math.min(item.count, spots.length); i++) {
    const [dx, dy] = spots[i];
    const x = item.x + dx, top = y + dy - 26;
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.moveTo(x - 9, top); ctx.quadraticCurveTo(x - 12, top + 13, x - 9, top + 26);
    ctx.lineTo(x + 9, top + 26); ctx.quadraticCurveTo(x + 12, top + 13, x + 9, top);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(item.color, 1.35);
    ctx.beginPath(); ctx.ellipse(x, top, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(30,20,12,0.7)"; ctx.lineWidth = 2;
    [6, 19].forEach((off) => { ctx.beginPath(); ctx.moveTo(x - 10, top + off); ctx.lineTo(x + 10, top + off); ctx.stroke(); });
  }
}

export function paintCrates(ctx, item, y) {
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(item.rot * 0.4);
  const spots = [[-15, -26], [13, -26], [-2, -52], [24, -52]];
  for (let i = 0; i < Math.min(item.count, spots.length); i++) {
    const [x, top] = spots[i];
    ctx.fillStyle = item.color;
    ctx.fillRect(x - 13, top, 26, 26);
    ctx.strokeStyle = "rgba(60,40,20,0.8)"; ctx.lineWidth = 2;
    ctx.strokeRect(x - 13, top, 26, 26);
    ctx.beginPath();
    ctx.moveTo(x - 13, top); ctx.lineTo(x + 13, top + 26);
    ctx.moveTo(x + 13, top); ctx.lineTo(x - 13, top + 26);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintLamp(ctx, item, y) {
  ctx.strokeStyle = "#1d2a34"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(item.x, y); ctx.lineTo(item.x, y - 64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(item.x, y - 64); ctx.quadraticCurveTo(item.x + 10, y - 72, item.x + 15, y - 62); ctx.stroke();
  const glow = ctx.createRadialGradient(item.x + 15, y - 56, 2, item.x + 15, y - 56, 34);
  glow.addColorStop(0, withAlpha(item.color, 0.75));
  glow.addColorStop(1, withAlpha(item.color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(item.x + 15, y - 56, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = item.color;
  ctx.beginPath(); ctx.arc(item.x + 15, y - 56, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#1d2a34"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(item.x + 7, y - 64); ctx.lineTo(item.x + 23, y - 64); ctx.lineTo(item.x + 15, y - 72); ctx.closePath();
  ctx.fillStyle = "#1d2a34"; ctx.fill();
}

export function paintBunting(ctx, item, y) {
  const span = 210;
  const x0 = item.x - span / 2, x1 = item.x + span / 2;
  ctx.strokeStyle = "rgba(20,28,36,0.8)"; ctx.lineWidth = 2;
  [-1, 1].forEach((side) => {
    const px = item.x + side * span / 2;
    ctx.beginPath(); ctx.moveTo(px, y + 92); ctx.lineTo(px, y - 12); ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(x0, y - 10);
  ctx.quadraticCurveTo(item.x, y + 30, x1, y - 10);
  ctx.stroke();
  for (let i = 0; i < item.count; i++) {
    const t = (i + 0.5) / item.count;
    const x = x0 + span * t;
    const yy = y - 10 + Math.sin(t * Math.PI) * 20;
    ctx.fillStyle = i % 2 ? item.color2 : item.color;
    ctx.beginPath();
    ctx.moveTo(x - 9, yy); ctx.lineTo(x + 9, yy); ctx.lineTo(x, yy + 17);
    ctx.closePath(); ctx.fill();
  }
}

export function paintWindows(ctx, item, y) {
  const n = item.count;
  const spacing = 21 * item.s;
  for (let i = 0; i < n; i++) {
    const x = item.x + (i - (n - 1) / 2) * spacing;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 17);
    glow.addColorStop(0, withAlpha(item.color, 0.55));
    glow.addColorStop(1, withAlpha(item.color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(x - 17, y - 17, 34, 34);
    ctx.fillStyle = item.color;
    ctx.fillRect(x - 6, y - 9, 12, 18);
    ctx.strokeStyle = "rgba(20,16,10,0.85)"; ctx.lineWidth = 1.6;
    ctx.strokeRect(x - 6, y - 9, 12, 18);
    ctx.beginPath();
    ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9);
    ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y);
    ctx.stroke();
  }
}

export function paintDoor(ctx, item, y) {
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.moveTo(item.x - 11, y); ctx.lineTo(item.x - 11, y - 30);
  ctx.quadraticCurveTo(item.x, y - 42, item.x + 11, y - 30);
  ctx.lineTo(item.x + 11, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#f4d98a";
  ctx.beginPath(); ctx.arc(item.x + 6, y - 17, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(item.x - 8, y - 28, 4, 26);
}

export function paintAwning(ctx, item, y) {
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(item.rot * 0.5);
  const w = 62 * item.s;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? item.color2 : item.color;
    const x = -w / 2 + (w / 6) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + w / 6, 0); ctx.lineTo(x + w / 6 + 4, 15); ctx.lineTo(x + 4, 15);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w / 12 + 4, 15, w / 12, 0, Math.PI); ctx.fill();
  }
  ctx.restore();
}

export function paintSign(ctx, item, y) {
  ctx.save();
  ctx.translate(item.x, y);
  ctx.strokeStyle = "#1d2a34"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, -4); ctx.stroke();
  ctx.rotate(item.rot);
  ctx.fillStyle = item.color;
  ctx.beginPath();
  ctx.moveTo(-17, -4); ctx.lineTo(17, -4); ctx.lineTo(17, 15); ctx.lineTo(-17, 15);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f4d98a"; ctx.lineWidth = 2; ctx.strokeRect(-17, -4, 34, 19);
  ctx.fillStyle = "#fff8e2";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("⚓", 0, 6);
  ctx.restore();
}

export function paintSmoke(ctx, item, y) {
  for (let i = 0; i < item.count; i++) {
    const x = item.x + i * 11, yy = y - i * 13;
    const r = 6 + i * 3.4;
    ctx.fillStyle = `rgba(226,232,236,${0.62 - i * 0.1})`;
    ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.55, yy + 2, r * 0.7, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintBirds(ctx, item, y) {
  ctx.strokeStyle = "rgba(16,24,34,0.88)";
  ctx.lineWidth = 2.2; ctx.lineCap = "round";
  for (let i = 0; i < item.count; i++) {
    const x = item.x + (i % 3) * 26 - 26 + Math.floor(i / 3) * 12;
    const yy = y + Math.floor(i / 3) * 17 + (i % 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 9, yy);
    ctx.quadraticCurveTo(x - 3, yy - 6, x, yy);
    ctx.quadraticCurveTo(x + 3, yy - 6, x + 9, yy);
    ctx.stroke();
  }
}

export function paintMoon(ctx, item, y) {
  const glow = ctx.createRadialGradient(item.x, y, 4, item.x, y, 52);
  glow.addColorStop(0, withAlpha(item.color, 0.5));
  glow.addColorStop(1, withAlpha(item.color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(item.x, y, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = item.color;
  ctx.beginPath(); ctx.arc(item.x, y, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(160,150,130,0.5)";
  [[-6, -4, 4], [7, 5, 3], [2, -10, 2.6]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(item.x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
  });
}

export function paintStars(ctx, item, y) {
  for (let i = 0; i < item.count; i++) {
    const x = item.x + Math.sin(i * 2.7) * 120 + i * 9;
    const yy = y + Math.cos(i * 1.9) * 26;
    ctx.fillStyle = item.color;
    ctx.save();
    ctx.translate(x, yy);
    ctx.beginPath();
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      const r = p % 2 ? 2 : 6;
      p === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

export function paintCrowd(ctx, item, y) {
  const coats = ["#31465e", "#6e3444", "#2e5e4e", "#7a5a2c", "#4a3a6e", "#83392b"];
  for (let i = 0; i < item.count; i++) {
    const x = item.x + (i - (item.count - 1) / 2) * 17;
    const hgt = 30 + ((i * 7) % 9);
    ctx.fillStyle = coats[i % coats.length];
    ctx.beginPath();
    ctx.moveTo(x - 6, y); ctx.lineTo(x - 4, y - hgt + 10); ctx.lineTo(x + 4, y - hgt + 10); ctx.lineTo(x + 6, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d9b48f";
    ctx.beginPath(); ctx.arc(x, y - hgt + 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#22303c";
    ctx.fillRect(x - 6, y - hgt - 2, 12, 3.4);
  }
}

export function paintLighthouseLamp(ctx, item, y) {
  const glow = ctx.createRadialGradient(item.x, y, 2, item.x, y, 40);
  glow.addColorStop(0, withAlpha(item.color, 0.9));
  glow.addColorStop(1, withAlpha(item.color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(item.x, y, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = item.color;
  ctx.fillRect(item.x - 7, y - 10, 14, 20);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillRect(item.x - 3, y - 7, 6, 14);
}

export function paintLighthouseStripes(ctx, item, y) {
  for (let i = 0; i < item.count; i++) {
    const yy = y - 58 + i * 42;
    const half = 11.5 + i * 1.6;
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.moveTo(item.x - half, yy); ctx.lineTo(item.x + half, yy);
    ctx.lineTo(item.x + half + 1.4, yy + 21); ctx.lineTo(item.x - half - 1.4, yy + 21);
    ctx.closePath(); ctx.fill();
  }
}

export function paintMudbank(ctx, item, y) {
  ctx.fillStyle = "rgba(88,66,46,0.85)";
  ctx.beginPath(); ctx.ellipse(item.x, y + 8, 86, 17, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < item.count; i++) {
    const x = item.x + (i - (item.count - 1) / 2) * 34;
    ctx.save();
    ctx.translate(x, y + (i % 2) * 7);
    ctx.rotate(i * 0.8);
    ctx.fillStyle = item.color;
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
      const r = p % 2 ? 4.5 : 11;
      p === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function paintAnchor(ctx, item, y) {
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(item.rot + 0.5);
  ctx.strokeStyle = item.color; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-15, -12); ctx.lineTo(15, -12); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 6, 19, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = item.color;
  [[-18, 12], [18, 12]].forEach(([x, yy]) => {
    ctx.beginPath(); ctx.moveTo(x, yy - 9); ctx.lineTo(x + (x < 0 ? -7 : 7), yy + 3); ctx.lineTo(x + (x < 0 ? 7 : -7), yy + 3);
    ctx.closePath(); ctx.fill();
  });
  ctx.beginPath(); ctx.arc(0, -30, 6, 0, Math.PI * 2);
  ctx.strokeStyle = item.color; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}

export function paintLanterns(ctx, item, y) {
  for (let i = 0; i < item.count; i++) {
    const x = item.x + (i - (item.count - 1) / 2) * 42 + Math.sin(i * 3.1) * 7;
    const yy = y + Math.cos(i * 2.2) * 10;
    const glow = ctx.createRadialGradient(x, yy, 1, x, yy, 22);
    glow.addColorStop(0, withAlpha(item.color, 0.8));
    glow.addColorStop(1, withAlpha(item.color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, yy, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = item.color;
    ctx.beginPath(); ctx.ellipse(x, yy, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,10,0.7)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x, yy, 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, yy); ctx.lineTo(x + 8, yy); ctx.stroke();
  }
}

export function paintFloatingCrate(ctx, item, y) {
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(item.rot + 0.14);
  ctx.fillStyle = item.color;
  ctx.fillRect(-17, -15, 34, 30);
  ctx.strokeStyle = "rgba(60,40,20,0.85)"; ctx.lineWidth = 2.4;
  ctx.strokeRect(-17, -15, 34, 30);
  ctx.beginPath();
  ctx.moveTo(-17, -15); ctx.lineTo(17, 15);
  ctx.moveTo(17, -15); ctx.lineTo(-17, 15);
  ctx.stroke();
  ctx.restore();
}
