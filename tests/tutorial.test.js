import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextTip, TIPS } from '../js/tutorial.js';
import { newState } from '../js/state.js';

test('第一步一定是點怪', () => assert.equal(nextTip(newState(0)), 'tap'));

test('每一步只出現一次，條件成立才出現', () => {
  const s = newState(0); s.tutorial.shown = ['tap'];
  assert.equal(nextTip(s), null);
  s.gold = 6; assert.equal(nextTip(s), 'upgrade'); s.tutorial.shown.push('upgrade');
  s.stage = 3; assert.equal(nextTip(s), 'recruit'); s.tutorial.shown.push('recruit');
  s.chars.aster = { level: 1, stars: 1, copies: 0 }; assert.equal(nextTip(s), 'team'); s.tutorial.shown.push('team');
  s.farming = true; assert.equal(nextTip(s), 'bossFail'); s.tutorial.shown.push('bossFail');
  s.maxStage = 50; assert.equal(nextTip(s), 'prestige');
});

test('略過之後不再出現', () => {
  const s = newState(0); s.tutorial.skipped = true; assert.equal(nextTip(s), null);
});

test('提示照順序、每個都有文字和要指的地方', () => {
  assert.deepEqual(TIPS.map(t => t.id), ['tap', 'upgrade', 'recruit', 'team', 'bossFail', 'prestige']);
  for (const t of TIPS) assert.ok(t.text && t.target, t.id);
});
