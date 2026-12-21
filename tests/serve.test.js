import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { resolvePath } from '../tools/serve.js';

const root = resolve('some-project');

test('網址對到專案裡的檔案；跑到專案外面、解碼失敗都拒絕', () => {
  assert.equal(resolvePath('/tools/sprites.html?x=1', root), join(root, 'tools', 'sprites.html'));
  assert.equal(resolvePath('/', root), join(root, 'index.html'));
  assert.equal(resolvePath('/..%2F..%2Fsecret.txt', root), null);
  assert.equal(resolvePath('/..%2Fsome-project-2%2Fx.js', root), null);
  assert.equal(resolvePath('/%E0%A4%A', root), null);
});
