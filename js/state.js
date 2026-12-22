// 遊戲狀態、存讀檔、版本轉換（§16）。存檔裡只有 id 和數字，所以 JSON 一定是 ASCII。
import { K } from './formulas.js';
import { charById } from './data/characters.js';
import { researchById } from './data/research.js';
import { monsterInfo } from './data/regions.js';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'pixel-idle-save';
export const BROKEN_KEY = 'pixel-idle-save-broken';

export class SaveError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SaveError';
  }
}

export function newRuntime() {
  return {
    monster: null, spawnIn: 0, bossLeft: 0, attackIn: 1, sinceTap: 99, feverLeft: 0,
    buffs: [], treasure: null, treasureIn: K.treasureMin, shots: {}, events: [],
  };
}

export function newState(now = Date.now()) {
  return {
    v: SAVE_VERSION, savedAt: now,
    stage: 1, kills: 0, farming: false, maxStage: 1, bestStage: 1,
    gold: 0, lumen: K.startLumen, obs: 0,
    tapLevel: 1,
    chars: { felis: { level: 1, stars: 1, copies: 0 } },
    team: ['felis'],
    charge: {}, fever: 0, pity: 0, research: {},
    firstClears: [], seen: [], prestiges: 0,
    tutorial: { shown: [], skipped: false },
    settings: { sound: true, music: true, reducedMotion: null },
    rt: newRuntime(),
  };
}

export function serialize(state) {
  const { rt, ...save } = state;
  return JSON.stringify(save);
}

// MIGRATIONS[n] 把第 n 版的存檔轉成第 n + 1 版；第一版還沒有
const MIGRATIONS = {};

const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);

function num(x, name, min = 0, integer = false) {
  if (typeof x !== 'number' || !Number.isFinite(x) || x < min || (integer && !Number.isInteger(x))) {
    throw new SaveError(`存檔裡的 ${name} 不正確`);
  }
  return x;
}

export function deserialize(json) {
  let raw;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new SaveError('存檔格式不正確');
  }
  if (!isObj(raw) || !Number.isInteger(raw.v) || raw.v < 1) throw new SaveError('存檔格式不正確');
  if (raw.v > SAVE_VERSION) throw new SaveError('這個存檔來自比較新的版本，請先重新整理遊戲');
  for (let v = raw.v; v < SAVE_VERSION; v++) raw = MIGRATIONS[v](raw);

  // 只取認得的欄位，缺的用新遊戲的預設值補上
  const s = newState(0);
  for (const key of Object.keys(s)) if (key !== 'rt' && key in raw) s[key] = raw[key];
  s.v = SAVE_VERSION;

  for (const key of ['savedAt', 'gold', 'lumen', 'obs', 'fever']) num(s[key], key);
  for (const key of ['kills', 'pity', 'prestiges']) num(s[key], key, 0, true);
  for (const key of ['stage', 'tapLevel', 'maxStage', 'bestStage']) num(s[key], key, 1, true);
  s.fever = Math.min(1, s.fever);
  s.farming = s.farming === true;

  if (!isObj(s.chars)) throw new SaveError('存檔裡的角色資料不正確');
  const chars = {};
  for (const [id, c] of Object.entries(s.chars)) {
    if (!charById(id)) continue;
    if (!isObj(c)) throw new SaveError('存檔裡的角色資料不正確');
    num(c.level, 'level', 1, true);
    num(c.copies, 'copies', 0, true);
    if (num(c.stars, 'stars', 1, true) > 5) throw new SaveError('存檔裡的 stars 不正確');
    chars[id] = { level: c.level, stars: c.stars, copies: c.copies };
  }
  if (Object.keys(chars).length === 0) throw new SaveError('存檔裡沒有任何角色');
  s.chars = chars;

  const team = Array.isArray(s.team) ? s.team : [];
  // 用 hasOwn：chars['toString'] 這類名字會拿到 Object 原型上的東西
  s.team = team.filter((id, i) => Object.hasOwn(chars, id) && team.indexOf(id) === i).slice(0, 4);

  const research = {};
  for (const [id, level] of Object.entries(isObj(s.research) ? s.research : {})) {
    const def = researchById(id);
    if (def) research[id] = Math.min(num(level, id, 0, true), def.max);
  }
  s.research = research;

  const charge = {};
  for (const [id, sec] of Object.entries(isObj(s.charge) ? s.charge : {})) {
    if (Object.hasOwn(chars, id)) charge[id] = num(sec, 'charge');
  }
  s.charge = charge;

  s.firstClears = (Array.isArray(s.firstClears) ? s.firstClears : []).filter(n => Number.isInteger(n) && n > 0);
  s.seen = (Array.isArray(s.seen) ? s.seen : []).filter(id => monsterInfo(id));
  const tut = isObj(s.tutorial) ? s.tutorial : {};
  s.tutorial = {
    shown: (Array.isArray(tut.shown) ? tut.shown : []).filter(id => typeof id === 'string'),
    skipped: tut.skipped === true,
  };
  const set = isObj(s.settings) ? s.settings : {};
  s.settings = {
    sound: set.sound !== false,
    music: typeof set.music === 'boolean' ? set.music : set.sound !== false, // 舊存檔沒有這項：關掉聲音的人也不會突然有音樂
    reducedMotion: typeof set.reducedMotion === 'boolean' ? set.reducedMotion : null,
  };
  return s;
}

export const exportSave = state => btoa(serialize(state));

export function importSave(text) {
  const code = String(text).trim();
  if (code.startsWith('{')) return deserialize(code); // 「匯出壞掉的存檔備份」給的是原文
  let json;
  try {
    json = atob(code);
  } catch {
    throw new SaveError('存檔碼格式不正確');
  }
  return deserialize(json);
}

// 存檔裡的 JSON 物件（不檢查內容）；沒有或讀不出來時是 null
function peek(storage) {
  try {
    const raw = JSON.parse((storage ?? globalThis.localStorage).getItem(SAVE_KEY));
    return isObj(raw) ? raw : null;
  } catch {
    return null;
  }
}

// 存檔裡記錄的存檔時間；跟這一頁上次讀到或寫入的不一樣，就是別的分頁存過檔
export const storedSavedAt = storage => peek(storage)?.savedAt;

// 不覆蓋、回傳 false 的情況：
// - 給了 expectAt（這一頁上次讀到或寫入的 savedAt），存檔裡的卻不一樣：別的分頁存過檔
// - 存檔來自比較新的版本：新版上線後，舊版的頁面還開著或拿到快取的舊檔案
export function saveToStorage(state, storage = globalThis.localStorage, now = Date.now(), expectAt) {
  const old = peek(storage);
  if (old && (old.v > SAVE_VERSION || (expectAt !== undefined && old.savedAt !== expectAt))) return false;
  state.savedAt = now;
  storage.setItem(SAVE_KEY, serialize(state));
  return true;
}

// 讀不出來時把原文備份到 BROKEN_KEY，SAVE_KEY 原封不動
export function loadFromStorage(storage = globalThis.localStorage) {
  const raw = storage.getItem(SAVE_KEY);
  if (raw === null) return { state: null, broken: false };
  try {
    return { state: deserialize(raw), broken: false };
  } catch {
    storage.setItem(BROKEN_KEY, raw);
    return { state: null, broken: true };
  }
}
