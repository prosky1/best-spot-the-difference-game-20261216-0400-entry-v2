// The Tide Ledger — boot, screens, input and the main loop.
// Twin harbour charts, one tide apart: spot twelve differences, work
// the tide gauge to surface gated entries, read the ledger's kinds of
// change, and accuse the current keeper whose habit dominates.

import { buildCampaign, buildChart, campaignAuditLine } from "./charts/chartFactory.js";
import { dailyChartSpec, rushChartSpec } from "./charts/dailySeed.js";
import { HARBOURS } from "./data/harbours.js";
import { keeperById } from "./data/keepers.js";
import { loadProgress, recordChartResult, saveProgress } from "./core/storage.js";
import { clamp } from "./core/rng.js";
import * as audio from "./core/audio.js";
import { renderPanel } from "./paint/scenePainter.js";
import { paintBackdrop, paintPanelFrame } from "./ui/frame.js";
import { paintHud } from "./ui/hud.js";
import { paintLedgerLog } from "./ui/ledgerLog.js";
import { paintControls, playButtons } from "./ui/controls.js";
import { paintKeeperStrip } from "./keepers/keeperStrip.js";
import { paintTideGauge, gaugeTideAt, GAUGE } from "./tide/tideGauge.js";
import { paintMarkers, paintClickRipples } from "./ui/markers.js";
import { paintLoupe } from "./ui/loupe.js";
import { paintHintRing } from "./ui/hintRing.js";
import { burstParticles, paintParticles } from "./ui/particles.js";
import { paintAtlas } from "./ui/atlasScreen.js";
import { paintAccuse } from "./keepers/accuseScreen.js";
import { paintWin } from "./ui/winScreen.js";
import { paintPause, paintLose } from "./ui/pauseOverlay.js";
import { buttonAt } from "./ui/buttons.js";
import { judgeClick, nearestUnfound } from "./rules/clickJudge.js";
import { tallyEvidence } from "./keepers/deduction.js";
import { POINTS, findPoints, starRating } from "./rules/scoring.js";
import { modeRules } from "./rules/modes.js";
import { itemScreenPos, PANEL_W, PANEL_H } from "./tide/tideRules.js";
import { tideGateHint } from "./charts/narration.js";

const W = 1280, H = 800;
const PANEL_A = { x: 20, y: 104 };
const PANEL_B = { x: 700, y: 104 };

const canvas = document.getElementById("ledger-canvas");
const ctx = canvas.getContext("2d");

const campaign = buildCampaign();
const auditLine = campaignAuditLine(campaign);
console.info(`[tide-ledger] ${auditLine}`);

const state = {
  screen: "atlas",
  progress: loadProgress(),
  chart: null,
  spec: null,
  mode: "campaign",
  tide: 0.5,
  renderedTide: -1,
  panelCanvases: { A: null, B: null },
  secondsLeft: 0,
  score: 0,
  streak: 0,
  wrongClicks: 0,
  hintsUsed: 0,
  ledger: [],
  sealedAccusation: null,
  paused: false,
  blinkHeld: false,
  hint: null,
  ripples: [],
  particles: [],
  message: "",
  messageUntil: 0,
  hoverId: null,
  mouse: { x: -99, y: -99, panel: null, lx: 0, ly: 0 },
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  draggingGauge: false,
  showHelp: false,
  result: null,
  pendingFinishAt: 0,
  buttons: [],
};

const foundCount = () => state.chart ? state.chart.diffs.filter((d) => d.found).length : 0;
const leftCount = () => state.chart ? state.chart.diffs.length - foundCount() : 12;

function campaignSpec(index) {
  const harbourIndex = Math.floor(index / 3);
  return {
    harbourIndex, tier: index % 3, index, mode: "campaign",
    seed: campaign[index].seed, name: HARBOURS[harbourIndex].chartNames[index % 3],
    id: `chart-${index}`,
  };
}

function startChart(spec) {
  state.spec = spec;
  state.mode = spec.mode;
  state.chart = buildChart(spec);
  state.tide = 0.5;
  state.renderedTide = -1;
  state.secondsLeft = state.chart.timeLimit;
  state.score = 0;
  state.streak = 0;
  state.wrongClicks = 0;
  state.hintsUsed = 0;
  state.ledger = [];
  state.sealedAccusation = null;
  state.paused = false;
  state.hint = null;
  state.ripples = [];
  state.particles = [];
  state.message = "";
  state.result = null;
  state.pendingFinishAt = 0;
  state.screen = "play";
  refreshPanels(true);
}

function refreshPanels(force = false) {
  if (!state.chart) return;
  if (!force && Math.abs(state.tide - state.renderedTide) < 0.004) return;
  state.renderedTide = state.tide;
  state.panelCanvases.A = renderPanel(state.chart, "A", state.tide);
  state.panelCanvases.B = renderPanel(state.chart, "B", state.tide);
  audio.setTideAudioLevel(state.tide);
}

function setTide(value) {
  const next = clamp(value, 0, 1);
  if (Math.abs(next - state.tide) > 0.02) audio.playTideShift();
  state.tide = next;
  refreshPanels();
}

function say(message, seconds = 3.2) {
  state.message = message;
  state.messageUntil = performance.now() + seconds * 1000;
}

function applyFind(diff, panel, lx, ly) {
  diff.found = true;
  diff.foundAt = performance.now();
  const points = findPoints(state.streak);
  state.score += points;
  state.streak += 1;
  if (modeRules(state.mode).findBonusSeconds) state.secondsLeft += modeRules(state.mode).findBonusSeconds;
  state.ledger.push({ diff, points });
  state.hint = null;
  audio.playFind(state.streak);
  const pos = itemScreenPos(diff.item, state.tide);
  for (const origin of [PANEL_A, PANEL_B]) {
    burstParticles(state.particles, origin.x + pos.x, origin.y + pos.y);
    state.ripples.push({ x: origin.x + pos.x, y: origin.y + pos.y, at: performance.now(), kind: "found" });
  }
  say(`+${points} · ${leftCount()} left`);
  if (leftCount() === 0) state.pendingFinishAt = performance.now() + 1100;
  void panel; void lx; void ly;
}

function clickPanel(panel, lx, ly) {
  if (state.screen !== "play" || state.paused || !state.chart) return null;
  const origin = panel === "A" ? PANEL_A : PANEL_B;
  const { verdict, diff } = judgeClick(state.chart, lx, ly, state.tide);
  if (verdict === "found") {
    applyFind(diff, panel, lx, ly);
  } else if (verdict === "gated") {
    audio.playHint();
    state.ripples.push({ x: origin.x + lx, y: origin.y + ly, at: performance.now(), kind: "gated" });
    say(`Something stirs there — it ${tideGateHint(diff)}`, 4);
  } else {
    state.wrongClicks += 1;
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - POINTS.wrongClickSeconds);
    audio.playWrong();
    state.ripples.push({ x: origin.x + lx, y: origin.y + ly, at: performance.now(), kind: "wrong" });
    say(`Not an entry. −${POINTS.wrongClickSeconds}s`);
  }
  return verdict;
}

function useHint() {
  if (state.screen !== "play" || state.paused || leftCount() === 0) return;
  const diff = nearestUnfound(state.chart, state.tide);
  if (!diff) return;
  state.hintsUsed += 1;
  state.secondsLeft = Math.max(0, state.secondsLeft - POINTS.hintSeconds);
  state.hint = { diff, at: performance.now() };
  audio.playHint();
  say(`Hint ring narrowing · −${POINTS.hintSeconds}s`);
}

function accuse(keeperId) {
  state.sealedAccusation = keeperId;
  const keeper = keeperById(keeperId);
  if (leftCount() === 0) finishChart();
  else {
    state.screen = "play";
    say(`Accusation sealed: ${keeper.name}. Finish the ledger.`, 4);
  }
}

function finishChart() {
  const chart = state.chart;
  const accused = state.sealedAccusation ? keeperById(state.sealedAccusation) : null;
  const correct = !!accused && accused.id === chart.culprit.id;
  if (correct && modeRules(state.mode).accuseBonus) state.score += POINTS.accuseCorrect;
  state.score += Math.floor(state.secondsLeft) * POINTS.timeBonusPerSecond;
  const stars = starRating({
    secondsLeft: state.secondsLeft, timeLimit: chart.timeLimit,
    accusedCorrectly: correct, wrongClicks: state.wrongClicks, hintsUsed: state.hintsUsed,
  });
  audio.playAccuse(correct);
  if (correct) audio.playWin();
  if (state.mode === "campaign") {
    recordChartResult(state.progress, chart.id, chart.index, state.score, stars);
  } else if (state.mode === "daily") {
    state.progress.dailyBest[chart.id] = Math.max(state.progress.dailyBest[chart.id] || 0, state.score);
    saveProgress(state.progress);
  }
  state.result = {
    chart, score: state.score, stars, accused, culprit: chart.culprit, correct,
    secondsLeft: state.secondsLeft, wrongClicks: state.wrongClicks,
    hintsUsed: state.hintsUsed, mode: state.mode,
    hasNext: state.mode === "campaign" && chart.index + 1 < campaign.length,
  };
  state.screen = "win";
  state.pendingFinishAt = 0;
}

function loseChart() {
  state.screen = "lose";
  audio.playLose();
}

function dispatchButton(id) {
  audio.ensureAudio();
  audio.playClick();
  if (id.startsWith("chart-")) { startChart(campaignSpec(Number(id.slice(6)))); return; }
  if (id.startsWith("keeper-")) { accuse(id.slice(7)); return; }
  switch (id) {
    case "daily": startChart(dailyChartSpec()); break;
    case "rush": startChart(rushChartSpec()); break;
    case "continue": {
      let next = campaign.findIndex((c, i) => i + 1 <= state.progress.unlocked && !state.progress.stars[c.id]);
      if (next < 0) next = Math.min(state.progress.unlocked - 1, campaign.length - 1);
      startChart(campaignSpec(next));
      break;
    }
    case "howto": state.showHelp = !state.showHelp; break;
    case "hint": useHint(); break;
    case "accuse": state.screen = "accuse"; break;
    case "back": state.screen = "play"; break;
    case "pause": state.paused = true; break;
    case "resume": state.paused = false; break;
    case "restart": startChart(state.spec); break;
    case "atlas": state.screen = "atlas"; state.paused = false; break;
    case "sound": audio.toggleMute(); break;
    case "next":
      if (state.result && state.result.hasNext) startChart(campaignSpec(state.chart.index + 1));
      else state.screen = "atlas";
      break;
    case "replay": startChart(state.spec); break;
    default: break;
  }
}

// ---------- rendering ----------

function renderPlay(now, dt) {
  const chart = state.chart;
  paintHud(ctx, {
    chart, left: leftCount(), secondsLeft: state.secondsLeft,
    score: state.score, streak: state.streak, mode: state.mode,
  });
  const blinkPhase = state.blinkHeld && Math.floor(now / 380) % 2 === 0;
  const leftCanvas = blinkPhase ? state.panelCanvases.B : state.panelCanvases.A;
  ctx.drawImage(leftCanvas, PANEL_A.x, PANEL_A.y);
  ctx.drawImage(state.panelCanvases.B, PANEL_B.x, PANEL_B.y);
  paintPanelFrame(ctx, PANEL_A.x, PANEL_A.y, PANEL_W, PANEL_H,
    blinkPhase ? "◐ BLINK — SECOND TIDE" : "FIRST TIDE · BEFORE");
  paintPanelFrame(ctx, PANEL_B.x, PANEL_B.y, PANEL_W, PANEL_H, "SECOND TIDE · AFTER");
  paintMarkers(ctx, chart, PANEL_A.x, PANEL_A.y, state.tide, now);
  paintMarkers(ctx, chart, PANEL_B.x, PANEL_B.y, state.tide, now);
  if (state.hint) {
    paintHintRing(ctx, state.hint, PANEL_A.x, PANEL_A.y, state.tide, now);
    paintHintRing(ctx, state.hint, PANEL_B.x, PANEL_B.y, state.tide, now);
  }
  state.ripples = state.ripples.filter((r) => now - r.at < 900);
  paintClickRipples(ctx, state.ripples, now);
  paintParticles(ctx, state.particles, now, dt);

  if (state.mouse.panel && !state.draggingGauge && !state.paused) {
    paintLoupe(ctx, state.panelCanvases.A, PANEL_A.x, PANEL_A.y, state.mouse.lx, state.mouse.ly);
    paintLoupe(ctx, state.panelCanvases.B, PANEL_B.x, PANEL_B.y, state.mouse.lx, state.mouse.ly);
  }
  if (state.crosshair.active) {
    for (const origin of [PANEL_A, PANEL_B]) {
      const x = origin.x + state.crosshair.x, y = origin.y + state.crosshair.y;
      ctx.strokeStyle = "#f4d98a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 22, y); ctx.lineTo(x - 7, y);
      ctx.moveTo(x + 7, y); ctx.lineTo(x + 22, y);
      ctx.moveTo(x, y - 22); ctx.lineTo(x, y - 7);
      ctx.moveTo(x, y + 7); ctx.lineTo(x, y + 22);
      ctx.stroke();
    }
  }
  const inGauge = state.mouse.x >= GAUGE.x && state.mouse.x <= GAUGE.x + GAUGE.w &&
    state.mouse.y >= GAUGE.y && state.mouse.y <= GAUGE.y + GAUGE.h;
  paintTideGauge(ctx, state.tide, inGauge || state.draggingGauge);
  paintLedgerLog(ctx, state.ledger, now < state.messageUntil ? state.message : "");
  paintControls(ctx, {
    foundCount: foundCount(), left: leftCount(), muted: audio.isMuted(),
  }, state.hoverId);
  paintKeeperStrip(ctx, tallyEvidence(chart.diffs), foundCount(), state.sealedAccusation);
  state.buttons = playButtons({ foundCount: foundCount(), left: leftCount(), muted: audio.isMuted() });
}

function render(now, dt) {
  paintBackdrop(ctx, W, H);
  if (state.screen === "atlas") {
    state.buttons = paintAtlas(ctx, campaign, state.progress, auditLine, state.hoverId, state.showHelp);
  } else if (state.screen === "play" || state.screen === "lose") {
    renderPlay(now, dt);
    if (state.paused) state.buttons = paintPause(ctx, state.hoverId);
    if (state.screen === "lose") {
      state.buttons = paintLose(ctx, state.chart, foundCount(), state.score, state.hoverId);
    }
  } else if (state.screen === "accuse") {
    state.buttons = paintAccuse(ctx, state.chart, tallyEvidence(state.chart.diffs),
      foundCount(), state.sealedAccusation, state.hoverId);
  } else if (state.screen === "win") {
    state.buttons = paintWin(ctx, state.result, state.hoverId);
  }
}

let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === "play" && !state.paused) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      if (leftCount() > 0) loseChart();
    }
    if (state.pendingFinishAt && now >= state.pendingFinishAt) {
      state.pendingFinishAt = 0;
      if (state.sealedAccusation || state.mode === "rush") finishChart();
      else state.screen = "accuse";
    }
  }
  render(now, dt);
  requestAnimationFrame(loop);
}

// ---------- input ----------

function pointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function panelAt(x, y) {
  for (const [name, origin] of [["A", PANEL_A], ["B", PANEL_B]]) {
    if (x >= origin.x && x <= origin.x + PANEL_W && y >= origin.y && y <= origin.y + PANEL_H) {
      return { panel: name, lx: x - origin.x, ly: y - origin.y };
    }
  }
  return null;
}

canvas.addEventListener("pointermove", (event) => {
  const { x, y } = pointerPos(event);
  state.mouse.x = x; state.mouse.y = y;
  const hit = panelAt(x, y);
  state.mouse.panel = hit ? hit.panel : null;
  if (hit) { state.mouse.lx = hit.lx; state.mouse.ly = hit.ly; }
  if (state.draggingGauge) setTide(gaugeTideAt(y));
  const button = buttonAt(state.buttons, x, y);
  state.hoverId = button ? button.id : null;
  canvas.style.cursor = state.draggingGauge ? "grabbing" : button ? "pointer" : hit ? "crosshair" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  audio.ensureAudio();
  const { x, y } = pointerPos(event);
  if (state.screen === "atlas" && state.showHelp) { state.showHelp = false; return; }
  if (state.screen === "play" && !state.paused &&
      x >= GAUGE.x - 6 && x <= GAUGE.x + GAUGE.w + 6 && y >= GAUGE.y && y <= GAUGE.y + GAUGE.h) {
    state.draggingGauge = true;
    setTide(gaugeTideAt(y));
    canvas.setPointerCapture(event.pointerId);
    return;
  }
  const button = buttonAt(state.buttons, x, y);
  if (button) {
    if (button.id === "blink") { state.blinkHeld = true; return; }
    dispatchButton(button.id);
    return;
  }
  if (state.screen === "play" && !state.paused) {
    const hit = panelAt(x, y);
    if (hit) clickPanel(hit.panel, hit.lx, hit.ly);
  }
});

window.addEventListener("pointerup", () => {
  state.draggingGauge = false;
  if (state.blinkHeld && !keys.has(" ")) state.blinkHeld = false;
});

const keys = new Set();
window.addEventListener("keydown", (event) => {
  audio.ensureAudio();
  const key = event.key.toLowerCase();
  keys.add(key);
  if (key === " ") { state.blinkHeld = true; event.preventDefault(); }
  if (state.screen !== "play") return;
  const step = event.shiftKey ? 26 : 13;
  if (key === "q") setTide(state.tide - 0.06);
  else if (key === "e") setTide(state.tide + 0.06);
  else if (key === "h") useHint();
  else if (key === "p" || key === "escape") state.paused = !state.paused;
  else if (key === "r") startChart(state.spec);
  else if (key === "m") audio.toggleMute();
  else if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"].includes(key)) {
    state.crosshair.active = true;
    if (key === "w" || key === "arrowup") state.crosshair.y -= step;
    if (key === "s" || key === "arrowdown") state.crosshair.y += step;
    if (key === "a" || key === "arrowleft") state.crosshair.x -= step;
    if (key === "d" || key === "arrowright") state.crosshair.x += step;
    state.crosshair.x = clamp(state.crosshair.x, 8, PANEL_W - 8);
    state.crosshair.y = clamp(state.crosshair.y, 8, PANEL_H - 8);
    event.preventDefault();
  } else if (key === "enter" && state.crosshair.active) {
    clickPanel("A", state.crosshair.x, state.crosshair.y);
  }
});
window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === " ") state.blinkHeld = false;
});

// ---------- screenshot staging + playtest handle ----------
// ?shot=cover|atlas|accuse|win stages a real game state through the same
// code paths a player uses (finds go through applyFind), so screenshots
// are honest renders of the game itself.
function stageShot(name) {
  if (name === "atlas") { state.screen = "atlas"; return; }
  startChart(campaignSpec(13)); // Festival Pier, second chart
  state.tide = 0.78;
  refreshPanels(true);
  const order = state.chart.diffs.slice();
  if (name === "cover") {
    // Stage five finds that are visible at this tide and clear of the
    // panel edges, exactly as a mid-game player would have sealed them.
    const visible = order.filter((d) => d.item.tideGate !== "low" && d.y < 372);
    (visible.length >= 5 ? visible : order).slice(0, 5).forEach((diff) => {
      const pos = itemScreenPos(diff.item, state.tide);
      applyFind(diff, "A", pos.x, pos.y);
    });
    state.secondsLeft = 214;
    state.streak = 5;
    say("Five sealed — seven entries still disagree");
    state.mouse.panel = null;
  } else if (name === "accuse" || name === "win") {
    order.forEach((diff) => {
      const pos = itemScreenPos(diff.item, state.tide);
      applyFind(diff, "A", pos.x, pos.y);
    });
    state.pendingFinishAt = 0;
    state.secondsLeft = 132;
    if (name === "accuse") state.screen = "accuse";
    else { state.sealedAccusation = state.chart.culprit.id; finishChart(); }
  }
}

const params = new URLSearchParams(location.search);
if (params.has("shot")) stageShot(params.get("shot"));
else if (params.has("chart")) startChart(campaignSpec(clamp(Number(params.get("chart")) || 0, 0, 23)));

window.__tideLedger = {
  state: () => ({
    screen: state.screen, mode: state.mode, tide: state.tide,
    found: foundCount(), left: leftCount(), score: state.score,
    streak: state.streak, secondsLeft: state.secondsLeft,
    wrongClicks: state.wrongClicks, hintsUsed: state.hintsUsed, paused: state.paused,
    sealedAccusation: state.sealedAccusation,
    culprit: state.chart ? state.chart.culprit.id : null,
    audit: auditLine,
  }),
  diffs: () => state.chart.diffs.map((d) => {
    const pos = itemScreenPos(d.item, state.tide);
    return {
      n: d.n, type: d.type, found: d.found, narration: d.narration,
      tideGate: d.item.tideGate, lx: pos.x, ly: pos.y,
      ax: PANEL_A.x + pos.x, ay: PANEL_A.y + pos.y,
      bx: PANEL_B.x + pos.x, by: PANEL_B.y + pos.y,
    };
  }),
  startChart: (index) => startChart(campaignSpec(index)),
  clickPanel, setTide, useHint, accuse,
  gauge: GAUGE,
};

requestAnimationFrame(loop);
