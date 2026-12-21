import { test } from 'node:test';
import assert from 'node:assert/strict';
import { milestoneIn } from '../js/ui/upgrade.js';
import { starLine } from '../js/ui/team.js';

test('再幾級到下一個 ×2', () => {
  assert.equal(milestoneIn(1), 24);
  assert.equal(milestoneIn(24), 1);
  assert.equal(milestoneIn(25), 25);
  assert.equal(milestoneIn(49), 1);
});

test('角色頁的星級說明', () => {
  assert.equal(starLine({ stars: 1, copies: 0 }), '★1（再 1 隻升到 ★2）');
  assert.equal(starLine({ stars: 3, copies: 1 }), '★3（再 2 隻升到 ★4）');
  assert.equal(starLine({ stars: 5, copies: 0 }), '★5 已滿星');
});
