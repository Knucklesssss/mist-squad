// 啟動與主迴圈（§8.6、§16、§19）：邏輯用固定時間步長，畫面每幀畫一次；
// 每 10 秒、切到背景、離開頁面時存檔。其他模組不要 import 這個檔，game 用參數傳過去。
import { step, tap, challengeBoss, castSkill, collectTreasure, drainSteps, TICK } from './battle.js';
import { loadFromStorage, saveToStorage, storedSavedAt, newState } from './state.js';
import { settleOffline } from './actions.js';
import { createBattleView } from './render/battle.js';
import { createHud } from './ui/hud.js';
import { mountTabs } from './ui/tabs.js';
import { upgradePanel } from './ui/upgrade.js';
import { teamPanel } from './ui/team.js';
import { recruitPanel } from './ui/recruit.js';
import { researchPanel } from './ui/research.js';
import { codexPanel } from './ui/codex.js';
import { settingsPanel } from './ui/settings.js';
import { showTip, showReport } from './ui/overlay.js';
import { TIPS, nextTip } from './tutorial.js';
import { K } from './formulas.js';
import { charById } from './data/characters.js';
import { regionAt } from './data/regions.js';
import { formatDuration } from './format.js';
import { createCues, playMusic, setAudio, sfx, sleepAudio, unlockAudio } from './audio.js';

const SAVE_EVERY_MS = 10_000;
const CHANGE_EVERY_MS = 250;

const app = document.getElementById('app');
const notice = document.getElementById('notice');
const canvas = document.getElementById('battle');

function showNotice(text) {
  notice.textContent = text;
  notice.hidden = false;
}
notice.addEventListener('click', () => {
  if (paused) location.reload();
  else notice.hidden = true;
});

let state;
let lastSeen; // 這一頁最後一次讀到或寫入的存檔時間；存檔裡的跟它不一樣，就是別的分頁存過檔
let paused = false; // 別的分頁（或新版本）存過檔：這一頁停下來，不再存檔
try {
  const loaded = loadFromStorage();
  state = loaded.state ?? newState();
  // 記存檔裡原本的值，不是讀進來以後的：缺 savedAt 的存檔讀進來是 0，跟存檔比會永遠不一樣、一直重新載入
  lastSeen = loaded.state ? storedSavedAt() : undefined;
  if (loaded.broken) showNotice('存檔讀取失敗，原本的資料已另外備份');
} catch {
  state = newState();
  showNotice('這個瀏覽器不能存檔，關掉頁面後進度會消失');
}

const changeFns = [];
const eventFns = [];
let running = false;
let raf = 0;
let last = 0;
let acc = 0;
let lastSave = 0;
let lastChange = -Infinity;
let dirty = true;

function save() {
  if (!paused) write(lastSeen);
}

// expectAt 見 saveToStorage；不給就是玩家自己要覆蓋（匯入、重置）
function write(expectAt) {
  try {
    if (saveToStorage(state, localStorage, Date.now(), expectAt)) lastSeen = state.savedAt;
    else pause();
  } catch {
    // 不能存檔（容量滿了、瀏覽器擋掉）時照樣可以玩
  }
}

// 不能蓋掉別的分頁（或新版本）的進度：這一頁停下來，點提示重新載入就會接手最新的存檔
function pause() {
  paused = true;
  running = false;
  cancelAnimationFrame(raf);
  hud.update(state); // 剛載入就暫停時一幀都還沒畫，先畫一次
  view.draw(state, [], performance.now());
  showNotice('遊戲在別的分頁（或新版本）存過檔，這一頁先暫停。點這裡重新載入');
}

const view = createBattleView(canvas);

const game = {
  get state() {
    return state;
  },
  // 第一次開啟和切回分頁：先照離線結算，離開超過 1 分鐘就跳報告，再繼續迴圈
  resume() {
    // 這一頁在背景時別的分頁存過檔：重新載入，接手那邊的進度
    if (lastSeen !== undefined && storedSavedAt() !== lastSeen) return location.reload();
    if (paused) return;
    const away = Date.now() - state.savedAt;
    const result = settleOffline(state, away);
    save();
    if (paused) return result;
    if (away > K.reportAfterMs) {
      const id = state.team[Math.floor(Math.random() * state.team.length)];
      showReport({
        ms: away,
        gold: result.gold,
        line: id ? { name: charById(id).name, text: charById(id).text.away } : null,
        capped: away > result.ms ? `離線收益最多算 ${formatDuration(result.ms)}` : '',
      });
    }
    dirty = true;
    if (!running) {
      running = true;
      last = 0;
      acc = 0;
      raf = requestAnimationFrame(frame);
    }
    return result;
  },
  replace(next) {
    state = next;
    setAudio(state.settings);
    write();
    dirty = true;
  },
  changed() {
    dirty = true;
  },
  onChange(fn) {
    changeFns.push(fn);
  },
  onEvents(fn) {
    eventFns.push(fn);
  },
  save,
};

const hud = createHud(app, {
  castSkill(id) {
    castSkill(state, id, Math.random);
    game.changed();
  },
  challengeBoss() {
    challengeBoss(state);
    game.changed();
  },
});

mountTabs(document.getElementById('tabs'), game, {
  upgrade: upgradePanel, team: teamPanel, recruit: recruitPanel,
  research: researchPanel, codex: codexPanel, settings: settingsPanel,
});

// 新手提示：一次一個；有東西蓋在畫面上（角色頁、招募演出、確認視窗、離線報告）時先等
let tipOpen = false;
game.onChange(s => {
  if (tipOpen || document.querySelector('.sheet, dialog[open]')) return;
  const id = nextTip(s);
  if (!id) return;
  tipOpen = true;
  showTip(TIPS.find(t => t.id === id), skipped => {
    tipOpen = false;
    const { tutorial } = game.state;
    if (!tutorial.shown.includes(id)) tutorial.shown.push(id);
    if (skipped) tutorial.skipped = true;
    save();
  });
});

function frame(now) {
  if (!running) return;
  raf = requestAnimationFrame(frame);
  const drained = drainSteps(acc, last ? now - last : 0);
  acc = drained.acc;
  last = now;
  for (let i = 0; i < drained.steps; i++) step(state, TICK, Math.random);

  const events = state.rt.events;
  state.rt.events = [];
  view.draw(state, events, now);
  hud.update(state);
  for (const fn of eventFns) fn(events);

  if (dirty || now - lastChange >= CHANGE_EVERY_MS) {
    dirty = false;
    lastChange = now;
    for (const fn of changeFns) fn(state);
  }
  if (now - lastSave >= SAVE_EVERY_MS) {
    lastSave = now;
    save();
  }

  // 放最後：萬一聲音出錯，也不會擋到上面的存檔
  const { monster } = state.rt;
  playMusic(monster && monster.kind !== 'normal' ? 'boss' : regionAt(state.stage).region.id);
}

function stop() {
  if (!running) return;
  running = false;
  cancelAnimationFrame(raf);
  save();
}

// 每一指各算一下；點到寶物就是收寶物，不算攻擊
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (view.hitTreasure(state, e.clientX, e.clientY)) collectTreasure(state, Math.random);
  else tap(state, Math.random);
});

document.addEventListener('visibilitychange', () => {
  sleepAudio(document.hidden);
  if (document.hidden) stop();
  else game.resume();
});
addEventListener('pagehide', stop);
addEventListener('pageshow', e => {
  if (e.persisted) game.resume();
});

// 聲音：瀏覽器要使用者操作過才能發聲，所以每次點擊、放開、按鍵都試著啟動（已經在響就什麼都不做）
setAudio(state.settings);
for (const type of ['pointerdown', 'pointerup', 'keydown']) document.addEventListener(type, unlockAudio, true);
const cues = createCues();
game.onEvents(events => {
  for (const [name, quiet] of cues(events)) sfx(name, quiet);
});

if (new URLSearchParams(location.search).get('debug') === '1') globalThis.game = game;

if (!document.hidden) game.resume();
