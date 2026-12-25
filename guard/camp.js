// 營地：一輪打完還會留著的東西（霧晶、天賦、買過的東西、招募來的夥伴、戰績）。不碰畫面，Node 也能跑。
// 會變強的只有永久天賦（PERM），而且不多；每日挑戰和約戰不算進去（board.js 的 setup），跟朋友比才公平
import { BASE, BOSSES, ELITES, FIVE, FIVES, FOES, HARD, IDS, KINDS, NEW, PACTS, RARITY, REGIONS, RELICS, T, UNITS, banWhy, rarityOf, renamed, tierName } from './sim.js?v=6257fa20';
export { BASE };

export const TALENTS = {
  market: { name: '早市', text: '每一波第一次「換一批」不用錢' },
  friend: { name: '老朋友', text: '開局先送你一個夥伴，三選一' },
  hike: { name: '搭便車', text: '打贏 Boss 的下一批，保證的高稀有度從 1 張變 3 張' },
  spare: { name: '備用帳篷', text: '每打贏一隻 Boss，補回 1 顆心' },
  pocket: { name: '大口袋', text: 'Boss 的寶箱從三選一變成四選一' },
  early: { name: '早熟的星', text: '開局就帶 1 顆星核（讓三星夥伴變閃耀）' },
  vow: { name: '立約', text: '開局選一種附加盟約：本場一直多算一種，也較常遇到他們' },
  learn: { name: '旁通', text: '閃耀的夥伴可以改放別的地區的大招' },
  scout: { name: '斥候', text: '一直看得到後面兩波有什麼怪' },
  troop: { name: '點兵', text: '開局先選一個地區，再從那裡三選一，送你一個夥伴' },
  pack: { name: '行囊', text: `開局二選一：${T.pack} 金幣，或一件隨機寶物` },
  bulk: { name: '大批發', text: '每波前兩次換一批免費，但第一個夥伴貴 1 金幣' },
  guest: { name: '客座', text: '開局從招募池外三選一，本場也會遇到他（沒招募到的也行）' },
  aim: { name: '指點', text: '第一個閃耀的夥伴，大招往兩個方向選一個練' },
  ticket: { name: '補給券', text: '每次停在補給站，第一樣東西免費' },
  brief: { name: '情報網', text: '一開始就看得到每一隻 Boss 和菁英怪什麼時候來、有什麼本事' },
  bond: { name: '默契', text: '每個核心夥伴的第一張牌只要 1 金幣' },
  again: { name: '重逢', text: '核心夥伴保證出現兩次，已經在隊伍裡也算' },
  reopen: { name: '重開', text: '一場一次：寶箱的選項不喜歡，可以整批換掉' },
};
// 天賦樹：一條路線從上往下開，need 是要先通過盟約試煉第幾階。開過的都能選，一條路線一次帶一個：開越多選擇越多，不是越強（全部一起用，通關率會多一成以上）。
// 要加新的，往路線後面接，或多一條路線，舊存檔不用改
export const TREE = [
  { name: '行軍準備', text: '開局和招募多一點選擇', color: '#e8a03a', nodes: ['friend', 'market', 'hike', 'troop', 'pack', 'bulk'] },
  { name: '夥伴研究', text: '盟約和大招多一點變化', color: '#b07cf0', nodes: ['early', 'vow', 'learn', 'guest', 'aim'] },
  { name: '後勤補給', text: '補心、偵查、挑寶物', color: '#4fb8a0', nodes: ['spare', 'scout', 'pocket', 'ticket', 'brief'] },
  { name: '試煉心得', text: '讓核心夥伴和寶箱更好掌握', color: '#e0708f', nodes: ['bond', 'again', 'reopen'], need: 2 },
];
export const COST = [5, 8, 12, 15]; // 一條路線第 1、2、3 個要幾霧晶（再往下照最後一個）
export const costOf = i => COST[Math.min(i, COST.length - 1)];
// 永久天賦：升了就一直有的小加成，數字、成本、門檻都在 sim.js 的 T.perm 和 T.big。跟策略天賦是同三條分支。
// nodes 是一開始就能升的，link 是中間的連線節點，big 是最後面的大型專精（通過盟約試煉第幾階才有，順序就是 T.big 的順序）
const pct = n => `${Math.round(n * 1000) / 10}%`;
const now = (id, v = 1) => T.perm[id].n * v;
export const NODES = { // text(v)：升到 v 級的效果；on：算在誰身上
  atk: { name: '武器校準', text: v => `全隊攻擊力 +${pct(now('atk', v))}`, on: '全部夥伴' },
  hp: { name: '隊列體能', text: v => `全隊生命值 +${pct(now('hp', v))}`, on: '全部夥伴' },
  gold: { name: '開局軍糧', text: v => `開局金幣 +${now('gold', v)}`, on: '每一場的第 1 波' },
  drill: { name: '前線操練', text: v => `開局送 ${now('drill', v)} 次免費的「換一批」`, on: '每一場的第 1 波' },
  charge: { name: '技能校準', text: v => `自動技能充能速度 +${pct(now('charge', v))}`, on: '有「每幾秒一次」招式的夥伴' },
  pact: { name: '盟約研習', text: v => `盟約效果強度 +${pct(now('pact', v))}`, on: '所有湊成的盟約' },
  last: { name: '狀態觀測', text: v => `夥伴施加的異常狀態，持續時間 +${pct(now('last', v))}`, on: '纏住、停住、拖慢、變糖果這些' },
  shine: { name: '閃耀訓練', text: v => `閃耀的夥伴，每波開場大招能量 +${now('shine', v)}`, on: '閃耀和五星的夥伴' },
  heal: { name: '急救訓練', text: v => `夥伴受到的治療量 +${pct(now('heal', v))}`, on: '全部夥伴' },
  guard: { name: '護具檢修', text: v => `夥伴受到的傷害 -${pct(now('guard', v))}`, on: '全部夥伴' },
  calm: { name: '狀態防護', text: v => `夥伴受到的負面狀態，時間 -${pct(now('calm', v))}`, on: '被看呆、撞暈的夥伴' },
  aid: { name: '戰地救護', text: v => `血不到 ${T.perm.aid.at * 10} 成的夥伴，受到的治療量再 +${pct(now('aid', v))}`, on: '快倒下的夥伴' },
};
export const gains = (c, ids = Object.keys(NODES)) => ids.filter(id => c.perm[id]).map(id => NODES[id].text(c.perm[id])); // 現在一共加了什麼
const less = big => `全隊受到的治療量 -${pct(-T.big[big].heal)}`;
export const BIGS = {
  rush: { name: '先制專精', text: `全隊攻擊力 +${pct(T.big.rush.atk)}`, cost: less('rush'), for: '想快速清掉普通波次的隊伍' },
  pact: { name: '盟約專精', text: `每場選一個核心盟約，效果強度 +${pct(T.big.pact.more)}`, cost: `其他核心盟約 -${pct(-T.big.pact.less)}`, for: '湊一種核心盟約的隊伍' },
  rescue: { name: '緊急後送', text: `每波，夥伴第一次血不到 ${pct(T.big.rescue.at)}：得到最大生命 ${pct(T.big.rescue.ward)} 的護盾 ${T.big.rescue.sec} 秒，每人一次`, cost: less('rescue'), for: '頭目打得久、一直受傷的隊伍' },
};
export const PERM = [['atk', 'hp', 'gold'], ['charge', 'pact', 'last'], ['heal', 'guard', 'calm']].map((nodes, i) => ({ name: TREE[i].name, color: TREE[i].color, text: ['提高開局輸出與資源', '強化技能與盟約構築', '提升續戰能力'][i], nodes, link: ['drill', 'shine', 'aid'][i], big: Object.keys(T.big)[i] }));
const branch = id => PERM.findIndex(b => b.nodes.includes(id) || b.link === id);
export const levelOf = (c, id) => c.perm[id] ?? 0;
export const spent = (c, i) => PERM[i].nodes.reduce((n, id) => n + levelOf(c, id), 0); // 這條分支投入幾級，連線節點自己不算
export const nodeCost = (c, id) => T.perm.cost[levelOf(c, id)];
export function nodeWhy(c, id) { // 還不能升的原因，可以就是空字串
  const i = branch(id), n = levelOf(c, id);
  if (i < 0) return '找不到';
  if (n >= T.perm[id].max) return '已經升到最高';
  if (PERM[i].link === id && spent(c, i) < T.perm.gate[n]) return `「${PERM[i].name}」要先投入 ${T.perm.gate[n]} 級，現在 ${spent(c, i)} 級`;
  return c.dust < nodeCost(c, id) ? `還差 ${nodeCost(c, id) - c.dust} 霧晶` : '';
}
export function raise(c, id) { // 升一級
  if (nodeWhy(c, id) || !pay(c, nodeCost(c, id))) return false;
  c.perm = { ...c.perm, [id]: levelOf(c, id) + 1 };
  return true;
}
const inBranch = i => PERM.filter((_, k) => i === undefined || k === i).flatMap(b => [...b.nodes, b.link]);
export const permBack = (c, i) => inBranch(i).reduce((sum, id) => sum + T.perm.cost.slice(0, levelOf(c, id)).reduce((a, b) => a + b, 0), 0); // 重置退多少，i 是哪條分支，不給就是整棵
export function resetPerm(c, i) { // 重置：霧晶全部拿回來。大型專精是通過試煉來的，不受影響
  const n = permBack(c, i);
  if (!n) return false;
  c.dust += n;
  c.perm = Object.fromEntries(Object.entries(c.perm).filter(([id]) => !inBranch(i).includes(id)));
  return true;
}
export const hasBig = (c, big) => own(T.big, big) && passed(c, Object.keys(T.big).indexOf(big) + 1);
export function equip(c, big, bond = null) { // 配置大型專精，一次一個；盟約專精要選一個核心盟約。null 是都不帶
  if (big !== null && (!hasBig(c, big) || (big === 'pact' && !own(REGIONS, bond)))) return false;
  Object.assign(c, { big, bond: big === 'pact' ? bond : null });
  return true;
}
export function setWay(c, id, n) { // 五星的效果換一種：進化過的才能換，不用錢，下一場開始算
  if (!c.ways[id] || !FIVE[id]?.[n - 1]) return false;
  c.ways = { ...c.ways, [id]: n };
  return true;
}
const OLD_ROWS = [6, 12, 18]; // 2026-12-23 以前的天賦是一排一排開的，花掉的霧晶全部退回來
export const GOODS = Object.keys(RELICS).filter(id => RELICS[id].cost).sort((a, b) => RELICS[a].cost - RELICS[b].cost); // 要解鎖的寶物，便宜的排前面
export const STOCK = Object.keys(RELICS).filter(id => !RELICS[id].cost); // 一開始就有的寶物
export const TENTS = { // 布、門口、旗子、（星星）
  red: { name: '紅帳篷', cost: 0, paint: ['#e8637c', '#7a2c4c', '#ffd34d'] },
  blue: { name: '海藍帳篷', cost: 8, paint: ['#5a9be8', '#23407c', '#ffffff'] },
  green: { name: '森林帳篷', cost: 8, paint: ['#6cc06a', '#28553a', '#ffe27a'] },
  night: { name: '星空帳篷', cost: 15, paint: ['#6a56c8', '#1f1650', '#ffd34d', '#fff3b0'] },
};

// 招募：用霧晶抽，史詩以上的夥伴只有這裡會來。機率寫在畫面上，用的就是這一份
export const PULL = { cost: 8, sure: 10, high: 3 }; // 抽一次幾霧晶（第一次免費）；第幾次一定來一個史詩以上；重複的史詩以上變幾個碎片（其他的 1 個）
// 每一級稀有度：百分之幾會來、幾個碎片換一個。照這樣，第一個史詩以上大約抽 4 次，湊滿三個 15 次，全部到齊 56 次
const CHANCE = [[45, 3], [20, 3], [18, 3], [5.5, 6], [4.5, 6], [3, 6], [1.5, 9], [1.2, 9], [0.8, 9], [0.5, 12]];
export const ODDS = RARITY.map((r, i) => ({ ...r, rate: CHANCE[i][0] / 100, trade: CHANCE[i][1], high: i > 2, ids: NEW.filter(id => rarityOf(id) === r) }));
export const oddsOf = id => ODDS.find(o => o.ids.includes(id));
export const chanceOf = id => oddsOf(id).rate / oddsOf(id).ids.length;
export const hasFriend = (c, id) => !NEW.includes(id) || c.friends.includes(id);
export const pullCost = c => (c.pulls ? PULL.cost : 0);
const lacking = c => FIVES.filter(id => !c.friends.includes(id));
export const sureIn = c => (lacking(c).length ? PULL.sure - c.pity : 0); // 保底：再抽幾次，一定來一個還沒有的史詩以上。0 是都到齊了
const join = (c, id) => { // 來了一個：還在用「均衡推薦」的人，推薦有他的位子就直接加進去；自己排過的不動
  const auto = even(c);
  c.friends = [...c.friends, id];
  if (auto) useEven(c);
};
// 抽一次：新的就收進來，已經有的變成碎片。霧晶不夠回傳 null
export function pull(c, rng = Math.random) {
  if (!pay(c, pullCost(c))) return null;
  const from = sureIn(c) === 1 ? lacking(c) : NEW;
  let r = rng() * from.reduce((n, id) => n + chanceOf(id), 0);
  const id = from.find(x => (r -= chanceOf(x)) < 0) ?? from[0];
  const odds = oddsOf(id);
  const shards = !c.friends.includes(id) ? 0 : odds.high ? PULL.high : 1;
  c.pulls++;
  c.pity = odds.high ? 0 : Math.min(PULL.sure - 1, c.pity + 1);
  c.shards += shards;
  if (!shards) join(c, id);
  return { id, fresh: !shards, shards, odds };
}
export function trade(c, id) { // 用碎片挑一個還沒有的，越稀有要越多
  if (!NEW.includes(id) || c.friends.includes(id) || c.shards < oddsOf(id).trade) return false;
  c.shards -= oddsOf(id).trade;
  join(c, id);
  return true;
}
// 本場招募池：下一場可能遇到的夥伴。總數有上限，每一種稀有度帶幾個自己分配；照固定的順序存，先選誰都一樣
const line = ids => IDS.filter(id => ids.includes(id));
export function toggle(c, id) { // 加入、移出
  if (c.deck.includes(id)) {
    c.deck = c.deck.filter(x => x !== id);
    c.core = c.core.filter(x => x !== id);
  } else if (!hasFriend(c, id) || c.deck.length >= T.deck.max) return false;
  else c.deck = line([...c.deck, id]);
  return true;
}
export function star(c, id) { // 設成核心夥伴、取消
  if (c.core.includes(id)) c.core = c.core.filter(x => x !== id);
  else if (!c.deck.includes(id) || c.core.length >= T.deck.core) return false;
  else c.core = [...c.core, id];
  return true;
}
const sizes = ids => T.pool.map((_, i) => ids.filter(id => UNITS[id].tier === i + 1).length);
export const lack = c => Math.max(0, T.deck.least - c.deck.length); // 還差幾名才能出發
export function lackWhy(c) { // 招募池還缺什麼才能出發，不缺就是空字串
  const plain = T.deck.plain - sizes(c.deck)[0];
  return lack(c) ? `還差 ${lack(c)} 名才能出發，最少 ${T.deck.least} 名` : plain > 0 ? `普通的還差 ${plain} 名，最少 ${T.deck.plain} 名：太少會一直來同一批` : '';
}
export const gaps = c => sizes(c.deck).flatMap((n, i) => (n ? [] : [i + 1])); // 哪幾種稀有度沒有選人
export function warns(c) { // 出發前要知道的事。一個都還沒招募到的稀有度不算漏選
  const miss = gaps(c).filter(n => n > 1 && IDS.some(id => UNITS[id].tier === n && hasFriend(c, id)));
  return [
    lackWhy(c),
    miss.length && `沒有選${miss.map(tierName).join('、')}：這一場不會遇到`,
  ].filter(Boolean);
}
const balanced = c => line(fill(c.core, c.friends)); // 自動排的時候，核心夥伴一定留著
const setDeck = (c, deck) => Object.assign(c, { deck, core: c.core.filter(id => deck.includes(id)) });
export const even = c => alike(c.deck, balanced(c)); // 現在用的就是「均衡推薦」嗎
export const useEven = c => Boolean(setDeck(c, balanced(c)));
function themed(c, pact) { // 照盟約排：那個盟約的全部帶上，其他的先補人最少的那幾種
  const deck = [...new Set([...c.core, ...IDS.filter(id => hasFriend(c, id) && UNITS[id].pacts.includes(pact))])].slice(0, T.deck.max);
  const rest = balanced(c).filter(id => !deck.includes(id));
  while (deck.length < T.deck.max && rest.length) {
    const short = sizes(deck).map((n, i) => T.pool[i] - n);
    const next = rest.reduce((a, b) => (short[UNITS[b].tier - 1] > short[UNITS[a].tier - 1] ? b : a));
    deck.push(...rest.splice(rest.indexOf(next), 1));
  }
  return line(deck);
}
export const useTheme = (c, pact) => Boolean(setDeck(c, themed(c, pact)));
export const isTheme = (c, pact) => alike(c.deck, themed(c, pact));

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
  five: { name: '五顆星', text: '讓一個史詩以上的夥伴進化成五星', dust: 10, need: 1, now: c => c.total.fives },
  pacts: { name: '盟約收集家', text: '湊成過 10 種盟約', dust: 8, need: 10, now: c => Object.keys(c.pacts).length },
  tales: { name: '好朋友', text: '看到 10 個夥伴的故事', dust: 8, need: 10, now: c => Object.values(c.pals).filter(p => p[0] >= BOND).length },
  trial: { name: '試煉合格', text: '通過 3 個營地試煉', dust: 8, need: 3, now: c => c.trials.length },
  quest: { name: '熟客', text: '做完 9 個每日委託', dust: 8, need: 9, now: c => c.total.quests },
};
// 盟約試煉：三階，前一階通過才開。need 是至少要選幾點條件，gift 是第一次通關送的
export const TIERS = [
  { name: 'I', need: 2, gift: '招募池預設多了「盟約推薦」：選一個盟約，自動排好' },
  { name: 'II', need: 5, gift: '天賦多一條路線「試煉心得」' },
  { name: 'III', need: 9, gift: '每一波都能多帶 1 名夥伴上場，永久有效' },
].map((t, i) => ({ ...t, gift: `${t.gift}；大型專精「${Object.values(BIGS)[i].name}」` }));
export const passed = (c, n) => c.tests[n - 1] >= T.waves; // 第 n 階通關過了嗎
export const tierOpen = c => (!passed(c, 1) ? 1 : passed(c, 2) ? 3 : 2); // 開到第幾階
export const hardOf = tier => Object.keys(HARD).filter(id => HARD[id].tier <= tier); // 這一階選得到的條件
export const hardPoints = list => list.reduce((n, id) => n + HARD[id].n, 0);
// 出擊準備：ban 封鎖哪一種怪、tier 第幾階（0 是平常的旅程）、hard 選了哪些條件
export const metFoe = (c, ban) => Object.keys(FOES).some(id => (id === ban || FOES[id].kind === ban) && c.seen.includes(id)); // 遇過才能封鎖
export function readyWhy(c, { ban, tier, hard }) { // 還不能出發的原因，可以就是空字串
  const t = TIERS[tier - 1], n = t ? t.need - hardPoints(hard) : 0;
  if (lackWhy(c)) return `招募池${lackWhy(c)}`;
  if (t && tier > tierOpen(c)) return `先通過試煉 ${TIERS[tier - 2].name}`;
  if (n > 0) return `試煉 ${t.name} 最少選 ${t.need} 點條件，還差 ${n} 點`;
  return ban ? banWhy(ban, hard) : '';
}
function prepOf(p, c) { // 上次選的。看不懂的、還沒解鎖的、互相衝突的就當作沒選
  const tier = [1, 2, 3].includes(p?.tier) && p.tier <= tierOpen(c) ? p.tier : 0;
  const hard = tier && Array.isArray(p.hard) ? hardOf(tier).filter(id => p.hard.includes(id)) : [];
  const ban = typeof p?.ban === 'string' && !banWhy(p.ban, hard) && metFoe(c, p.ban) ? p.ban : null;
  return { ban, tier, hard };
}
// 隊長等級：照打過的仗算，不另外記經驗。只拿來一樣一樣打開系統：不鎖夥伴、不加數值。
// at：升到 2～6 級一共要幾點經驗，之後每 more 點一級；升一級給 dust 霧晶
export const LEVEL = { wave: 1, boss: 2, win: 5, at: [6, 16, 30, 48, 70], more: 30, dust: 5 };
export const OPENS = {
  camp: { lv: 2, name: '營地', text: '用霧晶升天賦、解鎖寶物、換外觀' },
  prep: { lv: 3, name: '出擊準備', text: '出發前看招募池、封鎖一種怪' },
  board: { lv: 4, name: '挑戰板', text: '每日委託、每日挑戰、跟朋友約戰' },
  pact: { lv: 5, name: '盟約試煉', text: '條件自己挑，越難霧晶越多' },
  trial: { lv: 6, name: '營地試煉、個人試煉、頭目練習', text: '都在挑戰板' },
};
export const xpOf = c => c.total.waves * LEVEL.wave + c.total.bosses * LEVEL.boss + c.total.wins * LEVEL.win;
const xpAt = lv => (lv < 2 ? 0 : LEVEL.at[lv - 2] ?? LEVEL.at.at(-1) + (lv - 1 - LEVEL.at.length) * LEVEL.more);
export function rankOf(c) { // 幾級、這一級有幾點、還要幾點
  let lv = 1;
  while (lv < 99 && xpOf(c) >= xpAt(lv + 1)) lv++;
  return { lv, now: xpOf(c) - xpAt(lv), need: xpAt(lv + 1) - xpAt(lv) };
}
export const isOpen = (c, id) => c.vet || rankOf(c).lv >= OPENS[id].lv; // vet：有等級之前就玩過的人，什麼都不關
export function rankUp(c) { // 升級了：給霧晶，回傳新開了什麼。c.lv 是說過的那一級
  const { lv } = rankOf(c), from = c.lv, dust = (lv - from) * LEVEL.dust;
  if (lv <= from) return null;
  Object.assign(c, { lv, dust: c.dust + dust });
  return { lv, dust, opens: c.vet ? [] : Object.values(OPENS).filter(o => o.lv > from && o.lv <= lv) };
}
const TOTAL = ['runs', 'wins', 'best', 'waves', 'bosses', 'elites', 'perfect', 'shines', 'fused', 'same', 'fives', 'quests', 'deal'];
export const BOND = 10; // 一起守住幾波，就能看到他的故事
const KEEP = 8; // 戰績留最近幾輪
function medals(c) { // 看有沒有新達成的，回傳這次達成的
  const got = Object.keys(MEDALS).filter(id => !c.medals.includes(id) && MEDALS[id].now(c) >= MEDALS[id].need);
  c.medals = [...c.medals, ...got];
  for (const id of got) c.dust += MEDALS[id].dust;
  return got;
}
export const checkMedals = medals;
// 打完一波：霧晶、累計數字、成就。add 是這一波多了多少，same 是場上同地區最多幾種，no 是第幾波（沒守住就不算 best）
export function bank(c, { dust, add = {}, same = 0, no = 0, ways = {} }) {
  c.dust += dust;
  c.ways = { ...ways, ...c.ways }; // 第一次進化選了什麼，當下就記著，下一場照這個；營地裡改過的以營地的為準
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
  const had = list(s.tree, id => own(TALENTS, id));
  const seen = list(s.seen, id => own(FOES, id) || own(BOSSES, id) || own(RELICS, id) || own(ELITES, id));
  const tests = TIERS.map((_, i) => count(s.tests?.[i], T.waves));
  const tree = TREE.flatMap(r => (r.need && !passed({ tests }, r.need) ? [] : r.nodes).filter((_, k) => r.nodes.slice(0, k + 1).every(id => had.includes(id)))); // 中間沒開的，後面也不算
  const on = list(s.on, id => tree.includes(id));
  const back = Array.isArray(s.tree) ? count(s.back, 999) : OLD_ROWS.slice(0, count(s.rows, 3)).reduce((n, x) => n + x, 0);
  const tents = ['red', ...list(s.tents, id => own(TENTS, id) && id !== 'red')];
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const pals = v => (Array.isArray(v) ? v.map(renamed) : []);
  const kept = s.pity === undefined ? FIVES.filter(id => count(obj(s.pals)[id]?.[0], 1)) : []; // 2026-12-24 以前史詩以上的每個人都送：一起守過的留著，沒帶過的要抽
  const friends = [...new Set([...list(pals(s.friends), id => NEW.includes(id)), ...kept])];
  const mine = id => own(UNITS, id) && (!NEW.includes(id) || friends.includes(id));
  // 2026-12-24 以前每一種帶幾個是固定的，沒有核心夥伴：照舊的規則補滿再轉過來
  const pool = (v, old) => (old ? line(fill(pals(v).filter(mine), friends)) : line(pals(v).filter(mine)).slice(0, T.deck.max));
  const deck = pool(s.deck, s.core === undefined || !Array.isArray(s.deck));
  const stars = (v, ids) => list(pals(v), id => ids.includes(id)).slice(0, T.deck.core);
  const goods = list(s.goods, id => GOODS.includes(id));
  const out = list(s.out, id => STOCK.includes(id) || goods.includes(id));
  const perm = table(s.perm, inBranch(), v => v); // 每個節點幾級：超過最高的、連線節點門檻不到的都壓回去
  for (const id of Object.keys(perm)) perm[id] = count(perm[id], Math.min(T.perm[id].max, PERM[branch(id)].link === id ? T.perm.gate.filter(n => spent({ perm }, branch(id)) >= n).length : 99));
  for (const id of Object.keys(perm)) if (!perm[id]) delete perm[id];
  const spec = v => { const c = { tests, big: null, bond: null }; equip(c, typeof v?.big === 'string' ? v.big : null, v?.bond); return { big: c.big, bond: c.bond }; };

  const total = Object.fromEntries(TOTAL.map(k => [k, count(obj(s.total)[k], 999999)]));
  const vet = s.lv === undefined ? Object.keys(s).length > 0 : s.vet === true;

  return {
    vet, lv: s.lv === undefined ? rankOf({ total }).lv : Math.max(1, count(s.lv, 99)),
    perm, ...spec(s), ways: table(s.ways, FIVES, v => (FIVE_WAYS.includes(v) ? v : null)), // ways：每個人五星選過哪一種
    friends, deck, core: stars(s.core, deck), shards: count(s.shards, 999), pulls: count(s.pulls, 9999), pity: count(s.pity, PULL.sure - 1),
    total,
    medals: list(s.medals, id => own(MEDALS, id)), seen, tests, prep: prepOf(s.prep, { tests, seen }), // tests：盟約試煉 I～III 最遠守住幾波
    log: (Array.isArray(s.log) ? s.log : []).filter(e => e && typeof e === 'object').slice(0, KEEP).map(e => ({
      key: count(e.key, 1e15), at: count(e.at, 1e15), no: count(e.no, 9999), won: e.won === true, min: count(e.min, 99999), mode: typeof e.mode === 'string' ? e.mode.slice(0, 20) : '',
      team: (Array.isArray(e.team) ? e.team : []).map(u => ({ ...u, id: renamed(u?.id) })).filter(u => own(UNITS, u.id)).slice(0, T.field.at(-1) + 1).map(u => ({ id: u.id, star: Math.max(1, count(u.star, 3)), shine: u.shine === true, five: u.five === true })),
      perks: list(e.perks, id => own(PACTS, id)), relics: list(e.relics, id => own(RELICS, id)),
    })),
    dust: Math.min(99999, count(s.dust, 99999) + (Array.isArray(s.tree) ? 0 : back)),
    tree, on: TREE.flatMap(r => r.nodes.find(id => on.includes(id)) ?? r.nodes.filter(id => tree.includes(id)).slice(-1)),
    back, // 舊天賦退回來多少，畫面說一聲；開了新的就清掉
    plans: (Array.isArray(s.plans) ? s.plans : []).slice(0, PLANS).flatMap((p, i) => {
      if (!Array.isArray(p?.on) || !Array.isArray(p.deck)) return [];
      const ids = pool(p.deck, p.core === undefined);
      return { name: named(p.name) || `第 ${i + 1} 組`, on: TREE.flatMap(r => r.nodes.find(id => p.on.includes(id) && tree.includes(id)) ?? []), deck: ids, core: stars(p.core, ids), ...spec(p) };
    }),
    pals: table(s.pals, IDS, v => (Array.isArray(v) ? [0, 1, 2, 3].map(i => count(v[i], 999999)) : null)),
    pacts: table(s.pacts, Object.keys(PACTS), v => count(v, 2) || null),
    best: table(s.best, Object.keys(RELICS), v => count(v, 9999) || null),
    met: table(s.met, Object.keys(RELICS), v => list(v, n => Number.isInteger(n) && n > 0 && n < 9999).slice(0, 6)),
    boss: table(s.boss, Object.keys(BOSSES), v => (v && typeof v === 'object' ? { n: count(v.n, 9999), sec: count(v.sec, 9999), lost: count(v.lost, T.hearts) } : null)),
    trials: list(s.trials, id => typeof id === 'string' && id.length < 12),

    day: { d: count(s.day?.d, 99999999), n: [0, 1, 2].map(i => count(s.day?.n?.[i], 99)), best: count(s.day?.best, 9999) },
    looks: list(s.looks, id => typeof id === 'string' && Boolean(lookOf(id))),
    wear: Object.fromEntries(Object.keys(LOOKS).map(k => [k, own(LOOKS[k].items, s.wear?.[k]) ? s.wear[k] : Object.keys(LOOKS[k].items)[0]])),
    goods, out: out.length > goods.length ? [] : out, tents, tent: tents.includes(s.tent) ? s.tent : 'red',
  };
}
// { 名字: 值 }：名字不認得的、值看不懂的都拿掉
const table = (v, keys, fix) => Object.fromEntries(keys.filter(k => v && typeof v === 'object' && Object.hasOwn(v, k)).map(k => [k, fix(v[k])]).filter(e => e[1] !== null));
// 每一種照比例湊滿：多的拿掉，少的從一開始就有的補。史詩以上沒有一開始就有的，用招募來的補，不夠就空著
const fill = (mine, friends = []) => T.pool.flatMap((n, i) => [...new Set([...mine, ...BASE, ...friends])].filter(id => UNITS[id].tier === i + 1).slice(0, n));
const FIVE_WAYS = [1, 2, 3];
// 招募池預設：招募池、核心夥伴、策略天賦、大型專精一起存，自己取名字。名字一樣就蓋掉舊的。永久天賦是整個帳號的，不跟著換
export const PLANS = 5;
const named = s => (typeof s === 'string' ? s.trim().slice(0, 8) : '');
export function savePlan(c, name) {
  let n = 1; // 沒取名字：第一個沒用過的號碼
  while (c.plans.some(o => o.name === `第 ${n} 組`)) n++;
  const p = { name: named(name) || `第 ${n} 組`, on: [...c.on], deck: [...c.deck], core: [...c.core], big: c.big, bond: c.bond };
  const i = c.plans.findIndex(o => o.name === p.name);
  if (i < 0 && c.plans.length >= PLANS) return false;
  c.plans = i < 0 ? [...c.plans, p] : c.plans.map((o, k) => (k === i ? p : o));
  return true;
}
export function usePlan(c, i) {
  if (!c.plans[i]) return false;
  const { on, deck, core, big, bond } = c.plans[i];
  Object.assign(c, { on: [...on], deck: [...deck], core: [...core], big, bond });
  return true;
}
export function dropPlan(c, i) {
  if (!c.plans[i]) return false;
  c.plans = c.plans.filter((_, k) => k !== i);
  return true;
}
const alike = (a, b) => [...a].sort().join() === [...b].sort().join();
export const samePlan = (c, i) => ['on', 'deck', 'core'].every(k => alike(c[k], c.plans[i][k])) && ['big', 'bond'].every(k => c[k] === c.plans[i][k]);

// 外觀：只換樣子。cost 用霧晶買；trial 通過試煉送；medal 達成成就送；deal 盟約試煉幾點通關送
export const LOOKS = {
  fire: { name: '營火', items: { amber: { name: '暖橘', paint: ['#ff9a3c', '#ffe27a'] }, azure: { name: '藍焰', cost: 6, paint: ['#4f9cff', '#c8f0ff'] }, jade: { name: '綠焰', cost: 6, paint: ['#3fc88a', '#dcffc8'] }, violet: { name: '紫焰', trial: 'once', paint: ['#a86cf0', '#f6d8ff'] }, scarlet: { name: '緋焰', deal: 7, paint: ['#ff3f6e', '#ffd0dc'] } } },
  flag: { name: '旗幟', items: { plain: { name: '素色旗', paint: ['#ffd34d', ''] }, star: { name: '星星旗', cost: 6, paint: ['#5a6fe0', 'star'] }, moon: { name: '月亮旗', cost: 6, paint: ['#4a3a8c', 'moon'] }, flame: { name: '火焰旗', trial: 'six', paint: ['#d0433c', 'flame'] }, oath: { name: '盟約旗', deal: 12, paint: ['#2f8f86', 'star'] } } },
  sky: { name: '營地背景', items: { mist: { name: '霧夜', paint: null }, dusk: { name: '黃昏', cost: 10, paint: ['#ff9a6a', '#7a3a7c'] }, dawn: { name: '清晨', cost: 10, paint: ['#ffe6b0', '#7ab4d8'] }, aurora: { name: '極光', medal: 'far20', paint: ['#4fe0b0', '#3a4fb0'] } } },
  frame: { name: '夥伴卡框', items: { plain: { name: '原本的', paint: '' }, leaf: { name: '葉子框', cost: 8, paint: '#7ad06a' }, gold: { name: '金框', cost: 12, paint: '#ffcf4d' }, frost: { name: '霜框', trial: 'heart', paint: '#a8e4ff' } } },
  enter: { name: '出場特效', items: { none: { name: '沒有', paint: null }, petals: { name: '花瓣', cost: 8, paint: ['#ffb3d0', '#ff7fa8', '#fff0f4'] }, sparks: { name: '火花', cost: 8, paint: ['#ffe27a', '#ff9a3c', '#ffffff'] }, snow: { name: '雪花', trial: 'rush', paint: ['#ffffff', '#c8f0ff', '#8fc8f0'] } } },
  glow: { name: '大招顏色', items: { own: { name: '看地區', paint: '' }, gold: { name: '金色', cost: 8, paint: '#ffd34d' }, rose: { name: '玫瑰', cost: 8, paint: '#ff7fb0' }, aqua: { name: '水藍', trial: 'crowns', paint: '#6fe0f0' } } },
  pose: { name: '勝利姿勢', items: { win: { name: '歡呼' }, skill: { name: '放招', cost: 5 }, idle: { name: '站好', cost: 5 } } },
  act: { name: '營地小動作', items: { still: { name: '站著', paint: '' }, cheer: { name: '歡呼', cost: 5, paint: 'win' }, train: { name: '練招', cost: 5, paint: 'attack' }, dizzy: { name: '頭暈', medal: 'friends', paint: 'dizzy' } } },
  title: { name: '稱號', items: { none: { name: '沒有' }, first: { name: '撥霧人', medal: 'win' }, night: { name: '守夜人', medal: 'far20' }, day: { name: '等天亮的人', medal: 'far30' }, home: { name: '同鄉會長', medal: 'region' }, crown: { name: '摘冠者', medal: 'elite' }, deal: { name: '簽約的人', deal: 5 }, brave: { name: '迎霧而上', deal: 9 }, rival: { name: '霧的對手', deal: 14 }, all: { name: '試煉之王', trial: 'all' } } },
};
export const lookOf = id => { const [k, x] = String(id).split('.'); return own(LOOKS, k) && own(LOOKS[k].items, x) ? LOOKS[k].items[x] : null; };
export const hasLook = (c, id) => { const x = lookOf(id); return Boolean(x) && (c.looks.includes(id) || (x.medal ? c.medals.includes(x.medal) : x.trial ? c.trials.includes(x.trial) : x.deal ? c.total.deal >= x.deal : !x.cost)); };
export function wearLook(c, id) { // 有了就換上，沒有就買
  const x = lookOf(id);
  if (!x) return false;
  if (!hasLook(c, id)) {
    if (!x.cost || !pay(c, x.cost)) return false;
    c.looks = [...c.looks, id];
  }
  const [k, v] = id.split('.');
  c.wear = { ...c.wear, [k]: v };
  return true;
}
// 寶物跟誰搭：pacts 盟約、who 夥伴（圖鑑用）
export const FITS = {
  leakcloud: [['bythos'], ['sepia', 'nebula', 'pagura', 'pelagos', 'kanaf']], popcorn: [['fist'], ['saltatrix', 'fennec', 'cerbera', 'moira']], emptychair: [[], ['sagitta', 'barona', 'domina']],
  sleepbag: [[], ['picus', 'felis', 'luciola']], pot: [['guard', 'fist'], ['turris', 'chelonia', 'ovis']], nightlight: [['guard'], ['opuntia', 'cochlea', 'turris']], rod: [['air'], ['sagitta', 'tintinna', 'signa']],
  photo: [[], []], doorstep: [['guard'], ['chelonia', 'turris']], clock: [['aid', 'mend'], ['cyanea', 'domina', 'ultima', 'aquila']], crown: [[], ['lamna', 'barona', 'sagitta']], piggy: [[], ['saltatrix', 'lacerta']],
  matchbox: [['serusha', 'burn', 'tartaro'], ['vipera', 'lychnis', 'domina', 'resona']], snack: [[], ['saltatrix']], roadblock: [['hold'], ['ovis', 'tetra']], sticker: [[], []],
  whistle: [['bythos'], ['marea', 'tetra']], magnet: [['fist'], ['saltatrix', 'fennec', 'volta', 'cerbera']], hourglass: [['mend', 'hold'], ['cyanea', 'agna']], tea: [['guard'], ['chelonia', 'turris', 'charon']],
  badge: [['nemora', 'serusha', 'bythos', 'shamayim', 'tartaro'], []], drum: [['tartaro', 'burn', 'fist'], []], flyer: [[], []], clover: [[], []], atlas: [[], []], coupon: [[], ['vulpina']], bag: [[], []], diary: [[], []], pill: [[], []],
  pass: [['nemora', 'serusha', 'bythos', 'shamayim', 'tartaro'], []], butterfly: [['guard', 'fist'], ['chelonia', 'turris', 'moira']], door: [[], ['marea', 'charon']], copier: [[], []], crystal: [[], ['aster', 'sirocco']],
  candle: [[], ['sagitta', 'saltatrix', 'volta']], bus: [['guard', 'hold'], ['chelonia', 'turris', 'ultima']], wish: [[], ['mimis', 'grus']],
};
export const loadout = c => ({ talents: [...c.on], goods: c.goods.filter(id => !c.out.includes(id)), out: c.out.filter(id => STOCK.includes(id)), pool: [...c.deck], core: [...c.core], crew: passed(c, 3) ? 1 : 0, perm: { ...c.perm }, big: c.big, bond: c.bond, ways: { ...c.ways } });
const pay = (c, n) => c.dust >= n && ((c.dust -= n), true);
export const depth = (c, i) => TREE[i].nodes.filter(id => c.tree.includes(id)).length; // 這條路線開到第幾個
export function openNode(c, i) { // 開這條路線的下一個
  const n = depth(c, i);
  if ((TREE[i].need && !passed(c, TREE[i].need)) || n >= TREE[i].nodes.length || !pay(c, costOf(n))) return false;
  c.tree = [...c.tree, TREE[i].nodes[n]];
  c.back = 0;
  return choose(c, TREE[i].nodes[n]);
}
export function choose(c, id) { // 這條路線改帶這一個
  if (!c.tree.includes(id)) return false;
  c.on = TREE.flatMap(r => (r.nodes.includes(id) ? id : r.nodes.filter(x => c.on.includes(x))));
  return true;
}
export function resetPath(c, i) { // 重來：這條路線花的霧晶全部拿回來
  const n = depth(c, i);
  if (!n) return false;
  c.dust += TREE[i].nodes.slice(0, n).reduce((sum, _, k) => sum + costOf(k), 0);
  for (const k of ['tree', 'on']) c[k] = c[k].filter(id => !TREE[i].nodes.includes(id));
  return true;
}
export function buyGood(c, id) {
  if (!GOODS.includes(id) || c.goods.includes(id) || !pay(c, RELICS[id].cost)) return false;
  c.goods = [...c.goods, id];
  return true;
}
// 寶箱候選池：Boss 的寶箱會開到的寶物。解鎖了就在裡面，out 是玩家移出去的。
// 不能比一開始的 12 件少：不然只留最強的幾件，每一場都開得到一樣的
export const inPool = (c, id) => (STOCK.includes(id) || c.goods.includes(id)) && !c.out.includes(id);
export const poolOf = c => Object.keys(RELICS).filter(id => inPool(c, id));
export function togglePool(c, id) { // 加入、移出都不用錢，下一場開始有用
  if (c.out.includes(id)) c.out = c.out.filter(x => x !== id);
  else if (!inPool(c, id) || poolOf(c).length <= STOCK.length) return false;
  else c.out = [...c.out, id];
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
export const canSpend = c => inBranch().some(id => !nodeWhy(c, id)) || TREE.some((r, i) => (!r.need || passed(c, r.need)) && depth(c, i) < r.nodes.length && c.dust >= costOf(depth(c, i))) || GOODS.some(id => !c.goods.includes(id) && c.dust >= RELICS[id].cost);
