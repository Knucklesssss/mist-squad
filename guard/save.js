// 續玩：把打到一半的一輪存起來。只存「買東西的時候」，打架是算得出來的，不用存。不碰畫面，Node 也能跑。
// fighting：已經按了開打，讀回來要重打同一波（結果一定一樣）；paid：這一波的霧晶已經給過了
import { COLS, ELITES, FOES, BOSSES, ITEMS, PACTS, REGIONS, RELICS, ROWS, SIDES, STOPS, T, UNITS, WHEN, fieldMax, renamed, spotAt } from './sim.js';
import { TALENTS } from './camp.js';

export const VERSION = 1; // 規則大改、舊的一輪讀不回來的時候加 1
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
// 後來才加的欄位：舊的一輪沒有，就用這裡的
const LATER = { stop: 'recruit', stops: ['recruit', 'forge', 'supply'], ore: 0, boosts: [], flag: null, vow: null, vows: [], items: [], scout: 0, heals: 0 };
const SAVED = [...Object.keys(LATER), 'talents', 'goods', 'pool', 'level', 'upAt', 'cores', 'free', 'no', 'hearts', 'gold', 'units', 'offers', 'gifts', 'waves', 'foxed', 'uid', 'relics', 'stats', 'dust', 'key'];
export const pack = (run, ms, more) => JSON.stringify({ v: VERSION, seed: run.rng.at(), ms: Math.round(ms), run: Object.fromEntries(SAVED.map(k => [k, run[k]])), ...more });

const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
const num = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
const all = (v, ok, max = 999) => Array.isArray(v) && v.length <= max && v.every(ok);
const unit = id => own(UNITS, id);
function fine(r) { // 每一格都要看得懂；有一格不對，就當作沒有這一輪
  if (!int(r.no, 1, 9999) || !int(r.hearts, 1, T.hearts) || !num(r.gold, 0, 99999) || !int(r.level, 1, T.pool.length) || !int(r.cores, 0, 999) || !int(r.uid, 1, 999999) || !int(r.foxed, 0, T.fox) || !num(r.upAt, -9, 9999) || !int(r.dust, 0, 99999) || !num(r.key, 0, 1e15)) return false;
  const side = id => own(SIDES, id);
  if (!own(STOPS, r.stop) || !all(r.stops, id => own(STOPS, id), 4) || !int(r.ore, 0, 9999) || !int(r.scout, 0, 9999) || !int(r.heals, 0, T.supply.heals)) return false;
  if (!all(r.boosts, id => own(PACTS, id), 9) || !(r.flag === null || own(PACTS, r.flag)) || !(r.vow === null || side(r.vow)) || !all(r.vows, side, 3) || !all(r.items, id => own(ITEMS, id), 3)) return false;
  if (!all(r.talents, id => own(TALENTS, id)) || !all(r.goods, id => own(RELICS, id)) || !all(r.relics, id => own(RELICS, id))) return false;
  if (!all(r.pool, unit) || !T.pool.every((n, i) => r.pool.filter(id => UNITS[id].tier === i + 1).length === n)) return false;
  if (!Array.isArray(r.offers) || r.offers.length !== T.offers || !r.offers.every(o => o === null || unit(o?.id))) return false;
  if (!all(r.gifts, g => all(g, unit, 3) && g.length > 0)) return false;
  if (!r.stats || typeof r.stats !== 'object' || !['stars', 'rolls', 'bought', 'perfect', 'leaks', 'shines', 'fused', 'elites', 'bosses'].every(k => int(r.stats[k], 0, 999999))) return false;
  const group = g => g && (own(FOES, g.id) || own(BOSSES, g.id)) && int(g.route, 0, 1) && int(g.n, 1, 99) && num(g.from, 0, 99) && num(g.gap, 0, 99) && (g.elite === undefined || own(ELITES, g.elite));
  if (!all(r.waves, w => w && (w.boss === null || own(BOSSES, w.boss)) && all(w.groups, group, 9) && w.groups.length > 0, 9999) || r.waves.length < Math.max(T.waves, r.no)) return false;
  const seats = new Set();
  const good = u => {
    if (!u || !unit(u.id) || !int(u.uid, 1, r.uid - 1) || !int(u.star, 1, 3) || ![u.dAtk, u.dHp, u.dig ?? 0].every(n => num(n, 0, 1e6)) || [u.shine, u.forged].some(x => x !== undefined && typeof x !== 'boolean') || (u.when !== undefined && !own(WHEN, u.when)) || (u.alt !== undefined && !own(REGIONS, u.alt))) return false;
    const at = u.cell == null ? `s${u.seat}` : `c${u.cell}`;
    if (seats.has(at) || seats.has(`u${u.uid}`)) return false;
    seats.add(at).add(`u${u.uid}`);
    return u.cell == null ? int(u.seat, 0, T.bench - 1) : int(u.cell, 0, COLS * ROWS - 1) && spotAt(u.cell, r.no) === UNITS[u.id].spot;
  };
  return all(r.units, good, 99) && r.units.filter(u => u.cell != null).length <= fieldMax(r.no);
}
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
    for (const u of [...run.units, ...run.offers]) if (u) u.id = renamed(u.id);
    if (!fine(run)) return null;
  } catch {
    return null;
  }
  Object.assign(run, { rng: dice(s.seed), free: run.free === true, wave: run.waves[run.no - 1], phase: 'shop', treasure: null });
  return { run, ms: num(s.ms, 0, 1e12) ? s.ms : 0, fighting: s.fighting === true, paid: s.paid === true };
}
