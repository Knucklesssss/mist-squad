import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layout, place } from '../js/render/battle.js';
import { squash, strike, blinking } from '../js/render/figure.js';
import { MONSTER_ART } from '../js/art/index.js';

test('layout：填滿寬度，高度最多佔畫面四成；畫面變寬是看到更多，不是變形', () => {
  assert.deepEqual([layout(375, 812).width, layout(375, 812).height, Math.round(layout(375, 812).w)], [375, 313, 180]);
  assert.deepEqual([layout(375, 667).width, layout(375, 667).height, Math.round(layout(375, 667).w)], [375, 267, 211]);
  assert.deepEqual([layout(480, 900).width, layout(480, 900).height, Math.round(layout(480, 900).w)], [480, 360, 200]);
  for (const [w, h] of [[375, 812], [320, 568], [480, 320]]) {
    const l = layout(w, h);
    assert.ok(Math.abs(l.width / l.height - l.w / 150) < 1e-9);
  }
});

test('被打扁：開始和結束是原樣，中間先壓扁再彈高', () => {
  assert.deepEqual([squash(0), squash(1), squash(2)], [[1, 1], [1, 1], [1, 1]]);
  assert.ok(squash(0.35)[0] > 1.1 && squash(0.35)[1] < 0.85);
  assert.ok(squash(0.75)[0] < 1 && squash(0.75)[1] > 1);
});

test('攻擊：從 0 開始、回到 0，中間伸到底', () => {
  assert.deepEqual([strike(0), strike(1), strike(5)], [0, 0, 0]);
  assert.equal(strike(0.35), 1);
  assert.ok(strike(0.1) > 0 && strike(0.9) > 0);
});

test('眨眼：大部分時間睜著', () => {
  assert.deepEqual([0, 2, 4.1, 4.3, 4.5].map(blinking), [false, false, false, true, false]);
});

test('怪物不管哪一種大小，頭頂都在畫面裡，腳底不會低於地面', () => {
  for (const id of Object.keys(MONSTER_ART)) {
    for (const kind of MONSTER_ART[id].box[2] === 440 ? ['boss'] : ['normal', 'elite']) {
      const p = place(id, kind, 90);
      assert.ok(p.top >= (kind === 'elite' ? 20 : 9), `${id} ${kind} 頭頂在 ${p.top}`);
      assert.ok(p.y <= 96 && p.top < p.y - 20, `${id} ${kind}`);
    }
  }
});
