// 挑戰板：每日委託、每日挑戰、約戰代碼、營地試煉、盟約試煉、個人試煉、頭目練習。不碰畫面，Node 也能跑。
// 獎勵只有霧晶、外觀和故事，不給攻擊和血：不來玩也不會比較弱
import { BASE, BOSSES, IDS, PACTS, RULES, T, UNITS, dice, drawMaps, onField } from './sim.js?v=eff1b26a';
import { BOND, TIERS, hardPoints, passed } from './camp.js?v=eff1b26a';

const mix = (list, rng) => list.map(x => [rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
export const today = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); // 20261223

// 試煉：固定的條件。第一次通過給 8 霧晶和一樣外觀（LOOKS 裡寫著 trial 的），之後每次 2
export const TRIALS = {
  once: { name: '看緣分', text: '來什麼就用什麼', rules: ['noroll'], gift: '紫色營火' },
  six: { name: '六個就好', text: '人少，每一格都要站對', rules: ['small'], gift: '火焰旗' },
  heart: { name: '小心一點', text: '漏三隻就結束了', rules: ['frail'], gift: '霜的卡框' },
  rush: { name: '頭目來早了', text: '還沒準備好就要打 Boss', rules: ['early', 'quick'], gift: '雪花出場' },
  crowns: { name: '王冠大會', text: '每一波都有戴王冠的', rules: ['elites'], gift: '水藍大招' },
  all: { name: '全都要', text: '四個條件一起來', rules: ['noroll', 'poor', 'thick', 'quick'], gift: '稱號「試煉之王」' },
};
export const TRIAL = { first: 8, again: 2, deal: 3, pal: 3 }; // 霧晶：第一次通過、再通過、盟約試煉一點、個人試煉
export const pointsOf = rules => rules.reduce((n, id) => n + RULES[id].n, 0);
export const payOf = (hard, gone) => Math.floor(hardPoints(hard) * TRIAL.deal * (gone >= T.waves ? 1 : gone / T.waves / 2)); // 盟約試煉給幾霧晶：沒通關就照守住幾波給，最多一半

// 每日委託：每天三個，做完各 3 霧晶。hit 回傳這一波算幾次
const pactJob = id => ({ text: `湊成「${PACTS[id].name}」，守住 3 波`, need: 3, hit: x => (x.f.perks[id].level ? 1 : 0) });
const FIGHT = {
  wave: { text: '守到第 8 波', need: 8, max: true, hit: x => x.run.no }, boss: { text: '打贏 2 隻 Boss', need: 2, hit: x => (x.run.wave.boss ? 1 : 0) },
  elite: { text: '打贏 2 隻菁英怪', need: 2, hit: x => x.res.elites }, clean: { text: '4 波一隻都沒漏', need: 4, hit: x => (x.f.leaks ? 0 : 1) },
};
const GROW = {
  call: { text: '派會召喚的夥伴上場，守住 5 波', need: 5, hit: x => (onField(x.run).some(u => UNITS[u.id].pacts.includes('call')) ? 1 : 0) },
  shine: { text: '有閃耀的夥伴在場，守住 2 波', need: 2, hit: x => (onField(x.run).some(u => u.shine) ? 1 : 0) },
  two: { text: '場上有 3 個二星以上，守住 4 波', need: 4, hit: x => (onField(x.run).filter(u => u.star > 1).length > 2 ? 1 : 0) },
  mixed: { text: '場上有 4 個地區的夥伴，守住 3 波', need: 3, hit: x => (new Set(onField(x.run).map(u => UNITS[u.id].region)).size > 3 ? 1 : 0) },
};
export const QUEST = 3; // 一個委託幾霧晶
export function questsOf(d) {
  const rng = dice(d * 31 + 7);
  const one = list => list[Math.floor(rng() * list.length)];
  return [pactJob(one(Object.keys(PACTS))), one(Object.values(FIGHT)), one(Object.values(GROW))];
}
// 每日挑戰和約戰：同一個種子，同樣的名單、同樣的地圖和怪、同樣的條件，不帶天賦和寶物。名單從全部的夥伴裡抽，沒招募到的也能用
export function rosterOf(seed) {
  const rng = dice(seed * 13 + 5);
  return T.pool.flatMap((n, i) => mix(IDS.filter(id => UNITS[id].tier === i + 1), rng).slice(0, n));
}
export const dailyRules = d => { const rng = dice(d + 99); return mix(Object.keys(RULES).filter(id => RULES[id].n < 3), rng).slice(0, 1); };
export const seedOf = d => d * 17 + 3;

// 各種玩法 → createRun 要的東西。own 是自己的天賦、寶物、名單
export function setup(kind, { id, seed, rules = [], rival, d, ban = null, tier, hard = [] } = {}, own = {}) {
  if (kind === 'free') return { ...own, ban };
  if (kind === 'pact') return { ...own, ban, hard, mode: { kind, id: String(tier) } };
  if (kind === 'daily') return { seed: seedOf(d), pool: rosterOf(seedOf(d)), maps: drawMaps(seedOf(d)), rules: dailyRules(d), mode: { kind, seed: seedOf(d), id: String(d) } };
  if (kind === 'duel') return { seed, pool: rosterOf(seed), maps: drawMaps(seed), rules, mode: { kind, seed, ...(rival ? { rival } : {}) } };
  if (kind === 'trial') return { ...own, rules: TRIALS[id].rules, mode: { kind, id } };
  if (kind === 'deal') return { ...own, rules, mode: { kind } }; // 以前的契約：打到一半的還接得回來，新的改成盟約試煉
  if (kind === 'pal') return { ...own, pool: [...(own.pool ?? BASE).filter(x => x !== id), id], mode: { kind, id, last: 6 } };
  if (kind === 'boss') { const no = T.bossAt[Object.keys(BOSSES).indexOf(id)] ?? 13; return { ...own, mode: { kind, id, from: no, last: no } }; }
  return own;
}
export const modeName = m => (!m ? '' : m.kind === 'daily' ? '每日挑戰' : m.kind === 'duel' ? '約戰' : m.kind === 'trial' ? `試煉：${TRIALS[m.id]?.name}` : m.kind === 'deal' ? '契約' : m.kind === 'pact' ? `盟約試煉 ${TIERS[m.id - 1].name}` : m.kind === 'pal' ? `${UNITS[m.id].name}的試煉` : `練習：${BOSSES[m.id].name}`);

// 約戰代碼：種子、條件、每一波打完剩幾顆心。貼上來的字一律當成不能信的東西檢查
export const encode = ({ seed, rules, track }) => `MIST-${btoa(JSON.stringify({ s: seed, r: rules, t: track.slice(0, 60) }))}`;
export function decode(text) {
  try {
    const x = JSON.parse(atob(String(text).trim().replace(/^MIST-/, '')));
    const ok = Number.isInteger(x.s) && Math.abs(x.s) < 2 ** 31 && Array.isArray(x.r) && x.r.length <= 9 && x.r.every(id => typeof id === 'string' && Object.hasOwn(RULES, id)) && Array.isArray(x.t) && x.t.length <= 60 && x.t.every(n => Number.isInteger(n) && n >= 0 && n <= T.hearts);
    return ok ? { seed: x.s, rules: [...new Set(x.r)], rival: x.t } : null;
  } catch {
    return null;
  }
}
// 誰贏：先比守到第幾波，再比剩幾顆心
export const versus = (mine, theirs) => Math.sign(reach(mine) - reach(theirs) || (mine.at(-1) ?? 0) - (theirs.at(-1) ?? 0));
export const reach = track => track.filter(n => n > 0).length;

// 打完一波，把該記的都記下來。回傳要跟玩家說的事：{ title, sub, dust }
export function record(c, run, f, res, d = today()) {
  const news = [];
  const alive = run.phase !== 'lost';
  const give = (title, sub, dust = 0, big = false) => { c.dust += dust; news.push({ title, sub, dust, big }); }; // big：結算畫面上也要寫
  if (c.day.d !== d) c.day = { d, n: [0, 0, 0], best: 0 };
  if (alive) {
    for (const id of new Set(onField(run).map(u => u.id))) {
      const p = [...(c.pals[id] ?? [0, 0, 0, 0])];
      p[0]++;
      c.pals = { ...c.pals, [id]: p };
      if (p[0] === BOND) give(`${UNITS[id].name}想跟你說一件事`, '夥伴檔案多了一篇故事');
    }
    for (const [id, p] of Object.entries(f.perks)) if (p.level > (c.pacts[id] ?? 0)) c.pacts = { ...c.pacts, [id]: p.level };
    for (const id of run.relics) if (run.no > (c.best[id] ?? 0)) c.best = { ...c.best, [id]: run.no };
    if (run.mode?.kind !== 'boss') questsOf(d).forEach((q, i) => {
      if (c.day.n[i] >= q.need) return;
      const n = q.hit({ run, f, res });
      c.day.n[i] = Math.min(q.need, q.max ? Math.max(c.day.n[i], n) : c.day.n[i] + n);
      if (c.day.n[i] < q.need) return;
      c.total.quests++;
      give('委託完成', q.text, QUEST);
    });
    if (run.mode?.kind === 'daily' && run.mode.id === String(d)) c.day.best = Math.max(c.day.best, run.no);
  }
  for (const u of run.units) { // 閃耀和五星也記在檔案裡
    const p = c.pals[u.id] ?? [0, 0, 0, 0];
    if ((u.shine && !p[1]) || (u.five && !p[2])) c.pals = { ...c.pals, [u.id]: [p[0], u.shine ? 1 : p[1], u.five ? 1 : p[2], p[3]] };
  }
  if (run.treasure) for (const id of run.treasure) if (!c.met[id]?.includes(run.no)) c.met = { ...c.met, [id]: [...(c.met[id] ?? []), run.no].slice(0, 6) };
  if (run.mode?.kind === 'pact' && (run.phase === 'won' || (run.phase === 'lost' && reach(run.track) < T.waves))) { // 盟約試煉：沒通關（也包括放棄）照守住幾波給一點，首次通關的獎勵要真的通關。通關之後繼續守才倒的，已經給過了
    const at = run.mode.id - 1, tier = TIERS[at], won = run.phase === 'won', gone = won ? T.waves : reach(run.track);
    const n = hardPoints(run.hard), first = won && !passed(c, at + 1), better = gone > c.tests[at];
    c.tests = c.tests.map((x, i) => (i === at ? Math.max(x, gone) : x));
    if (won) c.total.deal = Math.max(c.total.deal, n);
    if (won || gone) give(won ? `通過盟約試煉 ${tier.name}：${n} 點` : `盟約試煉 ${tier.name}：守住 ${gone} 波`, first ? `首次通關：${tier.gift}` : won ? `每一點 ${TRIAL.deal} 霧晶` : better ? '新紀錄' : `最遠守住 ${c.tests[at]} 波`, payOf(run.hard, gone), true);
  }
  if (run.phase !== 'won' || !run.mode) return news;
  const { kind, id } = run.mode;
  if (kind === 'trial') {
    const first = !c.trials.includes(id);
    if (first) c.trials = [...c.trials, id];
    give(`通過試煉「${TRIALS[id].name}」`, first ? `得到${TRIALS[id].gift}` : '又過了一次', first ? TRIAL.first : TRIAL.again);
  } else if (kind === 'deal') {
    const n = pointsOf(run.rules);
    c.total.deal = Math.max(c.total.deal, n);
    give(`契約完成：${n} 點`, `每一點 ${TRIAL.deal} 霧晶`, n * TRIAL.deal);
  } else if (kind === 'pal') {
    const p = c.pals[id] ?? [0, 0, 0, 0];
    give(`${UNITS[id].name}的試煉過關`, p[3] ? '又過了一次' : '他會在營地跟你說話了', p[3] ? 0 : TRIAL.pal);
    c.pals = { ...c.pals, [id]: [p[0], p[1], p[2], 1] };
  } else if (kind === 'boss') {
    const was = c.boss[id], sec = Math.round(f.t);
    const better = !was || f.hearts < was.lost || (f.hearts === was.lost && sec < was.sec);
    c.boss = { ...c.boss, [id]: { n: (was?.n ?? 0) + 1, sec: better ? sec : was.sec, lost: better ? f.hearts : was.lost } };
    if (better) give(`${BOSSES[id].name}：新紀錄`, `${sec} 秒，扣 ${f.hearts} 顆心`);
  }
  return news;
}

