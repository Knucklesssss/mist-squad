import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seq } from './helpers.js';
import { createRng } from '../js/rng.js';
import { newState } from '../js/state.js';
import { rollRarity, pull } from '../js/gacha.js';
import { CHARACTERS } from '../js/data/characters.js';

test('10 萬次的機率誤差在容許範圍內', () => {
  const rng = createRng(42);
  const n = { R: 0, SR: 0, SSR: 0 };
  for (let i = 0; i < 100_000; i++) n[rollRarity(rng)]++;
  assert.ok(Math.abs(n.R / 1e5 - 0.7) < 0.01, `R ${n.R}`);
  assert.ok(Math.abs(n.SR / 1e5 - 0.25) < 0.01, `SR ${n.SR}`);
  assert.ok(Math.abs(n.SSR / 1e5 - 0.05) < 0.005, `SSR ${n.SSR}`);
});

test('第 50 抽必出 SSR，之後重新計算', () => {
  const s = newState(0);
  s.lumen = 100;
  const all = [];
  for (let i = 0; i < 50; i++) all.push(...pull(s, 1, seq(0.99)));
  assert.ok(all.slice(0, 49).every(r => r.rarity === 'R'));
  assert.equal(all[49].rarity, 'SSR');
  assert.equal(s.pity, 0);
});

test('十抽都是 R 時，第 10 抽至少 SR', () => {
  const r = pull(newState(0), 10, seq(0.99));
  assert.ok(r.slice(0, 9).every(x => x.rarity === 'R'));
  assert.equal(r[9].rarity, 'SR');
});

test('單抽和十連共用保底計數', () => {
  const s = newState(0);
  s.lumen = 100;
  for (let i = 0; i < 45; i++) pull(s, 1, seq(0.99));
  const r = pull(s, 10, seq(0.99));
  assert.equal(r[4].rarity, 'SSR');
  assert.equal(r[9].rarity, 'R');
  assert.equal(s.pity, 5);
});

test('重複升星、★5 退還、新角色', () => {
  const s = newState(0);
  assert.deepEqual(pull(s, 1, seq(0.5, 0.0))[0], { id: 'felis', rarity: 'R', isNew: false, starUp: true, refund: 0 });
  assert.deepEqual(s.chars.felis, { level: 1, stars: 2, copies: 0 });
  s.chars.felis.stars = 5;
  const before = s.lumen;
  pull(s, 1, seq(0.5, 0.0));
  assert.equal(s.lumen, before - 1 + 1);
  assert.equal(pull(s, 1, seq(0.5, 0.34))[0].isNew, true);
  assert.deepEqual(s.chars.aster, { level: 1, stars: 1, copies: 0 });
});

test('流明石不夠時什麼都不做', () => {
  const s = newState(0);
  s.lumen = 9;
  assert.equal(pull(s, 10, seq(0.5)), null);
  assert.equal(s.lumen, 9);
});

test('全部 ★5 時抽卡不會讓流明石變多', () => {
  const s = newState(0);
  for (const c of CHARACTERS) s.chars[c.id] = { level: 1, stars: 5, copies: 0 };
  s.lumen = 10;
  pull(s, 10, createRng(7));
  assert.ok(s.lumen <= 10, String(s.lumen));
});
