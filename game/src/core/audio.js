// Synthesised harbour audio with WebAudio: no audio files, no network.
// A soft filtered-noise tide loop under everything, bell-like finds that
// climb with the streak, a dull thud for wrong clicks, and short stings
// for the accusation. Starts only after a user gesture (browser policy).

let ctx = null;
let master = null;
let muted = false;
let tideNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startTideLoop();
  return ctx;
}

function startTideLoop() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03; // brown-ish wash
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(); lfo.start();
  tideNodes = { gain, filter };
}

export function setTideAudioLevel(tide) {
  if (!tideNodes) return;
  tideNodes.filter.frequency.value = 300 + tide * 420;
}

function tone(freq, dur, type, vol, delay = 0, glideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function playFind(streak) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  const base = scale[Math.min(streak, scale.length - 1)];
  tone(base, 0.5, "sine", 0.22);
  tone(base * 2, 0.32, "sine", 0.07);
  tone(base * 1.5, 0.4, "triangle", 0.08, 0.05);
}

export function playWrong() { tone(130, 0.22, "triangle", 0.2, 0, 82); }
export function playHint() { tone(740, 0.45, "sine", 0.1, 0, 1480); }
export function playTideShift() { tone(196, 0.35, "sine", 0.08, 0, 294); }
export function playClick() { tone(880, 0.06, "triangle", 0.06); }

export function playAccuse(correct) {
  if (correct) [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.6, "triangle", 0.16, i * 0.11));
  else [330, 311, 294].forEach((f, i) => tone(f, 0.45, "triangle", 0.14, i * 0.14));
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => tone(f, 0.7, "sine", 0.16, i * 0.13));
  tone(1568, 1.1, "sine", 0.08, 0.8);
}

export function playLose() {
  [392, 370, 349, 311].forEach((f, i) => tone(f, 0.6, "triangle", 0.13, i * 0.2));
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }
