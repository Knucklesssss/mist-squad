// 營地：一輪打完還會留著的東西（霧晶、天賦、買過的寶物和帳篷）。不碰畫面，Node 也能跑。
// 只多給選擇，不加攻擊和血：以後跟朋友一起玩，先玩的人才不會比較強
import { RELICS } from './sim.js';

export const TALENTS = {
  market: { name: '早市', text: '每一波第一次「換一批」不用錢' },
  friend: { name: '老朋友', text: '開局先送你一個夥伴，三選一' },
  hike: { name: '搭便車', text: '提早升級營地，金幣只要一半' },
  spare: { name: '備用帳篷', text: '每打贏一隻 Boss，補回 1 顆心' },
  pocket: { name: '大口袋', text: 'Boss 的寶箱從三選一變成四選一' },
  early: { name: '早熟的星', text: '第一隻 Boss 就掉星核（讓三星夥伴變閃耀）' },
};
// 一排二選一。開了就兩個都能用，隨時可以換
export const ROWS = [
  { name: '買東西', cost: 6, pick: ['market', 'friend'] },
  { name: '顧營地', cost: 12, pick: ['hike', 'spare'] },
  { name: '打 Boss', cost: 18, pick: ['pocket', 'early'] },
];
export const GOODS = Object.keys(RELICS).filter(id => RELICS[id].cost);
export const TENTS = { // 布、門口、旗子、（星星）
  red: { name: '紅帳篷', cost: 0, paint: ['#e8637c', '#7a2c4c', '#ffd34d'] },
  blue: { name: '海藍帳篷', cost: 8, paint: ['#5a9be8', '#23407c', '#ffffff'] },
  green: { name: '森林帳篷', cost: 8, paint: ['#6cc06a', '#28553a', '#ffe27a'] },
  night: { name: '星空帳篷', cost: 15, paint: ['#6a56c8', '#1f1650', '#ffd34d', '#fff3b0'] },
};

const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const count = (n, max) => (Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0);
// 存檔可能壞掉、可能是舊的：一格一格檢查，看不懂的就當作沒有
export function parse(text) {
  let raw = null;
  try {
    raw = JSON.parse(text);
  } catch { /* 壞掉的存檔：從頭開始 */ }
  const s = raw && typeof raw === 'object' ? raw : {};
  const list = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter(ok))] : []);
  const on = list(s.on, id => own(TALENTS, id));
  const tents = ['red', ...list(s.tents, id => own(TENTS, id) && id !== 'red')];
  return {
    dust: count(s.dust, 99999), rows: count(s.rows, ROWS.length),
    on: ROWS.map(r => r.pick.find(id => on.includes(id)) ?? r.pick[0]),
    goods: list(s.goods, id => GOODS.includes(id)), tents, tent: tents.includes(s.tent) ? s.tent : 'red',
  };
}
export const loadout = c => ({ talents: c.on.slice(0, c.rows), goods: [...c.goods] });
const pay = (c, n) => c.dust >= n && ((c.dust -= n), true);
export const openRow = c => c.rows < ROWS.length && pay(c, ROWS[c.rows].cost) && Boolean(++c.rows);
export function choose(c, row, id) {
  if (row >= c.rows || !ROWS[row].pick.includes(id)) return false;
  c.on = c.on.map((x, i) => (i === row ? id : x));
  return true;
}
export function buyGood(c, id) {
  if (!GOODS.includes(id) || c.goods.includes(id) || !pay(c, RELICS[id].cost)) return false;
  c.goods = [...c.goods, id];
  return true;
}
export function buyTent(c, id) { // 買過的直接換上
  if (!own(TENTS, id)) return false;
  if (!c.tents.includes(id)) {
    if (!pay(c, TENTS[id].cost)) return false;
    c.tents = [...c.tents, id];
  }
  c.tent = id;
  return true;
}
// 現在買得起什麼嗎？（主畫面的按鈕要不要亮）
export const canSpend = c => (c.rows < ROWS.length && c.dust >= ROWS[c.rows].cost) || GOODS.some(id => !c.goods.includes(id) && c.dust >= RELICS[id].cost);
