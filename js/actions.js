// 玩家操作：升級、隊伍、轉生、研究，以及離線結算（§8.3、§8.6、§11、§12）
import { K, bulkCost, maxAffordable, prestigeReward, researchCost } from './formulas.js';
import { researchById } from './data/research.js';
import { newRuntime } from './state.js';
import { computeMods, idleIncome } from './mods.js';

// target 是 'tap' 或角色 id；count 是 1、10 或 'max'
export function upgradeQuote(state, target, count) {
  const level = target === 'tap' ? state.tapLevel : state.chars[target]?.level;
  if (level === undefined) return { count: 0, cost: 0 };
  const kind = target === 'tap' ? 'tap' : 'char';
  if (count === 'max') return maxAffordable(kind, level, state.gold);
  return { count, cost: bulkCost(kind, level, count) };
}

// ×10 只能一次買足 10 級；買不起就什麼都不改
export function buyUpgrade(state, target, count) {
  const q = upgradeQuote(state, target, count);
  if (q.count === 0 || q.cost > state.gold) return false;
  state.gold -= q.cost;
  if (target === 'tap') state.tapLevel += q.count;
  else state.chars[target].level += q.count;
  return true;
}

export function toggleTeam(state, id) {
  const i = state.team.indexOf(id);
  if (i >= 0) {
    state.team.splice(i, 1);
    return true;
  }
  if (!state.chars[id] || state.team.length >= K.teamSize) return false;
  state.team.push(id);
  return true;
}

export const canPrestige = state => state.maxStage >= K.prestigeStage;

// 回據點：歸零這一輪的進度，留下角色、星級、流明石、保底、研究、圖鑑、首次擊破紀錄
export function prestige(state) {
  if (!canPrestige(state)) return 0;
  const gain = prestigeReward(state.maxStage);
  Object.assign(state, { stage: 1, kills: 0, farming: false, maxStage: 1, gold: 0, tapLevel: 1, charge: {}, fever: 0 });
  for (const c of Object.values(state.chars)) c.level = 1;
  state.obs += gain;
  state.lumen += K.prestigeLumen;
  state.prestiges += 1;
  state.rt = newRuntime();
  return gain;
}

export function researchQuote(state, id) {
  const def = researchById(id);
  const level = state.research[id] ?? 0;
  return { cost: researchCost(def, level), maxed: level >= def.max };
}

export function buyResearch(state, id) {
  const q = researchQuote(state, id);
  if (q.maxed || q.cost > state.obs) return false;
  state.obs -= q.cost;
  state.research[id] = (state.research[id] ?? 0) + 1;
  return true;
}

// 離線只拿霧晶：掛機收益 × 50% × 離線加成，時間夾在 0 到上限之間（時鐘倒退算 0）
export function settleOffline(state, elapsedMs) {
  const mods = computeMods(state, { temporary: false });
  const ms = Math.min(Math.max(0, elapsedMs), mods.offlineCapH * 3_600_000);
  const gold = (idleIncome(state) * K.offlineRate * mods.offline * ms) / 1000;
  state.gold += gold;
  return { gold, ms };
}
