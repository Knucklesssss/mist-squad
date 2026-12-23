// 營地：一輪打完還會留著的東西（霧晶、天賦、買過的東西、招募來的夥伴、戰績）。不碰畫面，Node 也能跑。
// 只多給選擇，不加攻擊和血：以後跟朋友一起玩，先玩的人才不會比較強
import { BASE, BOSSES, ELITES, FOES, NEW, REGIONS, RELICS, T, UNITS, renamed } from './sim.js';
export { BASE };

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

// 招募：用霧晶抽，只會多出新的夥伴，不會變強。機率寫在畫面上，用的就是這一份
export const PULL = { cost: 8, trade: 3 }; // 抽一次幾霧晶（第一次免費）；幾個碎片可以自己挑一個
export const ODDS = [
  { name: '常見', rate: 0.6, tiers: [1, 2], color: '#9fe0ff' },
  { name: '少見', rate: 0.3, tiers: [3], color: '#c9a4f2' },
  { name: '稀有', rate: 0.1, tiers: [4], color: '#ffd34d' },
].map(o => ({ ...o, ids: NEW.filter(id => o.tiers.includes(UNITS[id].tier)) }));
export const oddsOf = id => ODDS.find(o => o.ids.includes(id));
export const chanceOf = id => oddsOf(id).rate / oddsOf(id).ids.length;
export const hasFriend = (c, id) => BASE.includes(id) || c.friends.includes(id);
export const pullCost = c => (c.pulls ? PULL.cost : 0);
// 抽一次：新的就收進來，已經有的變成一個碎片。霧晶不夠回傳 null
export function pull(c, rng = Math.random) {
  if (!pay(c, pullCost(c))) return null;
  c.pulls++;
  let r = rng();
  const odds = ODDS.find(o => (r -= o.rate) < 0) ?? ODDS[0];
  const id = odds.ids[Math.floor(rng() * odds.ids.length)];
  const fresh = !c.friends.includes(id);
  if (fresh) c.friends = [...c.friends, id];
  else c.shards++;
  return { id, fresh, odds };
}
export function trade(c, id) { // 用碎片挑一個還沒有的
  if (c.shards < PULL.trade || !NEW.includes(id) || c.friends.includes(id)) return false;
  c.shards -= PULL.trade;
  c.friends = [...c.friends, id];
  return true;
}
// 名單：一輪會遇到的 20 個夥伴，每一批的人數固定，只能一個換一個
export function swap(c, into, out) {
  if (!hasFriend(c, into) || c.deck.includes(into) || !c.deck.includes(out) || UNITS[into].tier !== UNITS[out].tier) return false;
  c.deck = c.deck.map(id => (id === out ? into : id));
  return true;
}

// 成就：一達成就給霧晶，不用另外領。now 是做到哪、need 是要多少
export const MEDALS = {
  boss: { name: '第一隻 Boss', text: '打贏一隻 Boss', dust: 3, need: 1, now: c => c.total.bosses },
  win: { name: '黑霧散了', text: '通關一次', dust: 10, need: 1, now: c => c.total.wins },
  far15: { name: '再走遠一點', text: '守到第 15 波', dust: 5, need: 15, now: c => c.total.best },
  far20: { name: '守夜人', text: '守到第 20 波', dust: 10, need: 20, now: c => c.total.best },
  far30: { name: '天亮了', text: '守到第 30 波', dust: 20, need: 30, now: c => c.total.best },
  shine: { name: '好亮', text: '讓一個夥伴變閃耀', dust: 5, need: 1, now: c => c.total.shines },
  fuse: { name: '兩顆變一顆', text: '用兩個一樣的三星合成閃耀', dust: 5, need: 1, now: c => c.total.fused },
  perfect: { name: '一隻都別想過', text: '全部擋住 20 波', dust: 5, need: 20, now: c => c.total.perfect },
  elite: { name: '摘下王冠', text: '打贏 10 隻菁英怪', dust: 5, need: 10, now: c => c.total.elites },
  region: { name: '同鄉會', text: '一個地區湊到 4 種夥伴', dust: 5, need: 4, now: c => c.total.same },
  friends: { name: '新朋友', text: '招募到 5 個新夥伴', dust: 5, need: 5, now: c => c.friends.length },
  all: { name: '全部到齊', text: `招募到全部 ${NEW.length} 個新夥伴`, dust: 15, need: NEW.length, now: c => c.friends.length },
};
const TOTAL = ['runs', 'wins', 'best', 'waves', 'bosses', 'elites', 'perfect', 'shines', 'fused', 'same'];
const KEEP = 8; // 戰績留最近幾輪
function medals(c) { // 看有沒有新達成的，回傳這次達成的
  const got = Object.keys(MEDALS).filter(id => !c.medals.includes(id) && MEDALS[id].now(c) >= MEDALS[id].need);
  c.medals = [...c.medals, ...got];
  for (const id of got) c.dust += MEDALS[id].dust;
  return got;
}
export const checkMedals = medals;
// 打完一波：霧晶、累計數字、成就。add 是這一波多了多少，same 是場上同地區最多幾種，no 是第幾波（沒守住就不算 best）
export function bank(c, { dust, add = {}, same = 0, no = 0 }) {
  c.dust += dust;
  for (const [k, n] of Object.entries(add)) c.total[k] += n;
  c.total.same = Math.max(c.total.same, same);
  c.total.best = Math.max(c.total.best, no);
  return medals(c);
}
// 一輪結束：留在戰績裡。同一輪繼續守下去，就更新同一筆
export function logRun(c, entry) {
  c.log = [entry, ...c.log.filter(e => e.key !== entry.key)].slice(0, KEEP);
}
export const meet = (c, ids) => { // 圖鑑：遇過的怪、看過的寶物
  const more = ids.filter(id => !c.seen.includes(id));
  c.seen = [...c.seen, ...more];
  return more.length > 0;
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
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const pals = v => (Array.isArray(v) ? v.map(renamed) : []);
  const friends = list(pals(s.friends), id => NEW.includes(id));
  const mine = list(pals(s.deck), id => BASE.includes(id) || friends.includes(id));
  // 名單每一批都要剛好湊滿：多的拿掉，少的從原本的 20 個補
  const deck = T.pool.flatMap((n, i) => [...new Set([...mine.filter(id => UNITS[id].tier === i + 1), ...BASE.filter(id => UNITS[id].tier === i + 1)])].slice(0, n));
  const things = id => own(FOES, id) || own(BOSSES, id) || own(RELICS, id) || own(ELITES, id);
  return {
    friends, deck, shards: count(s.shards, 999), pulls: count(s.pulls, 9999),
    total: Object.fromEntries(TOTAL.map(k => [k, count(obj(s.total)[k], 999999)])),
    medals: list(s.medals, id => own(MEDALS, id)), seen: list(s.seen, things),
    log: (Array.isArray(s.log) ? s.log : []).filter(e => e && typeof e === 'object').slice(0, KEEP).map(e => ({
      key: count(e.key, 1e15), at: count(e.at, 1e15), no: count(e.no, 9999), won: e.won === true, min: count(e.min, 99999), level: Math.max(1, count(e.level, 4)),
      team: (Array.isArray(e.team) ? e.team : []).map(u => ({ ...u, id: renamed(u?.id) })).filter(u => own(UNITS, u.id)).slice(0, 8).map(u => ({ id: u.id, star: Math.max(1, count(u.star, 3)), shine: u.shine === true })),
      perks: list(e.perks, id => own(REGIONS, id)), relics: list(e.relics, id => own(RELICS, id)),
    })),
    dust: count(s.dust, 99999), rows: count(s.rows, ROWS.length),
    on: ROWS.map(r => r.pick.find(id => on.includes(id)) ?? r.pick[0]),
    goods: list(s.goods, id => GOODS.includes(id)), tents, tent: tents.includes(s.tent) ? s.tent : 'red',
  };
}
export const loadout = c => ({ talents: c.on.slice(0, c.rows), goods: [...c.goods], pool: [...c.deck] });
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
