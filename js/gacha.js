// 招募（§10）：機率、十連保底、50 抽保底、重複升星
import { CHARACTERS } from './data/characters.js';

export const RATES = { R: 0.7, SR: 0.25, SSR: 0.05 };
export const PITY = 50;
// ★5 之後再重複，每隻退還的流明石；要比單抽的 1 顆少或一樣，不然抽卡會無限生出流明石
const REFUND = 1;

export function rollRarity(rng) {
  const r = rng();
  return r < RATES.SSR ? 'SSR' : r < RATES.SSR + RATES.SR ? 'SR' : 'R';
}

// 亂數的使用順序固定（稀有度 → 十連保底重抽 → 挑角色），測試靠它
export function pull(state, count, rng) {
  if (state.lumen < count) return null;
  state.lumen -= count;
  const results = [];
  for (let i = 0; i < count; i++) {
    let rarity = state.pity === PITY - 1 ? 'SSR' : rollRarity(rng);
    if (count === 10 && i === 9 && rarity === 'R' && results.every(r => r.rarity === 'R')) {
      rarity = rng() < RATES.SSR / (RATES.SSR + RATES.SR) ? 'SSR' : 'SR';
    }
    const pool = CHARACTERS.filter(c => c.rarity === rarity);
    const id = pool[Math.floor(rng() * pool.length)].id;
    state.pity = rarity === 'SSR' ? 0 : state.pity + 1;
    results.push({ id, rarity, ...addCopy(state, id) });
  }
  return results;
}

// 升到下一星需要的重複數 = 目前星數（★2 到 ★5 依序 1、2、3、4 隻）
function addCopy(state, id) {
  const c = state.chars[id];
  if (!c) {
    state.chars[id] = { level: 1, stars: 1, copies: 0 };
    return { isNew: true, starUp: false, refund: 0 };
  }
  if (c.stars >= 5) {
    state.lumen += REFUND;
    return { isNew: false, starUp: false, refund: REFUND };
  }
  c.copies += 1;
  if (c.copies < c.stars) return { isNew: false, starUp: false, refund: 0 };
  c.stars += 1;
  c.copies = 0;
  return { isNew: false, starUp: true, refund: 0 };
}
