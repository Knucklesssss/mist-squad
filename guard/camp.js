// 營地：一輪打完還會留著的東西（霧晶、天賦、買過的東西、招募來的夥伴、戰績）。不碰畫面，Node 也能跑。
// 只多給選擇，不加攻擊和血：以後跟朋友一起玩，先玩的人才不會比較強
import { BASE, BOSSES, ELITES, FIVES, FOES, IDS, NEW, PACTS, RARITY, RELICS, T, UNITS, rarityOf, renamed } from './sim.js?v=6d97534b';
export { BASE };

export const TALENTS = {
  market: { name: '早市', text: '每一波第一次「換一批」不用錢' },
  friend: { name: '老朋友', text: '開局先送你一個夥伴，三選一' },
  hike: { name: '搭便車', text: '提早升級營地，金幣只要一半' },
  spare: { name: '備用帳篷', text: '每打贏一隻 Boss，補回 1 顆心' },
  pocket: { name: '大口袋', text: 'Boss 的寶箱從三選一變成四選一' },
  early: { name: '早熟的星', text: '第一隻 Boss 就掉星核（讓三星夥伴變閃耀）' },
  vow: { name: '立約', text: '開局選一種附加盟約，本場一直多算一種，也比較常遇到那種夥伴' },
  learn: { name: '旁通', text: '閃耀的夥伴可以改放別的地區的大招' },
  scout: { name: '斥候', text: '一直看得到後面兩波有什麼怪' },
  troop: { name: '點兵', text: '開局先選一個地區，再從那裡三選一，送你一個夥伴' },
  pack: { name: '行囊', text: `開局二選一：${T.pack} 金幣，或一件隨機寶物` },
  bulk: { name: '大批發', text: '每一波前兩次「換一批」不用錢，但第一個夥伴貴 1 金幣' },
  guest: { name: '客座', text: '開局從名單外的夥伴三選一，本場也會遇到他（還沒招募到的也行）' },
  aim: { name: '指點', text: '第一個閃耀的夥伴，大招往兩個方向選一個練' },
  ticket: { name: '補給券', text: '每次停在補給站，第一樣東西免費' },
  brief: { name: '情報網', text: '一開始就看得到每一隻 Boss 和菁英怪什麼時候來、有什麼本事' },
};
// 天賦樹：三條路線，一條從上往下開。開過的都能選，一條路線一次帶一個：開越多選擇越多，不是越強（全部一起用，通關率會多一成以上）。
// 要加新的，往路線後面接，或多一條路線，舊存檔不用改
export const TREE = [
  { name: '行軍準備', text: '開局和招募多一點選擇', color: '#e8a03a', nodes: ['friend', 'market', 'hike', 'troop', 'pack', 'bulk'] },
  { name: '夥伴研究', text: '盟約和大招多一點變化', color: '#b07cf0', nodes: ['early', 'vow', 'learn', 'guest', 'aim'] },
  { name: '後勤補給', text: '補心、偵查、挑寶物', color: '#4fb8a0', nodes: ['spare', 'scout', 'pocket', 'ticket', 'brief'] },
];
export const COST = [5, 8, 12, 15]; // 一條路線第 1、2、3 個要幾霧晶（再往下照最後一個）
export const costOf = i => COST[Math.min(i, COST.length - 1)];
const OLD_ROWS = [6, 12, 18]; // 2026-12-23 以前的天賦是一排一排開的，花掉的霧晶全部退回來
export const GOODS = Object.keys(RELICS).filter(id => RELICS[id].cost).sort((a, b) => RELICS[a].cost - RELICS[b].cost); // 要解鎖的寶物，便宜的排前面
export const STOCK = Object.keys(RELICS).filter(id => !RELICS[id].cost); // 一開始就有的寶物
export const TENTS = { // 布、門口、旗子、（星星）
  red: { name: '紅帳篷', cost: 0, paint: ['#e8637c', '#7a2c4c', '#ffd34d'] },
  blue: { name: '海藍帳篷', cost: 8, paint: ['#5a9be8', '#23407c', '#ffffff'] },
  green: { name: '森林帳篷', cost: 8, paint: ['#6cc06a', '#28553a', '#ffe27a'] },
  night: { name: '星空帳篷', cost: 15, paint: ['#6a56c8', '#1f1650', '#ffd34d', '#fff3b0'] },
};

// 招募：用霧晶抽，史詩以上（營地五級）的夥伴只有這裡會來。機率寫在畫面上，用的就是這一份
export const PULL = { cost: 8, sure: 10, high: 3 }; // 抽一次幾霧晶（第一次免費）；第幾次一定來一個史詩以上；重複的史詩以上變幾個碎片（其他的 1 個）
// 每一級稀有度：百分之幾會來、幾個碎片換一個。照這樣，第一個史詩以上大約抽 4 次，湊滿三個 15 次，全部到齊 55 次
const CHANCE = [[45, 3], [20, 3], [18, 3], [6, 6], [4, 6], [3, 6], [1.5, 9], [1.2, 9], [0.8, 9], [0.5, 12]];
export const ODDS = RARITY.map((r, i) => ({ ...r, rate: CHANCE[i][0] / 100, trade: CHANCE[i][1], high: i > 2, ids: NEW.filter(id => rarityOf(id) === r) }));
export const oddsOf = id => ODDS.find(o => o.ids.includes(id));
export const chanceOf = id => oddsOf(id).rate / oddsOf(id).ids.length;
export const hasFriend = (c, id) => !NEW.includes(id) || c.friends.includes(id);
export const pullCost = c => (c.pulls ? PULL.cost : 0);
const lacking = c => FIVES.filter(id => !c.friends.includes(id));
export const sureIn = c => (lacking(c).length ? PULL.sure - c.pity : 0); // 保底：再抽幾次，一定來一個還沒有的史詩以上。0 是都到齊了
const join = (c, id) => { // 來了一個：名單的五級有空位，就直接坐進去
  c.friends = [...c.friends, id];
  c.deck = fill(c.deck, c.friends);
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
// 名單：一輪會遇到的夥伴，每一批的人數固定，只能一個換一個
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
  five: { name: '五顆星', text: '讓一個夥伴進化成五星', dust: 10, need: 1, now: c => c.total.fives },
  pacts: { name: '盟約收集家', text: '湊成過 10 種盟約', dust: 8, need: 10, now: c => Object.keys(c.pacts).length },
  tales: { name: '好朋友', text: '看到 10 個夥伴的故事', dust: 8, need: 10, now: c => Object.values(c.pals).filter(p => p[0] >= BOND).length },
  trial: { name: '試煉合格', text: '通過 3 個營地試煉', dust: 8, need: 3, now: c => c.trials.length },
  quest: { name: '熟客', text: '做完 9 個每日委託', dust: 8, need: 9, now: c => c.total.quests },
};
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
  const had = list(s.tree, id => own(TALENTS, id));
  const tree = TREE.flatMap(r => r.nodes.filter((_, k) => r.nodes.slice(0, k + 1).every(id => had.includes(id)))); // 中間沒開的，後面也不算
  const on = list(s.on, id => tree.includes(id));
  const back = Array.isArray(s.tree) ? count(s.back, 999) : OLD_ROWS.slice(0, count(s.rows, 3)).reduce((n, x) => n + x, 0);
  const tents = ['red', ...list(s.tents, id => own(TENTS, id) && id !== 'red')];
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const pals = v => (Array.isArray(v) ? v.map(renamed) : []);
  const kept = s.pity === undefined ? FIVES.filter(id => count(obj(s.pals)[id]?.[0], 1)) : []; // 2026-12-24 以前五級的每個人都送：一起守過的留著，沒帶過的要抽
  const friends = [...new Set([...list(pals(s.friends), id => NEW.includes(id)), ...kept])];
  const mine = id => own(UNITS, id) && (!NEW.includes(id) || friends.includes(id));
  const deck = fill(pals(s.deck).filter(mine), friends);
  const goods = list(s.goods, id => GOODS.includes(id));
  const out = list(s.out, id => STOCK.includes(id) || goods.includes(id));
  const things = id => own(FOES, id) || own(BOSSES, id) || own(RELICS, id) || own(ELITES, id);
  return {
    friends, deck, shards: count(s.shards, 999), pulls: count(s.pulls, 9999), pity: count(s.pity, PULL.sure - 1),
    total: Object.fromEntries(TOTAL.map(k => [k, count(obj(s.total)[k], 999999)])),
    medals: list(s.medals, id => own(MEDALS, id)), seen: list(s.seen, things),
    log: (Array.isArray(s.log) ? s.log : []).filter(e => e && typeof e === 'object').slice(0, KEEP).map(e => ({
      key: count(e.key, 1e15), at: count(e.at, 1e15), no: count(e.no, 9999), won: e.won === true, min: count(e.min, 99999), level: Math.max(1, count(e.level, 5)), mode: typeof e.mode === 'string' ? e.mode.slice(0, 20) : '',
      team: (Array.isArray(e.team) ? e.team : []).map(u => ({ ...u, id: renamed(u?.id) })).filter(u => own(UNITS, u.id)).slice(0, 8).map(u => ({ id: u.id, star: Math.max(1, count(u.star, 3)), shine: u.shine === true, five: u.five === true })),
      perks: list(e.perks, id => own(PACTS, id)), relics: list(e.relics, id => own(RELICS, id)),
    })),
    dust: Math.min(99999, count(s.dust, 99999) + (Array.isArray(s.tree) ? 0 : back)),
    tree, on: TREE.flatMap(r => r.nodes.find(id => on.includes(id)) ?? r.nodes.filter(id => tree.includes(id)).slice(-1)),
    back, // 舊天賦退回來多少，畫面說一聲；開了新的就清掉
    plans: [0, 1, 2].map(i => plan(s.plans?.[i], tree, mine)),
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
// 名單每一批都要剛好湊滿：多的拿掉，少的從一開始就有的補。五級沒有一開始就有的，用招募來的補，不夠就空著
const fill = (mine, friends = []) => T.pool.flatMap((n, i) => [...new Set([...mine, ...BASE, ...friends])].filter(id => UNITS[id].tier === i + 1).slice(0, n));
const plan = (p, tree, mine) => (p && Array.isArray(p.on) && Array.isArray(p.deck) ? { on: TREE.flatMap(r => r.nodes.find(id => p.on.includes(id) && tree.includes(id)) ?? []), deck: fill(p.deck.filter(mine)) } : null);
// 配置：天賦和名單一起存起來，三格
export function savePlan(c, i) {
  c.plans = c.plans.map((p, k) => (k === i ? { on: [...c.on], deck: [...c.deck] } : p));
  return true;
}
export function usePlan(c, i) {
  if (!c.plans[i]) return false;
  Object.assign(c, { on: [...c.plans[i].on], deck: fill(c.plans[i].deck, c.friends) });
  return true;
}
const alike = (a, b) => [...a].sort().join() === [...b].sort().join();
export const samePlan = (c, i) => Boolean(c.plans[i]) && alike(c.on, c.plans[i].on) && alike(c.deck, fill(c.plans[i].deck, c.friends));

// 外觀：只換樣子。cost 用霧晶買；trial 通過試煉送；medal 達成成就送；deal 契約通關幾點送
export const LOOKS = {
  fire: { name: '營火', items: { amber: { name: '暖橘', paint: ['#ff9a3c', '#ffe27a'] }, azure: { name: '藍焰', cost: 6, paint: ['#4f9cff', '#c8f0ff'] }, jade: { name: '綠焰', cost: 6, paint: ['#3fc88a', '#dcffc8'] }, violet: { name: '紫焰', trial: 'once', paint: ['#a86cf0', '#f6d8ff'] } } },
  flag: { name: '旗幟', items: { plain: { name: '素色旗', paint: ['#ffd34d', ''] }, star: { name: '星星旗', cost: 6, paint: ['#5a6fe0', 'star'] }, moon: { name: '月亮旗', cost: 6, paint: ['#4a3a8c', 'moon'] }, flame: { name: '火焰旗', trial: 'six', paint: ['#d0433c', 'flame'] } } },
  sky: { name: '營地背景', items: { mist: { name: '霧夜', paint: null }, dusk: { name: '黃昏', cost: 10, paint: ['#ff9a6a', '#7a3a7c'] }, dawn: { name: '清晨', cost: 10, paint: ['#ffe6b0', '#7ab4d8'] }, aurora: { name: '極光', medal: 'far20', paint: ['#4fe0b0', '#3a4fb0'] } } },
  frame: { name: '夥伴卡框', items: { plain: { name: '原本的', paint: '' }, leaf: { name: '葉子框', cost: 8, paint: '#7ad06a' }, gold: { name: '金框', cost: 12, paint: '#ffcf4d' }, frost: { name: '霜框', trial: 'heart', paint: '#a8e4ff' } } },
  enter: { name: '出場特效', items: { none: { name: '沒有', paint: null }, petals: { name: '花瓣', cost: 8, paint: ['#ffb3d0', '#ff7fa8', '#fff0f4'] }, sparks: { name: '火花', cost: 8, paint: ['#ffe27a', '#ff9a3c', '#ffffff'] }, snow: { name: '雪花', trial: 'rush', paint: ['#ffffff', '#c8f0ff', '#8fc8f0'] } } },
  glow: { name: '大招顏色', items: { own: { name: '看地區', paint: '' }, gold: { name: '金色', cost: 8, paint: '#ffd34d' }, rose: { name: '玫瑰', cost: 8, paint: '#ff7fb0' }, aqua: { name: '水藍', trial: 'crowns', paint: '#6fe0f0' } } },
  pose: { name: '勝利姿勢', items: { win: { name: '歡呼' }, skill: { name: '放招', cost: 5 }, idle: { name: '站好', cost: 5 } } },
  act: { name: '營地小動作', items: { still: { name: '站著', paint: '' }, cheer: { name: '歡呼', cost: 5, paint: 'win' }, train: { name: '練招', cost: 5, paint: 'attack' }, dizzy: { name: '頭暈', medal: 'friends', paint: 'dizzy' } } },
  title: { name: '稱號', items: { none: { name: '沒有' }, first: { name: '撥霧人', medal: 'win' }, night: { name: '守夜人', medal: 'far20' }, day: { name: '等天亮的人', medal: 'far30' }, home: { name: '同鄉會長', medal: 'region' }, crown: { name: '摘冠者', medal: 'elite' }, deal: { name: '簽約的人', deal: 5 }, all: { name: '試煉之王', trial: 'all' } } },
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
  matchbox: [['serusha', 'burn', 'tartaro'], ['vipera', 'lychnis', 'domina']], snack: [[], ['saltatrix']], roadblock: [['hold'], ['ovis', 'tetra']], sticker: [[], []],
  whistle: [['bythos'], ['marea', 'tetra']], magnet: [['fist'], ['saltatrix', 'fennec', 'volta', 'cerbera']], hourglass: [['mend', 'hold'], ['cyanea', 'agna']], tea: [['guard'], ['chelonia', 'turris', 'charon']],
  badge: [['nemora', 'serusha', 'bythos', 'shamayim', 'tartaro'], []], drum: [['tartaro', 'burn', 'fist'], []], flyer: [[], []], clover: [[], []], atlas: [[], []], coupon: [[], ['vulpina']], bag: [[], []], diary: [[], []], pill: [[], []],
  pass: [['nemora', 'serusha', 'bythos', 'shamayim', 'tartaro'], []], butterfly: [['guard', 'fist'], ['chelonia', 'turris', 'moira']], door: [[], ['marea', 'charon']], copier: [[], []], crystal: [[], ['aster', 'sirocco']],
  candle: [[], ['sagitta', 'saltatrix', 'volta']], bus: [['guard', 'hold'], ['chelonia', 'turris', 'ultima']], wish: [[], ['mimis', 'grus']],
};
export const loadout = c => ({ talents: [...c.on], goods: c.goods.filter(id => !c.out.includes(id)), out: c.out.filter(id => STOCK.includes(id)), pool: [...c.deck] });
const pay = (c, n) => c.dust >= n && ((c.dust -= n), true);
export const depth = (c, i) => TREE[i].nodes.filter(id => c.tree.includes(id)).length; // 這條路線開到第幾個
export function openNode(c, i) { // 開這條路線的下一個
  const n = depth(c, i);
  if (n >= TREE[i].nodes.length || !pay(c, costOf(n))) return false;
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
export const canSpend = c => TREE.some((r, i) => depth(c, i) < r.nodes.length && c.dust >= costOf(depth(c, i))) || GOODS.some(id => !c.goods.includes(id) && c.dust >= RELICS[id].cost);
