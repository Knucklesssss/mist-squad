import { test } from 'node:test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { svgErrors } from './helpers.js';
import { CHAR_ART, MONSTER_ART, ITEM_ART, SCENES, artOf, artUrl, sceneSvg, statesOf, partSvg } from '../js/art/index.js';
import { CHARACTERS } from '../js/data/characters.js';
import { REGIONS } from '../js/data/regions.js';

const decode = url => decodeURIComponent(url.slice(url.indexOf(',') + 1));
const states = art => [...new Set(art.parts.flatMap(statesOf))];

test('svgErrors 抓得到錯誤', () => {
  const wrap = s => `<svg xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  assert.deepEqual(svgErrors(wrap('<g id="a"><path d="M0 0C1 1 2 2 3-3.5Z"/></g><use href="#a"/>')), []);
  for (const bad of [
    '<g>', '<g></path>', '<path d="M0 0C1 1 2 2 3"/>', '<path d="L0 0"/>', '<path d="M0 0L1 NaN"/>', '<use href="#nope"/>',
    '<path fill="url(#nope)" d="M0 0"/>', '<g id="a"/><g id="a"/>', '<path d="M0 0" d="M1 1"/>', '<path d="M0 0/>', '<script/>',
    '<image href="#a" id="a"/>', '<g fill="https://example.com"/>', '<g onload="x"/>',
  ]) assert.ok(svgErrors(wrap(bad)).length > 0, bad);
});

test('每張圖的每種狀態、部件、剪影都是合法的 SVG', () => {
  for (const [id, art] of Object.entries({ ...CHAR_ART, ...MONSTER_ART })) {
    for (const state of states(art)) assert.deepEqual(svgErrors(decode(artUrl(id, { state }))), [], `${id} ${state}`);
    assert.deepEqual(svgErrors(decode(artUrl(id, { flat: '#54487a' }))), [], `${id} 剪影`);
    for (const part of art.parts) {
      for (const state of statesOf(part)) assert.deepEqual(svgErrors(partSvg(art, part, state, 100, 100)), [], `${id} 部件`);
    }
  }
});

test('角色有睜眼、閉眼、暴走；怪物有被霧纏住、原樣、被打', () => {
  for (const [id, art] of Object.entries(CHAR_ART)) assert.deepEqual(states(art).sort(), ['fever', 'open', 'shut'], id);
  for (const [id, art] of Object.entries(MONSTER_ART)) assert.deepEqual(states(art).sort(), ['calm', 'dark', 'hurt'], id);
});

test('腳底、頭頂、頭像都在框裡', () => {
  const inside = ([bx, by, bw, bh], x, y) => x >= bx && x <= bx + bw && y >= by && y <= by + bh;
  for (const [id, { box, foot, face: [x, y, size] }] of Object.entries(CHAR_ART)) {
    assert.ok(inside(box, 210, foot) && inside(box, x, y) && inside(box, x + size, y + size), id);
  }
  for (const [id, { box, foot, top }] of Object.entries(MONSTER_ART)) {
    assert.ok(inside(box, ...top) && foot > top[1] + 100 && foot <= box[1] + box[3], id);
  }
});

test('沒有的圖要丟錯，不能默默畫空白', () => {
  assert.throws(() => artOf('nobody'), /nobody/);
  assert.throws(() => artOf('toString'), /toString/);
});

test('8 個角色都有圖', () => {
  assert.deepEqual(Object.keys(CHAR_ART).sort(), CHARACTERS.map(c => c.id).sort());
});

test('每個地區的怪物和 Boss 都有圖；只有 Boss 用大框', () => {
  const small = REGIONS.flatMap(r => r.monsters.map(m => m.id));
  const bosses = REGIONS.map(r => r.boss.id);
  assert.deepEqual(Object.keys(MONSTER_ART).sort(), [...small, ...bosses].sort());
  for (const id of small) assert.deepEqual(MONSTER_ART[id].box, [0, 0, 300, 300], id);
  for (const id of bosses) assert.deepEqual(MONSTER_ART[id].box, [0, 0, 440, 440], id);
});

test('每個地區都有背景和寶物；另外有王冠和點擊的圖示', () => {
  assert.deepEqual(Object.keys(SCENES), REGIONS.map(r => r.id));
  for (const id of Object.keys(SCENES)) assert.deepEqual(svgErrors(sceneSvg(id)), [], id);
  for (const id of ['crown', 'spark', ...REGIONS.map(r => r.treasure)]) assert.deepEqual(svgErrors(decode(artUrl(id))), [], id);
  assert.equal(Object.keys(ITEM_ART).length, 6);
});

test('8 張立繪都在、格式正確、有寬高，每張 40 KB 以下', () => {
  for (const { id } of CHARACTERS) {
    const file = new URL(`../assets/portraits/${id}.svg`, import.meta.url);
    assert.ok(existsSync(file), `${id} 沒有立繪`);
    const svg = readFileSync(file, 'utf8');
    assert.match(svg, /^<svg [^>]*width="800" height="1200"/, id); // Firefox 沒有寬高就畫不進 canvas
    assert.deepEqual(svgErrors(svg), [], id);
    assert.ok(Buffer.byteLength(svg) < 40 * 1024, `${id} 有 ${Buffer.byteLength(svg)} 位元組`);
  }
});

test('第一次載入（不含立繪）1 MB 以下', () => {
  const size = path => {
    const file = new URL(path, import.meta.url);
    return statSync(file).isDirectory() ? readdirSync(file).reduce((n, name) => n + size(`${path}/${name}`), 0) : statSync(file).size;
  };
  const total = ['../index.html', '../css', '../js'].reduce((n, path) => n + size(path), 0);
  assert.ok(total > 100_000 && total < 1024 * 1024, `${total} 位元組`);
});
