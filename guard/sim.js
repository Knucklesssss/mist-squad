// 守路版（試玩版）的規則：地圖、商店、待機區、升星、一波怪怎麼打。不碰畫面，Node 也能跑。
// 打架沒有隨機：同樣的隊伍、同樣的位置、同一波怪，結果一定一樣。
export const T = {
  gold: 10, price: 3, offers: 5, bench: 8, waves: 10, hearts: 10, bossLeak: 5,
  unlock: [1, 3, 5, 7], // 營地第 1～4 級：到了第幾波，升級就免費
  rush: 4, // 提早一波升級要幾金幣
  field: [3, 4, 5, 6, 7, 8], // 第 1～6 波最多能上場幾個，之後都是 8
  grow: [1, 2.2, 4.6], // 每顆星的攻擊和血
  foeHp: 1.36, foeAtk: 1.16, // 每一波的怪比上一波強多少
  more: 1.18, moreAtk: 1.075, // 第 10 波後（無限模式）：每一波的怪比上一波強多少
  base: 0.8, boss: 1.3, count: [6, 0.75], // 第一波幾隻、每一波多幾隻
  bossAt: [3, 6, 8, 10],
  fox: 3, maxWet: 6, fogFrom: 55,
  maxBurn: 6, burn: 0.05, // 灼燒最多幾層；每一層每秒燒掉點火的人幾成攻擊
  shine: { n: 0.3, every: 10, first: 4, range: 2.5, root: 1.5, hit: 0.6, hp: 0.12 }, coreFrom: 6, // 閃耀：能力多幾成、大招幾秒一次、第一次等幾秒、打多遠、纏多久、大招威力、用血量算的時候算幾成；第幾波的 Boss 開始掉星核
  pool: [6, 5, 5, 4], // 一輪帶幾個第 1～4 批的夥伴
  eliteAt: [5, 7, 9], elite: { hp: 5, atk: 1.4, speed: 0.8, leak: 2, gold: 3, near: 1.6 }, // 菁英怪：第幾波、比普通的強幾倍、漏掉扣幾顆心、打贏給幾金幣
  sand: 0.5, surge: { every: 7, time: 0.5, speed: 2.6 }, // 流沙剩幾成速度；水流多久一次、沖多久、多快
};
export const DT = 1 / 20;

// 地圖 ------------------------------------------------------------------
// = 路（放擋路的夥伴）　H 高台（放遠攻和幫忙的夥伴）　~ 流沙、# 橋（怪走得過，夥伴不能站）　@ 營地　A B 霧的入口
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
    return { name: ['上路', '下路'][i], path, at, step: new Map(path.map(([x, y], k) => [cellAt(x, y), k])), bridge: [at.indexOf('#'), at.lastIndexOf('#')] };
  });
  return { ...m, routes };
}
export const MAPS = [
  { id: 'nemora', name: '涅莫拉', waves: [1, 2, 3], trick: null,
    rows: ['..HH..HHH..', '..HH..====A', '@======HHH.', '..HH======B', '..HH..HHH..'],
    turns: [[[10, 1], [6, 1], [6, 2], [0, 2]], [[10, 3], [4, 3], [4, 2], [0, 2]]] },
  { id: 'serusha', name: '瑟魯沙', waves: [4, 5, 6], trick: { name: '流沙', text: '怪走進流沙會慢一半，夥伴不能站。把高台的夥伴圍在旁邊，可以多打好幾下' },
    rows: ['..HHHHHH...', '..H=~~~===A', '@===HHHH...', '..H===~~==B', '..HHHHHH...'],
    turns: [[[10, 1], [3, 1], [3, 2], [0, 2]], [[10, 3], [3, 3], [3, 2], [0, 2]]] },
  { id: 'bythos', name: '布托斯', waves: [7, 8], trick: { name: '水流', text: `每 ${T.surge.every} 秒一陣水流，把走路的怪往營地沖。被擋住的怪沖不動，擋路的要夠多` },
    rows: ['.H.=======A', '.H.=HHHHH..', '@=====HHH..', '.H..H=HHH..', '.H..H=====B'],
    turns: [[[10, 0], [3, 0], [3, 2], [0, 2]], [[10, 4], [5, 4], [5, 2], [0, 2]]] },
  { id: 'shamayim', name: '夏瑪因', waves: [9, 10], trick: { name: '斷橋', text: '走過一半的怪，橋就斷了，後面走路的怪全部改走另一條路。兩邊都要有人' },
    rows: ['.=====##==A', '.=HHHH.HHH.', '@=HHH...HH.', '.=HHHH.HHH.', '.=====##==B'],
    turns: [[[10, 0], [1, 0], [1, 2], [0, 2]], [[10, 4], [1, 4], [1, 2], [0, 2]]] },
].map(build);
// 第 10 波後四張地圖輪流，一張三波，最後一波是 Boss
export const mapAt = no => (no > T.waves ? MAPS[Math.floor((no - T.waves - 1) / 3) % MAPS.length] : MAPS.find(m => m.waves.includes(no)) ?? MAPS[0]);
export const spotAt = (c, no) => ({ '=': 'road', H: 'high' })[mapAt(no).rows[Math.floor(c / COLS)]?.[c % COLS]] ?? null;
export const isPath = (x, y, no) => '=~#@AB'.includes(mapAt(no).rows[y]?.[x] ?? '.');
export function posOf(no, route, pos) {
  const p = mapAt(no).routes[route].path;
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

// ult：閃耀的夥伴每隔幾秒放一次的大招；k 是打幾倍痛
export const REGIONS = {
  nemora: { name: '涅莫拉', color: '#5fae48', n: [1, 3], go: ['會站起來', '多站起來 2 個'], text: n => `先倒下的 ${n} 個夥伴，馬上用一半的血站起來`, ult: { name: '巨藤', k: 1.5, text: '身邊的怪全部纏在原地，打一下重的' } },
  serusha: { name: '瑟魯沙', color: '#d98b3a', n: [1, 2], go: ['點燃', '燒更快'], note: `每層每秒燒掉點火的人 ${T.burn * 100}% 攻擊，不怕硬，不會熄`, text: n => `打中怪就點燃 ${n} 層灼燒，一直燒血，最多 ${T.maxBurn} 層`, ult: { name: '烈日', k: 1, text: '身邊的怪全部多 3 層灼燒' } },
  bythos: { name: '布托斯', color: '#4f86d8', n: [1, 3], go: ['讓怪淋濕', '讓怪更濕'], text: n => `敵人一進場就淋濕 ${n}`, ult: { name: '漲潮', k: 1, text: '身邊的怪全部往回沖 1 格，淋濕 3' } },
  shamayim: { name: '夏瑪因', color: '#8fb4ff', n: [1, 3], go: ['蓋棉被', '蓋更厚的棉被'], text: n => `開場：全部夥伴蓋上 ${n} 層棉被`, ult: { name: '雷雲', k: 3, text: '劈身邊全部的怪，很痛' } },
};
export const NEED = [2, 4]; // 場上幾種同地區的夥伴

const RAMP = 12; // 琵可最多疊幾下
const road = (name, region, tier, atk, hp, every, block, shout, text) => ({ name, region, tier, spot: 'road', atk, hp, every, block, range: 1.1, shout, text });
const high = (name, region, tier, atk, hp, every, range, shout, text, magic = false) => ({ name, region, tier, spot: 'high', atk, hp, every, block: 0, range, shout, text, magic });
export const UNITS = {
  mycena: road('米瑟娜', 'nemora', 1, 8, 130, 1.2, 2, '長出小苗', s => `倒下時：留下一朵 ${70 * s} 血的小苗繼續擋路`),
  felis: road('菲莉絲', 'nemora', 1, 12, 90, 0.7, 1, '連抓', s => `每第 3 下：身邊的敵人全部抓 ${16 * s}`),
  opuntia: road('歐潘蒂', 'serusha', 1, 7, 150, 1.3, 2, '反刺', s => `被打時：反刺 ${10 * s}`),
  lacerta: road('拉瑟妲', 'serusha', 1, 15, 95, 1.1, 1, '撿金幣', s => `在場上打完一波：多拿 ${s} 金幣`),
  sepia: high('賽琵亞', 'bythos', 1, 9, 50, 1.1, 2.3, '噴墨', s => `打中就淋濕 ${s}`),
  agna: high('艾格妮', 'shamayim', 1, 6, 50, 1.5, 2.3, '蓋棉被', s => `每 5 秒：幫範圍內血最少的夥伴蓋 ${s} 層棉被`),
  liana: high('莉安娜', 'nemora', 2, 11, 50, 1.3, 2.3, '纏住', s => `打中的敵人走路慢一半，${1 + 0.5 * s} 秒`),
  vulpina: road('芙碧娜', 'serusha', 2, 16, 110, 0.9, 1, '挖寶', s => `每買一個夥伴：自己永久 +${s} 攻 +${8 * s} 血（一波 ${T.fox} 次）`),
  tetra: road('黛朵拉', 'bythos', 2, 7, 190, 1.5, 3, '噴水推開', s => `每 6 秒：把擋住的敵人推回 ${s} 格，打 ${20 * s}`),
  tintinna: high('汀汀娜', 'shamayim', 2, 10, 50, 1.2, 1.5, '鈴聲加速', s => `旁邊的夥伴出手快 ${35 + 15 * s}%`),
  nebula: high('妮布菈', 'shamayim', 2, 10, 60, 1.5, 2.3, '下雨', s => `每 4 秒：範圍內的敵人全部淋濕 ${s}`, true),
  luciola: high('露希歐', 'nemora', 3, 14, 50, 0.9, 2.3, '越打越亮', s => `範圍內每倒下一隻敵人：攻擊 +${2 * s}（這一波）`),
  cyanea: high('希安娜', 'bythos', 3, 0, 60, 2, 2.3, '補血', s => `每 2 秒：幫範圍內血最少的夥伴補 ${28 * s} 血`),
  lamna: road('拉姆娜', 'bythos', 3, 30, 190, 1.2, 1, '一口吃掉', s => `敵人的血低於 ${20 + 10 * s}%：一口吃掉，自己補 ${40 * s} 血`),
  saltatrix: road('莎塔翠', 'serusha', 3, 15, 170, 1, 2, '旋風斬', s => `一次打身邊全部敵人；每剩 1 金幣，攻擊 +${2 * s}`),
  volta: high('沃爾塔', 'shamayim', 3, 17, 50, 1.4, 2.3, '連鎖閃電', s => `一次電 ${2 + s} 個敵人`, true),
  kanaf: high('卡娜芙', 'shamayim', 4, 18, 80, 1.2, 2.3, '落雷', s => `每 5 秒：劈範圍內全部淋濕的敵人 ${70 * s}`, true),
  sagitta: high('薩吉塔', 'nemora', 4, 30, 70, 1.15, 3.7, '射飛鳥', () => '射得最遠；打會飛的敵人兩倍痛'),
  aster: high('雅絲黛', 'serusha', 4, 24, 70, 1.3, 2.3, '星光祝福', s => `開打前：旁邊的夥伴永久 +${2 * s} 攻 +${12 * s} 血`, true),
  pelagos: high('佩菈歌', 'bythos', 4, 22, 80, 1.3, 2.3, '人魚歌聲', s => `範圍內的敵人一直慢 ${30 + 10 * s}%，每 2 秒淋濕 1`, true),
  // 要招募才會來的
  picus: high('琵可', 'nemora', 1, 9, 50, 0.8, 2.3, '越敲越痛', s => `一直敲同一隻：每一下比上一下多 ${s} 傷害，最多多 ${RAMP * s}`),
  pagura: road('帕古菈', 'bythos', 1, 8, 140, 1.2, 2, '潑水', s => `被打時：潑水，打他的怪淋濕 ${s}`),
  cochlea: road('可蕾雅', 'nemora', 2, 9, 165, 1.3, 2, '躲進屋子', s => `血剩一半時：躲 ${2 + s} 秒，不會痛，還補回 40% 血（一波一次）`),
  vipera: high('薇佩拉', 'serusha', 2, 13, 50, 1.1, 2.3, '吐火', s => `打中就點燃 ${s} 層灼燒，沒湊到羈絆也會點`),
  grus: high('葛露絲', 'shamayim', 2, 11, 50, 1.2, 2.3, '快快快', s => `範圍內的夥伴：「每幾秒一次」的招式快 ${30 + 20 * s}%`),
  melissa: high('梅莉莎', 'nemora', 3, 15, 60, 1.4, 2.3, '放蜜蜂', s => `每 4 秒多一隻蜜蜂，最多 ${2 + s} 隻：不管多遠，一直叮最前面的怪`),
  fennec: high('芬妮克', 'serusha', 3, 19, 60, 1.4, 2.3, '炸開', s => `丟的火藥會炸開：旁邊的怪也受到 ${50 + 10 * s}% 傷害`),
  ursa: road('烏爾莎', 'shamayim', 3, 18, 210, 1.3, 2, '敲鼓', s => `每 5 秒：自己和旁邊的夥伴，下一下打 ${1.5 + 0.5 * s} 倍痛`),
  ovis: road('奧薇絲', 'shamayim', 4, 20, 270, 1.2, 3, '數羊', s => `每 6 秒：擋住的怪全部睡著 ${1 + 0.5 * s} 秒（Boss 一半）`),
  chelonia: road('凱蘿妮', 'bythos', 4, 22, 380, 1.4, 3, '我來擋', s => `旁邊的夥伴少受 ${30 + 10 * s}% 傷害，其中一半換他來痛`),
};
export const IDS = Object.keys(UNITS);
export const NEW = IDS.slice(IDS.indexOf('picus')); // 招募才會來
export const BASE = IDS.filter(id => !NEW.includes(id)); // 一開始就有的 20 個
const SPROUT = { name: '小苗', region: 'nemora', spot: 'road', atk: 5, every: 1.4, block: 1, range: 1.1, text: () => '' };
export const defOf = id => (id === 'sprout' ? SPROUT : UNITS[id]);

// 怪物 ------------------------------------------------------------------

export const KINDS = {
  plain: { name: '普通', text: '沒有特別的本事' },
  fast: { name: '快', text: '跑得很快，要擋住或拖慢' },
  hard: { name: '硬', text: '每一下都少痛一截；魔法和大招比較有用' },
  fly: { name: '飛', text: '擋不住，只有高台上的夥伴打得到' },
  thick: { name: '厚', text: '血很多，走得慢' },
  sore: { name: '痛', text: '打人很痛，擋路的夥伴要有人幫忙' },
};
const foe = (name, kind, hp, atk, speed, armor = 0) => ({ name, kind, hp, atk, speed, armor });
export const FOES = {
  mossball: foe('苔球菇', 'plain', 62, 10, 0.7), inkling: foe('墨小章', 'plain', 50, 9, 0.78), beehive: foe('蜂巢球', 'plain', 62, 10, 0.7), potsnake: foe('陶罐蛇', 'plain', 50, 9, 0.78),
  vinemouse: foe('藤蔓鼠', 'fast', 34, 7, 1.35), dunelizard: foe('沙丘蜥', 'fast', 42, 9, 1.2), bonefox: foe('骨頭狐', 'fast', 56, 12, 1.05),
  cactball: foe('仙人掌球', 'hard', 58, 10, 0.62, 5), puffer: foe('泡泡魨', 'hard', 80, 11, 0.55, 6), bottlecrab: foe('瓶子蟹', 'hard', 58, 10, 0.62, 5), isleturtle: foe('島龜', 'hard', 80, 11, 0.55, 6),
  chimebird: foe('風鈴鳥', 'fly', 48, 0, 0.75), fogfly: foe('霧螢蟲', 'fly', 34, 0, 0.95), jellylamp: foe('水母燈', 'fly', 66, 0, 0.6), papercrane: foe('紙鶴', 'fly', 48, 0, 0.75),
  cloudsheep: foe('雲朵羊', 'thick', 120, 9, 0.52), snailhouse: foe('蝸牛屋', 'thick', 120, 9, 0.52),
  sparkball: foe('雷電球', 'sore', 60, 24, 0.7), malletbird: foe('木槌鳥', 'sore', 60, 24, 0.7), drumbear: foe('雷鼓熊', 'sore', 60, 24, 0.7),
};
// 怪和夥伴是同一族、不同的角色：左邊是怪，右邊是同族的夥伴。
// 2026-12-23 以前的存檔，夥伴用的是左邊的名字，讀的時候也靠這張表換過來
export const KIN = { mossball: 'mycena', vinemouse: 'liana', fogfly: 'luciola', malletbird: 'picus', snailhouse: 'cochlea', beehive: 'melissa', cactball: 'opuntia', dunelizard: 'lacerta', bonefox: 'vulpina', potsnake: 'vipera', inkling: 'sepia', puffer: 'tetra', jellylamp: 'cyanea', bottlecrab: 'pagura', isleturtle: 'chelonia', cloudsheep: 'agna', chimebird: 'tintinna', sparkball: 'volta', papercrane: 'grus', drumbear: 'ursa' };
export const renamed = id => (Object.hasOwn(KIN, id) ? KIN[id] : id);
export const BOSSES = {
  dryas: { name: '德律雅', hp: 340, atk: 16, speed: 0.4, armor: 0, text: '每 3 秒補自己 4% 的血' },
  bashmu: { name: '巴什姆', hp: 1300, atk: 32, speed: 0.4, armor: 4, text: '出手時，身邊的夥伴全部一起打' },
  lanterna: { name: '蘭特娜', hp: 2100, atk: 42, speed: 0.4, armor: 0, text: '每 7 秒亮燈：附近的夥伴看呆 2 秒' },
  procella: { name: '普洛塞菈', hp: 4000, atk: 55, speed: 0.38, armor: 6, text: '每 4 秒：劈血最少的夥伴 45' },
};
// 菁英怪戴著王冠，多一種本事
export const ELITES = {
  shell: { color: '#dfe6ff', name: '厚殼', n: 8, text: '前 8 下都打不痛，要出手快的夥伴（灼燒不算）' },
  lead: { color: '#ffd34d', name: '帶頭', n: 0.4, text: '身邊的怪走路快 40%' },
  split: { color: '#e0a6ff', name: '分身', n: 3, text: '倒下時變成 3 隻小的' },
  mend: { color: '#8df09a', name: '補師', n: 0.15, text: '每 3 秒幫身邊的怪補 15% 的血' },
};
export const foeName = id => (BOSSES[id] ?? FOES[id]).name;

// 寶物：打贏第 3、6、8 波的 Boss 三選一，留到這一輪結束 ---------------------
// n 是強度；text 是玩家看到的說明；saw 是打完一波後說「這一波幫了什麼忙」
export const RELICS = {
  leakcloud: { name: '漏水的雲', n: 2, text: n => `淋濕讓怪更怕痛（每層 8% 變 ${8 * n}%）；倒下時把水潑給旁邊的怪`, saw: k => `潑濕 ${k} 隻` },
  popcorn: { name: '爆米花', n: 0.15, text: n => `怪倒下時炸開：旁邊的怪受到牠 ${Math.round(n * 100)}% 血的傷害`, saw: k => `炸到 ${k} 隻` },
  emptychair: { name: '空椅子', n: 0.25, text: n => `少上場一個，全部夥伴攻擊就 +${n * 100}%，空越多加越多`, saw: k => (k ? `空 ${k} 個，攻 +${k * 25}%` : '沒用到，試試少上場一個') },
  sleepbag: { name: '雙人睡袋', n: 0.6, text: n => `兩個一樣的夥伴站隔壁：兩個出手都快 ${n * 100}%`, saw: k => (k ? `${k} 個夥伴變快` : '沒用到，一樣的要站隔壁') },
  pot: { name: '大鐵鍋', n: 1, text: n => `擋路的夥伴全部多擋 ${n} 隻，血 +40%`, saw: k => `${k} 個夥伴多擋 1 隻` },
  nightlight: { name: '小夜燈', n: 0.08, text: n => `擋路的夥伴沒在擋怪時，每秒補 ${n * 100}% 的血`, saw: k => `補了 ${Math.round(k)} 血` },
  rod: { name: '長釣竿', n: 0.5, text: () => '高台上的夥伴全部打得更遠，圈子大一圈', saw: k => `${k} 個夥伴打更遠` },
  photo: { name: '全家福', n: 0.4, text: n => `四個地區都有人上場：全部夥伴攻擊和血 +${n * 100}%`, saw: k => (k ? `${k} 個夥伴變強` : '四個地區還沒到齊') },
  doorstep: { name: '門口踏墊', n: 0.35, text: n => `離營地 3 格內的怪，受到的傷害 +${n * 100}%`, saw: k => `多打 ${Math.round(k)}` },
  clock: { name: '快轉鬧鐘', n: 1, text: n => `「每幾秒一次」的招式，等的時間少 ${Math.round((1 - 1 / (1 + n)) * 100)}%`, saw: k => (k ? `${k} 個夥伴招式變快` : '沒用到，場上沒人有這種招式') },
  crown: { name: '紙皇冠', n: 1.8, text: n => `星星最多的那一個夥伴，攻擊和血 +${Math.round((n - 1) * 100)}%`, saw: () => '戴在星星最多的夥伴頭上' },
  piggy: { name: '存錢筒', n: 5, text: n => `打完一波多拿 2 金幣；手上每 ${n} 金幣再多拿 1（最多 3）`, saw: k => `多拿 ${k} 金幣` },
  // 有 cost 的要先在營地的商店買，才會出現在寶箱裡
  matchbox: { name: '火柴盒', n: 1, cost: 10, text: () => '著火的怪倒下時，火全部跳到旁邊的怪身上', saw: k => (k ? `傳了 ${k} 層火` : '沒用到，要有灼燒才行') },
  snack: { name: '宵夜', n: 0.05, cost: 10, text: n => `沒花完的金幣，每 3 個讓全部夥伴攻擊 +${n * 100}%（最多 +${n * 800}%）`, saw: k => (k ? `攻擊 +${k}%` : '沒用到，開打前留一點金幣') },
  roadblock: { name: '路障', n: 2, cost: 10, text: n => `怪第一次被擋住時，暈 ${n} 秒（Boss 一半）`, saw: k => `撞暈 ${k} 隻` },
  sticker: { name: '小星星貼紙', n: 0.6, cost: 10, text: n => `還是一顆星的夥伴，攻擊和血 +${n * 100}%`, saw: k => (k ? `${k} 個一星夥伴變強` : '沒用到，場上沒有一星夥伴') },
};
const snackOf = gold => Math.min(8, Math.floor(gold / 3)) * RELICS.snack.n;
export const relicText = id => RELICS[id].text(RELICS[id].n);
export const TIMED = ['agna', 'tetra', 'nebula', 'kanaf', 'cyanea', 'pelagos', 'melissa', 'ursa', 'ovis']; // 有「每幾秒一次」招式的夥伴
export const SOAKS = ['sepia', 'nebula', 'pelagos', 'pagura']; // 會淋濕怪的夥伴
export const rangeOf = (id, relics) => UNITS[id].range + (relics.includes('rod') && UNITS[id].spot === 'high' ? RELICS.rod.n : 0);
export const blockOf = (id, relics) => UNITS[id].block + (relics.includes('pot') && UNITS[id].spot === 'road' ? RELICS.pot.n : 0);
export const topUnit = field => [...field].sort((a, b) => b.star - a.star || Boolean(b.shine) - Boolean(a.shine) || UNITS[b.id].tier - UNITS[a.id].tier || a.uid - b.uid)[0]; // 紙皇冠戴在誰頭上
export const isTwin = (u, field) => field.some(o => o !== u && o.id === u.id && near(...xy(u.cell), ...xy(o.cell), 1));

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
// 一輪十波，開局就決定好；每一波都可以先看到：{ boss, groups: [{ id, route, n, from, gap }] }
export function makeWaves(rng) {
  const themes = mix(['fast', 'hard', 'fly', 'thick', 'sore'], rng);
  const side = rng() < 0.5 ? 0 : 1;
  const plan = [['plain'], ['plain', themes[0]], null, [themes[0], themes[1]], [themes[1], themes[2]], null, [themes[2], themes[3]], null, [themes[3], themes[4], 'plain'], null];
  return plan.map((kinds, i) => {
    if (kinds) return T.eliteAt.includes(i + 1) ? elite(crowd(kinds, i, (side + i) % 2, rng), rng) : crowd(kinds, i, (side + i) % 2, rng);
    const b = T.bossAt.indexOf(i + 1);
    return bossWave(Object.keys(BOSSES)[b], themes[b] ?? 'plain', i, (side + b) % 2, rng);
  });
}
const amount = i => Math.round(T.count[0] + T.count[1] * i);
function crowd(kinds, i, r, rng) {
  const share = kinds.length === 1 ? [1] : kinds.length === 2 ? [0.6, 0.5] : [0.45, 0.4, 0.35];
  return { boss: null, groups: kinds.map((k, j) => ({ id: pickOne(ofKind(k), rng), route: j % 2 ? 1 - r : r, n: Math.max(2, Math.round(amount(i) * share[j])), from: 0.5 + j * 3, gap: k === 'fast' ? 0.7 : 1.15 })) };
}
function elite(w, rng) { // 第一群怪裡挑兩隻，換成一隻菁英怪
  const g = w.groups[0];
  g.n = Math.max(2, g.n - 2);
  w.groups.push({ id: g.id, route: g.route, n: 1, from: g.from + 2.5, gap: 1, elite: pickOne(Object.keys(ELITES), rng) });
  return w;
}
function bossWave(id, kind, i, route, rng) {
  return { boss: id, groups: [{ id, route, n: 1, from: 2, gap: 1 }, { id: pickOne(ofKind(kind), rng), route: 1 - route, n: Math.round(amount(i) * 0.7), from: 1, gap: 1.1 }] };
}
// 無限模式的一波：每三波一隻 Boss，前一波有菁英怪，其他是三種怪混著來
function moreWave(no, rng) {
  const kinds = mix(Object.keys(KINDS), rng);
  const r = rng() < 0.5 ? 0 : 1;
  const k = no - T.waves;
  if (k % 3 === 2) return elite(crowd(kinds.slice(0, 3), T.waves - 1, r, rng), rng);
  return k % 3 ? crowd(kinds.slice(0, 3), T.waves - 1, r, rng) : bossWave(Object.keys(BOSSES)[(k / 3 - 1) % 4], kinds[0], T.waves - 1, r, rng);
}
export function foeStats(id, wave) {
  const past = Math.max(0, wave - T.waves); // 無限模式的第幾波
  const [hp, atk] = [T.more ** past, T.moreAtk ** past];
  if (BOSSES[id]) { // 前十波各出場一次；再來的時候，先補到第 10 波的強度再往上加
    const late = past ? T.waves - T.bossAt[Object.keys(BOSSES).indexOf(id)] : 0;
    return { ...BOSSES[id], hp: Math.round(BOSSES[id].hp * T.boss * T.foeHp ** late * hp), atk: Math.round(BOSSES[id].atk * T.boss * T.foeAtk ** late * atk) };
  }
  const f = FOES[id];
  const n = wave - past - 1;
  return { ...f, hp: Math.round(f.hp * T.base * T.foeHp ** n * hp), atk: Math.round(f.atk * T.foeAtk ** n * atk), armor: f.armor ? f.armor + n : 0 };
}

// 場上每個地區有幾「種」夥伴 → 加成第幾級
export function bonuses(units) {
  const out = {};
  for (const [id, r] of Object.entries(REGIONS)) {
    const count = new Set(units.filter(u => u.cell != null && UNITS[u.id].region === id).map(u => u.id)).size;
    const level = NEED.filter(n => count >= n).length;
    out[id] = { count, level, n: level ? r.n[level - 1] : 0 };
  }
  return out;
}

// 一個夥伴現在的能力值，和每一筆加成從哪裡來。說明小卡和打架用同一份，數字一定一樣。
// 百分比先相加再乘，不會越乘越多
export function powerOf(u, field, no, { gold = 0, relics = [] } = {}) {
  const d = UNITS[u.id];
  const has = id => (relics.includes(id) ? RELICS[id].n : 0);
  const on = u.cell != null; // 在待機區的人還拿不到場上的加成
  const [x, y] = on ? xy(u.cell) : [0, 0];
  const list = field.filter(o => o.cell != null);
  const empty = on ? Math.max(0, fieldMax(no) - list.length) : 0;
  const share = [
    ['全家福', on && new Set(list.map(o => UNITS[o.id].region)).size === 4 ? has('photo') : 0],
    ['紙皇冠', on && has('crown') && u.uid === topUnit(list)?.uid ? has('crown') - 1 : 0],
    ['閃耀', u.shine ? T.shine.n : 0],
    ['小星星貼紙', on && u.star === 1 ? has('sticker') : 0],
  ];
  const dig = u.dig ?? 0; // 芙碧娜自己挖到的；其他永久加成都是雅絲黛給的
  const sum = (base, flat, parts) => {
    const from = flat.filter(a => a[1]).map(([name, n]) => ({ name, n }));
    const raw = base + from.reduce((n, a) => n + a.n, 0);
    for (const [name, k] of parts) if (k) from.push({ name, n: Math.round(raw * k), k });
    return { base, now: base + from.reduce((n, a) => n + a.n, 0), from };
  };
  const grow = T.grow[u.star - 1];
  const bell = on ? Math.max(0, ...list.filter(o => o.id === 'tintinna' && o.uid !== u.uid && near(x, y, ...xy(o.cell), rangeOf(o.id, relics))).map(o => 0.35 + 0.15 * o.star)) : 0;
  const fast = [['汀汀娜', bell], ['雙人睡袋', on && isTwin(u, list) ? has('sleepbag') : 0]].filter(a => a[1]).map(([name, n]) => ({ name, n }));
  return {
    atk: sum(Math.round(d.atk * grow), [['挖寶', dig], ['星光祝福', (u.dAtk ?? 0) - dig], [`剩 ${gold} 金幣`, on && u.id === 'saltatrix' ? 2 * u.star * gold : 0]], [...share, [`空椅子 ${empty} 個`, empty * has('emptychair')], ['宵夜', on && has('snack') ? snackOf(gold) : 0]]),
    hp: sum(Math.round(d.hp * grow), [['挖寶', dig * 8], ['星光祝福', (u.dHp ?? 0) - dig * 8]], [...share, ['大鐵鍋', on && d.spot === 'road' && has('pot') ? 0.4 : 0]]),
    every: { base: d.every, now: d.every / (1 + fast.reduce((n, a) => n + a.n, 0)), from: fast },
  };
}

// 打一波 ------------------------------------------------------------------
// 畫面每一格呼叫 step；發生的事放進 f.events，畫面拿去放特效（log = false 就不記，量難度用）
export function createFight(units, wave, no, { gold = 0, relics = [], log = true } = {}) {
  const field = units.filter(u => u.cell != null);
  const perks = bonuses(field);
  const has = id => (relics.includes(id) ? RELICS[id].n : 0);
  const used = Object.fromEntries(relics.map(id => [id, 0])); // 每個寶物這一波幫了多少忙
  const empty = Math.max(0, fieldMax(no) - field.length);
  const whole = has('photo') && new Set(field.map(u => UNITS[u.id].region)).size === 4;
  const top = has('crown') ? topUnit(field) : null;
  const f = {
    t: 0, no, map: mapAt(no), perks, log, events: [], leaks: 0, hearts: 0, left: 0, ended: false, fog: 0, burned: 0, revive: perks.nemora.n, foes: [], bees: [], uid: 1000, has, relics: used, cut: cutOf(wave, no), broken: false, surge: T.surge.every, rush: 0,
    friends: field.map(u => {
      const p = powerOf(u, field, no, { gold, relics });
      const d = { ...UNITS[u.id], block: blockOf(u.id, relics), range: rangeOf(u.id, relics) };
      const [x, y] = xy(u.cell);
      const twin = has('sleepbag') && isTwin(u, field);
      const hp = p.hp.now;
      const add = (id, on) => { if (has(id) && on) used[id]++; };
      add('pot', d.spot === 'road');
      add('rod', d.spot === 'high');
      add('photo', whole);
      add('sleepbag', twin);
      add('clock', TIMED.includes(u.id));
      add('crown', u === top);
      add('sticker', u.star === 1);
      return { uid: u.uid, id: u.id, star: u.star, shine: Boolean(u.shine), ult: T.shine.first, cell: u.cell, x, y, power: p, atk: p.atk.now, hp, max: hp, d, twin, crown: u === top, held: 0, wait: 0.3, skill: 2, swings: 0, shield: perks.shamayim.n, stun: 0, down: false, did: { dmg: 0, extra: 0, casts: 0, heal: 0, held: 0, guard: 0 } };
    }),
    coming: wave.groups.flatMap(g => Array.from({ length: g.n }, (_, i) => ({ id: g.id, route: g.route, elite: g.elite, at: g.from + i * g.gap }))).sort((a, b) => a.at - b.at),
  };
  if (has('emptychair')) used.emptychair = empty;
  if (has('snack')) used.snack = Math.round(snackOf(gold) * 100);
  f.left = f.coming.length;
  return f;
}
// 斷橋：走路的怪比較多的那條路，走過去一半時斷掉。開打前就看得到是哪一條
export function cutOf(wave, no) {
  const map = mapAt(no);
  if (map.trick?.name !== '斷橋') return null;
  const at = [0, 1].map(r => wave.groups.filter(g => g.route === r && FOES[g.id]?.kind !== 'fly').flatMap(g => Array.from({ length: g.n }, (_, i) => g.from + i * g.gap + (map.routes[r].bridge[1] + 0.5) / foeStats(g.id, no).speed)).sort((a, b) => a - b));
  const route = at[1].length > at[0].length ? 1 : 0;
  return at[route].length ? { route, at: at[route][at[route].length >> 1] } : null;
}
const say = (f, e) => { if (f.log) f.events.push(e); };
const cast = (f, u) => { u.did.casts++; say(f, { t: 'cast', uid: u.uid }); };

function wet(f, o, n, by) {
  if (o.hp <= 0 || o.wet >= T.maxWet) return;
  const add = Math.min(n, T.maxWet - o.wet);
  o.wet += add;
  if (by) o.wetBy = by;
  say(f, { t: 'wet', uid: o.uid, n: add, by: by?.uid });
}
// 灼燒：不會熄，照點火的人裡攻擊最高的那個算；數字每秒跳一次
function light(f, o, n, by) {
  if (by.atk > (o.burnBy?.atk ?? 0)) o.burnBy = by;
  const add = Math.min(n, T.maxBurn - o.burn);
  if (!add) return;
  o.burn += add;
  say(f, { t: 'light', uid: o.uid, n: add, by: by.uid });
}
function burnTick(f, o) {
  o.fire -= DT;
  if (o.fire > 0) return;
  o.fire = 1;
  const was = o.hp;
  hurtFoe(f, o, Math.max(1, o.burn * T.burn * o.burnBy.atk), o.burnBy, 'burn', true);
  f.burned += was - Math.max(0, o.hp);
}
function hurtFoe(f, o, n, by, how, magic) {
  if (o.hp <= 0) return;
  if (o.shell > 0 && how !== 'burn') {
    o.shell--;
    return say(f, { t: 'clang', uid: o.uid, by: by.uid, how, n: o.shell });
  }
  if (f.has('doorstep') && o.pos >= f.map.routes[o.route].path.length - 1 - 3.5) {
    const more = n * f.has('doorstep');
    n += more;
    f.relics.doorstep += Math.min(o.hp, more);
  }
  const soak = 0.08 * (f.has('leakcloud') || 1);
  let real = magic ? n : Math.max(Math.ceil(n * 0.25), n - o.armor);
  real += o.wet * Math.max(1, Math.round(n * soak)); // 每一層淋濕多痛 8%
  real = Math.round(real);
  if (o.wet && o.wetBy && o.wetBy !== by) o.wetBy.did.extra += Math.min(o.hp, real) * (1 - 1 / (1 + o.wet * soak));
  by.did.dmg += Math.min(o.hp, real);
  o.hp -= real;
  say(f, { t: 'hit', uid: o.uid, by: by.uid, n: real, how, weak: !magic && o.armor > 0 && n - o.armor < n * 0.5 });
  if (o.hp <= 0) killed(f, o, by);
  else if (f.perks.serusha.n && how !== 'burn' && UNITS[by.id]?.region === 'serusha') light(f, o, f.perks.serusha.n, by);
}
function killed(f, o, by) {
  if (o.held) o.held.held--;
  o.held = null;
  o.out = true;
  f.left--;
  say(f, { t: 'kill', uid: o.uid });
  if (o.elite === 'split') for (let i = 0; i < ELITES.split.n; i++) {
    f.left++;
    enter(f, o.id, o.route, { pos: Math.max(0, o.pos - i * 0.45), small: true });
  }
  for (const u of f.friends) if (u.id === 'luciola' && !u.down && near(u.x, u.y, o.x, o.y, u.d.range)) {
    u.atk += 2 * u.star;
    u.did.casts++;
    say(f, { t: 'grow', uid: u.uid, n: 2 * u.star });
  }
  const beside = f.has('leakcloud') || f.has('popcorn') || f.has('matchbox') ? f.foes.filter(x => !x.out && x !== o && near(x.x, x.y, o.x, o.y, 1.5)) : [];
  if (f.has('leakcloud') && o.wet && beside.length) {
    say(f, { t: 'spill', uid: o.uid });
    for (const x of beside) if (x.wet < T.maxWet) {
      f.relics.leakcloud++;
      wet(f, x, o.wet, o.wetBy);
    }
  }
  if (f.has('matchbox') && o.burn && beside.length) {
    say(f, { t: 'spread', uid: o.uid });
    for (const x of beside) {
      f.relics.matchbox += Math.min(o.burn, T.maxBurn - x.burn);
      light(f, x, o.burn, o.burnBy);
    }
  }
  if (f.has('popcorn') && beside.length) {
    say(f, { t: 'pop', uid: o.uid });
    for (const x of beside) if (x.hp > 0) {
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
    const cut = n * (0.3 + 0.1 * turtle.star);
    n -= cut;
    turtle.did.guard += cut;
    say(f, { t: 'guard', uid: turtle.uid, to: u.uid });
    hurtFriend(f, turtle, cut / 2, by, true);
  }
  if (u.shield > 0) {
    u.shield--;
    say(f, { t: 'block', uid: u.uid });
  } else {
    u.hp -= Math.round(n * (1 + f.fog));
    say(f, { t: 'ouch', uid: u.uid, n: Math.round(n * (1 + f.fog)), by: by.uid });
  }
  if (u.id === 'opuntia' && by.hp > 0 && by.held === u) {
    cast(f, u);
    hurtFoe(f, by, 10 * u.star, u, 'thorn', true);
  }
  if (u.id === 'pagura' && by.hp > 0 && by.wet < T.maxWet) {
    cast(f, u);
    wet(f, by, u.star, u);
  }
  if (u.id === 'cochlea' && !u.hid && u.hp > 0 && u.hp < u.max / 2) {
    u.hid = true;
    u.hide = 2 + u.star;
    cast(f, u);
  }
  if (u.hp > 0) return;
  if (f.revive > 0 && u.id !== 'sprout') {
    f.revive--;
    u.hp = Math.ceil(u.max / 2);
    say(f, { t: 'up', uid: u.uid });
    return;
  }
  u.down = true;
  for (const o of f.foes) if (o.held === u) o.held = null;
  u.held = 0;
  say(f, { t: 'down', uid: u.uid });
  if (u.id === 'mycena') {
    cast(f, u);
    const hp = 70 * u.star;
    const s = { uid: f.uid++, id: 'sprout', star: 1, cell: u.cell, x: u.x, y: u.y, atk: 5 * u.star, hp, max: hp, d: { ...SPROUT, block: 1 + f.has('pot') }, held: 0, wait: 0.5, skill: 0, swings: 0, shield: 0, stun: 0, down: false, did: u.did };
    f.friends.push(s);
    say(f, { t: 'sprout', uid: s.uid });
  }
}
function shove(f, o, n, by) { // 推回去幾格（Boss 半格）
  if (o.held) o.held.held--;
  o.held = null;
  o.pos = Math.max(0, o.pos - (o.boss ? 0.5 : n));
  [o.x, o.y] = posOf(f.no, o.route, o.pos);
  say(f, { t: 'push', uid: o.uid, by: by.uid });
}
// 閃耀的大招：照地區。攻擊低的夥伴用血量來算，擋路的和補血的放起來也有感
function ult(f, u, foes) {
  const { region } = UNITS[u.id];
  const n = Math.max(u.atk, u.max * T.shine.hp) * REGIONS[region].ult.k * T.shine.hit;
  u.did.ults = (u.did.ults ?? 0) + 1;
  say(f, { t: 'ult', uid: u.uid, region });
  for (const o of foes) {
    if (region === 'nemora') o.root = T.shine.root * (o.boss ? 0.5 : 1);
    else if (region === 'serusha') light(f, o, 3, u);
    else if (region === 'bythos') {
      shove(f, o, 1, u);
      wet(f, o, 3, u);
    }
    hurtFoe(f, o, n, u, 'ult', true);
  }
}
const weakest = list => list.reduce((m, u) => (!m || u.hp / u.max < m.hp / m.max ? u : m), null);

function act(f, u) {
  const d = u.d;
  const s = u.star;
  let foes = f.foes.filter(o => !o.out && (u.d.spot === 'high' || !o.fly) && near(u.x, u.y, o.x, o.y, d.range));
  const mates = r => f.friends.filter(o => !o.down && near(u.x, u.y, o.x, o.y, r));
  // 每隔幾秒的招式
  let quick = 0; // 葛露絲：招式轉得比較快
  for (const m of f.friends) if (m.id === 'grus' && m !== u && !m.down && near(u.x, u.y, m.x, m.y, m.d.range)) quick = Math.max(quick, 0.3 + 0.2 * m.star);
  u.quick = quick;
  u.skill -= DT * (1 + f.has('clock') + quick);
  if (f.has('nightlight') && d.spot === 'road' && !u.held && u.hp < u.max) {
    const n = Math.min(u.max - u.hp, u.max * f.has('nightlight') * DT);
    u.hp += n;
    f.relics.nightlight += n;
  }
  if (u.skill <= 0) {
    if (u.id === 'agna') {
      const m = weakest(mates(d.range).filter(o => o !== u && o.d.spot === 'road' && o.shield < 3));
      if (m) {
        cast(f, u);
        m.shield += s;
        u.skill = 5;
        say(f, { t: 'shield', uid: m.uid, by: u.uid });
      }
    } else if (u.id === 'tetra' && u.held > 0) {
      cast(f, u);
      u.skill = 6;
      for (const o of f.foes.filter(o => o.held === u)) {
        shove(f, o, s, u);
        hurtFoe(f, o, 20 * s, u, 'splash', true);
      }
    } else if (u.id === 'nebula' && foes.length) {
      cast(f, u);
      u.skill = 4;
      for (const o of foes) wet(f, o, s, u);
    } else if (u.id === 'kanaf' && foes.some(o => o.wet > 0)) {
      cast(f, u);
      u.skill = 5;
      for (const o of foes) if (o.wet > 0) hurtFoe(f, o, 70 * s, u, 'bolt', true);
    } else if (u.id === 'cyanea') {
      const m = weakest(mates(d.range).filter(o => o.hp < o.max));
      if (m) {
        cast(f, u);
        const n = Math.min(m.max - m.hp, 28 * s);
        m.hp += n;
        u.did.heal += n;
        u.skill = 2;
        say(f, { t: 'heal', uid: m.uid, n, by: u.uid });
      }
    } else if (u.id === 'pelagos' && foes.length) {
      cast(f, u);
      u.skill = 2;
      for (const o of foes) wet(f, o, 1, u);
    } else if (u.id === 'melissa' && f.bees.filter(b => b.by === u).length < 2 + s && f.foes.some(o => !o.out)) {
      cast(f, u);
      u.skill = 4;
      f.bees.push({ by: u, x: u.x, y: u.y, to: null, wait: 0 });
    } else if (u.id === 'ursa' && f.foes.some(o => !o.out && near(u.x, u.y, o.x, o.y, 2.3))) {
      cast(f, u);
      u.skill = 5;
      for (const m of mates(1.5)) if (m.atk) {
        Object.assign(m, { pump: 1.5 + 0.5 * s, pumpBy: u });
        say(f, { t: 'pump', uid: m.uid, by: u.uid, n: m.pump });
      }
    } else if (u.id === 'ovis' && u.held > 0) {
      cast(f, u);
      u.skill = 6;
      for (const o of f.foes.filter(o => o.held === u)) {
        Object.assign(o, { dizzy: Math.max(o.dizzy, (1 + 0.5 * s) * (o.boss ? 0.5 : 1)), nap: true });
        say(f, { t: 'nap', uid: o.uid });
      }
    }
  }
  if (u.shine) {
    u.ult -= DT;
    const all = u.ult > 0 ? [] : f.foes.filter(o => !o.out && near(u.x, u.y, o.x, o.y, T.shine.range));
    if (all.length) {
      u.ult = T.shine.every;
      ult(f, u, all);
    }
  }
  if (u.id === 'pelagos') for (const o of foes) if (!o.boss || s > 1) Object.assign(o, { slowK: Math.max(o.slowT > 0 ? o.slowK : 0, 0.3 + 0.1 * s), slowT: Math.max(o.slowT, 0.15) });
  // 普通攻擊
  let haste = 1;
  for (const m of f.friends) if (m.id === 'tintinna' && m !== u && !m.down && near(u.x, u.y, m.x, m.y, m.d.range)) haste = Math.max(haste, 1.35 + 0.15 * m.star);
  if (u.twin) haste += f.has('sleepbag');
  u.haste = haste;
  u.wait -= DT * haste;
  if (u.shine) foes = foes.filter(o => !o.out && near(u.x, u.y, o.x, o.y, d.range)); // 大招可能打倒或推走了
  if (u.wait > 0 || !u.atk || !foes.length) return;
  // 先打自己擋住的，再打最靠近營地的
  const target = foes.reduce((m, o) => {
    const rank = (o.held === u ? 100 : 0) - (f.map.routes[o.route].path.length - o.pos);
    return !m || rank > m.rank ? { o, rank } : m;
  }, null).o;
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
  say(f, { t: 'swing', uid: u.uid, to: target.uid });
  const how = d.spot === 'road' ? 'melee' : u.id === 'sagitta' ? 'arrow' : d.magic ? 'magic' : 'shot';
  if (u.id === 'saltatrix') {
    u.did.casts++;
    for (const o of foes) hurtFoe(f, o, atk, u, 'melee');
  } else if (u.id === 'volta') {
    u.did.casts++;
    for (const o of [target, ...foes.filter(o => o !== target)].slice(0, 2 + s)) hurtFoe(f, o, atk, u, 'zap', true);
  } else if (u.id === 'sagitta') {
    if (target.fly) cast(f, u);
    hurtFoe(f, target, atk * (target.fly ? 2 : 1), u, how);
  } else hurtFoe(f, target, atk, u, how, d.magic);
  if (u.id === 'felis' && u.swings % 3 === 0) {
    cast(f, u);
    for (const o of foes) hurtFoe(f, o, 16 * s, u, 'claw');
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
  } else if (u.id === 'liana' && target.hp > 0) {
    cast(f, u);
    Object.assign(target, { slowK: Math.max(target.slowT > 0 ? target.slowK : 0, target.boss ? 0.25 : 0.5), slowT: 1 + 0.5 * s });
    say(f, { t: 'slow', uid: target.uid, by: u.uid });
  } else if (u.id === 'lamna' && target.hp > 0 && !target.boss && target.hp < target.max * (0.2 + 0.1 * s)) {
    cast(f, u);
    u.did.dmg += target.hp;
    target.hp = 0;
    u.hp = Math.min(u.max, u.hp + 40 * s);
    u.did.heal += 40 * s;
    say(f, { t: 'eat', uid: target.uid, by: u.uid });
    killed(f, target, u);
  }
}

// 蜜蜂：飛到最靠近營地的怪身上一直叮，倒了再找下一隻
function buzz(f) {
  f.bees = f.bees.filter(b => !b.by.down);
  const goal = f.bees.length ? f.foes.filter(o => !o.out).reduce((m, o) => { const left = f.map.routes[o.route].path.length - o.pos; return !m || left < m.left ? { o, left } : m; }, null)?.o : null;
  for (const b of f.bees) {
    if (!b.to || b.to.out) b.to = goal;
    const [tx, ty] = b.to ? [b.to.x, b.to.y] : [b.by.x, b.by.y];
    const far = Math.hypot(tx - b.x, ty - b.y);
    if (far > 0.25) {
      const k = Math.min(1, (3.5 * DT) / far);
      b.x += (tx - b.x) * k;
      b.y += (ty - b.y) * k;
    } else if (b.to && (b.wait -= DT) <= 0) {
      b.wait = 0.8;
      hurtFoe(f, b.to, b.by.atk * 0.4, b.by, 'sting');
    }
  }
}
// 菁英怪的本事：補師在這裡，厚殼在 hurtFoe、帶頭在走路的地方、分身在 killed
function eliteAct(f, o) {
  if (o.elite !== 'mend' || (o.skill -= DT) > 0) return;
  o.skill = 3;
  const list = f.foes.filter(x => x !== o && !x.out && x.hp < x.max && near(x.x, x.y, o.x, o.y, T.elite.near));
  if (list.length) say(f, { t: 'nurse', uid: o.uid });
  for (const x of list) x.hp = Math.min(x.max, x.hp + x.max * ELITES.mend.n);
}
// 一隻怪進場。small 是分身變出來的小的
function enter(f, id, route, { pos = 0, elite, small } = {}) {
  const s = foeStats(id, f.no);
  const e = elite ? T.elite : small ? { hp: 0.5, atk: 0.6, speed: 1.1 } : { hp: 1, atk: 1, speed: 1 };
  const [x, y] = posOf(f.no, route, pos);
  const hp = Math.round(s.hp * e.hp);
  const o = { uid: f.uid++, id, route, pos, x, y, hp, max: hp, atk: s.atk * e.atk, speed: s.speed * e.speed, armor: s.armor, fly: s.kind === 'fly', boss: Boolean(BOSSES[id]), elite, small, shell: elite === 'shell' ? ELITES.shell.n : 0, wet: 0, burn: 0, burnBy: null, fire: 1, slowT: 0, slowK: 0, root: 0, dizzy: 0, held: null, wait: 0.6, skill: 3 };
  f.foes.push(o);
  say(f, { t: 'spawn', uid: o.uid, boss: o.boss });
  if (f.perks.bythos.n) wet(f, o, f.perks.bythos.n, null);
}

function bossAct(f, o) {
  o.skill -= DT;
  if (o.skill > 0) return;
  if (o.id === 'dryas') {
    o.skill = 3;
    if (o.hp >= o.max) return;
    const n = Math.min(o.max - o.hp, Math.round(o.max * 0.04));
    o.hp += n;
    say(f, { t: 'mend', uid: o.uid, n });
  } else if (o.id === 'lanterna') {
    o.skill = 7;
    const list = f.friends.filter(u => !u.down && near(u.x, u.y, o.x, o.y, 2.3));
    if (list.length) say(f, { t: 'glare', uid: o.uid });
    for (const u of list) {
      u.stun = 2;
      say(f, { t: 'stun', uid: u.uid });
    }
  } else if (o.id === 'procella') {
    o.skill = 4;
    const u = weakest(f.friends.filter(u => !u.down));
    if (u) {
      say(f, { t: 'strike', uid: u.uid, by: o.uid });
      hurtFriend(f, u, 45, o);
    }
  }
}

export function step(f) {
  if (f.ended) return;
  f.t += DT;
  while (f.coming.length && f.coming[0].at <= f.t) {
    const c = f.coming.shift();
    const fly = FOES[c.id]?.kind === 'fly';
    enter(f, c.id, f.broken && !fly && c.route === f.cut.route ? 1 - c.route : c.route, { elite: c.elite });
  }
  if (f.cut && !f.broken && f.t >= f.cut.at) {
    f.broken = true;
    say(f, { t: 'break', route: f.cut.route });
  }
  if (f.map.trick?.name === '水流') {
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
  }
  for (const u of [...f.friends]) {
    if (u.down) continue;
    if (u.hide > 0) { // 可蕾雅躲著：照樣擋路，慢慢補血
      u.hide -= DT;
      u.hp = Math.min(u.max, u.hp + (u.max * 0.4 * DT) / (2 + u.star));
    } else if (u.stun > 0) u.stun -= DT;
    else act(f, u);
  }
  buzz(f);
  const heads = f.foes.filter(o => o.elite === 'lead' && !o.out);
  for (const o of f.foes) {
    if (o.out) continue;
    if (o.burn) burnTick(f, o);
    if (o.out) continue;
    if (o.dizzy > 0) { // 撞到路障：不走、不咬、不放招
      o.dizzy -= DT;
      if (o.dizzy <= 0) o.nap = false;
      continue;
    }
    if (o.boss) bossAct(f, o);
    if (o.elite) eliteAct(f, o);
    if (o.slowT > 0) o.slowT -= DT;
    if (o.root > 0) o.root -= DT;
    if (o.held) {
      o.wait -= DT;
      if (o.wait > 0) continue;
      o.wait = 1;
      const u = o.held;
      say(f, { t: 'bite', uid: o.uid, to: u.uid });
      hurtFriend(f, u, o.atk, o);
      if (o.id === 'bashmu') for (const m of f.friends) if (m !== u && !m.down && near(m.x, m.y, o.x, o.y, 1.6)) hurtFriend(f, m, o.atk * 0.6, o);
      continue;
    }
    if (o.root > 0) continue; // 被巨藤纏住：不走，但擋住他的人還是會被咬
    const lane = f.map.routes[o.route];
    if (f.broken && !o.fly && o.route === f.cut.route && o.pos >= lane.bridge[0] - 0.7 && o.pos < lane.bridge[1] + 0.4) { // 橋斷了：繞去另一條路重新走
      say(f, { t: 'detour', uid: o.uid, x: o.x, y: o.y });
      o.route = 1 - o.route;
      o.pos = 0;
      [o.x, o.y] = posOf(f.no, o.route, 0);
      continue;
    }
    o.sunk = !o.fly && lane.at[Math.round(o.pos)] === '~';
    o.led = heads.some(h => h !== o && near(h.x, h.y, o.x, o.y, T.elite.near));
    const next = o.pos + (o.speed * (o.led ? 1 + ELITES.lead.n : 1) * (o.slowT > 0 ? 1 - o.slowK : 1) * (o.sunk ? T.sand : 1) + (f.rush > 0 && !o.fly ? T.surge.speed : 0)) * DT;
    if (!o.fly) {
      const wall = f.friends.find(u => !u.down && u.d.spot === 'road' && u.held < u.d.block && lane.step.has(u.cell) && (i => o.pos <= i - 0.4 + 1e-9 && next >= i - 0.4)(lane.step.get(u.cell)));
      if (wall) {
        o.pos = lane.step.get(wall.cell) - 0.4;
        o.held = wall;
        o.wait = 0.6;
        wall.held++;
        if (!o.met) {
          wall.did.held++;
          if (f.has('roadblock')) {
            o.dizzy = f.has('roadblock') * (o.boss ? 0.5 : 1);
            f.relics.roadblock++;
            say(f, { t: 'dizzy', uid: o.uid });
          }
        }
        o.met = true;
        [o.x, o.y] = posOf(f.no, o.route, o.pos);
        continue;
      }
    }
    o.pos = next;
    [o.x, o.y] = posOf(f.no, o.route, o.pos);
    if (o.pos >= lane.path.length - 1.35) { // 走進營地
      o.out = true;
      o.leaked = true;
      f.left--;
      f.leaks++;
      const n = o.boss ? T.bossLeak : o.elite ? T.elite.leak : 1;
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

export const fieldMax = no => T.field[Math.min(no, T.field.length) - 1];
export const priceOf = o => (o.free ? 0 : T.price);
export const sellPrice = () => 1; // 幾顆星都一樣
export const onField = run => run.units.filter(u => u.cell != null);
export const onBench = run => run.units.filter(u => u.cell == null);
const freeSeat = run => {
  const used = new Set(onBench(run).map(u => u.seat));
  for (let i = 0; i < T.bench; i++) if (!used.has(i)) return i;
  return -1;
};

// talents、goods、pool：從營地帶進來的天賦、買過的寶物、這一輪會遇到的夥伴（camp.js）
export function createRun(rng = Math.random, { talents = [], goods = [], pool = BASE } = {}) {
  const run = { rng, talents, goods, pool, level: 1, upAt: -9, cores: 0, free: false, no: 0, hearts: T.hearts, gold: 0, units: [], offers: [], gifts: [], waves: makeWaves(rng), phase: 'shop', foxed: 0, uid: 1, relics: [], treasure: null, stats: { stars: 0, rolls: 0, bought: 0, perfect: 0, leaks: 0, shines: 0, fused: 0, elites: 0, bosses: 0 } };
  nextWave(run);
  if (knows(run, 'friend')) run.gifts.push(mix(tierOf(run, 1), rng).slice(0, 3));
  return run;
}
export const tierOf = (run, n) => run.pool.filter(id => UNITS[id].tier === n);
const knows = (run, id) => Boolean(run.talents?.includes(id));
const more = run => { while (run.waves.length <= run.no) run.waves.push(moreWave(run.waves.length + 1, run.rng)); }; // 下一波永遠先看得到
const chest = run => { const list = mix(Object.keys(RELICS).filter(id => !run.relics.includes(id) && (!RELICS[id].cost || run.goods.includes(id))), run.rng).slice(0, knows(run, 'pocket') ? 4 : 3); return list.length ? list : null; };
// 通關之後繼續守：同一隊、同樣的心，打贏第 10 波的 Boss 也有寶箱
export function goOn(run) {
  if (run.phase !== 'won') return false;
  run.phase = 'result';
  run.treasure = chest(run);
  more(run);
  return true;
}
function stock(run) {
  const pool = run.pool.filter(id => UNITS[id].tier <= run.level);
  run.offers = Array.from({ length: T.offers }, (_, i) => (run.offers[i]?.kept ? run.offers[i] : { id: pickOne(pool, run.rng), kept: false }));
}
// 營地升級：開放下一批夥伴。越早升越貴，等到 T.unlock 那一波就免費；不升也可以，夥伴種類少，比較好湊三個一樣的。
// 晚升的人不能一次免費補滿：升完一級，下一級至少隔兩波才免費
export const levelDue = run => Math.max(T.unlock[run.level], run.upAt + 2); // 下一級在第幾波免費
export const levelCost = run => (run.level >= T.unlock.length ? null : Math.max(0, levelDue(run) - run.no) * T.rush * (knows(run, 'hike') ? 0.5 : 1));
export function levelUp(run) {
  const cost = levelCost(run);
  if (cost === null || run.gold < cost) return false;
  run.gold -= cost;
  run.level++;
  run.upAt = Math.max(run.no, T.unlock[run.level - 1]);
  stock(run); // 馬上換一批，至少有一張新開放的
  const fresh = tierOf(run, run.level);
  const open = run.offers.filter(o => !o.kept);
  if (open.length && !open.some(o => fresh.includes(o.id))) open[0].id = pickOne(fresh, run.rng);
  return true;
}
// 閃耀：一個三星夥伴＋一顆星核。做不成回傳原因
export function shine(run, uid) {
  const u = run.units.find(o => o.uid === uid);
  if (!u) return '找不到';
  if (u.shine) return '他已經閃耀了';
  if (u.star < 3) return '三星的夥伴才能閃耀';
  if (!run.cores) return '還沒有星核：打贏 Boss 會掉';
  run.cores--;
  run.stats.shines++;
  u.shine = true;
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
  main.shine = true;
  run.units = run.units.filter(o => o !== gone);
  run.stats.shines++;
  run.stats.fused++;
  run.gifts.push(present(run));
  return '';
}
const present = run => mix(tierOf(run, Math.min(4, run.level + 1)), run.rng).slice(0, 3); // 升星送的三選一：高一階的夥伴
export const optOf = run => ({ gold: run.gold, relics: run.relics });
export function nextWave(run) {
  if (run.no && mapAt(run.no) !== mapAt(run.no + 1)) resettle(run, run.no + 1);
  run.no++;
  if (run.no > T.waves) more(run);
  run.gold += T.gold;
  run.foxed = 0;
  run.free = knows(run, 'market');
  run.wave = run.waves[run.no - 1];
  stock(run);
  run.phase = 'shop';
}
// 換地圖：站得住的留在原地，站不住的搬到最近的空格
function resettle(run, no) {
  const field = onField(run);
  const taken = new Set(field.filter(u => spotAt(u.cell, no) === UNITS[u.id].spot).map(u => u.cell));
  for (const u of field) if (spotAt(u.cell, no) !== UNITS[u.id].spot) {
    const [x, y] = xy(u.cell);
    const far = c => (xy(c)[0] - x) ** 2 + (xy(c)[1] - y) ** 2;
    u.cell = cellsOf(UNITS[u.id].spot, no).filter(c => !taken.has(c)).sort((a, b) => far(a) - far(b))[0];
    taken.add(u.cell);
  }
}
export const cellsOf = (spot, no) => Array.from({ length: COLS * ROWS }, (_, c) => c).filter(c => spotAt(c, no) === spot);
export function takeRelic(run, id) {
  if (!run.treasure?.includes(id)) return false;
  run.relics.push(id);
  run.treasure = null;
  return true;
}
export const canFight = run => onField(run).length > 0 || (!run.units.length && run.gold < T.price); // 沒夥伴也買不起：照樣開打，才不會卡住
export const rollCost = run => (run.free ? 0 : 1);
export function reroll(run) {
  if (run.gold < rollCost(run)) return false;
  run.gold -= rollCost(run);
  run.free = false;
  run.stats.rolls++;
  stock(run);
  return true;
}
export const keep = (run, i) => run.offers[i] && (run.offers[i].kept = !run.offers[i].kept);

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
      run.units = run.units.filter(o => o === main || !three.includes(o));
      run.stats.stars++;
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
  return { unit: u, made: merge(run) };
}
// 買不成回傳字串（原因），買成回傳 { unit, made }
export function buy(run, i, cell) {
  const o = run.offers[i];
  if (!o) return '賣掉了';
  if (run.gold < T.price) return '金幣不夠';
  if (cell != null) {
    const why = blocked(run, { id: o.id, cell: null }, cell);
    if (why) return why;
    if (run.units.some(u => u.cell === cell)) return '這格有人了';
  } else if (!canTake(run, o.id)) return '待機區滿了：先賣掉或上場一個';
  run.gold -= T.price;
  run.offers[i] = null;
  run.stats.bought++;
  if (run.foxed < T.fox) {
    const foxes = onField(run).filter(u => u.id === 'vulpina');
    if (foxes.length) run.foxed++;
    for (const u of foxes) {
      u.dAtk += u.star;
      u.dHp += 8 * u.star;
      u.dig = (u.dig ?? 0) + u.star;
    }
  }
  return add(run, o.id, cell);
}
export function takeGift(run, id) {
  if (!canTake(run, id)) return '待機區滿了：先賣掉或上場一個';
  run.gifts.shift();
  return add(run, id);
}
export function sell(run, uid) {
  const u = run.units.find(o => o.uid === uid);
  if (!u) return false;
  run.gold += sellPrice(u);
  run.units = run.units.filter(o => o !== u);
  return true;
}
function blocked(run, u, cell) {
  const spot = spotAt(cell, run.no);
  const want = UNITS[u.id].spot;
  if (!spot) return '這裡不能站人';
  if (spot !== want) return want === 'road' ? '他是擋路的，要放在路上' : '他要站在高台上';
  if (u.cell == null && !run.units.some(o => o.cell === cell) && onField(run).length >= fieldMax(run.no)) return `這一波最多上場 ${fieldMax(run.no)} 個`;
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
    if (UNITS[there.id].spot !== spotAt(from.cell, run.no)) return UNITS[there.id].spot === 'road' ? '他們一個擋路、一個站高台，不能交換' : '他們一個站高台、一個擋路，不能交換';
  }
  if (there) Object.assign(there, from);
  Object.assign(u, { cell, seat: cell == null ? seat : null });
  return '';
}

// 開打前：雅絲黛的永久加成
export function prepare(run) {
  const grown = [];
  for (const a of onField(run)) {
    if (a.id !== 'aster') continue;
    const [ax, ay] = xy(a.cell);
    for (const u of onField(run)) {
      const [x, y] = xy(u.cell);
      if (u === a || !near(ax, ay, x, y, 1.5)) continue;
      u.dAtk += 2 * a.star;
      u.dHp += 12 * a.star;
      grown.push({ uid: u.uid, by: a.uid, atk: 2 * a.star, hp: 12 * a.star });
    }
  }
  return grown;
}
export function finish(run, f) {
  const saved = run.relics.includes('piggy') ? 2 + Math.min(3, Math.floor(run.gold / RELICS.piggy.n)) : 0;
  const elites = (f.foes ?? []).filter(o => o.elite && o.out && !o.leaked).length;
  const earn = onField(run).filter(u => u.id === 'lacerta').reduce((n, u) => n + u.star, 0) + saved + elites * T.elite.gold;
  if (saved) f.relics.piggy = saved;
  run.gold += earn;
  run.hearts = Math.max(0, run.hearts - f.hearts);
  run.stats.leaks += f.leaks;
  if (!f.leaks) run.stats.perfect++;
  run.phase = run.hearts <= 0 ? 'lost' : run.no === T.waves ? 'won' : 'result';
  const alive = run.phase !== 'lost';
  const boss = alive && Boolean(run.wave.boss);
  if (run.phase === 'result' && boss) run.treasure = chest(run);
  const core = boss && run.no >= (knows(run, 'early') ? T.bossAt[0] : T.coreFrom);
  if (core) run.cores++;
  run.stats.elites += elites;
  if (boss) run.stats.bosses++;
  if (boss && knows(run, 'spare')) run.hearts = Math.min(T.hearts, run.hearts + 1);
  return { earn, core, elites, dust: alive ? (boss ? 3 : 1) + elites : 0 }; // dust：帶回營地的霧晶
}

// 同樣的人換個位置會不會更好？一次搬一個人（或兩個人交換），有進步就留下
export function betterPlan(units, wave, no, { gold = 0, relics = [], tries = 90, rng = Math.random, goal = 0 } = {}) {
  let best = units.map(u => ({ ...u }));
  const score = list => {
    const f = resolve(list, wave, no, { gold, relics });
    return f.hearts * 1000 + f.t - f.friends.reduce((n, u) => n + (u.down ? 0 : u.hp / u.max), 0) * 0.2;
  };
  let mark = score(best);
  const field = best.map((u, i) => i).filter(i => best[i].cell != null);
  const cells = { road: cellsOf('road', no), high: cellsOf('high', no) };
  for (let n = 0; n < tries && mark >= goal * 1000 + 1000 && field.length; n++) {
    const next = best.map(u => ({ ...u }));
    for (let k = rng() < 0.35 ? 2 : 1; k > 0; k--) {
      const u = next[pickOne(field, rng)];
      const to = pickOne(cells[UNITS[u.id].spot], rng);
      const there = next.find(o => o !== u && o.cell === to);
      if (there) there.cell = u.cell;
      u.cell = to;
    }
    const s = score(next);
    if (s < mark) [best, mark] = [next, s];
  }
  return { units: best, hearts: Math.floor(Math.max(0, mark) / 1000) };
}

// 程式玩家：量難度用 --------------------------------------------------------

const HABIT = {
  nemora: { road: [[4, 2], [3, 2], [6, 2], [5, 3], [5, 2], [2, 2], [7, 1], [7, 3]], high: [[7, 2], [3, 1], [3, 3], [8, 2], [2, 1], [2, 3], [7, 0], [7, 4], [9, 2], [6, 4], [6, 0]] },
  serusha: { road: [[3, 2], [3, 1], [3, 3], [2, 2], [4, 3], [5, 3], [1, 2], [7, 1]], high: [[5, 2], [4, 2], [6, 2], [7, 2], [5, 0], [5, 4], [2, 1], [2, 3], [4, 0], [6, 4], [6, 0]] },
  bythos: { road: [[3, 2], [2, 2], [5, 3], [3, 1], [4, 2], [1, 2], [5, 4], [4, 0]], high: [[4, 1], [4, 3], [5, 1], [6, 2], [4, 4], [6, 1], [1, 1], [1, 3], [6, 3], [7, 2], [7, 1]] },
  shamayim: { road: [[1, 2], [1, 1], [1, 3], [2, 0], [2, 4], [3, 0], [3, 4], [5, 0]], high: [[2, 2], [2, 1], [2, 3], [3, 2], [3, 1], [3, 3], [4, 2], [4, 1], [4, 3], [5, 1], [5, 3]] },
};
// pace：營地怎麼升。free 等免費、rush 剩一波就先花錢、late 前五波不升、之後趕上、數字是升到第幾級就停
export function shopTurn(run, { focus, wild = 0, rng = run.rng, roads = 0.5, pace = 'free' } = {}) {
  const have = id => run.units.filter(u => u.id === id && u.star === 1).length;
  const worth = u => UNITS[u.id].tier * 4 + u.star * u.star * 9 + (UNITS[u.id].region === focus ? 6 : 0) + (u.dAtk ?? 0) * 0.5 + (u.shine ? 60 : 0);
  for (let guard = 0; guard < 60; guard++) {
    const up = levelCost(run);
    if (up !== null && run.level < (pace === 'late' ? (run.no < 6 ? 1 : 9) : Number(pace) || 9) && (up === 0 || (pace === 'rush' && up <= T.rush && run.gold >= up + T.price * 2 && run.no > 1))) levelUp(run);
    const star = run.cores ? run.units.filter(u => u.star === 3 && !u.shine).sort((a, b) => worth(b) - worth(a))[0] : null;
    if (star) shine(run, star.uid);
    const twin = run.units.find(u => twinOf(run, u));
    if (twin) fuse(run, twin.uid);
    while (run.gifts.length) {
      const g = run.gifts[0];
      const id = g.find(x => UNITS[x].region === focus) ?? g[0];
      if (typeof takeGift(run, id) === 'string') sell(run, onBench(run).sort((a, b) => worth(a) - worth(b))[0].uid);
    }
    const best = run.gold < T.price ? null : run.offers.map((o, i) => (o ? { i, id: o.id, s: rng() < wild ? rng() * 30 : worth({ id: o.id, star: 1 }) + have(o.id) * 9 } : null)).filter(Boolean).sort((a, b) => b.s - a.s)[0];
    const few = run.units.length < fieldMax(run.no) + 1;
    if (best && (few || best.s > 15)) {
      if (!canTake(run, best.id)) {
        const weak = onBench(run).sort((a, b) => worth(a) + have(a.id) * 5 - worth(b) - have(b.id) * 5)[0];
        if (!weak || worth(weak) + have(weak.id) * 5 > best.s) break;
        sell(run, weak.uid);
      }
      buy(run, best.i);
      continue;
    }
    if (run.gold >= T.price + 1 || rollCost(run) === 0) reroll(run);
    else break;
  }
  // 上場：強的先，路和高台大約各半
  const list = [...run.units].sort((a, b) => worth(b) - worth(a));
  const max = fieldMax(run.no);
  const walls = Math.max(1, Math.round(max * roads));
  const pick = [...list.filter(u => UNITS[u.id].spot === 'road').slice(0, walls), ...list.filter(u => UNITS[u.id].spot === 'high').slice(0, max - walls)];
  for (const u of list) if (pick.length < max && !pick.includes(u)) pick.push(u);
  const n = { road: 0, high: 0 };
  for (const u of run.units) u.cell = null;
  for (const u of pick) {
    const spot = UNITS[u.id].spot;
    const at = HABIT[mapAt(run.no).id][spot][n[spot]++];
    if (at) Object.assign(u, { cell: cellAt(...at), seat: null });
  }
  onBench(run).forEach((u, i) => (u.seat = i));
}
