// Campaign progress in localStorage: unlocked charts, stars, best scores.
// Everything degrades gracefully when storage is unavailable (file://,
// private mode, the hosted display copy).

const KEY = "tide-ledger-progress-v1";

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { unlocked: 1, stars: {}, best: {}, dailyBest: {} };
    const parsed = JSON.parse(raw);
    return {
      unlocked: Math.max(1, parsed.unlocked || 1),
      stars: parsed.stars || {},
      best: parsed.best || {},
      dailyBest: parsed.dailyBest || {},
    };
  } catch {
    return { unlocked: 1, stars: {}, best: {}, dailyBest: {} };
  }
}

export function saveProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* play on without saving */ }
}

export function recordChartResult(progress, chartId, chartIndex, score, stars) {
  progress.stars[chartId] = Math.max(progress.stars[chartId] || 0, stars);
  progress.best[chartId] = Math.max(progress.best[chartId] || 0, score);
  if (chartIndex + 2 > progress.unlocked) progress.unlocked = chartIndex + 2;
  saveProgress(progress);
  return progress;
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
}
