import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryStorage } from './helpers.js';
import {
  newState, serialize, deserialize, exportSave, importSave, SaveError,
  saveToStorage, loadFromStorage, SAVE_KEY, BROKEN_KEY,
} from '../js/state.js';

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
