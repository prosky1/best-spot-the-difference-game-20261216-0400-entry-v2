// Scoring: finds pay more inside a streak, hints and wrong clicks cost
// time (not points), the accusation pays a deduction bonus, and leftover
// time converts at the end. Stars reward speed + a correct accusation.

export const POINTS = {
  findBase: 100,
  streakStep: 25,
  accuseCorrect: 500,
  accuseWrong: 0,
  timeBonusPerSecond: 4,
  wrongClickSeconds: 5,
  hintSeconds: 15,
  rushFindSeconds: 4,
};

export function findPoints(streak) {
  return POINTS.findBase + Math.min(streak, 8) * POINTS.streakStep;
}

export function starRating({ secondsLeft, timeLimit, accusedCorrectly, wrongClicks, hintsUsed }) {
  const timeFrac = timeLimit > 0 ? secondsLeft / timeLimit : 0;
  let stars = 1;
  if (timeFrac > 0.18 && wrongClicks <= 6) stars = 2;
  if (timeFrac > 0.38 && accusedCorrectly && wrongClicks <= 3 && hintsUsed <= 2) stars = 3;
  if (!accusedCorrectly && stars === 3) stars = 2;
  return stars;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
