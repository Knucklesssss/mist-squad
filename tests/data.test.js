import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seq } from './helpers.js';
import { REGIONS, regionAt, pickMonster, monsterInfo } from '../js/data/regions.js';
import { CHARACTERS, STATS, charById } from '../js/data/characters.js';
import { researchById } from '../js/data/research.js';

test('8 個角色：id 不重複，3R 3SR 2SSR，地區和效果都合法', () => {
  assert.equal(new Set(CHARACTERS.map(c => c.id)).size, 8);
  const count = r => CHARACTERS.filter(c => c.rarity === r).length;
  assert.deepEqual([count('R'), count('SR'), count('SSR')], [3, 3, 2]);
  for (const c of CHARACTERS) {
    assert.ok(REGIONS.some(r => r.id === c.region));
    for (const e of [...c.talent1, ...c.talent2]) assert.ok(STATS.includes(e.stat), `${c.id} ${e.stat}`);
  }
  assert.equal(charById('kanaf').skill.kind, 'judgement');
});

test('regionAt：每 25 關換地區，100 關後進入深層', () => {
  const at = s => {
    const { region, depth } = regionAt(s);
    return `${region.id}:${depth}`;
  };
  assert.deepEqual([1, 25, 26, 51, 100, 101, 176].map(at),
    ['nemora:0', 'nemora:0', 'serusha:0', 'bythos:0', 'shamayim:0', 'nemora:1', 'shamayim:1']);
});

test('pickMonster', () => {
  assert.equal(pickMonster(25, 'boss'), 'dryas');
  assert.equal(pickMonster(50, 'boss'), 'bashmu');
  assert.equal(new Set([5, 10, 15].map(s => pickMonster(s, 'elite'))).size, 3);
  assert.equal(pickMonster(1, 'normal', seq(0.99)), 'fogfly');
  assert.deepEqual(monsterInfo('lanterna'), { ...monsterInfo('lanterna'), regionId: 'bythos', isBoss: true });
});

test('研究上限', () => {
  assert.deepEqual(['timer', 'sleep', 'resonance', 'autocast', 'drill'].map(id => researchById(id).max), [5, 8, 5, 1, Infinity]);
});
