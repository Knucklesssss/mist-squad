import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryStorage } from './helpers.js';
import {
  newState, serialize, deserialize, exportSave, importSave, SaveError,
  saveToStorage, loadFromStorage, storedSavedAt, SAVE_KEY, BROKEN_KEY,
} from '../js/state.js';
import { step, TICK } from '../js/battle.js';

const rawOf = s => JSON.parse(serialize(s));

test('存了再讀回來一模一樣，匯出入也是', () => {
  const s = newState(1000);
  s.gold = 12345.5;
  s.chars.aster = { level: 3, stars: 2, copies: 1 };
  s.team.push('aster');
  s.research.drill = 2;
  s.firstClears.push(5);
  s.seen.push('mossball');
  assert.deepEqual({ ...deserialize(serialize(s)), rt: null }, { ...s, rt: null });
  assert.deepEqual(importSave(exportSave(s)).chars, s.chars);
});

test('缺欄位的舊存檔會補上預設值', () => {
  const raw = rawOf(newState(0));
  delete raw.research;
  delete raw.tutorial;
  delete raw.settings;
  const s = deserialize(JSON.stringify(raw));
  assert.deepEqual(s.research, {});
  assert.equal(s.settings.sound, true);
  assert.deepEqual(s.tutorial.shown, []);
});

test('壞掉的匯入字串會被拒絕', () => {
  const bad = { ...rawOf(newState(0)) };
  for (const text of ['垃圾', '', btoa('[]'), btoa(JSON.stringify({ ...bad, gold: 'lots' })),
    btoa(JSON.stringify({ ...bad, gold: -5 })), btoa(JSON.stringify({ ...bad, gold: null })),
    btoa(JSON.stringify({ ...bad, chars: {} }))]) {
    assert.throws(() => importSave(text), SaveError, text);
  }
});

test('比遊戲新的版本會被拒絕', () => {
  assert.throws(() => deserialize(JSON.stringify({ ...rawOf(newState(0)), v: 99 })), /新的版本/);
});

test('不認得的角色會被丟掉，隊伍只留已擁有的', () => {
  const raw = rawOf(newState(0));
  raw.chars.zzz = { level: 1, stars: 1, copies: 0 };
  raw.team = ['felis', 'zzz', 'felis'];
  const s = deserialize(JSON.stringify(raw));
  assert.equal(s.chars.zzz, undefined);
  assert.deepEqual(s.team, ['felis']);
});

test('存進 storage 再讀出來；沒有存檔時回傳 null', () => {
  const storage = memoryStorage();
  assert.deepEqual(loadFromStorage(storage), { state: null, broken: false });
  const s = newState(0);
  s.gold = 42;
  saveToStorage(s, storage, 5000);
  const { state, broken } = loadFromStorage(storage);
  assert.deepEqual([state.gold, state.savedAt, broken], [42, 5000, false]);
});

test('localStorage 的存檔壞掉時，備份原文，原本的不動', () => {
  const storage = memoryStorage({ [SAVE_KEY]: '{oops' });
  assert.deepEqual(loadFromStorage(storage), { state: null, broken: true });
  assert.equal(storage.getItem(BROKEN_KEY), '{oops');
  assert.equal(storage.getItem(SAVE_KEY), '{oops');
});

test('隊伍和充能裡的 Object 原型名字（toString、__proto__ 等）會被丟掉，遊戲不會當掉', () => {
  const raw = rawOf(newState(0));
  raw.team = ['felis', 'toString', '__proto__', 'constructor', 'hasOwnProperty'];
  raw.charge = { felis: 2, toString: 3, constructor: 1 };
  const s = deserialize(JSON.stringify(raw));
  assert.deepEqual(s.team, ['felis']);
  assert.deepEqual(s.charge, { felis: 2 });
  assert.doesNotThrow(() => step(s, TICK, () => 0.5));
});

test('匯入也收存檔原文（「匯出壞掉的存檔備份」給的就是原文）', () => {
  const s = newState(0);
  s.stage = 87;
  assert.equal(importSave(`  ${serialize(s)}\n`).stage, 87);
});

test('比較新的版本的存檔不會被這一版蓋掉', () => {
  const storage = memoryStorage({ [SAVE_KEY]: JSON.stringify({ ...rawOf(newState(0)), stage: 87, v: 99 }) });
  assert.equal(loadFromStorage(storage).broken, true);
  assert.equal(saveToStorage(newState(0), storage, 1000), false);
  assert.equal(JSON.parse(storage.getItem(SAVE_KEY)).stage, 87);
});

test('別的分頁存過檔以後，這一頁不會用舊進度蓋掉', () => {
  const storage = memoryStorage();
  const a = newState(0);
  a.stage = 20;
  assert.equal(saveToStorage(a, storage, 1000), true); // 分頁 A 切走時存檔
  const b = loadFromStorage(storage).state;
  b.stage = 40;
  assert.equal(saveToStorage(b, storage, 5000, 1000), true); // 分頁 B 讀到 1000 的存檔，玩完存檔
  assert.equal(storedSavedAt(storage), 5000);
  assert.equal(saveToStorage(a, storage, 6000, 1000), false); // A 還以為存檔是 1000 的
  assert.equal(loadFromStorage(storage).state.stage, 40);
  assert.equal(saveToStorage(a, storage, 7000), true); // 沒給 expectAt（匯入、重置）就照寫
});

test('背景音樂預設是開的；舊存檔沒有這個設定時，跟著原本的音效開關', () => {
  assert.equal(newState(0).settings.music, true);
  const read = settings => deserialize(JSON.stringify({ ...rawOf(newState(0)), settings })).settings;
  assert.equal(read({ sound: true }).music, true);
  assert.equal(read({ sound: false }).music, false); // 關掉聲音的人，更新後不會突然有音樂
  assert.equal(read({ sound: true, music: false }).music, false);
  assert.equal(read({ sound: false, music: true }).music, true);
});
