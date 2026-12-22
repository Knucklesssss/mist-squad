import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const og = name => html.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1] ?? '';

test('分享預覽：標題跟頁面一樣，圖用完整網址、真的在專案裡', () => {
  assert.equal(og('title'), html.match(/<title>(.*)<\/title>/)[1]);
  assert.match(og('url'), /^https:\/\/.+\/$/);
  assert.ok(og('image').startsWith(og('url')), `Discord 只認完整網址：${og('image')}`);
  assert.ok(existsSync(new URL(og('image').slice(og('url').length).split('?')[0], root)), `沒有這個檔案：${og('image')}`);
});
