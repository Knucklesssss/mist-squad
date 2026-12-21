import { test } from 'node:test';
import assert from 'node:assert/strict';
import { near } from './helpers.js';
import { newState } from '../js/state.js';
import { computeMods, tapDamage, charDamage, idleIncome } from '../js/mods.js';

const withChars = ids => {
  const s = newState(0);
  for (const id of ids) s.chars[id] = { level: 1, stars: 1, copies: 0 };
  s.team = [...ids];
  return s;
};

test('同類相加：點擊', () => {
  const s = newState(0);
  s.research.drill = 2; // 菲莉絲 +30%、鍛鍊 2 級 +100%
  assert.ok(near(computeMods(s).tap, 2.3));
  assert.ok(near(tapDamage(s, computeMods(s)), 4.6));
});

test('同類相加：全隊；沒上場的不算', () => {
  const s = withChars(['saltatrix', 'nebula', 'aster']);
  s.team = ['saltatrix', 'nebula'];
  s.research.tactics = 1;
  assert.ok(near(computeMods(s).team, 1.8));
  assert.ok(near(computeMods(s).gold, 1));
});

test('異類相乘：主場、暴走；永久模式不算暴走', () => {
  const s = withChars(['saltatrix']);
  const base = 2.2 * 1.25;
  s.stage = 30;
  assert.ok(near(charDamage(s, computeMods(s), 'saltatrix'), base * 1.5));
  s.stage = 10;
  assert.ok(near(charDamage(s, computeMods(s), 'saltatrix'), base));
  s.rt.feverLeft = 5;
  assert.ok(near(charDamage(s, computeMods(s), 'saltatrix'), base * 3));
  assert.ok(near(charDamage(s, computeMods(s, { temporary: false }), 'saltatrix'), base));
});

test('天賦 II 要 ★3', () => {
  const s = newState(0);
  assert.ok(near(computeMods(s).crit, 0.05));
  s.chars.felis.stars = 3;
  assert.ok(near(computeMods(s).crit, 0.1));
});

test('拉姆娜天賦 II：只在 Boss 血量低於 30% 時加全隊', () => {
  const s = withChars(['lamna']);
  s.chars.lamna.stars = 3;
  s.rt.monster = { kind: 'elite', id: 'mossball', hp: 20, maxHp: 100 };
  assert.ok(near(computeMods(s).team, 1.2));
  s.rt.monster.kind = 'normal';
  assert.ok(near(computeMods(s).team, 1));
});

test('idleIncome', () => {
  assert.ok(near(idleIncome(newState(0)), 0.0375)); // min(1 × 1.5 ÷ 40, 4) × 1
  const s = newState(0);
  s.team = [];
  assert.equal(idleIncome(s), 0);
});
