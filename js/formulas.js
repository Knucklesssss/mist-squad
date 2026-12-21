// 數值公式（§13）和所有可調整的常數。節奏模擬（tools/simulate.js）只改 K 裡的數字。
export const K = {
  hpBase: 40, hpGrowth: 1.42, eliteHp: 10, bossHp: 15,
  goldRate: 0.0042, bossGold: 10,
  tapCost: 5, tapGrowth: 1.06, charCost: 10, charGrowth: 1.035,
  milestone: 25, starBonus: 0.5, rarityBase: { R: 1, SR: 1.5, SSR: 2.2 },
  killsPerStage: 10, spawnDelay: 0.25, bossTime: 30,
  critChance: 0.05, critMult: 5,
  feverPerTap: 0.012, feverDecay: 0.03, feverIdle: 2, feverTime: 10, feverMult: 3,
  treasureMin: 60, treasureMax: 120, treasureLife: 8, treasureGoldSec: 30, treasureFever: 0.5,
  treasureOdds: [0.60, 0.20, 0.15, 0.05], // 霧晶、暴走、充能、流明石
  idleKillCap: 4, offlineRate: 0.5, offlineCapH: 8, reportAfterMs: 60000,
  homeBonus: 0.5, teamSize: 4,
  prestigeStage: 50, prestigeLumen: 5, researchGrowth: 1.5,
  startLumen: 10, bossLumen: 2, regionBossLumen: 8,
};

// 每 25 關是地區大 Boss，其他每 5 關是菁英
export const stageKind = stage => (stage % 25 === 0 ? 'boss' : stage % 5 === 0 ? 'elite' : 'normal');

export const monsterHp = (stage, kind = 'normal') =>
  Math.ceil(K.hpBase * K.hpGrowth ** (stage - 1)) * (kind === 'elite' ? K.eliteHp : kind === 'boss' ? K.bossHp : 1);

export const killGold = (stage, kind = 'normal') =>
  Math.ceil(monsterHp(stage) * K.goldRate) * (kind === 'normal' ? 1 : K.bossGold);

const milestone = level => 2 ** Math.floor(level / K.milestone);

export const tapBase = level => (1 + level) * milestone(level);

export const charBase = (rarity, level, stars) =>
  K.rarityBase[rarity] * level * milestone(level) * (1 + K.starBonus * (stars - 1));

// 從 level 升到 level + 1 的價格
export function levelCost(kind, level) {
  const [base, growth] = kind === 'tap' ? [K.tapCost, K.tapGrowth] : [K.charCost, K.charGrowth];
  return Math.ceil(base * growth ** level);
}

export function bulkCost(kind, level, count) {
  let total = 0;
  for (let i = 0; i < count; i++) total += levelCost(kind, level + i);
  return total;
}

// 一級一級累加；遇到 Infinity 或已經 10000 級就停，避免無窮迴圈
export function maxAffordable(kind, level, gold) {
  let count = 0;
  let cost = 0;
  while (count < 10000) {
    const next = cost + levelCost(kind, level + count);
    if (!Number.isFinite(next) || next > gold) break;
    cost = next;
    count++;
  }
  return { count, cost };
}

export const prestigeReward = maxStage => Math.max(0, Math.floor((maxStage / 10) ** 2) - 20);

export const researchCost = (def, level) => Math.ceil(def.cost * K.researchGrowth ** level);
