import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSprite, spritePixels } from '../js/render/sprites.js';
import { CHAR_ART } from '../js/render/art-characters.js';
import { MONSTER_ART } from '../js/render/art-monsters.js';
import { CHARACTERS } from '../js/data/characters.js';
import { REGIONS } from '../js/data/regions.js';

const ALL = { ...CHAR_ART, ...MONSTER_ART };

test('每張圖的尺寸、字元、顏色數都合法', () => {
  for (const [id, def] of Object.entries(ALL)) {
    const maxColors = id in CHAR_ART ? 8 : 12;
    assert.deepEqual(validateSprite(def, { maxColors }), [], id);
  }
});

test('validateSprite 抓得到錯誤', () => {
  assert.ok(validateSprite({ w: 2, h: 1, palette: { a: '#000000' }, rows: ['ab'] }, { maxColors: 8 }).length > 0);
  assert.ok(validateSprite({ w: 2, h: 2, palette: { a: '#000000' }, rows: ['aa'] }, { maxColors: 8 }).length > 0);
});

test('角色有 3 個補丁影格、怪物有 idle2', () => {
  for (const def of Object.values(CHAR_ART)) assert.deepEqual(Object.keys(def.frames).sort(), ['attack', 'fever', 'idle2']);
  assert.ok(MONSTER_ART.mossball.frames.idle2);
});

test('顏色太多、補丁超出邊界也算錯', () => {
  const two = { a: '#000000', b: '#ffffff' };
  assert.ok(validateSprite({ w: 1, h: 1, palette: two, rows: ['a'] }, { maxColors: 1 }).length > 0);
  const patch = { idle2: [{ x: 1, y: 0, rows: ['aa'] }] };
  assert.ok(validateSprite({ w: 2, h: 1, palette: two, rows: ['ab'], frames: patch }, { maxColors: 8 }).length > 0);
});

test('mirror 補上右半邊；補丁整塊蓋上去，裡面的 . 也蓋成透明', () => {
  const def = {
    w: 4, h: 2, mirror: true, palette: { a: '#000000', b: '#ffffff' },
    rows: ['ab', '.a'],
    frames: { idle2: [{ x: 1, y: 0, rows: ['.b'] }] },
  };
  assert.deepEqual(spritePixels(def), ['abba', '.aa.']);
  assert.deepEqual(spritePixels(def, 'idle2'), ['a.ba', '.aa.']);
});

test('8 個角色都有圖', () => {
  assert.deepEqual(Object.keys(CHAR_ART).sort(), CHARACTERS.map(c => c.id).sort());
});

test('每個地區的怪物、Boss、寶物都有圖', () => {
  for (const r of REGIONS) for (const id of [...r.monsters.map(m => m.id), r.boss.id, r.treasure]) assert.ok(MONSTER_ART[id], id);
  assert.ok(MONSTER_ART.crown);
  for (const r of REGIONS) assert.deepEqual([MONSTER_ART[r.boss.id].w, MONSTER_ART[r.boss.id].h], [64, 64]);
});
