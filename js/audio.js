// 8-bit 音效（§18）：Web Audio 即時合成（方波、三角波、一小段雜訊），不放音檔。
// 瀏覽器規定要使用者點過畫面才能發聲，所以 AudioContext 在 unlockAudio()（點擊時）才建立。
const TAP_GAP_MS = 50;
const VOLUME = 0.15;

let ctx = null;
let noiseBuf = null;
let enabled = true;
let lastTap = -Infinity;

// 點擊聲每 50 毫秒最多一次，連點才不會疊成噪音
export function allowTap(now) {
  if (now - lastTap < TAP_GAP_MS) return false;
  lastTap = now;
  return true;
}

export function setSoundEnabled(on) {
  enabled = on;
}

// 每次點擊、放開、按鍵都呼叫：還沒建立就建立，被暫停了就恢復。
// 觸控螢幕上瀏覽器只把「放開手指」算成使用者操作，所以 pointerdown 和 pointerup 都要接。
export function unlockAudio() {
  if (!enabled || ctx?.state === 'running' || !globalThis.AudioContext) return;
  ctx ??= new AudioContext();
  ctx.resume();
}

// type：'square' | 'triangle'；f1 → f2 是滑音；at 是延後幾秒
function tone(type, f1, f2, dur, at = 0, vol = VOLUME) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur);
}

function noise(dur, vol = VOLUME) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime;
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  s.buffer = noiseBuf;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(g).connect(ctx.destination);
  s.start(t);
  s.stop(t + dur);
}

const arpeggio = (notes, gap, dur, type = 'square') =>
  notes.forEach((f, i) => tone(type, f, f, dur, i * gap));

const SOUNDS = {
  tap: () => { noise(0.04, 0.08); tone('square', 520, 260, 0.05, 0, 0.06); },
  crit: () => { noise(0.08, 0.14); tone('square', 900, 300, 0.1); },
  gold: () => { tone('square', 988, 988, 0.06, 0, 0.08); tone('square', 1319, 1319, 0.12, 0.06, 0.08); },
  bossAppear: () => { tone('square', 196, 98, 0.35); tone('square', 185, 92, 0.35, 0.3); },
  bossDown: () => arpeggio([523, 659, 784, 1047], 0.07, 0.12),
  pullR: () => tone('triangle', 660, 660, 0.2),
  pullSR: () => arpeggio([660, 990], 0.08, 0.2, 'triangle'),
  pullSSR: () => { arpeggio([523, 659, 784, 1047, 1319], 0.07, 0.25, 'triangle'); tone('square', 2093, 2093, 0.4, 0.35, 0.05); },
  levelUp: () => tone('square', 440, 880, 0.12, 0, 0.08),
  feverStart: () => { tone('square', 330, 1320, 0.3); noise(0.15, 0.06); },
};

export function sfx(name) {
  if (!enabled || ctx?.state !== 'running') return;
  if (name === 'tap' && !allowTap(performance.now())) return;
  SOUNDS[name]();
}
