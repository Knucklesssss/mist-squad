import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeAudio } from './helpers.js';
import { REGIONS } from '../js/data/regions.js';
import { CHARACTERS } from '../js/data/characters.js';
import { SONGS, hz, notesAt, stepSec, songSteps, degree } from '../js/sound/songs.js';
import { createPlayer } from '../js/sound/player.js';
import { createSynth } from '../js/sound/synth.js';
import { createBand } from '../js/sound/band.js';
import { createSfx } from '../js/sound/sfx.js';

const pitch = f => Math.round(12 * Math.log2(f / 440)) + 69;
const songs = Object.entries(SONGS);

test('音名換成頻率：升記號、降記號、八度', () => {
  assert.equal(hz('A4'), 440);
  assert.equal(pitch(hz('C4')), 60);
  assert.equal(hz('Bb3'), hz('A#3'));
  assert.equal(pitch(hz('F#5')), 78);
});

test('四個地區和 Boss 戰各有一首', () => {
  assert.deepEqual(Object.keys(SONGS).sort(), [...REGIONS.map(r => r.id), 'boss'].sort());
});

test('曲譜沒寫錯：小節數對得上、旋律不超出小節也不重疊、伴奏的格數和和弦都對', () => {
  for (const [id, song] of songs) {
    const bars = song.chords.length;
    assert.equal(song.lead.length, bars, `${id} 的旋律小節數`);
    assert.equal(song.parts.reduce((n, p) => n + p.bars, 0), bars, `${id} 的段落小節數`);
    song.lead.forEach((bar, i) => {
      let end = 0;
      for (const n of bar) {
        assert.ok(n.at >= end && n.at + n.len <= song.steps, `${id} 第 ${i + 1} 小節的旋律`);
        end = n.at + n.len;
      }
    });
    for (const name of song.chords) assert.equal(song.voicings[name]?.length, 6, `${id} 的和弦 ${name}`);
    for (const { tracks, drums } of song.parts) {
      for (const [inst, pattern] of [...tracks, ...drums]) {
        assert.match(pattern, /^[-.#0-9]+$/, `${id} ${inst}`);
        assert.equal(pattern.length % song.steps, 0, `${id} ${inst} 的格數`);
      }
    }
  }
});

test('旋律不走音：每小節的第一個音是和弦裡的音，長音不會跟和弦差半音', () => {
  for (const [id, song] of songs) {
    song.lead.forEach((bar, i) => {
      const chord = song.voicings[song.chords[i]].map(pitch);
      const has = p => chord.some(c => (c - p) % 12 === 0);
      const first = bar.find(n => n.at === 0);
      if (first) assert.ok(has(pitch(first.f)), `${id} 第 ${i + 1} 小節開頭`);
      for (const n of bar) {
        const p = pitch(n.f);
        if (n.len < 4 || has(p)) continue;
        assert.ok(!chord.some(c => [1, 11].includes((((p - c) % 12) + 12) % 12)), `${id} 第 ${i + 1} 小節第 ${n.at} 格`);
      }
    });
  }
});

test('音效用的音階跟曲子同調：主和弦的音都在音階裡', () => {
  const home = { nemora: 'G', serusha: 'E', bythos: 'F', shamayim: 'A', boss: 'Em' };
  for (const [id, song] of songs) {
    const tones = Array.from({ length: 7 }, (_, n) => pitch(degree(song.scale, n)) % 12);
    for (const f of song.voicings[home[id]]) assert.ok(tones.includes(pitch(f) % 12), `${id} 的主和弦 ${f}`);
    assert.equal(degree(song.scale, 7), degree(song.scale, 0) * 2);
  }
});

// ---- 換曲 ----

function rig() {
  const r = { t: 0, notes: [], fades: [] };
  const player = createPlayer({ now: () => r.t, note: (song, step, t) => r.notes.push({ song, step, t }), fade: on => r.fades.push(on) });
  r.run = (id, sec) => {
    const from = r.notes.length;
    for (const end = r.t + sec; r.t < end; r.t += 0.05) {
      player.set(id);
      player.pump();
    }
    return r.notes.slice(from);
  };
  return r;
}

test('音樂一格接一格，不漏也不重複，最後接回開頭', () => {
  const r = rig();
  const song = SONGS.nemora;
  const notes = r.run('nemora', stepSec(song) * (songSteps(song) + 20));
  notes.forEach((n, i) => {
    assert.equal(n.song, song);
    assert.equal(n.step, i % songSteps(song));
    if (i) assert.ok(Math.abs(n.t - notes[i - 1].t - stepSec(song)) < 1e-9);
  });
  assert.ok(notes.length > songSteps(song));
});

test('遇到 Boss 先靜下來再換曲；打完回到剛剛那一段，不從頭開始', () => {
  const r = rig();
  r.run('nemora', 20);
  const quiet = r.run('boss', 1);
  assert.equal(r.fades.at(-1), false);
  assert.ok(quiet.every(n => n.song === SONGS.nemora));
  const fight = r.run('boss', 3);
  assert.equal(r.fades.at(-1), true);
  assert.equal(fight.find(n => n.song === SONGS.boss).step, 0);
  const left = r.notes.findLast(n => n.song === SONGS.nemora).step;
  const back = r.run('nemora', 3).find(n => n.song === SONGS.nemora).step;
  assert.equal(back % (SONGS.nemora.steps * 4), 0);
  assert.ok(back > 0 && back <= left && left - back < SONGS.nemora.steps * 4);
});

test('一下就打倒的菁英不換曲，原本的曲子接著放', () => {
  const r = rig();
  r.run('nemora', 5);
  const n = r.notes.length;
  r.run('boss', 0.6);
  r.run('nemora', 3);
  assert.equal(r.fades.at(-1), true);
  r.notes.slice(n).forEach((x, i) => assert.equal(x.step, r.notes[n - 1].step + 1 + i));
  assert.ok(r.notes.every(x => x.song === SONGS.nemora));
});

test('關掉音樂就停；畫面卡住一陣子之後不會一次補一堆音', () => {
  const r = rig();
  r.run('nemora', 2);
  r.t += 5;
  const after = r.run('nemora', 0.05);
  assert.ok(after.length < 8);
  assert.ok(after.every(n => n.t >= r.t - 0.05));
  r.run(null, 2);
  assert.deepEqual(r.run(null, 2), []);
  assert.equal(r.run('nemora', 0.1).length > 0, true); // 再打開馬上有聲音
});

// ---- 聲音 ----

// play() 放出來的聲音：每個聲源都會停、不會拖太久，放完也把線路拆掉（沒停、沒拆的會越積越多，一直佔著 CPU）
function assertCleansUp(ctx, label, max, play) {
  const fixed = new Set(ctx.nodes); // 一開始就接好的輸出線路
  const from = ctx.sources.length;
  play();
  const sources = ctx.sources.slice(from);
  assert.ok(sources.length > 0, `${label} 沒有聲音`);
  for (const s of sources) {
    assert.ok(s.to > s.from && s.to < max, `${label} 的聲源沒有停`);
    s.onended?.();
  }
  assert.ok(!ctx.nodes.some(n => !fixed.has(n) && [...n.out].some(to => fixed.has(to))), `${label} 放完沒有拆掉線路`);
}

test('遊戲用到的音效和 8 位角色的出手聲都放得出來，而且會停', () => {
  const names = ['tap', 'crit', 'gold', 'levelUp', 'feverStart', 'bossAppear', 'bossDown', 'pullR', 'pullSR', 'pullSSR', ...CHARACTERS.map(c => c.id)];
  for (const { scale } of Object.values(SONGS)) {
    for (const name of names) {
      const ctx = fakeAudio();
      const play = createSfx(createSynth(ctx));
      assertCleansUp(ctx, name, 5, () => play(name, scale, false));
      assertCleansUp(ctx, `${name} 小聲版`, 5, () => play(name, scale, true));
    }
  }
});

test('每首曲子從頭到尾都放得出來', () => {
  for (const [id, song] of songs) {
    const ctx = fakeAudio();
    const band = createBand(createSynth(ctx));
    const used = new Set();
    assertCleansUp(ctx, id, 12, () => {
      for (let step = 0; step < songSteps(song); step++) {
        for (const n of notesAt(song, step)) {
          used.add(n.inst);
          assert.equal(typeof band[n.inst], 'function', `${id} 沒有這個樂器：${n.inst}`);
          band[n.inst](1, { ...n, dur: n.len * stepSec(song) });
        }
      }
    });
    assert.ok(used.size >= 6, `${id} 只有 ${used.size} 種樂器`);
  }
});
