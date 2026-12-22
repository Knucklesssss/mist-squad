// 遊戲的聲音（§18）：什麼事件放什麼聲音、現在該放哪首曲子。聲音怎麼做在 js/sound/。
// 瀏覽器規定要使用者點過畫面才能發聲，所以 AudioContext 在 unlockAudio()（點擊時）才建立。
import { CHARACTERS } from './data/characters.js';
import { createBand } from './sound/band.js';
import { createPlayer } from './sound/player.js';
import { createSfx } from './sound/sfx.js';
import { SONGS, notesAt, stepSec } from './sound/songs.js';
import { createSynth } from './sound/synth.js';

const TAP_GAP_MS = 50;
const TEAM = new Set(CHARACTERS.map(c => c.id));

let ctx = null;
let playSfx = null;
let player = null;
let soundOn = true;
let musicOn = true;
let scale = SONGS.nemora.scale;
let lastTap = -Infinity;

// 點擊聲每 50 毫秒最多一次，連點才不會疊成噪音
export function allowTap(now) {
  if (now - lastTap < TAP_GAP_MS) return false;
  lastTap = now;
  return true;
}

export function setAudio({ sound, music }) {
  soundOn = sound;
  musicOn = music;
}

function start() {
  ctx = new AudioContext();
  const synth = createSynth(ctx);
  const band = createBand(synth);
  playSfx = createSfx(synth);
  let song = null;
  player = createPlayer({
    now: () => ctx.currentTime,
    fade: on => synth.music.fade(on ? 1 : 0, on ? 0.02 : 0.15),
    note(next, step, t) {
      const sec = stepSec(next);
      if (next !== song) synth.tempo(sec);
      song = next;
      for (const n of notesAt(song, step)) band[n.inst](t + n.late * sec, { ...n, dur: n.len * sec });
    },
  });
}

// 每次點擊、放開、按鍵都呼叫：還沒建立就建立，被暫停了就恢復。
// 觸控螢幕上瀏覽器只把「放開手指」算成使用者操作，所以 pointerdown 和 pointerup 都要接。
export function unlockAudio() {
  if (!(soundOn || musicOn) || ctx?.state === 'running' || !globalThis.AudioContext) return;
  if (!ctx) start();
  ctx.resume();
}

// 切到背景就停，省電也不吵；回來接著放
export function sleepAudio(hidden) {
  if (hidden) ctx?.suspend();
  else ctx?.resume();
}

// 每一幀呼叫：id 是現在該放的曲子。音效的音階也跟著換，關掉音樂也一樣
export function playMusic(id) {
  scale = SONGS[id].scale;
  if (!ctx) return;
  player.set(musicOn ? id : null);
  player.pump();
}

export function sfx(name, quiet) {
  if (!soundOn || ctx?.state !== 'running') return;
  if (name === 'tap' && !allowTap(performance.now())) return;
  playSfx(name, scale, quiet);
}

// 一幀裡的事件要放哪些聲音：[[名字, 是不是小聲版], ...]，同一種只放一次。
// 隊員每秒同時出手，全部出聲太吵：一次只有一位小聲出聲，大家輪流；放技能才大聲
export function createCues() {
  let turn = 0;
  return events => {
    const cues = new Map();
    const hits = [];
    for (const e of events) {
      if (e.t === 'hit' && e.src === 'tap') cues.set(e.crit ? 'crit' : 'tap', false);
      else if (e.t === 'hit' && TEAM.has(e.src)) hits.push(e.src);
      else if (e.t === 'skill') cues.set(e.id, false);
      else if (e.t === 'kill') cues.set(e.kind === 'normal' ? 'gold' : 'bossDown', false);
      else if (e.t === 'loot') cues.set('gold', false);
      else if (e.t === 'spawn' && e.kind !== 'normal') cues.set('bossAppear', false);
      else if (e.t === 'fever' && e.on) cues.set('feverStart', false);
    }
    if (cues.has('crit')) cues.delete('tap');
    if (hits.length) {
      const id = hits[turn++ % hits.length];
      if (!cues.has(id)) cues.set(id, true);
    }
    return [...cues];
  };
}
