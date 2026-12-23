// 守路版（試玩版）的規則：地圖、商店、待機區、升星、一波怪怎麼打。不碰畫面，Node 也能跑。
// 打架沒有隨機：同樣的隊伍、同樣的位置、同一波怪，結果一定一樣。
export const T = {
  gold: 10, price: 3, offers: 5, bench: 8, waves: 10, hearts: 10, bossLeak: 5,
  unlock: [1, 3, 5, 7], // 第幾波開始賣第 1～4 階
  field: [3, 4, 5, 6, 7, 8], // 第 1～6 波最多能上場幾個，之後都是 8
  grow: [1, 2.2, 4.6], // 每顆星的攻擊和血
  foeHp: 1.26, foeAtk: 1.16, // 每一波的怪比上一波強多少
  base: 0.8, boss: 1, count: [6, 0.75], // 第一波幾隻、每一波多幾隻
  bossAt: [3, 6, 8, 10],
  fox: 3, maxWet: 6, fogFrom: 55,
};
export const DT = 1 / 20;

// 地圖 ------------------------------------------------------------------
// = 路（放擋路的夥伴）　H 高台（放遠攻和幫忙的夥伴）　@ 營地　A B 霧的入口
export const MAP = [
  '..HH..HHH..',
  '..HH..====A',
  '@======HHH.',
  '..HH======B',
  '..HH..HHH..',
];
export const COLS = 11;
export const ROWS = 5;
export const cellAt = (x, y) => y * COLS + x;
export const xy = c => [c % COLS, Math.floor(c / COLS)];
export const spotAt = c => ({ '=': 'road', H: 'high' })[MAP[Math.floor(c / COLS)]?.[c % COLS]] ?? null;
const line = (...pts) => pts.flatMap(([x0, y0, x1, y1]) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
});
export const ROUTES = [
  { name: '上路', path: [...line([10, 1, 6, 1], [6, 1, 6, 2], [6, 2, 0, 2]), [0, 2]] },
  { name: '下路', path: [...line([10, 3, 4, 3], [4, 3, 4, 2], [4, 2, 0, 2]), [0, 2]] },
];
const STEP = ROUTES.map(r => new Map(r.path.map(([x, y], i) => [cellAt(x, y), i])));
export function posOf(route, pos) {
  const p = ROUTES[route].path;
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

export const REGIONS = {
  nemora: { name: '涅莫拉', color: '#5fae48', n: [1, 3], text: n => `先倒下的 ${n} 個夥伴，馬上用一半的血站起來` },
  serusha: { name: '瑟魯沙', color: '#d98b3a', n: [1, 3], text: n => `每一波多拿 ${n} 金幣` },
  bythos: { name: '布托斯', color: '#4f86d8', n: [1, 3], text: n => `敵人一進場就淋濕 ${n}` },
  shamayim: { name: '夏瑪因', color: '#8fb4ff', n: [1, 3], text: n => `開場：全部夥伴蓋上 ${n} 層棉被` },
};
export const NEED = [2, 4]; // 場上幾種同地區的夥伴

const road = (name, region, tier, atk, hp, every, block, shout, text) => ({ name, region, tier, spot: 'road', atk, hp, every, block, range: 1.1, shout, text });
const high = (name, region, tier, atk, hp, every, range, shout, text, magic = false) => ({ name, region, tier, spot: 'high', atk, hp, every, block: 0, range, shout, text, magic });
export const UNITS = {
  mossball: road('苔球菇', 'nemora', 1, 8, 130, 1.2, 2, '長出小苗', s => `倒下時：留下一朵 ${70 * s} 血的小苗繼續擋路`),
  felis: road('菲莉絲', 'nemora', 1, 12, 90, 0.7, 1, '連抓', s => `每第 3 下：身邊的敵人全部抓 ${16 * s}`),
  cactball: road('仙人掌球', 'serusha', 1, 7, 150, 1.3, 2, '反刺', s => `被打時：反刺 ${10 * s}`),
  dunelizard: road('沙丘蜥', 'serusha', 1, 15, 95, 1.1, 1, '撿金幣', s => `在場上打完一波：多拿 ${s} 金幣`),
  inkling: high('墨小章', 'bythos', 1, 9, 50, 1.1, 2.3, '噴墨', s => `打中就淋濕 ${s}`),
  cloudsheep: high('雲朵羊', 'shamayim', 1, 6, 50, 1.5, 2.3, '蓋棉被', s => `每 5 秒：幫範圍內血最少的夥伴蓋 ${s} 層棉被`),
  vinemouse: high('藤蔓鼠', 'nemora', 2, 11, 50, 1.3, 2.3, '纏住', s => `打中的敵人走路慢一半，${1 + 0.5 * s} 秒`),
  bonefox: road('骨頭狐', 'serusha', 2, 16, 110, 0.9, 1, '挖寶', s => `每買一個夥伴：自己永久 +${s} 攻 +${8 * s} 血（一波 ${T.fox} 次）`),
  puffer: road('泡泡魨', 'bythos', 2, 7, 190, 1.5, 3, '噴水推開', s => `每 6 秒：把擋住的敵人推回 ${s} 格，打 ${20 * s}`),
  chimebird: high('風鈴鳥', 'shamayim', 2, 10, 50, 1.2, 1.5, '鈴聲加速', s => `旁邊的夥伴出手快 ${35 + 15 * s}%`),
  nebula: high('妮布菈', 'shamayim', 2, 10, 60, 1.5, 2.3, '下雨', s => `每 4 秒：範圍內的敵人全部淋濕 ${s}`, true),
  fogfly: high('霧螢蟲', 'nemora', 3, 14, 50, 0.9, 2.3, '越打越亮', s => `範圍內每倒下一隻敵人：攻擊 +${2 * s}（這一波）`),
  jellylamp: high('水母燈', 'bythos', 3, 0, 60, 2, 2.3, '補血', s => `每 2 秒：幫範圍內血最少的夥伴補 ${28 * s} 血`),
  lamna: road('拉姆娜', 'bythos', 3, 30, 190, 1.2, 1, '一口吃掉', s => `敵人的血低於 ${20 + 10 * s}%：一口吃掉，自己補 ${40 * s} 血`),
  saltatrix: road('莎塔翠', 'serusha', 3, 15, 170, 1, 2, '旋風斬', s => `一次打身邊全部敵人；每剩 1 金幣，攻擊 +${2 * s}`),
  sparkball: high('雷電球', 'shamayim', 3, 17, 50, 1.4, 2.3, '連鎖閃電', s => `一次電 ${2 + s} 個敵人`, true),
  kanaf: high('卡娜芙', 'shamayim', 4, 18, 80, 1.2, 2.3, '落雷', s => `每 5 秒：劈範圍內全部淋濕的敵人 ${70 * s}`, true),
  sagitta: high('薩吉塔', 'nemora', 4, 30, 70, 1.15, 3.7, '射飛鳥', () => '射得最遠；打會飛的敵人兩倍痛'),
  aster: high('雅絲黛', 'serusha', 4, 24, 70, 1.3, 2.3, '星光祝福', s => `開打前：旁邊的夥伴永久 +${2 * s} 攻 +${12 * s} 血`, true),
  pelagos: high('佩菈歌', 'bythos', 4, 22, 80, 1.3, 2.3, '人魚歌聲', s => `範圍內的敵人一直慢 ${30 + 10 * s}%，每 2 秒淋濕 1`, true),
};
export const IDS = Object.keys(UNITS);
const SPROUT = { name: '小苗', region: 'nemora', spot: 'road', atk: 5, every: 1.4, block: 1, range: 1.1, text: () => '' };
export const defOf = id => (id === 'sprout' ? SPROUT : UNITS[id]);
export const statsOf = u => {
  const d = UNITS[u.id];
  return { atk: Math.round(d.atk * T.grow[u.star - 1]) + (u.dAtk ?? 0), hp: Math.round(d.hp * T.grow[u.star - 1]) + (u.dHp ?? 0) };
};

// 怪物 ------------------------------------------------------------------

export const KINDS = {
  plain: { name: '普通', text: '沒有特別的本事' },
  fast: { name: '快', text: '跑得很快，要擋住或拖慢' },
  hard: { name: '硬', text: '每一下都少痛一截；魔法和大招比較有用' },
  fly: { name: '飛', text: '擋不住，只有高台上的夥伴打得到' },
  thick: { name: '厚', text: '血很多，走得慢' },
  sore: { name: '痛', text: '打人很痛，擋路的夥伴要有人幫忙' },
};
const foe = (kind, hp, atk, speed, armor = 0) => ({ kind, hp, atk, speed, armor });
export const FOES = {
  mossball: foe('plain', 62, 10, 0.7), inkling: foe('plain', 50, 9, 0.78),
  vinemouse: foe('fast', 34, 7, 1.35), dunelizard: foe('fast', 42, 9, 1.2), bonefox: foe('fast', 56, 12, 1.05),
  cactball: foe('hard', 58, 10, 0.62, 5), puffer: foe('hard', 80, 11, 0.55, 6),
  chimebird: foe('fly', 48, 0, 0.75), fogfly: foe('fly', 34, 0, 0.95), jellylamp: foe('fly', 66, 0, 0.6),
  cloudsheep: foe('thick', 120, 9, 0.52), sparkball: foe('sore', 60, 24, 0.7),
};
export const BOSSES = {
  dryas: { name: '德律雅', hp: 340, atk: 16, speed: 0.4, armor: 0, text: '每 3 秒補自己 4% 的血' },
  bashmu: { name: '巴什姆', hp: 1300, atk: 32, speed: 0.4, armor: 4, text: '出手時，身邊的夥伴全部一起打' },
  lanterna: { name: '蘭特娜', hp: 2100, atk: 42, speed: 0.4, armor: 0, text: '每 7 秒亮燈：附近的夥伴看呆 2 秒' },
  procella: { name: '普洛塞菈', hp: 4000, atk: 55, speed: 0.38, armor: 6, text: '每 4 秒：劈血最少的夥伴 45' },
};
export const foeName = id => BOSSES[id]?.name ?? UNITS[id].name;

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
    const total = Math.round(T.count[0] + T.count[1] * i);
    if (!kinds) {
      const b = T.bossAt.indexOf(i + 1);
      const escort = pickOne(ofKind(themes[b] ?? 'plain'), rng);
      const route = (side + b) % 2;
      return { boss: Object.keys(BOSSES)[b], groups: [
        { id: Object.keys(BOSSES)[b], route, n: 1, from: 2, gap: 1 },
        { id: escort, route: 1 - route, n: Math.round(total * 0.7), from: 1, gap: 1.1 },
      ] };
    }
    const r = (side + i) % 2;
    const share = kinds.length === 1 ? [1] : kinds.length === 2 ? [0.6, 0.5] : [0.45, 0.4, 0.35];
    return { boss: null, groups: kinds.map((k, j) => ({ id: pickOne(ofKind(k), rng), route: j % 2 ? 1 - r : r, n: Math.max(2, Math.round(total * share[j])), from: 0.5 + j * 3, gap: FOES[ofKind(k)[0]].kind === 'fast' ? 0.7 : 1.15 })) };
  });
}
export function foeStats(id, wave) {
  if (BOSSES[id]) return { ...BOSSES[id], hp: Math.round(BOSSES[id].hp * T.boss), atk: Math.round(BOSSES[id].atk * T.boss) };
  const f = FOES[id];
  return { ...f, hp: Math.round(f.hp * T.base * T.foeHp ** (wave - 1)), atk: Math.round(f.atk * T.foeAtk ** (wave - 1)), armor: f.armor ? f.armor + wave - 1 : 0 };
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

// 打一波 ------------------------------------------------------------------
// 畫面每一格呼叫 step；發生的事放進 f.events，畫面拿去放特效（log = false 就不記，量難度用）
export function createFight(units, wave, no, { gold = 0, log = true } = {}) {
  const field = units.filter(u => u.cell != null);
  const perks = bonuses(field);
  const f = {
    t: 0, no, perks, log, events: [], leaks: 0, hearts: 0, left: 0, ended: false, fog: 0, revive: perks.nemora.n, foes: [], uid: 1000,
    friends: field.map(u => {
      const s = statsOf(u);
      const d = UNITS[u.id];
      const [x, y] = xy(u.cell);
      return { uid: u.uid, id: u.id, star: u.star, cell: u.cell, x, y, atk: s.atk + (u.id === 'saltatrix' ? 2 * u.star * gold : 0), hp: s.hp, max: s.hp, d, held: 0, wait: 0.3, skill: 2, swings: 0, shield: perks.shamayim.n, stun: 0, down: false, did: { dmg: 0, extra: 0, casts: 0, heal: 0, held: 0 } };
    }),
    coming: wave.groups.flatMap(g => Array.from({ length: g.n }, (_, i) => ({ id: g.id, route: g.route, at: g.from + i * g.gap }))).sort((a, b) => a.at - b.at),
  };
  f.left = f.coming.length;
  return f;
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
function hurtFoe(f, o, n, by, how, magic) {
  if (o.hp <= 0) return;
  let real = magic ? n : Math.max(Math.ceil(n * 0.25), n - o.armor);
  real += o.wet * Math.max(1, Math.round(n * 0.08)); // 每一層淋濕多痛 8%
  real = Math.round(real);
  if (o.wet && o.wetBy && o.wetBy !== by) o.wetBy.did.extra += Math.min(o.hp, real) * (1 - 1 / (1 + o.wet * 0.08));
  by.did.dmg += Math.min(o.hp, real);
  o.hp -= real;
  say(f, { t: 'hit', uid: o.uid, by: by.uid, n: real, how, weak: !magic && o.armor > 0 && n - o.armor < n * 0.5 });
  if (o.hp <= 0) killed(f, o);
}
function killed(f, o) {
  if (o.held) o.held.held--;
  o.held = null;
  o.out = true;
  f.left--;
  say(f, { t: 'kill', uid: o.uid });
  for (const u of f.friends) if (u.id === 'fogfly' && !u.down && near(u.x, u.y, o.x, o.y, u.d.range)) {
    u.atk += 2 * u.star;
    u.did.casts++;
    say(f, { t: 'grow', uid: u.uid, n: 2 * u.star });
  }
}
function hurtFriend(f, u, n, by) {
  if (u.down) return;
  if (u.shield > 0) {
    u.shield--;
    say(f, { t: 'block', uid: u.uid });
  } else {
    u.hp -= Math.round(n * (1 + f.fog));
    say(f, { t: 'ouch', uid: u.uid, n: Math.round(n * (1 + f.fog)), by: by.uid });
  }
  if (u.id === 'cactball' && by.hp > 0 && by.held === u) {
    cast(f, u);
    hurtFoe(f, by, 10 * u.star, u, 'thorn', true);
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
  if (u.id === 'mossball') {
    cast(f, u);
    const hp = 70 * u.star;
    const s = { uid: f.uid++, id: 'sprout', star: 1, cell: u.cell, x: u.x, y: u.y, atk: 5 * u.star, hp, max: hp, d: SPROUT, held: 0, wait: 0.5, skill: 0, swings: 0, shield: 0, stun: 0, down: false, did: u.did };
    f.friends.push(s);
    say(f, { t: 'sprout', uid: s.uid });
  }
}
const weakest = list => list.reduce((m, u) => (!m || u.hp / u.max < m.hp / m.max ? u : m), null);

function act(f, u) {
  const d = u.d;
  const s = u.star;
  const foes = f.foes.filter(o => !o.out && (u.d.spot === 'high' || !o.fly) && near(u.x, u.y, o.x, o.y, d.range));
  const mates = r => f.friends.filter(o => !o.down && near(u.x, u.y, o.x, o.y, r));
  // 每隔幾秒的招式
  u.skill -= DT;
  if (u.skill <= 0) {
    if (u.id === 'cloudsheep') {
      const m = weakest(mates(d.range).filter(o => o !== u && o.d.spot === 'road' && o.shield < 3));
      if (m) {
        cast(f, u);
        m.shield += s;
        u.skill = 5;
        say(f, { t: 'shield', uid: m.uid, by: u.uid });
      }
    } else if (u.id === 'puffer' && u.held > 0) {
      cast(f, u);
      u.skill = 6;
      for (const o of f.foes.filter(o => o.held === u)) {
        o.held = null;
        o.pos = Math.max(0, o.pos - (o.boss ? 0.5 : s));
        [o.x, o.y] = posOf(o.route, o.pos);
        say(f, { t: 'push', uid: o.uid, by: u.uid });
        hurtFoe(f, o, 20 * s, u, 'splash', true);
      }
      u.held = 0;
    } else if (u.id === 'nebula' && foes.length) {
      cast(f, u);
      u.skill = 4;
      for (const o of foes) wet(f, o, s, u);
    } else if (u.id === 'kanaf' && foes.some(o => o.wet > 0)) {
      cast(f, u);
      u.skill = 5;
      for (const o of foes) if (o.wet > 0) hurtFoe(f, o, 70 * s, u, 'bolt', true);
    } else if (u.id === 'jellylamp') {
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
    }
  }
  if (u.id === 'pelagos') for (const o of foes) if (!o.boss || s > 1) Object.assign(o, { slowK: Math.max(o.slowT > 0 ? o.slowK : 0, 0.3 + 0.1 * s), slowT: Math.max(o.slowT, 0.15) });
  // 普通攻擊
  let haste = 1;
  for (const m of f.friends) if (m.id === 'chimebird' && m !== u && !m.down && near(u.x, u.y, m.x, m.y, m.d.range)) haste = Math.max(haste, 1.35 + 0.15 * m.star);
  u.haste = haste;
  u.wait -= DT * haste;
  if (u.wait > 0 || !u.atk || !foes.length) return;
  // 先打自己擋住的，再打最靠近營地的
  const target = foes.reduce((m, o) => {
    const rank = (o.held === u ? 100 : 0) - (ROUTES[o.route].path.length - o.pos);
    return !m || rank > m.rank ? { o, rank } : m;
  }, null).o;
  u.wait = d.every;
  u.swings++;
  say(f, { t: 'swing', uid: u.uid, to: target.uid });
  const how = d.spot === 'road' ? 'melee' : u.id === 'sagitta' ? 'arrow' : d.magic ? 'magic' : 'shot';
  if (u.id === 'saltatrix') {
    u.did.casts++;
    for (const o of foes) hurtFoe(f, o, u.atk, u, 'melee');
  } else if (u.id === 'sparkball') {
    u.did.casts++;
    for (const o of [target, ...foes.filter(o => o !== target)].slice(0, 2 + s)) hurtFoe(f, o, u.atk, u, 'zap', true);
  } else if (u.id === 'sagitta') {
    if (target.fly) cast(f, u);
    hurtFoe(f, target, u.atk * (target.fly ? 2 : 1), u, how);
  } else hurtFoe(f, target, u.atk, u, how, d.magic);
  if (u.id === 'felis' && u.swings % 3 === 0) {
    cast(f, u);
    for (const o of foes) hurtFoe(f, o, 16 * s, u, 'claw');
  } else if (u.id === 'inkling') {
    u.did.casts++;
    wet(f, target, s, u);
  } else if (u.id === 'vinemouse' && target.hp > 0) {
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
    killed(f, target);
  }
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
    const s = foeStats(c.id, f.no);
    const [x, y] = posOf(c.route, 0);
    const o = { uid: f.uid++, id: c.id, route: c.route, pos: 0, x, y, hp: s.hp, max: s.hp, atk: s.atk, speed: s.speed, armor: s.armor, fly: s.kind === 'fly', boss: Boolean(BOSSES[c.id]), wet: 0, slowT: 0, slowK: 0, held: null, wait: 0.6, skill: 3 };
    f.foes.push(o);
    say(f, { t: 'spawn', uid: o.uid, boss: o.boss });
    if (f.perks.bythos.n) wet(f, o, f.perks.bythos.n, null);
  }
  if (f.t > T.fogFrom) {
    if (!f.fog) say(f, { t: 'fog' });
    f.fog += DT * 0.12;
  }
  for (const u of [...f.friends]) {
    if (u.down) continue;
    if (u.stun > 0) u.stun -= DT;
    else act(f, u);
  }
  for (const o of f.foes) {
    if (o.out) continue;
    if (o.boss) bossAct(f, o);
    if (o.slowT > 0) o.slowT -= DT;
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
    const next = o.pos + o.speed * (o.slowT > 0 ? 1 - o.slowK : 1) * DT;
    if (!o.fly) {
      const wall = f.friends.find(u => !u.down && u.d.spot === 'road' && u.held < u.d.block && STEP[o.route].has(u.cell) && (i => o.pos <= i - 0.4 + 1e-9 && next >= i - 0.4)(STEP[o.route].get(u.cell)));
      if (wall) {
        o.pos = STEP[o.route].get(wall.cell) - 0.4;
        o.held = wall;
        o.wait = 0.6;
        wall.held++;
        if (!o.met) wall.did.held++;
        o.met = true;
        [o.x, o.y] = posOf(o.route, o.pos);
        continue;
      }
    }
    o.pos = next;
    [o.x, o.y] = posOf(o.route, o.pos);
    if (o.pos >= ROUTES[o.route].path.length - 1.35) { // 走進營地
      o.out = true;
      o.leaked = true;
      f.left--;
      f.leaks++;
      f.hearts += o.boss ? T.bossLeak : 1;
      say(f, { t: 'leak', uid: o.uid, n: o.boss ? T.bossLeak : 1, route: o.route });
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

export const tierAt = no => T.unlock.filter(r => no >= r).length;
export const fieldMax = no => T.field[Math.min(no, T.field.length) - 1];
export const priceOf = o => (o.free ? 0 : T.price);
export const sellPrice = u => [1, 4, 10][u.star - 1];
export const onField = run => run.units.filter(u => u.cell != null);
export const onBench = run => run.units.filter(u => u.cell == null);
const freeSeat = run => {
  const used = new Set(onBench(run).map(u => u.seat));
  for (let i = 0; i < T.bench; i++) if (!used.has(i)) return i;
  return -1;
};

export function createRun(rng = Math.random) {
  const run = { rng, no: 0, hearts: T.hearts, gold: 0, units: [], offers: [], gifts: [], waves: makeWaves(rng), phase: 'shop', foxed: 0, uid: 1, stats: { stars: 0, rolls: 0, bought: 0, perfect: 0, leaks: 0 } };
  nextWave(run);
  return run;
}
function stock(run) {
  const pool = IDS.filter(id => UNITS[id].tier <= tierAt(run.no));
  run.offers = Array.from({ length: T.offers }, (_, i) => (run.offers[i]?.kept ? run.offers[i] : { id: pickOne(pool, run.rng), kept: false }));
}
export function nextWave(run) {
  run.no++;
  run.gold += T.gold;
  run.foxed = 0;
  run.wave = run.waves[run.no - 1];
  stock(run);
  run.phase = 'shop';
}
export function reroll(run) {
  if (run.gold < 1) return false;
  run.gold--;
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
      run.units = run.units.filter(o => o === main || !three.includes(o));
      run.stats.stars++;
      made.push(main);
      const tier = Math.min(4, tierAt(run.no) + 1);
      run.gifts.push(mix(IDS.filter(id => UNITS[id].tier === tier), run.rng).slice(0, 3));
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
    const foxes = onField(run).filter(u => u.id === 'bonefox');
    if (foxes.length) run.foxed++;
    for (const u of foxes) {
      u.dAtk += u.star;
      u.dHp += 8 * u.star;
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
  const spot = spotAt(cell);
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
    if (UNITS[there.id].spot !== spotAt(from.cell)) return UNITS[there.id].spot === 'road' ? '他們一個擋路、一個站高台，不能交換' : '他們一個站高台、一個擋路，不能交換';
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
  const earn = f.perks.serusha.n + onField(run).filter(u => u.id === 'dunelizard').reduce((n, u) => n + u.star, 0);
  run.gold += earn;
  run.hearts = Math.max(0, run.hearts - f.hearts);
  run.stats.leaks += f.leaks;
  if (!f.leaks) run.stats.perfect++;
  run.phase = run.hearts <= 0 ? 'lost' : run.no >= T.waves ? 'won' : 'result';
  return { earn };
}

// 同樣的人換個位置會不會更好？一次搬一個人（或兩個人交換），有進步就留下
export function betterPlan(units, wave, no, { gold = 0, tries = 90, rng = Math.random, goal = 0 } = {}) {
  let best = units.map(u => ({ ...u }));
  const score = list => {
    const f = resolve(list, wave, no, { gold });
    return f.hearts * 1000 + f.t - f.friends.reduce((n, u) => n + (u.down ? 0 : u.hp / u.max), 0) * 0.2;
  };
  let mark = score(best);
  const field = best.map((u, i) => i).filter(i => best[i].cell != null);
  const cells = { road: [], high: [] };
  for (let c = 0; c < COLS * ROWS; c++) if (spotAt(c)) cells[spotAt(c)].push(c);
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

const HABIT = { road: [[4, 2], [3, 2], [6, 2], [5, 3], [5, 2], [2, 2], [7, 1], [7, 3]], high: [[7, 2], [3, 1], [3, 3], [8, 2], [2, 1], [2, 3], [7, 0], [7, 4], [9, 2], [6, 4], [6, 0]] };
export function shopTurn(run, { focus, wild = 0, rng = run.rng, roads = 0.5 } = {}) {
  const have = id => run.units.filter(u => u.id === id && u.star === 1).length;
  const worth = u => UNITS[u.id].tier * 4 + u.star * u.star * 9 + (UNITS[u.id].region === focus ? 6 : 0) + (u.dAtk ?? 0) * 0.5;
  for (let guard = 0; guard < 60; guard++) {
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
    if (run.gold >= T.price + 1) reroll(run);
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
    const at = HABIT[spot][n[spot]++];
    if (at) Object.assign(u, { cell: cellAt(...at), seat: null });
  }
  onBench(run).forEach((u, i) => (u.seat = i));
}
