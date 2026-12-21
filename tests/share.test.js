import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rarest } from '../js/share.js';

test('最稀有的角色：先比稀有度，再比星級', () => {
  assert.equal(rarest({ felis: { stars: 5 } }), 'felis');
  assert.equal(rarest({ felis: { stars: 5 }, sagitta: { stars: 1 } }), 'sagitta');
  assert.equal(rarest({ sagitta: { stars: 4 }, kanaf: { stars: 1 }, saltatrix: { stars: 2 } }), 'saltatrix');
});
