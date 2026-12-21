// 啟動與主迴圈（§8.6、§16、§19）：邏輯用固定時間步長，畫面每幀畫一次；
// 每 10 秒、切到背景、離開頁面時存檔。其他模組不要 import 這個檔，game 用參數傳過去。
import { step, tap, challengeBoss, castSkill, collectTreasure, drainSteps, TICK } from './battle.js';
import { loadFromStorage, saveToStorage, newState } from './state.js';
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
  notice.hidden = true;
});

let state;
try {
  const loaded = loadFromStorage();
  state = loaded.state ?? newState();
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
  try {
    saveToStorage(state);
  } catch {
    // 不能存檔（容量滿了、瀏覽器擋掉）時照樣可以玩
  }
}

const view = createBattleView(canvas);

const game = {
  get state() {
    return state;
  },
  // 第一次開啟和切回分頁：先照離線結算，再繼續迴圈（Task 17 在這裡加離線報告）
  resume() {
    const result = settleOffline(state, Date.now() - state.savedAt);
    save();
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
    save();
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
  if (document.hidden) stop();
  else game.resume();
});
addEventListener('pagehide', stop);
addEventListener('pageshow', e => {
  if (e.persisted) game.resume();
});

if (new URLSearchParams(location.search).get('debug') === '1') globalThis.game = game;

if (!document.hidden) game.resume();
