// 合成器：輸出線路（壓縮、殘響、回音）和幾種基本的發聲方法，音樂和音效共用。
// 收 AudioContext；也收 OfflineAudioContext，用來量音量。全部即時合成，沒有音檔。
import { createRng } from '../rng.js';

// 撥弦的兩種音色：soft 越小撥得越柔、pick 是撥弦的位置（越小越扁越亮）、ring 是響幾秒
const STRINGS = {
  oud: { soft: 0.75, pick: 0.13, ring: 1.1 },
  harp: { soft: 0.3, pick: 0.4, ring: 2.2 },
};

export function createSynth(ctx) {
  const rng = createRng(20); // 固定的亂數：每次打開，殘響和撥弦聽起來都一樣
  const hiss = () => rng() * 2 - 1;

  const gain = (to, v) => {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(to);
    return g;
  };

  // ---- 輸出線路 ----
  // 最後過壓縮器：很多聲音疊在一起時才不會爆音
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.ratio.value = 5;
  comp.attack.value = 0.004;
  comp.release.value = 0.16;
  comp.connect(ctx.destination);
  const master = gain(comp, 0.7);

  // 殘響：一段越來越小的雜訊，當成房間的回聲
  const verb = ctx.createConvolver();
  const room = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.3), ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = room.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      low += 0.35 * (hiss() - low);
      d[i] = low * (1 - i / d.length) ** 3.2;
    }
  }
  verb.buffer = room;
  verb.connect(gain(master, 0.55));

  // 回音：間隔跟著曲子的速度
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.4;
  const damp = ctx.createBiquadFilter();
  damp.type = 'lowpass';
  damp.frequency.value = 2200;
  echo.connect(damp);
  damp.connect(gain(echo, 0.32));
  damp.connect(gain(master, 0.5));

  // 一組輸出：直接出去、殘響、回音三條線一起調大小
  function strip(level) {
    const outs = [master, verb, echo].map(to => gain(to, level));
    return {
      bus(wet = 0, rep = 0) {
        const b = gain(outs[0], 1);
        if (wet) b.connect(gain(outs[1], wet));
        if (rep) b.connect(gain(outs[2], rep));
        return b;
      },
      // 從第 t 秒開始，慢慢變成原本的 v 倍
      fade(v, sec, t = ctx.currentTime) {
        for (const { gain: g } of outs) {
          g.cancelScheduledValues(t);
          g.setTargetAtTime(level * v, t, sec);
        }
      },
    };
  }

  // ---- 發聲 ----
  const white = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const wd = white.getChannelData(0);
  for (let i = 0; i < wd.length; i++) wd[i] = hiss();

  // 25% 方波：比一般方波亮、比較細
  const re = new Float32Array(24);
  for (let i = 1; i < re.length; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
  const pulse = ctx.createPeriodicWave(re, new Float32Array(re.length));

  // 接出去，pan 是左右。回傳最後一個節點，放完要拆它
  const send = (from, to, pan) => {
    if (!pan) {
      from.connect(to);
      return from;
    }
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    from.connect(p).connect(to);
    return p;
  };

  // 音量：a 秒內升到 vol；hold 是維持到最後才放掉（r 秒），不然就一路變小
  function envelope(t, { dur, vol, a = 0.004, r = 0.06, hold = false }) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    if (hold) {
      g.gain.setValueAtTime(vol, t + Math.max(a, dur - r));
      g.gain.linearRampToValueAtTime(0, t + Math.max(a + 0.01, dur));
    } else g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    return g;
  }

  const filter = (type, t, dur, f, f2 = f, q = 1) => {
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    return b;
  };

  // 開始和停止一起排好。放完要把線路拆掉：好幾個聲源共用一條時，瀏覽器不會自己收，越積越吃 CPU
  const run = (source, tail, t, dur, offset) => {
    source.onended = () => tail.disconnect();
    source.start(t, offset);
    source.stop(t + dur + 0.03);
  };

  // 一般的音。f 可以是一個和弦（共用一條線路，比較省）、f → f2 滑音、cut → cut2 濾波、vib 抖音幾音分、
  // bend 從低幾音分滑上來、spread 是兩個波各差幾音分疊在一起，聽起來比較厚（弦樂、銅管）
  function tone(to, { wave = 'triangle', f, f2 = f, t, dur, cut, cut2, type = 'lowpass', q, vib = 0, bend = 0, spread = 0, pan = 0, ...env }) {
    const g = envelope(t, { dur, ...env });
    const tail = send(g, to, pan);
    const input = cut ? filter(type, t, dur, cut, cut2, q) : g;
    if (cut) input.connect(g);
    let depth = null;
    if (vib && dur > 0.25) {
      const l = ctx.createOscillator();
      depth = ctx.createGain();
      l.frequency.value = 5.6;
      depth.gain.setValueAtTime(0, t + 0.12);
      depth.gain.linearRampToValueAtTime(vib, t + 0.35);
      l.connect(depth);
      run(l, tail, t, dur);
    }
    for (const hz of [f].flat()) {
      for (const detune of spread ? [-spread, spread] : [0]) {
        const o = ctx.createOscillator();
        if (typeof wave === 'string') o.type = wave;
        else o.setPeriodicWave(wave);
        o.frequency.setValueAtTime(hz, t);
        if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
        o.detune.setValueAtTime(detune - bend, t);
        if (bend) o.detune.linearRampToValueAtTime(detune, t + 0.07);
        depth?.connect(o.detune);
        o.connect(input);
        run(o, tail, t, dur);
      }
    }
  }

  // 敲擊（馬林巴、鈴鐺）：一個波去抖另一個波的音高，敲下去的瞬間亮、尾巴乾淨
  function strike(to, { f, t, dur = 0.42, vol, ratio = 4, index = 0.7, bite = 0.05, pan = 0 }) {
    const c = ctx.createOscillator();
    const m = ctx.createOscillator();
    const depth = ctx.createGain();
    const g = envelope(t, { dur, vol, a: 0.003 });
    c.frequency.value = f;
    m.frequency.value = f * ratio;
    depth.gain.setValueAtTime(index * f * ratio, t);
    depth.gain.exponentialRampToValueAtTime(0.5, t + bite);
    m.connect(depth);
    depth.connect(c.frequency);
    c.connect(g);
    const tail = send(g, to, pan);
    run(c, tail, t, dur);
    run(m, tail, t, dur);
  }
  const bell = (to, o) => strike(to, { dur: 1, ratio: 3.5, index: 0.9, bite: 0.35, ...o });
  const thump = (to, o) => tone(to, { wave: 'sine', a: 0.002, ...o });

  function noise(to, { t, dur, type = 'bandpass', f, f2, q, pan = 0, ...env }) {
    const s = ctx.createBufferSource();
    s.buffer = white;
    s.loop = true;
    const g = envelope(t, { dur, a: 0.002, ...env });
    s.connect(filter(type, t, dur, f, f2, q)).connect(g);
    run(s, send(g, to, pan), t, dur, Math.random() * 0.9);
  }

  // 撥弦（Karplus–Strong）：一小段雜訊在弦上來回跑，每次少一點高音。每個八度算一次，之後用播放速度調音高
  const plucked = {};
  function stringAt(kind, f) {
    const octave = Math.max(0, Math.floor(Math.log2(f / 110)));
    const key = `${kind}${octave}`;
    if (plucked[key]) return plucked[key];
    const { soft, pick, ring } = STRINGS[kind];
    const rate = ctx.sampleRate;
    const period = Math.round(rate / (110 * 2 ** octave));
    const buffer = ctx.createBuffer(1, Math.floor(rate * ring), rate);
    const d = buffer.getChannelData(0);
    const burst = [];
    for (let i = 0, low = 0; i < period; i++) burst.push((low += soft * (hiss() - low)));
    const mean = burst.reduce((a, b) => a + b, 0) / period;
    const skip = Math.round(period * pick);
    const keep = 0.001 ** (period / d.length); // 剛好在 ring 秒內收完
    for (let i = 0; i < d.length; i++) {
      d[i] = i < period ? burst[i] - mean - (i >= skip ? burst[i - skip] - mean : 0) : (keep * (d[i - period] + (d[i - period - 1] ?? 0))) / 2;
    }
    const peak = d.reduce((a, b) => Math.max(a, Math.abs(b)), 0) || 1;
    for (let i = 0; i < d.length; i++) d[i] /= peak;
    return (plucked[key] = { buffer, f: rate / (period + 0.5) });
  }
  function pluck(to, kind, { f, t, dur, vol, cut = 6000, pan = 0 }) {
    const s = ctx.createBufferSource();
    const string = stringAt(kind, f);
    s.buffer = string.buffer;
    s.playbackRate.value = f / string.f;
    const g = envelope(t, { dur, vol, a: 0.002, r: 0.12, hold: true });
    s.connect(filter('lowpass', t, dur, cut)).connect(g);
    run(s, send(g, to, pan), t, dur, 0);
  }

  // 人聲「啦」：鋸齒波過三個共鳴峰，像張開嘴唱
  function voice(to, { vol, ...o }) {
    const sing = { a: 0.03, r: 0.09, hold: true, vib: 22, bend: 90, ...o };
    tone(to, { wave: 'sine', vol: vol * 0.7, ...sing });
    for (const [cut, q, level] of [[820, 5, 1], [1300, 8, 0.6], [2900, 10, 0.35]]) {
      tone(to, { wave: 'sawtooth', type: 'bandpass', cut, q, vol: vol * level, ...sing });
    }
  }

  return {
    ctx, pulse, tone, strike, bell, thump, noise, pluck, voice,
    music: strip(0.5), // 音樂墊在下面，點擊聲要聽得到
    loud: strip(1),
    soft: strip(0.42), // 隊員的自動攻擊：每秒都有，要小聲才不會煩
    tempo(sec) {
      echo.delayTime.setValueAtTime(sec * 3, ctx.currentTime);
    },
  };
}
