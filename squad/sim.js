// 收夥伴排陣（試玩版）的規則：商店、排位置、自動戰鬥。不碰畫面，Node 也能跑。
// 戰鬥完全沒有隨機：同樣的兩隊、同樣的順序，結果一定一樣。
export const SIZE = 5;
export const T = {
  gold: 10, price: 3, offers: 5, wins: 10, lives: 5, copy: 2, // 疊一個同樣的 +2/+2
  unlock: [1, 3, 5, 7], // 第幾回合開始賣第 1～4 階
  bossAt: [2, 5, 7, 9], // 已經贏幾場時，下一戰是 Boss
  fogFrom: 12, fox: 2,
  foeGold: [6, 7, 9, 10], // 對手前幾回合比較窮，之後一樣
};

export const REGIONS = {
  nemora: { name: '涅莫拉', color: '#5fae48', at: [2, 4], text: n => `先倒下的 ${n} 個夥伴會長出小苗，攻擊和血是他的一半`, n: [1, 3] },
  serusha: { name: '瑟魯沙', color: '#d98b3a', at: [2, 4], text: n => `每回合多 ${n} 金幣`, n: [1, 2] },
  bythos: { name: '布托斯', color: '#4f86d8', at: [2, 4], text: n => `開場：對面全部淋濕 ${n}`, n: [1, 5] },
  shamayim: { name: '夏瑪因', color: '#8fb4ff', at: [2, 4], text: n => `開場：最前面 ${n} 個夥伴蓋上棉被`, n: [1, 3] },
};

// 階、地區、攻擊、血、招式說明（s 是星數）。「淋濕 N」＝每次受傷多痛 N；「棉被」＝完全擋掉一次傷害
const unit = (name, region, tier, atk, hp, text) => ({ name, region, tier, atk, hp, text });
export const UNITS = {
  mossball: unit('苔球菇', 'nemora', 1, 2, 2, s => `倒下：長出一朵 ${3 * s}/${2 * s} 的小苗`),
  felis: unit('菲莉絲', 'nemora', 1, 2, 3, s => `涅莫拉夥伴倒下時：抓最前面的敵人 ${3 * s}`),
  cactball: unit('仙人掌球', 'serusha', 1, 2, 4, s => `受傷時：刺最前面的敵人 ${s}`),
  dunelizard: unit('沙丘蜥', 'serusha', 1, 3, 2, s => `賣掉時：多拿 ${2 * s} 金幣`),
  inkling: unit('墨小章', 'bythos', 1, 2, 3, s => `開場：把最前面的敵人淋濕 ${2 * s}`),
  cloudsheep: unit('雲朵羊', 'shamayim', 1, 1, 3, s => `開場：幫身前的夥伴蓋上 ${s} 層棉被`),
  vinemouse: unit('藤蔓鼠', 'nemora', 2, 3, 2, s => `倒下：身後的夥伴 +${3 * s}/+${3 * s}`),
  bonefox: unit('骨頭狐', 'serusha', 2, 2, 3, s => `買進夥伴時：自己永久 +${s}/+${s}（每回合 ${T.fox} 次）`),
  puffer: unit('泡泡魨', 'bythos', 2, 2, 4, s => `倒下：爆開，打最前面 2 個敵人 ${4 * s}`),
  chimebird: unit('風鈴鳥', 'shamayim', 2, 2, 3, s => `開場：全部夏瑪因夥伴 +${2 * s}/+${s}`),
  nebula: unit('妮布菈', 'shamayim', 2, 2, 4, s => `開場：把對面全部淋濕 ${s}`),
  fogfly: unit('霧螢蟲', 'nemora', 3, 2, 4, s => `有夥伴倒下時：自己 +${2 * s}/+${s}`),
  jellylamp: unit('水母燈', 'bythos', 3, 4, 7, s => `身前的夥伴受傷後：幫他補 ${4 * s} 血`),
  lamna: unit('拉姆娜', 'bythos', 3, 5, 6, s => `開場：吃掉身前的夥伴，得到他 ${50 + 50 * s}% 的攻擊和血`),
  saltatrix: unit('莎塔翠', 'serusha', 3, 4, 4, s => `開場：每剩 1 金幣，這場 +${2 * s}/+${2 * s}`),
  sparkball: unit('雷電球', 'shamayim', 3, 4, 3, s => `開場：劈攻擊最高的敵人 ${6 * s}`),
  kanaf: unit('卡娜芙', 'shamayim', 4, 6, 6, s => `開場：每個淋濕的敵人都劈 ${5 * s}`),
  sagitta: unit('薩吉塔', 'nemora', 4, 4, 5, s => `每次對撞：射血最少的敵人 ${3 * s}`),
  aster: unit('雅絲黛', 'serusha', 4, 2, 5, s => `開打前：前後兩個夥伴永久 +${s}/+${s}`),
  pelagos: unit('佩菈歌', 'bythos', 4, 5, 9, s => `每次對撞：對面全部再淋濕 ${s}`),
};
export const IDS = Object.keys(UNITS);

export const BOSSES = [
  { id: 'dryas', name: '德律雅', atk: 5, hp: 26, text: '每次對撞後補 3 血', n: 3, with: [['mossball', 1], ['vinemouse', 1]] },
  { id: 'bashmu', name: '巴什姆', atk: 12, hp: 62, text: '出手時連後面那個一起打', n: 0, with: [['cactball', 2], ['bonefox', 2]] },
  { id: 'lanterna', name: '蘭特娜', atk: 16, hp: 80, text: '開場：把你最後面的夥伴拉到最前面', n: 0, with: [['puffer', 2], ['jellylamp', 2], ['inkling', 3]] },
  { id: 'procella', name: '普洛塞菈', atk: 17, hp: 88, text: '每次對撞：劈你血最少的夥伴 10', n: 10, with: [['sparkball', 2], ['chimebird', 3], ['cloudsheep', 3]] },
];
const bossOf = id => BOSSES.find(b => b.id === id);
export const isBossId = id => Boolean(bossOf(id));
export const nameOf = id => (id === 'sprout' ? '小苗' : (UNITS[id] ?? bossOf(id)).name);
export const regionOf = id => (id === 'sprout' ? 'nemora' : UNITS[id]?.region);
export const starOf = n => (n >= 6 ? 3 : n >= 3 ? 2 : 1);
export const textOf = (id, star) => (id === 'sprout' ? '' : UNITS[id] ? UNITS[id].text(star) : bossOf(id).text);

// 同地區幾個人 → 加成第幾級（0 沒有）。同一種站兩個也算兩個
export function bonuses(team) {
  const out = {};
  for (const [id, r] of Object.entries(REGIONS)) {
    const count = team.filter(u => u && regionOf(u.id) === id).length;
    const level = r.at.filter(n => count >= n).length;
    out[id] = { count, level, n: level ? r.n[level - 1] : 0 };
  }
  return out;
}

// 戰鬥 ------------------------------------------------------------------
// a、b 是前到後的 {id, atk, hp, n}。回傳 {win: 1 你贏／0 平手／-1 輸, log, beats}
// log 是一步一步的事：畫面照著播，規則和畫面才不會對不上
export function battle(a, b, { gold = 0, log = [] } = {}) {
  let uid = 0;
  const make = (u, side) => ({ uid: uid++, id: u.id, side, star: starOf(u.n ?? 1), atk: u.atk, hp: u.hp, max: u.hp, wet: 0, shield: 0, dead: false });
  const sides = [a, b].map((t, i) => t.filter(Boolean).map(u => make(u, i)));
  const perks = [a, b].map(t => bonuses(t));
  const sprouts = perks.map(p => p.nemora.n);
  const put = e => log.push(e);
  const foes = u => sides[1 - u.side];
  const mates = u => sides[u.side];
  const queue = []; // 等著發動的招式
  put({ t: 'start', sides: sides.map(s => s.map(u => ({ ...u }))), perks });

  const cast = u => put({ t: 'cast', uid: u.uid });
  const soak = (u, n) => {
    if (!u || n <= 0) return;
    u.wet += n;
    put({ t: 'wet', uid: u.uid, n, wet: u.wet });
  };
  const cover = (u, n) => {
    if (!u || n <= 0) return;
    u.shield += n;
    put({ t: 'shield', uid: u.uid, shield: u.shield });
  };
  const buff = (u, atk, hp) => {
    if (!u || u.dead) return;
    u.atk += atk;
    u.hp += hp;
    u.max += hp;
    put({ t: 'buff', uid: u.uid, dAtk: atk, dHp: hp, atk: u.atk, hp: u.hp });
  };
  const hurt = (u, n, by, how) => {
    if (!u || u.dead || n <= 0) return;
    if (u.shield > 0) {
      u.shield--;
      put({ t: 'block', uid: u.uid, shield: u.shield });
      return;
    }
    const all = n + u.wet;
    u.hp -= all;
    put({ t: 'dmg', uid: u.uid, n: all, wet: u.wet, hp: u.hp, by: by?.uid, how });
    if (u.hp <= 0) u.dead = true;
    else queue.push(() => onHurt(u));
  };
  const lowest = list => list.filter(u => !u.dead).reduce((m, u) => (!m || u.hp < m.hp ? u : m), null);
  const strongest = list => list.filter(u => !u.dead).reduce((m, u) => (!m || u.atk > m.atk ? u : m), null);

  function onHurt(u) {
    if (u.dead) return;
    if (u.id === 'cactball' && foes(u)[0]) {
      cast(u);
      hurt(foes(u)[0], u.star, u, 'thorn');
    }
    const m = mates(u);
    const back = m[m.indexOf(u) + 1];
    if (back?.id === 'jellylamp' && !back.dead && u.hp < u.max) {
      cast(back);
      const n = Math.min(u.max - u.hp, 4 * back.star);
      u.hp += n;
      put({ t: 'heal', uid: u.uid, n, hp: u.hp });
    }
  }
  const grow = (u, at, atk, hp) => {
    const m = mates(u);
    if (m.length >= SIZE) return;
    const s = make({ id: 'sprout', atk, hp }, u.side);
    m.splice(at, 0, s);
    put({ t: 'summon', unit: { ...s }, at });
  };
  function onFaint(u, at) {
    const m = mates(u);
    if (u.id === 'mossball') {
      cast(u);
      grow(u, at, 3 * u.star, 2 * u.star);
    } else if (u.id === 'vinemouse' && m[at]) {
      cast(u);
      buff(m[at], 3 * u.star, 3 * u.star);
    } else if (u.id === 'puffer') {
      cast(u);
      for (const f of foes(u).slice(0, 2)) hurt(f, 4 * u.star, u, 'burst');
    }
    if (sprouts[u.side] > 0 && u.id !== 'sprout') {
      sprouts[u.side]--;
      grow(u, at, Math.max(1, Math.ceil(u.atk / 2)), Math.max(1, Math.ceil(u.max / 2)));
    }
    for (const o of [...m]) {
      if (o.dead) continue;
      if (o.id === 'fogfly') {
        cast(o);
        buff(o, 2 * o.star, o.star);
      } else if (o.id === 'felis' && regionOf(u.id) === 'nemora' && foes(o).some(f => !f.dead)) {
        cast(o);
        hurt(foes(o).find(f => !f.dead), 3 * o.star, o, 'claw');
      }
    }
  }
  // 招式和倒下一直處理到沒有為止
  function settle() {
    for (let guard = 0; guard < 400; guard++) {
      if (queue.length) {
        queue.shift()();
        continue;
      }
      const u = [...sides[0], ...sides[1]].find(x => x.dead);
      if (!u) return;
      const m = mates(u);
      const at = m.indexOf(u);
      m.splice(at, 1);
      put({ t: 'faint', uid: u.uid });
      onFaint(u, at);
    }
  }

  function onStart(u) {
    if (u.dead) return;
    const m = mates(u);
    const at = m.indexOf(u);
    const s = u.star;
    const f = foes(u);
    if (!f.length && u.id !== 'lamna') return;
    if (u.id === 'inkling') { cast(u); soak(f[0], 2 * s); }
    else if (u.id === 'cloudsheep' && at > 0) { cast(u); cover(m[at - 1], s); }
    else if (u.id === 'chimebird') { cast(u); for (const o of m) if (regionOf(o.id) === 'shamayim') buff(o, 2 * s, s); }
    else if (u.id === 'nebula') { cast(u); for (const o of f) soak(o, s); }
    else if (u.id === 'saltatrix' && u.side === 0 && gold > 0) { cast(u); buff(u, 2 * s * gold, 2 * s * gold); }
    else if (u.id === 'sparkball') { cast(u); hurt(strongest(f), 6 * s, u, 'bolt'); }
    else if (u.id === 'kanaf' && f.some(o => o.wet > 0)) { cast(u); for (const o of [...f]) if (o.wet > 0) hurt(o, 5 * s, u, 'bolt'); }
    else if (u.id === 'lamna' && at > 0) {
      const food = m[at - 1];
      const k = 0.5 + 0.5 * s;
      cast(u);
      put({ t: 'eat', uid: u.uid, food: food.uid });
      food.dead = true;
      buff(u, Math.floor(food.atk * k), Math.floor(Math.max(0, food.hp) * k));
    } else if (u.id === 'lanterna' && f.length > 1) {
      cast(u);
      f.unshift(f.pop());
      put({ t: 'pull', uid: f[0].uid });
    }
    settle();
  }

  // 開場：地區加成先，再從最前面開始輪流
  for (const i of [0, 1]) {
    if (perks[i].bythos.n) {
      put({ t: 'perk', side: i, id: 'bythos' });
      for (const u of sides[1 - i]) soak(u, perks[i].bythos.n);
    }
    if (perks[i].shamayim.n) {
      put({ t: 'perk', side: i, id: 'shamayim' });
      for (const u of sides[i].slice(0, perks[i].shamayim.n)) cover(u, 1);
    }
  }
  const order = [];
  for (let i = 0; i < SIZE; i++) for (const s of [0, 1]) if (sides[s][i]) order.push(sides[s][i]);
  for (const u of order) onStart(u);

  let beats = 0;
  while (sides[0].length && sides[1].length && beats < 40) {
    beats++;
    const [x, y] = [sides[0][0], sides[1][0]];
    put({ t: 'clash', a: x.uid, b: y.uid });
    const [xa, ya] = [x.atk, y.atk];
    const behind = [sides[0][1], sides[1][1]];
    hurt(y, xa, x, 'hit');
    hurt(x, ya, y, 'hit');
    if (x.id === 'bashmu') hurt(behind[1], xa, x, 'hit');
    if (y.id === 'bashmu') hurt(behind[0], ya, y, 'hit');
    settle();
    for (const u of [...sides[0], ...sides[1]]) {
      if (u.dead || !foes(u).length) continue;
      if (u.id === 'sagitta') { cast(u); hurt(lowest(foes(u)), 3 * u.star, u, 'arrow'); }
      else if (u.id === 'pelagos') { cast(u); for (const o of foes(u)) soak(o, u.star); }
      else if (u.id === 'procella') { cast(u); hurt(lowest(foes(u)), bossOf(u.id).n, u, 'bolt'); }
      else if (u.id === 'dryas' && u.hp < u.max) {
        const n = Math.min(bossOf(u.id).n, u.max - u.hp);
        cast(u);
        u.hp += n;
        put({ t: 'heal', uid: u.uid, n, hp: u.hp });
      }
      settle();
    }
    if (beats >= T.fogFrom) { // 打太久：霧越來越濃，大家越打越痛
      put({ t: 'fog' });
      for (const u of [...sides[0], ...sides[1]]) soak(u, 3);
    }
  }
  const win = sides[0].length && !sides[1].length ? 1 : !sides[0].length && sides[1].length ? -1 : 0;
  put({ t: 'end', win });
  return { win, log, beats, left: sides.map(s => s.length) };
}

// 一輪 ------------------------------------------------------------------

const pickOne = (list, rng) => list[Math.floor(rng() * list.length)];
export const tierAt = round => T.unlock.filter(r => round >= r).length;
export const newUnit = id => ({ id, atk: UNITS[id].atk, hp: UNITS[id].hp, n: 1 });

export function createRun(rng = Math.random, { ghost = false } = {}) {
  const run = { rng, ghost, round: 0, wins: 0, lives: T.lives, gold: 0, team: Array(SIZE).fill(null), offers: [], gifts: [], phase: 'shop', foxed: 0, stats: { bought: 0, sold: 0, rolls: 0, stars: 0, gold: 0 } };
  nextRound(run);
  return run;
}

function stock(run) {
  const pool = IDS.filter(id => UNITS[id].tier <= tierAt(run.round));
  const kept = run.offers.filter(o => o && o.kept);
  run.offers = [...kept, ...Array.from({ length: Math.max(0, T.offers - kept.filter(o => !o.free).length) }, () => ({ id: pickOne(pool, run.rng), kept: false, free: false }))];
}

export function nextRound(run) {
  run.round++;
  run.gold = T.gold + bonuses(run.team).serusha.n;
  if (run.ghost) run.gold += (T.foeGold[run.round - 1] ?? T.foeGold.at(-1)) - T.gold;
  run.foxed = 0;
  stock(run);
  run.phase = 'shop';
  if (!run.ghost) run.foe = makeFoe(run);
}

export function reroll(run) {
  if (run.gold < 1) return false;
  run.gold--;
  run.stats.rolls++;
  stock(run);
  return true;
}
export const keep = (run, i) => run.offers[i] && (run.offers[i].kept = !run.offers[i].kept || run.offers[i].free);

const canStack = (u, id) => u && u.id === id && starOf(u.n) < 3;
// 疊起來：升星就送一個高一階的夥伴（三選一）
function stack(run, u, other) {
  const before = starOf(u.n);
  u.atk = Math.max(u.atk, other.atk) + T.copy * other.n;
  u.hp = Math.max(u.hp, other.hp) + T.copy * other.n;
  u.n += other.n;
  if (starOf(u.n) === before) return;
  run.stats.stars++;
  const tier = Math.min(4, tierAt(run.round) + 1);
  const pool = IDS.filter(id => UNITS[id].tier === tier);
  const gift = [];
  while (gift.length < 3) gift.push(pool.splice(Math.floor(run.rng() * pool.length), 1)[0]);
  run.gifts.push(gift);
}
export function takeGift(run, id) {
  run.gifts.shift();
  run.offers.unshift({ id, kept: true, free: true });
}

// 買：slot 可以指定；沒指定就疊到同樣的身上，不然放第一個空位。買不成回傳 false
export function buy(run, i, slot) {
  const o = run.offers[i];
  const price = o?.free ? 0 : T.price;
  if (!o || run.gold < price) return false;
  if (slot === undefined) {
    slot = run.team.findIndex(u => canStack(u, o.id));
    if (slot < 0) slot = run.team.lastIndexOf(null); // 後面先放：新來的站後排
  }
  if (slot < 0) return false;
  const there = run.team[slot];
  if (there && !canStack(there, o.id)) return false;
  run.gold -= price;
  run.offers[i] = null;
  run.stats.bought++;
  const u = newUnit(o.id);
  if (there) stack(run, there, u);
  else run.team[slot] = u;
  if (run.foxed < T.fox) {
    let used = false;
    for (const f of run.team) if (f?.id === 'bonefox' && f !== u) {
      f.atk += starOf(f.n);
      f.hp += starOf(f.n);
      used = f.pop = true;
    }
    if (used) run.foxed++;
  }
  return slot;
}
export const sellPrice = u => starOf(u.n) + (u.id === 'dunelizard' ? 2 * starOf(u.n) : 0);
export function sell(run, slot) {
  const u = run.team[slot];
  if (!u) return false;
  run.gold += sellPrice(u);
  run.team[slot] = null;
  run.stats.sold++;
  return true;
}
// 拖到同樣的身上就疊起來，不然兩個換位置
export function move(run, from, to) {
  const [a, b] = [run.team[from], run.team[to]];
  if (!a || from === to) return false;
  if (canStack(b, a.id) && starOf(a.n) < 3) {
    stack(run, b, a);
    run.team[from] = null;
  } else [run.team[from], run.team[to]] = [b, a];
  return true;
}

// 開打：雅絲黛先加永久的，再打
export function prepare(team) {
  const grown = [];
  const line = team.filter(Boolean);
  line.forEach((u, i) => {
    if (u.id !== 'aster') return;
    for (const o of [line[i - 1], line[i + 1]]) if (o) {
      o.atk += starOf(u.n);
      o.hp += starOf(u.n);
      grown.push(o);
    }
  });
  return grown;
}
export function fight(run) {
  prepare(run.team);
  const before = run.team.filter(Boolean).map(u => ({ ...u }));
  const result = battle(before, run.foe.team, { gold: run.gold });
  run.last = { ...result, team: before, gold: run.gold, boss: run.foe.boss };
  if (result.win > 0) {
    run.wins++;
    if (run.foe.boss) run.lives = Math.min(T.lives, run.lives + 1);
  } else if (result.win < 0) run.lives--;
  run.phase = run.wins >= T.wins ? 'won' : run.lives <= 0 ? 'lost' : 'result';
  return result;
}

// 輸了：同樣的人換個順序會不會贏？找得到就回傳那個順序
export function betterOrder(team, foe, gold) {
  let best = null;
  const go = (left, line) => {
    if (best) return;
    if (!left.length) {
      if (battle(line, foe, { gold }).win > 0) best = line;
      return;
    }
    left.forEach((u, i) => go(left.filter((_, j) => j !== i), [...line, u]));
  };
  go(team, []);
  return best;
}

// 對手 ------------------------------------------------------------------

const SEAT = { cactball: 0, puffer: 1, mossball: 1, vinemouse: 2, dunelizard: 2, inkling: 3, bonefox: 1, saltatrix: 1, fogfly: 6, felis: 7, nebula: 5, chimebird: 5, sparkball: 5, cloudsheep: 4, lamna: 3, jellylamp: 3, sagitta: 8, pelagos: 7, kanaf: 6, aster: 4 };
export function arrange(run) {
  const line = run.team.filter(Boolean).sort((a, b) => SEAT[a.id] - SEAT[b.id] || b.hp - a.hp);
  run.team = [...line, ...Array(SIZE - line.length).fill(null)];
}
// 會買東西的程式玩家：對手的陣容和難度測試都用它。focus 是偏愛的地區；wild 是亂買的機率
export function shopTurn(run, { focus, wild = 0, rng = run.rng, keepGold = 0 } = {}) {
  const worth = u => u.atk + u.hp + UNITS[u.id].tier * 3 + starOf(u.n) * 6 + (UNITS[u.id].region === focus ? 5 : 0);
  for (let guard = 0; guard < 40; guard++) {
    while (run.gifts.length) takeGift(run, run.gifts[0].find(id => UNITS[id].region === focus) ?? run.gifts[0][0]);
    const list = run.offers.map((o, i) => {
      if (!o || (!o.free && run.gold < T.price)) return null;
      const same = run.team.find(u => canStack(u, o.id));
      const fresh = newUnit(o.id);
      const score = rng() < wild ? rng() * 40 : worth(fresh) + (same ? 9 + same.n * 3 : 0);
      return { i, o, same, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
    const best = list[0];
    const room = run.team.includes(null);
    if (best && (best.same || room)) {
      buy(run, best.i);
      continue;
    }
    if (best) { // 滿了：新的比最弱的好就換掉
      const weak = run.team.map((u, i) => ({ i, w: worth(u) })).sort((a, b) => a.w - b.w)[0];
      if (best.score > weak.w + 2 || best.o.free) {
        sell(run, weak.i);
        continue;
      }
    }
    if (run.gold > keepGold && run.gold >= 1 && (run.gold >= T.price + 1 || !best)) {
      if (run.gold < T.price + 1) break;
      reroll(run);
      continue;
    }
    break;
  }
  arrange(run);
}

export function makeFoe({ round, wins, rng }) {
  const at = T.bossAt.indexOf(wins);
  if (at >= 0) {
    const b = BOSSES[at];
    const minions = b.with.map(([id, n]) => ({ id, n, atk: UNITS[id].atk + T.copy * (n - 1) + at * 2, hp: UNITS[id].hp + T.copy * (n - 1) + at * 3 }));
    return { boss: b.id, name: b.name, team: [...minions.slice(0, 1), { id: b.id, n: 1, atk: b.atk, hp: b.hp }, ...minions.slice(1)] };
  }
  const g = createRun(rng, { ghost: true });
  const focus = pickOne(Object.keys(REGIONS), rng);
  shopTurn(g, { focus, wild: 0.25 });
  while (g.round < round) {
    nextRound(g);
    shopTurn(g, { focus, wild: 0.25 });
    prepare(g.team);
  }
  return { boss: null, name: '霧影小隊', team: g.team.filter(Boolean) };
}
