import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickScale } from '../js/render/battle.js';

test('pickScale：整數倍、至少 1 倍', () => {
  assert.equal(pickScale(375, 3), 6); assert.equal(pickScale(375, 2), 4);
  assert.equal(pickScale(480, 1), 2); assert.equal(pickScale(100, 1), 1);
});
