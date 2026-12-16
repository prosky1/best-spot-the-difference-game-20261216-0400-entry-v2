// Find burst particles: gilt sparks and harbour spray kicked up from the
// marker on both panels. Cosmetic only — Math.random is welcome here.

export function burstParticles(list, x, y, colour = "#f4d98a", count = 22) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    list.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 46,
      life: 0.55 + Math.random() * 0.5,
      born: performance.now(),
      r: 1.6 + Math.random() * 2.6,
      colour,
    });
  }
}

export function paintParticles(ctx, list, now, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    const age = (now - p.born) / 1000;
    if (age > p.life) { list.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    ctx.save();
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
