import { test } from 'node:test';
import assert from 'node:assert/strict';
import { near } from './helpers.js';
import { newState } from '../js/state.js';
import { idleIncome } from '../js/mods.js';
import {
  buyUpgrade, toggleTeam, prestige, researchQuote, buyResearch, settleOffline,
} from '../js/actions.js';

const hour = 3_600_000;
const add = (s, id) => {
  s.chars[id] = { level: 1, stars: 1, copies: 0 };
};

test('升級點擊：×1、×10、最大', () => {
  const s = newState(0);
  s.gold = 6;
  assert.equal(buyUpgrade(s, 'tap', 1), true);
  assert.deepEqual([s.tapLevel, s.gold], [2, 0]);
  s.gold = 20;
  assert.equal(buyUpgrade(s, 'tap', 10), false);
  assert.equal(s.tapLevel, 2);
  s.tapLevel = 1;
  assert.equal(buyUpgrade(s, 'tap', 'max'), true);
  assert.deepEqual([s.tapLevel, s.gold], [4, 2]);
});

test('升級角色；沒有的角色不能升', () => {
  const s = newState(0);
  s.gold = 1e9;
  assert.equal(buyUpgrade(s, 'kanaf', 1), false);
  assert.equal(buyUpgrade(s, 'felis', 1), true);
  assert.deepEqual([s.chars.felis.level, s.gold], [2, 1e9 - 11]);
});

test('隊伍最多 4 人', () => {
  const s = newState(0);
  ['sagitta', 'aster', 'lamna', 'nebula'].forEach(id => add(s, id));
  ['sagitta', 'aster', 'lamna'].forEach(id => assert.equal(toggleTeam(s, id), true));
  assert.equal(toggleTeam(s, 'nebula'), false);
  assert.equal(toggleTeam(s, 'kanaf'), false);
  assert.equal(toggleTeam(s, 'felis'), true);
  assert.deepEqual(s.team, ['sagitta', 'aster', 'lamna']);
});

test('轉生：49 關不行；75 關拿 36，該歸零的歸零、該留的留下', () => {
  const s = newState(0);
  s.maxStage = 49;
  assert.equal(prestige(s), 0);
  Object.assign(s, { maxStage: 75, stage: 75, bestStage: 75, gold: 999, tapLevel: 40, pity: 7, lumen: 3 });
  s.chars.felis = { level: 60, stars: 3, copies: 1 };
  s.research.drill = 2;
  s.firstClears.push(5);
  s.seen.push('mossball');
  assert.equal(prestige(s), 36);
  assert.deepEqual([s.stage, s.maxStage, s.gold, s.tapLevel, s.chars.felis.level], [1, 1, 0, 1, 1]);
  assert.deepEqual([s.obs, s.lumen, s.pity, s.prestiges, s.bestStage, s.chars.felis.stars, s.research.drill], [36, 8, 7, 1, 75, 3, 2]);
  assert.deepEqual([s.firstClears, s.seen, s.team], [[5], ['mossball'], ['felis']]);
});

test('研究：每級 ×1.5，到上限就不能買', () => {
  const s = newState(0);
  s.obs = 100;
  assert.deepEqual(researchQuote(s, 'timer'), { cost: 3, maxed: false });
  for (let i = 0; i < 5; i++) assert.equal(buyResearch(s, 'timer'), true);
  assert.equal(buyResearch(s, 'timer'), false);
  assert.equal(s.obs, 100 - (3 + 5 + 7 + 11 + 16));
});

test('離線收益：時間倒退算 0、50%、8 小時上限、長眠延長', () => {
  assert.deepEqual(settleOffline(newState(0), -5000), { gold: 0, ms: 0 });
  const s = newState(0);
  assert.ok(near(settleOffline(s, 2 * hour).gold, idleIncome(s) * 0.5 * 7200));
  assert.equal(settleOffline(newState(0), 30 * 24 * hour).ms, 8 * hour);
  const t = newState(0);
  t.research.sleep = 2;
  assert.equal(settleOffline(t, 30 * 24 * hour).ms, 10 * hour);
});

test('妮布菈上場時離線收益 +20%', () => {
  const s = newState(0);
  add(s, 'nebula');
  s.team = ['nebula'];
  assert.ok(near(settleOffline(s, hour).gold, idleIncome(s) * 0.5 * 1.2 * 3600));
});
