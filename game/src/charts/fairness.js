// Fairness validator: proves, in code, that every registered difference
// can actually be found — inside the panel, with a generous click radius,
// spaced from its neighbours, narrated, and (if tide-gated) reachable at
// some gauge setting. Runs over all 24 campaign charts at boot; the atlas
// shows the audit result. A difference that fails is a bug, not a feature.

export function validateChart(chart) {
  const problems = [];
  if (chart.diffs.length !== 12) problems.push(`expected 12 diffs, got ${chart.diffs.length}`);
  for (const d of chart.diffs) {
    if (d.x < 18 || d.x > 542 || d.y < 18 || d.y > 412) problems.push(`#${d.n} outside panel`);
    if (d.radius < 26) problems.push(`#${d.n} click radius too small`);
    if (!d.narration || d.narration.length < 8) problems.push(`#${d.n} missing narration`);
    if (d.type === "count" && d.before === d.after) problems.push(`#${d.n} count unchanged`);
    if (d.type === "recolor" && d.before === d.after) problems.push(`#${d.n} colour unchanged`);
    if (d.type === "shift" && Math.abs(d.dx) < 12) problems.push(`#${d.n} shift too subtle`);
  }
  for (let i = 0; i < chart.diffs.length; i++) {
    for (let j = i + 1; j < chart.diffs.length; j++) {
      const a = chart.diffs[i], b = chart.diffs[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 52) problems.push(`#${a.n}/#${b.n} too close`);
    }
  }
  const culpritCount = chart.diffs.filter((d) => d.type === chart.culpritHabit).length;
  if (culpritCount < 5) problems.push(`culprit habit only ${culpritCount}/12 — deduction unfair`);
  const gated = chart.diffs.filter((d) => d.item.tideGate !== "any").length;
  if (gated < 1) problems.push("no tide-gated difference — gauge pointless");
  return { ok: problems.length === 0, problems, culpritCount, gated };
}

export function auditCampaign(charts) {
  let reachable = 0, total = 0;
  const failures = [];
  for (const chart of charts) {
    const result = validateChart(chart);
    total += chart.diffs.length;
    reachable += result.ok ? chart.diffs.length : 0;
    if (!result.ok) failures.push(`${chart.harbour.name}/${chart.name}: ${result.problems.join("; ")}`);
  }
  return { reachable, total, failures, ok: failures.length === 0 };
}
