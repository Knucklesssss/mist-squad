// 加成怎麼疊（§13）：同一類先相加，不同類再相乘。
import { K, tapBase, charBase, monsterHp, killGold } from './formulas.js';
import { charById } from './data/characters.js';
import { regionAt } from './data/regions.js';
import { RESEARCH } from './data/research.js';

const talents = (state, id) => {
  const def = charById(id);
  return state.chars[id].stars >= 3 ? [...def.talent1, ...def.talent2] : def.talent1;
};

// 這個角色目前生效的天賦裡，某個 stat 的加總（天賦 II 要 ★3）
export const talentSum = (state, id, stat) =>
  talents(state, id).reduce((t, e) => (e.stat === stat ? t + e.add : t), 0);

export function computeMods(state, { temporary = true } = {}) {
  // 全隊共用的類別；self、selfVsNormal、selfVsBoss、chargedShot、teamBossLow 不在這裡
  const sum = {
    tap: 0, crit: 0, team: 0, gold: 0, feverGain: 0, treasureRate: 0, offline: 0,
    chargeRate: 0, bossTime: 0, offlineCapH: 0, feverTime: 0, autoCast: 0,
  };
  for (const id of state.team) for (const e of talents(state, id)) if (e.stat in sum) sum[e.stat] += e.add;
  for (const r of RESEARCH) sum[r.stat] += r.per * (state.research[r.id] ?? 0);

  let tapHits = 1, teamMult = 1, bossMult = 1, fever = 1;
  if (temporary) {
    const { rt } = state;
    if (rt.feverLeft > 0) fever = K.feverMult;
    for (const b of rt.buffs) {
      if (b.kind === 'tapHits') tapHits += b.value;
      else if (b.kind === 'team') sum.team += b.value;
      else if (b.kind === 'teamMult') teamMult *= b.value;
      else if (b.kind === 'judgement') bossMult *= b.value;
    }
    const m = rt.monster;
    if (m && m.kind !== 'normal' && m.hp / m.maxHp < 0.3) {
      for (const id of state.team) sum.team += talentSum(state, id, 'teamBossLow');
    }
  }

  return {
    tap: 1 + sum.tap, crit: K.critChance + sum.crit, tapHits,
    team: 1 + sum.team, teamMult, bossMult, fever,
    gold: 1 + sum.gold, feverGain: 1 + sum.feverGain, treasureRate: 1 + sum.treasureRate,
    offline: 1 + sum.offline, chargeRate: 1 + sum.chargeRate,
    bossTime: K.bossTime + sum.bossTime,
    offlineCapH: K.offlineCapH + sum.offlineCapH,
    feverTime: K.feverTime + sum.feverTime,
    autoCast: sum.autoCast >= 1,
  };
}

// 一下點擊的傷害（還沒算暴擊）；點擊不吃全隊、主場加成
export const tapDamage = (state, mods) => tapBase(state.tapLevel) * mods.tap * mods.fever;

export const isHome = (state, id) => charById(id).region === regionAt(state.stage).region.id;

// 這個角色每次普攻的傷害，也就是她的每秒傷害
export function charDamage(state, mods, id, targetKind = 'normal') {
  const def = charById(id);
  const c = state.chars[id];
  const vs = targetKind === 'normal' ? 'selfVsNormal' : 'selfVsBoss';
  const self = 1 + talentSum(state, id, 'self') + talentSum(state, id, vs);
  const home = isHome(state, id) ? 1 + K.homeBonus : 1;
  const boss = targetKind === 'normal' ? 1 : mods.bossMult;
  return charBase(def.rarity, c.level, c.stars) * self * mods.team * home * mods.teamMult * mods.fever * boss;
}

export const teamDps = (state, mods, targetKind = 'normal') =>
  state.team.reduce((t, id) => t + charDamage(state, mods, id, targetKind), 0);

// 每秒掛機收益：只算永久加成（不含暴走和技能）
export function idleIncome(state) {
  const mods = computeMods(state, { temporary: false });
  const killsPerSec = Math.min(teamDps(state, mods) / monsterHp(state.stage), K.idleKillCap);
  return killsPerSec * killGold(state.stage) * mods.gold;
}
