// 守路版（試玩版）的規則：地圖、商店、待機區、升星、一波怪怎麼打。不碰畫面，Node 也能跑。
// 打架沒有隨機：同樣的隊伍、同樣的位置、同一波怪，結果一定一樣。
export const T = {
  gold: 10, price: 3, offers: 5, bench: 8, waves: 10, hearts: 10, bossLeak: 5,
  field: [3, 4, 5, 6, 7, 8], // 第 1～6 波最多能上場幾個，之後都是 8
  grow: [1, 2.2, 4.6], // 每顆星的攻擊和血
  foeHp: 1.47, foeAtk: 1.16, // 每一波的怪比上一波強多少
  more: 1.22, moreAtk: 1.075, // 第 10 波後（無限模式）：每一波的怪比上一波強多少
  base: 0.88, boss: 1.3, count: [6, 0.75], // 第一波幾隻、每一波多幾隻
  bossAt: [3, 6, 8, 10],
  fox: 3, maxWet: 6, fogFrom: 55, fogEnd: 100, // 打到第幾秒：霧變濃（怪越打越痛）、濃到夥伴每秒都會痛（誰也打不贏誰的時候也一定會結束）
  maxBurn: 6, burn: 0.05, // 灼燒最多幾層；每一層每秒燒掉點火的人幾成攻擊
  // 閃耀：能力多幾成；大招能量滿格多少、開場有多少、每秒多少、出手一下多少、被打一下多少、滿了最多等幾秒、兩個大招隔幾秒；打多遠、纏多久、大招威力、用血量算的時候算幾成
  shine: { n: 0.4, full: 100, start: 60, sec: 8, swing: 3, hurt: 4, wait: 8, gap: 0.8, range: 2.5, root: 1.5, hit: 0.6, hp: 0.12 },
  train: [2, 4], // 史詩以上抽不到三張一樣的，上場打仗就會升星：上場幾波變二星、再幾波變三星
  blaze: 15, // 地獄烈焰最多疊幾層
  lava: { hurt: 0.04, boss: 0.01, speed: 1.4 }, // 岩漿：每秒燒掉幾成血、燙得跑多快
  pack: 4, // 行囊（天賦）選金幣，拿幾個
  regrow: 10, // 召喚盟約的小苗倒了，幾秒後再長
  few: 3, // 招募站以外的站，賣幾張牌
  forge: { gift: 2, skill: 3, copy: 2, melt: [1, 3, 9] }, // 鍛造站：一到就送幾個素材、強化招式、補一張各要幾個、熔掉 1～3 星拿幾個
  pact: { boost: 4, flag: 2 }, // 強化一個絕技（王關獎勵）、盟約增員（盟約站）各要幾金幣
  // 盟約絕技：同一個地區湊滿 4 種，全隊一波放一次。怪離營地幾格就放、連放要隔幾秒、一直沒危險的話剩幾隻的時候收尾、最多強化幾次（一次多放一次）。後面是五個地區各自的數字，Boss 都只吃一半
  art: { near: 4, gap: 5, last: 3, most: 2, nemora: { n: 0.15, root: 4, heal: 0.5 }, serusha: { sec: 6, n: 0.06 }, bythos: { n: 0.05, back: 5 }, shamayim: { n: 0.2, stun: 2 }, tartaro: { light: 2, scare: 1.5 } },
  supply: { heal: 3, heals: 2, scout: 1, see: 3 }, // 補給站：補一顆心幾金幣、一次最多補幾顆、偵查幾金幣、看得到後面幾波
  pool: [11, 5, 4, 3], // 均衡推薦：普通、稀有、罕見、史詩以上各帶幾個。每日挑戰、約戰的名單也照這樣抽
  deck: { max: 23, least: 15, plain: 6, core: 3 }, // 本場招募池最多、最少幾名（10 名以下會一直抽到同一批，太好升三星），普通的最少幾名（前幾波大多是他們，只帶三名馬上就三星，通關率多兩成），核心夥伴最多幾名
  // 稀有度的機率：一行是一波，稀有、罕見、史詩以上各幾 %，剩下的都是普通；第 10 波以後照最後一行。這是均衡推薦的人數，帶得少就照比例少，帶得多就多，最多算到 most 名
  odds: [[15, 3, 1], [17, 4, 2], [20, 5, 3], [27, 9, 4], [27, 11, 5], [26, 13, 6], [23, 18, 8], [23, 18, 10], [22, 17, 13], [22, 17, 14]], most: [7, 6, 5],
  coreAt: [1, 2, 4, 6], // 核心夥伴：普通、稀有、罕見、史詩以上最晚第幾波一定來
  // 盟約試煉的條件：空襲增援多幾成怪、第幾秒來；菁英怪每一波多幾點護甲、出手後露出弱點幾秒、多痛幾成、飛的隔幾秒露一次；一波換幾批、寶箱多幾個選項；追擊在第幾波；
  // 紅色格子幾秒打一次、提早幾秒警告、扣幾成血、暈幾秒；一擁而上把時間縮成幾成；雙頭目各剩幾成血、第二隻幾成攻擊；人口 +1 之後，試煉 III 和第 10 波以後的怪多幾成
  hard: { raid: { since: 4, n: 0.2, from: 8 }, plate: { armor: 4, sec: 0.8, more: 0.5, every: 2.5 }, thin: { rolls: 1, more: 1 }, chase: { at: [4, 7, 9] }, omen: { every: 8, warn: 2, hurt: 0.45, stun: 1.5 }, rush: { from: 0.3, gap: 0.6 }, twin: { hp: 0.65, atk: 0.7 }, crowd: { more: 0.1 }, tough: [0.05, 0.13, 0.17] }, // tough：盟約試煉三階的怪多幾成血
  // 頭目出招：先站著準備幾秒，畫面標出會打到誰；準備到第幾秒，控制的夥伴才動手打斷（先讓人看清楚），一個人幾秒打斷一次；打斷之後露出弱點幾秒、多痛幾成
  cast: { time: 2, look: 0.9, rest: 10, sec: 4, more: 0.5 },
  // 一般怪的招牌動作，都從第幾波開始。快跑怪衝鋒：每幾隻有一隻會、隔幾格開始、蹲幾秒、一秒衝幾格、撞人是幾倍攻擊、撞到擋得住 2 隻以上的夥伴，自己暈幾秒
  ram: { since: 4, per: 2, near: 2.6, wait: 0.8, speed: 5, hurt: 2.5, dizzy: 2 },
  link: { since: 4, per: 4, near: 1.6, n: 0.5, most: 3 }, // 厚血怪護盾連線：每幾隻有一隻帶盾、罩多遠、少痛幾成、最多罩幾隻
  five: { cost: 2, most: 3, near: 1.5 }, // 五星：要幾顆星核；接力最多給最近的幾個人、多近
  // 永久天賦：升到第幾級要幾霧晶；連線節點第 1、2 級要同一條分支先投入幾級。max 是最高幾級，n 是一級多少
  perm: {
    cost: [5, 8, 12, 16, 20], gate: [5, 10],
    atk: { max: 5, n: 0.01 }, hp: { max: 5, n: 0.02 }, gold: { max: 3, n: 1 }, drill: { max: 2, n: 1 },
    charge: { max: 5, n: 0.01 }, pact: { max: 5, n: 0.01 }, last: { max: 3, n: 0.05 }, shine: { max: 2, n: 10 },
    heal: { max: 4, n: 0.02 }, guard: { max: 5, n: 0.01 }, calm: { max: 5, n: 0.02 }, aid: { max: 2, n: 0.1, at: 0.3 },
  },
  // 大型專精：先制多幾成攻擊；盟約選的那一個多幾成、其他核心盟約少幾成；緊急後送在血剩幾成的時候給幾成血的護盾、撐幾秒。heal 是全隊受到的治療
  big: { rush: { atk: 0.08, heal: -0.06 }, pact: { more: 0.12, less: -0.06 }, rescue: { at: 0.2, ward: 0.1, sec: 5, heal: -0.05 } },
  eliteAt: [5, 7, 9], elite: { hp: 5, atk: 1.4, speed: 0.8, leak: 2, gold: 3, near: 1.6 }, // 菁英怪：第幾波、比普通的強幾倍、漏掉扣幾顆心、打贏給幾金幣
  // 加碼：沒有 Boss 的波，開打前可以多引幾隻特別強的怪。第 1、2、3 隻的血各是普通的幾倍（其他跟菁英怪一樣）、第幾秒來、下一隻隔幾秒；漏掉一隻扣幾顆心；一隻都沒漏的話一隻給幾金幣、累積幾隻開一個寶箱
  bet: { hp: [4, 8, 14], from: 3, late: 2, leak: 1, gold: 2, chest: 3 },
  sand: 0.5, surge: { every: 7, time: 0.5, speed: 2.6, warn: 2 }, // 流沙剩幾成速度；水流多久一次、沖多久、多快、提早幾秒警告
  bog: 0.7, // 濕地剩幾成速度（走進每一格還會淋濕 1）
  vent: { every: 8, warn: 2, hurt: 0.3, foe: 0.25, boss: 0.04 }, // 噴口：幾秒噴一次、提早幾秒警告、站在上面的夥伴掉幾成血、走過的怪和 Boss 掉幾成
  lane: { every: 8, warn: 2, hurt: 0.3 }, // 王庭三門的 Boss：幾秒打一整條路、提早幾秒亮出來、那條路上的夥伴掉幾成血
};
export const DT = 1 / 20;
// 永久天賦和大型專精換算成一場的加成。什麼都沒有就全部是 0，打起來跟沒有這個系統一樣
export function boonOf({ perm = {}, big = null, bond = null } = {}) {
  const b = Object.fromEntries(Object.entries(T.perm).filter(([, p]) => p.n).map(([id, p]) => [id, (perm[id] ?? 0) * p.n]));
  b.heal += T.big[big]?.heal ?? 0;
  return { ...b, big, bond };
}
const NONE = boonOf();
// 亂數：記得現在走到哪，讀回來會接著同一串。重新整理也換不到別的牌
export function dice(seed) {
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), s | 1);
    x = (x + Math.imul(x ^ (x >>> 7), x | 61)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(next, { at: () => s });
}

// 地圖 ------------------------------------------------------------------
// = 路（放擋路的夥伴）　v 噴口（也是路，站得了人）　H 高台（放遠攻和幫忙的夥伴）　~ 流沙、^ 岩漿、w 濕地、# 橋（怪走得過，夥伴不能站）　@ 營地　A B C 霧的入口
export const COLS = 11;
export const ROWS = 5;
export const cellAt = (x, y) => y * COLS + x;
export const xy = c => [c % COLS, Math.floor(c / COLS)];
const line = pts => pts.slice(1).flatMap(([x1, y1], i) => {
  const [x0, y0] = pts[i];
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: n }, (_, k) => [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
});
// turns：每條路的轉彎點，從霧的入口到營地
export function build(m) {
  const routes = m.turns.map((pts, i) => {
    const path = [...line(pts), pts.at(-1)];
    const at = path.map(([x, y]) => m.rows[y][x]);
    return { name: (m.turns.length > 2 ? ['上路', '中路', '下路'] : ['上路', '下路'])[i], path, at, step: new Map(path.map(([x, y], k) => [cellAt(x, y), k])), bridge: [at.indexOf('#'), at.lastIndexOf('#')] };
  });
  return { look: m.id, ...m, routes, vents: [...m.rows.join('')].flatMap((ch, c) => (ch === 'v' ? [c] : [])) };
}
// look：借哪個地區的地形和音樂；surge：會來水流；gates：Boss 會打整條路；more：怪多幾倍（比較好守的圖）。waves 重複的兩張是同一段路，每場抽一張（drawMaps），原本的排前面
export const MAPS = [
  { id: 'nemora', name: '涅莫拉', waves: [1, 2, 3], trick: null,
    rows: ['..HH..HHH..', '..HH..====A', '@======HHH.', '..HH======B', '..HH..HHH..'],
    turns: [[[10, 1], [6, 1], [6, 2], [0, 2]], [[10, 3], [4, 3], [4, 2], [0, 2]]] },
  { id: 'serusha', name: '瑟魯沙', waves: [4, 5, 6], trick: { name: '流沙', text: '怪走進流沙會慢一半，夥伴不能站。把高台的夥伴圍在旁邊，可以多打好幾下' },
    rows: ['..HHHHHH...', '..H=~~~===A', '@===HHHH...', '..H===~~==B', '..HHHHHH...'],
    turns: [[[10, 1], [3, 1], [3, 2], [0, 2]], [[10, 3], [3, 3], [3, 2], [0, 2]]] },
  { id: 'bythos', name: '布托斯', waves: [7, 8], surge: true, trick: { name: '水流', text: `每 ${T.surge.every} 秒一陣水流，把走路的怪往營地沖。被擋住的怪沖不動，擋路的要夠多` },
    rows: ['.H.=======A', '.H.=HHHHH..', '@=====HHH..', '.H..H=HHH..', '.H..H=====B'],
    turns: [[[10, 0], [3, 0], [3, 2], [0, 2]], [[10, 4], [5, 4], [5, 2], [0, 2]]] },
  { id: 'shamayim', name: '夏瑪因', waves: [9, 10], trick: { name: '斷橋', text: '走過一半的怪，橋就斷了，後面走路的怪全部改走另一條路。兩邊都要有人' },
    rows: ['.=====##==A', '.=HHHH.HHH.', '@=HHH...HH.', '.=HHHH.HHH.', '.=====##==B'],
    turns: [[[10, 0], [1, 0], [1, 2], [0, 2]], [[10, 4], [1, 4], [1, 2], [0, 2]]] },
  { id: 'tartaro', name: '塔塔羅', waves: [11, 12, 13], trick: { name: '岩漿', text: `怪踩到岩漿會一直掉血，但也燙得跑快 ${Math.round((T.lava.speed - 1) * 100)}%。夥伴不能站，把擋路的放在岩漿後面` },
    rows: ['.HHHHHHH...', '.H=====^==A', '@==HHHHH...', '.=HH=^====B', '.====HHH...'],
    turns: [[[10, 1], [2, 1], [2, 2], [0, 2]], [[10, 3], [4, 3], [4, 4], [1, 4], [1, 2], [0, 2]]] },
  { id: 'outpost', name: '霧晶前哨', look: 'nemora', waves: [1, 2, 3], more: 1.2, trick: null,
    rows: ['...HHHHHH..', '..HHHH====A', '@===HH=HH..', '..H====HH..', '..HHHHHH...'],
    turns: [[[10, 1], [6, 1], [6, 3], [3, 3], [3, 2], [0, 2]]] },
  { id: 'forge', name: '熔爐長廊', look: 'tartaro', waves: [4, 5, 6], trick: { name: '噴口', text: `上路短，中間有噴口：每 ${T.vent.every} 秒噴一次火，噴之前會冒煙 ${T.vent.warn} 秒。站在上面的夥伴掉 ${T.vent.hurt * 100}% 的血，走過的怪也會燙到。下路繞遠，沒有噴口` },
    rows: ['..HHHHHH...', '.H==vvv===A', '@==HHHH=H..', '..=HHHH=H..', '..======...'],
    turns: [[[10, 1], [2, 1], [2, 2], [0, 2]], [[10, 1], [7, 1], [7, 4], [2, 4], [2, 2], [0, 2]]] },
  { id: 'marsh', name: '回聲濕地', look: 'bythos', waves: [7, 8], more: 1.2, surge: true, trick: { name: '濕地', text: `下路有一段濕地：怪走得慢，每走一格就淋濕 1，夥伴不能站。還會漲潮，每 ${T.surge.every} 秒把走路的怪往營地沖` },
    rows: ['..HHH=====A', '..HHH=HHHH.', '@=====HHH..', '.HH=HHHHH..', '.HH=wwww==B'],
    turns: [[[10, 0], [5, 0], [5, 2], [0, 2]], [[10, 4], [3, 4], [3, 2], [0, 2]]] },
  { id: 'gates', name: '王庭三門', look: 'shamayim', waves: [9, 10], gates: true, trick: { name: '三條路', text: `三條路在營地前面會合。Boss 每 ${T.lane.every} 秒打一整條路：先亮出哪一條，${T.lane.warn} 秒後打，那條路上的夥伴掉 ${T.lane.hurt * 100}% 的血。會合的地方每次都會打到` },
    rows: ['...=======A', '.HH=HHHHH..', '@=========C', '.HH=HHHHH..', '...=======B'],
    turns: [[[10, 0], [3, 0], [3, 2], [0, 2]], [[10, 2], [0, 2]], [[10, 4], [3, 4], [3, 2], [0, 2]]] },
].map(build);
// 第 10 波後五張地圖輪流，先去塔塔羅。一張三波，最後一波是 Boss
const FAR = ['tartaro', 'nemora', 'serusha', 'bythos', 'shamayim'].map(id => MAPS.find(m => m.id === id));
export const mapAt = no => (no > T.waves ? FAR[Math.floor((no - T.waves - 1) / 3) % FAR.length] : MAPS.find(m => m.waves.includes(no)) ?? MAPS[0]); // 沒抽過地圖的一場：原本的四張
export const mapOf = (w, no) => MAPS.find(m => m.id === w?.map) ?? mapAt(no); // 這一波在哪張打。w 是那一波，no 是第幾波
export const mapNow = run => mapOf(run.wave, run.no);
const LEGS = [1, 4, 7, 9].map(no => MAPS.filter(m => m.waves.includes(no))); // 四段路，各兩張
export function drawMaps(seed, first = false) { // 這一場走哪四張：同一個種子永遠一樣。first：第一次玩，從只有一條路的霧晶前哨開始
  const rng = dice(seed * 29 + 11);
  return LEGS.map((two, i) => (pickOne(first && !i ? two.slice(1) : two, rng)).id);
}
export const spotAt = (c, map) => ({ '=': 'road', v: 'road', H: 'high' })[map.rows[Math.floor(c / COLS)]?.[c % COLS]] ?? null;
export const isPath = (x, y, map) => '=v~^w#@ABC'.includes(map.rows[y]?.[x] ?? '.');
export function posOf(map, route, pos) {
  const p = map.routes[route].path;
  const i = Math.max(0, Math.min(p.length - 2, Math.floor(pos)));
  const k = Math.min(1, Math.max(0, pos - i));
  return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k];
}
const near = (ax, ay, bx, by, r) => (ax - bx) ** 2 + (ay - by) ** 2 <= r * r + 1e-6;
// 站在 c 打得到哪些路
export const reach = (c, r) => Array.from({ length: COLS * ROWS }, (_, i) => i).filter(i => {
  const [[ax, ay], [bx, by]] = [xy(c), xy(i)];
  return near(ax, ay, bx, by, r);
});

// 夥伴 ------------------------------------------------------------------

// 核心盟約＝地區，場上 2 種、4 種各強一級。ult：沒有專屬大招的夥伴，閃耀之後放地區的大招；k 是打幾倍痛
// grow：人數和層數不能多一成，盟約強度（k）就加在別的地方，這裡是說明
const per = n => `${Math.round(n * 1000) / 10}%`;
const hotter = k => `灼燒${k < 0 ? '少' : '多'}痛 ${per(Math.abs(k))}`;
export const REGIONS = {
  nemora: { name: '涅莫拉', color: '#5fae48', n: [1, 3], grow: k => `站起來的時候有 ${per(0.5 * (1 + k))} 的血`, go: ['會站起來', '有大樹海'], art: { name: '大樹海', text: `全場的怪纏住 ${T.art.nemora.root} 秒，吸走 ${per(T.art.nemora.n)} 的血；全隊補 ${per(T.art.nemora.heal)}，倒下的站起來`, team: f => { for (const m of f.friends) wake(f, m) || mendBy(f, m, m.max * T.art.nemora.heal, m); }, each: (f, o) => { o.root = Math.max(o.root, half(o, T.art.nemora.root)); hurtFoe(f, o, half(o, o.max * T.art.nemora.n), f.camp, 'art', true); } }, text: n => `先倒下的 ${n} 個夥伴，馬上用一半的血站起來`, ult: { name: '巨藤', k: 1.5, text: '身邊的怪全部纏在原地，打一下重的', each: (f, o) => { o.root = T.shine.root * (o.boss ? 0.5 : 1); } } },
  serusha: { name: '瑟魯沙', color: '#d98b3a', n: [1, 2], grow: hotter, go: ['點燃', '有大烈日'], art: { name: '大烈日', text: `全場的怪灼燒疊滿；${T.art.serusha.sec} 秒內走路慢一半，每秒燒掉 ${per(T.art.serusha.n)} 的血`, team: f => { f.on.sun = T.art.serusha.sec; }, each: (f, o, u) => { light(f, o, f.hot, u); drag(o, 0.5, T.art.serusha.sec); } }, note: `每層每秒燒掉點火的人 ${T.burn * 100}% 攻擊，不怕硬，不會熄`, text: n => `打中怪就點燃 ${n} 層灼燒，一直燒血，最多 ${T.maxBurn} 層`, ult: { name: '烈日', k: 1, text: '身邊的怪全部多 3 層灼燒', each: (f, o, u) => { light(f, o, 3, u); } } },
  bythos: { name: '布托斯', color: '#4f86d8', n: [1, 3], grow: k => `每一層淋濕多痛 ${per(0.08 * (1 + k))}`, go: ['讓怪淋濕', '有大漲潮'], art: { name: '大漲潮', text: `全場的怪沖回 ${T.art.bythos.back} 格，掉 ${per(T.art.bythos.n)} 的血，淋濕疊滿`, each: (f, o, u) => { shove(f, o, T.art.bythos.back, u, T.art.bythos.back / 2); wet(f, o, f.wetMax, u); hurtFoe(f, o, half(o, o.max * T.art.bythos.n), f.camp, 'art', true); } }, text: n => `敵人一進場就淋濕 ${n}`, ult: { name: '漲潮', k: 1, text: '身邊的怪全部淋濕 3，3 秒內走路慢一半', each: (f, o, u) => { wet(f, o, 3, u); drag(o, 0.5, 3); } } },
  shamayim: { name: '夏瑪因', color: '#8fb4ff', n: [1, 3], grow: k => (k < 0 ? `棉被擋下的傷害，還是會痛 ${per(-k)}` : `棉被擋下的傷害，${per(k)} 變成補血`), go: ['蓋棉被', '有大雷雲'], art: { name: '大雷雲', text: `劈全場的怪，各掉 ${per(T.art.shamayim.n)} 的血，暈 ${T.art.shamayim.stun} 秒`, each: (f, o) => { stop(o, T.art.shamayim.stun); hurtFoe(f, o, half(o, o.max * T.art.shamayim.n), f.camp, 'art', true); } }, text: n => `開場：全部夥伴蓋上 ${n} 層棉被`, ult: { name: '雷雲', k: 3, text: '劈身邊全部的怪，很痛' } },
  tartaro: { name: '塔塔羅', color: '#cf3f6c', n: [0.04, 0.07], go: ['疊地獄烈焰', '有大煉獄'], art: { name: '大煉獄', text: `地獄烈焰疊滿；全場的怪點燃 ${T.art.tartaro.light} 層，嚇得往回跑 ${T.art.tartaro.scare} 秒`, team: (f, u) => { stoke(f, T.blaze, u); }, each: (f, o, u) => { light(f, o, T.art.tartaro.light, u); o.scare = half(o, T.art.tartaro.scare); } }, text: n => `怪倒下就疊 1 層地獄烈焰，燒著倒下疊 2 層（最多 ${T.blaze}）：每層讓灼燒和塔塔羅的夥伴多痛 ${per(n)}`, saw: k => `烈焰多打 ${Math.round(k)}`, ult: { name: '煉獄', k: 1, text: '身邊的怪身上的火多一倍，沒著火的點 2 層', each: (f, o, u) => { light(f, o, Math.max(2, o.burn), u); } } },
};
// 附加盟約＝打法，湊 2 種就有。n：平常、強化過
export const SIDES = {
  burn: { name: '燃燒', color: '#e8623a', n: [3, 6], grow: hotter, go: ['會點火'], text: n => `燃燒的夥伴打中就點燃 1 層；灼燒最多疊到 ${T.maxBurn + n} 層`, saw: k => `多點 ${k} 層火` },
  hold: { name: '控制', color: '#a072e8', n: [0.15, 0.3], go: ['會拖慢'], note: `不用湊成也有用：頭目準備出招的時候，打得到牠的控制夥伴會去打斷，每人 ${T.cast.rest} 秒一次`, text: n => `控制的夥伴打中就拖慢 30%；拖慢、纏住、睡著、暈住的怪多痛 ${per(n)}`, saw: k => `多打 ${Math.round(k)}` },
  mend: { name: '治療', color: '#4fc08a', n: [0.015, 0.03], go: ['全隊補血'], text: n => `全部夥伴每秒補 ${per(n)} 的血`, saw: k => `補了 ${Math.round(k)} 血` },
  call: { name: '召喚', color: '#d8a838', n: [0.5, 1], go: ['長小苗擋路'], text: n => `營地前面長一朵小苗擋路，血是最厚的夥伴的 ${per(n)}，倒了 ${T.regrow} 秒後再長`, saw: k => `長了 ${k} 朵小苗` },
  guard: { name: '護衛', color: '#6f9cc8', n: [0.15, 0.3], go: ['擋路少受傷'], text: n => `擋路的夥伴少受 ${per(n)} 傷害`, saw: k => `少痛 ${Math.round(k)}` },
  air: { name: '對空', color: '#58b4e0', n: [0.4, 0.8], go: ['打飛的更痛'], text: n => `全部夥伴打會飛的怪，多痛 ${per(n)}`, saw: k => `多打 ${Math.round(k)}` },
  fist: { name: '近戰', color: '#d06a4a', n: [0.12, 0.24], go: ['擋越多越痛'], text: n => `近戰的夥伴每擋住 1 隻怪，打人多痛 ${per(n)}`, saw: k => `多打 ${Math.round(k)}` },
  aid: { name: '支援', color: '#e08ac0', n: [0.15, 0.3], go: ['招式轉得快'], text: n => `全部夥伴的招式和大招能量，轉得快 ${per(n)}`, saw: k => `省下 ${Math.round(k)} 秒` },
};
export const PACTS = { ...REGIONS, ...SIDES };
export const needOf = id => (Object.hasOwn(REGIONS, id) ? [2, 4] : [2]); // 場上要幾種不一樣的夥伴

const half = (o, n) => (o.boss ? n / 2 : n); // Boss 只吃一半

const RAMP = 12; // 琵可最多疊幾下
const biteAt = s => (25 + 10 * s) / 100; // 拉姆娜：血低於幾成就吃得掉
const road = (name, region, tier, atk, hp, every, block, shout, text) => ({ name, region, tier, spot: 'road', atk, hp, every, block, range: 1.1, shout, text });
const high = (name, region, tier, atk, hp, every, range, shout, text, magic = false) => ({ name, region, tier, spot: 'high', atk, hp, every, block: 0, range, shout, text, magic });
export const UNITS = {
  mycena: road('米瑟娜', 'nemora', 1, 10, 130, 1.2, 2, '長出小苗', s => `每 5 秒：旁邊的空路種一朵小苗幫忙擋，有她一半的血，最多 ${s} 朵。自己倒下也會留一朵`),
  felis: road('菲莉絲', 'nemora', 1, 12, 90, 0.7, 1, '連抓', s => `會飛的也抓得到。每第 3 下：身邊的敵人全部抓 ${1 + 0.5 * s} 倍痛`),
  opuntia: road('歐潘蒂', 'serusha', 1, 8, 170, 1.3, 2, '反刺', s => `被打時：擋住的敵人全部被刺，痛她最多血量的 ${6 + 3 * s}%`),
  lacerta: road('拉瑟妲', 'serusha', 1, 17, 115, 1.1, 1, '撿金幣', s => `在場上打完一波：多拿 ${1 + s} 金幣`),
  sepia: high('賽琵亞', 'bythos', 1, 9, 50, 1.1, 2.3, '噴墨', s => `打中就淋濕 ${s}`),
  agna: high('艾格妮', 'shamayim', 1, 6, 50, 1.5, 2.3, '蓋棉被', s => `每 5 秒：幫範圍內血最少的夥伴蓋 ${s} 層棉被`),
  liana: high('莉安娜', 'nemora', 1, 11, 50, 1.3, 2.3, '纏住', s => `打中的敵人走路慢一半，${1 + 0.5 * s} 秒`),
  vulpina: road('芙碧娜', 'serusha', 1, 16, 110, 0.9, 1, '挖寶', s => `每買一個夥伴：自己永久 +${s} 攻 +${8 * s} 血（一波 ${T.fox} 次）`),
  tetra: road('黛朵拉', 'bythos', 1, 7, 190, 1.5, 3, '噴水推開', s => `每 6 秒：把擋住的敵人推回 ${s} 格，打 ${20 * s}`),
  tintinna: high('汀汀娜', 'shamayim', 1, 10, 50, 1.2, 1.5, '鈴聲加速', s => `旁邊的夥伴出手快 ${35 + 15 * s}%`),
  nebula: high('妮布菈', 'shamayim', 1, 10, 60, 1.5, 2.3, '下雨', s => `每 4 秒：範圍內的敵人全部淋濕 ${s}`, true),
  luciola: high('露希歐', 'nemora', 2, 14, 50, 0.9, 2.3, '越打越亮', s => `範圍內每倒下一隻敵人：攻擊 +${2 * s}（本波）`),
  cyanea: high('希安娜', 'bythos', 2, 0, 60, 2, 2.3, '補血', s => `每 2 秒：幫範圍內血最少的 2 個夥伴各補 ${36 * s} 血`),
  lamna: road('拉姆娜', 'bythos', 2, 30, 190, 1.2, 1, '一口吃掉', s => `每 3 秒：咬血最少的怪，低於 ${25 + 10 * s}% 直接吃掉，補 ${50 * s} 血（菁英怪和 Boss 吃不掉）`),
  saltatrix: road('莎塔翠', 'serusha', 2, 15, 170, 1, 2, '旋風斬', s => `一次打身邊全部敵人；每剩 1 金幣，攻擊 +${2 * s}`),
  volta: high('沃爾塔', 'shamayim', 2, 17, 50, 1.4, 2.3, '連鎖閃電', s => `一次電 ${2 + s} 個敵人`, true),
  kanaf: high('卡娜芙', 'shamayim', 3, 18, 80, 1.2, 2.3, '落雷', s => `每 5 秒：劈範圍內全部淋濕的敵人 ${70 * s}`, true),
  sagitta: high('薩吉塔', 'nemora', 3, 30, 70, 1.15, 3.7, '射飛鳥', () => '射得最遠；打會飛的敵人兩倍痛'),
  aster: high('雅絲黛', 'serusha', 3, 24, 70, 1.3, 2.3, '星光祝福', s => `開打前：旁邊的夥伴永久 +${2 * s} 攻 +${12 * s} 血`, true),
  pelagos: high('佩菈歌', 'bythos', 3, 20, 80, 1.3, 2.3, '人魚歌聲', s => `範圍內的敵人一直慢 ${15 + 10 * s}%，每 3 秒淋濕 1`, true),
  // 要招募才會來的
  picus: high('琵可', 'nemora', 1, 9, 50, 0.8, 2.3, '越敲越痛', s => `一直敲同一隻：每一下比上一下多 ${s} 傷害，最多多 ${RAMP * s}`),
  pagura: road('帕古菈', 'bythos', 1, 8, 140, 1.2, 2, '潑水', s => `被打時：潑水，打他的怪淋濕 ${s}`),
  cochlea: road('可蕾雅', 'nemora', 1, 9, 165, 1.3, 2, '躲進屋子', s => `血剩一半時：躲 ${2 + s} 秒，不會痛，還補回 40% 血（一波一次）`),
  vipera: high('薇佩拉', 'serusha', 1, 13, 50, 1.1, 2.3, '吐火', s => `打中就點燃 ${s} 層灼燒，沒湊到盟約也會點`),
  grus: high('葛露絲', 'shamayim', 1, 11, 50, 1.2, 2.3, '快快快', s => `範圍內的夥伴：「每幾秒一次」的招式快 ${30 + 20 * s}%`),
  melissa: high('梅莉莎', 'nemora', 2, 15, 60, 1.4, 2.3, '放蜜蜂', s => `每 4 秒多一隻蜜蜂，最多 ${2 + s} 隻：不管多遠，一直叮最前面的怪`),
  fennec: high('芬妮克', 'serusha', 2, 19, 60, 1.4, 2.3, '炸開', s => `丟的火藥會炸開：旁邊的怪也受到 ${50 + 10 * s}% 傷害`),
  ursa: road('烏爾莎', 'shamayim', 2, 18, 210, 1.3, 2, '敲鼓', s => `每 5 秒：自己和旁邊的夥伴，下一下打 ${1.5 + 0.5 * s} 倍痛`),
  ovis: road('奧薇絲', 'shamayim', 3, 20, 270, 1.2, 3, '數羊', s => `每 5 秒：身邊走路的怪全部睡著 ${1.5 + 0.5 * s} 秒（Boss 一半），擋不下的也會停。睡著的怪多痛 ${20 + 10 * s}%`),
  chelonia: road('凱蘿妮', 'bythos', 3, 22, 380, 1.4, 3, '我來擋', s => `旁邊的夥伴少受 ${30 + 10 * s}% 傷害，其中一半換他來痛`),
  // 塔塔羅：地獄來的，全部是人形。湊在一起疊「地獄烈焰」
  orthra: road('歐絲拉', 'tartaro', 1, 15, 140, 0.8, 1, '追火', s => `打中沒著火的怪，點燃 1 層；打著火的怪，多痛 ${40 + 30 * s}%。打倒著火的，旁邊的怪點燃 ${s} 層`),
  lychnis: high('莉克妮', 'tartaro', 1, 8, 50, 1.2, 2.3, '點燈', s => `每 4 秒：範圍內最前面的怪，點燃 ${1 + s} 層`),
  cerbera: road('瑟貝拉', 'tartaro', 1, 14, 190, 1.2, 2, '三頭咬', s => `一次咬 3 隻，第一隻點燃 1 層；每咬到一隻著火的，自己補 ${3 + 2 * s}% 血`),
  asphodel: high('雅芙黛', 'tartaro', 1, 13, 55, 1.3, 2.3, '冥花', s => `範圍內每倒下一隻怪：血最少的夥伴補 ${26 * s} 血`),
  barona: road('巴蘿娜', 'tartaro', 2, 30, 230, 1.1, 1, '單挑', s => `每打倒一隻：身邊的怪嚇退 ${s} 格，自己補 ${6 + 4 * s}% 血。身邊剩 1 隻時，打 ${(1.6 + 0.2 * s).toFixed(1)} 倍痛，自己少痛一半`),
  cindra: high('辛黛拉', 'tartaro', 2, 15, 60, 1.3, 2.3, '借火', s => `旁邊的夥伴打中就點燃 ${s} 層，打著火的怪再多痛 ${10 + 10 * s}%`),
  domina: high('多米娜', 'tartaro', 3, 24, 85, 1.3, 2.3, '地獄之火', s => `每 5 秒：範圍內著火的怪，每一層火再痛 ${12 * s}`, true),
  charon: road('卡蓉', 'tartaro', 3, 24, 320, 1.3, 2, '送客', s => `每 ${8 - s} 秒：擋住的怪裡最強的送回入口，收牠 ${10 + 5 * s}% 的血當船資（Boss 退 2 格，收四分之一）`),
  scorpia: road('絲柯琵', 'serusha', 3, 30, 260, 1.1, 2, '尾針', s => `每 5 秒：刺身邊血最多的怪，少掉牠全部血的 ${8 * s}%（Boss 四分之一）`),
  marea: high('瑪蕾亞', 'bythos', 3, 20, 75, 1.3, 2.3, '退潮', s => `每 8 秒：全場走路的怪退回 ${(0.3 + 0.2 * s).toFixed(1)} 格（Boss 一半）`, true),
  // 史詩以上
  endana: high('恩黛娜', 'shamayim', 4, 26, 80, 1.2, 2.7, '召喚靈體', s => `每 10 秒：召靈體飛出去打怪 ${2 + 2 * s} 秒，先打會飛的，一下 ${50 + 15 * s}% 攻擊`, true),
  turris: road('圖瑞絲', 'nemora', 4, 32, 440, 1.4, 3, '裂地輪斬', s => `一次打擋住的全部怪。每 5 秒重斬身邊全部：${1 + s} 倍痛、暈 1.5 秒（Boss 不暈），每隻補 ${2 + 2 * s}% 血（最多 3 隻）`),
  signa: high('席格娜', 'serusha', 4, 16, 90, 1.3, 2.3, '急救節拍', s => `範圍內出手快 ${20 + 10 * s}%；每 5 秒：血最少的補 ${50 * s} 血，大家多痛 ${15 * s}%（5 秒）`),
  dulcia: high('朵琪雅', 'nemora', 4, 22, 80, 1.3, 2.7, '變成糖果', s => `每 6 秒：最前面的怪變成糖果 ${2 + s} 秒。不咬人、走得慢、沒有硬殼，飛的會掉下來（Boss 一半）`, true),
  moira: road('莫伊拉', 'tartaro', 4, 28, 300, 1.2, 2, '命運紅線', s => `每 6 秒：紅線綁住 ${2 + s} 隻怪 5 秒，不管在哪條路。一隻被打，其他的也痛 ${15 + 5 * s}%`),
  aquila: high('阿奎菈', 'shamayim', 4, 24, 80, 1.2, 3.2, '集中火力', s => `每 6 秒：點名一隻怪（先挑 Boss），場上的夥伴不管多遠都補一下，${50 + 25 * s}% 攻擊`),
  umbra: high('安布蕾', 'tartaro', 4, 22, 80, 1.3, 2.7, '影子戲', s => `範圍內倒下的怪變成影子兵，撲向最近的怪炸開，痛牠 ${20 + 10 * s}% 的血；被炸倒的也會變`, true),
  sirocco: road('希洛可', 'serusha', 4, 36, 340, 1, 3, '飛毯急救', s => `每 ${7 - s} 秒：有怪沒人擋得住，就自己飛過去擋，落地的風把旁邊的怪吹退 2 格。會飛的也打得到、擋得住`),
  resona: high('蕾索娜', 'tartaro', 4, 22, 80, 1.3, 2.7, '共鳴印', s => `打中的怪點燃 1 層。每 4 秒：挑身上火和水最多的怪，整份傳給旁邊 ${1 + s} 隻，傳過去的每一層痛 ${20 + 10 * s}% 攻擊`, true),
  ultima: road('烏蒂瑪', 'bythos', 4, 20, 440, 1.5, 3, '最後的鐘', s => `每 12 秒敲鐘，倒一隻怪就快 2 秒：全場的怪少掉 ${5 + 5 * s}% 的血（菁英怪一半、Boss 四分之一）`),
  mimis: { ...road('蜜米絲', 'bythos', 4, 14, 160, 1.2, 1, '倒影', s => `開打時變成旁邊星星最多的夥伴：星星、招式、盟約都算他的，攻擊和血比他多 ${50 * s}%。路上、高台都能站`), both: true },
};
export const IDS = Object.keys(UNITS);
export const FIVES = IDS.filter(id => UNITS[id].tier === 4); // 史詩以上
export const GIFTED = ['orthra', 'barona']; // 每個人都送：地獄犬裔和男爵，一來就湊得到塔塔羅
export const NEW = IDS.slice(IDS.indexOf('picus')).filter(id => !GIFTED.includes(id)); // 招募才會來，史詩以上的都在裡面
export const BASE = IDS.slice(0, IDS.indexOf('picus')); // 一開始就在名單裡的
// 附加盟約是誰的。沒寫的只有核心盟約；最多兩個，加上核心一共不超過 3 個
const WITH = {
  mycena: ['guard', 'call'], felis: ['fist'], liana: ['hold'], luciola: ['burn', 'air'], sagitta: ['air'], picus: ['air'], cochlea: ['guard', 'mend'], melissa: ['call'],
  opuntia: ['guard'], lacerta: ['burn', 'fist'], vulpina: ['call'], saltatrix: ['burn', 'fist'], aster: ['mend', 'air'], vipera: ['burn'], fennec: ['burn'],
  sepia: ['hold', 'air'], tetra: ['guard', 'hold'], cyanea: ['mend', 'aid'], lamna: ['guard', 'fist'], pelagos: ['hold'], pagura: ['guard'], chelonia: ['guard', 'aid'],
  agna: ['mend'], tintinna: ['mend', 'aid'], nebula: ['call', 'aid'], volta: ['burn', 'air'], kanaf: ['call'], grus: ['mend', 'aid'], ursa: ['guard', 'fist'], ovis: ['guard', 'hold'],
  orthra: ['burn', 'fist'], lychnis: ['call', 'air'], cerbera: ['guard'], asphodel: ['mend'], barona: ['burn', 'fist'], cindra: ['guard', 'aid'], domina: ['burn'], charon: ['hold'], scorpia: ['hold', 'fist'], marea: ['mend'],
  endana: ['call', 'air'], turris: ['guard', 'fist'], signa: ['aid', 'mend'],
  dulcia: ['hold', 'air'], moira: ['fist', 'hold'], aquila: ['air', 'aid'], umbra: ['call', 'aid'], resona: ['burn'], sirocco: ['air', 'fist'], ultima: ['guard', 'hold'], mimis: ['call', 'aid'],
};
for (const id of IDS) UNITS[id].pacts = [UNITS[id].region, ...(WITH[id] ?? [])];
// 專屬大招，每個夥伴一招。k 是打幾倍痛；far：全場都打得到；pick：挑哪幾隻；each：每一隻怪怎麼了（回傳數字就照那個痛）；team：自己這邊怎麼了
const goalLeft = (f, o) => f.map.routes[o.route].path.length - o.pos;
const front = n => (f, u, foes) => [...foes].sort((a, b) => goalLeft(f, a) - goalLeft(f, b)).slice(0, n); // 離營地最近的
const biggest = n => (f, u, foes) => [...foes].sort((a, b) => b.hp - a.hp).slice(0, n);
const everyone = f => f.friends.filter(m => !m.down);
const beside = (f, u, r) => everyone(f).filter(m => near(u.x, u.y, m.x, m.y, r));
function wake(f, m) { // 倒下的夥伴用一半的血站起來。小苗不算；那一格被佔走了就不行
  if (!m.down || m.id === 'sprout' || f.friends.some(o => !o.down && o.cell === m.cell)) return false;
  Object.assign(m, { down: false, hp: Math.ceil(m.max / 2), held: 0, stun: 0 });
  say(f, { t: 'up', uid: m.uid });
  return true;
}
export const ULTS = {
  felis: { name: '貓步', k: 2.5, far: true, pick: front(4), text: '跳到全場離營地最近的 4 隻怪身上，各抓一下重的，飛的也抓得到' },
  mycena: { name: '菇菇牆', k: 0, far: true, text: '旁邊的空路長出 3 朵小苗幫忙擋，各有她一半的血', team: (f, u) => { for (const c of freeRoad(f, c => (xy(c)[0] - u.x) ** 2 + (xy(c)[1] - u.y) ** 2).slice(0, 3)) sprout(f, c, u.max / 2, Math.round(u.atk / 2), u.did); } },
  picus: { name: '敲開', k: 1, text: '把身邊的怪的硬殼敲碎，厚殼菁英怪也一樣，之後都打得痛', each: (f, o) => { o.armor = o.shell = 0; } },
  liana: { name: '藤網', k: 0.5, far: true, pick: front(5), text: '全場離營地最近的 5 隻怪，纏在原地 2.5 秒（Boss 一半）', each: (f, o) => { o.root = o.boss ? 1.25 : 2.5; } },
  cochlea: { name: '大房子', k: 0, far: true, text: '旁邊的夥伴一起躲進屋子 3 秒：不會痛，還會補血', team: (f, u) => { for (const m of beside(f, u, 1.5)) m.hide = Math.max(m.hide ?? 0, 3); } },
  luciola: { name: '滿天螢火', k: 0, far: true, text: '照亮全場 6 秒：怪受到的傷害多 25%', team: f => { f.on.glow = 6; } },
  melissa: { name: '蜂后駕到', k: 0, far: true, text: '馬上多 4 隻蜜蜂，本波都在（最多 8 隻）', team: (f, u) => { for (let i = f.bees.filter(b => b.by === u && b.extra).length, n = 0; i < 8 && n < 4; i++, n++) f.bees.push({ by: u, x: u.x, y: u.y, to: null, wait: n * 0.2, extra: true }); } },
  sagitta: { name: '穿雲箭', k: 2.2, far: true, pick: (f, u, foes) => { const r = front(1)(f, u, foes)[0].route; return foes.filter(o => o.route === r); }, text: '一箭射穿怪走得最前面的那條路，路上的怪全部中箭' },
  opuntia: { name: '開花', k: 0, far: true, text: '5 秒內，擋路的夥伴被咬都會反刺', team: (f, u) => { f.on.thorn = 5; f.thornBy = u; } },
  lacerta: { name: '撒金幣', k: 1, text: '身邊的怪停下來撿金幣 2 秒；撿過的怪打倒了，一隻多拿 1 金幣（一波最多 3）', each: (f, o) => { stop(o, 2, { coin: true }); } },
  vulpina: { name: '挖陷阱', k: 0, far: true, text: '在營地前面挖 3 個洞，走進來的怪卡住 3 秒（Boss 一半）', team: f => { f.net += 3; } },
  vipera: { name: '毒霧', k: 0.5, text: '身邊的怪多 3 層灼燒，8 秒內補不了血', each: (f, o, u) => { light(f, o, 3, u); o.sick = 8; } },
  saltatrix: { name: '火舞', k: 0.5, text: '身邊的怪多 2 層灼燒，再把身上的火全部引爆，疊越多越痛，火還在', each: (f, o, u, n) => { light(f, o, 2, u); return n * o.burn; } },
  fennec: { name: '大火藥', k: 2, text: '身邊的怪炸退半格，暈 1 秒（Boss 一半）', each: (f, o, u) => { shove(f, o, 0.5, u, 0.25); stop(o, 1); } },
  aster: { name: '流星雨', k: 2.4, far: true, pick: biggest(8), text: '全場落下 8 顆流星，先砸血最多的' },
  scorpia: { name: '致命一刺', k: 0, pick: biggest(1), text: '身邊血最多的怪，少掉牠全部血的 40%（菁英怪 20%、Boss 8%）', each: (f, o) => o.max * (o.boss ? 0.08 : o.elite ? 0.2 : 0.4) },
  sepia: { name: '一片漆黑', k: 1, text: '身邊的怪被墨汁蒙住 4 秒，咬人全部落空（Boss 一半）', each: (f, o) => { o.blind = o.boss ? 2 : 4; } },
  pagura: { name: '大浪', k: 0, far: true, text: '全場的怪都淋濕 3', each: (f, o, u) => { wet(f, o, 3, u); } },
  tetra: { name: '關進泡泡', k: 0.6, text: '身邊的怪關進泡泡 3 秒：不走也不咬（Boss 一半）', each: (f, o) => { stop(o, 3, { bubble: true }); } },
  cyanea: { name: '全員健檢', k: 0, far: true, text: '全部夥伴補 35% 的血，看呆的馬上醒', team: (f, u) => { for (const m of everyone(f)) { m.stun = 0; mendBy(f, m, m.max * 0.35, u); } } },
  lamna: { name: '濃潮', k: 1, text: '推開身邊的怪 1 格，淋濕 3', each: (f, o, u) => { shove(f, o, 1, u); wet(f, o, 3, u); } },
  pelagos: { name: '搖籃曲', k: 0, text: '身邊的怪全部睡著 2.5 秒（Boss 一半）', each: (f, o) => { stop(o, 2.5, { nap: true }); } },
  chelonia: { name: '龜殼陣', k: 0, far: true, text: '6 秒內，全部夥伴受到的傷害少一半', team: f => { f.on.shell = 6; } },
  marea: { name: '大退潮', k: 0.3, far: true, text: '全場的怪退回 2 格（Boss 半格）', each: (f, o, u) => { shove(f, o, 2, u); } },
  agna: { name: '守夜', k: 0, far: true, text: '5 秒內，全部夥伴都不會倒下', team: f => { f.on.awake = 5; } },
  tintinna: { name: '安可', k: 0, far: true, text: '5 秒內，全部夥伴出手快 60%', team: f => { f.on.encore = 5; } },
  nebula: { name: '大雨', k: 0.3, far: true, text: '全場的怪淋濕 1；飛的淋到飛不動，只好用走的，擋路的也擋得住', each: (f, o, u) => { wet(f, o, 1, u); if (o.fly) Object.assign(o, { fly: false, fell: true }); } },
  grus: { name: '急件', k: 0, far: true, text: '旁邊的夥伴招式馬上充好，大招能量 +30', team: (f, u) => { for (const m of beside(f, u, 2.3)) if (m !== u) { m.skill = 0; if (m.shine) m.en += 30; } } },
  volta: { name: '大停電', k: 0.6, far: true, text: '全場的怪停住 1.5 秒（Boss 一半）', each: (f, o) => { stop(o, 1.5); } },
  ursa: { name: '天雷鼓', k: 0, far: true, text: '全部夥伴下一下打 3 倍痛', team: (f, u) => { for (const m of everyone(f)) if (m.atk) { Object.assign(m, { pump: 3, pumpBy: u }); say(f, { t: 'pump', uid: m.uid, by: u.uid, n: 3 }); } } },
  kanaf: { name: '天罰', k: 0.9, far: true, text: '劈全場的怪，身上每一層淋濕多痛 50%', each: (f, o, u, n) => n * (1 + 0.5 * o.wet) },
  ovis: { name: '羊毛被', k: 0, far: true, text: '全部夥伴蓋上 2 層棉被', team: (f, u) => { for (const m of everyone(f)) { m.shield += 2; say(f, { t: 'shield', uid: m.uid, by: u.uid }); } } },
  orthra: { name: '嚎叫', k: 0.5, text: '身邊的怪嚇得往回跑 2 秒（Boss 一半）', each: (f, o) => { o.scare = o.boss ? 1 : 2; } },
  lychnis: { name: '萬燈節', k: 0, far: true, text: '全場的怪各點燃 2 層', each: (f, o, u) => { light(f, o, 2, u); } },
  cerbera: { name: '守住大門', k: 0, far: true, text: '6 秒內自己多擋 3 隻，受到的傷害少一半', team: (f, u) => { u.gate = 6; } },
  asphodel: { name: '開在冥河邊', k: 0, far: true, text: '最後倒下的夥伴用一半的血站起來；沒人倒下就全隊補 20% 的血', team: (f, u) => {
    if (![...f.fallen].reverse().some(m => wake(f, m))) everyone(f).forEach(m => mendBy(f, m, m.max * 0.2, u));
  } },
  barona: { name: '決鬥書', k: 4, pick: biggest(1), text: '身邊血最多的怪暈 3 秒（Boss 一半），挨一記最重的', each: (f, o) => { stop(o, 3); } },
  cindra: { name: '開爐', k: 0, far: true, text: '6 秒內，全部夥伴打中就點燃 1 層', team: f => { f.on.kindle = 6; } },
  domina: { name: '地獄之門', k: 0.4, far: true, text: '全場的怪點燃 2 層；湊成塔塔羅的話，地獄烈焰再疊 5 層', each: (f, o, u) => { light(f, o, 2, u); }, team: (f, u) => { stoke(f, 5, u); } },
  charon: { name: '最後一班船', k: 0, far: true, pick: front(4), text: '全場離營地最近的 4 隻怪，送回霧的入口（Boss 退 2 格）', each: (f, o, u) => { shove(f, o, 99, u, 2); } },
  endana: { name: '靈契共鳴', k: 0, far: true, text: '多召一隻靈體 12 秒，兩隻各打各的，天上地上都顧得到', team: (f, u) => { spirit(f, u, 12, true); } },
  turris: { name: '不退之壁', k: 2.5, pick: (f, u, foes) => foes.filter(o => o.held === u), text: '6 秒內多擋 3 隻、受到的傷害少一半，再重斬擋住的全部怪（一樣會補血）', team: (f, u) => { u.gate = 6; cleave(f, u); } },
  signa: { name: '全軍振奮', k: 0, far: true, text: '範圍內的夥伴補 25% 的血，6 秒內再多痛 40%', team: (f, u) => { for (const m of beside(f, u, 2.3)) { mendBy(f, m, m.max * 0.25, u); m.hype = 6; m.hypeK = HYPE(u.lv) + 0.4; } } },
  dulcia: { name: '糖果屋', k: 0, far: true, pick: front(5), text: '全場離營地最近的 5 隻怪，全部變成糖果 4 秒（Boss 一半）', each: (f, o) => { candy(f, o, 4); } },
  moira: { name: '命運的剪刀', k: 0, far: true, text: '全場的怪綁在一起 5 秒：打一隻，每一隻都痛', team: (f, u) => { bind(f, u, f.foes.filter(o => !o.out)); } },
  aquila: { name: '鷹眼', k: 0, far: true, text: '6 秒內，全部夥伴不管多遠都打得到，擋路的也打得到飛的', team: f => { f.on.eagle = 6; } },
  umbra: { name: '影子反叛', k: 1, far: true, text: '全場的怪被自己的影子咬 5 口：咬人越痛的，自己越痛', each: (f, o, u, n) => Math.max(n, o.atk * 5) },
  sirocco: { name: '沙塵暴', k: 1, far: true, text: '全場沒被擋住的怪，全部捲到她面前停 2.5 秒（Boss 捲不動，停一半）', each: (f, o, u) => { whirl(f, o, u); stop(o, 2.5); } },
  resona: { name: '萬象共鳴', k: 0.5, text: '引爆身邊的怪身上的火和水：每一層火多痛一倍，每一層水停住 0.5 秒（Boss 一半），火和水都還在', each: (f, o, u, n) => { if (o.wet) stop(o, 0.5 * o.wet); return n * (1 + o.burn); } },
  ultima: { name: '終局', k: 1.2, far: true, text: '全場的怪挨一下重的；血不到 35% 的直接倒下（菁英怪和 Boss 要不到 10%）', each: (f, o, u, n) => (o.hp < o.max * (o.boss || o.elite ? 0.1 : 0.35) ? Math.max(n, Math.ceil(o.hp)) : n) },
  mimis: { name: '鏡中大招', k: 0, far: true, text: '隊友上一個放的大招，照樣再放一次；還沒有人放過，就放旁邊那位的' }, // 真正放哪一招看 echo()
};
// 五星：只有史詩以上的夥伴，閃耀之後再進化。每個人自己的三種效果選一種，n 是攻擊和血多幾成。
// pact 哪個盟約多算 1 種（不管幾個人選，一種盟約最多多算 1 種）；free 路上和高台都能站；relay 放完大招幫旁邊的人充能量；其他的在招式那裡
const alone = p => ({ kind: '盟約', pact: p, text: `「${SIDES[p].name}」盟約多算 1 種夥伴：他一個人就湊得成，空出來的位子可以換別種打法` });
const pass3 = (skill, en) => ({ kind: '接力', relay: { skill, en }, text: `放完大招：最近的 ${T.five.most} 個夥伴${skill ? '招式馬上充好' : ''}${skill && en ? '，' : ''}${en ? `大招能量 +${en}` : ''}` });
export const FIVE = {
  endana: [0.1, { name: '召靈人', ...alone('call') }, { name: '拉下雲端', kind: '招式', haul: true, text: '靈體打中的怪走路慢一半 1 秒；飛的會掉下來，擋路的夥伴就擋得住' }, { name: '靈力分送', ...pass3(false, 30) }],
  turris: [0.12, { name: '守城誓約', ...alone('guard') }, { name: '鎖鏈拖曳', kind: '站位', hook: 2, text: '重斬之前，把 2.5 格內沒人擋的怪拖過來擋，最多 2 隻，隔壁那條路的也行（Boss 和飛的不行）' }, { name: '碎甲重斬', kind: '招式', crack: true, text: '被她重斬到的怪硬殼全部碎掉，厚殼菁英怪也一樣，之後誰都打得痛' }],
  signa: [0.1, { name: '前線指揮', ...alone('aid') }, { name: '隨處開診', kind: '站位', free: true, text: '路上和高台都能站：站在路上能擋 1 隻，加速和補血照樣給旁邊的人' }, { name: '交棒衝刺', ...pass3(true, 25) }],
  dulcia: [0.12, { name: '甜蜜束縛', ...alone('hold') }, { name: '糖果連爆', kind: '招式', burst: 2, text: '變成糖果的怪倒下時，旁邊最多 2 隻也變成糖果 2 秒' }, { name: '分糖時間', kind: '招式', treat: 0.1, text: '變成糖果的怪倒下時，血最少的夥伴補 10% 的血' }],
  moira: [0.08, { name: '纏鬥之線', ...alone('fist') }, { name: '高處牽線', kind: '站位', free: true, text: '路上和高台都能站：站上高台不用擋怪，飛的也打得到' }, { name: '痛你所痛', kind: '招式', share: true, text: '她被打多痛，紅線綁著的怪全部跟著一樣痛' }],
  aquila: [0.1, { name: '領空宣告', ...alone('air') }, { name: '獵網標記', kind: '招式', net: 1, text: '點名的怪纏在原地 1 秒（Boss 一半，還能打斷牠出招），飛的會掉下來' }, { name: '接著瞄準', ...pass3(true, 0) }],
  umbra: [0.08, { name: '影子開演', ...alone('call') }, { name: '踩住影子', kind: '招式', snare: true, text: '被影子兵炸到的怪，走路慢一半 3 秒' }, { name: '謝幕不散', kind: '招式', avenge: true, text: '夥伴和小苗倒下時也變成影子兵，炸出他全部的血那麼痛' }],
  sirocco: [0.1, { name: '貼身風暴', ...alone('fist') }, { name: '落地沙暴', kind: '招式', slam: 1.5, text: '每次落地先砸旁邊的怪，1.5 倍攻擊，再把牠們吹退' }, { name: '飛毯掩護', kind: '招式', cover: true, text: '每次落地，自己和旁邊的夥伴都蓋 1 層棉被（最多 3 層）' }],
  resona: [0.1, { name: '餘燼合唱', ...alone('burn') }, { name: '遠處回聲', kind: '站位', far: true, text: '火和水不只傳給旁邊，全場的怪都傳得到，先傳給還差最多的' }, { name: '冷熱相撞', kind: '招式', clash: true, text: '傳過去之後，身上又有火又有水的怪停住 1 秒（Boss 一半，還能打斷牠出招）' }],
  ultima: [0.08, { name: '守鐘人', ...alone('guard') }, { name: '登上鐘樓', kind: '站位', free: true, text: '路上和高台都能站：站上高台不用擋怪，專心敲鐘' }, { name: '準點報時', kind: '接力', toll: { en: 15 }, text: `每次敲鐘：最近的 ${T.five.most} 個夥伴大招能量 +15` }],
  mimis: [0.1, { name: '鏡中幫手', ...alone('aid') }, { name: '碎鏡之聲', kind: '招式', shatter: true, text: '她倒下的時候，馬上再放一次鏡中大招' }, { name: '折射光線', ...pass3(false, 30) }],
};
for (const [id, [n, ...ways]] of Object.entries(FIVE)) FIVE[id] = ways.map(w => ({ ...w, n }));
const OLD_WAYS = { // 2026-12-24 以前每個人都一樣的三條路。打到一半的一場還在用，不能再選
  lead: { name: '帶隊', kind: '盟約', n: 0.2, all: true, text: '他的每一種盟約都多算一種：少一個人也湊得成' },
  free: { name: '四處為家', kind: '站位', n: 0.2, free: true, text: '擋路的也能站上高台（打得到飛的），高台的也能站在路上（擋 1 隻）' },
  relay: { name: '接力', kind: '接力', n: 0.2, relay: { skill: true, en: 40, most: 99 }, text: '放完大招：旁邊的夥伴招式馬上充好，閃耀的大招能量 +40' },
};
export const wayOf = u => (Number.isInteger(u.five) ? FIVE[u.id]?.[u.five - 1] : typeof u.five === 'string' && Object.hasOwn(OLD_WAYS, u.five) ? OLD_WAYS[u.five] : null) ?? null; // 他五星選了哪一種
// 指點（天賦）：第一個閃耀的夥伴，大招往哪個方向練
export const AIMS = {
  quick: { name: '更勤快', text: '大招能量滿得快 40%' },
  twice: { name: '連放', text: '每一波的第一次大招，連放兩次' },
};
// 大招放完還會留一陣子的效果，畫面上會倒數
export const LASTING = { sun: '大烈日', awake: '不會倒下', glow: '怪多痛 25%', thorn: '擋路會反刺', shell: '少受一半傷害', encore: '出手快 60%', kindle: '打中就點火', eagle: '多遠都打得到' };
// 會旁通的（天賦），可以改放別的地區的大招
export const ultOf = u => (u.alt && REGIONS[u.alt] ? { id: u.alt, ...REGIONS[u.alt].ult } : ULTS[u.id] ? { id: u.id, ...ULTS[u.id] } : { id: UNITS[u.id].region, ...REGIONS[UNITS[u.id].region].ult });
// 能量滿了之後，等到什麼時候才放
export const WHEN = {
  full: { name: '滿了就放', text: '能量一滿就放' },
  crowd: { name: '怪聚在一起', text: '打得到 3 隻以上，或有 Boss' },
  low: { name: '有人快倒了', text: '自己或旁邊的夥伴血不到一半' },
  cast: { name: '頭目出招', text: '打得到的頭目正在準備出招，而且打得斷。停得住、推得動牠的大招會打斷；沒有頭目的那幾波，滿了就放' },
};
export const lvOf = u => u.star + (u.forged ? 1 : 0); // 招式算幾顆星：鍛造過的多一顆
const SPROUT = { name: '小苗', region: 'nemora', spot: 'road', fist: true, atk: 5, every: 1.4, block: 1, range: 1.1, pacts: [], text: () => '' };

// 怪物 ------------------------------------------------------------------

export const KINDS = {
  plain: { name: '普通', full: '普通怪', text: '沒有特別的本事' },
  fast: { name: '快', full: '快跑怪', text: `跑得很快。第 ${T.ram.since} 波開始，有的會蹲一下再衝過來：撞到擋得住 2 隻以上的夥伴，自己會撞暈；撞到其他夥伴很痛。拖慢、停住牠就衝不出來` },
  hard: { name: '硬', full: '硬殼怪', text: '每一下都少痛一截；魔法和大招比較有用' },
  fly: { name: '飛', full: '飛行怪', text: '擋不住，主要靠高台上的夥伴打' },
  thick: { name: '厚', full: '厚血怪', text: `血很多，走得慢。第 ${T.link.since} 波開始，有的會用護盾連著旁邊的怪，被連著的少痛 ${T.link.n * 100}%。停住、推開、打倒帶盾的就會斷；灼燒和大招不怕護盾` },
  sore: { name: '痛', full: '重擊怪', text: '打人很痛，擋路的夥伴要有人幫忙' },
};
const foe = (name, kind, hp, atk, speed, armor = 0) => ({ name, kind, hp, atk, speed, armor });
export const FOES = {
  mossball: foe('苔球菇', 'plain', 62, 10, 0.7), inkling: foe('墨小章', 'plain', 50, 9, 0.78), beehive: foe('蜂巢球', 'plain', 62, 10, 0.7), potsnake: foe('陶罐蛇', 'plain', 50, 9, 0.78),
  vinemouse: foe('藤蔓鼠', 'fast', 34, 7, 1.35), dunelizard: foe('沙丘蜥', 'fast', 42, 9, 1.2), bonefox: foe('骨頭狐', 'fast', 56, 12, 1.05),
  cactball: foe('仙人掌球', 'hard', 58, 10, 0.62, 5), puffer: foe('泡泡魨', 'hard', 80, 11, 0.55, 6), bottlecrab: foe('瓶子蟹', 'hard', 58, 10, 0.62, 5), isleturtle: foe('島龜', 'hard', 80, 11, 0.55, 6),
  chimebird: foe('風鈴鳥', 'fly', 48, 0, 0.75), fogfly: foe('霧螢蟲', 'fly', 34, 0, 0.95), jellylamp: foe('水母燈', 'fly', 66, 0, 0.6), papercrane: foe('紙鶴', 'fly', 48, 0, 0.75),
  cloudsheep: foe('雲朵羊', 'thick', 120, 9, 0.52), snailhouse: foe('蝸牛屋', 'thick', 120, 9, 0.52),
  hellpup: foe('炭尾犬', 'fast', 46, 10, 1.15), kettle: foe('鐵鍋怪', 'hard', 68, 10, 0.58, 5), wisp: foe('鬼火', 'fly', 44, 0, 0.85), lavahog: foe('岩漿豬', 'thick', 125, 9, 0.5), chilibomb: foe('辣椒球', 'sore', 58, 24, 0.72),
  sparkball: foe('雷電球', 'sore', 60, 24, 0.7), malletbird: foe('木槌鳥', 'sore', 60, 24, 0.7), drumbear: foe('雷鼓熊', 'sore', 60, 24, 0.7),
};
// 怪和夥伴是同一族、不同的角色：左邊是怪，右邊是同族的夥伴。
// 2026-12-23 以前的存檔，夥伴用的是左邊的名字，讀的時候也靠這張表換過來
export const KIN = { mossball: 'mycena', vinemouse: 'liana', fogfly: 'luciola', malletbird: 'picus', snailhouse: 'cochlea', beehive: 'melissa', cactball: 'opuntia', dunelizard: 'lacerta', bonefox: 'vulpina', potsnake: 'vipera', inkling: 'sepia', puffer: 'tetra', jellylamp: 'cyanea', bottlecrab: 'pagura', isleturtle: 'chelonia', cloudsheep: 'agna', chimebird: 'tintinna', sparkball: 'volta', papercrane: 'grus', drumbear: 'ursa', hellpup: 'orthra', kettle: 'cindra', wisp: 'lychnis' };
export const renamed = id => (Object.hasOwn(KIN, id) ? KIN[id] : id);
// 頭目的招：打完之後隔 every 秒再準備下一次；who 是會打到誰（沒有人就先等著），hit 是打下去怎麼了；lock：準備的時候就鎖定一個人
const around = r => (f, o) => f.friends.filter(u => !u.down && near(u.x, u.y, o.x, o.y, r));
export const MOVES = {
  dryas: { name: '回春', every: 4, n: 0.15, who: (f, o) => (o.hp < o.max && !(o.sick > 0) ? [o] : []), hit(f, o) {
    const n = Math.min(o.max - o.hp, Math.round(o.max * this.n));
    o.hp += n;
    say(f, { t: 'mend', uid: o.uid, n });
  } },
  bashmu: { name: '橫掃', every: 3, n: 1.7, r: 1.6, who: around(1.6), hit(f, o, list) {
    say(f, { t: 'sweep', uid: o.uid });
    for (const u of list) hurtFriend(f, u, o.atk * this.n, o);
  } },
  lanterna: { name: '亮燈', every: 5, n: 3, r: 2.3, who: around(2.3), hit(f, o, list) {
    say(f, { t: 'glare', uid: o.uid });
    for (const u of list) {
      Object.assign(u, { stun: this.n, knocked: false });
      say(f, { t: 'stun', uid: u.uid });
    }
  } },
  procella: { name: '雷擊', every: 4, n: 120, lock: true, who: f => [weakest(f.friends.filter(u => !u.down))].filter(Boolean), hit(f, o, list) {
    for (const u of list) {
      say(f, { t: 'strike', uid: u.uid, by: o.uid });
      hurtFriend(f, u, this.n, o);
    }
  } },
  cerbos: { name: '噴火', every: 3, n: 0.85, r: 2.3, who: around(2.3), hit(f, o, list) {
    say(f, { t: 'breath', uid: o.uid });
    for (const u of list) hurtFriend(f, u, o.atk * this.n, o);
  } },
};
export const targets = (f, o) => (MOVES[o.id].lock ? [o.aim].filter(u => u && !u.down) : MOVES[o.id].who(f, o)); // 正在準備的這一招會打到誰：畫面標的和真的打到的是同一份
export const CUT = `準備的 ${T.cast.time} 秒裡停住、推開牠就能打斷，牠還會露出弱點 ${T.cast.sec} 秒（多痛 ${T.cast.more * 100}%）。「控制」的夥伴打得到牠，就會去打斷。被打斷過一次，下一次打不斷，放完才解除`;
export const BOSSES = {
  dryas: { name: '德律雅', hp: 410, atk: 16, speed: 0.4, armor: 0, text: `「回春」：補自己 ${MOVES.dryas.n * 100}% 的血` },
  bashmu: { name: '巴什姆', hp: 1550, atk: 32, speed: 0.46, armor: 4, text: '「橫掃」：身邊的夥伴全部挨一下重的' },
  lanterna: { name: '蘭特娜', hp: 2500, atk: 42, speed: 0.46, armor: 0, text: `「亮燈」：附近的夥伴看呆 ${MOVES.lanterna.n} 秒` },
  procella: { name: '普洛塞菈', hp: 4800, atk: 55, speed: 0.48, armor: 6, text: `「雷擊」：盯上血最少的夥伴，劈 ${MOVES.procella.n}` },
  cerbos: { name: '刻洛斯', hp: 4600, atk: 52, speed: 0.42, armor: 6, text: '「噴火」：附近的夥伴一起痛' }, // 只在無限模式
};
// 菁英怪戴著王冠，多一種本事
export const ELITES = {
  shell: { color: '#dfe6ff', name: '厚殼', n: 8, text: '前 8 下都打不痛，要出手快的夥伴（灼燒不算）' },
  lead: { color: '#ffd34d', name: '帶頭', n: 0.4, text: '身邊的怪走路快 40%' },
  split: { color: '#e0a6ff', name: '分身', n: 3, text: '倒下時變成 3 隻小的' },
  mend: { color: '#8df09a', name: '補師', n: 0.15, text: '每 3 秒幫身邊的怪補 15% 的血' },
};
export const foeName = id => (BOSSES[id] ?? FOES[id]).name;

// 寶物：打贏第 3、6、8 波的 Boss 三選一，留到本場結束 -----------------------
// n 是強度；text 是玩家看到的說明；saw 是打完一波後說「這一波幫了什麼忙」
export const RELICS = {
  leakcloud: { name: '漏水的雲', n: 2, text: n => `淋濕讓怪更怕痛（每層 8% 變 ${8 * n}%）；倒下時把水潑給旁邊的怪`, saw: k => `潑濕 ${k} 隻` },
  popcorn: { name: '爆米花', n: 0.15, rare: 5, text: n => `怪倒下時炸開：旁邊的怪受到牠 ${Math.round(n * 100)}% 血的傷害`, saw: k => `炸到 ${k} 隻` },
  emptychair: { name: '空椅子', n: 0.25, text: n => `少上場一個，全部夥伴攻擊就 +${n * 100}%，空越多加越多`, saw: k => (k ? `空 ${k} 個，攻 +${k * 25}%` : '沒用到，試試少上場一個') },
  sleepbag: { name: '雙人睡袋', n: 0.6, text: n => `兩個一樣的夥伴站隔壁：兩個出手都快 ${n * 100}%`, saw: k => (k ? `${k} 個夥伴變快` : '沒用到，一樣的要站隔壁') },
  pot: { name: '大鐵鍋', n: 1, text: n => `擋路的夥伴全部多擋 ${n} 隻，血 +40%`, saw: k => `${k} 個夥伴多擋 1 隻` },
  nightlight: { name: '小夜燈', n: 0.08, text: n => `擋路的夥伴沒在擋怪時，每秒補 ${n * 100}% 的血`, saw: k => `補了 ${Math.round(k)} 血` },
  rod: { name: '長釣竿', n: 0.5, text: () => '高台上的夥伴全部打得更遠，圈子大一圈', saw: k => `${k} 個夥伴打更遠` },
  photo: { name: '全家福', n: 0.4, text: n => `場上有 4 個地區的夥伴：全部夥伴攻擊和血 +${n * 100}%`, saw: k => (k ? `${k} 個夥伴變強` : '還沒湊到 4 個地區') },
  doorstep: { name: '門口踏墊', n: 0.35, text: n => `離營地 3 格內的怪，受到的傷害 +${n * 100}%`, saw: k => `多打 ${Math.round(k)}` },
  clock: { name: '快轉鬧鐘', n: 1, text: n => `「每幾秒一次」的招式，等的時間少 ${Math.round((1 - 1 / (1 + n)) * 100)}%`, saw: k => (k ? `${k} 個夥伴招式變快` : '沒用到，場上沒人有這種招式') },
  crown: { name: '紙皇冠', n: 1.8, text: n => `星星最多的那一個夥伴，攻擊和血 +${Math.round((n - 1) * 100)}%`, saw: () => '戴在星星最多的夥伴頭上' },
  piggy: { name: '存錢筒', n: 5, text: n => `打完一波多拿 2 金幣；手上每 ${n} 金幣再多拿 1（最多 3）`, saw: k => `多拿 ${k} 金幣` },
  // 有 cost 的要先在營地解鎖，才會出現在寶箱裡
  matchbox: { name: '火柴盒', n: 1, rare: 3, cost: 10, text: () => '著火的怪倒下時，火全部跳到旁邊的怪身上', saw: k => (k ? `傳了 ${k} 層火` : '沒用到，要有灼燒才行') },
  snack: { name: '宵夜', n: 0.05, rare: 3, cost: 10, text: n => `沒花完的金幣，每 3 個讓全部夥伴攻擊 +${n * 100}%（最多 +${n * 800}%）`, saw: k => (k ? `攻擊 +${k}%` : '沒用到，開打前留一點金幣') },
  roadblock: { name: '路障', n: 2, rare: 1, cost: 6, text: n => `怪第一次被擋住時，暈 ${n} 秒（Boss 一半）`, saw: k => `撞暈 ${k} 隻` },
  sticker: { name: '小星星貼紙', n: 0.6, rare: 5, cost: 14, text: n => `還是一顆星的夥伴，攻擊和血 +${n * 100}%`, saw: k => (k ? `${k} 個一星夥伴變強` : '沒用到，場上沒有一星夥伴') },
  whistle: { name: '哨子', type: '戰術', n: 2, rare: 4, cost: 12, text: n => `每波第一次有怪快走到營地：沒被擋住的怪全部退回 ${n} 格（Boss ${n / 2} 格）`, saw: k => (k ? `趕回 ${k} 隻` : '沒用到，怪都沒走到營地前面') },
  magnet: { name: '大磁鐵', type: '戰術', n: 1, rare: 4, cost: 12, text: () => '每 8 秒：把走在最前面的一群怪拉成一團，打一片的招式更好用', saw: k => (k ? `拉了 ${k} 隻` : '沒用到，要 3 隻以上走在一起') },
  hourglass: { name: '沙漏', type: '戰術', n: 1, rare: 4, cost: 12, text: () => '每波第一次有夥伴的血不到三分之一：全場的怪停住 2 秒（Boss 一半）', saw: k => (k ? '停了一次' : '沒用到，大家的血都還夠') },
  tea: { name: '安眠茶', type: '戰術', n: 0.25, rare: 4, cost: 12, text: n => `Boss 和菁英怪咬人慢 ${n * 100}%`, saw: () => 'Boss 和菁英怪昏昏欲睡' },
  badge: { name: '同鄉徽章', type: '盟約', n: 1, rare: 5, cost: 14, text: () => '場上人最多的地區（2 種以上），湊盟約多算一種', saw: () => '人最多的地區多算一種' },
  drum: { name: '慶功鼓', type: '盟約', n: 1, rare: 6, cost: 16, text: () => '每打贏一隻 Boss：隨機強化一種湊成的附加盟約，或讓一個絕技每波多放一次，持續到本場結束', saw: () => '打贏 Boss 才會響' },
  flyer: { name: '預告單', type: '招募', n: 1, rare: 2, cost: 8, text: () => '看得到「換一批」會換來誰，再決定要不要換', saw: () => '換一批之前先看一眼' },
  clover: { name: '幸運草', type: '招募', n: 1, rare: 2, cost: 8, text: () => '每波第一次「換一批」，一定有一張是手上有的夥伴', saw: () => '第一次換一批用得到' },
  atlas: { name: '旅行地圖', type: '探索', n: 1, rare: 4, cost: 12, text: () => '打完一波，四個停靠站全部都能選', saw: () => '四站都能停' },
  coupon: { name: '折價券', type: '經濟', n: 1, rare: 1, cost: 6, text: n => `每波買的第一個夥伴便宜 ${n} 金幣`, saw: () => '第一個夥伴便宜 1 金幣' },
  bag: { name: '二手袋', type: '經濟', n: 1, rare: 2, cost: 8, text: () => '每波第一次賣掉夥伴：送一次免費的「換一批」，停在哪一站都能用', saw: () => '賣一個、換一批' },
  diary: { name: '交換日記', type: '經濟', n: 1, rare: 2, cost: 8, text: () => '每波第一次賣掉夥伴：店裡馬上多一張同稀有度的牌（史詩以上算同一種）', saw: () => '賣一個、換一張' },
  pass: { name: '旁聽證', type: '盟約', n: 2, rare: 6, cost: 16, text: n => `待機區最前面的 ${n} 個夥伴也算進盟約，不用上場`, saw: k => (k ? `待機區有 ${k} 個夥伴算進盟約` : '沒用到，待機區沒有人') },
  butterfly: { name: '捕蝶網', type: '戰術', n: 0.5, rare: 7, cost: 18, text: () => '會飛的怪飛過一半就掉下來，之後只能用走的，擋得住', saw: k => (k ? `網下來 ${k} 隻` : '沒用到，沒有怪飛過一半') },
  door: { name: '旋轉門', type: '戰術', n: 1, rare: 7, cost: 18, text: () => '每波第一隻走進營地的怪，轉一圈回到霧的入口，不扣心（Boss 不算）', saw: k => (k ? '轉回去 1 隻' : '沒用到，沒有怪走進營地') },
  copier: { name: '影印機', type: '招募', n: 1, rare: 8, cost: 20, text: () => '每打贏一隻 Boss：場上的夥伴三選一，多拿一個一樣的一星，選兩次', saw: n => (n ? `要印 ${n} 張` : '打贏 Boss 才會印') },
  crystal: { name: '水晶球', type: '探索', n: 1, rare: 8, cost: 20, text: () => '開打之前就看得到：照現在的站法，這一波會漏幾顆心', saw: () => '開打之前先看一眼' },
  candle: { name: '停電蠟燭', n: 0.07, rare: 9, cost: 22, text: n => `心越少越亮：每少 1 顆心，全部夥伴攻擊 +${Math.round(n * 100)}%`, saw: k => (k ? `攻擊 +${k}%` : '沒用到，心還是滿的') },
  bus: { name: '末班車', type: '戰術', n: 20, rare: 9, cost: 22, text: n => `開打 ${n} 秒後，場上的怪每秒掉 4% 的血（Boss 1%）`, saw: k => (k ? `多打 ${Math.round(k)}` : '沒用到，車還沒來就打完了') },
  wish: { name: '許願星', type: '招募', n: 1, rare: 10, cost: 24, text: () => '一場一次：下一次湊成二星的夥伴，直接變三星', saw: () => '還沒許願：下一次湊成二星就會用掉' },
  pill: { name: '後悔藥', type: '戰術', n: 1, rare: 10, cost: 24, text: () => '一場一次：心會歸零的時候，這一波不算，回到開打之前重新擺位置', saw: () => '心還沒歸零，先留著' },
};
// 稀有度：由低到高 10 級，所有牌子的名字和顏色都從這裡拿（ink 是牌子上的字色）。只是標籤，不影響效果和機率。稀有藍、罕見黃是使用者看過畫面後改的，跟最早的規格相反
export const RARITY = [
  ['普通', '#74d463'], ['稀有', '#62b0ff'], ['罕見', '#ffd43f'], ['史詩', '#bb90ff'], ['傳說', '#ff6b5e'], ['神話', '#52e8f4'], ['究極', '#ff7dbb'], ['超級', '#1fb79b'], ['終末', '#8c1c5c', '#fff'],
  ['唯一', 'linear-gradient(90deg, #ff9a94, #ffd76a 25%, #93e58c 50%, #86c6ff 75%, #d3a2ff)'],
].map(([name, color, ink = '#1a1030']) => ({ name, color, ink }));
// 寶物：rare 是第幾級，沒寫的是 1（普通），解鎖的價錢是 4 + 2 × 第幾級；type 是哪一類，沒寫的是「戰力」
// 夥伴：tier 是 1 普通、2 稀有、3 罕見、4 史詩以上，越高越晚才常來（T.odds）；史詩以上是哪一種寫在這裡
const PALS = { endana: 4, turris: 5, signa: 6, dulcia: 4, moira: 5, resona: 5, aquila: 6, umbra: 7, sirocco: 8, ultima: 9, mimis: 10 };
export const rarityOf = id => RARITY[(RELICS[id] ? RELICS[id].rare ?? 1 : PALS[id] ?? UNITS[id].tier) - 1];
export const tierName = n => RARITY[n - 1].name + (n === T.pool.length ? '以上' : '');
export const typeOf = id => RELICS[id].type ?? '戰力';

// 補給站的道具：只有下一次開打有用，自己會發動
export const ITEMS = {
  bento: { name: '便當', cost: 3, n: 2, text: '開打時，全部夥伴多蓋 2 層棉被' },
  net: { name: '黏黏網', cost: 2, n: 6, sec: 3, near: 5, text: '快走進營地的前 6 隻怪，黏在原地 3 秒' },
  rocket: { name: '煙火', cost: 3, n: 0.25, boss: 0.08, crowd: 6, text: '場上有 6 隻怪就點燃：全部受到 25% 血的傷害（Boss 8%）' },
};
// 停靠站：每打完一波，選一站停。招募站一定有開，另外兩站輪流開
export const STOPS = {
  recruit: { name: '招募站', text: `${T.offers} 張牌，可以換一批` },
  forge: { name: '鍛造站', text: `${T.few} 張牌。用素材強化招式，或補一張缺的牌` },
  pact: { name: '盟約站', text: `${T.few} 張牌。盟約增員：選一個盟約，本波人數 +1` },
  supply: { name: '補給站', text: `${T.few} 張牌。補心、偵查後面的怪、買道具` },
};
const snackOf = gold => Math.min(8, Math.floor(gold / 3)) * RELICS.snack.n;
export const relicText = id => RELICS[id].text(RELICS[id].n);
export const TIMED = ['mycena', 'lychnis', 'domina', 'charon', 'scorpia', 'marea', 'agna', 'tetra', 'nebula', 'kanaf', 'cyanea', 'pelagos', 'melissa', 'ursa', 'ovis', 'lamna', 'endana', 'turris', 'signa', 'dulcia', 'moira', 'aquila', 'resona', 'sirocco', 'ultima']; // 有「每幾秒一次」招式的夥伴
export const SOAKS = ['sepia', 'nebula', 'pelagos', 'pagura']; // 會淋濕怪的夥伴
// spot 是現在站在哪：五星「四處為家」的夥伴可以站在另一種地方
export const rangeOf = (id, relics, spot = UNITS[id].spot, mist) => (spot === 'high' ? (UNITS[id].spot === 'high' ? UNITS[id].range : 2.3) + (relics.includes('rod') ? RELICS.rod.n : 0) - (mist === 'dense' ? 0.5 : 0) : UNITS[id].range);
export const blockOf = (id, relics, spot = UNITS[id].spot) => (spot === 'road' ? (UNITS[id].block || 1) + (relics.includes('pot') ? RELICS.pot.n : 0) : 0);
export const roams = u => Boolean(wayOf(u)?.free || UNITS[u.id].both); // 路上和高台都能站：五星選了站位的、蜜米絲
const stand = (u, map) => (roams(u) ? spotAt(u.cell, map) : UNITS[u.id].spot); // 現在算擋路的還是高台的
export const canStand = (u, cell, map) => { const spot = spotAt(cell, map); return Boolean(spot) && (roams(u) || spot === UNITS[u.id].spot); };
export const topUnit = field => [...field].sort((a, b) => b.star - a.star || Boolean(b.shine) - Boolean(a.shine) || UNITS[b.id].tier - UNITS[a.id].tier || a.uid - b.uid)[0]; // 紙皇冠戴在誰頭上
export const isTwin = (u, field) => field.some(o => o !== u && o.id === u.id && near(...xy(u.cell), ...xy(o.cell), 1));
// 蜜米絲現在是誰：旁邊星星最多的夥伴，連星星和累積的能力都一樣（自己的星比較多就用自己的）。別人就是他自己；旁邊沒人、或只有另一面鏡子，也是自己
export const actAs = (u, field) => {
  const o = u.id === 'mimis' && u.cell != null && topUnit(field.filter(o => o.cell != null && o.id !== 'mimis' && near(...xy(u.cell), ...xy(o.cell), 1.5)));
  if (!o) return u;
  const both = k => (o[k] ?? 0) + (u[k] ?? 0);
  return { ...u, id: o.id, star: Math.max(u.star, o.star), forged: o.forged, dAtk: both('dAtk'), dHp: both('dHp'), dig: both('dig') };
};
// 這個夥伴算哪幾個盟約：蜜米絲自己的、和照著的那個人的都算
export const pactsOf = (u, field) => [...new Set([...UNITS[u.id].pacts, ...UNITS[actAs(u, field).id].pacts])];

const pickOne = (list, rng) => list[Math.floor(rng() * list.length)];
const mix = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const ofKind = k => Object.keys(FOES).filter(id => FOES[id].kind === k);
// 一輪十波，開局就決定好；每一波都可以先看到：{ boss, groups: [{ id, route, n, from, gap }], map }。maps：抽到哪四張（drawMaps）
export function makeWaves(rng, ban = null, maps = null) {
  const themes = mix(['fast', 'hard', 'fly', 'thick', 'sore'], rng);
  const side = rng() < 0.5 ? 0 : 1;
  const plan = [['plain'], ['plain', themes[0]], null, [themes[0], themes[1]], [themes[1], themes[2]], null, [themes[2], themes[3]], null, [themes[3], themes[4], 'plain'], null];
  const at = plan.map((_, i) => (maps ? { map: maps[LEGS.findIndex(two => two[0].waves.includes(i + 1))] } : {}));
  return plan.map((kinds, i) => {
    const map = mapOf(at[i], i + 1);
    if (kinds) return T.eliteAt.includes(i + 1) ? elite(crowd(kinds, i, (side + i) % 2, rng, map), rng) : crowd(kinds, i, (side + i) % 2, rng, map);
    const b = T.bossAt.indexOf(i + 1);
    return bossWave(Object.keys(BOSSES)[b], themes[b] ?? 'plain', i, (side + b) % 2, rng, map);
  }).map((w, i) => Object.assign(fence(w, ban, rng), at[i]));
}
const other = (map, r) => (r + 1) % map.routes.length; // 另一條路。只有一條的時候就是同一條
// 出擊前封鎖：ban 是一種特性（KINDS）或一種怪（FOES）。被封鎖的從剩下的裡面重抽，數量、路線、強度都不變；Boss 不受影響。
// 封一種怪就換同一類的別種；封整類就換這一波還沒有的那幾類
const barred = (id, ban) => ban !== null && (id === ban || FOES[id]?.kind === ban);
function fence(w, ban, rng) {
  const to = {};
  for (const g of w.groups) {
    if (!barred(g.id, ban)) continue;
    const here = w.groups.map(x => FOES[x.id]?.kind);
    const left = Object.keys(FOES).filter(id => !barred(id, ban));
    const same = left.filter(id => FOES[id].kind === FOES[g.id].kind);
    to[g.id] ??= pickOne(same.length ? same : left.filter(id => FOES[id].kind !== 'plain' && !here.includes(FOES[id].kind)), rng);
    g.id = to[g.id];
    if (!w.boss && !g.elite) g.gap = FOES[g.id].kind === 'fast' ? 0.7 : 1.15;
  }
  return w;
}
export const banName = ban => KINDS[ban]?.full ?? FOES[ban]?.name ?? '';
export const banWhy = (ban, hard = []) => { // 不能封鎖的原因，可以就是空字串
  if (!Object.hasOwn(KINDS, ban) && !Object.hasOwn(FOES, ban)) return '只能封鎖一般的怪，Boss 不行';
  if (!ofKind('plain').some(id => !barred(id, ban))) return `第 1 波只有${KINDS.plain.full}，沒有別的可以補`;
  return ban === 'fly' && hard.includes('raid') ? '「空襲增援」會多派飛行怪來，兩個不能一起用' : '';
};
export const hardWhy = (id, ban) => (id === 'raid' && ban === 'fly' ? '本場封鎖了飛行怪，這個條件會多派牠們來，兩個不能一起用' : '');
// 盟約試煉的條件：新的打法和組合，不加怪的血。tier 是第幾階才選得到，n 是幾點，vs 是怎麼應付
export const HARD = {
  raid: { name: '空襲增援', tier: 1, n: 3, text: `第 ${T.hard.raid.since} 波開始，另一條路會多飛來一群飛行怪`, vs: '高台多帶一兩個，站在兩條路都打得到的地方' },
  plate: { name: '裝甲強化', tier: 1, n: 1, text: `菁英怪多一層厚護甲，改成蓄力打一下重的；打完 ${T.hard.plate.sec} 秒沒有護甲，還多痛 ${T.hard.plate.more * 100}%`, vs: '擋住牠，等牠出手；魔法和灼燒不怕護甲' },
  thin: { name: '補給限制', tier: 1, n: 1, text: `每一波最多「換一批」${T.hard.thin.rolls} 次；Boss 的寶箱多 ${T.hard.thin.more} 個選項`, vs: '想要的牌先留著，寶物多一個好挑' },
  chase: { name: '精英追擊', tier: 2, n: 3, text: `第 ${T.hard.chase.at.join('、')} 波多一隻菁英怪；打贏牠，下一站多一次強化絕技的機會`, vs: '留一個打得痛的夥伴顧那條路' },
  omen: { name: '頭目新招', tier: 2, n: 2, text: `Boss 每 ${T.hard.omen.every} 秒打一次紅色的格子：上面的夥伴掉 ${T.hard.omen.hurt * 100}% 的血，暈 ${T.hard.omen.stun} 秒`, vs: '紅色格子開打前就看得到，換位置躲開' },
  rush: { name: '一擁而上', tier: 3, n: 2, text: '每一波的怪不再分批，一起衝出來', vs: '一次打一群的招式、拖慢和路障' },
  twin: { name: '雙頭目', tier: 3, n: 3, text: `第 8、10 波有兩隻 Boss 從兩條路一起來，血各剩 ${T.hard.twin.hp * 100}%`, vs: '兩條路都要有人擋，先集中打掉一隻' },
};
// 頭目新招打哪幾格：每隻 Boss 的形狀不一樣，[左右, 上下]。中心是怪會走的路
export const SHAPES = {
  dryas: { name: '樹根', at: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] }, bashmu: { name: '流沙', at: [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]] }, lanterna: { name: '水柱', at: [[0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [1, 0]] },
  procella: { name: '落雷', at: [[0, 0], [-2, 0], [2, 0], [-1, -1], [1, 1], [1, -1], [-1, 1]] }, cerbos: { name: '火線', at: [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]] },
};
export const PAIR = { dryas: 'lanterna', bashmu: 'dryas', lanterna: 'dryas', procella: 'bashmu', cerbos: 'lanterna' }; // 雙頭目：跟誰一起來
function zoneOf(boss, map, rng) {
  const cells = c => SHAPES[boss].at.map(([dx, dy]) => [xy(c)[0] + dx, xy(c)[1] + dy]).filter(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS).map(([x, y]) => cellAt(x, y)).filter(c => spotAt(c, map));
  return cells(pickOne(cellsOf('road', map).filter(c => xy(c)[0] > 1 && xy(c)[0] < 8 && cells(c).length > 2), rng));
}
const crowded = (run, no) => run.crew > 0 && (no > T.waves || (run.mode?.kind === 'pact' && run.mode.id === '3')); // 人口 +1 之後怪也變多的那幾波：平常的前十波照舊，才是真的獎勵
export const prizeName = run => (run.waves[run.no - 2]?.boss ? '王關獎勵' : '追擊獎勵'); // 這次強化絕技的機會是怎麼來的
function harden(run) { // 把條件寫進每一波，一波只寫一次：開打前就看得到，存檔也一起存
  const on = id => run.hard.includes(id), K = T.hard;
  if (run.hard.length || run.crew) run.waves.forEach((w, i) => {
    if (w.hard) return;
    w.hard = true;
    const no = i + 1, past = no - T.waves, main = w.groups[0], lead = w.groups.find(g => FOES[g.id]), map = mapOf(w, no);
    if (crowded(run, no)) for (const g of w.groups) if (FOES[g.id] && !g.elite) g.n += Math.max(1, Math.round(g.n * K.crowd.more));
    if (on('chase') && (K.chase.at.includes(no) || (past > 0 && past % 3 === 1))) w.groups.push({ id: lead.id, route: lead.route, n: 1, from: lead.from + 4, gap: 1, elite: pickOne(Object.keys(ELITES), run.rng), hunt: true });
    const birds = ofKind('fly').filter(id => !barred(id, run.ban));
    if (on('raid') && no >= K.raid.since && birds.length) w.groups.push({ id: pickOne(birds, run.rng), route: other(map, main.route), n: Math.max(2, Math.round(amount(Math.min(i, T.waves - 1)) * K.raid.n)), from: K.raid.from, gap: 0.9 });
    if (on('twin') && w.boss && no > T.bossAt[1]) {
      main.twin = w.boss;
      w.groups.push({ id: PAIR[w.boss], route: other(map, main.route), n: 1, from: main.from + 2, gap: 1, twin: w.boss });
    }
    if (on('rush')) for (const g of w.groups) Object.assign(g, { from: 0.5 + (g.from - 0.5) * K.rush.from, gap: g.gap * K.rush.gap });
    if (on('omen') && w.boss) w.zone = zoneOf(w.boss, map, run.rng);
  });
}
// 加碼：會引來哪幾隻，只看這一波原本有什麼怪，重開、重算都一樣。挑這一波還沒有的種類，走怪最少的那條路
export const betOf = w => w.groups.filter(g => g.bet).length; // 這一波加了幾隻
export function betsOf(w, no, ban = null) {
  if (w.boss) return [];
  const base = w.groups.filter(g => !g.bet), list = [...base], ids = Object.keys(FOES), { routes } = mapOf(w, no);
  const free = ids.filter(id => FOES[id].kind !== 'plain' && !barred(id, ban)), rng = dice(base.reduce((n, g) => (n * 31 + ids.indexOf(g.id) * 7 + g.n * 3 + g.route) % 1e9, no));
  T.bet.hp.forEach((_, i) => {
    const fresh = free.filter(id => list.every(g => FOES[g.id].kind !== FOES[id].kind));
    const load = routes.map((_, r) => list.reduce((n, g) => n + (g.route !== r ? 0 : g.elite ? 3 : g.n), 0));
    list.push({ id: pickOne(fresh.length ? fresh : free, rng), route: load.indexOf(Math.min(...load)), n: 1, from: T.bet.from + i * T.bet.late, gap: 1, elite: pickOne(Object.keys(ELITES), rng), bet: i + 1 });
  });
  return list.slice(base.length);
}
export const lured = (w, no, ban, n) => ({ ...w, groups: [...w.groups.filter(g => !g.bet), ...betsOf(w, no, ban).slice(0, n)] }); // 加 n 隻的話，這一波長怎樣
export function raise(run, n) { // 改成加 n 隻
  if (run.phase !== 'shop' || !Number.isInteger(n) || n < 0 || n > betsOf(run.wave, run.no, run.ban).length) return false;
  run.wave.groups = lured(run.wave, run.no, run.ban, n).groups;
  return true;
}
// 打完之後說猜得準不準：同一隊同樣站法，最多加幾隻還是一隻都不會漏。-1 是不加也會漏；n 是已經確定擋得住的，從那裡往上試
export function roomFor(units, w, no, ban, opt, n = -1) {
  while (n < T.bet.hp.length && !resolve(units, lured(w, no, ban, n + 1), no, opt).leaks) n++;
  return n;
}
const amount = i => Math.round(T.count[0] + T.count[1] * i);
function crowd(kinds, i, r, rng, { more = 1, routes: { length } }) { // 每種怪走不一樣的路；r 是從哪一邊開始
  const share = kinds.length === 1 ? [1] : kinds.length === 2 ? [0.6, 0.5] : [0.45, 0.4, 0.35];
  return { boss: null, groups: kinds.map((k, j) => ({ id: pickOne(ofKind(k), rng), route: (r * (length - 1) + j) % length, n: Math.max(2, Math.round(amount(i) * share[j] * more)), from: 0.5 + j * 3, gap: k === 'fast' ? 0.7 : 1.15 })) };
}
function elite(w, rng) { // 第一群怪裡挑兩隻，換成一隻菁英怪
  const g = w.groups[0];
  g.n = Math.max(2, g.n - 2);
  w.groups.push({ id: g.id, route: g.route, n: 1, from: g.from + 2.5, gap: 1, elite: pickOne(Object.keys(ELITES), rng) });
  return w;
}
function bossWave(id, kind, i, route, rng, map) {
  const pal = { id: pickOne(ofKind(kind), rng), n: Math.round(amount(i) * 0.7 * (map.more ?? 1)), from: 1, gap: 1.1 };
  if (map.routes.length > 2) return { boss: id, groups: [{ id, route: 1, n: 1, from: 2, gap: 1 }, { ...pal, route: 0, n: Math.ceil(pal.n / 2), gap: 2.2 }, { ...pal, route: 2, n: Math.floor(pal.n / 2), gap: 2.2 }] }; // 三條路：Boss 走中間，小怪分兩邊
  route = map.routes.length > 1 ? route : 0;
  return { boss: id, groups: [{ id, route, n: 1, from: 2, gap: 1 }, { id: pal.id, route: other(map, route), n: pal.n, from: 1, gap: 1.1 }] };
}
const FARBOSS = ['cerbos', 'dryas', 'bashmu', 'lanterna', 'procella']; // 跟著地圖輪
// 無限模式的一波：每三波一隻 Boss，前一波有菁英怪，其他是三種怪混著來
function moreWave(no, rng, map) {
  const kinds = mix(Object.keys(KINDS), rng);
  const r = rng() < 0.5 ? 0 : 1;
  const k = no - T.waves;
  if (k % 3 === 2) return elite(crowd(kinds.slice(0, 3), T.waves - 1, r, rng, map), rng);
  return k % 3 ? crowd(kinds.slice(0, 3), T.waves - 1, r, rng, map) : bossWave(FARBOSS[(k / 3 - 1) % FARBOSS.length], kinds[0], T.waves - 1, r, rng, map);
}
// 第 10 波後的下一波在哪張：跟著五個地區輪，一張三波；有兩張的那一段，走上次沒走的那一張。沒抽過地圖的一場不換
function farMap(run, no) {
  const been = run.waves.map((w, i) => mapOf(w, i + 1)), next = mapAt(no);
  if ((no - T.waves - 1) % 3) return been.at(-1);
  const two = LEGS.find(two => two.includes(next)) ?? [next];
  return two.find(m => m !== been.findLast(b => two.includes(b))) ?? next;
}
export function foeStats(id, wave) {
  const past = Math.max(0, wave - T.waves); // 無限模式的第幾波
  const [hp, atk] = [T.more ** past, T.moreAtk ** past];
  if (BOSSES[id]) { // 前十波各出場一次；再來的時候，先補到第 10 波的強度再往上加
    const late = past ? T.waves - (T.bossAt[Object.keys(BOSSES).indexOf(id)] ?? T.waves) : 0;
    return { ...BOSSES[id], hp: Math.round(BOSSES[id].hp * T.boss * T.foeHp ** late * hp), atk: Math.round(BOSSES[id].atk * T.boss * T.foeAtk ** late * atk) };
  }
  const f = FOES[id];
  const n = wave - past - 1;
  return { ...f, hp: Math.round(f.hp * T.base * T.foeHp ** n * hp), atk: Math.round(f.atk * T.foeAtk ** n * atk), armor: f.armor ? f.armor + n : 0 };
}

// 旁聽證：待機區最前面的兩個，也算進盟約
export const guest = (units, relics) => (relics.includes('pass') ? units.filter(u => u.cell == null).sort((a, b) => a.seat - b.seat).slice(0, RELICS.pass.n) : []);
// 每個盟約場上有幾「種」夥伴 → 第幾級。boosts：強化過的；plus：增員、立約多算的一種
export function bonuses(units, { boosts = [], plus = [], relics = [], boon = NONE } = {}) {
  const field = units.filter(u => u.cell != null);
  const of = new Map([...field, ...guest(units, relics)].map(u => [u.id, pactsOf(u, field)])), on = [...of.keys()];
  plus = [...plus, ...field.filter(u => wayOf(u)?.all).flatMap(u => UNITS[u.id].pacts), ...new Set(field.map(u => wayOf(u)?.pact).filter(Boolean))]; // 五星：同一種盟約只多算一種
  if (relics.includes('badge')) { // 同鄉徽章：人最多的地區多算一種
    const [most, n] = Object.keys(REGIONS).map(r => [r, on.filter(x => UNITS[x].region === r).length]).sort((a, b) => b[1] - a[1])[0];
    if (n > 1) plus.push(most);
  }
  return Object.fromEntries(Object.entries(PACTS).map(([id, r]) => {
    const count = on.filter(x => of.get(x).includes(id)).length + plus.filter(x => x === id).length;
    const level = needOf(id).filter(n => count >= n).length;
    const up = boosts.filter(x => x === id).length, core = Object.hasOwn(REGIONS, id); // 地區強化幾次，絕技就多放幾次
    const n = !level ? 0 : r.n[core ? level - 1 : up ? 1 : 0];
    const k = !level ? 0 : boon.pact + (boon.big !== 'pact' || !core ? 0 : T.big.pact[id === boon.bond ? 'more' : 'less']); // 盟約強度多幾成
    return [id, { count, level, up, k, n: r.grow ? n : n * (1 + k) }];
  }));
}

// 一個夥伴現在的能力值，和每一筆加成從哪裡來。說明小卡和打架用同一份，數字一定一樣。
// 百分比先相加再乘，不會越乘越多
const TEMPO = { tintinna: s => 0.35 + 0.15 * s, signa: s => 0.2 + 0.1 * s }; // 讓旁邊的夥伴出手快幾成
const HYPE = s => 0.15 * s; // 席格娜每 5 秒讓大家多痛幾成
export function powerOf(u, field, no, { gold = 0, relics = [], mist, lost = 0, crew = 0, map = mapAt(no), boon = NONE } = {}) {
  const me = actAs(u, field);
  const d = UNITS[me.id];
  const has = id => (relics.includes(id) ? RELICS[id].n : 0);
  const on = u.cell != null; // 在待機區的人還拿不到場上的加成
  const [x, y] = on ? xy(u.cell) : [0, 0];
  const list = field.filter(o => o.cell != null);
  const empty = on ? Math.max(0, fieldMax(no, [], crew) - list.length) : 0;
  const share = [ // [名字, 多幾成, 從哪裡來]
    ['全家福', on && new Set(list.map(o => UNITS[o.id].region)).size >= 4 ? has('photo') : 0, '寶物'],
    ['紙皇冠', on && has('crown') && u.uid === topUnit(list)?.uid ? has('crown') - 1 : 0, '寶物'],
    ['倒影', me === u ? 0 : 0.5 * lvOf(u)],
    ['閃耀', u.shine ? T.shine.n : 0],
    ['五星', wayOf(u)?.n ?? 0],
    ['小星星貼紙', on && u.star === 1 ? has('sticker') : 0, '寶物'],
  ];
  const dig = me.dig ?? 0; // 芙碧娜自己挖到的；其他永久加成都是雅絲黛給的
  const sum = (base, flat, parts) => {
    const from = flat.filter(a => a[1]).map(([name, n]) => ({ name, n }));
    const raw = base + from.reduce((n, a) => n + a.n, 0);
    for (const [name, k, of, dot = 1] of parts) if (k) from.push({ name, n: Math.round(raw * k * dot) / dot, k, ...(of && { of }) }); // dot：留到小數第一位，一級只多 1% 才不會被吃掉
    return { base, now: Math.round((base + from.reduce((n, a) => n + a.n, 0)) * 10) / 10, from };
  };
  const grow = T.grow[me.star - 1];
  const spot = on ? stand(u, map) : d.spot;
  const bell = on ? list.map(o => [o, actAs(o, list)]).filter(([o, m]) => TEMPO[m.id] && o.uid !== u.uid && near(x, y, ...xy(o.cell), rangeOf(m.id, relics, stand(o, map), mist))).map(([o, m]) => [UNITS[o.id].name, TEMPO[m.id](lvOf(m))]).sort((a, b) => b[1] - a[1])[0] : null; // 不會疊加，算最快的那一個
  const fast = [bell ?? ['', 0], ['雙人睡袋', on && isTwin(u, list) ? has('sleepbag') : 0]].filter(a => a[1]).map(([name, n]) => ({ name, n }));
  return {
    atk: sum(Math.round(d.atk * grow), [['挖寶', dig], ['星光祝福', (me.dAtk ?? 0) - dig], [`剩 ${gold} 金幣`, on && me.id === 'saltatrix' ? 2 * lvOf(me) * gold : 0]], [...share, [`空椅子 ${empty} 個`, empty * has('emptychair'), '寶物'], ['宵夜', on && has('snack') ? snackOf(gold) : 0, '寶物'], [`停電蠟燭：少 ${lost} 顆心`, on ? lost * has('candle') : 0, '寶物'], ['永久天賦', boon.atk, undefined, 10], ['先制專精', boon.big === 'rush' ? T.big.rush.atk : 0, '本場天賦', 10]]),
    hp: sum(Math.round(d.hp * grow), [['挖寶', dig * 8], ['星光祝福', (me.dHp ?? 0) - dig * 8]], [...share, ['大鐵鍋', on && spot === 'road' && has('pot') ? 0.4 : 0, '寶物'], ['永久天賦', boon.hp]]),
    every: { base: d.every, now: d.every / (1 + fast.reduce((n, a) => n + a.n, 0)), from: fast },
  };
}

// 霧象：無限模式每換一張地圖，兩種挑一種。每一種都有好有壞，逼玩家調整隊伍
export const MISTS = {
  dense: { name: '濃霧', bad: '高台的夥伴打得比較近', good: '怪的血少 20%', hp: 0.8 },
  rush: { name: '急風', bad: '怪走路快 25%', good: '怪的血少 20%', hp: 0.8, speed: 1.25 },
  iron: { name: '鐵鏽', bad: '怪多一層硬殼，每一下少痛 8', good: '每波多 4 金幣', armor: 8, gold: 4 },
  damp: { name: '潮濕', bad: '灼燒的傷害少一半', good: '怪一進場就淋濕 2' },
  arid: { name: '乾燥', bad: '淋濕最多 2 層', good: '灼燒可以多疊 4 層' },
  crown: { name: '王冠', bad: '每一波多一隻菁英怪', good: '打贏一隻多拿 3 金幣' },
  hush: { name: '寂靜', bad: '大招能量慢 30%', good: '招式轉得快 40%' },
};
export const mistDue = no => no > T.waves && (no - T.waves - 1) % 3 === 0; // 換地圖的那一波要挑
// 每日挑戰、約戰、營地試煉的條件：一開始就固定。n 是幾點，用來挑每日挑戰的條件
export const RULES = {
  noroll: { name: '不換一批', n: 1, text: '不能「換一批」' },
  quick: { name: '急行軍', n: 1, text: '怪走路快 15%', speed: 1.15 },
  bitter: { name: '藥太苦', n: 1, text: '補血的效果少一半' },
  poor: { name: '省著花', n: 2, text: '每一波少 2 金幣', gold: -2 },
  small: { name: '六人行', n: 2, text: '最多上場 6 個' },
  frail: { name: '三顆心', n: 2, text: '只有 3 顆心' },
  thick: { name: '厚皮', n: 2, text: '怪的血多 15%', hp: 1.15 },
  early: { name: '頭目趕路', n: 2, text: '前三隻 Boss 都提早一波來' },
  elites: { name: '菁英潮', n: 3, text: '第 4 波開始，每一波多一隻菁英怪' },
};
const twist = (rules, mist, k, one = 1) => [...rules.map(id => RULES[id]), MISTS[mist]].reduce((n, x) => (one ? n * (x?.[k] ?? 1) : n + (x?.[k] ?? 0)), one);
// 這一輪的怪和平常差多少：說明小卡和打架用同一份
export const foeNow = (id, no, { rules = [], mist = null, tough = 0 } = {}) => {
  const f = foeStats(id, no);
  return { ...f, hp: Math.round(f.hp * twist(rules, mist, 'hp') * (1 + tough)), speed: f.speed * twist(rules, mist, 'speed'), armor: f.armor + (BOSSES[id] ? 0 : twist(rules, mist, 'armor', 0)) };
};

// 打一波 ------------------------------------------------------------------
const letGo = o => { if (o.held) o.held.held -= o.size; o.held = null; }; // 放開擋著牠的夥伴。Boss 佔 2 個位子
// 畫面每一格呼叫 step；發生的事放進 f.events，畫面拿去放特效（log = false 就不記，量難度用）
export function createFight(units, wave, no, { gold = 0, relics = [], boosts = [], plus = [], items = [], rules = [], hard = [], crew = 0, mist = null, lost = 0, boon = NONE, tough = 0, calm = false, log = true } = {}) {
  const field = units.filter(u => u.cell != null);
  const perks = bonuses(units, { boosts, plus, relics, boon });
  const has = id => (relics.includes(id) ? RELICS[id].n : 0);
  const used = Object.fromEntries(relics.map(id => [id, 0])); // 每個寶物這一波幫了多少忙
  const empty = Math.max(0, fieldMax(no, [], crew) - field.length);
  const whole = has('photo') && new Set(field.map(u => UNITS[u.id].region)).size >= 4;
  const top = has('crown') ? topUnit(field) : null;
  const map = mapOf(wave, no), marks = marksOf(map, wave);
  const f = {
    t: 0, no, map, perks, boon, fine: Object.values(boon).some(Boolean), log, events: [], bosses: [], casts: 0, cuts: 0, shields: false, leaks: 0, hearts: 0, left: 0, ended: false, fog: 0, burned: 0, revive: perks.nemora.n, foes: [], bees: [], shades: [], uid: 1000, has, relics: used, cut: cutOf(wave, no), broken: false, surge: T.surge.every, rush: 0, plated: hard.includes('plate'), marks, omen: marks[0]?.every, warned: false, vent: T.vent.every, hiss: false,
    arts: calm ? [] : Object.keys(REGIONS).filter(id => perks[id].level > 1).map(id => ({ id, left: 1 + perks[id].up, used: 0, hit: 0 })).sort((a, b) => perks[b.id].count - perks[a.id].count), rest: 0, sear: 0, due: null, // 盟約絕技。calm：算「沒有絕技會怎樣」用的
    aid: Object.fromEntries([...Object.keys(SIDES), 'tartaro'].filter(id => perks[id].level).map(id => [id, 0])), // 附加盟約和地獄烈焰這一波幫了多少忙
    now: id => foeNow(id, no, { rules, mist, tough }), mist, wetMax: mist === 'arid' ? 2 : T.maxWet, charge: mist === 'hush' ? 0.7 : 1, turn: mist === 'hush' ? 0.4 : 0, bitter: rules.includes('bitter') ? 0.5 : 1, whistle: has('whistle'), glass: has('hourglass'), door: has('door'), pull: 8, late: 1,
    hot: T.maxBurn + perks.burn.n + (mist === 'arid' ? 4 : 0), blaze: 0, on: { awake: 0, glow: 0, thorn: 0, shell: 0, encore: 0, kindle: 0, eagle: 0, sun: 0 }, last: null, fallen: [], hush: 0, coins: 0, seed: 0, items, net: items.includes('net') ? ITEMS.net.n : 0, rocket: items.includes('rocket'), camp: { uid: 0, id: 'camp', atk: 0, d: { pacts: [] }, did: { dmg: 0, extra: 0 } },
    friends: field.map(u => {
      const p = powerOf(u, field, no, { gold, relics, mist, lost, crew, map, boon });
      const me = actAs(u, field);
      const ult = u.shine ? ultOf(u) : null;
      const spot = stand(u, map);
      const d = { ...UNITS[me.id], pacts: pactsOf(u, field), spot, fist: UNITS[me.id].spot === 'road' && spot === 'road', block: blockOf(me.id, relics, spot), range: rangeOf(me.id, relics, spot, mist) };
      const [x, y] = xy(u.cell);
      const twin = has('sleepbag') && isTwin(u, field);
      const hp = p.hp.now;
      const add = (id, on) => { if (has(id) && on) used[id]++; };
      add('pot', d.spot === 'road');
      add('rod', d.spot === 'high');
      add('photo', whole);
      add('sleepbag', twin);
      add('clock', TIMED.includes(me.id));
      add('crown', u === top);
      add('sticker', u.star === 1);
      return { uid: u.uid, id: me.id, skin: me === u ? undefined : u.id, star: u.star, lv: lvOf(me), shine: Boolean(u.shine), five: u.five, way: wayOf(u), aim: u.aim, hype: 0, hypeK: 0, ult, mirror: ult?.id === 'mimis', when: u.when ?? 'full', en: T.shine.start + boon.shine, ward: 0, ready: 0, cell: u.cell, x, y, power: p, atk: p.atk.now, hp, max: hp, d, twin, crown: u === top, held: 0, wait: 0.3, skill: 2, cd: 2, cut: 0, swings: 0, shield: perks.shamayim.n + (items.includes('bento') ? ITEMS.bento.n : 0), stun: 0, down: false, did: { dmg: 0, extra: 0, casts: 0, heal: 0, held: 0, guard: 0 } };
    }),
    coming: wave.groups.flatMap(g => Array.from({ length: g.n }, (_, i) => ({ id: g.id, route: g.route, elite: g.elite, twin: g.twin, hunt: g.hunt, bet: g.bet, nth: g.elite ? NaN : i, at: g.from + i * g.gap }))).sort((a, b) => a.at - b.at),
  };
  if (has('emptychair')) used.emptychair = empty;
  if (has('snack')) used.snack = Math.round(snackOf(gold) * 100);
  if (has('candle')) used.candle = Math.round(lost * has('candle') * 100);
  if (has('pass')) used.pass = guest(units, relics).length;
  f.left = f.coming.length;
  if (perks.call.n) seedling(f);
  return f;
}
// 小苗：米瑟娜倒下、她的大招、召喚盟約都用這個
function sprout(f, cell, hp, atk, did) {
  const [x, y] = xy(cell);
  hp = Math.max(1, Math.round(hp));
  const s = { uid: f.uid++, id: 'sprout', star: 1, lv: 1, cell, x, y, atk, hp, max: hp, d: { ...SPROUT, block: 1 + f.has('pot') }, held: 0, wait: 0.5, skill: 0, swings: 0, shield: 0, stun: 0, down: false, did };
  f.friends.push(s);
  say(f, { t: 'sprout', uid: s.uid });
  return s;
}
const freeRoad = (f, far) => cellsOf('road', f.map).filter(c => !f.friends.some(u => !u.down && u.cell === c)).sort((a, b) => far(a) - far(b));
function seedling(f) { // 召喚盟約：離營地最近的空路
  const left = c => Math.min(...f.map.routes.map(r => (r.step.has(c) ? r.path.length - r.step.get(c) : 99)));
  const cell = freeRoad(f, left)[0];
  if (cell === undefined) return;
  const thick = Math.max(0, ...f.friends.map(u => (u.id === 'sprout' ? 0 : u.max)));
  f.plant = sprout(f, cell, thick * f.perks.call.n, Math.round(thick * 0.05), { dmg: 0, extra: 0, casts: 0, heal: 0, held: 0, guard: 0 });
  f.seed = T.regrow;
  f.aid.call++;
}
// 斷橋：走路的怪比較多的那條路，走過去一半時斷掉。開打前就看得到是哪一條
export function cutOf(wave, no) {
  const map = mapOf(wave, no);
  if (map.trick?.name !== '斷橋') return null;
  const at = [0, 1].map(r => wave.groups.filter(g => g.route === r && FOES[g.id]?.kind !== 'fly').flatMap(g => Array.from({ length: g.n }, (_, i) => g.from + i * g.gap + (map.routes[r].bridge[1] + 0.5) / foeStats(g.id, no).speed)).sort((a, b) => a - b));
  const route = at[1].length > at[0].length ? 1 : 0;
  return at[route].length ? { route, at: at[route][at[route].length >> 1] } : null;
}
const say = (f, e) => { if (f.log) f.events.push(e); };
const cast = (f, u) => { u.did.casts++; say(f, { t: 'cast', uid: u.uid }); };
// 四捨五入。有永久天賦的時候，零頭留到下一下再算：一級只多 1%，不這樣就被吃掉了
const whole = (f, who, key, n) => {
  if (f.fine) who[key] = (n += who[key] ?? 0) - Math.round(n);
  return Math.round(n);
};
const care = (f, m) => 1 + f.boon.heal + (m.hp < m.max * T.perm.aid.at ? f.boon.aid : 0); // 受到的治療是幾倍
// 五星「接力」：最近的幾個人，招式充好、大招能量多一點
function handOver(f, u, { skill, en, most = T.five.most }) {
  const far = m => Math.hypot(m.x - u.x, m.y - u.y);
  for (const m of beside(f, u, T.five.near).filter(m => m !== u && m.id !== 'sprout').sort((a, b) => far(a) - far(b)).slice(0, most)) {
    if (skill) m.skill = 0;
    if (m.shine) m.en += en;
    say(f, { t: 'relay', uid: m.uid, by: u.uid });
  }
}

function wet(f, o, n, by) {
  if (o.hp <= 0 || o.wet >= f.wetMax) return;
  const add = Math.min(n, f.wetMax - o.wet);
  o.wet += add;
  if (by) o.wetBy = by;
  say(f, { t: 'wet', uid: o.uid, n: add, by: by?.uid });
}
const drag = (o, k, t) => Object.assign(o, { slowK: Math.max(o.slowT > 0 ? o.slowK : 0, o.boss ? k / 2 : k), slowT: Math.max(o.slowT, t) }); // 拖慢；Boss 一半
// 灼燒：不會熄，照點火的人裡攻擊最高的那個算；數字每秒跳一次
function light(f, o, n, by) {
  if (!o.burnBy || by.atk > o.burnBy.atk) o.burnBy = by;
  const add = Math.min(n, f.hot - o.burn);
  if (add <= 0) return 0;
  o.burn += add;
  say(f, { t: 'light', uid: o.uid, n: add, by: by.uid });
  return add;
}
function burnTick(f, o) {
  o.fire -= DT;
  if (o.fire > 0) return;
  o.fire = 1;
  const was = o.hp;
  hurtFoe(f, o, Math.max(1, o.burn * T.burn * o.burnBy.atk * (f.mist === 'damp' ? 0.5 : 1) * (1 + f.perks.serusha.k + f.perks.burn.k)), o.burnBy, 'burn', true);
  f.burned += was - Math.max(0, o.hp);
}
export function hurtFoe(f, o, n, by, how, magic) {
  if (o.hp <= 0) return;
  const armor = o.candy > 0 || o.bare > 0 ? 0 : o.armor; // 變成糖果的、露出弱點的沒有硬殼
  if (o.shell > 0 && !(o.candy > 0) && how !== 'burn' && how !== 'lava') {
    o.shell--;
    return say(f, { t: 'clang', uid: o.uid, by: by.uid, how, n: o.shell });
  }
  let more = 0; // 百分比相加，不會越乘越多
  if (f.has('doorstep') && o.pos >= f.map.routes[o.route].path.length - 1 - 3.5) {
    more += f.has('doorstep');
    f.relics.doorstep += Math.min(o.hp, n * f.has('doorstep'));
  }
  if (f.perks.hold.n && (o.slowT > 0 || o.root > 0 || o.dizzy > 0)) {
    more += f.perks.hold.n;
    f.aid.hold += Math.min(o.hp, n * f.perks.hold.n);
  }
  if (f.on.glow > 0) more += 0.25;
  if (o.bare > 0) more += o.boss ? T.cast.more : T.hard.plate.more;
  const kept = Boolean(o.link) && !o.link.out && !halted(o.link) && how !== 'burn' && how !== 'ult'; // 被護盾連著
  if (kept) more -= T.link.n;
  if (by.hype > 0 && how !== 'burn') more += by.hypeK; // 席格娜
  if (o.nap && o.doze) more += o.doze; // 奧薇絲
  if (by.lend && o.burn && how !== 'burn') { // 辛黛拉
    const k = 0.1 + 0.1 * by.lend.lv;
    more += k;
    by.lend.did.extra += Math.min(o.hp, n * k);
  }
  if (f.perks.air.n && o.fly) {
    more += f.perks.air.n;
    f.aid.air += Math.min(o.hp, n * f.perks.air.n);
  }
  if (f.perks.fist.n && by.held > 0 && by.d.pacts.includes('fist')) {
    more += f.perks.fist.n * by.held;
    f.aid.fist += Math.min(o.hp, n * f.perks.fist.n * by.held);
  }
  if (f.perks.tartaro.n && f.blaze && (how === 'burn' || by.d.pacts.includes('tartaro'))) {
    const k = f.blaze * f.perks.tartaro.n;
    more += k;
    f.aid.tartaro += Math.min(o.hp, n * k);
  }
  n *= 1 + more;
  const soak = 0.08 * (f.has('leakcloud') || 1) * (1 + f.perks.bythos.k);
  let real = magic ? n : Math.max(Math.ceil(n * 0.25), n - armor);
  real += o.wet * Math.max(1, f.fine ? n * soak : Math.round(n * soak)); // 每一層淋濕多痛 8%
  real = whole(f, by, 'odd', real);
  if (o.wet && o.wetBy && o.wetBy !== by) o.wetBy.did.extra += Math.min(o.hp, real) * (1 - 1 / (1 + o.wet * soak));
  const was = o.hp;
  by.did.dmg += Math.min(was, real);
  o.hp -= real;
  say(f, { t: 'hit', uid: o.uid, by: by.uid, n: real, how, weak: kept || (!magic && armor > 0 && n - armor < n * 0.5) });
  if (o.tied > 0) for (const x of f.foes) if (x !== o && x.tied > 0) pass(f, x, Math.min(was, real) * x.tieK, x.tieBy);
  if (o.hp <= 0) killed(f, o, by);
  else if (how !== 'burn') {
    if (f.perks.serusha.n && by.d.pacts.includes('serusha')) light(f, o, f.perks.serusha.n, by);
    if (f.perks.burn.n && by.d.pacts.includes('burn')) f.aid.burn += light(f, o, 1, by);
    if (f.perks.hold.n && by.d.pacts.includes('hold')) drag(o, 0.3, 1.5);
    if (by.lend) light(f, o, by.lend.lv, by); // 辛黛拉借的火
    if (by.id === 'resona') light(f, o, 1, by);
    if (f.on.kindle > 0 && by.atk) light(f, o, 1, by);
  }
}
// 紅線傳過去的痛：直接扣，不再算加成，也不會再傳出去
function pass(f, o, n, by) {
  n = Math.round(n);
  if (o.hp <= 0 || !n) return;
  by.did.dmg += Math.min(o.hp, n);
  o.hp -= n;
  say(f, { t: 'hit', uid: o.uid, by: by.uid, n, how: 'tie' });
  if (o.hp <= 0) killed(f, o, by);
}
export const tie = (o, u, t) => Object.assign(o, { tied: Math.max(o.tied, t), tieK: 0.15 + 0.05 * u.lv, tieBy: u });
function bind(f, u, list) { // 莫伊拉：綁在一起 5 秒
  for (const o of list) tie(o, u, 5);
  say(f, { t: 'bind', uid: u.uid, to: list.map(o => o.uid) });
}
function candy(f, o, t) { // 朵琪雅：變成糖果。不咬人、走得慢、沒有硬殼，飛的掉下來
  t = o.boss ? t / 2 : t;
  o.candy = Math.max(o.candy, t);
  drag(o, 0.5, t);
  if (o.fly) Object.assign(o, { fly: false, fell: true });
  say(f, { t: 'candy', uid: o.uid });
}
// 安布蕾的影子兵：撲向最近的怪炸開；撲到一半牠倒了就換一隻，沒有怪就站著等
function haunt(f) {
  for (const s of f.shades) {
    if (!s.to || s.to.out || s.to.hp <= 0) {
      const far = o => Math.hypot(o.x - s.x, o.y - s.y);
      s.to = f.foes.filter(o => !o.out).reduce((m, o) => (!m || far(o) < far(m) ? o : m), null);
    }
    if (!s.to) continue;
    const dx = s.to.x - s.x, dy = s.to.y - s.y, k = (5 * DT) / Math.hypot(dx, dy);
    if (k < 1) {
      s.x += dx * k;
      s.y += dy * k;
      continue;
    }
    s.done = true;
    hurtFoe(f, s.to, s.n, s.by, 'shade', true);
    if (s.by.way?.snare) drag(s.to, 0.5, 3);
  }
  f.shades = f.shades.filter(s => !s.done);
}
// 希洛可：找沒人擋得住的怪（前面沒有空著手的人；飛的只有她擋得住），最靠近營地的先救。回傳要飛去哪一格。
// 走過一半才救；她手上有怪的時候，要快走進營地了才丟下來
const loose = (f, o) => !o.held && !f.friends.some(m => !m.down && m.d.spot === 'road' && (!o.fly || m.id === 'sirocco') && m.held < m.d.block && (f.map.routes[o.route].step.get(m.cell) ?? -1) - 0.4 >= o.pos); // 沒被擋住，前面也沒有空著手的人
function rescue(f, u) {
  const lane = o => f.map.routes[o.route];
  for (const o of front(99)(f, u, f.foes.filter(o => !o.out && goalLeft(f, o) < (u.held ? 4 : 7) && loose(f, o)))) {
    const cell = lane(o).path.map(([x, y]) => cellAt(x, y)).find((c, i) => lane(o).at[i] === '=' && i - 0.4 >= o.pos && !f.friends.some(m => !m.down && m.cell === c));
    if (cell !== undefined) return cell;
  }
}
function whirl(f, o, u) { // 沙塵暴：捲到她面前。不在同一條路就換到她那條
  if (o.held || o.boss) return;
  const far = ([x, y]) => (x - u.x) ** 2 + (y - u.y) ** 2;
  const at = [o.route, ...f.map.routes.keys()].flatMap(route => f.map.routes[route].path.map((p, i) => ({ route, i, d: far(p) }))).reduce((m, s) => (s.d < m.d ? s : m));
  Object.assign(o, { route: at.route, pos: Math.max(0, at.i - 0.5) });
  [o.x, o.y] = posOf(f.map, o.route, o.pos);
}
// 鏡中大招：隊友上一個放的那招；還沒人放過，就放現在照著的那個人的
const echo = (f, u) => f.last ?? (u.skin ? ultOf({ id: u.id }) : { id: 'bythos', ...REGIONS.bythos.ult });
// 補血：一個人幫另一個人
function mendBy(f, m, n, u) {
  n = Math.min(m.max - m.hp, n * f.bitter * care(f, m));
  if (n <= 0) return;
  m.hp += n;
  u.did.heal += n;
  say(f, { t: 'heal', uid: m.uid, n: Math.ceil(n), by: u.uid });
}
function stoke(f, n, by) { // 疊地獄烈焰，記下是誰疊的
  n = Math.min(n, T.blaze - f.blaze);
  f.blaze += n;
  by.did.blaze = (by.did.blaze ?? 0) + n;
}
function killed(f, o, by) {
  letGo(o);
  o.out = true;
  o.cast = 0;
  f.left--;
  say(f, { t: 'kill', uid: o.uid });
  if (f.perks.tartaro.n) stoke(f, o.burn ? 2 : 1, by);
  if (o.coin && f.coins < 3) {
    f.coins++;
    say(f, { t: 'coin', uid: o.uid });
  }
  if (o.elite === 'split') for (let i = 0; i < ELITES.split.n; i++) {
    f.left++;
    enter(f, o.id, o.route, { pos: Math.max(0, o.pos - i * 0.45), small: true });
  }
  const sweet = o.candy > 0 ? f.friends.find(u => u.id === 'dulcia' && !u.down && (u.way?.burst || u.way?.treat)) : null; // 朵琪雅的五星：糖果倒下
  if (sweet?.way.burst) for (const x of f.foes.filter(x => !x.out && !(x.candy > 0) && near(x.x, x.y, o.x, o.y, 1.6)).slice(0, sweet.way.burst)) candy(f, x, 2);
  if (sweet?.way.treat) {
    const m = weakest(everyone(f).filter(m => m.hp < m.max));
    if (m) mendBy(f, m, m.max * sweet.way.treat, sweet);
  }
  for (const u of f.friends) if (u.id === 'luciola' && !u.down && near(u.x, u.y, o.x, o.y, u.d.range)) {
    u.atk += 2 * u.lv;
    u.did.casts++;
    say(f, { t: 'grow', uid: u.uid, n: 2 * u.lv });
  } else if (u.id === 'asphodel' && !u.down && near(u.x, u.y, o.x, o.y, u.d.range)) {
    const m = weakest(beside(f, u, u.d.range).filter(m => m.hp < m.max));
    if (m) {
      cast(f, u);
      mendBy(f, m, 26 * u.lv, u);
    }
  } else if (u.id === 'umbra' && !u.down && near(u.x, u.y, o.x, o.y, u.d.range)) {
    cast(f, u);
    f.shades.push({ by: u, x: o.x, y: o.y, n: Math.round(o.max * (0.2 + 0.1 * u.lv)), to: null, t: f.t });
  } else if (u.id === 'ultima') u.skill -= 2;
  if (by.id === 'barona' && !by.down) { // 打倒一隻，旁邊的都嚇退
    const list = f.foes.filter(x => x !== o && close(by, x));
    if (list.length) cast(f, by);
    for (const x of list) shove(f, x, by.lv, by);
    mendBy(f, by, by.max * (0.06 + 0.04 * by.lv), by);
  } else if (by.id === 'orthra' && o.burn) for (const x of f.foes) if (x !== o && !x.out && near(x.x, x.y, o.x, o.y, 1.5)) light(f, x, by.lv, by); // 火跳到旁邊
  const around = f.has('leakcloud') || f.has('popcorn') || f.has('matchbox') ? f.foes.filter(x => !x.out && x !== o && near(x.x, x.y, o.x, o.y, 1.5)) : [];
  if (f.has('leakcloud') && o.wet && around.length) {
    say(f, { t: 'spill', uid: o.uid });
    for (const x of around) if (x.wet < f.wetMax) {
      f.relics.leakcloud++;
      wet(f, x, o.wet, o.wetBy);
    }
  }
  if (f.has('matchbox') && o.burn && around.length) {
    say(f, { t: 'spread', uid: o.uid });
    for (const x of around) {
      f.relics.matchbox += Math.min(o.burn, f.hot - x.burn);
      light(f, x, o.burn, o.burnBy);
    }
  }
  if (f.has('popcorn') && around.length) {
    say(f, { t: 'pop', uid: o.uid });
    for (const x of around) if (x.hp > 0) {
      f.relics.popcorn++;
      hurtFoe(f, x, o.max * (o.boss ? 0.1 : f.has('popcorn')), by, 'pop', true);
    }
  }
}
function hurtFriend(f, u, n, by, shared = false) {
  if (u.down) return;
  if (u.hide > 0) return say(f, { t: 'block', uid: u.uid });
  const turtle = !shared && u.id !== 'chelonia' && !u.shield && f.friends.find(o => o.id === 'chelonia' && !o.down && near(o.x, o.y, u.x, u.y, 1.5));
  if (turtle) {
    const cut = n * (0.3 + 0.1 * turtle.lv);
    n -= cut;
    turtle.did.guard += cut;
    say(f, { t: 'guard', uid: turtle.uid, to: u.uid });
    hurtFriend(f, turtle, cut / 2, by, true);
  }
  if (u.shield > 0) {
    u.shield--;
    say(f, { t: 'block', uid: u.uid });
    if (f.perks.shamayim.k) u.hp = Math.max(f.on.awake > 0 ? 1 : 0, Math.min(u.max, u.hp + n * f.perks.shamayim.k)); // 夏瑪因的盟約強度
  } else {
    const wall = u.d.spot === 'road' ? f.perks.guard.n : 0;
    if (wall) f.aid.guard += n * wall;
    const less = Math.min(0.9, wall + (f.on.shell > 0 ? 0.5 : 0) + (u.gate > 0 ? 0.5 : 0) + (duel(f, u) ? 0.5 : 0) + f.boon.guard);
    const real = whole(f, u, 'sore', n * (1 + f.fog - less));
    const soak = Math.min(u.ward ?? 0, real); // 緊急後送的護盾先扣
    if (soak) u.ward -= soak;
    u.hp -= real - soak;
    if (f.on.awake > 0) u.hp = Math.max(1, u.hp); // 艾格妮守夜：不會倒下
    say(f, { t: 'ouch', uid: u.uid, n: real, by: by.uid });
    if (f.boon.big === 'rescue' && !u.saved && u.hp > 0 && u.hp < u.max * T.big.rescue.at && u.id !== 'sprout') {
      Object.assign(u, { saved: true, ward: u.max * T.big.rescue.ward, wardT: T.big.rescue.sec });
      say(f, { t: 'ward', uid: u.uid });
    }
    if (u.way?.share) for (const x of f.foes) if (x.tied > 0 && x.tieBy === u) pass(f, x, real, u); // 莫伊拉的五星：綁著的一起痛
  }
  if (u.shine) u.en += T.shine.hurt;
  if (f.on.thorn > 0 && u.d.spot === 'road' && by.hp > 0 && by.held === u) hurtFoe(f, by, Math.max(10 * f.thornBy.lv, f.thornBy.atk * 0.8), f.thornBy, 'thorn', true);
  if (u.id === 'opuntia' && by.hp > 0 && by.held === u) {
    cast(f, u);
    for (const o of f.foes.filter(o => !o.out && o.held === u)) hurtFoe(f, o, u.max * (0.06 + 0.03 * u.lv), u, 'thorn', true);
  }
  if (u.id === 'pagura' && by.hp > 0 && by.wet < f.wetMax) {
    cast(f, u);
    wet(f, by, u.lv, u);
  }
  if (u.id === 'cochlea' && !u.hid && u.hp > 0 && u.hp < u.max / 2) {
    u.hid = true;
    u.hide = 2 + u.lv;
    cast(f, u);
  }
  if (f.glass && u.hp > 0 && u.hp < u.max / 3 && u.id !== 'sprout') { // 沙漏：第一次有人快倒了
    f.glass = 0;
    f.relics.hourglass++;
    say(f, { t: 'relic', id: 'hourglass' });
    for (const o of f.foes) if (!o.out) stop(o, 2);
  }
  if (u.hp > 0) return;
  if (f.revive > 0 && u.id !== 'sprout') {
    f.revive--;
    u.hp = Math.ceil((u.max / 2) * (1 + f.perks.nemora.k));
    say(f, { t: 'up', uid: u.uid });
    return;
  }
  u.down = true;
  if (u.id !== 'sprout') f.fallen.push(u);
  for (const o of f.foes) if (o.held === u) o.held = null;
  u.held = 0;
  say(f, { t: 'down', uid: u.uid });
  for (const m of f.friends) if (m.way?.avenge && m.id === 'umbra' && !m.down) { // 安布蕾的五星：倒下的夥伴也變成影子兵
    cast(f, m);
    f.shades.push({ by: m, x: u.x, y: u.y, n: Math.round(u.max), to: null, t: f.t });
  }
  if (u.id === 'mycena') {
    cast(f, u);
    bud(f, u, u.cell);
  }
}
const bud = (f, u, cell) => sprout(f, cell, u.max / 2, Math.round(u.atk / 2), u.did); // 米瑟娜種的
const duel = (f, u) => u.id === 'barona' && f.foes.filter(o => !o.out && near(u.x, u.y, o.x, o.y, 1.5)).length === 1; // 巴蘿娜：身邊只有一隻
function shove(f, o, n, by, boss = 0.5) { // 推回去幾格（Boss 半格）
  letGo(o);
  o.pushed = true;
  o.pos = Math.max(0, o.pos - (o.boss ? boss : n));
  [o.x, o.y] = posOf(f.map, o.route, o.pos);
  say(f, { t: 'push', uid: o.uid, by: by.uid });
}
// 閃耀的大招。攻擊低的夥伴用血量來算，擋路的和補血的放起來也有感
const stop = (o, t, more) => Object.assign(o, { dizzy: Math.max(o.dizzy, o.boss ? t / 2 : t), ...more });
const halted = o => o.dizzy > 0 || o.root > 0 || o.scare > 0 || o.candy > 0 || o.pushed; // 停住、纏住、嚇跑、變成糖果、剛被推開：出招和衝鋒都會斷
function cutOff(f, o, by) { // 打斷頭目：這一招不算，要重新等，還露出弱點。被打斷過一次會有防備，下一次打不斷（停住牠只會拖延），那一招放完才解除
  if (o.wary) return;
  Object.assign(o, { cast: 0, aim: null, skill: MOVES[o.id].every, bare: T.cast.sec, wary: true });
  f.cuts++;
  if (by) by.did.cuts = (by.did.cuts ?? 0) + 1;
  say(f, { t: 'cut', uid: o.uid, by: by?.uid });
}
const seen = o => o.cast > 0 && !o.wary && o.cast <= T.cast.time - T.cast.look; // 打得斷、準備了一下子，畫面已經看得清楚了
function ult(f, u, foes) {
  const { id, k, pick, each, team } = u.ult;
  const n = Math.max(u.atk, u.max * T.shine.hp) * k * T.shine.hit;
  if (pick && foes.length) foes = pick(f, u, foes);
  if (!u.mirror) f.last = u.ult;
  u.did.ults = (u.did.ults ?? 0) + 1;
  say(f, { t: 'ult', uid: u.uid, id, to: foes.map(o => o.uid) });
  team?.(f, u);
  for (const o of foes) {
    const real = each?.(f, o, u, n) ?? n;
    if (real) hurtFoe(f, o, real, u, 'ult', true);
  }
  if (u.way?.relay) handOver(f, u, u.way.relay);
}
// 恩黛娜的靈體：飛出去打怪，跟蜜蜂一樣飛。平常一隻、大招（second）多一隻，還在就延長時間。
// 不算人數、不佔位子，席格娜的加速照樣吃得到
function spirit(f, u, life, second = false) {
  const old = f.bees.find(b => b.spirit && b.by === u && b.second === second);
  if (old) old.life = life;
  else f.bees.push({ by: u, x: u.x, y: u.y, to: null, wait: 0, spirit: true, second, life, extra: true });
}
const close = (u, o) => !o.out && (o.held === u || (!o.fly && near(u.x, u.y, o.x, o.y, 1.8))); // 擋住的，還有身邊走路的
function cleave(f, u) { // 圖瑞絲：斬到一隻補一點，最多補 3 隻的份。回傳斬到誰：擋住的，還有身邊走路的
  const list = f.foes.filter(o => close(u, o));
  mendBy(f, u, u.max * (0.02 + 0.02 * u.lv) * Math.min(3, list.length), u);
  if (u.way?.crack) for (const o of list) o.armor = o.shell = 0;
  return list;
}
const hooked = (f, u) => (u.way?.hook ? f.foes.filter(o => !o.out && !o.held && !o.fly && !o.boss && near(u.x, u.y, o.x, o.y, 2.5)).slice(0, Math.min(u.way.hook, roomOf(u) - u.held)) : []); // 圖瑞絲的五星：拖得過來的怪
// 旁邊有人幫忙，出手快多少（算最快的那一個）
const tempo = (f, u, x = u.x, y = u.y) => 1 + Math.max(0, ...f.friends.filter(m => TEMPO[m.id] && m !== u && !m.down && near(x, y, m.x, m.y, m.d.range)).map(m => TEMPO[m.id](m.lv)));
// 能量滿了，現在要不要放？照玩家選的條件；等太久就直接放
function ready(f, u, foes) {
  if (u.en < T.shine.full || !foes.length) return false;
  u.ready += DT;
  if (u.when === 'full' || u.ready > T.shine.wait) return true;
  if (u.when === 'crowd') return foes.length > 2 || foes.some(o => o.boss);
  if (u.when === 'cast') return foes.some(seen) || !(f.bosses.some(o => !o.out) || f.coming.some(c => BOSSES[c.id]));
  return f.friends.some(m => !m.down && m.id !== 'sprout' && m.hp < m.max / 2 && near(u.x, u.y, m.x, m.y, T.shine.range));
}
const weakest = list => list.reduce((m, u) => (!m || u.hp / u.max < m.hp / m.max ? u : m), null);

function act(f, u) {
  const d = u.d;
  const s = u.lv;
  const sees = o => !o.out && (f.on.eagle > 0 || ((d.spot === 'high' || !o.fly || u.id === 'sirocco' || u.id === 'felis') && near(u.x, u.y, o.x, o.y, d.range))); // 鷹眼：多遠都打得到
  let foes = f.foes.filter(sees);
  const mates = r => f.friends.filter(o => !o.down && near(u.x, u.y, o.x, o.y, r));
  // 每隔幾秒的招式
  let quick = 0; // 葛露絲：招式轉得比較快
  for (const m of f.friends) if (m.id === 'grus' && m !== u && !m.down && near(u.x, u.y, m.x, m.y, m.d.range)) quick = Math.max(quick, 0.3 + 0.2 * m.lv);
  u.quick = quick;
  const turn = DT * (1 + f.has('clock') + quick + f.perks.aid.n + f.turn + f.boon.charge);
  u.skill -= turn;
  if (d.pacts.includes('hold') && (u.cut -= turn) <= 0) { // 控制的夥伴：頭目準備出招，就去打斷牠
    const o = f.bosses.find(o => seen(o) && sees(o));
    if (o) {
      u.cut = T.cast.rest;
      cutOff(f, o, u);
    }
  }
  if (f.perks.aid.n && u.skill > 0) f.aid.aid += DT * f.perks.aid.n;
  if (f.has('nightlight') && d.spot === 'road' && !u.held && u.hp < u.max) {
    const n = Math.min(u.max - u.hp, u.max * f.has('nightlight') * DT * care(f, u));
    u.hp += n;
    f.relics.nightlight += n;
  }
  const rest = n => (u.skill = u.cd = n);
  if (u.skill <= 0) {
    if (u.id === 'agna') {
      const m = weakest(mates(d.range).filter(o => o !== u && o.d.spot === 'road' && o.shield < 3));
      if (m) {
        cast(f, u);
        m.shield += s;
        rest(5);
        say(f, { t: 'shield', uid: m.uid, by: u.uid });
      }
    } else if (u.id === 'tetra' && u.held > 0) {
      cast(f, u);
      rest(6);
      for (const o of f.foes.filter(o => o.held === u)) {
        shove(f, o, s, u);
        hurtFoe(f, o, 20 * s, u, 'splash', true);
      }
    } else if (u.id === 'nebula' && foes.length) {
      cast(f, u);
      rest(4);
      for (const o of foes) wet(f, o, s, u);
    } else if (u.id === 'kanaf' && foes.some(o => o.wet > 0)) {
      cast(f, u);
      rest(5);
      for (const o of foes) if (o.wet > 0) hurtFoe(f, o, 70 * s, u, 'bolt', true);
    } else if (u.id === 'mycena' && f.friends.filter(o => o.mom === u && !o.down).length < s) {
      const cell = freeRoad(f, c => (xy(c)[0] - u.x) ** 2 + (xy(c)[1] - u.y) ** 2)[0];
      if (cell !== undefined) {
        cast(f, u);
        rest(5);
        bud(f, u, cell).mom = u;
      }
    } else if (u.id === 'cyanea') {
      const list = mates(d.range).filter(o => o.hp < o.max).sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, 2);
      if (list.length) {
        cast(f, u);
        for (const m of list) mendBy(f, m, 36 * s, u);
        rest(2);
      }
    } else if (u.id === 'pelagos' && foes.length) {
      cast(f, u);
      rest(3);
      for (const o of foes) wet(f, o, 1, u);
    } else if (u.id === 'lychnis' && foes.some(o => o.burn < f.hot)) {
      cast(f, u);
      rest(4);
      light(f, front(1)(f, u, foes.filter(o => o.burn < f.hot))[0], 1 + s, u);
    } else if (u.id === 'domina' && foes.some(o => o.burn)) {
      cast(f, u);
      rest(5);
      for (const o of foes) if (o.burn) hurtFoe(f, o, 12 * s * o.burn, u, 'hell', true);
    } else if (u.id === 'charon' && u.held > 0) {
      cast(f, u);
      rest(Math.max(4, 8 - s));
      const o = biggest(1)(f, u, f.foes.filter(o => o.held === u))[0];
      hurtFoe(f, o, o.max * (0.1 + 0.05 * s) * (o.boss ? 0.25 : 1), u, 'claw', true);
      if (o.hp > 0) shove(f, o, 99, u, 2);
    } else if (u.id === 'scorpia' && foes.length) {
      cast(f, u);
      rest(5);
      const o = biggest(1)(f, u, foes)[0];
      hurtFoe(f, o, o.max * 0.08 * s * (o.boss ? 0.25 : 1), u, 'claw', true);
    } else if (u.id === 'marea' && f.foes.some(o => !o.out && !o.fly)) {
      cast(f, u);
      rest(8);
      const k = 0.3 + 0.2 * s;
      for (const o of f.foes) if (!o.out && !o.fly) shove(f, o, k, u, k / 2);
    } else if (u.id === 'endana' && f.foes.some(o => !o.out)) {
      cast(f, u);
      rest(10);
      spirit(f, u, 2 + 2 * s);
    } else if (u.id === 'turris' && (foes.length || hooked(f, u).length)) {
      cast(f, u);
      rest(5);
      for (const o of hooked(f, u)) {
        whirl(f, o, u);
        say(f, { t: 'push', uid: o.uid, by: u.uid });
      }
      for (const o of cleave(f, u)) {
        if (!o.boss) stop(o, 1.5);
        hurtFoe(f, o, u.atk * (1 + s), u, 'claw', true);
      }
    } else if (u.id === 'signa' && foes.length) {
      cast(f, u);
      rest(5);
      const m = weakest(mates(d.range).filter(o => o.hp < o.max));
      if (m) mendBy(f, m, 50 * s, u);
      for (const m of mates(d.range)) if (!(m.hype > 0 && m.hypeK > HYPE(s))) Object.assign(m, { hype: 5, hypeK: HYPE(s) });
      say(f, { t: 'hype', uid: u.uid });
    } else if (u.id === 'dulcia' && foes.some(o => !(o.candy > 0))) {
      cast(f, u);
      rest(6);
      candy(f, front(1)(f, u, foes.filter(o => !(o.candy > 0)))[0], 2 + s);
    } else if (u.id === 'moira' && f.foes.filter(o => !o.out).length > 1) {
      cast(f, u);
      rest(6);
      bind(f, u, front(2 + s)(f, u, f.foes.filter(o => !o.out)));
    } else if (u.id === 'aquila' && f.foes.some(o => !o.out)) {
      cast(f, u);
      rest(6);
      const list = front(99)(f, u, f.foes.filter(o => !o.out)).sort((a, b) => b.boss - a.boss);
      say(f, { t: 'mark', uid: list[0].uid, by: u.uid });
      if (u.way?.net) {
        const o = list[0];
        o.root = Math.max(o.root, u.way.net * (o.boss ? 0.5 : 1));
        if (o.fly) Object.assign(o, { fly: false, fell: true });
      }
      for (const m of everyone(f)) {
        const o = list.find(o => !o.out); // 倒了就換下一隻
        if (!o || !m.atk) continue;
        const was = o.hp;
        hurtFoe(f, o, m.atk * (0.5 + 0.25 * s), m, 'order', m.d.magic);
        if (m !== u) u.did.extra += was - Math.max(0, o.hp);
      }
    } else if (u.id === 'resona') { // 火和水最多的那隻，整份傳給旁邊：先傳給還差最多的
      const to = o => f.foes.filter(x => x !== o && !x.out && (u.way?.far || near(x.x, x.y, o.x, o.y, 1.6))).map(x => [x, Math.min(o.burn, f.hot - x.burn) + Math.min(o.wet, f.wetMax - x.wet)]).filter(a => a[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 1 + s).map(a => a[0]);
      const o = foes.filter(o => o.burn + o.wet && to(o).length).sort((a, b) => b.burn + b.wet - a.burn - a.wet)[0];
      if (o) {
        const list = to(o);
        cast(f, u);
        rest(4);
        say(f, { t: 'echo', uid: o.uid, by: u.uid, to: list.map(x => x.uid), burn: o.burn, wet: o.wet });
        const n = u.atk * (0.2 + 0.1 * s) * (o.burn + o.wet);
        for (const x of list) {
          if (o.burn) light(f, x, o.burn, u.atk > o.burnBy.atk ? u : o.burnBy);
          if (o.wet) wet(f, x, o.wet, u);
          if (u.way?.clash && x.burn && x.wet) stop(x, 1);
          hurtFoe(f, x, n, u, 'echo', true);
        }
      }
    } else if (u.id === 'sirocco' && d.spot === 'road') {
      const cell = rescue(f, u);
      if (cell !== undefined) {
        cast(f, u);
        rest(Math.max(2, 7 - s));
        say(f, { t: 'dash', uid: u.uid, from: u.cell, had: u.held });
        for (const o of f.foes) if (o.held === u) letGo(o);
        u.cell = cell;
        [u.x, u.y] = xy(cell);
        for (const o of [...f.foes]) if (!o.out && !o.held && near(u.x, u.y, o.x, o.y, 1.6)) { // 落地的風
          if (u.way?.slam) hurtFoe(f, o, u.atk * u.way.slam, u, 'claw', true);
          if (!o.out) shove(f, o, 2, u);
        }
        if (u.way?.cover) for (const m of beside(f, u, 1.5)) if (m.shield < 3) {
          m.shield++;
          say(f, { t: 'shield', uid: m.uid, by: u.uid });
        }
      }
    } else if (u.id === 'ultima' && f.foes.some(o => !o.out)) {
      cast(f, u);
      rest(12);
      for (const o of f.foes) if (!o.out) hurtFoe(f, o, o.max * (0.05 + 0.05 * s) * (o.boss ? 0.25 : o.elite ? 0.5 : 1), u, 'bell', true);
      if (u.way?.toll) handOver(f, u, u.way.toll);
    } else if (u.id === 'melissa' && f.bees.filter(b => b.by === u && !b.extra).length < 2 + s && f.foes.some(o => !o.out)) {
      cast(f, u);
      rest(4);
      f.bees.push({ by: u, x: u.x, y: u.y, to: null, wait: 0 });
    } else if (u.id === 'ursa' && f.foes.some(o => !o.out && near(u.x, u.y, o.x, o.y, 2.3))) {
      cast(f, u);
      rest(5);
      for (const m of mates(1.5)) if (m.atk) {
        Object.assign(m, { pump: 1.5 + 0.5 * s, pumpBy: u });
        say(f, { t: 'pump', uid: m.uid, by: u.uid, n: m.pump });
      }
    } else if (u.id === 'ovis' && f.foes.some(o => close(u, o))) {
      cast(f, u);
      rest(5);
      for (const o of f.foes.filter(o => close(u, o))) {
        Object.assign(o, { dizzy: Math.max(o.dizzy, (1.5 + 0.5 * s) * (o.boss ? 0.5 : 1)), nap: true, doze: 0.2 + 0.1 * s });
        say(f, { t: 'nap', uid: o.uid });
      }
    } else if (u.id === 'lamna') { // 充好了就一直等：有吃得掉的就吃，只剩菁英怪和 Boss 就咬一大口
      const easy = foes.filter(o => !o.boss && !o.elite && o.hp < o.max * biteAt(s)).sort((a, b) => a.hp - b.hp)[0];
      const tough = !easy && foes.every(o => o.boss || o.elite) && weakest(foes);
      if (easy || tough) {
        cast(f, u);
        rest(3);
        say(f, { t: 'eat', uid: (easy || tough).uid, by: u.uid, all: Boolean(easy) });
      }
      if (easy) {
        u.did.dmg += easy.hp;
        easy.hp = 0;
        const n = Math.min(u.max - u.hp, 50 * s * care(f, u));
        u.hp += n;
        u.did.heal += n;
        killed(f, easy, u);
      } else if (tough) hurtFoe(f, tough, u.atk * (1.5 + 0.5 * s), u, 'melee', true);
    }
  }
  if (u.shine) {
    if (u.mirror) u.ult = echo(f, u);
    u.en = Math.min(T.shine.full, u.en + T.shine.sec * DT * f.charge * (1 + f.perks.aid.n + (u.aim === 'quick' ? 0.4 : 0)));
    const all = u.en < T.shine.full ? [] : f.foes.filter(o => !o.out && (u.ult.far || near(u.x, u.y, o.x, o.y, T.shine.range)));
    if (ready(f, u, all) && f.t >= f.hush) { // 大招一次放一個，看得清楚是誰
      f.hush = f.t + T.shine.gap;
      u.en = u.ready = 0;
      ult(f, u, all);
      if (u.aim === 'twice' && !u.doubled) { // 連放：這一波第一次
        u.doubled = true;
        u.en = T.shine.full;
      }
    }
  }
  for (const o of f.bosses) if (o.cast > 0 && halted(o)) cutOff(f, o, u); // 招式和大招停住、推開牠也算他打斷的
  if (u.id === 'pelagos') for (const o of foes) if (!o.boss || s > 1) Object.assign(o, { slowK: Math.max(o.slowT > 0 ? o.slowK : 0, 0.15 + 0.1 * s), slowT: Math.max(o.slowT, 0.15) });
  // 普通攻擊
  let haste = tempo(f, u);
  if (u.twin) haste += f.has('sleepbag');
  if (f.on.encore > 0) haste += 0.6;
  u.lend = f.friends.filter(m => m.id === 'cindra' && m !== u && !m.down && near(u.x, u.y, m.x, m.y, 1.5)).sort((a, b) => b.lv - a.lv)[0]; // 借火給他的辛黛拉
  u.haste = haste;
  u.wait -= DT * haste;
  if (u.shine || u.id === 'lamna') foes = foes.filter(sees); // 大招可能打倒或推走了
  if (u.id === 'sirocco') foes = f.foes.filter(sees); // 可能換了位置
  if (u.wait > 0 || !u.atk || !foes.length) return;
  // 先打自己擋住的，再打最靠近營地的
  let target = foes.reduce((m, o) => {
    const rank = (o.held === u ? 100 : 0) - (f.map.routes[o.route].path.length - o.pos);
    return !m || rank > m.rank ? { o, rank } : m;
  }, null).o;
  if (u.id === 'lamna' && u.skill <= 0) target = weakest(foes); // 嘴巴準備好了：先打血最少的
  if (u.shine) u.en += T.shine.swing;
  u.wait = d.every;
  u.swings++;
  let atk = u.atk;
  if (u.pump) { // 烏爾莎：這一下特別痛
    u.pumpBy.did.extra += atk * (u.pump - 1);
    atk *= u.pump;
    u.pump = 0;
  }
  if (u.id === 'picus') {
    u.ramp = target.uid === u.same ? Math.min(RAMP, u.ramp + 1) : 0;
    u.same = target.uid;
    atk += u.ramp * s;
    if (u.ramp === RAMP) cast(f, u);
  }
  if (u.id === 'orthra' && target.burn) {
    u.did.casts++;
    atk *= 1.4 + 0.3 * s;
  }
  if (duel(f, u)) {
    u.did.casts++;
    atk *= 1.6 + 0.2 * s;
  }
  say(f, { t: 'swing', uid: u.uid, to: target.uid });
  const how = d.fist ? 'melee' : u.id === 'sagitta' ? 'arrow' : d.magic ? 'magic' : 'shot';
  if (u.id === 'saltatrix') {
    u.did.casts++;
    for (const o of foes) hurtFoe(f, o, atk, u, 'melee');
  } else if (u.id === 'volta') {
    u.did.casts++;
    for (const o of [target, ...foes.filter(o => o !== target)].slice(0, 2 + s)) hurtFoe(f, o, atk, u, 'zap', true);
  } else if (u.id === 'turris') {
    for (const o of new Set([target, ...foes.filter(o => o.held === u)])) hurtFoe(f, o, atk, u, 'melee');
  } else if (u.id === 'cerbera') {
    u.did.casts++;
    for (const o of [target, ...foes.filter(o => o !== target)].slice(0, 3)) {
      if (o.burn) mendBy(f, u, u.max * (0.03 + 0.02 * s), u);
      hurtFoe(f, o, atk, u, 'melee');
    }
  } else if (u.id === 'sagitta') {
    if (target.fly) cast(f, u);
    hurtFoe(f, target, atk * (target.fly ? 2 : 1), u, how);
  } else hurtFoe(f, target, atk, u, how, d.magic);
  if (u.id === 'felis' && u.swings % 3 === 0) {
    cast(f, u);
    for (const o of foes) hurtFoe(f, o, atk * (1 + 0.5 * s), u, 'claw');
  } else if (u.id === 'sepia') {
    u.did.casts++;
    wet(f, target, s, u);
  } else if (u.id === 'fennec') {
    u.did.casts++;
    say(f, { t: 'boom', uid: target.uid });
    for (const o of f.foes.filter(o => o !== target && !o.out && near(o.x, o.y, target.x, target.y, 1.2))) hurtFoe(f, o, atk * (0.5 + 0.1 * s), u, 'boom');
  } else if (u.id === 'vipera' && target.hp > 0) {
    u.did.casts++;
    light(f, target, s, u);
  } else if (['orthra', 'cerbera'].includes(u.id) && target.hp > 0 && !target.burn) {
    light(f, target, 1, u);
  } else if (u.id === 'liana' && target.hp > 0) {
    cast(f, u);
    drag(target, 0.5, 1 + 0.5 * s);
    say(f, { t: 'slow', uid: target.uid, by: u.uid });
  }
}

// 蜜蜂：飛到最靠近營地的怪身上一直叮，倒了再找下一隻
function buzz(f) {
  f.bees = f.bees.filter(b => !b.by.down && !(b.spirit && (b.life -= DT) <= 0));
  const goal = f.bees.length ? f.foes.filter(o => !o.out).reduce((m, o) => { const left = f.map.routes[o.route].path.length - o.pos; return !m || left < m.left ? { o, left } : m; }, null)?.o : null;
  for (const b of f.bees) {
    if (b.spirit) { // 靈體：先打會飛的，再打最近的；兩隻不搶同一隻
      const list = f.foes.filter(o => !o.out);
      const free = list.filter(o => !f.bees.some(x => x !== b && x.spirit && x.to === o));
      const far = o => (o.fly ? 0 : 100) + Math.hypot(o.x - b.x, o.y - b.y);
      if (!b.to || b.to.out || (!b.to.fly && free.some(o => o.fly))) b.to = (free.length ? free : list).reduce((m, o) => (!m || far(o) < far(m) ? o : m), null);
    } else if (!b.to || b.to.out) b.to = goal;
    const [tx, ty] = b.to ? [b.to.x, b.to.y] : [b.by.x, b.by.y];
    const far = Math.hypot(tx - b.x, ty - b.y);
    if (far > 0.25) {
      const k = Math.min(1, (3.5 * DT) / far);
      b.x += (tx - b.x) * k;
      b.y += (ty - b.y) * k;
    } else if (b.to && (b.wait -= DT * (b.spirit ? tempo(f, b.by, b.x, b.y) : 1)) <= 0) {
      b.wait = 0.8;
      hurtFoe(f, b.to, b.by.atk * (b.spirit ? 0.5 + 0.15 * b.by.lv : 0.4), b.by, b.spirit ? 'soul' : 'sting', b.spirit);
      if (b.spirit && b.by.way?.haul && !b.to.out) { // 恩黛娜的五星：拉下來
        drag(b.to, 0.5, 1);
        if (b.to.fly) Object.assign(b.to, { fly: false, fell: true });
      }
    }
  }
}
// 菁英怪的本事：補師在這裡，厚殼在 hurtFoe、帶頭在走路的地方、分身在 killed
function eliteAct(f, o) {
  if (o.elite !== 'mend' || o.sick > 0 || (o.skill -= DT) > 0) return;
  o.skill = 3;
  const list = f.foes.filter(x => x !== o && !x.out && x.hp < x.max && !(x.sick > 0) && near(x.x, x.y, o.x, o.y, T.elite.near));
  if (list.length) say(f, { t: 'nurse', uid: o.uid });
  for (const x of list) x.hp = Math.min(x.max, x.hp + x.max * ELITES.mend.n);
}
// 一隻怪進場。small 是分身變出來的小的
// 一群怪進場時的能力：菁英怪、分身出來的小隻、雙頭目（照主要那隻的強度算）、裝甲強化。now 是 foeNow
export function statOf(now, { id, elite, small, twin, bet }, no, plated = false) {
  const s = twin ? { ...now(id), hp: now(twin).hp * T.hard.twin.hp, atk: now(twin).atk * (id === twin ? 1 : T.hard.twin.atk) } : now(id);
  const e = elite ? T.elite : small ? { hp: 0.5, atk: 0.6, speed: 1.1 } : { hp: 1, atk: 1, speed: 1 };
  return { kind: s.kind, hp: Math.round(s.hp * (bet ? T.bet.hp[bet - 1] : e.hp)), atk: s.atk * e.atk, speed: s.speed * e.speed, armor: s.armor + (elite && plated ? Math.round(T.hard.plate.armor * no) : 0) };
}
function enter(f, id, route, { pos = 0, elite, small, twin, hunt, bet, nth = NaN } = {}) { // nth：這一群的第幾隻；菁英怪和分身沒有，不會衝鋒、不帶盾
  const s = statOf(f.now, { id, elite, small, twin, bet }, f.no, f.plated), { hp } = s;
  const plate = Boolean(elite) && f.plated;
  const [x, y] = posOf(f.map, route, pos);
  const born = (k, kind, at) => s.kind === kind && f.no >= T[k].since && nth % T[k].per === at;
  const o = { uid: f.uid++, id, route, pos, x, y, cast: 0, aim: null, pushed: false, ram: born('ram', 'fast', 0) ? 'ready' : '', ramT: 0, bearer: born('link', 'thick', 1), link: null, hp, max: hp, atk: s.atk, speed: s.speed, armor: s.armor, plate, hunt, bet, bare: 0, vent: T.hard.plate.every, fly: s.kind === 'fly', boss: Boolean(BOSSES[id]), size: BOSSES[id] ? 2 : 1, elite, small, shell: elite === 'shell' ? ELITES.shell.n : 0, wet: 0, burn: 0, burnBy: null, fire: 1, slowT: 0, slowK: 0, root: 0, dizzy: 0, blind: 0, scare: 0, sick: 0, candy: 0, tied: 0, hot: 0, coin: false, held: null, wait: 0.6, skill: 3 };
  f.foes.push(o);
  if (o.boss) f.bosses.push(o);
  if (o.bearer) f.shields = true;
  say(f, { t: 'spawn', uid: o.uid, boss: o.boss });
  if (f.perks.bythos.n || f.mist === 'damp') wet(f, o, f.perks.bythos.n + (f.mist === 'damp' ? 2 : 0), null);
}

const bare = (f, o) => { // 裝甲強化：露出弱點
  Object.assign(o, { bare: T.hard.plate.sec, vent: T.hard.plate.every });
  say(f, { t: 'bare', uid: o.uid });
};
// 厚血怪的護盾連線：帶盾的罩住最近的幾隻。牠被停住、推遠、倒下就斷
function shields(f) {
  for (const o of f.foes) o.link = null;
  for (const s of f.foes) if (s.bearer && !s.out && !halted(s)) {
    const far = o => Math.hypot(o.x - s.x, o.y - s.y);
    for (const o of f.foes.filter(o => !o.out && !o.boss && !o.bearer && !o.link && far(o) <= T.link.near).sort((a, b) => far(a) - far(b)).slice(0, T.link.most)) o.link = s;
  }
}
// Boss 隔一陣子就打的格子，輪流來：王庭三門是一整條路（lane 是哪一條），試煉「頭目新招」是紅色格子。兩種都有就穿插著來
function marksOf(map, wave) {
  const red = wave.zone && { ...T.hard.omen, cells: wave.zone };
  const lanes = map.gates && wave.boss ? map.routes.map((r, lane) => ({ ...T.lane, lane, cells: [...r.step.keys()].filter(c => spotAt(c, map)) })) : [];
  if (!lanes.length) return red ? [red] : [];
  return red ? lanes.flatMap(m => [m, red].map(m => ({ ...m, every: m.every / 2 }))) : lanes;
}
function omenAct(f) { // 先警告，再打。Boss 被定住、變成糖果、撞暈、自己在出招的時候不會往下數
  const o = f.bosses.find(o => !o.out), [m] = f.marks;
  if (!o || o.dizzy > 0 || o.candy > 0 || o.root > 0 || f.bosses.some(o => o.cast > 0)) return;
  f.omen -= DT;
  if (!f.warned && f.omen <= m.warn) {
    f.warned = true;
    say(f, { t: 'warn', uid: o.uid, lane: m.lane });
  }
  if (f.omen > 0) return;
  f.marks.push(f.marks.shift());
  Object.assign(f, { omen: f.marks[0].every, warned: false });
  say(f, { t: 'omen', uid: o.uid, lane: m.lane, cells: m.cells });
  for (const u of f.friends.filter(u => !u.down && m.cells.includes(u.cell))) {
    const safe = u.shield > 0 || u.hide > 0;
    hurtFriend(f, u, u.max * m.hurt, o);
    if (!m.stun || safe || u.down) continue;
    Object.assign(u, { stun: m.stun, knocked: true });
    say(f, { t: 'stun', uid: u.uid });
  }
}
function ventAct(f) { // 噴口：先冒煙，再噴一次。站在上面的夥伴、走過的怪都會燙到，飛的不會
  f.vent -= DT;
  if (!f.hiss && f.vent <= T.vent.warn) {
    f.hiss = true;
    say(f, { t: 'hiss' });
  }
  if (f.vent > 0) return;
  Object.assign(f, { vent: T.vent.every, hiss: false });
  say(f, { t: 'vent' });
  const on = o => f.map.vents.includes(cellAt(Math.round(o.x), Math.round(o.y)));
  for (const u of f.friends) if (!u.down && on(u)) hurtFriend(f, u, u.max * T.vent.hurt, f.camp);
  for (const o of f.foes) if (!o.out && !o.fly && on(o)) hurtFoe(f, o, o.max * (o.boss ? T.vent.boss : T.vent.foe), f.camp, 'lava', true);
}
function bossAct(f, o) { // 頭目自己的招。回傳 true：正在準備，站著不動也不咬人
  if (o.root > 0 || o.candy > 0) return false; // 停住的時候不會往下數
  const m = MOVES[o.id];
  if (o.cast > 0) {
    o.cast -= DT;
    if (o.cast > 1e-6) return true;
    const list = targets(f, o);
    Object.assign(o, { cast: 0, aim: null, skill: m.every, wary: false });
    f.casts++;
    m.hit(f, o, list);
    return true;
  }
  if (f.warned || (o.skill -= DT) > 0) return false;
  const list = m.who(f, o);
  if (!list.length) return false; // 打不到人就先等著
  Object.assign(o, { cast: T.cast.time, aim: m.lock ? list[0] : null });
  say(f, { t: 'aim', uid: o.uid });
  return true;
}
const roomOf = u => u.d.block + (u.gate > 0 ? 3 : 0); // 擋得住幾隻

// 快跑怪的衝鋒：前面幾格有人擋得住牠，就蹲一下（畫面看得到要撞誰），再衝過去。一隻只衝一次。回傳 true：蹲著，還不走
const trip = (f, o) => {
  o.ram = '';
  say(f, { t: 'trip', uid: o.uid });
};
function ramAct(f, o, lane) {
  const slow = o.slowT > 0;
  if (o.ram === 'ready' && !slow) {
    const gap = u => (u.down || u.d.spot !== 'road' || u.held >= roomOf(u) ? 99 : (lane.step.get(u.cell) ?? 99) - 0.4 - o.pos);
    const u = f.friends.filter(u => gap(u) > 0.8 && gap(u) <= T.ram.near).sort((a, b) => gap(a) - gap(b))[0];
    if (!u) return false;
    Object.assign(o, { ram: 'aim', ramT: T.ram.wait, goal: u });
    say(f, { t: 'crouch', uid: o.uid, to: u.uid });
  }
  if (o.ram !== 'ready' && (o.goal.down || o.goal.held >= roomOf(o.goal))) o.ram = o.ram === 'aim' ? 'ready' : ''; // 要撞的人擋滿了、倒下了
  if (o.ram === 'aim') {
    if (slow) return trip(f, o), false;
    if ((o.ramT -= DT) > 0) return true;
    Object.assign(o, { ram: 'run', ramT: T.ram.near / T.ram.speed + 0.2 });
  }
  if (o.ram === 'run' && (o.ramT -= DT) <= 0) o.ram = '';
  return false;
}
// 盟約絕技：有怪快走進營地、前面又沒人擋得住，就放。一直沒危險，剩最後幾隻的時候放出來收尾（Boss 還很有精神就先等牠）。兩個地區都湊滿就輪流
function artAct(f) {
  if (f.due) { // 上一步宣告的（畫面會停一下，讓人看到是誰放的），這一步生效
    const [{ team, each }, lead, all] = f.due;
    f.due = null;
    team?.(f, lead);
    for (const o of all) if (!o.out) each(f, o, lead);
    return;
  }
  if ((f.rest -= DT) > 0) return;
  const all = f.foes.filter(o => !o.out), a = f.arts.find(a => a.left);
  if (!a || !all.length) return;
  const calm = !f.arts.some(a => a.used) && f.left <= T.art.last && !all.some(o => o.boss && o.hp > o.max / 2);
  if (!calm && !all.some(o => goalLeft(f, o) < T.art.near && loose(f, o))) return;
  const mates = everyone(f).filter(u => u.d.pacts.includes(a.id)), lead = mates.reduce((m, u) => (u.atk > m.atk ? u : m), f.camp);
  a.left--;
  a.used++;
  a.hit += all.length;
  f.rest = T.art.gap;
  f.arts.push(...f.arts.splice(f.arts.indexOf(a), 1));
  say(f, { t: 'art', id: a.id, to: all.map(o => o.uid), by: mates.map(u => u.uid) });
  f.due = [REGIONS[a.id].art, lead, all];
}
export function step(f) {
  if (f.ended) return;
  f.t += DT;
  while (f.coming.length && f.coming[0].at <= f.t) {
    const c = f.coming.shift();
    const fly = FOES[c.id]?.kind === 'fly';
    enter(f, c.id, f.broken && !fly && c.route === f.cut.route ? 1 - c.route : c.route, c);
  }
  if (f.cut && !f.broken && f.t >= f.cut.at) {
    f.broken = true;
    say(f, { t: 'break', route: f.cut.route });
  }
  if (f.map.surge) {
    if (f.surge > T.surge.warn && f.surge - DT <= T.surge.warn) say(f, { t: 'swell' });
    f.surge -= DT;
    f.rush = Math.max(0, f.rush - DT);
    if (f.surge <= 0) {
      f.surge = T.surge.every;
      f.rush = T.surge.time;
      say(f, { t: 'surge' });
    }
  }
  if (f.t > T.fogFrom) {
    if (!f.fog) say(f, { t: 'fog' });
    f.fog += DT * 0.12;
    if (f.t > T.fogEnd && Math.floor(f.t) > Math.floor(f.t - DT)) {
      say(f, { t: 'fog', end: true });
      for (const u of f.friends) if (!u.down) hurtFriend(f, Object.assign(u, { shield: 0, hide: 0 }), u.max * 0.03, f.camp);
    }
  }
  for (const k in f.on) f.on[k] = Math.max(0, f.on[k] - DT);
  if (f.on.sun > 0 && (f.sear += DT) >= 0.5) { // 大烈日：半秒燒一次
    f.sear = 0;
    for (const o of f.foes) if (!o.out) hurtFoe(f, o, half(o, o.max * T.art.serusha.n) / 2, f.camp, 'lava', true);
  }
  if (f.plant?.down && (f.seed -= DT) <= 0) seedling(f);
  if (f.marks.length) omenAct(f);
  if (f.map.vents.length) ventAct(f);
  if (f.rocket) { // 煙火：怪夠多的時候才放，太久沒等到也放
    const all = f.foes.filter(o => !o.out);
    if (all.length >= ITEMS.rocket.crowd || (all.length && f.t > 20)) {
      f.rocket = false;
      say(f, { t: 'rocket' });
      for (const o of all) hurtFoe(f, o, o.max * (o.boss ? ITEMS.rocket.boss : ITEMS.rocket.n), f.camp, 'pop', true);
    }
  }
  if (f.has('magnet') && (f.pull -= DT) <= 0) { // 磁鐵：把最前面那一群拉回最後一隻旁邊
    const list = f.foes.filter(o => !o.out && !o.fly && !o.boss && !o.held);
    const head = front(1)(f, null, list)[0];
    const pack = head ? list.filter(o => o.route === head.route && head.pos - o.pos < 3) : [];
    if (pack.length > 2) {
      f.pull = 8;
      const back = Math.min(...pack.map(o => o.pos));
      f.relics.magnet += pack.length;
      say(f, { t: 'relic', id: 'magnet', to: pack.map(o => o.uid) });
      for (const o of pack) {
        o.pos = Math.min(o.pos, back + 0.3);
        [o.x, o.y] = posOf(f.map, o.route, o.pos);
      }
    }
  }
  if (f.has('bus') && f.t > f.has('bus') && (f.late += DT) >= 1) { // 末班車：每秒掉一截血
    f.late = 0;
    if (!f.relics.bus && f.foes.some(o => !o.out)) say(f, { t: 'relic', id: 'bus' });
    for (const o of f.foes) if (!o.out) {
      const was = o.hp;
      hurtFoe(f, o, o.max * (o.boss ? 0.01 : 0.04), f.camp, 'bus', true);
      f.relics.bus += was - Math.max(0, o.hp);
    }
  }
  if (f.whistle && f.foes.some(o => !o.out && f.map.routes[o.route].path.length - o.pos < 4)) { // 哨子：有怪快走到了
    f.whistle = 0;
    say(f, { t: 'relic', id: 'whistle' });
    for (const o of f.foes) if (!o.out && !o.held) {
      f.relics.whistle++;
      shove(f, o, RELICS.whistle.n, f.camp, RELICS.whistle.n / 2);
    }
  }
  if (f.shields) shields(f);
  if (f.arts.length) artAct(f);
  for (const u of [...f.friends]) {
    if (u.down) {
      if (u.way?.shatter && !u.last) { // 蜜米絲的五星：倒下的時候再放一次
        u.last = true;
        u.ult = echo(f, u);
        ult(f, u, f.foes.filter(o => !o.out && (u.ult.far || near(u.x, u.y, o.x, o.y, T.shine.range))));
      }
      continue;
    }
    if (u.ward > 0 && (u.wardT -= DT) <= 0) u.ward = 0;
    if (u.gate > 0) u.gate -= DT;
    if (u.hype > 0) u.hype -= DT;
    if (f.perks.mend.n && u.hp < u.max) {
      const n = Math.min(u.max - u.hp, u.max * f.perks.mend.n * f.bitter * DT * care(f, u));
      u.hp += n;
      f.aid.mend += n;
    }
    if (u.hide > 0) { // 可蕾雅躲著：照樣擋路，慢慢補血
      u.hide -= DT;
      u.hp = Math.min(u.max, u.hp + ((u.max * 0.4 * DT) / (2 + u.lv)) * care(f, u));
    } else if (u.stun > 0) u.stun -= DT / (1 - f.boon.calm);
    else act(f, u);
  }
  buzz(f);
  haunt(f);
  const ease = DT / (1 + f.boon.last); // 狀態觀測：怪身上的狀態退得慢一點
  const heads = f.foes.filter(o => o.elite === 'lead' && !o.out);
  for (const o of f.foes) {
    if (o.out) continue;
    if (o.burn) burnTick(f, o);
    if (o.out) continue;
    o.blind -= ease;
    o.sick -= ease;
    o.candy -= ease;
    o.tied -= ease;
    if (o.boss) o.bare -= DT;
    if (halted(o)) {
      if (o.cast > 0) cutOff(f, o); // 沙漏、路障這些也算
      if (o.ram === 'aim' || o.ram === 'run') trip(f, o);
    }
    o.pushed = false;
    if (o.dizzy > 0) { // 撞到路障：不走、不咬、不放招
      o.dizzy -= ease;
      if (o.dizzy <= 0) o.nap = o.bubble = o.doze = false;
      continue;
    }
    if (o.scare > 0) { // 嚇到了：放開夥伴，往回跑
      o.scare -= ease;
      letGo(o);
      o.pos = Math.max(0, o.pos - o.speed * 1.5 * DT);
      [o.x, o.y] = posOf(f.map, o.route, o.pos);
      continue;
    }
    const busy = o.boss && bossAct(f, o);
    if (o.elite) eliteAct(f, o);
    if (o.plate) {
      o.bare -= DT;
      if (!o.atk && (o.vent -= DT) <= 0) bare(f, o); // 飛的不會咬人：自己換氣
    }
    if (o.slowT > 0) o.slowT -= ease;
    if (o.root > 0) o.root -= ease;
    if (busy) continue;
    if (o.held) {
      o.wait -= DT;
      if (o.wait > 0) continue;
      o.wait = (o.boss || o.elite ? 1 / (1 - f.has('tea')) : 1) * (o.plate ? T.hard.plate.every : 1); // 安眠茶；裝甲強化的菁英怪蓄力，隔久一點打一下重的
      const u = o.held;
      if (o.candy > 0) continue;
      if (o.blind > 0) {
        say(f, { t: 'miss', uid: o.uid });
        continue;
      }
      say(f, { t: 'bite', uid: o.uid, to: u.uid });
      if (o.plate) bare(f, o);
      hurtFriend(f, u, o.atk * (o.plate ? T.hard.plate.every : 1), o);
      continue;
    }
    if (o.root > 0) continue; // 被巨藤纏住：不走，但擋住他的人還是會被咬
    const lane = f.map.routes[o.route];
    if (o.fly && f.has('butterfly') && o.pos > lane.path.length * f.has('butterfly')) { // 捕蝶網
      Object.assign(o, { fly: false, fell: true });
      f.relics.butterfly++;
      say(f, { t: 'relic', id: 'butterfly', to: [o.uid] });
    }
    if (f.net && !o.fly && !o.netted && lane.path.length - o.pos < ITEMS.net.near) { // 黏黏網：快走到營地的前幾隻
      f.net--;
      o.netted = true;
      o.root = ITEMS.net.sec * (o.boss ? 0.5 : 1);
      say(f, { t: 'net', uid: o.uid });
      continue;
    }
    if (f.broken && !o.fly && o.route === f.cut.route && o.pos >= lane.bridge[0] - 0.7 && o.pos < lane.bridge[1] + 0.4) { // 橋斷了：繞去另一條路重新走
      say(f, { t: 'detour', uid: o.uid, x: o.x, y: o.y });
      o.route = 1 - o.route;
      o.pos = 0;
      [o.x, o.y] = posOf(f.map, o.route, 0);
      continue;
    }
    const ground = o.fly ? '' : lane.at[Math.round(o.pos)];
    o.sunk = ground === '~';
    o.fried = ground === '^';
    o.boggy = ground === 'w';
    if (o.boggy && o.bog !== Math.round(o.pos)) { // 濕地：每走進一格淋濕一層
      o.bog = Math.round(o.pos);
      wet(f, o, 1, null);
    }
    if (o.fried && (o.hot += DT) >= 0.5) { // 岩漿：半秒痛一次
      o.hot = 0;
      hurtFoe(f, o, o.max * (o.boss ? T.lava.boss : T.lava.hurt) * 0.5, f.camp, 'lava', true);
      if (o.out) continue;
    }
    o.led = heads.some(h => h !== o && near(h.x, h.y, o.x, o.y, T.elite.near));
    if (o.ram && ramAct(f, o, lane)) continue;
    const next = o.pos + (o.ram === 'run' ? T.ram.speed : o.speed * (o.led ? 1 + ELITES.lead.n : 1) * (o.slowT > 0 ? 1 - o.slowK : 1) * (o.sunk ? T.sand : o.boggy ? T.bog : o.fried ? T.lava.speed : 1) + (f.rush > 0 && !o.fly ? T.surge.speed : 0)) * DT;
    // 飛的只有希洛可擋得住
    const wall = f.friends.find(u => !u.down && u.d.spot === 'road' && (!o.fly || u.id === 'sirocco') && u.held < roomOf(u) && lane.step.has(u.cell) && (i => o.pos <= i - 0.4 + 1e-9 && next >= i - 0.4)(lane.step.get(u.cell)));
    if (wall) {
      o.pos = lane.step.get(wall.cell) - 0.4;
      o.held = wall;
      o.wait = 0.6;
      wall.held += o.size;
      if (!o.met) {
        wall.did.held++;
        if (f.has('roadblock')) {
          o.dizzy = f.has('roadblock') * (o.boss ? 0.5 : 1);
          f.relics.roadblock++;
          say(f, { t: 'dizzy', uid: o.uid });
        }
      }
      o.met = true;
      [o.x, o.y] = posOf(f.map, o.route, o.pos);
      if (o.ram === 'run') { // 撞上去了
        const firm = roomOf(wall) > 1;
        o.ram = '';
        say(f, { t: firm ? 'bonk' : 'ram', uid: o.uid, to: wall.uid });
        if (firm) stop(o, T.ram.dizzy);
        else hurtFriend(f, wall, o.atk * T.ram.hurt, o);
      }
      continue;
    }
    o.pos = next;
    [o.x, o.y] = posOf(f.map, o.route, o.pos);
    if (o.pos >= lane.path.length - 1.35) { // 走進營地
      if (f.door && !o.boss) { // 旋轉門：每波第一隻，轉一圈回到入口
        f.door = 0;
        f.relics.door++;
        say(f, { t: 'relic', id: 'door', to: [o.uid] });
        shove(f, o, 99, f.camp);
        continue;
      }
      o.out = true;
      o.leaked = true;
      f.left--;
      f.leaks++;
      const n = o.boss ? T.bossLeak : o.bet ? T.bet.leak : o.elite ? T.elite.leak : 1;
      f.hearts += n;
      say(f, { t: 'leak', uid: o.uid, n, route: o.route });
    }
  }
  if (f.left <= 0) {
    f.ended = true;
    say(f, { t: 'end' });
  }
}
export function resolve(units, wave, no, opt) {
  const f = createFight(units, wave, no, { ...opt, log: false });
  for (let i = 0; i < 20 * 200 && !f.ended; i++) step(f);
  if (!f.ended) f.hearts += f.left;
  return f;
}

// 一輪 ------------------------------------------------------------------

export const fieldMax = (no, rules = [], crew = 0) => Math.min(rules.includes('small') ? 6 : 99, T.field[Math.min(no, T.field.length) - 1] + crew); // crew：盟約試煉 III 通關後多一個
const bondOf = (run, i) => { const id = run.offers[i]?.id; return knows(run, 'bond') && run.picks.includes(id) && !run.bonded.includes(id) ? id : null; }; // 默契（天賦）：這張是核心夥伴的第一張嗎
export const priceOf = (run, i) => bondOf(run, i) ? 1 : T.price + (run.buys ? 0 : (knows(run, 'bulk') ? 1 : 0) - (run.relics.includes('coupon') ? RELICS.coupon.n : 0)); // 每波第一個夥伴：大批發貴 1、折價券便宜 1
export const lastOf = run => run.mode?.last ?? T.waves; // 打贏第幾波算通關
export const heartMax = run => (run.rules.includes('frail') ? 3 : T.hearts);
export const onField = run => run.units.filter(u => u.cell != null);
export const onBench = run => run.units.filter(u => u.cell == null);
const freeSeat = run => {
  const used = new Set(onBench(run).map(u => u.seat));
  for (let i = 0; i < T.bench; i++) if (!used.has(i)) return i;
  return -1;
};

// maps：這一場走哪四張（drawMaps）；不給就是原本的四張
// talents、goods、out、pool、core：從營地帶進來的天賦、寶箱候選池（解鎖來的有哪些、一開始就有的拿掉哪些）、招募池、核心夥伴（camp.js）
// perm、big、bond、ways：永久天賦各幾級、大型專精、盟約專精選的核心盟約、每個人五星選過哪一種。都是出發的時候抄一份，營地裡改了下一場才算
// rules：每日挑戰、約戰、營地試煉的條件；ban：封鎖哪一種怪；hard：盟約試煉的條件；crew：人口上限多幾個；mode：不是普通的一輪（{ kind, id, seed, last, from }，board.js 決定）
export function createRun(rng = Math.random, { talents = [], goods = [], out = [], pool = BASE, core = [], rules = [], ban = null, hard = [], crew = 0, mode = null, maps = null, perm = {}, big = null, bond = null, ways = {} } = {}) {
  const run = { rng, perm: { ...perm }, big, bond, ways: { ...ways }, talents, goods, out, pool: [...pool], picks: core.filter(id => pool.includes(id)), must: [], rules, ban, hard: [...hard], crew, rolled: 0, hunted: false, bonded: [], reopened: false, mode, stop: 'recruit', stops: [], ore: 0, boosts: [], prize: false, flag: null, vow: null, vows: [], asks: [], aimed: false, mist: null, items: [], scout: 0, heals: 0, gratis: false, cores: talents.includes('early') ? 1 : 0, free: 0, buys: 0, traded: false, luck: 0, no: 0, hearts: T.hearts, gold: 0, units: [], offers: [], gifts: [], waves: makeWaves(rng, ban, maps), phase: 'shop', foxed: 0, uid: 1, relics: [], treasure: null, bets: 0, track: [], stats: { stars: 0, rolls: 0, bought: 0, perfect: 0, leaks: 0, shines: 0, fused: 0, elites: 0, bosses: 0 }, dust: 0, key: 0 };
  run.hearts = heartMax(run);
  run.must = [...run.picks, ...(knows(run, 'again') ? run.picks : [])]; // picks：核心夥伴；must：保證要出現、還沒出現的。重逢（天賦）：出現兩次
  harden(run);
  if (rules.includes('early')) for (const no of T.bossAt.slice(0, 3)) [run.waves[no - 2], run.waves[no - 1]] = [run.waves[no - 1], run.waves[no - 2]];
  crowds(run);
  if (mode?.from > 1) { // 頭目練習：直接站在那一波前面，錢一次給夠
    run.no = mode.from - 1;
    run.gold = 14 * mode.from;
    run.cores = 1;
    more(run);
  }
  nextWave(run);
  run.gold += boonOf(run).gold; // 開局軍糧
  run.free += boonOf(run).drill; // 前線操練
  if (mode?.kind === 'pal') run.gifts.push([mode.id]);
  if (knows(run, 'friend') && tierOf(run, 1).length) run.gifts.push(mix(tierOf(run, 1), rng).slice(0, 3));
  if (knows(run, 'vow')) run.vows = mix(Object.keys(SIDES), rng).slice(0, 3);
  const homes = Object.keys(REGIONS).filter(r => homeOf(run, r).length > 1);
  if (knows(run, 'troop') && homes.length) run.asks.push({ kind: 'troop', list: homes });
  if (knows(run, 'pack')) run.asks.push({ kind: 'pack', list: ['gold', 'relic'] });
  if (knows(run, 'guest')) run.asks.push({ kind: 'guest', list: mix(IDS.filter(id => !run.pool.includes(id)), rng).slice(0, 3) });
  return run;
}
const homeOf = (run, region) => tierOf(run, 1).filter(id => UNITS[id].region === region);
// 開局、換地圖時要玩家選的事，一件一件問。選了什麼回傳 true
export function answer(run, id) {
  const ask = run.asks[0];
  if (!ask?.list.includes(id)) return false;
  run.asks = run.asks.slice(1);
  if (ask.kind === 'troop') run.gifts.push(mix(homeOf(run, id), run.rng).slice(0, 3));
  else if (ask.kind === 'pack') {
    if (id === 'gold') run.gold += T.pack;
    else run.relics.push(chest(run)[0]);
  } else if (ask.kind === 'guest') run.pool.push(id);
  else if (ask.kind === 'aim') Object.assign(unitAt(run, ask.uid) ?? {}, { aim: id });
  else if (ask.kind === 'mist') {
    run.mist = id;
    run.gold += MISTS[id].gold ?? 0;
    crowds(run);
  }
  return true;
}
// 多一隻菁英怪的波：條件「菁英潮」、霧象「王冠」。一波只加一次
function crowds(run) {
  const calm = run.mist !== 'crown';
  const end = run.no > T.waves ? run.no + 2 - ((run.no - T.waves - 1) % 3) : 0; // 這個霧象管到第幾波
  run.waves.forEach((w, i) => {
    if (w.extra || !(run.rules.includes('elites') ? i > 2 : !calm && i + 1 >= run.no && i + 1 <= end)) return;
    const g = w.groups.find(g => FOES[g.id] && !g.elite);
    if (g) w.groups.push({ id: g.id, route: g.route, n: 1, from: g.from + 4, gap: 1, elite: Object.keys(ELITES)[i % 4] });
    w.extra = true;
  });
}
export const tierOf = (run, n) => run.pool.filter(id => UNITS[id].tier === n);
// 稀有度：帶進來的夥伴第 1 波就可能來，每一波多一點。回傳第 no 波四種各幾 %，ids 是招募池。畫面上寫的和真的抽的都是這一份
export function oddsAt(ids, no) {
  const n = T.pool.map((_, i) => ids.filter(id => UNITS[id].tier === i + 1).length);
  const rare = T.odds[Math.min(no, T.odds.length) - 1].map((p, i) => (p * Math.min(n[i + 1], T.most[i])) / T.pool[i + 1]);
  const all = [n[0] && rare.reduce((left, p) => left - p, 100), ...rare], sum = all.reduce((a, p) => a + p, 0) || 1;
  return all.map(p => (100 * p) / sum);
}
const beaten = run => run.waves.slice(0, run.no - 1).filter(w => w.boss).length; // 打贏過幾隻 Boss
// 打贏 Boss 的下一批一定有一張：第一隻稀有、第二隻罕見、之後都是史詩以上。回傳第幾種，這一波不是就回傳 0
export const treatOf = run => (run.waves[run.no - 2]?.boss ? Math.min(T.pool.length, beaten(run) + 1) : 0);
const knows = (run, id) => Boolean(run.talents?.includes(id));
// 指定亂數種子的一輪（每日挑戰、約戰），後面的怪不受玩家怎麼買影響
const later = run => {
  const no = run.waves.length + 1, rng = run.mode?.seed ? dice(run.mode.seed + no * 7919) : run.rng, drawn = run.waves[0].map, map = drawn ? farMap(run, no) : mapAt(no);
  run.waves.push(Object.assign(fence(moreWave(no, rng, map), run.ban, rng), drawn && { map: map.id }));
  harden(run);
};
const more = run => { while (run.waves.length <= run.no) later(run); crowds(run); }; // 下一波永遠先看得到
export const relicsLeft = (run, skip = []) => Object.keys(RELICS).filter(id => !skip.includes(id) && !run.relics.includes(id) && (RELICS[id].cost ? run.goods.includes(id) : !run.out.includes(id))); // 寶箱還開得到什麼
const chest = (run, skip = []) => { const list = mix(relicsLeft(run, skip), run.rng).slice(0, (knows(run, 'pocket') ? 4 : 3) + (run.hard.includes('thin') ? T.hard.thin.more : 0)); return list.length ? list : null; };
export const canReopen = run => Boolean(run.treasure) && knows(run, 'reopen') && !run.reopened;
export function reopen(run) { // 重開（天賦）：一場一次，寶箱換一批選項，剛才那幾件不會再出現
  const list = canReopen(run) && chest(run, run.treasure);
  if (!list) return false;
  Object.assign(run, { reopened: true, treasure: list });
  return true;
}
// 通關之後繼續守：同一隊、同樣的心，打贏第 10 波的 Boss 也有寶箱
export function goOn(run) {
  if (run.phase !== 'won' || lastOf(run) !== T.waves) return false;
  run.phase = 'result';
  run.treasure = chest(run);
  more(run);
  return true;
}
function draw(run) { // 抽一張：先照這一波的機率抽稀有度，再從那一種裡抽一個人，每個人一樣常來
  let x = run.rng() * 100;
  const all = tierOf(run, 1 + oddsAt(run.pool, run.no).findIndex(p => (x -= p) < 0));
  const near = run.vow && run.rng() < 0.2 ? all.filter(id => UNITS[id].pacts.includes(run.vow)) : []; // 立約：比較常遇到那個盟約的夥伴
  return pickOne(near.length ? near : all, run.rng);
}
function stock(run, first) { // first：這一波的第一批
  const open = [], treat = first ? tierOf(run, treatOf(run)) : []; // 打贏 Boss 送的，一定有位子
  let room = Math.max(treat.length ? 1 : 0, (run.stop === 'recruit' ? T.offers : T.few) - run.offers.filter(o => o?.kept).length); // 留著的牌也佔位子
  run.offers = Array.from({ length: T.offers }, (_, i) => {
    if (run.offers[i]?.kept) return run.offers[i];
    if (room-- <= 0) return null;
    open.unshift(i);
    return { id: draw(run), kept: false };
  });
  // 一定要來的：打贏 Boss 送的那一張（搭便車三張），再來是到了那一波還沒來過的核心夥伴。沒有位子的核心先欠著
  const due = [...new Set(run.must)].filter(id => run.no >= T.coreAt[UNITS[id].tier - 1]);
  const sure = due.filter(id => treat.includes(id));
  while (treat.length && sure.length < (knows(run, 'hike') ? 3 : 1)) sure.push(pickOne(treat, run.rng));
  sure.push(...due.filter(id => !treat.includes(id)));
  open.forEach((i, k) => sure[k] && (run.offers[i] = { id: sure[k], kept: false }));
  shown(run, open.map(i => run.offers[i].id));
}
// 要指定換成誰的時候，換掉哪一張：第一張沒留著的。核心夥伴至少留一張
const spare = run => run.offers.find((o, i) => o && !o.kept && (!run.picks.includes(o.id) || run.offers.some((x, k) => k !== i && x?.id === o.id)));
// 核心夥伴出現過、或已經在隊伍裡：保證就結束了（重逢要出現兩次，一批只算一次）
function shown(run, ids) {
  for (const id of new Set(ids)) if (run.must.includes(id)) run.must = run.must.toSpliced(run.must.indexOf(id), 1);
}
// 預告單：先看「換一批」會來誰。用同一串亂數先抽一次，真的換的時候一定一樣
export function peekRoll(run) {
  if (!run.relics.includes('flyer') || !run.rng.at || !canRoll(run)) return null;
  const copy = { ...run, rng: dice(run.rng.at()), offers: [...run.offers], stats: { ...run.stats }, free: 1 };
  return reroll(copy) ? copy.offers.filter(o => o && !o.kept).map(o => o.id) : null;
}

// 閃耀：一個三星夥伴＋一顆星核。做不成回傳原因
export function shine(run, uid) {
  const u = run.units.find(o => o.uid === uid);
  if (!u) return '找不到';
  if (u.shine) return '他已經閃耀了';
  if (u.star < 3) return '三星的夥伴才能閃耀';
  if (!run.cores) return '還沒有星核：打贏 Boss 會掉';
  run.cores--;
  lit(run, u);
  return '';
}
function lit(run, u) { // 變閃耀。指點（天賦）：這一輪第一個，挑大招的方向
  run.stats.shines++;
  u.shine = true;
  if (!knows(run, 'aim') || run.aimed) return;
  run.aimed = true;
  run.asks.push({ kind: 'aim', uid: u.uid, list: Object.keys(AIMS) });
}
// 五星：史詩以上、閃耀的夥伴＋星核，三種效果選一種（1～3）。以前選過的就照營地的，要換去營地換。做不成回傳原因
export function rise(run, uid, way) {
  const u = unitAt(run, uid);
  if (!u) return '找不到';
  if (u.five) return '他已經是五星了';
  if (!FIVE[u.id]) return '最高閃耀四星：史詩以上的夥伴才能進化成五星';
  if (!u.shine) return '閃耀的夥伴才能再進化';
  way = run.ways[u.id] ?? way;
  if (!wayOf({ id: u.id, five: Number.isInteger(way) ? way : 0 })) return '先從三種效果選一種';
  if (run.cores < T.five.cost) return `要 ${T.five.cost} 顆星核：打贏 Boss 會掉`;
  run.cores -= T.five.cost;
  u.five = way;
  run.ways = { ...run.ways, [u.id]: way };
  run.stats.fives = (run.stats.fives ?? 0) + 1;
  return '';
}
// 另一條路：兩個一樣的三星合成一個閃耀的，不用星核。永久加成加在一起，再送一個夥伴
export const twinOf = (run, u) => (u && u.star > 2 && !u.shine ? run.units.find(o => o !== u && o.id === u.id && o.star > 2 && !o.shine) : undefined);
export function fuse(run, uid) {
  const u = run.units.find(o => o.uid === uid);
  const twin = twinOf(run, u);
  if (!twin) return '要兩個一樣的三星才能合成';
  const [main, gone] = u.cell == null && twin.cell != null ? [twin, u] : [u, twin]; // 站在場上的那個留在原地
  for (const k of ['dAtk', 'dHp', 'dig']) main[k] = (main[k] ?? 0) + (gone[k] ?? 0);
  if (gone.forged) main.forged = true;
  run.units = run.units.filter(o => o !== gone);
  lit(run, main);
  run.stats.fused++;
  run.gifts.push(present(run));
  return '';
}
export function giftOf(run) { // 升星送的是第幾種：一開始是稀有，每打贏一隻 Boss 高一種。那一種沒有人就往下找
  let n = Math.min(T.pool.length, beaten(run) + 2);
  while (n > 1 && !tierOf(run, n).length) n--;
  return n;
}
function present(run) { // 升星送的三選一
  const list = tierOf(run, giftOf(run));
  return mix(list.length ? list : run.pool, run.rng).slice(0, 3);
}
export const optOf = run => ({ gold: run.gold, relics: run.relics, boosts: run.boosts, plus: [run.vow, run.flag].filter(Boolean), items: run.items, rules: run.rules, hard: run.hard, crew: run.crew, mist: run.mist, lost: heartMax(run) - run.hearts, map: mapNow(run), boon: boonOf(run), tough: run.mode?.kind === 'pact' ? T.hard.tough[run.mode.id - 1] : 0 });
// 下一波，停在選的那一站。run.stops 是「這一波打完可以去哪」，買東西的時候就先看得到
export function nextWave(run, stop = 'recruit') {
  run.stop = run.stops.includes(stop) ? stop : 'recruit';
  run.stops = ['recruit', ...mix(Object.keys(STOPS).slice(1), run.rng).slice(0, run.relics.includes('atlas') ? 3 : 2)];
  run.flag = null;
  run.prize = Boolean(run.wave?.boss) || run.hunted; // 剛打贏 Boss（或追擊的菁英怪）：這一波可以強化一個絕技
  run.hunted = false;
  run.items = [];
  run.heals = 0;
  if (run.stop === 'forge') run.ore += T.forge.gift;
  if (run.no) resettle(run, mapOf(run.waves[run.no], run.no + 1));
  run.no++;
  if (run.no > T.waves) more(run);
  if (mistDue(run.no)) {
    run.mist = null;
    run.asks.push({ kind: 'mist', list: mix(Object.keys(MISTS), run.rng).slice(0, 2) });
  }
  run.gold += T.gold + twist(run.rules, run.mist, 'gold', 0);
  run.foxed = run.buys = run.rolled = 0;
  run.traded = false;
  run.gratis = run.stop === 'supply' && knows(run, 'ticket');
  run.free = run.stop !== 'recruit' ? 0 : knows(run, 'bulk') ? 2 : knows(run, 'market') ? 1 : 0;
  run.wave = run.waves[run.no - 1];
  stock(run, true);
  run.phase = 'shop';
}
// 換地圖：站得住的留在原地，站不住的搬到最近的空格。同一張地圖大家都站得住，什麼都不會動
function resettle(run, map) {
  const field = onField(run);
  const taken = new Set(field.filter(u => canStand(u, u.cell, map)).map(u => u.cell));
  for (const u of field) if (!canStand(u, u.cell, map)) {
    const [x, y] = xy(u.cell);
    const far = c => (xy(c)[0] - x) ** 2 + (xy(c)[1] - y) ** 2;
    u.cell = cellsOf(UNITS[u.id].spot, map).filter(c => !taken.has(c)).sort((a, b) => far(a) - far(b))[0];
    taken.add(u.cell);
  }
}
export const cellsOf = (spot, map) => Array.from({ length: COLS * ROWS }, (_, c) => c).filter(c => spotAt(c, map) === spot);
export function takeRelic(run, id) {
  if (!run.treasure?.includes(id)) return false;
  run.relics.push(id);
  run.treasure = null;
  return true;
}
export const palHere = run => run.mode?.kind !== 'pal' || onField(run).some(u => u.id === run.mode.id); // 個人試煉：他一定要在場上
export const canFight = run => (onField(run).length > 0 && palHere(run)) || (!run.units.length && !run.offers.some((o, i) => o && run.gold >= priceOf(run, i))); // 沒夥伴也買不起（或沒有人可以買）：照樣開打，才不會卡住
export const rollCost = run => (run.free > 0 ? 0 : 1);
export const canRoll = run => run.stop === 'recruit' || run.free > 0; // 別站不能換一批，除非有免費的（二手袋）
export const rollsLeft = run => (run.hard.includes('thin') ? Math.max(0, T.hard.thin.rolls - run.rolled) : Infinity); // 補給限制：這一波還能換幾批
export function reroll(run) {
  if (!canRoll(run) || run.rules.includes('noroll') || run.gold < rollCost(run) || !rollsLeft(run)) return false;
  run.gold -= rollCost(run);
  run.rolled++;
  if (run.free > 0) run.free--;
  run.stats.rolls++;
  stock(run);
  if (run.relics.includes('clover') && run.luck !== run.no) { // 幸運草：這一波第一次，一定有一張手上有的
    run.luck = run.no;
    const mine = [...new Set(run.units.filter(u => u.star < 3).map(u => u.id))];
    const open = run.offers.filter(o => o && !o.kept);
    if (mine.length && spare(run) && !open.some(o => mine.includes(o.id))) shown(run, [spare(run).id = pickOne(mine, run.rng)]);
  }
  return true;
}
export const keep = (run, i) => run.offers[i] && (run.offers[i].kept = !run.offers[i].kept);

// 只能用一次的寶物：用掉就沒了，之後的寶箱也不會再開到
function useUp(run, id) {
  if (!run.relics.includes(id)) return false;
  for (const k of ['relics', 'goods']) run[k] = run[k].filter(x => x !== id);
  return true;
}
// 三個同樣星數的一樣夥伴 → 合成高一星，送一個高一階的夥伴（三選一）
function merge(run) {
  const made = [];
  for (let again = true; again;) {
    again = false;
    for (const u of run.units) {
      if (u.star >= 3) continue;
      const same = run.units.filter(o => o.id === u.id && o.star === u.star);
      if (same.length < 3) continue;
      const three = same.sort((a, b) => (b.cell != null) - (a.cell != null)).slice(0, 3);
      const main = three[0];
      main.star++;
      main.dAtk = three.reduce((n, o) => n + o.dAtk, 0);
      main.dHp = three.reduce((n, o) => n + o.dHp, 0);
      main.dig = three.reduce((n, o) => n + (o.dig ?? 0), 0);
      if (three.some(o => o.xp)) main.xp = Math.max(...three.map(o => o.xp ?? 0));
      if (three.some(o => o.forged)) main.forged = true;
      run.units = run.units.filter(o => o === main || !three.includes(o));
      run.stats.stars++;
      if (main.star === 2 && useUp(run, 'wish')) main.star = 3; // 許願星
      made.push(main);
      run.gifts.push(present(run));
      again = true;
      break;
    }
  }
  return made;
}
const wouldMerge = (run, id) => run.units.filter(u => u.id === id && u.star === 1).length >= 2;
export const canTake = (run, id) => freeSeat(run) >= 0 || wouldMerge(run, id);
function add(run, id, cell) {
  const u = { uid: run.uid++, id, star: 1, dAtk: 0, dHp: 0, cell: cell ?? null, seat: cell == null ? freeSeat(run) : null };
  run.units.push(u);
  if (!knows(run, 'again')) shown(run, [id]);
  return { unit: u, made: merge(run) };
}
// 買不成回傳字串（原因），買成回傳 { unit, made }
export function buy(run, i, cell) {
  const o = run.offers[i];
  if (!o) return '賣掉了';
  if (run.gold < priceOf(run, i)) return '金幣不夠';
  if (cell != null) {
    const why = blocked(run, { id: o.id, cell: null }, cell);
    if (why) return why;
    if (run.units.some(u => u.cell === cell)) return '這格有人了';
  } else if (!canTake(run, o.id)) return '待機區滿了：先賣掉或上場一個';
  const bond = bondOf(run, i);
  run.gold -= priceOf(run, i);
  if (bond) run.bonded = [...run.bonded, bond];
  run.buys++;
  run.offers[i] = null;
  run.stats.bought++;
  if (run.foxed < T.fox) {
    const foxes = onField(run).map(u => [u, actAs(u, onField(run))]).filter(([, m]) => m.id === 'vulpina');
    if (foxes.length) run.foxed++;
    for (const [u, m] of foxes) {
      u.dAtk += lvOf(m);
      u.dHp += 8 * lvOf(m);
      u.dig = (u.dig ?? 0) + lvOf(m);
    }
  }
  return add(run, o.id, cell);
}
export function takeGift(run, id) {
  if (!canTake(run, id)) return '待機區滿了：先賣掉或上場一個';
  run.gifts.shift();
  return add(run, id);
}
export const hero = (run, u) => run.mode?.kind === 'pal' && u.id === run.mode.id && run.units.filter(o => o.id === u.id).length < 2; // 個人試煉的主角不能賣、不能熔
export function sell(run, uid) {
  const u = run.units.find(o => o.uid === uid);
  if (!u || hero(run, u)) return false;
  run.gold++;
  run.units = run.units.filter(o => o !== u);
  const first = !run.traded; // 這一波第一次賣
  run.traded = true;
  if (first && run.relics.includes('bag')) run.free++; // 二手袋
  if (first && run.relics.includes('diary')) { // 交換日記
    const at = run.offers.findIndex(o => !o);
    const same = tierOf(run, UNITS[u.id].tier).filter(id => id !== u.id);
    const to = at < 0 ? run.offers.findIndex(o => !o.kept) : at;
    if (same.length && to >= 0) shown(run, [(run.offers[to] = { id: pickOne(same, run.rng), kept: false }).id]);
  }
  return true;
}
// 停靠站做的事。做不成回傳原因，做成回傳空字串
const wrong = (run, stop) => (run.stop === stop ? '' : `要停在${STOPS[stop].name}才行`);
const spend = (run, k, n, why) => {
  if (run.gratis && k === 'gold') { // 補給券（天賦）：第一樣免費
    run.gratis = false;
    return '';
  }
  return run[k] < n ? why : ((run[k] -= n), '');
};
const unitAt = (run, uid) => run.units.find(o => o.uid === uid);
export function melt(run, uid) { // 熔掉一個夥伴，換素材
  const u = unitAt(run, uid);
  const why = wrong(run, 'forge') || (!u ? '找不到' : hero(run, u) ? '這是他的試煉，他要留下來' : '');
  if (why) return why;
  run.ore += T.forge.melt[u.star - 1];
  run.units = run.units.filter(o => o !== u);
  return '';
}
export function forge(run, uid) { // 強化招式：當作多一顆星，一個人一次
  const u = unitAt(run, uid);
  const why = wrong(run, 'forge') || (!u ? '找不到' : u.forged ? '他的招式強化過了' : UNITS[u.id].text(1) === UNITS[u.id].text(2) ? '他的招式不會隨星星變強' : '') || spend(run, 'ore', T.forge.skill, '素材不夠');
  if (!why) u.forged = true;
  return why;
}
export function copy(run, id) { // 補一張一星的：做不成回傳原因，做成跟買牌一樣回傳 { unit, made }
  const why = wrong(run, 'forge') || (run.units.some(u => u.id === id && u.star < 3) ? '' : '要手上有的夥伴才能補') || (canTake(run, id) ? '' : '待機區滿了：先賣掉或上場一個') || spend(run, 'ore', T.forge.copy, '素材不夠');
  return why || add(run, id);
}
export function boost(run, id) { // 王關獎勵：一個地區的絕技，每波多放一次，到本場結束。一隻 Boss 一次；補給券不能用在這裡
  const p = Object.hasOwn(REGIONS, id) && bonuses(run.units, optOf(run))[id];
  const why = !run.prize ? '打贏 Boss 才能強化絕技' : !p ? '地區才有絕技' : !p.level ? '場上要先湊到 2 種' : p.up >= T.art.most ? '這個絕技強化到頂了' : run.gold < T.pact.boost ? '金幣不夠' : '';
  if (why) return why;
  run.gold -= T.pact.boost;
  run.prize = false;
  run.boosts = [...run.boosts, id];
  return '';
}
export function borrow(run, id) { // 盟約增員：本波，這個盟約多算一種（存檔裡叫 flag）
  const why = wrong(run, 'pact') || (run.flag ? '本波已經增員過了' : !Object.hasOwn(PACTS, id) ? '找不到' : bonuses(run.units, optOf(run))[id].count >= needOf(id).at(-1) ? '人數已經夠了' : '') || spend(run, 'gold', T.pact.flag, '金幣不夠');
  if (!why) run.flag = id;
  return why;
}
export function heal(run) {
  const why = wrong(run, 'supply') || (run.hearts >= heartMax(run) ? '心是滿的' : run.heals >= T.supply.heals ? `一次最多補 ${T.supply.heals} 顆` : '') || spend(run, 'gold', T.supply.heal, '金幣不夠');
  if (why) return why;
  run.hearts++;
  run.heals++;
  return '';
}
export const seenTo = run => Math.max(run.no, run.scout, knows(run, 'scout') ? run.no + 2 : 0); // 看得到第幾波的怪
export function lookAhead(run) {
  const why = wrong(run, 'supply') || (run.scout >= run.no + T.supply.see ? '已經看過了' : '') || spend(run, 'gold', T.supply.scout, '金幣不夠');
  if (why) return why;
  run.scout = run.no + T.supply.see;
  while (run.waves.length < run.scout) later(run);
  crowds(run);
  return '';
}
export function buyItem(run, id) {
  const why = wrong(run, 'supply') || (run.items.includes(id) ? '已經帶了' : ITEMS[id] ? '' : '找不到') || spend(run, 'gold', ITEMS[id]?.cost ?? 0, '金幣不夠');
  if (!why) run.items = [...run.items, id];
  return why;
}
export function vow(run, id) { // 立約（天賦）：這一輪，這個附加盟約一直多算一種
  if (!run.vows.includes(id)) return false;
  run.vow = id;
  run.vows = [];
  return true;
}
// 閃耀的夥伴：大招什麼時候放、放哪一招（旁通才能換）
export function plan(run, uid, { when, alt }) {
  const u = unitAt(run, uid);
  if (!u?.shine) return false;
  if (when !== undefined && WHEN[when]) u.when = when;
  if (alt !== undefined && knows(run, 'learn') && (alt === null || REGIONS[alt])) u.alt = alt ?? undefined;
  return true;
}
function blocked(run, u, cell) {
  const spot = spotAt(cell, mapNow(run));
  const want = UNITS[u.id].spot;
  if (!spot) return '這裡不能站人';
  if (!canStand(u, cell, mapNow(run))) return want === 'road' ? '他是擋路的，要放在路上' : '他要站在高台上';
  if (u.cell == null && !run.units.some(o => o.cell === cell) && onField(run).length >= fieldMax(run.no, run.rules, run.crew)) return `本波最多上場 ${fieldMax(run.no, run.rules, run.crew)} 個`;
  return '';
}
// 搬到格子或待機區；那裡有人就交換。搬不成回傳原因
export function move(run, uid, { cell = null, seat = null }) {
  const u = run.units.find(o => o.uid === uid);
  if (!u) return '找不到';
  const from = { cell: u.cell, seat: u.seat };
  if (cell != null) {
    const why = blocked(run, u, cell);
    if (why) return why;
  }
  const there = run.units.find(o => o !== u && (cell != null ? o.cell === cell : o.cell == null && o.seat === seat));
  if (there && from.cell != null) {
    if (!canStand(there, from.cell, mapNow(run))) return UNITS[there.id].spot === 'road' ? '他們一個擋路、一個站高台，不能交換' : '他們一個站高台、一個擋路，不能交換';
  }
  if (there) Object.assign(there, from);
  Object.assign(u, { cell, seat: cell == null ? seat : null });
  return '';
}

// 開打前：雅絲黛的永久加成
export function prepare(run) {
  const grown = [];
  for (const a of onField(run)) {
    const m = actAs(a, onField(run));
    if (m.id !== 'aster') continue;
    const [ax, ay] = xy(a.cell), n = lvOf(m);
    for (const u of onField(run)) {
      const [x, y] = xy(u.cell);
      if (u === a || !near(ax, ay, x, y, 1.5)) continue;
      u.dAtk += 2 * n;
      u.dHp += 12 * n;
      grown.push({ uid: u.uid, by: a.uid, atk: 2 * n, hp: 12 * n });
    }
  }
  return grown;
}
// 水晶球：照現在這樣開打會漏幾顆心。拿一份副本來打，不會動到真的
export function foresee(run) {
  const copy = { ...run, units: run.units.map(u => ({ ...u })) };
  prepare(copy);
  return resolve(copy.units, run.wave, run.no, optOf(run)).hearts;
}
// 後悔藥：心會歸零的時候，這一波不算，回到開打之前。grown 是 prepare 剛給的星光祝福，要退掉
export function regret(run, f, grown) {
  if (run.hearts > f.hearts || !useUp(run, 'pill')) return false;
  for (const g of grown) {
    const u = unitAt(run, g.uid);
    u.dAtk -= g.atk;
    u.dHp -= g.hp;
  }
  return true;
}
// 上場升星：現在有幾波經驗、要幾波。不會這樣升的（普通到罕見、已經三星）是 null
export const trainOf = u => (UNITS[u.id].tier === 4 && u.star < 3 ? { now: u.xp ?? 0, need: T.train[u.star - 1] } : null);
function train(run) { // 守住一波：場上的史詩以上各多一波經驗。回傳升星的人
  const up = [];
  for (const u of onField(run)) {
    const t = trainOf(u);
    if (!t) continue;
    u.xp = t.now + 1;
    if (u.xp < t.need) continue;
    u.star++;
    delete u.xp;
    run.stats.stars++;
    up.push(u);
  }
  if (up.length) merge(run); // 剛好湊滿三個一樣的
  return up;
}
export function finish(run, f) {
  const saved = run.relics.includes('piggy') ? 2 + Math.min(3, Math.floor(run.gold / RELICS.piggy.n)) : 0;
  const elites = (f.foes ?? []).filter(o => o.elite && !o.bet && o.out && !o.leaked).length;
  const n = (f.foes ?? []).filter(o => o.bet).length, won = n > 0 && !f.leaks, bet = n ? { n, won, gold: won ? n * T.bet.gold : 0 } : null; // 加碼：一隻都沒漏才算
  const crowns = run.mist === 'crown' ? elites * 3 : 0;
  const earn = crowns + onField(run).map(u => actAs(u, onField(run))).filter(m => m.id === 'lacerta').reduce((n, m) => n + 1 + lvOf(m), 0) + saved + elites * T.elite.gold + (f.coins ?? 0) + (bet?.gold ?? 0);
  if (saved) f.relics.piggy = saved;
  run.gold += earn;
  run.hearts = Math.max(0, run.hearts - f.hearts);
  run.hunted = (f.foes ?? []).some(o => o.hunt && o.out && !o.leaked);
  run.stats.leaks += f.leaks;
  if (!f.leaks) run.stats.perfect++;
  run.track.push(run.hearts); // 約戰比的就是這一串
  run.phase = run.hearts <= 0 ? 'lost' : run.no === lastOf(run) ? 'won' : 'result';
  const alive = run.phase !== 'lost';
  const boss = alive && Boolean(run.wave.boss);
  if (run.phase === 'result' && (boss || (won && run.bets % T.bet.chest + n >= T.bet.chest))) run.treasure = chest(run);
  if (won) run.bets += n;
  if (boss) run.cores++;
  const trained = alive ? train(run) : [];
  run.stats.elites += elites;
  if (boss) run.stats.bosses++;
  if (boss && knows(run, 'spare')) run.hearts = Math.min(heartMax(run), run.hearts + 1);
  if (boss && run.relics.includes('copier')) { // 影印機：場上的夥伴三選一
    const list = mix([...new Set(onField(run).map(u => u.id))], run.rng).slice(0, 3);
    if (list.length) run.gifts.push(list, list), f.relics.copier = 2;
  }
  let drum = null; // 慶功鼓
  if (boss && run.relics.includes('drum')) {
    drum = pickOne(Object.keys(f.perks).filter(id => (REGIONS[id] ? f.perks[id].level > 1 && f.perks[id].up < T.art.most : f.perks[id].level && !f.perks[id].up)), run.rng) ?? null; // 地區要湊滿 4 種才挑得到，不會白費
    if (drum) run.boosts = [...run.boosts, drum];
  }
  return { earn, core: boss, trained, elites, drum, bet, dust: alive && run.mode?.kind !== 'boss' ? (boss ? 3 : 1) + elites : 0 }; // dust：帶回營地的霧晶。頭目練習沒有
}

// 同樣的人換個位置會不會更好？一次搬一個人（或兩個人交換），有進步就留下
export function betterPlan(units, wave, no, { tries = 90, rng = Math.random, goal = 0, ...opt } = {}) {
  let best = units.map(u => ({ ...u }));
  const score = list => {
    const f = resolve(list, wave, no, opt);
    return f.hearts * 1000 + f.t - f.friends.reduce((n, u) => n + (u.down ? 0 : u.hp / u.max), 0) * 0.2;
  };
  let mark = score(best);
  const field = best.map((u, i) => i).filter(i => best[i].cell != null);
  const map = mapOf(wave, no), cells = { road: cellsOf('road', map), high: cellsOf('high', map) };
  const all = [...cells.road, ...cells.high];
  for (let n = 0; n < tries && mark >= goal * 1000 + 1000 && field.length; n++) {
    const next = best.map(u => ({ ...u }));
    for (let k = rng() < 0.35 ? 2 : 1; k > 0; k--) {
      const u = next[pickOne(field, rng)];
      const to = pickOne(roams(u) ? all : cells[UNITS[u.id].spot], rng);
      const there = next.find(o => o !== u && o.cell === to);
      if (there && !canStand(there, u.cell, map)) continue;
      if (there) there.cell = u.cell;
      u.cell = to;
    }
    const s = score(next);
    if (s < mark) [best, mark] = [next, s];
  }
  return { units: best, hearts: Math.floor(Math.max(0, mark) / 1000) };
}
