import { test } from 'node:test';
import assert from 'node:assert/strict';
import { near } from './helpers.js';
import {
  stageKind, monsterHp, killGold, tapBase, charBase,
  levelCost, bulkCost, maxAffordable, prestigeReward, researchCost,
} from '../js/formulas.js';

test('stageKind', () => {
  assert.deepEqual([4, 5, 24, 25, 50, 55].map(stageKind), ['normal', 'elite', 'normal', 'boss', 'boss', 'elite']);
});

test('monsterHp 和 killGold', () => {
  assert.equal(monsterHp(1), 40);
  assert.equal(monsterHp(2), 57);
  assert.equal(monsterHp(10), 939);
  assert.equal(monsterHp(5, 'elite'), 1630);
  assert.equal(monsterHp(25, 'boss'), monsterHp(25) * 15);
  assert.equal(killGold(1), 1);
  assert.equal(killGold(10), 4);
  assert.equal(killGold(10, 'elite'), 40);
});

test('每 25 級傷害 ×2', () => {
  assert.deepEqual([1, 24, 25, 50].map(tapBase), [2, 25, 52, 204]);
  assert.equal(charBase('R', 1, 1), 1);
  assert.equal(charBase('SR', 2, 5), 9);
  assert.ok(near(charBase('SSR', 25, 3), 220));
});

test('價格', () => {
  assert.equal(levelCost('tap', 1), 6);
  assert.equal(levelCost('char', 1), 11);
  assert.equal(bulkCost('tap', 1, 3), 18);
  assert.deepEqual(maxAffordable('tap', 1, 20), { count: 3, cost: 18 });
  assert.deepEqual(maxAffordable('tap', 1, 5), { count: 0, cost: 0 });
});

test('天文數字和 Infinity 也會停，價格不會變成 Infinity', () => {
  for (const gold of [1e300, Infinity]) {
    const r = maxAffordable('tap', 1, gold);
    assert.ok(Number.isFinite(r.cost) && r.count > 0 && r.count <= 10000);
  }
});

test('轉生和研究', () => {
  assert.deepEqual([50, 75, 100].map(prestigeReward), [5, 36, 80]);
  assert.equal(researchCost({ cost: 3 }, 0), 3);
  assert.equal(researchCost({ cost: 3 }, 2), 7);
});
