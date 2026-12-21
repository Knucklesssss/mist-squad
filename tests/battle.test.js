import { test } from 'node:test';
import assert from 'node:assert/strict';
import { near, seq } from './helpers.js';
import { newState } from '../js/state.js';
import { idleIncome } from '../js/mods.js';
import {
  TICK, step, tap, challengeBoss, canCast, castSkill, collectTreasure, drainSteps,
} from '../js/battle.js';

const run = (s, sec, rng = seq(0.5)) => {
  for (let i = 0; i < Math.round(sec * 10); i++) step(s, TICK, rng);
};
const killOne = s => {
  s.rt.monster.hp = 1e-9;
  tap(s, seq(0.5));
};
const hits = (s, src) => s.rt.events.filter(e => e.t === 'hit' && e.src === src);

test('開局就出第 1 關的怪，點一下打 2.6', () => {
  const s = newState(0);
  run(s, 0.1);
  assert.equal(s.rt.monster.maxHp, 40);
  assert.ok(s.seen.includes(s.rt.monster.id));
  tap(s, seq(0.5));
  assert.ok(near(s.rt.monster.hp, 37.4));
});

test('打倒後 0.25 秒才出下一隻，這段時間點擊不算傷害', () => {
  const s = newState(0);
  run(s, 0.1);
  killOne(s);
  const gold = s.gold;
  for (let i = 0; i < 5; i++) tap(s, seq(0.5));
  assert.equal(s.gold, gold);
  run(s, 0.2);
  assert.equal(s.rt.monster, null);
  run(s, 0.1);
  assert.ok(s.rt.monster);
});

test('10 隻進下一關；第 5 關菁英限時 30 秒，輸了退回第 4 關刷怪，按挑戰再回來', () => {
  const s = newState(0);
  s.team = [];
  s.stage = 4;
  run(s, 0.1);
  for (let i = 0; i < 10; i++) {
    killOne(s);
    run(s, 0.3);
  }
  assert.deepEqual([s.stage, s.rt.monster.kind, s.rt.monster.maxHp], [5, 'elite', 1630]);
  run(s, 30);
  assert.deepEqual([s.stage, s.farming], [4, true]);
  for (let i = 0; i < 10; i++) {
    run(s, 0.3);
    killOne(s);
  }
  assert.equal(s.stage, 4);
  assert.equal(challengeBoss(s), true);
  assert.equal(s.stage, 5);
});

test('Boss 首次打贏給流明石，地區大 Boss 多給 8，第二次不給', () => {
  const s = newState(0);
  s.team = [];
  s.stage = 5;
  run(s, 0.1);
  killOne(s);
  assert.deepEqual([s.lumen, s.firstClears, s.stage], [12, [5], 6]);
  s.stage = 25;
  run(s, 0.3);
  killOne(s);
  assert.equal(s.lumen, 22);
  s.stage = 5;
  run(s, 0.3);
  killOne(s);
  assert.equal(s.lumen, 22);
});

test('暴走：84 下集滿，停手 2 秒後才開始掉', () => {
  const s = newState(0);
  run(s, 0.1);
  s.rt.monster.hp = 1e12;
  for (let i = 0; i < 83; i++) tap(s, seq(0.5));
  assert.equal(s.rt.feverLeft, 0);
  tap(s, seq(0.5));
  assert.equal(s.rt.feverLeft, 10);
  assert.equal(s.fever, 0);
  const t = newState(0);
  tap(t, seq(0.5));
  t.fever = 0.5;
  run(t, 1.5);
  assert.equal(t.fever, 0.5);
  run(t, 2);
  assert.ok(t.fever < 0.5 && t.fever > 0.45, String(t.fever));
});

test('一次連點 200 下：每一下都算，暴走條不超過 100%', () => {
  const s = newState(0);
  run(s, 0.1);
  s.rt.monster.hp = 1e6;
  s.rt.events = [];
  for (let i = 0; i < 200; i++) {
    tap(s, seq(0.5));
    assert.ok(s.fever <= 1);
  }
  assert.equal(hits(s, 'tap').length, 200);
  assert.ok(near(1e6 - s.rt.monster.hp, 84 * 2.6 + 116 * 7.8)); // 第 84 下集滿，之後 116 下 ×3
});

test('佩菈歌每 10 下普攻造成 5 倍傷害', () => {
  const s = newState(0);
  s.chars.pelagos = { level: 1, stars: 1, copies: 0 };
  s.team = ['pelagos'];
  run(s, 0.1);
  s.rt.monster.hp = 1e12;
  run(s, 10.5);
  const h = hits(s, 'pelagos');
  assert.ok(near(h[9].amount, h[0].amount * 5));
});

test('菲莉絲的技能：充能 45 秒，施放後每下點擊打 3 次', () => {
  const s = newState(0);
  run(s, 0.1);
  s.rt.monster.hp = 1e12;
  assert.equal(canCast(s, 'felis'), false);
  run(s, 45);
  assert.equal(castSkill(s, 'felis', seq(0.5)), true);
  s.rt.events = [];
  tap(s, seq(0.5));
  assert.equal(hits(s, 'tap').length, 3);
});

test('卡娜芙只能在 Boss 戰施放，施放後限時 +10 秒', () => {
  const s = newState(0);
  s.chars.kanaf = { level: 1, stars: 1, copies: 0 };
  s.team = ['kanaf'];
  s.charge.kanaf = 100;
  run(s, 0.1);
  assert.equal(canCast(s, 'kanaf'), false);
  s.rt.monster = null;
  s.rt.spawnIn = 0;
  s.stage = 5;
  run(s, 0.1);
  const left = s.rt.bossLeft;
  assert.equal(castSkill(s, 'kanaf', seq(0.5)), true);
  assert.ok(near(s.rt.bossLeft, left + 10));
});

test('寶物：時間到出現，8 秒後消失；拿到霧晶等於 30 秒的掛機收益', () => {
  const s = newState(0);
  s.rt.treasureIn = 0.05;
  run(s, 0.1);
  assert.equal(s.rt.treasure.kind, 'fruit');
  run(s, 8.1);
  assert.equal(s.rt.treasure, null);
  s.rt.treasureIn = 0.05;
  run(s, 0.1);
  const gold = s.gold;
  collectTreasure(s, seq(0.1));
  assert.ok(near(s.gold - gold, idleIncome(s) * 30));
  assert.equal(s.rt.treasure, null);
});

test('drainSteps：切回分頁時不會一口氣補跑好幾分鐘', () => {
  assert.deepEqual(drainSteps(0, 600_000), { steps: 10, acc: 0 });
  assert.deepEqual(drainSteps(50, 70), { steps: 1, acc: 20 });
});
