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

test('短網址直接打開守路版；放置版搬到 idle.html', () => {
  const to = html.match(/<meta http-equiv="refresh" content="0; url=([^"]+)">/)?.[1];
  assert.equal(to, 'guard/');
  assert.ok(html.includes(`<a href="${to}">`), '不會自動跳的瀏覽器要有連結可以點');
  assert.ok(existsSync(new URL(`${to}index.html`, root)));
  assert.match(readFileSync(new URL('idle.html', root), 'utf8'), /src="\.\/js\/main\.js"/);
});
