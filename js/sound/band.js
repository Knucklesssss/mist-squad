// 背景音樂的樂器。每個都收 (第幾秒, { f 頻率, dur 幾秒, vol 音量, pan 左右 })；打擊樂沒有 f，pad 和 stab 的 f 是整個和弦
export function createBand({ pulse, tone, strike, bell, thump, noise, pluck, music }) {
  // 殘響、回音的多少
  const lead = music.bus(0.4, 0.35);
  const wood = music.bus(0.35);
  const air = music.bus(0.65, 0.55);
  const low = music.bus();
  const drum = music.bus(0.13);
  const far = music.bus(0.5);

  const saws = (to, o) => tone(to, { wave: 'sawtooth', hold: true, ...o });

  return {
    // ---- 主奏 ----
    flute(t, { f, dur, vol }) {
      tone(lead, { f, t, dur: dur * 0.94, vol, a: 0.018, hold: true, vib: 12 });
      tone(lead, { wave: 'sine', f: f * 2, t, dur: dur * 0.94, vol: vol * 0.13, a: 0.03, hold: true });
      noise(lead, { t, dur: 0.05, vol: vol * 0.08, f: f * 2, q: 2 });
    },
    pulse(t, { f, dur, vol }) {
      tone(lead, { wave: pulse, f, t, dur: dur * 0.94, vol, a: 0.012, hold: true, cut: 3200, vib: 14 });
    },
    reed(t, { f, dur, vol }) {
      tone(lead, { wave: pulse, f, t, dur: dur * 0.96, vol, a: 0.03, hold: true, cut: 2300, vib: 20, bend: 70 });
      tone(lead, { wave: 'sawtooth', f, t, dur: dur * 0.96, vol: vol * 0.3, a: 0.03, hold: true, cut: 1500, vib: 20, bend: 76 });
    },
    glass(t, { f, dur, vol }) {
      tone(air, { wave: 'sine', f, t, dur: dur * 1.05, vol, a: 0.035, r: 0.2, hold: true, vib: 7 });
      tone(air, { wave: 'sine', f: f * 2, t, dur, vol: vol * 0.14, a: 0.05, r: 0.2, hold: true });
      strike(air, { f, t, dur: 0.9, vol: vol * 0.35, ratio: 3, index: 0.35, bite: 0.25 });
    },
    brass(t, { f, dur, vol }) {
      saws(lead, { spread: 7, f, t, dur: dur * 0.94, vol, a: 0.02, cut: 800, cut2: 2600, vib: 8 });
    },
    strings(t, { f, dur, vol }) {
      saws(far, { spread: 8, f, t, dur, vol, a: 0.1, r: 0.15, cut: 2000, vib: 10 });
    },

    // ---- 伴奏 ----
    marimba(t, { f, vol, pan }) {
      strike(wood, { f, t, vol, pan });
    },
    bell(t, { f, vol, pan }) {
      bell(air, { f, t, vol, pan: pan || 0.35 });
    },
    oud(t, { f, dur, vol, pan }) {
      pluck(wood, 'oud', { f, t, dur: dur + 0.25, vol, cut: 3800, pan });
    },
    harp(t, { f, vol, pan }) {
      pluck(far, 'harp', { f, t, dur: 1.3, vol, cut: 5000, pan });
    },
    pad(t, { f, dur, vol }) {
      saws(far, { spread: 6, f, t, dur, vol, a: 0.25, r: 0.3, cut: 850 });
    },
    stab(t, { f, vol }) {
      saws(wood, { spread: 9, f, t, dur: 0.15, vol, a: 0.006, r: 0.06, cut: 2800, cut2: 1200 });
    },
    drop(t, { f, vol, pan }) {
      tone(air, { wave: 'sine', f: f * 2, f2: f * 4, t, dur: 0.09, vol, a: 0.006, pan });
    },
    bass(t, { f, dur, vol }) {
      tone(low, { f, t, dur, vol, a: 0.006, r: 0.05, hold: true, cut: 900 });
      noise(low, { t, dur: 0.02, vol: vol * 0.12, f: 900 });
    },
    growl(t, { f, dur, vol }) {
      tone(low, { wave: 'sawtooth', f, t, dur: Math.max(0.12, dur), vol: vol * 0.6, cut: 1100, cut2: 300 });
      tone(low, { f, t, dur, vol, a: 0.004, r: 0.04, hold: true, cut: 700 });
    },

    // ---- 打擊樂 ----
    shaker(t, { vol, pan }) {
      noise(drum, { t, dur: 0.045, vol, type: 'highpass', f: 6500, pan });
    },
    click(t, { vol, pan }) {
      thump(drum, { f: 1450, t, dur: 0.05, vol, pan });
    },
    kick(t, { vol }) {
      thump(drum, { f: 140, f2: 48, t, dur: 0.16, vol });
    },
    congaHi(t, { vol, pan }) {
      thump(drum, { f: 370, f2: 300, t, dur: 0.11, vol, pan });
    },
    congaLo(t, { vol, pan }) {
      thump(drum, { f: 250, f2: 190, t, dur: 0.14, vol, pan });
    },
    clap(t, { vol, pan }) {
      noise(drum, { t, dur: 0.09, vol, f: 1900, q: 0.8, pan });
    },
    dum(t, { vol }) {
      thump(drum, { f: 128, f2: 72, t, dur: 0.26, vol });
      noise(drum, { t, dur: 0.03, vol: vol * 0.25, f: 420 });
    },
    tek(t, { vol, pan }) {
      noise(drum, { t, dur: 0.045, vol, f: 3100, q: 1.3, pan });
      thump(drum, { f: 540, f2: 450, t, dur: 0.05, vol: vol * 0.45, pan });
    },
    zill(t, { vol, pan }) {
      strike(far, { f: 2960, t, dur: 0.9, vol, ratio: 1.51, index: 0.6, bite: 0.6, pan });
    },
    snare(t, { vol, pan }) {
      noise(drum, { t, dur: 0.13, vol, f: 1900, q: 0.6, pan });
      noise(drum, { t, dur: 0.09, vol: vol * 0.45, type: 'highpass', f: 5200, pan });
      thump(drum, { f: 215, f2: 165, t, dur: 0.09, vol: vol * 0.7, pan });
    },
    taiko(t, { vol, pan }) {
      thump(drum, { f: 118, f2: 54, t, dur: 0.34, vol, pan });
      noise(drum, { t, dur: 0.06, vol: vol * 0.35, type: 'lowpass', f: 700, pan });
    },
    crash(t, { vol, pan }) {
      noise(far, { t, dur: 1.4, vol, type: 'highpass', f: 4300, q: 0.5, pan });
    },
  };
}
