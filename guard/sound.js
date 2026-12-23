// 守路版的音樂和音效。檔案是 CC0，出處在 audio/CREDITS.txt；升星、過關、落雷沿用遊戲原本即時合成的聲音。
import * as synth from '../squad/js/audio.js';

// 每首曲子循環一次幾秒。檔案前後各多接了 PAD 秒，從中間循環，聽不出接縫
const SONGS = { 'town-nemora': 90, 'town-serusha': 110.34483, 'town-bythos': 112.34043, 'town-shamayim': 75.50562, 'fight-1': 54.85717, 'fight-2': 124.23531, 'fight-3': 113.54839, 'boss-dryas': 80, 'boss-bashmu': 92.90324, 'boss-lanterna': 80.96388, 'boss-procella': 58.5366 };
const SAME = { 'town-tartaro': 'town-serusha', 'boss-cerbos': 'boss-bashmu' }; // 塔塔羅還沒有自己的曲子，先借用
const PAD = 0.2;
// 音效：[有幾種（隨機挑）, 音量]
const SOUNDS = { click: [1, 0.35], buy: [1, 0.6], sell: [1, 0.6], pay: [1, 0.7], place: [2, 0.7], flip: [2, 0.7], no: [1, 0.6], clash: [1, 0.8], slash: [3, 0.45], bump: [3, 0.4], sprout: [1, 0.8], gem: [3, 0.35], shine: [1, 0.7], spell: [2, 0.5], bite: [1, 0.9], roar: [1, 1], leak: [1, 0.9], fall: [1, 0.8], die: [1, 1], pop: [5, 0.45], ink: [3, 0.4], vine: [1, 0.45], splash: [2, 0.8], heal: [1, 0.6], soft: [1, 0.7], rain: [1, 0.7] };
const SYNTH = new Set(['pullSR', 'pullSSR', 'pullR', 'levelUp', 'bossDown', 'kanaf', 'pelagos']);
const MUSIC = 0.5;

let ctx = null;
let songOut = null;
let soundOut = null;
let soundOn = true;
let musicOn = true;
let playing = null; // { name, node, gain, t0 }
const at = {}; // 每首曲子上次放到哪裡，下次接著放
const files = new Map(); // 名字 → 解碼好的聲音（Promise）
const urlOf = name => new URL(`audio/${name}.mp3`, import.meta.url);

function load(name) {
  if (!files.has(name)) {
    const got = fetch(urlOf(name)).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${name}：${r.status}`)))).then(b => ctx.decodeAudioData(b));
    got.catch(() => files.delete(name)); // 沒抓到就安靜，下次再試
    files.set(name, got);
  }
  return files.get(name);
}

// 每次點擊都呼叫：瀏覽器要使用者點過才准出聲
export function unlock() {
  synth.unlockAudio();
  if (!globalThis.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    const safe = ctx.createDynamicsCompressor(); // 很多聲音疊在一起也不會爆
    safe.connect(ctx.destination);
    songOut = ctx.createGain();
    songOut.gain.value = MUSIC;
    songOut.connect(safe);
    soundOut = ctx.createGain();
    soundOut.connect(safe);
    synth.setAudio({ sound: soundOn, music: false });
    for (const [name, [n]] of Object.entries(SOUNDS)) for (let i = 1; i <= n; i++) load(n > 1 ? `${name}-${i}` : name).catch(() => {});
  }
  if (ctx.state !== 'running') ctx.resume();
}
export function sleep(hidden) {
  synth.sleepAudio(hidden);
  if (hidden) ctx?.suspend();
  else ctx?.resume();
}
export function turn({ sound = soundOn, music = musicOn }) {
  [soundOn, musicOn] = [sound, music];
  synth.setAudio({ sound, music: false });
}

function stop() {
  if (!playing) return;
  const { name, node, gain, t0 } = playing;
  const t = ctx.currentTime;
  at[name] = (t - t0) % SONGS[name];
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value, t);
  gain.gain.linearRampToValueAtTime(0, t + 0.6);
  node.stop(t + 0.65);
  playing = null;
}
let wanted = null;
let tryAt = 0;
// 每一幀呼叫：現在該放 name；next 是等一下會用到的，先載好
export function song(name, next) {
  if (!ctx) return;
  [name, next] = [SAME[name] ?? name, SAME[next] ?? next];
  if (!musicOn) return stop();
  if (playing?.name === name) wanted = null;
  if (playing?.name === name || (wanted === name && performance.now() < tryAt)) return;
  wanted = name;
  tryAt = performance.now() + 5000;
  load(name).then(buffer => {
    if (wanted !== name || playing?.name === name || !musicOn) return;
    stop();
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    const from = at[name] ?? 0;
    Object.assign(node, { buffer, loop: true, loopStart: PAD, loopEnd: PAD + SONGS[name] });
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + 0.4);
    node.connect(gain).connect(songOut);
    node.start(t, PAD + from);
    playing = { name, node, gain, t0: t - from };
    wanted = null;
    if (next && next !== name) load(next).catch(() => {});
    // 一首解開約 40 MB，只留現在和下一首
    for (const k of files.keys()) if (k in SONGS && k !== name && k !== next) files.delete(k);
  }).catch(() => {});
}

// 大事發生時音樂先小聲，讓音效聽得清楚
function duck(sec) {
  const g = songOut.gain;
  const t = ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(MUSIC * 0.3, t, 0.04);
  g.setTargetAtTime(MUSIC, t + sec, 0.35);
}
let voices = 0;
export function sound(name, { vol = 1, rate = 1, big = 0 } = {}) {
  if (!soundOn || ctx?.state !== 'running') return;
  if (big) duck(big);
  if (SYNTH.has(name)) return synth.sfx(name, vol < 1);
  const [n, v] = SOUNDS[name];
  if (voices > 14 && !big) return;
  load(n > 1 ? `${name}-${1 + Math.floor(Math.random() * n)}` : name).then(buffer => {
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    node.buffer = buffer;
    node.playbackRate.value = rate * (0.94 + Math.random() * 0.12); // 每次高低差一點，才不會像機關槍
    gain.gain.value = v * vol;
    node.connect(gain).connect(soundOut);
    voices++;
    node.onended = () => voices--;
    node.start();
  }).catch(() => {});
}
export const peek = () => ({ ctx, songOut, soundOut, playing, voices, files: [...files.keys()], at }); // 測試用
