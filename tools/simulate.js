// 節奏模擬（§13）：用遊戲本身的邏輯，跑一個「每秒點 5 下、貪心升級」的玩家。
// 用法：node tools/simulate.js [--seed N] [--hours H] [--check]
// 加上 --check 時，只要有一個目標沒達成，結束代碼就是 1。
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRng } from '../js/rng.js';
import { K } from '../js/formulas.js';
import { newState } from '../js/state.js';
import { computeMods, tapDamage, charDamage, teamDps } from '../js/mods.js';
import { TICK, step, tap, challengeBoss, canCast, castSkill, collectTreasure } from '../js/battle.js';
import { upgradeQuote, buyUpgrade, canPrestige, prestige, researchQuote, buyResearch } from '../js/actions.js';
import { pull } from '../js/gacha.js';
import { RESEARCH } from '../js/data/research.js';
import { CHARACTERS } from '../js/data/characters.js';

// stopAt：最高關卡到這裡就提早結束（掃描常數時跳過跑太快的組合用）
export function simulate({ seed = 1, hours = 3, stopAt = Infinity } = {}) {
  const rng = createRng(seed);
  const s = newState(0);

  // 點擊的每秒傷害期望值：每秒 5 下、含暴擊
  const tapDps = mods => tapDamage(s, mods) * 5 * (1 + mods.crit * (K.critMult - 1));

  // 每塊霧晶換到最多傷害的 1 級升級
  function bestUpgrade() {
    const mods = computeMods(s, { temporary: false });
    const gain = (target, dps) => {
      const cost = upgradeQuote(s, target, 1).cost;
      const before = dps();
      if (target === 'tap') s.tapLevel++;
      else s.chars[target].level++;
      const after = dps();
      if (target === 'tap') s.tapLevel--;
      else s.chars[target].level--;
      return (after - before) / cost;
    };
    let best = { target: 'tap', value: gain('tap', () => tapDps(mods)) };
    for (const id of s.team) {
      const value = gain(id, () => charDamage(s, mods, id));
      if (value > best.value) best = { target: id, value };
    }
    return best.target;
  }

  // 上場的人：(全隊每秒傷害 + 點擊每秒傷害) × 霧晶加成 最高的組合，像真人一樣會考慮財運和輔助天賦
  function chooseTeam() {
    const owned = Object.keys(s.chars);
    const size = Math.min(4, owned.length);
    let best = { score: -1, team: s.team };
    const pick = (start, team) => {
      if (team.length === size) {
        s.team = team;
        const mods = computeMods(s, { temporary: false });
        const score = (teamDps(s, mods) + tapDps(mods)) * mods.gold;
        if (score > best.score) best = { score, team };
        return;
      }
      for (let i = start; i < owned.length; i++) pick(i + 1, [...team, owned[i]]);
    };
    pick(0, []);
    s.team = best.team;
  }

  function spendObs() {
    for (;;) {
      const options = RESEARCH.map(r => ({ id: r.id, ...researchQuote(s, r.id) })).filter(q => !q.maxed && q.cost <= s.obs);
      if (!options.length) return;
      options.sort((a, b) => a.cost - b.cost);
      buyResearch(s, options[0].id);
    }
  }

  // canPrestige1：第一次可以轉生（第一輪到第 50 關）；prestige1：模擬玩家真的轉生的時間
  const marks = { stage3: null, stageAt10: null, canPrestige1: null, prestige1: null, run2To50: null };
  let lumenEarned = 0;
  let farmingSince = null;
  let lastMax = 0;
  let lastProgress = 0;

  const totalSteps = Math.round((hours * 3600) / TICK);
  for (let i = 1; i <= totalSteps; i++) {
    const t = i * TICK;
    step(s, TICK, rng);
    for (const id of s.team) if (canCast(s, id)) castSkill(s, id, rng);
    if (i % 2 === 0) {
      if (s.rt.treasure) collectTreasure(s, rng);
      else tap(s, rng);
    }
    for (const e of s.rt.events) {
      if (e.t === 'firstClear') lumenEarned += e.lumen;
      if (e.t === 'loot' && e.kind === 'lumen') lumenEarned += e.amount;
    }
    s.rt.events.length = 0;

    if (marks.stage3 === null && s.stage >= 3) marks.stage3 = t / 60;
    if (marks.stageAt10 === null && t >= 600) marks.stageAt10 = s.stage;
    if (marks.canPrestige1 === null && canPrestige(s)) marks.canPrestige1 = t / 60;
    if (marks.prestige1 !== null && marks.run2To50 === null && s.maxStage >= 50) marks.run2To50 = t / 60 - marks.prestige1;

    if (s.bestStage >= stopAt) break;
    if (i % 10 !== 0) continue; // 下面每秒做一次

    const allMaxed = () => CHARACTERS.every(c => s.chars[c.id]?.stars === 5); // 全部 ★5 就不用再抽
    let pulled = false;
    while (s.lumen >= 10 && !allMaxed()) pulled = Boolean(pull(s, 10, rng));
    if (pulled || i % 100 === 0) chooseTeam(); // 抽完、轉生後、每 10 秒重排（換地區時主場加成會變）
    for (let n = 0; n < 1000 && buyUpgrade(s, bestUpgrade(), 1); n++);

    if (!s.farming) farmingSince = null;
    else if (farmingSince === null) farmingSince = t;
    else if (t - farmingSince >= 30) {
      challengeBoss(s);
      farmingSince = null;
    }

    if (s.maxStage > lastMax) {
      lastMax = s.maxStage;
      lastProgress = t;
    }
    if (canPrestige(s) && t - lastProgress >= 300) {
      prestige(s);
      lumenEarned += K.prestigeLumen;
      if (marks.prestige1 === null) marks.prestige1 = t / 60;
      spendObs();
      chooseTeam();
      lastMax = 1;
      lastProgress = t;
    }
  }

  const targets = [
    ['到第 3 關（分鐘）', marks.stage3, v => v !== null && v <= 2, '≤ 2'],
    ['第 10 分鐘的關卡', marks.stageAt10, v => v !== null && v >= 15 && v <= 20, '15–20'],
    ['第一次可以轉生（分鐘）', marks.canPrestige1, v => v !== null && v >= 45 && v <= 60, '45–60'],
    ['第二輪回到第 50 關（分鐘）', marks.run2To50, v => v !== null && v >= 15 && v <= 25, '15–25'],
    [`${hours} 小時的最高關卡`, s.bestStage, v => v >= 76, '≥ 76'],
  ].map(([name, value, pass, range]) => ({ name, value, ok: pass(value), range }));
  return {
    targets,
    ok: targets.every(x => x.ok),
    lumenPerHour: lumenEarned / hours,
    prestige1: marks.prestige1,
    prestiges: s.prestiges,
    chars: Object.keys(s.chars).length,
    team: s.team,
  };
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name, def) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? Number(args[i + 1]) : def;
  };
  const seed = opt('seed', 1);
  const hours = opt('hours', 3);
  const r = simulate({ seed, hours });
  const fmt = x => (x === null ? '—' : Number.isInteger(x) ? String(x) : x.toFixed(1));
  console.log(`seed ${seed}，模擬 ${hours} 小時`);
  for (const x of r.targets) console.log(`${x.ok ? '✔' : '✘'} ${x.name}：${fmt(x.value)}（目標 ${x.range}）`);
  console.log(`  第一次真的轉生：${fmt(r.prestige1)} 分；每小時流明石：${r.lumenPerHour.toFixed(1)}；轉生 ${r.prestiges} 次；角色 ${r.chars} 個；隊伍 ${r.team.join(', ')}`);
  if (args.includes('--check') && !r.ok) process.exit(1);
}
