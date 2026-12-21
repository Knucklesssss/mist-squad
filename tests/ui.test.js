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

test('抽卡結果的標籤：新角色、升星、升星進度、退還', async () => {
  const { resultLabels } = await import('../js/ui/recruit.js');
  const before = { felis: { stars: 1, copies: 0 }, aster: { stars: 2, copies: 1 }, kanaf: { stars: 5, copies: 0 } };
  const results = [
    { id: 'sagitta', isNew: true, starUp: false, refund: 0 },
    { id: 'sagitta', isNew: false, starUp: true, refund: 0 },
    { id: 'felis', isNew: false, starUp: true, refund: 0 },
    { id: 'aster', isNew: false, starUp: true, refund: 0 },
    { id: 'aster', isNew: false, starUp: false, refund: 0 },
    { id: 'kanaf', isNew: false, starUp: false, refund: 1 },
  ];
  assert.deepEqual(resultLabels(results, before), ['新角色！', '★2！', '★2！', '★3！', '升星 1/3', '+1 流明石']);
  assert.deepEqual(before.aster, { stars: 2, copies: 1 }); // 不會改到傳進來的資料
});

test('研究的目前效果', async () => {
  const { researchEffect } = await import('../js/ui/research.js');
  const { researchById } = await import('../js/data/research.js');
  assert.equal(researchEffect(researchById('drill'), 2), '點擊傷害 +100%');
  assert.equal(researchEffect(researchById('forage'), 3), '霧晶 +120%');
  assert.equal(researchEffect(researchById('timer'), 0), 'Boss 限時 +0 秒');
  assert.equal(researchEffect(researchById('sleep'), 3), '離線上限 +3 小時');
  assert.equal(researchEffect(researchById('autocast'), 1), '已開啟');
  assert.equal(researchEffect(researchById('autocast'), 0), '還沒開啟');
});
