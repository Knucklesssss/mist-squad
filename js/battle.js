// 戰鬥邏輯（§8.2–§8.5、§9.3）：主迴圈每 0.1 秒呼叫一次 step
import { K, stageKind, monsterHp, killGold } from './formulas.js';
import { regionAt, pickMonster } from './data/regions.js';
import { charById } from './data/characters.js';
import { computeMods, tapDamage, charDamage, idleIncome, talentSum, isHome } from './mods.js';

export const TICK = 0.1;

const emit = (state, e) => state.rt.events.push(e);

function spawn(state, mods, rng) {
  const kind = stageKind(state.stage);
  const id = pickMonster(state.stage, kind, rng);
  const hp = monsterHp(state.stage, kind);
  state.rt.monster = { kind, id, hp, maxHp: hp };
  if (kind !== 'normal') state.rt.bossLeft = mods.bossTime;
  if (!state.seen.includes(id)) state.seen.push(id);
  emit(state, { t: 'spawn', id, kind });
}

function advance(state) {
  state.stage += 1;
  state.kills = 0;
  state.maxStage = Math.max(state.maxStage, state.stage);
  state.bestStage = Math.max(state.bestStage, state.stage);
  emit(state, { t: 'stage', stage: state.stage });
}

// 傷害結算：點擊、普攻、技能共用；多出來的傷害不會帶到下一隻
function hit(state, mods, amount, src, crit = false) {
  const m = state.rt.monster;
  if (!m) return;
  m.hp -= amount;
  emit(state, { t: 'hit', src, amount, crit });
  if (m.hp > 0) return;

  const gold = killGold(state.stage, m.kind) * mods.gold;
  state.gold += gold;
  emit(state, { t: 'kill', id: m.id, kind: m.kind, gold });
  state.rt.monster = null;
  state.rt.spawnIn = K.spawnDelay;
  if (m.kind === 'normal') {
    state.kills += 1;
    if (state.kills >= K.killsPerStage) {
      state.kills = 0;
      if (!state.farming) advance(state);
    }
    return;
  }
  if (!state.firstClears.includes(state.stage)) {
    const lumen = K.bossLumen + (m.kind === 'boss' ? K.regionBossLumen : 0);
    state.lumen += lumen;
    state.firstClears.push(state.stage);
    emit(state, { t: 'firstClear', lumen });
  }
  state.farming = false;
  advance(state);
}

function bossFail(state) {
  state.rt.monster = null;
  state.rt.spawnIn = K.spawnDelay;
  state.stage -= 1;
  state.kills = 0;
  state.farming = true;
  emit(state, { t: 'bossFail' });
  emit(state, { t: 'stage', stage: state.stage });
}

// 暴走中不再累積；集滿就歸零並開始暴走
function addFever(state, mods, amount) {
  if (state.rt.feverLeft > 0) return;
  state.fever = Math.min(1, state.fever + amount);
  if (state.fever < 1) return;
  state.fever = 0;
  state.rt.feverLeft = mods.feverTime;
  emit(state, { t: 'fever', on: true });
}

function spawnTreasure(state, rng) {
  const { region } = regionAt(state.stage);
  state.rt.treasure = { kind: region.treasure, x: 0.15 + rng() * 0.7, y: 0.15 + rng() * 0.45, left: K.treasureLife };
  emit(state, { t: 'treasure', on: true });
}

export function step(state, dt, rng) {
  const { rt } = state;
  const mods = computeMods(state);

  if (!rt.monster) {
    rt.spawnIn -= dt;
    if (rt.spawnIn <= 0) spawn(state, mods, rng);
  }

  if (rt.monster && rt.monster.kind !== 'normal') {
    rt.bossLeft -= dt;
    if (rt.bossLeft <= 0) bossFail(state);
  }

  rt.attackIn -= dt;
  if (rt.attackIn <= 0) {
    rt.attackIn += 1;
    for (const id of state.team) {
      if (!rt.monster) break;
      rt.shots[id] = (rt.shots[id] ?? 0) + 1;
      let dmg = charDamage(state, mods, id, rt.monster.kind);
      const shot = talentSum(state, id, 'chargedShot');
      if (shot > 0 && rt.shots[id] % 10 === 0) dmg *= shot;
      hit(state, mods, dmg, id);
    }
  }

  rt.sinceTap += dt;
  if (rt.feverLeft > 0) {
    rt.feverLeft -= dt;
    if (rt.feverLeft <= 0) {
      rt.feverLeft = 0;
      emit(state, { t: 'fever', on: false });
    }
  } else if (rt.sinceTap >= K.feverIdle) {
    state.fever = Math.max(0, state.fever - K.feverDecay * dt);
  }

  for (const b of rt.buffs) b.left -= dt;
  rt.buffs = rt.buffs.filter(b => b.left > 0);

  for (const id of state.team) {
    const full = charById(id).skill.charge;
    state.charge[id] = Math.min(full, (state.charge[id] ?? 0) + dt * mods.chargeRate);
    if (mods.autoCast && canCast(state, id)) castSkill(state, id, rng);
  }

  if (rt.treasure) {
    rt.treasure.left -= dt;
    if (rt.treasure.left <= 0) {
      rt.treasure = null;
      emit(state, { t: 'treasure', on: false });
    }
  } else {
    rt.treasureIn -= dt;
    if (rt.treasureIn <= 0) {
      spawnTreasure(state, rng);
      rt.treasureIn = (K.treasureMin + rng() * (K.treasureMax - K.treasureMin)) / mods.treasureRate;
    }
  }
}

// 一指點一下：先累積暴走；有怪才造成傷害，每下各自判定暴擊
export function tap(state, rng) {
  const { rt } = state;
  const mods = computeMods(state);
  rt.sinceTap = 0;
  addFever(state, mods, K.feverPerTap * mods.feverGain);
  for (let i = 0; i < mods.tapHits && rt.monster; i++) {
    const crit = rng() < mods.crit;
    hit(state, mods, tapDamage(state, mods) * (crit ? K.critMult : 1), 'tap', crit);
  }
}

export function challengeBoss(state) {
  if (!state.farming) return false;
  state.farming = false;
  state.stage += 1;
  state.kills = 0;
  state.rt.monster = null;
  state.rt.spawnIn = 0;
  emit(state, { t: 'stage', stage: state.stage });
  return true;
}

const NEEDS_TARGET = ['burst', 'bite', 'judgement'];

export function canCast(state, id) {
  if (!state.team.includes(id)) return false;
  const { skill } = charById(id);
  if ((state.charge[id] ?? 0) < skill.charge) return false;
  const m = state.rt.monster;
  if (NEEDS_TARGET.includes(skill.kind) && !m) return false;
  return skill.kind !== 'judgement' || m.kind !== 'normal';
}

export function castSkill(state, id, rng) {
  if (!canCast(state, id)) return false;
  const { rt } = state;
  const { skill } = charById(id);
  const mods = computeMods(state);
  state.charge[id] = 0;
  emit(state, { t: 'skill', id });
  const buff = kind => rt.buffs.push({ kind, value: skill.value, left: skill.duration, src: id });
  switch (skill.kind) {
    case 'tapHits':
    case 'teamMult':
    case 'team':
      buff(skill.kind);
      break;
    case 'judgement':
      rt.bossLeft += skill.bossTime;
      buff('judgement');
      break;
    case 'burst':
      hit(state, mods, charDamage(state, mods, id, rt.monster.kind) * skill.value, 'skill');
      break;
    case 'bite':
      hit(state, mods, rt.monster.maxHp * skill.value * (isHome(state, id) ? 1 + K.homeBonus : 1), 'skill');
      break;
    case 'treasure':
      if (rt.treasure) rt.treasure.left = K.treasureLife;
      else spawnTreasure(state, rng);
      break;
    case 'fever':
      addFever(state, mods, skill.value);
      break;
  }
  return true;
}

export function collectTreasure(state, rng) {
  const { rt } = state;
  if (!rt.treasure) return;
  const mods = computeMods(state);
  const [pGold, pFever, pCharge] = K.treasureOdds;
  const r = rng();
  let kind;
  let amount;
  if (r < pGold) {
    kind = 'gold';
    amount = idleIncome(state) * K.treasureGoldSec;
    state.gold += amount;
  } else if (r < pGold + pFever) {
    kind = 'fever';
    amount = K.treasureFever;
    addFever(state, mods, amount);
  } else if (r < pGold + pFever + pCharge) {
    kind = 'charge';
    amount = 0;
    for (const id of state.team) state.charge[id] = charById(id).skill.charge;
  } else {
    kind = 'lumen';
    amount = 1;
    state.lumen += 1;
  }
  rt.treasure = null;
  emit(state, { t: 'loot', kind, amount });
  emit(state, { t: 'treasure', on: false });
}

// 主迴圈用：每幀最多算 1000 ms（10 步），切回分頁時不會補跑好幾分鐘
export function drainSteps(accMs, frameMs) {
  const acc = accMs + Math.min(frameMs, 1000);
  const steps = Math.floor(acc / (TICK * 1000));
  return { steps, acc: acc - steps * TICK * 1000 };
}
