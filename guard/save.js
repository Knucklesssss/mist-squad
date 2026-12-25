// 續玩：把打到一半的一輪存起來。只存「買東西的時候」，打架是算得出來的，不用存。不碰畫面，Node 也能跑。
// fighting：已經按了開打，讀回來要重打同一波（結果一定一樣）；paid：這一波的霧晶已經給過了
import { AIMS, COLS, ELITES, FOES, BOSSES, HARD, ITEMS, MAPS, MISTS, PACTS, REGIONS, RELICS, ROWS, RULES, SIDES, STOPS, T, UNITS, WHEN, banWhy, canStand, dice, fieldMax, mapOf, renamed, trainOf, wayOf } from './sim.js?v=6257fa20';
import { TALENTS } from './camp.js?v=6257fa20';
export { dice };

export const VERSION = 1; // 規則大改、舊的一輪讀不回來的時候加 1
// 後來才加的欄位：舊的一輪沒有，就用這裡的
const LATER = { stop: 'recruit', stops: ['recruit', 'forge', 'supply'], ore: 0, boosts: [], prize: false, out: [], flag: null, vow: null, vows: [], items: [], scout: 0, heals: 0, asks: [], aimed: false, mist: null, rules: [], mode: null, gratis: false, buys: 0, traded: false, luck: 0, track: [], picks: [], must: [], ban: null, hard: [], crew: 0, rolled: 0, bonded: [], reopened: false, perm: {}, big: null, bond: null, ways: {}, bets: 0 };
const SAVED = [...Object.keys(LATER), 'talents', 'goods', 'pool', 'cores', 'free', 'no', 'hearts', 'gold', 'units', 'offers', 'gifts', 'waves', 'foxed', 'uid', 'relics', 'stats', 'dust', 'key'];
export const pack = (run, ms, more) => JSON.stringify({ v: VERSION, seed: run.rng.at(), ms: Math.round(ms), run: Object.fromEntries(SAVED.map(k => [k, run[k]])), ...more });

const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
const num = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
const all = (v, ok, max = 999) => Array.isArray(v) && v.length <= max && v.every(ok);
const unit = id => own(UNITS, id);
function fine(r) { // 每一格都要看得懂；有一格不對，就當作沒有這一輪
  if (!int(r.no, 1, 9999) || !int(r.hearts, 1, T.hearts) || !num(r.gold, 0, 99999) || !int(r.cores, 0, 999) || !int(r.uid, 1, 999999) || !int(r.foxed, 0, T.fox) || !int(r.dust, 0, 99999) || !num(r.key, 0, 1e15)) return false;
  const side = id => own(SIDES, id);
  if (!own(STOPS, r.stop) || !all(r.stops, id => own(STOPS, id), 4) || !int(r.ore, 0, 9999) || !int(r.scout, 0, 9999) || !int(r.heals, 0, T.supply.heals)) return false;
  if (!all(r.boosts, id => own(PACTS, id), 99) || typeof r.prize !== 'boolean' || !all(r.out, id => own(RELICS, id)) || !(r.flag === null || own(PACTS, r.flag)) || !(r.vow === null || side(r.vow)) || !all(r.vows, side, 3) || !all(r.items, id => own(ITEMS, id), 3)) return false;
  if (!all(r.talents, id => own(TALENTS, id)) || !all(r.goods, id => own(RELICS, id)) || !all(r.relics, id => own(RELICS, id))) return false;
  if (!int(r.free, 0, 9) || !int(r.buys, 0, 999) || !int(r.luck, 0, 9999) || !all(r.track, n => int(n, 0, T.hearts), 9999)) return false;
  if (!(r.mist === null || own(MISTS, r.mist)) || !all(r.rules, id => own(RULES, id), 9) || !all(r.asks, ask, 9) || !fineMode(r.mode)) return false;
  if (!all(r.pool, unit, 60) || !r.pool.length || new Set(r.pool).size !== r.pool.length || !all(r.picks, id => r.pool.includes(id), T.deck.core) || !all(r.must, id => r.picks.includes(id), T.deck.core * 2)) return false;
  if (!all(r.hard, id => own(HARD, id), 9) || new Set(r.hard).size !== r.hard.length || !(r.ban === null || (typeof r.ban === 'string' && !banWhy(r.ban, r.hard))) || !int(r.crew, 0, 1) || !int(r.rolled, 0, 9999) || !all(r.bonded, id => r.picks.includes(id), T.deck.core) || typeof r.reopened !== 'boolean' || !int(r.bets, 0, 99999)) return false;
  const table = (v, ok) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.entries(v).every(ok);
  if (!table(r.perm, ([id, n]) => own(T.perm, id) && T.perm[id].n && int(n, 0, T.perm[id].max)) || !(r.big === null || own(T.big, r.big)) || (r.big === 'pact' ? !own(REGIONS, r.bond) : r.bond !== null) || !table(r.ways, ([id, five]) => Number.isInteger(five) && wayOf({ id, five }))) return false;
  if (!Array.isArray(r.offers) || r.offers.length !== T.offers || !r.offers.every(o => o === null || unit(o?.id))) return false;
  if (!all(r.gifts, g => all(g, unit, 3) && g.length > 0)) return false;
  if (!r.stats || typeof r.stats !== 'object' || !['stars', 'rolls', 'bought', 'perfect', 'leaks', 'shines', 'fused', 'elites', 'bosses'].every(k => int(r.stats[k], 0, 999999))) return false;
  const group = map => g => g && (own(FOES, g.id) || own(BOSSES, g.id)) && int(g.route, 0, map.routes.length - 1) && int(g.n, 1, 99) && num(g.from, 0, 99) && num(g.gap, 0, 99) && (g.elite === undefined || own(ELITES, g.elite)) && (g.twin === undefined || own(BOSSES, g.twin)) && (g.bet === undefined || int(g.bet, 1, T.bet.hp.length)) && [g.hunt, g.hard].every(yes);
  const yes = x => x === undefined || typeof x === 'boolean';
  if (!all(r.waves, (w, i) => w && (w.map === undefined || MAPS.some(m => m.id === w.map)) && (w.boss === null || own(BOSSES, w.boss)) && all(w.groups, group(mapOf(w, i + 1)), 12) && w.groups.length > 0 && yes(w.hard) && (w.zone === undefined || all(w.zone, c => int(c, 0, COLS * ROWS - 1), 9)), 9999) || r.waves.length < Math.max(T.waves, r.no)) return false;
  const seats = new Set();
  const good = u => {
    if (!u || !unit(u.id) || !int(u.uid, 1, r.uid - 1) || !int(u.star, 1, 3) || ![u.dAtk, u.dHp, u.dig ?? 0].every(n => num(n, 0, 1e6)) || [u.shine, u.forged].some(x => x !== undefined && typeof x !== 'boolean') || (u.when !== undefined && !own(WHEN, u.when)) || (u.alt !== undefined && !own(REGIONS, u.alt)) || (u.five !== undefined && !wayOf(u)) || (u.aim !== undefined && !own(AIMS, u.aim)) || (u.xp !== undefined && !int(u.xp, 0, (trainOf(u)?.need ?? 99) - 1))) return false;
    const at = u.cell == null ? `s${u.seat}` : `c${u.cell}`;
    if (seats.has(at) || seats.has(`u${u.uid}`)) return false;
    seats.add(at).add(`u${u.uid}`);
    return u.cell == null ? int(u.seat, 0, T.bench - 1) : int(u.cell, 0, COLS * ROWS - 1) && canStand(u, u.cell, mapOf(r.waves[r.no - 1], r.no));
  };
  return all(r.units, good, 99) && r.units.filter(u => u.cell != null).length <= fieldMax(r.no, r.rules, r.crew);
}
const ASKS = { troop: REGIONS, pack: { gold: 1, relic: 1 }, guest: UNITS, aim: AIMS, mist: MISTS };
const ask = a => a && own(ASKS, a.kind) && all(a.list, id => own(ASKS[a.kind], id), 9) && a.list.length > 0 && (a.uid === undefined || int(a.uid, 1, 999999));
const fineMode = m => m === null || (m && ['daily', 'duel', 'trial', 'deal', 'pact', 'pal', 'boss'].includes(m.kind) && (m.kind !== 'pact' || ['1', '2', '3'].includes(m.id)) && (m.id === undefined || (typeof m.id === 'string' && m.id.length < 20)) && (m.kind !== 'pal' || unit(m.id)) && (m.kind !== 'boss' || own(BOSSES, m.id)) && (m.seed === undefined || Number.isInteger(m.seed)) && (m.last === undefined || int(m.last, 1, 99)) && (m.rival === undefined || all(m.rival, n => int(n, 0, T.hearts))));
// 讀回來：{ run, ms, fighting, paid }；沒有、壞掉、版本不對都回傳 null
export function unpack(text) {
  let s = null;
  try {
    s = JSON.parse(text);
  } catch { /* 壞掉的存檔：當作沒有 */ }
  if (!s || typeof s !== 'object' || s.v !== VERSION || !int(s.seed, -(2 ** 31), 2 ** 31 - 1) || !s.run || typeof s.run !== 'object') return null;
  const run = Object.fromEntries(SAVED.map(k => [k, s.run[k] === undefined ? structuredClone(LATER[k]) : s.run[k]]));
  try {
    run.pool = run.pool.map(renamed); // 舊存檔：夥伴改過名字
    run.gifts = run.gifts.map(g => g.map(renamed));
    for (const k of ['picks', 'must']) run[k] = run[k].map(renamed);
    for (const u of [...run.units, ...run.offers]) if (u) u.id = renamed(u.id);
    run.free = run.free === true ? 1 : run.free || 0; // 以前只記有沒有免費，現在記幾次
    if (!fine(run)) return null;
  } catch {
    return null;
  }
  Object.assign(run, { rng: dice(s.seed), wave: run.waves[run.no - 1], phase: 'shop', treasure: null });
  return { run, ms: num(s.ms, 0, 1e12) ? s.ms : 0, fighting: s.fighting === true, paid: s.paid === true };
}
