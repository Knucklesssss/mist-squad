import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/rng.js';

test('同一個種子產生同樣的序列，值都在 [0, 1)', () => {
  const a = createRng(42), b = createRng(42);
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
  assert.notEqual(createRng(1)(), createRng(2)());
});
