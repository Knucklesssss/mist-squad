import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowTap, createCues } from '../js/audio.js';

const tapHit = (crit = false) => ({ t: 'hit', src: 'tap', amount: 1, crit });
const teamHit = src => ({ t: 'hit', src, amount: 1, crit: false });

test('連點時點擊聲每 50 毫秒最多一次', () => {
  assert.equal(allowTap(1000), true);
  assert.equal(allowTap(1030), false);
  assert.equal(allowTap(1049), false);
  assert.equal(allowTap(1050), true);
  assert.equal(allowTap(1060), false);
});

test('同一幀的同一種聲音只放一次；有暴擊就只放暴擊', () => {
  const cues = createCues();
  assert.deepEqual(cues([tapHit(), tapHit(), tapHit()]), [['tap', false]]);
  assert.deepEqual(cues([tapHit(), tapHit(true), tapHit(true)]), [['crit', false]]);
  assert.deepEqual(cues([]), []);
});

test('打倒、Boss 出現、暴走、撿到寶物各有自己的聲音', () => {
  const cues = createCues();
  const one = e => cues([e]).map(([name]) => name);
  assert.deepEqual(one({ t: 'kill', kind: 'normal' }), ['gold']);
  assert.deepEqual(one({ t: 'kill', kind: 'elite' }), ['bossDown']);
  assert.deepEqual(one({ t: 'kill', kind: 'boss' }), ['bossDown']);
  assert.deepEqual(one({ t: 'spawn', kind: 'normal' }), []);
  assert.deepEqual(one({ t: 'spawn', kind: 'elite' }), ['bossAppear']);
  assert.deepEqual(one({ t: 'fever', on: true }), ['feverStart']);
  assert.deepEqual(one({ t: 'fever', on: false }), []);
  assert.deepEqual(one({ t: 'loot', kind: 'gold', amount: 5 }), ['gold']);
});

test('隊員每秒同時出手，一次只有一位小聲出聲，大家輪流；放技能時是完整的大聲', () => {
  const cues = createCues();
  const round = ['felis', 'aster', 'lamna'].map(teamHit);
  assert.deepEqual([1, 2, 3, 4].flatMap(() => cues(round)), [['felis', true], ['aster', true], ['lamna', true], ['felis', true]]);
  assert.deepEqual(cues([{ t: 'skill', id: 'aster' }, { t: 'hit', src: 'skill', amount: 9, crit: false }]), [['aster', false]]);
  assert.deepEqual(cues([{ t: 'skill', id: 'felis' }, teamHit('felis')]), [['felis', false]]); // 同一個人不會大小聲一起放
});
