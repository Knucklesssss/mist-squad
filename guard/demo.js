// 夥伴示範：點一個夥伴，小視窗自動播一段他擅長的仗，把招式關掉就看得出差在哪。
// 前半是關卡和結果，沒有碰畫面，測試直接跑；後半是小視窗。第一次點夥伴的時候才載，不算進第一次載入
import { T, UNITS, cellAt, createFight, foeNow, step, ultOf } from './sim.js?v=ec33bfd1';

const g = (id, n, from, gap, route = 0) => ({ id, n, from, gap, route });
const FOES = {
  few: [g('mossball', 4, 0, 1.4)], crowd: [g('mossball', 8, 0, 0.7)], swarm: [g('mossball', 12, 0, 0.45)], both: [g('mossball', 5, 0, 1.1, 0), g('mossball', 5, 0.5, 1.1, 1)], two: [g('mossball', 3, 0, 1, 0), g('mossball', 3, 0.5, 1, 1)],
  fly: [g('mossball', 3, 0, 1.2), g('fogfly', 5, 0.6, 0.9)], onlyfly: [g('fogfly', 6, 0, 1)], fast: [g('vinemouse', 7, 0, 0.8)], hard: [g('cactball', 4, 0, 1.4)],
  thick: [g('snailhouse', 3, 0, 1.8)], giant: [g('snailhouse', 1, 0, 1)], bite: [g('malletbird', 5, 0, 1.2)], bite3: [g('malletbird', 3, 0, 2)], late: [g('malletbird', 1, 0, 1), g('mossball', 5, 1.2, 1)],
};
// 每個夥伴兩行：平常的招式、四星的大招。[哪些怪, 站在第幾格（只有擋路的要寫）, 隊友, 怪多強]
// 強度是量出來的：招式開著剛好守得住、關掉就守不住。1～3 星的隊友和怪跟著一起變強，所以大多同一個數字就好
const WHO = {
  mycena: [['late', 5, ['tetra'], [0.95, 1.2, 1.2]], ['both', 4, [], 0.5]],
  felis: [['both', 4, ['picus'], 0.62], ['both', 5, ['tetra'], 2.3]],
  opuntia: [['few', 5, [], [0.62, 0.62, 0.77]], ['two', 5, ['tetra'], 1.5]],
  lacerta: [['few', 5, [], 0.5], ['bite', 5, ['opuntia'], 1.2]],
  sepia: [['both', 0, ['kanaf'], 0.5], ['few', 0, ['felis'], 2.3]],
  agna: [['giant', 0, ['felis'], 2.3], ['bite', 0, ['turris'], 5.6]],
  liana: [['swarm', 0, ['fennec'], [0.77, 0.95, 0.95]], ['onlyfly', 0, [], 0.62]],
  vulpina: [['bite3', 5, [], 1.2], ['both', 5, ['picus'], 0.62]],
  tetra: [['bite3', 5, [], 0.62], ['crowd', 5, ['picus'], 0.77]],
  tintinna: [['bite', 0, ['felis'], 1.2], ['both', 0, ['picus'], 0.5]],
  nebula: [['both', 0, ['kanaf'], 0.95], ['onlyfly', 0, ['opuntia'], 1.2]],
  luciola: [['fast', 0, [], 0.5], ['both', 0, [], 0.5]],
  cyanea: [['giant', 0, ['felis'], 1.85], ['giant', 0, ['felis'], 2.3]],
  lamna: [['bite', 5, ['picus'], 1.5], ['both', 4, ['picus'], 1.2]],
  saltatrix: [['both', 4, [], 0.77], ['both', 5, ['picus'], 1.5]],
  volta: [['both', 0, [], 0.5], ['crowd', 0, [], 1.85]],
  kanaf: [['both', 0, ['nebula'], 0.95], ['both', 0, [], 0.5]],
  sagitta: [['onlyfly', 0, [], 2.3], ['crowd', 0, [], 2.3]],
  aster: [['both', 0, ['saltatrix'], 1.85], ['both', 0, ['opuntia'], 1.5]],
  pelagos: [['both', 0, ['picus'], 0.77], ['fast', 0, ['picus'], 1.85]],
  picus: [['giant', 0, [], 0.95], ['hard', 0, ['mycena'], 1.2]],
  pagura: [['few', 4, ['kanaf'], 1.5], ['crowd', 4, ['kanaf'], 1.5]],
  cochlea: [['bite', 4, ['volta'], 0.95], ['bite3', 4, ['opuntia'], 1.85]],
  vipera: [['few', 0, [], 0.5], ['few', 0, [], 0.95]],
  grus: [['bite', 0, ['lamna', 'melissa'], 3.6], ['few', 0, ['lamna'], 2.3]],
  melissa: [['fly', 0, [], 0.62], ['both', 0, [], 1.85]],
  fennec: [['both', 0, [], 0.5], ['crowd', 0, ['picus'], 1.85]],
  ursa: [['swarm', 4, ['volta'], [0.77, 0.95, 1.5]], ['fast', 5, ['opuntia', 'picus'], 2.9]],
  ovis: [['crowd', 5, ['tetra'], 1.2], ['bite', 5, ['opuntia'], 1.5]],
  chelonia: [['late', 4, ['felis'], [1.5, 1.85, 1.5]], ['bite', 5, ['opuntia'], 1.5]],
  orthra: [['few', 4, ['vipera'], 1.5], ['swarm', 4, ['volta'], 2.9]],
  lychnis: [['late', 0, ['pagura'], 0.62], ['swarm', 0, ['nebula'], 0.5]],
  cerbera: [['bite', 4, [], 0.77], ['bite', 5, [], 1.2]],
  asphodel: [['bite', 0, ['saltatrix'], 1.2], ['bite', 0, ['felis'], 1.5]],
  barona: [['swarm', 4, ['picus'], 0.77], ['bite', 5, ['opuntia'], 1.85]],
  cindra: [['few', 0, ['cerbera'], 1.85], ['fast', 0, ['volta'], 1.85]],
  domina: [['fast', 0, ['opuntia', 'vipera'], 3.6], ['both', 0, [], 0.62]],
  charon: [['bite3', 5, [], 1.2], ['fast', 5, ['sagitta'], 2.9]],
  scorpia: [['giant', 5, [], 2.9], ['thick', 5, [], 2.3]],
  marea: [['swarm', 0, ['fennec'], [0.95, 1.2, 1.2]], ['fast', 0, [], 0.95]],
  endana: [['both', 0, [], 0.5], ['both', 0, [], 2.3]],
  turris: [['bite', 4, [], 0.95], ['bite', 4, ['tetra'], 5.6]],
  signa: [['both', 0, ['felis'], 1.2], ['fly', 0, ['opuntia'], 1.2]],
  dulcia: [['giant', 0, ['lamna'], [4.5, 5.6, 5.6]], ['onlyfly', 0, ['opuntia'], 3.6]],
  moira: [['bite', 5, ['opuntia'], 1.2], ['both', 5, [], 0.95]],
  resona: [['crowd', 0, ['nebula'], 0.77], ['swarm', 0, ['nebula'], 1.85]],
  aquila: [['crowd', 0, ['vipera'], 0.95], ['onlyfly', 0, ['felis'], 3.6]],
  umbra: [['swarm', 0, ['pagura'], 0.5], ['crowd', 0, ['opuntia'], 2.3]],
  sirocco: [['fly', 5, [], 0.5], ['both', 4, [], 1.85]],
  ultima: [['bite', 5, [], [0.77, 0.77, 0.95]], ['crowd', 4, [], 2.3]],
  mimis: [['few', 5, ['felis'], 2.3], ['bite', 5, ['felis'], 3.6]],
};
const DIGS = 9, WAVES = 5; // 芙碧娜、雅絲黛的招式不在打架裡：示範她買過幾個夥伴、和隊友一起打過幾波之後的樣子
const [ME, EDGE] = [9001, 6.9]; // 示範的人是幾號；怪走到第幾格算進到小視窗裡

const bare = id => { // 同樣的能力和盟約，但沒有招式（招式是認編號的）
  const x = `x_${id}`;
  if (!UNITS[x]) Object.defineProperty(UNITS, x, { value: UNITS[id] });
  return x;
};
// star：1～3 星，4 是閃耀（四星）。on：招式（四星是大招）開著嗎
export function fightOf(id, star, on) {
  const four = star > 3, lv = Math.min(3, star), high = UNITS[id].spot === 'high';
  const [foes, at, pals, strong] = WHO[id][Number(four)];
  const cellOf = p => (UNITS[p].spot === 'high' ? cellAt(3, 1) : cellAt(!high && at === 4 ? 5 : 4, 2));
  const unit = (uid, who, cell, more) => ({ uid, id: who, star: lv, cell, seat: null, dAtk: 0, dHp: 0, ...more });
  const team = [unit(ME, on || four ? id : bare(id), high ? cellAt(3, 3) : cellAt(at, 2), four ? { shine: true } : {}), ...pals.map((p, i) => unit(ME + 1 + i, p, cellOf(p)))];
  if (on && !four && id === 'vulpina') Object.assign(team[0], { dAtk: DIGS * lv, dHp: DIGS * 8 * lv, dig: DIGS * lv });
  if (on && !four && id === 'aster') for (const u of team.slice(1)) Object.assign(u, { dAtk: WAVES * 2 * lv, dHp: WAVES * 12 * lv });
  const f = createFight(team, { groups: FOES[foes] }, 1);
  const k = T.grow[lv - 1], n = k * (strong[lv - 1] ?? strong);
  f.now = x => { const v = foeNow(x, 1); return { ...v, hp: Math.round(v.hp * n), atk: Math.round(v.atk * n), armor: Math.round(v.armor * k) }; };
  const me = f.friends[0];
  // 關掉的時候：算的那一瞬間當成沒有招式的人，畫的時候還是本人
  const [sim, look] = on ? [] : four ? [{ shine: false }, { shine: true }] : [{ id: bare(id) }, { id }];
  if (!on) Object.assign(me, look, four ? { en: 0 } : { skill: 1, cd: 1 });
  f.go = () => { Object.assign(me, sim); step(f); Object.assign(me, look); };
  while (!f.ended && !f.foes.some(o => o.x <= EDGE)) f.go(); // 從第一隻怪走進小視窗開始看
  f.events.length = 0;
  f.since = f.t;
  return f;
}
const known = new Map();
export function resultOf(id, star) { // 招式開著、關掉，各打一次會怎樣
  const key = `${id}/${star}`;
  if (!known.has(key)) known.set(key, [true, false].map(on => {
    const f = fightOf(id, star, on), own = f.friends.filter(u => u.uid >= ME);
    f.log = false;
    while (!f.ended) f.go();
    return { leaks: f.leaks, down: own.filter(u => u.down).length, hp: own.reduce((n, u) => n + Math.max(0, u.hp) / u.max, 0) / own.length, sec: f.t - f.since };
  }));
  return known.get(key);
}
export function lineOf(id, star) { // 一句話寫差在哪：先看漏幾隻，再看有沒有人倒、剩多少血、多久打完
  const [a, b] = resultOf(id, star), pct = n => `${Math.round(n * 100)}%`;
  if (id === 'lacerta' && star < 4) return `打完這一波多拿 ${1 + star} 金幣，打起來沒有差別`;
  const [on, off] = star > 3 ? ['大招開著', '關掉'] : { vulpina: [`買過 ${DIGS} 個夥伴後`, '還沒買'], aster: [`祝福過 ${WAVES} 波`, '沒有祝福'] }[id] ?? ['招式開著', '關掉'];
  if (b.leaks > a.leaks) return `${on}漏 ${a.leaks} 隻，${off}漏 ${b.leaks} 隻`;
  if (b.down > a.down) return `${on}${a.down ? `倒下 ${a.down} 個` : '沒人倒下'}，${off}倒下 ${b.down} 個`;
  if (a.hp - b.hp >= 0.1) return `${on}打完剩 ${pct(a.hp)} 血，${off}剩 ${pct(b.hp)}`;
  return `${on} ${Math.round(a.sec)} 秒打完，${off}要 ${Math.round(b.sec)} 秒`;
}

// 小視窗 ------------------------------------------------------------------
// 一直是同一個：頁面重畫的時候再放回去就好，同一個夥伴會接著播。k：main.js 給的 el、button、play、film（開一場）、reel（往前播）、calm（系統設定少一點動畫）
export function makeDemo({ el, button, play, film, reel, calm }) {
  let [id, star, on] = [null, 2, true];
  let [shot, rest, stopped] = [null, 0, calm]; // 正在播的、播完多久了、暫停
  const canvas = document.createElement('canvas');
  const screen = button('screen', undefined, () => { play('click'); stopped = !stopped; draw(); });
  const [picks, does, tells, note] = [el('div', 'picks'), el('p', 'does'), el('p', 'tells'), el('small')];
  const box = el('div', 'demo');
  screen.append(canvas);
  box.append(screen, picks, tells, does, note);
  const stars = [1, 2, 3, 4].map(s => button('', s > 3 ? '四星' : '★'.repeat(s), () => { play('click'); star = s; again(); }));
  const flip = [true, false].map(x => button('', '', () => { play('click'); on = x; again(); }));
  const sides = el('div', 'flip');
  sides.append(...flip);
  picks.append(...stars, sides);

  const what = () => (star > 3 ? '大招' : '招式');
  function draw() { // 按鈕和字
    stars.forEach((b, i) => { b.classList.toggle('on', i + 1 === star); b.setAttribute('aria-pressed', i + 1 === star); });
    flip.forEach((b, i) => { b.textContent = i ? '關掉' : `${what()}開`; b.classList.toggle('on', on === !i); b.setAttribute('aria-pressed', on === !i); });
    screen.classList.toggle('stopped', stopped);
    screen.setAttribute('aria-label', `${UNITS[id].name}的示範，${stopped ? '按一下繼續播' : '按一下暫停'}`);
    const ult = ultOf({ id });
    does.textContent = star > 3 ? `大招「${ult.name}」：${ult.text}` : UNITS[id].text(star);
    tells.textContent = lineOf(id, star);
    note.textContent = `示範：${star > 3 ? '隊友 3' : `全隊 ${star}`} 星，沒有天賦和寶物；每人的怪不一樣`;
  }
  function again() {
    const f = fightOf(id, star, on);
    shot = film(f, ME, canvas.getContext('2d'));
    rest = 0;
    reel(shot, 0, title()); // 暫停的時候也看得到第一格
    draw();
  }
  const title = () => `${what()}${on ? '開' : '關'}`;
  return {
    box,
    get shot() { return shot; },
    screen, // 招募頁把畫面拿出來放在招募按鈕上面，所以每次都放回來
    show(x) { // 換人：從頭播；同一個人：接著播
      box.prepend(screen);
      if (x !== id) { id = x; on = true; again(); }
      return box;
    },
    tick(dt) {
      if (stopped) return;
      reel(shot, dt, title());
      if (shot.fight.ended && (rest += dt) > 1600) again();
    },
  };
}
