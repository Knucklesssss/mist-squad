// 音效表。有音高的都用目前曲子的音階：note(n) 是第 n 個音（0 是主音，7 是高八度），所以跟音樂不會打架。
import { degree } from './songs.js';

const LADDER = 10; // 連點往上爬幾階
const COMBO_SEC = 0.6; // 隔多久沒點就從頭爬
const pick = list => list[Math.floor(Math.random() * list.length)];

export function createSfx({ ctx, pulse, tone, strike, bell, thump, noise, voice, loud, soft, music }) {
  const outs = [loud, soft].map(s => ({ dry: s.bus(0.05), room: s.bus(0.3), star: s.bus(0.45, 0.3) }));
  let combo = 0;
  let lastTap = -1;
  let lastGold = -1;
  let goldVol = 1;

  const ladder = (scale, i) => degree(scale, scale.ladder[i % 5] + 7 * Math.floor(i / 5));

  // 揭曉前的鼓聲：越來越密、越來越大聲
  function roll({ room }, note, t, dur) {
    for (let x = 0, gap = 0.085; x < dur; x += gap, gap = Math.max(0.034, gap * 0.94)) {
      const p = x / dur;
      noise(room, { t: t + x, dur: 0.06, vol: 0.05 + 0.13 * p, f: 1500 + 900 * p, q: 0.7, pan: Math.sin(x * 30) * 0.3 });
      thump(room, { t: t + x, f: 210, f2: 150, dur: 0.05, vol: 0.05 + 0.08 * p });
    }
    tone(room, { wave: pulse, f: note(-7), f2: note(7), t, dur, vol: 0.05, a: dur * 0.9, r: 0.02, hold: true, cut: 500, cut2: 3000 });
  }
  // 一串鈴鐺，左右輪流
  const run = (to, freqs, { t, gap, ...o }) => freqs.forEach((f, i) => bell(to, { f, t: t + i * gap, pan: i % 2 ? 0.3 : -0.3, ...o }));
  // 號角：鋸齒波加會打開的濾波
  const horn = (to, f, { dur, ...o }) =>
    tone(to, { wave: 'sawtooth', spread: 7, f, dur, a: 0.015, r: Math.min(0.12, dur * 0.4), hold: true, cut: 900, cut2: 2600, vib: 8, ...o });

  const SFX = {
    // 連點時一階一階往上爬，爬到頂就在上面幾個音之間跳
    tap({ dry, room }, note, t, scale) {
      combo = t - lastTap < COMBO_SEC ? combo + 1 : 0;
      lastTap = t;
      const v = 0.85 + Math.random() * 0.3;
      thump(dry, { t, f: 260 * v, f2: 110, dur: 0.07, vol: 0.34 });
      noise(dry, { t, dur: 0.02, vol: 0.12, type: 'highpass', f: 3800 });
      strike(room, { f: ladder(scale, combo < LADDER ? combo : LADDER - 1 - pick([0, 1, 2, 3])), t, vol: 0.32 * v, dur: 0.28 });
    },
    crit({ dry, room, star }, note, t) {
      thump(dry, { t, f: 240, f2: 55, dur: 0.18, vol: 0.42 });
      noise(dry, { t, dur: 0.13, vol: 0.24, f: 900, f2: 3400, q: 0.8 });
      strike(room, { f: note(2), t, vol: 0.2, index: 1.4 });
      const [a, b] = pick([[9, 12], [11, 14], [7, 11]]);
      bell(star, { f: note(a), t, vol: 0.09, dur: 0.5 });
      bell(star, { f: note(b), t: t + 0.03, vol: 0.09, dur: 0.5 });
    },
    // 一直撿的時候越撿越小聲
    gold({ dry, star }, note, t) {
      goldVol = t - lastGold < 1 ? Math.max(0.4, goldVol * 0.8) : 1;
      lastGold = t;
      pick([[11, 14, 16], [9, 14, 16], [9, 11, 14], [7, 11, 16]]).forEach((n, i) =>
        bell(star, { f: note(n), t: t + i * 0.045, vol: 0.13 * goldVol, dur: 0.35 + i * 0.1, index: 0.6 }));
      noise(dry, { t, dur: 0.03, vol: 0.03 * goldVol, type: 'highpass', f: 6000 });
    },
    levelUp({ room, star }, note, t) {
      [0, 2, 4, 7, 9].forEach((n, i) => strike(room, { f: note(n), t: t + i * 0.05, vol: 0.17, dur: 0.35 }));
      bell(star, { f: note(14), t: t + 0.25, vol: 0.06, dur: 0.7 });
    },
    feverStart({ dry, room, star }, note, t) {
      [0, 2, 4, 5, 7, 9, 11, 12].forEach((n, i) => tone(star, { wave: pulse, f: note(n), t: t + i * 0.045, dur: 0.09, vol: 0.08, cut: 1400 + i * 400 }));
      noise(room, { t, dur: 0.42, vol: 0.12, f: 500, f2: 6000, q: 0.9, a: 0.36 });
      thump(dry, { t: t + 0.38, f: 180, f2: 46, dur: 0.3, vol: 0.45 });
      horn(room, [0, 2, 4].map(note), { t: t + 0.38, dur: 0.3, vol: 0.035 });
    },
    // 故意不照音階：兩個音差三個全音，聽起來就是不妙
    bossAppear({ room }, note, t) {
      thump(room, { t, f: 95, f2: 34, dur: 0.9, vol: 0.42 });
      thump(room, { t: t + 0.45, f: 95, f2: 34, dur: 0.9, vol: 0.42 });
      for (const [f, spread] of [[98, 9], [138.6, 0]]) {
        tone(room, { wave: 'sawtooth', spread, f, f2: f * 0.94, t, dur: 1.3, vol: 0.055, a: 0.1, r: 0.4, hold: true, cut: 300, cut2: 1100 });
      }
      noise(room, { t, dur: 1.1, vol: 0.09, f: 250, f2: 900, q: 1.2, a: 0.7 });
    },
    bossDown({ dry, room, star }, note, t) {
      thump(dry, { t, f: 160, f2: 32, dur: 0.5, vol: 0.5 });
      noise(room, { t, dur: 0.6, vol: 0.26, type: 'lowpass', f: 4000, f2: 200, q: 0.5 });
      [4, 7, 9, 11].forEach((n, i) => strike(room, { f: note(n), t: t + 0.22 + i * 0.1, vol: 0.17 }));
      horn(room, [0, 2, 4].map(note), { t: t + 0.62, dur: 0.55, vol: 0.032 });
      bell(star, { f: note(14), t: t + 0.62, vol: 0.07 });
    },

    // ---- 招募：先打一段鼓再揭曉。揭曉的時間（REVEAL）跟燈亮起來是同一刻 ----
    pullR(o, note, t) {
      roll(o, note, t, REVEAL.R - 0.06);
      strike(o.room, { f: note(4), t: t + REVEAL.R, vol: 0.2 });
      strike(o.room, { f: note(7), t: t + REVEAL.R + 0.08, vol: 0.2 });
    },
    pullSR(o, note, t) {
      const h = t + REVEAL.SR;
      music.fade(0.2, 0.08);
      music.fade(1, 0.4, h + 0.7);
      roll(o, note, t, REVEAL.SR - 0.06);
      thump(o.dry, { t: h, f: 150, f2: 50, dur: 0.2, vol: 0.35 });
      run(o.star, [4, 7, 9, 11].map(note), { t: h, gap: 0.075, vol: 0.12 });
      noise(o.room, { t: h, dur: 0.5, vol: 0.06, type: 'highpass', f: 5000 });
    },
    pullSSR(o, note, t) {
      const h = t + REVEAL.SSR; // 鼓停一拍再揭曉
      music.fade(0.1, 0.08);
      music.fade(1, 0.5, h + 1.6);
      roll(o, note, t, REVEAL.SSR - 0.12);
      thump(o.room, { t: h, f: 130, f2: 38, dur: 0.6, vol: 0.5 });
      noise(o.room, { t: h, dur: 1.6, vol: 0.12, type: 'highpass', f: 4200, q: 0.5 });
      horn(o.room, [0, 2, 4].map(note), { t: h, dur: 0.15, vol: 0.04 });
      horn(o.room, [1, 3, 5].map(note), { t: h + 0.2, dur: 0.15, vol: 0.04 });
      horn(o.room, [2, 4, 7].map(note), { t: h + 0.4, dur: 1, vol: 0.045 });
      run(o.star, [7, 8, 9, 11, 12, 14, 15, 16].map(note), { t: h + 0.4, gap: 0.06, vol: 0.07 });
    },

    // ---- 角色出手 ----
    // 三道爪子，加肉球的「啾」
    felis({ dry, room }, note, t) {
      [0, 0.05, 0.1].forEach((d, i) => noise(dry, { t: t + d, dur: 0.07, vol: 0.3, f: 3600, f2: 1100, q: 1.6, pan: -0.4 + i * 0.4 }));
      tone(room, { f: 760, f2: 1500, t: t + 0.03, dur: 0.09, vol: 0.12 });
      thump(dry, { t: t + 0.1, f: 220, f2: 80, dur: 0.1, vol: 0.25 });
    },
    // 弓弦、箭飛過去、命中
    sagitta({ dry, room }, note, t) {
      tone(room, { wave: 'sawtooth', f: note(-7), f2: note(-7) * 0.94, t, dur: 0.16, vol: 0.12, cut: 1800, cut2: 300 });
      noise(dry, { t: t + 0.03, dur: 0.16, vol: 0.13, f: 1400, f2: 4200, q: 2.4, a: 0.05, pan: 0.2 });
      thump(dry, { t: t + 0.19, f: 190, f2: 70, dur: 0.1, vol: 0.32 });
      noise(dry, { t: t + 0.19, dur: 0.04, vol: 0.12, f: 1200 });
    },
    // 紗裙甩開，腳踝的鈴鐺跟著響
    saltatrix({ dry, star }, note, t) {
      noise(dry, { t, dur: 0.17, vol: 0.2, f: 700, f2: 3200, q: 1.1, a: 0.08, pan: -0.5 });
      noise(dry, { t: t + 0.13, dur: 0.2, vol: 0.16, f: 2800, f2: 800, q: 1.1, a: 0.05, pan: 0.5 });
      [3140, 4180, 3620, 4700, 3390].forEach((f, i) =>
        strike(star, { f, t: t + 0.05 + i * 0.043, dur: 0.16, vol: 0.065, ratio: 1.47, index: 0.5, bite: 0.1, pan: -0.4 + i * 0.2 }));
      strike(star, { f: note(18), t: t + 0.28, dur: 0.6, vol: 0.065, ratio: 1.51, index: 0.35, bite: 0.3 });
    },
    // 一串往下掉的星星
    aster({ star }, note, t, scale) {
      const from = pick([3, 4, 5]);
      run(star, [4, 3, 2, 1, 0].map(i => ladder(scale, from + i)), { t, gap: 0.05, vol: 0.13, dur: 0.6 });
      noise(star, { t, dur: 0.35, vol: 0.03, type: 'highpass', f: 6500 });
    },
    // 唱兩個音，旁邊冒泡泡
    pelagos({ room, star }, note, t) {
      voice(room, { f: note(4), t, dur: 0.15, vol: 0.065 });
      voice(room, { f: note(7), t: t + 0.14, dur: 0.36, vol: 0.075 });
      [[520, 0.06, -0.4], [760, 0.2, 0.4], [640, 0.31, 0.1]].forEach(([f, d, pan]) => tone(star, { wave: 'sine', f, f2: f * 2.1, t: t + d, dur: 0.07, vol: 0.07, pan }));
    },
    // 喀滋兩口
    lamna({ dry }, note, t) {
      [0, 0.11].forEach((d, i) => {
        thump(dry, { t: t + d, f: 170 - i * 30, f2: 60, dur: 0.09, vol: 0.4 });
        noise(dry, { t: t + d, dur: 0.055, vol: 0.24, f: 700 + i * 250, q: 1.4 });
        tone(dry, { wave: 'square', f: 130, f2: 70, t: t + d, dur: 0.06, vol: 0.08, cut: 900 });
      });
    },
    // 長矛刺出去，槍尖一聲響，跟著聖光的和弦
    kanaf({ dry, star }, note, t) {
      noise(dry, { t, dur: 0.12, vol: 0.24, f: 900, f2: 5200, q: 1.8, a: 0.05 });
      strike(star, { f: 2350, t: t + 0.09, dur: 0.35, vol: 0.06, ratio: 2.76, index: 0.4, bite: 0.12 });
      thump(dry, { t: t + 0.09, f: 210, f2: 90, dur: 0.09, vol: 0.26 });
      [7, 9, 11, 14].forEach((n, i) => tone(star, { wave: 'sine', f: note(n), t: t + 0.1 + i * 0.012, dur: 0.55, vol: 0.05, a: 0.02 }));
    },
    // 雨滴，加一聲悶悶的小雷
    nebula({ room, star }, note, t, scale) {
      noise(room, { t, dur: 0.5, vol: 0.3, type: 'lowpass', f: 420, f2: 110, q: 0.7, a: 0.03 });
      thump(room, { t, f: 92, f2: 44, dur: 0.4, vol: 0.26 });
      [7, 5, 8, 6, 9].forEach((n, i) => {
        const f = ladder(scale, n);
        tone(star, { wave: 'sine', f: f * 0.8, f2: f * 1.25, t: t + 0.05 + i * 0.062, dur: 0.06, vol: 0.14, pan: Math.sin(i * 2.4) * 0.6 });
      });
    },
  };

  // name 見上面的表；quiet 是小聲版（隊員的自動攻擊）
  return (name, scale, quiet = false, t = ctx.currentTime + 0.01) => SFX[name](outs[quiet ? 1 : 0], n => degree(scale, n), t, scale);
}

// 招募按下去到揭曉隔幾秒，燈也照這個時間亮
export const REVEAL = { R: 0.56, SR: 0.86, SSR: 1.42 };
