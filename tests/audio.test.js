import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowTap } from '../js/audio.js';

test('連點時點擊聲每 50 毫秒最多一次', () => {
  assert.equal(allowTap(1000), true);
  assert.equal(allowTap(1030), false);
  assert.equal(allowTap(1049), false);
  assert.equal(allowTap(1050), true);
  assert.equal(allowTap(1060), false);
});
