// 守路試玩版的畫面、操作和聲音。規則在 sim.js，主頁的其他頁面在 pages.js，停靠站在 stops.js。圖和共用程式借用 ../squad/js/，刪掉 squad 之前要先搬過來。存檔有三份：營地（camp.js）、打到一半的一輪（save.js）、設定；不碰正式版的存檔。
import { AIMS, BOSSES, COLS, CUT, DT, MOVES, targets, actAs, foresee, guest, pactsOf, roams, trainOf, wayOf, ELITES, FIVE, FOES, KINDS, LASTING, betOf, betsOf, raise, relicsLeft, roomFor, MAPS, MISTS, ITEMS, NEW, PACTS, REGIONS, RELICS, ROWS, RULES, HARD, SHAPES, SOAKS, STOPS, T, TIMED, UNITS, WHEN, betterPlan, banName, blockOf, bonuses, buy, canFight, canReopen, canRoll, canTake, cellAt, createFight, createRun, cutOf, fieldMax, finish, foeName, foeNow, fuse, goOn, drawMaps, isPath, isTwin, keep, lvOf, mapNow, mapOf, move, needOf, nextWave, onBench, onField, optOf, plan, palHere, peekRoll, posOf, powerOf, prepare, priceOf, prizeName, rangeOf, reach, regret, reopen, rollsLeft, statOf, relicText, reroll, resolve, rise, rollCost, seenTo, sell, shine, spotAt, step, takeGift, takeRelic, tierName, tierOf, topUnit, twinOf, ultOf, mistDue, lastOf, canStand, RARITY, rarityOf, typeOf, xy, treatOf, giftOf } from './sim.js?v=6257fa20';
import { relicIcon } from './relics.js?v=6257fa20';
import * as home from './camp.js?v=6257fa20';
import { dice, pack, unpack } from './save.js?v=6257fa20';
import { modeName, payOf, reach as passedOf, record } from './board.js?v=6257fa20';
import { makePages } from './pages.js?v=6257fa20';

import { makeBoard } from './challenge.js?v=6257fa20';
import { makePrep } from './prep.js?v=6257fa20';
import { makeStops } from './stops.js?v=6257fa20';
import { CHAR_IDS, isBoss } from '../squad/js/art/index.js';
import { drawHero, warm } from '../squad/js/render/figure.js';
import { button, el, put } from '../squad/js/ui/dom.js';
import { blit, burst, fog, number, smoke, terrain } from './look.js?v=6257fa20';
import { blaze, fireLine, flame } from './fire.js?v=6257fa20';
import { SQUASH, bee, drawMob, mobBox, shadow, soul, warmMobs, wrap } from './mobs.js?v=6257fa20';
import './pals.js?v=6257fa20';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
let out = canvas.getContext('2d'); // 用 let 的這幾個，夥伴示範的小視窗會換成自己的一份（下面的 scene）
const low = document.createElement('canvas');
const ctx = low.getContext('2d'); // 戰場：一格一個像素，最後整張放大
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = 'system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif';
const H = 540;
const UI = 4 / 3; // 介面用「高 720」來排，戰場一格＝介面 4/3 px
const CAM = 70; // 買東西時鏡頭往下移，讓出商店的位置
const [TW, TH, TOP, RISE] = [72, 53, 152, 12]; // 一格多大、地圖從哪一列開始、高台多高
const debug = new URLSearchParams(location.search).has('debug');

let run = null;
let now = 0;
let view = { w: 960, z: 1, css: 1, x: 0, y: 0, cw: 960 }; // x、y、cw：看得到的從哪裡開始、多寬
let camY = CAM;
let fight = null; // 正在打的這一波
let looks = new Map(); // 打架時每個人的動作時間
let acc = 0;
let shakeUntil = 0;
let shakeSize = 0;
let flash = null;
let banner = null;
let busy = false;
let [calls, calledAt] = [0, -1e9]; // 上一個大招的名字寫在第幾行、什麼時候
let map = MAPS[0];
let fresh = false; // 剛換地圖，還沒調整過位置
let selected = 0; // 點選的夥伴 uid
let hover = 0;
let spy = 0; // 打架時游標指著哪一隻怪
const mouse = [0, 0]; // 游標在戰場的哪裡
let paid = false; // 這一波的霧晶給過了沒：打完還沒按下一波就關掉網頁，再打開不會多給
let endAt = 0; // 打完之後，什麼時候跳出結果
let drag = null;
let learned = {};
let fx = [];
let texts = [];
let nums = []; // 傷害和補血的數字
const heard = {};
let pops = new Map();
const rnd = (a, b) => a + Math.random() * (b - a);
const hero = id => CHAR_IDS.includes(id);
const spot = c => spotAt(c, map);
const onPath = (x, y) => isPath(x, y, map);
const has = id => Boolean(run?.relics.includes(id));
const pactsNow = () => (fight ? fight.perks : bonuses(run.units, optOf(run))); // 盟約現在湊到哪
const trick = () => map.trick?.name;
const lazy = (get, got) => { let on = null; return () => (on ??= get().then(got, () => { setTimeout(() => (on = null), 1e4); })); }; // 要看的時候才載。沒抓到就先不說話，過一會再試
let voice = null; // 聲音：瀏覽器本來就要等第一次點擊才准出聲，所以畫面出來後再載
const needSound = lazy(() => import('./sound.js?v=6257fa20'), m => { voice = m; m.turn(set); });
const unlock = () => (voice ? voice.unlock() : needSound().then(() => voice?.unlock()));
let tales = null; // 夥伴檔案的字
const needTales = lazy(() => import('./tales.js?v=6257fa20'), m => { tales = m.TALES; });
let demo = null; // 夥伴示範的小視窗
const needDemo = lazy(() => import('./demo.js?v=6257fa20'), m => { demo = m.makeDemo({ el, button, play, film, reel, calm }); });

// 營地存檔 --------------------------------------------------------------

const CAMP = 'mist-guard-camp';
let saved = home.parse(null);
function readCamp() { // 瀏覽器不給存就用這一次開著的
  try {
    saved = home.parse(localStorage.getItem(CAMP));
    saved.total.best = Math.max(saved.total.best, Math.floor(Number(localStorage.getItem('mist-guard-best'))) || 0); // 舊版另外記的最遠紀錄
  } catch { /* 無痕模式之類的 */ }
}
function change(fn) { // 改之前先讀一次：開兩個分頁也不會互相蓋掉
  readCamp();
  const ok = fn(saved);
  try {
    if (ok) localStorage.setItem(CAMP, JSON.stringify(saved));
  } catch { /* 同上 */ }
  return ok;
}
readCamp();
// 打到一半的一輪：每買一樣東西就存一次。瀏覽器不給存就算了
const RUN = 'mist-guard-run';
function store(str = pack(run, now - run.began, {})) {
  try {
    localStorage.setItem(RUN, str);
  } catch { /* 同上 */ }
}
function drop() {
  try {
    localStorage.removeItem(RUN);
  } catch { /* 同上 */ }
}
function kept() {
  try {
    return unpack(localStorage.getItem(RUN));
  } catch {
    return null;
  }
}
// 設定
const SET = 'mist-guard-set';
const set = { music: 100, sound: 100, speed: 1 }; // 音量 0～100
try {
  const old = JSON.parse(localStorage.getItem(SET)) ?? {};
  for (const k of ['music', 'sound']) {
    if (typeof old[k] === 'boolean') set[k] = old[k] ? 100 : 0; // 以前只有開和關
    else if (Number.isFinite(old[k])) set[k] = Math.max(0, Math.min(100, old[k]));
  }
  if ([1, 2, 4].includes(old.speed)) set.speed = old.speed;
} catch { /* 沒有就用預設 */ }
function setTo(more) {
  Object.assign(set, more);
  voice?.turn(set);
  put($('fast'), `速度 ×${set.speed}`);
  try {
    localStorage.setItem(SET, JSON.stringify(set));
  } catch { /* 同上 */ }
}

// 小工具 ----------------------------------------------------------------

function play(name, opts, gap = 70) {
  if (view.demo || now - (heard[name] ?? -1e9) < gap) return; // 示範不出聲
  heard[name] = now;
  voice?.sound(name, opts);
}
const add = (dur, draw, wait = 0, floor = false) => fx.push({ t0: now + wait, dur, draw, floor }); // floor：畫在地上，人和怪的下面
const shake = (ms, size = 2) => {
  if (now > shakeUntil) shakeSize = 0;
  shakeUntil = Math.max(shakeUntil, now + ms);
  shakeSize = Math.max(shakeSize, size);
};
const flare = (color, a, dur) => (flash = { t0: now, color, a, dur });
const text = (str, x, y, color, size = 14, dur = 900, rise = 24) => texts.push({ str, x, y, color, size, dur, rise, t0: now });
const say = (title, sub, color, dur = 1200) => (banner = { title, sub, color, dur, t0: now });

const oval = (x, y, r, k = 1) => {
  const p = new Path2D();
  p.ellipse(x, y, Math.max(0, r), Math.max(0, r * k), 0, 0, Math.PI * 2);
  return p;
};
function stroke(p, color, width) {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke(p);
}
const fill = (p, color) => {
  ctx.fillStyle = color;
  ctx.fill(p);
};
const ball = (x, y, r, color) => fill(oval(x, y, r), color);
function bits(x, y, r, n, k, color, size = 4) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + n;
    const q = Math.max(1, Math.round(size * (1 - k)));
    ctx.fillRect(Math.round(x + Math.cos(a) * r * Math.sqrt(k)), Math.round(y + Math.sin(a) * r * Math.sqrt(k)), q, q);
  }
}
const ring = (x, y, r, color, dur = 340, width = 4, k0 = 0.35) => add(dur, k => {
  ctx.globalAlpha = 1 - k;
  stroke(oval(x, y, r * (0.3 + 0.7 * Math.sqrt(k)), k0), color, width * (1 - k * 0.6));
});
function cloud(x, y, s = 1) {
  const puffs = [[-7, 1, 6], [7, 1, 6], [0, -3, 8]];
  for (const [dx, dy, r] of puffs) ball(x + dx * s, y + dy * s, r * s + 1.5, '#6a7fd0');
  for (const [dx, dy, r] of puffs) ball(x + dx * s, y + dy * s, r * s, '#eef6ff');
}
function jaws(x, y, r, k) {
  const gap = r * 0.9 * (1 - Math.min(1, k * 2.6));
  ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
  for (const d of [-1, 1]) {
    const p = new Path2D();
    p.moveTo(x - r, y + d * (gap + r * 0.72));
    p.quadraticCurveTo(x, y + d * (gap + r * 1.25), x + r, y + d * (gap + r * 0.72));
    for (let i = 0; i <= 12; i++) p.lineTo(x + r - (i / 12) * r * 2, y + d * (gap + (i % 2 ? 0 : r * 0.42)));
    p.closePath();
    stroke(p, '#1f3560', 4);
    fill(p, '#ffffff');
  }
}
function lightning(x, y) {
  const p = new Path2D();
  p.moveTo(x + rnd(-10, 10), -10);
  for (let i = 1; i < 7; i++) p.lineTo(x + rnd(-10, 10), ((y + 10) * i) / 7 - 10);
  p.lineTo(x, y);
  add(240, k => {
    ctx.globalAlpha = 1 - k;
    stroke(p, '#7fb8ff', 8);
    stroke(p, '#fffbe0', 3);
    ball(x, y, 16 * (1 - k), '#fffbe0');
  });
}


// 地圖 ------------------------------------------------------------------

const left = () => Math.round((view.w - COLS * TW) / 2);
const footOf = (x, y, up) => [left() + (x + 0.5) * TW, TOP + (y + 1) * TH - 14 - (up ? RISE : 0)];
const cellFoot = c => footOf(...xy(c), spot(c) === 'high');
const PAINT = { // 小地圖用的顏色
  nemora: { path: '#c8a56c', side: '#4c7a44' },
  serusha: { path: '#f3dda6', side: '#8c5238' },
  bythos: { path: '#cfe2f0', side: '#3f94a8' },
  shamayim: { path: '#fff1d2', side: '#a2b3e4' },
  tartaro: { path: '#e4bcae', side: '#6c5478' },
};
const boards = new Map();
function board({ id, look, rows }) { // 整張地形，一張地圖、一種畫面寬度只畫一次
  if (boards.w !== view.w) boards.clear();
  boards.w = view.w;
  if (!boards.has(id)) boards.set(id, terrain(look, view.w, H + CAM, 118, rows, { left: left(), top: TOP, tw: TW, th: TH }));
  return boards.get(id);
}
function poly(points, color) {
  const p = new Path2D();
  for (const [x, y] of points) p.lineTo(x, y);
  p.closePath();
  stroke(p, '#22123a', 4);
  fill(p, color);
}
function tentOn(g, x, y, id) { // 戰場和商店的預覽都用它
  const [cloth, door, flag, stars] = home.TENTS[id].paint;
  for (const [points, color] of [[[[-32, 0], [-2, -44], [28, 0]], cloth], [[[-12, 0], [-2, -30], [8, 0]], door], [[[-2, -44], [-2, -60], [14, -54]], flag]]) {
    const p = new Path2D();
    for (const [a, b] of points) p.lineTo(x + a, y + b);
    p.closePath();
    Object.assign(g, { lineCap: 'round', lineJoin: 'round', lineWidth: 4, strokeStyle: '#22123a', fillStyle: color });
    g.stroke(p);
    g.fill(p);
  }
  if (!stars) return;
  g.fillStyle = stars;
  for (const [a, b] of [[-21, -8], [-15, -19], [-6, -34], [2, -33], [10, -20], [17, -8]]) g.fillRect(x + a, y + b, 3, 3);
}
function fireOn(g, x, y, [out, core], t = 0.3) { // 營火
  g.lineCap = 'round';
  for (const [a, b] of [[-10, 9], [9, -10]]) {
    g.strokeStyle = '#22123a'; g.lineWidth = 8; g.stroke(new Path2D(`M${x + a} ${y}L${x + b} ${y - 5}`));
    g.strokeStyle = '#8a5a34'; g.lineWidth = 4; g.stroke(new Path2D(`M${x + a} ${y}L${x + b} ${y - 5}`));
  }
  const lick = (h, w, color, edge) => {
    const d = Math.sin(t * 9) * 3, p = new Path2D(`M${x - w} ${y - 5}Q${x - w - 1} ${y - h * 0.5} ${x + d} ${y - h}Q${x + w + 1} ${y - h * 0.5} ${x + w} ${y - 5}Q${x} ${y + 1} ${x - w} ${y - 5}Z`);
    if (edge) { g.strokeStyle = '#22123a'; g.lineWidth = 4; g.stroke(p); }
    g.fillStyle = color;
    g.fill(p);
  };
  lick(29 + Math.sin(t * 7) * 2, 9, out, true);
  lick(17 + Math.sin(t * 8 + 1) * 2, 5, core);
}
function flagOn(g, x, y, [cloth, mark], t = 0.6) { // 旗幟：mark 是上面的圖
  g.fillStyle = '#22123a'; g.fillRect(x - 3, y - 66, 7, 68);
  g.fillStyle = '#d9a868'; g.fillRect(x - 1, y - 64, 3, 65);
  const w = Math.sin(t * 3) * 3, p = new Path2D(`M${x + 2} ${y - 63}Q${x + 18} ${y - 68 + w} ${x + 33} ${y - 61 + w}L${x + 31} ${y - 38 + w}Q${x + 17} ${y - 45 + w} ${x + 2} ${y - 39}Z`);
  Object.assign(g, { lineJoin: 'round', lineWidth: 4, strokeStyle: '#22123a', fillStyle: cloth });
  g.stroke(p);
  g.fill(p);
  const [a, b] = [x + 17, y - 52 + w];
  g.fillStyle = '#fff6dc';
  if (mark === 'star') g.fill(new Path2D(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 3.4 : 8, q = -1.571 + i * 0.6283; return `${i ? 'L' : 'M'}${a + Math.cos(q) * r} ${b + Math.sin(q) * r}`; }).join('') + 'Z'));
  if (mark === 'moon') g.fill(new Path2D(`M${a + 4} ${b - 7}A8 8 0 1 0 ${a + 4} ${b + 7}A9 9 0 0 1 ${a + 4} ${b - 7}Z`));
  if (mark === 'flame') g.fill(new Path2D(`M${a} ${b - 9}Q${a + 9} ${b} ${a + 4} ${b + 7}Q${a} ${b + 9} ${a - 4} ${b + 7}Q${a - 9} ${b + 2} ${a} ${b - 9}Z`));
}
const wearing = kind => home.LOOKS[kind].items[saved.wear[kind]].paint; // 現在用的外觀
function camp(t) { // 要保護的營地：帳篷、營火、旗子
  const [x, y] = run || fight ? footOf(0, 2) : footOf(9.3, 4.7); // 主頁左邊被選單蓋住，營地搬到右下角
  fill(oval(x, y + 2, 34, 0.28), 'rgba(16, 10, 34, .3)');
  flagOn(ctx, x - 44, y - 2, wearing('flag'), t);
  tentOn(ctx, x, y, saved.tent);
  fireOn(ctx, x + 34, y + 4, wearing('fire'), t);
}
function mist(t) { // 霧的入口
  for (const [i, { path: [[x, y]] }] of map.routes.entries()) {
    const [cx, cy] = footOf(x, y);
    blit(ctx, fog((Math.floor(t * 5) + i * 5) % 16), cx + 14, cy + 6);
  }
}
function arrow(route, k, color, alpha) { // 路上的一個箭頭，指著營地
  const [ax, ay] = posOf(map, route, k), [bx, by] = posOf(map, route, k + 0.1), [x, y] = footOf(ax, ay);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.translate(x, y - 11);
  ctx.rotate(Math.atan2((by - ay) * TH, (bx - ax) * TW));
  const p = new Path2D('M-6 -8L5 0L-6 8');
  stroke(p, '#22123a', 8);
  stroke(p, color, 4);
  ctx.restore();
}
function arrows(t) { // 這一波會走的路
  for (const route of new Set(run.wave.groups.map(g => g.route))) {
    const end = map.routes[route].path.length - 2;
    for (let i = 0; i < 6; i++) {
      const k = ((t * 0.55 + i * (end / 6)) % end) + 0.3;
      arrow(route, k, '#ff7ab8', 0.85 * Math.min(1, k, (end + 0.3 - k) * 2));
    }
  }
}
// 地圖的機關 ---------------------------------------------------------------
function sands(t) { // 流沙：慢慢轉的漩渦
  for (const { path, at } of map.routes) at.forEach((ch, i) => {
    if (ch !== '~') return;
    const [x, y] = footOf(...path[i]);
    for (let k = 0; k < 3; k++) {
      const q = 1 - ((t * 0.35 + k / 3) % 1);
      ctx.globalAlpha = 0.75 * Math.min(1, (1 - q) * 4);
      stroke(oval(x, y - 12, 31 * q, 0.55), k % 2 ? '#a8702e' : '#c08a44', 2.5);
    }
    ctx.globalAlpha = 1;
  });
}
function currents(t) { // 水流：平常細細地流，沖的時候又快又粗。快沖了先亮出方向
  const rush = fight?.rush > 0;
  if (fight && !rush && fight.surge < T.surge.warn) map.routes.forEach(({ path }, r) => { for (let i = 1; i < path.length - 2; i++) arrow(r, i, '#9fe8ff', 0.55 + 0.45 * Math.sin(t * 9 - i * 0.9)); });
  for (const { path } of map.routes) for (let i = 0; i < (rush ? 22 : 9); i++) {
    const end = path.length - 1.6;
    const k = (i * 1.37 + t * (rush ? 9 : 0.8)) % end;
    const [ax, ay] = path[Math.floor(k)];
    const [bx, by] = path[Math.floor(k) + 1];
    const q = k % 1;
    const [x, y] = footOf(ax + (bx - ax) * q, ay + (by - ay) * q);
    const len = rush ? 26 : 10;
    const side = ((i * 7) % 5) * 7 - 26;
    const down = by !== ay;
    ctx.globalAlpha = rush ? 0.95 : 0.6;
    const p = new Path2D(down ? `M${x + side + 14} ${y - 12}v${-len * Math.sign(by - ay)}` : `M${x} ${y + side + 2}h${len}`);
    if (rush) stroke(p, '#3f7fd0', 6);
    stroke(p, rush ? '#ffffff' : '#7fb0ea', rush ? 3 : 2);
  }
  ctx.globalAlpha = 1;
}
const cutNow = () => (fight ? fight.cut : run && run.phase === 'shop' ? cutOf(run.wave, run.no) : null);
function bridges() {
  const cut = cutNow();
  map.routes.forEach(({ path, bridge: [a, b] }, i) => {
    const y = TOP + path[a][1] * TH;
    const x = left() + path[b][0] * TW;
    const n = ((path[a][0] - path[b][0] + 1) * TW) / 12;
    const gone = fight?.broken && cut?.route === i;
    const weak = cut?.route === i && !gone;
    for (let k = 0; k < n; k++) {
      if (gone && k > 0 && k < n - 1) continue;
      const drop = gone ? 9 : weak ? [0, 2, 0, 3, 1][k % 5] : 0;
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(x + k * 12, y + 5 + drop, 11, TH - 8);
      ctx.fillStyle = weak && k % 4 === 1 ? '#8f5a34' : k % 2 ? '#c08a54' : '#b27a46';
      ctx.fillRect(x + k * 12 + 1, y + 6 + drop, 9, TH - 11);
      if (weak && k % 3 === 0) stroke(new Path2D(`M${x + k * 12 + 3} ${y + 10 + drop}l4 9l-4 8l3 10`), '#3a2016', 2);
    }
    if (!gone) for (const d of [5, TH - 3]) {
      ctx.fillStyle = '#fff1d2';
      ctx.fillRect(x - 3, y + d, n * 12 + 6, 3);
    }
    if (weak) later.push(() => label('這座橋會斷', x + n * 6, y + (path[a][1] ? -4 : TH + 14) - camY, '#ff8a94', 14));
  });
}
// 灼燒湊成了：瑟魯沙的夥伴之間連一條火線
function fires(t) {
  const units = fight ? fight.friends.filter(u => !u.down) : onField(run);
  if (!pactsNow().serusha.level) return;
  fireLine(ctx, units.filter(u => UNITS[u.id]?.region === 'serusha').map(u => cellFoot(u.cell)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), t, Boolean(fight));
}
function lava(t) { // 岩漿：慢慢冒泡，旁邊飄火星
  for (const [n, { path, at }] of map.routes.entries()) at.forEach((ch, i) => {
    if (ch !== '^') return;
    const [x, y] = footOf(...path[i]);
    for (let k = 0; k < 4; k++) {
      const q = (t * 0.6 + k / 4 + n * 0.3) % 1, [a, b] = [x + [-20, 8, 21, -6][k], y - 12 + [-4, 8, -8, 2][k]];
      if (q < 0.7) { ball(a, b, 7 * q, '#c8483c'); ball(a, b - 1, 5.5 * q, '#ffd070'); } else stroke(oval(a, b, 26 * (q - 0.5), 0.5), '#ffe49a', 2);
      ctx.globalAlpha = 1 - q;
      ctx.fillStyle = '#ffb04a';
      ctx.fillRect(Math.round(a + Math.sin(q * 6 + k) * 6), Math.round(b - 10 - q * 46), 3, 3);
      ctx.globalAlpha = 1;
    }
  });
}
function bogs(t) { // 濕地：水面一圈一圈的，還是會漲潮
  currents(t);
  for (const { path, at } of map.routes) at.forEach((ch, i) => {
    if (ch !== 'w') return;
    const [x, y] = footOf(...path[i]);
    for (let k = 0; k < 2; k++) {
      const q = (t * 0.5 + k / 2 + i * 0.37) % 1;
      ctx.globalAlpha = 1 - q;
      stroke(oval(x + [-17, 16][k], y - [18, 6][k], 4 + 13 * q, 0.5), '#d2f4e4', 1.6);
    }
    ctx.globalAlpha = 1;
  });
}
function vents(t) { // 噴口：平常飄一點火星，快噴的時候發亮、冒煙
  const soon = fight?.hiss;
  map.vents.forEach((c, n) => {
    const [x, foot] = footOf(...xy(c)), y = foot - 16;
    if (soon) {
      ctx.globalAlpha = 0.45 + 0.3 * Math.sin(t * 14);
      fill(oval(x, y, 29, 0.58), '#ffd070');
      ctx.globalAlpha = 1;
      stroke(oval(x, y, 31, 0.58), Math.sin(t * 14) > 0 ? '#fff6d0' : '#ff7a3a', 4);
    }
    for (let i = 0; i < (soon ? 5 : 2); i++) {
      const q = (t * (soon ? 1.2 : 0.5) + i / 5 + n * 0.31) % 1, a = x + [-14, 11, -3, 18, -20][i] + Math.sin(q * 5 + i) * 4;
      if (soon) front.push(() => { ctx.globalAlpha = 0.6 * (1 - q); ball(a, y - q * 62, 5 + 9 * q, i % 2 ? '#6a5462' : '#948090'); });
      else { ctx.globalAlpha = 1 - q; ctx.fillStyle = '#ffb04a'; ctx.fillRect(Math.round(a), Math.round(y - q * 34), 3, 3); ctx.globalAlpha = 1; }
    }
  });
}
const TRICKS = { 流沙: sands, 水流: currents, 斷橋: bridges, 岩漿: lava, 濕地: bogs, 噴口: vents };
const tide = () => [fight.rush > 0 ? '沖！' : `${Math.ceil(fight.surge)} 秒後沖`, fight.rush > 0 || fight.surge < T.surge.warn];
const NOTES = { // 右上角的小牌：[現在這個機關怎麼了, 是不是就要發生了]
  流沙: () => ['怪走過去慢一半'],
  岩漿: () => ['踩到一直掉血，但跑更快'],
  水流: () => (fight ? tide() : [`每 ${T.surge.every} 秒沖一次`]),
  濕地: () => (fight ? tide() : ['怪走得慢、會淋濕，還會漲潮']),
  噴口: () => (fight ? [fight.hiss ? '要噴火了！' : `${Math.ceil(fight.vent)} 秒後噴火`, fight.hiss] : [`每 ${T.vent.every} 秒噴一次火`]),
  三條路: () => {
    const m = fight?.marks[0];
    return !run?.wave.boss ? ['Boss 會打整條路'] : m?.lane == null ? [`每 ${T.lane.every} 秒打一整條路`] : [`${Math.ceil(fight.omen)} 秒後打${map.routes[m.lane].name}`, fight.warned];
  },
  斷橋: () => {
    const cut = cutNow(), lane = i => map.routes[i].name;
    return [!cut ? '本波不會斷' : fight?.broken ? `斷了，改走${lane(1 - cut.route)}` : `${lane(cut.route)}的橋會斷`];
  },
};
function trickText() {
  $('trick').hidden = !map.trick;
  if (!map.trick) return;
  const [str, soon] = NOTES[trick()]();
  put($('trick').firstChild, trick());
  put($('trick').lastChild, str);
  $('trick').classList.toggle('hot', Boolean(soon));
}
function shade(c, color, line) { // 把一格塗亮
  const [x, y] = xy(c);
  const up = spot(c) === 'high' ? RISE : 0;
  const [px, py] = [left() + x * TW, TOP + y * TH - up];
  ctx.fillStyle = color;
  const h = up ? TH - RISE : TH; // 高台只蓋上面那一片，不蓋到牆
  ctx.fillRect(px + 2, py + 2, TW - 4, h - 4);
  if (!line) return;
  ctx.strokeStyle = line;
  ctx.lineWidth = 3;
  ctx.strokeRect(px + 3.5, py + 3.5, TW - 7, h - 7);
}

const crossed = m => [...m.routes[0].step.keys()].filter(c => spotAt(c, m) && m.routes.every(r => r.step.has(c))); // 三條路都會經過的格子
function redCells(t) { // Boss 會打的格子：開打前就看得到，快打下來的時候閃得很快
  if (!run?.wave.boss || (fight && (fight.ended || (fight.bosses.length && fight.bosses.every(o => o.out))))) return;
  const soon = fight?.warned ? fight.marks[0].cells : [], every = map.gates ? crossed(map) : [];
  for (const c of new Set([...(run.wave.zone ?? []), ...every, ...soon])) {
    const hit = soon.includes(c);
    shade(c, `rgba(255, 40, 80, ${hit ? 0.4 + 0.3 * Math.abs(Math.sin(t * 9)) : fight ? 0.2 : 0.3 + (calm ? 0 : 0.08 * Math.sin(t * 3))})`, hit ? '#ffffff' : '#ff3f6e');
  }
  if (every.length && !fight) { const [x, y] = cellFoot(every[1]); later.push(() => label('每次都會打到', x, y + 4 - camY, '#ff8a94', 14)); }
}

// 人物 ------------------------------------------------------------------

const foeLook = ({ id, elite, small }) => (elite ? { size: 1.5, king: true } : small ? { size: 0.75 } : FOES[id]?.kind === 'thick' ? { size: 1.25 } : id === 'vinemouse' || id === 'fogfly' ? { size: 0.75 } : {});
const topOf = (id, look) => (hero(id) ? 82 : mobBox(id, look).top);
const left1 = n => `${Math.ceil(n)} 秒`; // 效果還剩多久
const FLY = 20; // 會飛的怪再抬高幾格
const CROWN = relicIcon('crown');
const MARK = Object.fromEntries(['bythos', 'slow', 'root', 'dizzy', 'nap', 'bubble', 'pocket', 'scare', 'blind', 'sick', 'candy', 'tied', 'fell', 'aim', 'plate', 'guard', 'core', 'mist', 'duel', 'fist', 'door', 'wary'].map(id => [id, relicIcon(id)])); // 頭上的狀態
// 怪身上有什麼：[圖, 數字, 顏色, 說明]。頭上、上面的頭目血條、點牠看到的說明，都用這一份
function stateOf(o) {
  const sweet = o.candy > 0, hot = o.burn >= fight.hot, halt = o.dizzy > 0 && !o.nap;
  return [
    o.bare > 0 && [MARK.aim, Math.ceil(o.bare), '#ffe27a', `弱點：打牠多痛 ${(o.boss ? T.cast.more : T.hard.plate.more) * 100}%，沒有硬殼`],
    o.wary && [MARK.wary, '', '#e4c8ff', '有防備：剛被打斷過，下一次出招打不斷'],
    o.plate && !(o.bare > 0) && [MARK.plate, '', '#cfd8ff', '厚甲：牠出手之後會露出弱點'],
    o.link && [MARK.guard, '', '#9fe0ff', `護盾連著：少痛 ${T.link.n * 100}%。先停住、推開或打倒帶盾的那隻`],
    o.bearer && [MARK.guard, null, '#9fe0ff', '帶盾：旁邊的怪少痛。停住、推開、打倒牠就斷'],
    sweet && [MARK.candy, Math.ceil(o.candy), '#ffb0d0', '變成糖果：不會動，也沒有硬殼'],
    o.burn > 0 && [flame(0, hot).img, hot ? '滿' : o.burn, hot ? '#ff9ad6' : '#ffc46a', `灼燒 ${o.burn} 層：每秒掉血`],
    o.wet > 0 && [MARK.bythos, o.wet, '#8fdcff', `淋濕 ${o.wet} 層：每一層多痛 8%`],
    o.nap && [MARK.nap, Math.ceil(o.dizzy), '#cfe0ff', '睡著：不會動'],
    halt && [MARK[o.bubble ? 'bubble' : o.coin ? 'pocket' : 'dizzy'], Math.ceil(o.dizzy), '#ffe27a', o.bubble ? '關在泡泡裡：不會動' : o.coin ? '在撿錢：不會動' : '停住：不會動'],
    o.root > 0 && [MARK.root, Math.ceil(o.root), '#8df09a', '纏住：走不動'],
    o.scare > 0 && [MARK.scare, Math.ceil(o.scare), '#ffd0a0', '嚇到往回跑'],
    o.slowT > 0.2 && !sweet && [MARK.slow, Math.ceil(o.slowT), '#8df09a', `走慢 ${Math.round(o.slowK * 100)}%`],
    o.blind > 0 && [MARK.blind, Math.ceil(o.blind), '#b9a6e8', '看不見：打不中人'],
    o.sick > 0 && [MARK.sick, '', '#b6e86a', '補不了血'],
    o.tied > 0 && [MARK.tied, Math.ceil(o.tied), '#ff9aac', '紅線綁著：綁在一起的會一起痛'],
    o.fell && [MARK.fell, '', '#8fdcff', '飛不動：擋得住了'],
  ].filter(Boolean);
}
const wideOf = s => [...String(s ?? '')].reduce((n, c) => n + (c > 'ÿ' ? 11 : 6.6), 0);
function marks(all, x, y) { // 一排小圖示＋數字。數字是 null 的只寫在說明裡
  const list = all.filter(([, s]) => s !== null);
  const wide = list.map(([i, s]) => (i ? 16 : 0) + wideOf(s) + (s === '' ? 1 : 4));
  let at = x - wide.reduce((n, w) => n + w, 0) / 2;
  list.forEach(([i, s, c], k) => {
    if (i) out.drawImage(i, Math.round(at * view.z), Math.round((y - 12.5) * view.z), 16 * view.z, 16 * view.z);
    if (s !== '') label(String(s), at + (i ? 16 : 0) + wideOf(s) / 2, y, c, 11);
    at += wide[k];
  });
}
const later = []; // 數字和名字要疊在最上面，等戰場放大後才畫
const front = []; // 蓋在人物前面的，這一格畫完就清掉
const canShine = u => Boolean(run) && u.star > 2 && !u.shine && Boolean(run.cores || twinOf(run, u));
const lookAt = uid => {
  if (!looks.has(uid)) looks.set(uid, {});
  return looks.get(uid);
};
const since = (v, k) => now - (v[k] ?? -1e9);
function struck(uid, rest = SQUASH) { // 被打：壓扁的動作做完才會再做一次，連打才不會一直抖
  const v = lookAt(uid);
  v.hit = now;
  if (since(v, 'squash') >= rest) v.squash = now;
}
const shoved = v => (calm || since(v, 'squash') > SQUASH ? 0 : Math.sin((since(v, 'squash') / SQUASH) * Math.PI)); // 被打退一點

function bar(x, y, k, color, w = 40, h = 4) {
  ctx.fillStyle = '#22123a';
  ctx.fillRect(Math.round(x - w / 2) - 1, Math.round(y) - 1, w + 2, h + 2);
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x - w / 2), Math.round(y), Math.max(1, Math.round(w * Math.max(0, Math.min(1, k)))), h);
}
const charge = u => (TIMED.includes(u.id) ? 1 - Math.max(0, u.skill) / u.cd : null); // 「每幾秒一次」的招式充到哪了
const full = u => Boolean(u.ult) && u.en >= T.shine.full; // 大招滿了，在等時機
const rays = new Map();
function rayOf(color, i) { // 光芒先畫好 12 個角度，之後輪流貼（每一格現畫的話，手機會吃力）
  const key = color + i;
  if (!rays.has(key)) {
    const c = document.createElement('canvas');
    c.width = c.height = 124;
    const g = c.getContext('2d');
    for (const [grow, dark] of [[3, true], [0, false]]) for (let k = 0; k < 10; k++) { // 外面一圈深色才壓得住亮的地板
      const a = (k + i / 6) * 0.62832;
      const [r, w] = [(k % 2 ? 46 : 56) + grow, 0.17 + grow * 0.022];
      g.fillStyle = dark ? '#7a4a1c' : k % 2 ? color : '#ffd34d';
      g.fill(new Path2D(`M62 62L${62 + Math.cos(a - w) * r} ${62 + Math.sin(a - w) * r}L${62 + Math.cos(a + w) * r} ${62 + Math.sin(a + w) * r}Z`));
    }
    g.fillStyle = '#fff3b0';
    g.fill(oval(62, 62, 31));
    rays.set(key, c);
  }
  return rays.get(key);
}
function glory(x, y, t, color) { // 閃耀的夥伴：背後的光芒和往上飄的星星
  ctx.globalAlpha = 0.9;
  ctx.drawImage(rayOf(color, Math.floor(t * 5) % 12), Math.round(x - 62), Math.round(y - 104));
  for (let i = 0; i < 9; i++) {
    const k = (t * 0.45 + i / 9) % 1;
    const [a, b, r] = [Math.round(x + Math.sin(i * 2.4 + t) * 31), Math.round(y - 4 - k * 100), k < 0.75 ? 4 : 2];
    ctx.globalAlpha = Math.min(1, (1 - k) * 2);
    ctx.fillStyle = i % 2 ? '#ffffff' : '#ffe27a';
    ctx.fillRect(a - r, b, r * 2 + 1, 1);
    ctx.fillRect(a, b - r, 1, r * 2 + 1);
    ctx.fillRect(a - 1, b - 1, 3, 3);
  }
  ctx.globalAlpha = 1;
}
// 夥伴：u 是隊伍裡的（買東西時）或 f.friends 裡的（打架時）
function drawFriend(u, t, x, y, { dim = 1, hp = null, crown = u.crown, fast = u.haste > 1 } = {}) {
  const v = lookAt(u.uid);
  let [dx, dy] = [0, 0];
  const L = since(v, 'lunge');
  if (L < 260) dx = Math.sin((L / 260) * Math.PI) * 14 * (v.dir ?? 1);
  const D = since(v, 'dash') / DASH; // 希洛可：飛毯飛到一半
  if (D < 1) [x, y] = [v.from[0] + (x - v.from[0]) * D, v.from[1] + (y - v.from[1]) * D - Math.sin(D * Math.PI) * 34];
  if (since(v, 'cast') < 300) dy -= Math.sin((since(v, 'cast') / 300) * Math.PI) * 12;
  const landed = now - (pops.get(u.uid) ?? -1e9);
  if (landed < 200) dy -= (1 - landed / 200) ** 2 * 50;
  let alpha = dim;
  if (u.down) {
    const k = Math.min(1, since(v, 'down') / 500);
    alpha *= 1 - k;
    dy -= Math.sin(k * Math.PI) * 10;
    if (alpha <= 0) return;
  }
  const hit = since(v, 'hit');
  const flashing = since(v, 'grew') < 160 || since(v, 'healed') < 100 ? 0.45 : 0; // 被打不閃白，看動作就知道
  ctx.globalAlpha = alpha;
  fill(oval(x + dx, y, 20, 0.28), 'rgba(16, 10, 34, .32)');
  if (u.shine) stroke(oval(x + dx, y, 28, 0.3), `hsl(${(t * 90 + u.uid * 50) % 360}, 95%, 72%)`, 4);
  else if (u.star > 1) stroke(oval(x + dx, y, 25 + Math.sin(t * 4) * 1.5, 0.3), u.star > 2 ? '#ff9cf0' : '#ffd34d', 2.5);
  if (fight?.on.awake > 0) stroke(oval(x + dx, y, 33, 0.32), '#cfe0ff', 3); // 守夜：腳下一圈白光
  if (fight?.on.eagle > 0) for (const [r, c] of [[37, '#14305c'], [34, '#8fc4ff']]) stroke(oval(x + dx, y, r, 0.32), c, 3); // 鷹眼
  if (u.five) for (let i = 0; i < 5; i++) { // 五星：外面多一圈白光，彩色的星星繞著他轉
    if (!i) stroke(oval(x + dx, y, 34 + Math.sin(t * 3) * 1.5, 0.3), '#ffffff', 2.5);
    const a = (calm ? 0 : t * 1.1) + i * 1.257;
    gem(x + dx + Math.cos(a) * 35, y + Math.sin(a) * 10.5, 6, `hsl(${i * 72}, 95%, 72%)`);
  }
  if (u.ward > 0) { // 緊急後送的護盾：整個人罩一層亮亮的殼，快沒了就變淡
    ctx.globalAlpha = 0.35 + 0.55 * Math.min(1, u.ward / (u.max * T.big.rescue.ward));
    stroke(oval(x + dx, y - 36, 34 + Math.sin(t * 6), 1.3), '#eafcff', 5);
    stroke(oval(x + dx, y - 36, 34 + Math.sin(t * 6), 1.3), '#5fc8f0', 2.5);
    ctx.globalAlpha = alpha;
  }
  if (u.gate > 0 && !u.down) { // 守門：身前一面光盾
    ctx.globalAlpha = 0.75 * Math.min(1, u.gate);
    stroke(new Path2D(`M${x + 26} ${y - 62}Q${x + 42} ${y - 32} ${x + 26} ${y + 2}`), '#ffffff', 7);
    stroke(new Path2D(`M${x + 26} ${y - 62}Q${x + 42} ${y - 32} ${x + 26} ${y + 2}`), colorOf(u.id), 4);
    ctx.globalAlpha = alpha;
  }
  const at = { x: x + dx, y: y + dy, flash: Math.max(flashing, u.skin && !u.down ? 0.3 : 0) };
  const sway = calm ? 0 : t + u.uid * 0.7;
  if (hero(u.id)) {
    const name = u.down || hit < 160 ? 'hurt' : since(v, 'swing') < 380 ? 'attack' : since(v, 'cast') < 420 ? 'skill' : fight?.won ? saved.wear.pose : !run && !fight && (t + u.uid * 1.7) % 7 < 1.1 ? wearing('act') || 'idle' : 'idle';
    const pose = { ...at, id: u.id, name, t: name === 'attack' ? since(v, 'swing') / 1000 : sway };
    if (u.skin && !u.down) { // 蜜米絲照著別人：整個人淡淡的，腳下的水面還有一個倒過來的，外面一圈會變色的光
      stroke(oval(x + dx, y, 31, 0.34), '#ffffff', 6);
      stroke(oval(x + dx, y, 31, 0.34), `hsl(${(t * 70) % 360}, 85%, 78%)`, 3.5);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + dx - 40, y + 1, 80, 34);
      ctx.clip();
      ctx.translate(0, 2 * Math.round(y));
      ctx.scale(1, -1);
      ctx.globalAlpha = alpha * 0.45;
      drawHero(ctx, pose);
      ctx.restore();
    }
    drawHero(ctx, pose);
  } else drawMob(ctx, { ...at, id: u.id, t: sway, state: 'calm', hit, squash: calm ? 1e9 : since(v, 'squash'), glare: false });
  ctx.globalAlpha = 1;
  if (u.down) return;
  const top = y + dy - topOf(u.id);
  let under = 8; // 星星要讓開幾格
  if (hp !== null) {
    bar(x + dx, y + 7, hp, hp > 0.35 ? '#7fe08a' : '#ffb347');
    under = 18;
    if (charge(u) !== null) {
      bar(x + dx, y + 13, charge(u), '#7fd0ff', 40, 2);
      under += 4;
    }
    if (u.ult) {
      bar(x + dx, y + under - 5, u.en / T.shine.full, full(u) && Math.sin(t * 14) > 0 ? '#ffffff' : '#ff9cf0', 40, 3);
      under += 5;
    }
  }
  if (u.stun > 0) for (let i = 0; i < 3; i++) ball(x + Math.cos(t * 6 + i * 2.1) * 18, top + 4 + Math.sin(t * 6 + i * 2.1) * 5, 3, '#ffe27a');
  if (crown) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(CROWN, x + dx - 16, top - 17, 32, 32);
  }
  if (u.skin) for (let i = 0; i < 4; i++) { // 繞著她轉的鏡子碎片
    const [a, b] = [x + dx + Math.cos(t * 1.8 + i * 1.571) * 30, y - 40 + Math.sin(t * 1.8 + i * 1.571) * 13 - i * 7];
    poly([[a, b - 5], [a + 4, b], [a, b + 5], [a - 4, b]], ['#ffd8ec', '#fff4b8', '#c8f4d8', '#c8e8ff'][i]);
  }
  if (fast && !u.stun) for (let i = 0; i < 2; i++) {
    const k = (t * 0.9 + i / 2) % 1;
    ctx.globalAlpha = 1 - k;
    stroke(new Path2D(`M${x + 20 + i * 5} ${y - 14 - k * 26}l5 -5l5 5`), '#fff3a0', 2.4);
    ctx.globalAlpha = 1;
  }
  later.push(() => {
    const stars = u.five ? 5 : u.star;
    for (let i = 0; i < stars && stars > 1; i++) star5(x + dx + (i - (stars - 1) / 2) * 12, y + under - camY, u.shine ? 6.5 : 5.5, u.shine ? `hsl(${(t * 90 + i * 40) % 360}, 95%, 75%)` : u.star > 2 ? '#ff9cf0' : '#ffd34d');
    const xp = !fight && run && trainOf(u);
    if (xp) pips(xp, x + dx, y + under - camY + (stars > 1 ? 9 : -2));
    if (!fight && canShine(u)) label('可以變閃耀！', x, top - camY - 6 - (calm ? 0 : Math.abs(Math.sin(t * 3)) * 5), '#ffd0f6', 14);
    else if (!fight && run && u.id === 'mimis') { // 買東西的時候就先看得到會照著誰
      const m = actAs(u, onField(run));
      label(m === u ? '旁邊沒有人可以照' : `照著${defName(m.id)}`, x, top - camY - 6, m === u ? '#ffb3c6' : '#d8f4ff', 13);
    }
    const list = [full(u) && [MARK.core, u.when === 'full' ? '' : '等', '#ffb0f0'], u.stun > 0 && [MARK.dizzy, Math.ceil(u.stun), '#ffe27a'], u.hide > 0 && [MARK.mist, Math.ceil(u.hide), '#e6ffb0'], u.gate > 0 && [MARK.door, Math.ceil(u.gate), '#ffd0a0'], u.hype > 0 && [MARK.duel, `+${Math.round(u.hypeK * 100)}%`, '#ffb0d8'], u.pump > 0 && [MARK.fist, `×${u.pump}`, '#ffe27a'], u.shield > 0 && [MARK.guard, u.shield > 1 ? `×${u.shield}` : '', '#dcecff']].filter(Boolean);
    if (list.length) marks(list, x, top - camY - 3);
    if (since(v, 'said') < 900) bubble(v.say, x, top - camY - (list.length ? 20 : 6), colorOf(u.id));
  });
}
function vine(x, y, h, d) { // 一根藤：從地上往上捲
  const p = new Path2D(`M${x} ${y}C${x - 12 * d} ${y - h * 0.35} ${x + 13 * d} ${y - h * 0.6} ${x + 2 * d} ${y - h}`);
  stroke(p, '#22401f', 6);
  stroke(p, '#6fc552', 3);
  for (const [k, e] of [[0.35, -1], [0.7, 1]]) fill(oval(x + 6 * e * d, y - h * k, 4.5, 0.6), '#a5e86f');
}
function drawEnemy(o, t) {
  const v = lookAt(o.uid);
  const look = foeLook(o);
  const [fx0, fy0] = footOf(...(o.boss && o.held ? posOf(fight.map, o.route, o.pos - BACK) : [o.x, o.y])); // 頭目很大：畫遠一點，才看得到擋著牠的夥伴
  // 擠在一起的錯開站，才看得出有幾隻
  const spread = o.boss ? 0 : ((o.uid * 7) % 5) - 2;
  const goal = [fx0 + spread * 4, fy0 + spread * 3];
  v.x = v.x === undefined ? goal[0] : v.x + (goal[0] - v.x) * 0.3;
  v.y = v.y === undefined ? goal[1] : v.y + (goal[1] - v.y) * 0.3;
  let [x, y] = [v.x, v.y];
  let alpha = Math.min(1, since(v, 'born') / 300);
  const leaving = o.out && since(v, 'gone') >= 0; // 最後一下的動作做完才走
  if (leaving) { // 霧散了就變回可愛的樣子跑走；漏掉的衝進營地
    const k = Math.min(1, since(v, 'gone') / 600);
    alpha = 1 - k * k;
    if (alpha <= 0) return;
    if (v.eaten) {
      x += (v.eaten[0] - x) * Math.min(1, k * 2);
      y += (v.eaten[1] - y) * Math.min(1, k * 2);
      alpha = 1 - Math.min(1, k * 2.4);
      if (alpha <= 0) return;
    } else {
      x += (o.leaked ? -34 : 60) * k;
      y -= Math.abs(Math.sin(k * Math.PI * 2)) * 16;
    }
  }
  if (since(v, 'bite') < 220) x -= Math.sin((since(v, 'bite') / 220) * Math.PI) * 14;
  if (o.sunk && !o.out) y += 6; // 陷進流沙
  const lift = o.fly ? FLY + Math.sin(t * 4 + o.uid) * 3 : 0;
  const hit = since(v, 'hit');
  x += shoved(v) * (o.boss ? 1 : 5);
  if (o.cast > 0 && !calm) x += Math.sin(t * 45) * 1.6; // 用力
  if (o.ram === 'aim' && !calm) x += Math.sin(t * 50) * 1.4;
  if (o.ram === 'run') for (const [d, w] of [[-26, 20], [-15, 30], [-5, 18]]) stroke(new Path2D(`M${x + 20} ${y + d}h${w}`), '#fff3d0', 3);
  ctx.globalAlpha = alpha;
  fill(oval(x, y, o.boss ? 48 : o.elite ? 26 : 17, 0.28), 'rgba(16, 10, 34, .32)');
  if (o.bet && !o.out) fill(oval(x, y, 44 + (calm ? 0 : Math.sin(t * 5) * 4), 0.3), 'rgba(255, 211, 77, .5)'); // 加碼引來的：腳下一片金光、血條是金色
  if (o.elite && !o.out) { // 菁英怪腳下一圈光，帶頭和補師的圈就是牠幫得到的範圍
    const wide = ['lead', 'mend'].includes(o.elite);
    stroke(oval(x, y, wide ? T.elite.near * TW : 30 + Math.sin(t * 4) * 2, wide ? TH / TW : 0.3), ELITES[o.elite].color, wide ? 2 : 3);
  }
  if (o.plate && !o.out && !(o.bare > 0)) for (const d of [-1, 1]) stroke(new Path2D(`M${x + d * 25} ${y - lift - 46}q${d * 13} 22 0 44`), '#cfd8ff', 5); // 裝甲強化：兩側的鐵甲，露出弱點時會不見
  if (o.slowT > 0 && !o.out) stroke(oval(x, y, o.boss ? 44 : 22, 0.34), '#8df09a', 3);
  const free = leaving && !o.leaked;
  const sweet = o.candy > 0 && !o.out; // 變成糖果
  if (o.bubble && o.dizzy > 0 && !o.out) stroke(oval(x, y - lift - topOf(o.id, look) * 0.45, topOf(o.id, look) * 0.62), '#dff6ff', 3); // 關在泡泡裡
  if (o.sick > 0 && !o.out) for (const d of [-1, 1]) ball(x + d * 14, y - lift - 8 - ((t * 14 + d * 9) % 26), 4, '#8ac83a');
  if (o.blind > 0 && !o.out) for (const d of [-1, 0, 1]) ball(x + d * 13, y - lift - topOf(o.id, look) * 0.62 + Math.sin(t * 3 + d) * 2, 9, '#2a1a48');
  const stuck = (o.root > 0 || o.dizzy > 0) && !o.out;
  drawMob(ctx, {
    x, y: y - lift, ...look, id: o.id, state: free || sweet ? 'calm' : 'dark', coat: sweet ? 'candy' : '', flip: !o.boss && !free && !(o.scare > 0),
    walking: !o.held && !free && !stuck, t: calm ? 0 : t + o.uid * 0.37, pace: o.boss ? 1 : Math.min(1.5, o.speed + 0.25) * (o.slowT > 0 || o.sunk ? 0.6 : 1),
    hit: free ? 1e9 : hit, squash: free || calm ? 1e9 : since(v, 'squash'),
  });
  const top = y - lift - topOf(o.id, look);
  if (sweet) { // 兩側綁起來的糖果紙
    const { wide, mid } = mobBox(o.id, look);
    for (const d of [-1, 1]) blit(ctx, wrap(), x + (o.boss ? mid : -mid) + d * (wide / 2 - 1), (y - lift + top) / 2 + 3 + Math.sin(t * 7 + o.uid) * 1.5, d > 0);
  }
  if (o.root > 0 && !o.out) for (const d of [-1, 0, 1]) vine(x + d * (o.boss ? 34 : 13), y + 5 + Math.abs(d), o.boss ? 58 : 30, d || 0.5);
  if (o.dizzy > 0 && !o.out) for (let i = 0; i < 3; i++) ball(x + Math.cos(t * 6 + i * 2.1) * 16, top + 5 + Math.sin(t * 6 + i * 2.1) * 5, 3, '#ffe27a');
  if (o.wet > 0 && !o.out) for (let i = 0; i < 3; i++) {
    const k = (t * 1.2 + i / 3) % 1;
    ball(x + (i - 1) * 13, top + 10 + k * (y - lift - top - 14), 2.4 * (1 - k * 0.5), '#8fdcff');
  }
  const hot = o.burn >= fight.hot;
  if (o.burn > 0 && !o.out) for (let i = 0; i < (hot ? 5 : 1 + Math.ceil(o.burn / 2)); i++) blit(ctx, blaze(Math.floor(calm ? i : t * 9 + i * 1.7), hot), x + [-11, 12, 0, -19, 20][i] * (o.boss ? 2.2 : 1), y - lift + [3, 2, 5, -4, -5][i]);
  ctx.globalAlpha = 1;
  if (o.out) return;
  if (o.link) stroke(new Path2D(`M${x - 17} ${y - lift - 34}q-13 17 0 36`), '#9fe0ff', 4); // 護盾連線：身前一面光盾
  if (o.bearer) ctx.drawImage(MARK.guard, Math.round(x - 34), Math.round(y - lift - 34), 26, 26);
  if (o.boss) { // 血條、狀態都在畫面上面，頭上只寫牠要做什麼
    if (o.cast > 0) later.push(() => bubble(`${MOVES[o.id].name}${o.wary ? '・打不斷' : ''}`, x, top - camY - 4, CASTING[o.id], 15));
    else if (o.wary) later.push(() => marks([[MARK.wary, '有防備', '#e4c8ff']], x, top - camY - 12));
    return;
  }
  bar(x, top - 8, o.hp / o.max, o.bet ? '#ffc63d' : '#ff6b88', o.bet ? 78 : o.elite ? 62 : 34);
  const list = [o.elite && [null, o.shell ? `${ELITES[o.elite].name}${o.shell}` : ELITES[o.elite].name, ELITES[o.elite].color], ...stateOf(o)].filter(Boolean);
  if (list.length) later.push(() => marks(list, x, top - camY - 12));
}
const BACK = 0.6; // 頭目被擋住的時候，往後畫幾格
const CASTING = { dryas: '#8df09a', bashmu: '#ff8a4a', lanterna: '#ffe27a', procella: '#8fb8ff', cerbos: '#ff6a3c' };
function bang(x, y, c) { // 驚嘆號：快被打到了
  for (const [col, d] of [['#22123a', 2], [c, 0]]) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x) - 3 - d, Math.round(y) - 13 - d, 6 + d * 2, 12 + d * 2);
    ctx.fillRect(Math.round(x) - 3 - d, Math.round(y) + 2 - d, 6 + d * 2, 5 + d * 2);
  }
}
function telegraph(t) { // 頭目準備出招：地上亮出打得到的範圍，從中間往外滿，滿了就打下來；會被打到的夥伴頭上有「！」
  for (const o of fight.bosses) if (o.cast > 0 && !o.out) {
    const [k, m, c] = [1 - o.cast / T.cast.time, MOVES[o.id], CASTING[o.id]], [x, y] = footOf(o.x, o.y), [mx, my] = midE(o);
    if (m.r) {
      const [R, flat] = [m.r * TW, TH / TW];
      ctx.globalAlpha = 0.25;
      fill(oval(x, y, R, flat), c);
      ctx.globalAlpha = 0.45;
      fill(oval(x, y, R * k, flat), c);
      ctx.globalAlpha = 1;
      stroke(oval(x, y, R, flat), '#22123a', 6);
      stroke(oval(x, y, R, flat), k > 0.7 && Math.sin(t * 30) > 0 ? '#ffffff' : c, 3);
    }
    for (let i = 0; i < 10; i++) { // 力氣往牠身上集中
      const q = 1 - ((t * 1.3 + i / 10) % 1), a = i * 2.4;
      front.push(() => { ctx.globalAlpha = 1 - q; ball(mx + Math.cos(a) * 96 * q, my + Math.sin(a) * 74 * q, 2 + 3 * q, c); });
    }
    for (const u of targets(fight, o)) if (u !== o) {
      const [a, b] = cellFoot(u.cell), r = 32 + Math.sin(t * 12) * 3;
      stroke(oval(a, b, r, 0.36), '#22123a', 7);
      stroke(oval(a, b, r, 0.36), c, 4);
      if (m.lock) front.push(() => { // 雷擊：準心從牠身上連到要劈的人
        const [p, q] = midF(u), s = 46 - 18 * k;
        for (const [col, w] of [['#14204a', 6], [c, 2.5]]) {
          ctx.setLineDash([9, 8]);
          ctx.lineDashOffset = -t * 60;
          stroke(new Path2D(`M${mx} ${my}L${p} ${q}`), col, w);
          ctx.setLineDash([]);
          for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) stroke(new Path2D(`M${p + i * s} ${q + j * (s - 13)}V${q + j * s}H${p + i * (s - 13)}`), col, w + 1.5);
        }
      });
      front.push(() => bang(a + 25, b - topOf(u.id) + 16 + Math.sin(t * 12) * 3, c));
    }
  }
  for (const o of fight.foes) if (!o.out && o.ram === 'aim' && !o.goal.down) { // 快跑怪要衝誰
    const k = 1 - o.ramT / T.ram.wait, [a, b] = footOf(o.x, o.y), [p, q] = cellFoot(o.goal.cell), d = Math.hypot(p - a, q - b), [i, j] = [(p - a) / d, (q - b) / d];
    const arrow = n => new Path2D(`M${a} ${b}L${a + i * n} ${b + j * n}M${a + i * (n - 13) - j * 11} ${b + j * (n - 13) + i * 11}L${a + i * n} ${b + j * n}L${a + i * (n - 13) + j * 11} ${b + j * (n - 13) - i * 11}`);
    stroke(arrow(d - 20), '#22123a', 10);
    stroke(arrow(d - 20), '#8a3a2c', 6);
    stroke(arrow(Math.max(16, (d - 20) * k)), '#ff8a4a', 6);
    front.push(() => bang(midE(o)[0], headE(o) - 12, '#ff8a4a'));
  }
  for (const o of fight.foes) if (o.link && !o.out) { // 護盾連線
    const [a, b] = [midE(o.link), midE(o)];
    const p = new Path2D(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
    stroke(p, '#1f4a86', 5);
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -t * 26;
    stroke(p, '#9fe0ff', 2.5);
    ctx.setLineDash([]);
  }
}

const gem = (x, y, r, color) => { for (const [s, c] of [[r + 2, '#3a2a5c'], [r, color], [r * 0.4, '#ffffff']]) poly([[x, y - s], [x + s * 0.62, y], [x, y + s], [x - s * 0.62, y]], c); };
const prism = (x, y, r) => { // 五星出招：六顆彩色的寶石往外散
  for (let i = 0; i < 6; i++) add(620, k => {
    ctx.globalAlpha = Math.min(1, (1 - k) * 2);
    const a = i * 1.047 + k * 1.8, R = 10 + r * Math.sqrt(k);
    gem(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.7, 13 * (1 - k * 0.6), `hsl(${i * 60}, 95%, 70%)`);
  });
};
const star5 = (x, y, r, color) => { // 畫在最上層，用實際解析度
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = (i % 2 ? r * 0.48 : r) * view.z;
    p.lineTo(x * view.z + Math.cos(a) * d, y * view.z + Math.sin(a) * d);
  }
  p.closePath();
  out.lineWidth = 2.4 * view.z;
  out.lineJoin = 'round';
  out.strokeStyle = '#22123a';
  out.stroke(p);
  out.fillStyle = color;
  out.fill(p);
};
function pips({ now, need }, x, y) { // 上場升星：還差幾波，一波一格
  const z = view.z, w = 10;
  for (let i = 0; i < need; i++) {
    const left = x + (i - need / 2) * (w + 2) + 1;
    out.fillStyle = '#22123a';
    out.fillRect((left - 1.5) * z, (y - 1.5) * z, (w + 3) * z, 7 * z);
    out.fillStyle = i < now ? '#7ff0b8' : '#6a5a8c';
    out.fillRect(left * z, y * z, w * z, 4 * z);
  }
}
function label(str, x, y, color, size, edge = '#22123a') {
  out.font = `900 ${Math.round(size * view.z)}px ${FONT}`;
  out.textAlign = 'center';
  out.lineJoin = 'round';
  out.lineWidth = size * view.z * 0.26;
  out.strokeStyle = edge;
  out.strokeText(str, x * view.z, y * view.z);
  out.fillStyle = color;
  out.fillText(str, x * view.z, y * view.z);
}
const topped = () => fight && (fight.bosses.some(o => !o.out) || (run && betOf(run.wave) > 0)); // 上面中間有沒有東西：頭目的血條、加碼的進度
function bubble(str, x, y, color, size = 12) { // 小對話框：招式的名字，邊框是那個人的顏色
  const z = view.z;
  out.font = `900 ${Math.round(size * z)}px ${FONT}`;
  const [w, h] = [out.measureText(str).width + 6 * z, (size + 1) * z];
  const [cx, b] = [Math.max(view.x * z + w / 2 + 6 * z, Math.min((view.x + view.cw) * z - w / 2 - 6 * z, x * z)), Math.max((view.y + (topped() ? 104 : 20)) * z, y * z - 7 * z)]; // 超出畫面、被上面的頭目血條蓋到，就往裡面擠
  out.lineJoin = 'round';
  for (const [c, more] of [[color, 9], ['#22123a', 5]]) {
    out.strokeStyle = out.fillStyle = c;
    out.lineWidth = more * z;
    out.strokeRect(cx - w / 2, b - h, w, h);
    const d = more === 9 ? 0 : 3 * z;
    out.beginPath();
    out.moveTo(cx - 6 * z + d, b + 3 * z);
    out.lineTo(cx + 6 * z - d, b + 3 * z);
    out.lineTo(cx, b + 10 * z - d * 1.4);
    out.fill();
  }
  out.fillRect(cx - w / 2, b - h, w, h);
  out.fillStyle = '#ffffff';
  out.textAlign = 'center';
  out.fillText(str, cx, b - size * 0.14 * z);
}
// 打架時發生的事 → 特效、字、聲音 ---------------------------------------------

const friend = uid => fight?.friends.find(u => u.uid === uid);
const enemy = uid => fight?.foes.find(o => o.uid === uid);
const midF = u => { const [x, y] = cellFoot(u.cell); return [x, y - topOf(u.id) * 0.5]; };
const midE = o => { const v = lookAt(o.uid); const [x, y] = v.x === undefined ? footOf(o.x, o.y) : [v.x, v.y]; return [x, y - (o.fly ? FLY : 0) - topOf(o.id, foeLook(o)) * 0.5]; };
const headE = o => midE(o)[1] - topOf(o.id, foeLook(o)) * 0.5;
const foot = (u, side) => { const [x, y] = cellFoot(u.cell); return [x + side * 27, y - 5]; }; // 夥伴腳邊：左邊跳掉血，右邊跳補血
let told = {}; // 這一波「太硬」說過幾次
const colorOf = id => REGIONS[UNITS[id]?.region]?.color ?? (id === 'sprout' ? REGIONS.nemora.color : '#a03a6a');
function speak(uid, str, gap = 4000) { // 招式名字：同一個人別一直講
  const v = lookAt(uid);
  if (since(v, 'said') >= gap) Object.assign(v, { said: now, say: str });
}
// 數字：短時間內打在同一個人身上的合成一個，同一個位置最多兩個。顏色跟著最痛的那一下，big 是大招
const MERGE = 400;
function pop(uid, n, kind, x, y, big = false) {
  const sign = { heal: '+', ouch: '-' }[kind] ?? '';
  const mine = nums.filter(m => m.uid === uid && m.sign === sign), last = mine.at(-1);
  if (last && now - last.born < MERGE) {
    if (n > last.top) Object.assign(last, { top: n, kind });
    return void Object.assign(last, { n: last.n + n, big: last.big || big, t0: Math.max(last.t0, now - 90) });
  }
  if (mine.length > 1) nums.splice(nums.indexOf(mine[0]), 1);
  if (last) last.y -= last.big ? 21 : 16;
  nums.push({ uid, sign, n, top: n, kind, big, x, y, born: now, t0: now, dur: big ? 900 : 650 });
}
function drawNums() {
  for (let i = nums.length - 1; i >= 0; i--) if (now - nums[i].t0 >= nums[i].dur) nums.splice(i, 1);
  for (const m of nums) {
    const ms = now - m.t0;
    const k = ms / m.dur;
    const h = (m.big ? [27, 23, 20] : ['soul', 'hell', 'ouch', 'heal'].includes(m.kind) ? [15, 13, 12] : [19, 16, 14])[ms < 45 ? 0 : ms < 90 ? 1 : 2]; // 蹦出來再縮回去，每一格都重畫
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    const s = number(m.sign + m.n, m.kind, h, m.big);
    blit(ctx, s, Math.max(s.mid, Math.min(view.w - s.mid, m.x)), Math.max(26, m.y) - (ms < 90 ? 0 : 15 * (k - 0.1)));
    ctx.globalAlpha = 1;
  }
}
function impact(x, y, big) { // 星芒和火花
  const [sx, sy] = [x + rnd(-4, 4), y + rnd(-4, 4)];
  add(big ? 210 : 165, k => blit(ctx, burst(Math.min(2, Math.floor(k * 3)), big ? 24 : 15), sx, sy));
  const sparks = Array.from({ length: big ? 9 : 5 }, () => [rnd(-1, 1) * (big ? 62 : 42), rnd(-70, -20), rnd(2, big ? 5 : 4), Math.random() < 0.5 ? '#ffffff' : '#ffd257']);
  add(380, k => {
    for (const [vx, vy, q, color] of sparks) {
      const r = Math.max(1, Math.round(q * (1 - k * 0.7)));
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(sx + vx * k), Math.round(sy + vy * k + 90 * k * k), r, r);
    }
  });
}
const poof = (x, y, wait = 0) => add(420, k => { // 黑霧散掉
  blit(ctx, smoke(Math.min(3, Math.floor(k * 4))), x, y);
  ctx.fillStyle = '#fff6b8';
  for (let i = 0; i < 6; i++) {
    const [a, r, q] = [i * 1.05, 48 * Math.sqrt(k), Math.max(1, Math.round(5 * (1 - k)))];
    ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), q, q);
  }
}, wait);
function fly(a, b, dur, arc, draw) {
  if (!a || !b) return;
  add(dur, k => draw(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * arc, k, b[0] > a[0] ? 1 : -1));
}
const [FIRE, WATER] = [['#7a2410', '#ff8a3c', '#ffe9a0', -36], ['#14407c', '#5ab4f4', '#e4f8ff', 30]]; // 蕾索娜傳的火和水：外框、顏色、亮的地方、線往上彎還是往下垂
const SHOT = {
  sepia: (x, y) => { ball(x, y, 6, '#2c1650'); ball(x, y, 4.5, '#5b46b8'); },
  liana: (x, y) => { ball(x, y, 6, '#33552f'); ball(x, y, 4.5, '#9be06a'); },
  agna: (x, y) => cloud(x, y, 0.6),
  tintinna: (x, y) => ball(x, y, 5, '#9fe4ff'),
  luciola: (x, y) => { ball(x, y, 7, 'rgba(200, 255, 120, .5)'); ball(x, y, 4, '#f4ffb0'); },
  sagitta: (x, y, k, d) => { stroke(new Path2D(`M${x - 14 * d} ${y}h${26 * d}`), '#6a4408', 5); stroke(new Path2D(`M${x - 14 * d} ${y}h${26 * d}`), '#c8f04a', 2.4); },
  aster: (x, y, k) => bits(x, y, 9, 5, 0.3 + k * 0.2, '#ffe27a', 6),
  nebula: (x, y) => { ball(x, y, 6, '#4f86d8'); ball(x, y, 4, '#dcf2ff'); },
  pelagos: (x, y) => { ball(x, y, 7, 'rgba(120, 230, 255, .5)'); ball(x, y, 4, '#ffffff'); },
  kanaf: (x, y) => { ball(x, y, 6, '#ffd34d'); ball(x, y, 3.5, '#ffffff'); },
  picus: (x, y, k) => { // 轉圈的木槌
    const a = k * 9;
    stroke(new Path2D(`M${x} ${y}l${Math.cos(a) * 14} ${Math.sin(a) * 14}`), '#5a3322', 5);
    ball(x, y, 7.5, '#5a3322');
    ball(x, y, 6, '#d9a066');
  },
  vipera: (x, y, k) => blit(ctx, blaze(Math.floor(k * 9), false), x, y + 10),
  grus: (x, y, k, d) => { const p = new Path2D(`M${x + 12 * d} ${y}l${-22 * d} -7l${6 * d} 7l${-6 * d} 6Z`); stroke(p, '#5f69ac', 3); fill(p, '#f8f7ff'); },
  melissa: (x, y) => { ball(x, y, 6, '#8a4312'); ball(x, y, 4.5, '#ffb02e'); ball(x - 1.5, y - 1.5, 1.5, '#fff0a0'); },
  lychnis: (x, y, k) => { ball(x, y, 6.5, '#5a1c14'); blit(ctx, blaze(Math.floor(k * 9), false), x, y + 9); },
  asphodel: (x, y, k) => { for (let i = 0; i < 5; i++) ball(x + Math.cos(i * 1.257 + k * 7) * 5, y + Math.sin(i * 1.257 + k * 7) * 5, 3.4, '#f4ecff'); ball(x, y, 2.6, '#ffd86a'); },
  cindra: (x, y, k) => { ball(x, y, 6, '#5a1c14'); ball(x, y, 4.5, '#ff9a4a'); bits(x, y, 14, 5, k, '#ffe27a', 4); },
  domina: (x, y, k) => blit(ctx, blaze(Math.floor(k * 9), true), x, y + 11),
  marea: (x, y) => { ball(x, y, 7, '#2f78c4'); ball(x, y, 5, '#a8e8ff'); ball(x - 2, y - 2, 1.8, '#ffffff'); },
  endana: (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.rotate(k * 8); ctx.fillStyle = '#5a5a9a'; ctx.fillRect(-5, -8, 10, 16); ctx.fillStyle = '#fff6dc'; ctx.fillRect(-3.5, -6.5, 7, 13); ctx.fillStyle = '#d8465f'; ctx.fillRect(-1, -4, 2, 8); ctx.restore(); },
  dulcia: (x, y) => { ball(x, y, 6.5, '#7c2450'); ball(x, y, 5, '#ff8cba'); ball(x - 1.6, y - 1.6, 1.8, '#ffffff'); bits(x, y, 10, 4, 0.4, '#aeeed8', 5); },
  aquila: (x, y, k, d) => { for (const [c, w] of [['#1c3a78', 6], ['#bfe0ff', 3]]) stroke(new Path2D(`M${x - 13 * d} ${y}h${26 * d}`), c, w); },
  umbra: (x, y) => { ball(x, y, 7, '#150d26'); ball(x, y, 5.4, '#66549a'); for (const d of [-2, 2]) ball(x + d, y - 1, 1.4, '#ffdc8c'); },
  mimis: (x, y, k) => poly([[x + 9, y], [x, y - 5 - Math.sin(k * 9) * 2], [x - 9, y + 1], [x, y + 5 + Math.sin(k * 9) * 2]], k * 6 % 2 > 1 ? '#ffd8ec' : '#c8f0ff'),
  signa: (x, y) => { ball(x - 2.6, y - 1, 4, '#e2506a'); ball(x + 2.6, y - 1, 4, '#e2506a'); poly([[x - 5, y + 1], [x + 5, y + 1], [x, y + 7]], '#e2506a'); },
  resona: (x, y, k) => { for (const [d, [edge, color]] of [[-7, FIRE], [7, WATER]]) { const [a, b] = [x + Math.cos(k * 12) * d, y + Math.sin(k * 12) * d]; ball(a, b, 5.4, edge); ball(a, b, 3.8, color); } },
  fennec: (x, y, k) => { ball(x, y, 7.5, '#1d1430'); ball(x, y, 6, '#4b4068'); ball(x - 2, y - 2, 1.8, '#b9aee0'); bits(x + 5, y - 8, 5, 4, (k * 6) % 1, '#ffe27a', 4); },
};
const RANGED = 150;
const DASH = 300; // 希洛可的飛毯飛幾毫秒
const string = (a, b, k = 1, sag = 14) => { // 從 a 拉到 b 的線，中間垂一點（負的往上彎）；k 是拉到哪了
  const p = new Path2D();
  for (let i = 0; i <= 12; i++) { const q = (i / 12) * k; p.lineTo(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * Math.PI) * sag); }
  return p;
};
const red = p => { stroke(p, '#5a1028', 5); stroke(p, '#ff5a78', 2.4); };
// 每個夥伴出手的聲音，和放招的聲音（沒寫的招式跟著出手一起響，不另外出聲）
const HIT = { felis: 'slash', lamna: 'slash', saltatrix: 'slash', sagitta: 'slash', sepia: 'ink', liana: 'vine', agna: 'soft', tintinna: 'gem', luciola: 'gem', nebula: 'spell', aster: 'spell', pelagos: 'spell', kanaf: 'spell', vipera: 'spell', grus: 'soft', melissa: 'gem', ovis: 'soft', orthra: 'slash', cerbera: 'bite', barona: 'slash', turris: 'slash', scorpia: 'slash', charon: 'slash', lychnis: 'spell', asphodel: 'soft', cindra: 'spell', domina: 'spell', marea: 'splash', endana: 'spell', signa: 'gem', dulcia: 'gem', moira: 'slash', aquila: 'slash', umbra: 'ink', resona: 'spell', sirocco: 'slash', mimis: 'gem' };
const CAST = { resona: ['gem', 0.55], moira: 'vine', aquila: ['flip', 1.3], umbra: ['ink', 0.8], sirocco: 'slash', ultima: ['clash', 0.45], lychnis: 'spell', asphodel: 'heal', domina: 'spell', charon: 'splash', scorpia: 'bite', marea: 'splash', endana: 'shine', turris: 'clash', signa: 'levelUp', felis: 'slash', lamna: 'bite', saltatrix: 'slash', mycena: 'sprout', tetra: 'splash', agna: 'soft', cyanea: 'heal', nebula: 'rain', luciola: 'shine', kanaf: 'kanaf', pelagos: 'pelagos', pagura: 'splash', cochlea: 'place', melissa: 'shine', ursa: 'clash', ovis: 'heal' };
let queue = []; // 等一下才發生的
const afterFly = fn => queue.push({ at: now + RANGED, fn }); // 遠攻：飛到了才跳數字
const delay = (fn, ms) => queue.push({ at: now + ms, fn, show: true }); // 只是好看的：打完了也照時間來
const landNow = () => { for (const q of queue.splice(0)) q.show ? queue.push(q) : q.fn(); }; // 打完了：還在飛的當場算完
const due = () => { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].at <= now) queue.splice(i, 1)[0].fn(); };

const ON = {
  spawn(e) {
    const o = enemy(e.uid);
    lookAt(e.uid).born = now;
    if (o.bet) { // 加碼引來的
      const [x, y] = footOf(o.x, o.y);
      ring(x, y - 24, 74, '#ffd34d', 620, 7, 1);
      text('加碼的來了！', x - 30, y - 96, '#ffd34d', 17, 1500, 12);
      play('roar', { rate: 1.35, vol: 0.6 });
    }
    if (!e.boss) return;
    say(foeName(o.id), `${BOSSES[o.id].text}${fight.friends.some(u => u.d.pacts.includes('hold')) ? '。控制的夥伴會去打斷' : ''}`, '#ff9ab0', 2600);
    play('roar', { rate: 0.85, big: 1.2 });
    shake(400, 3);
  },
  swing(e) {
    const u = friend(e.uid);
    const o = enemy(e.to);
    const v = lookAt(e.uid);
    v.swing = now;
    if (u.d.spot === 'road') {
      v.lunge = now;
      v.dir = o.x < u.x - 0.2 ? -1 : 1;
    } else if (SHOT[u.id]) fly(midF(u), midE(o), RANGED, u.id === 'sagitta' ? 14 : u.id === 'fennec' ? 40 : 22, SHOT[u.id]);
  },
  aim(e) { // 頭目開始準備出招；打不斷的那次圈是灰的
    const o = enemy(e.uid), [x, y] = midE(o);
    play('roar', { rate: 1.35, vol: 0.55 });
    ring(x, y, 70, o.wary ? '#c9c2d8' : CASTING[o.id], 420, 7, 1);
  },
  cut(e) { // 打斷了：從出手的人拉一道光過去
    const o = enemy(e.uid), [x, y] = midE(o), by = friend(e.by);
    play('clash', { rate: 1.25, big: 0.6 });
    play('shine', { rate: 1.5, vol: 0.6 });
    shake(180, 3);
    if (by) {
      const a = midF(by);
      lookAt(by.uid).cast = now;
      chip(by.uid);
      add(420, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 2); const p = string(a, [x, y], Math.min(1, k * 4), -30); stroke(p, '#3a1c70', 12 * (1 - k) + 3); stroke(p, '#c9a4ff', 6 * (1 - k) + 2); });
      add(420, k => { ctx.globalAlpha = 1 - k; stroke(oval(a[0], cellFoot(by.cell)[1], 40 * Math.sqrt(k), 0.36), '#c9a4ff', 6); });
    }
    ring(x, y, 96, '#c9a4ff', 460, 12, 1);
    add(460, k => { for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.globalAlpha = 1 - k; stroke(new Path2D(`M${x + d[0] * (18 + 44 * k)} ${y + d[1] * (18 + 44 * k)}l${d[0] * 20} ${d[1] * 20}`), '#ffffff', 6 * (1 - k) + 1); } });
    text('打斷！', x, headE(o) - 14, '#e2ccff', 24, 1100, 14);
  },
  sweep(e) { // 巴什姆橫掃：尾巴繞一圈
    const o = enemy(e.uid), [x, y] = footOf(o.x, o.y), R = MOVES.bashmu.r * TW;
    play('bump', { rate: 0.6, big: 0.9 });
    shake(260, 4);
    add(420, k => {
      ctx.globalAlpha = Math.min(1, (1 - k) * 2);
      const a = -0.6 + k * 7;
      for (const [c, w, r] of [['#5a2c14', 20, 0.86], ['#e8b864', 14, 0.86], ['#fff0c0', 5, 0.95]]) { const p = new Path2D(); p.ellipse(x, y - 8, R * r, R * r * (TH / TW), 0, a - 1.9, a); stroke(p, c, w * (1 - k * 0.6)); }
      bits(x, y - 6, R, 16, k, '#e8c888', 9);
    });
  },
  crouch(e) { play('flip', { rate: 1.5, vol: 0.7 }, 200); },
  ram(e) { // 快跑怪撞上只擋得住 1 隻的夥伴
    const [x, y] = midF(friend(e.to));
    play('bump', { rate: 0.75, big: 0.7 });
    shake(180, 3);
    impact(x + 14, y, true);
    ring(x + 10, y, 46, '#ff8a4a', 300, 8, 1);
  },
  bonk(e) { // 撞到擋得住的夥伴：自己暈了
    const [x, y] = midF(friend(e.to));
    play('clash', { rate: 0.8, big: 0.4 });
    ring(x + 20, y, 40, '#ffffff', 300, 7, 1);
    text('撞暈了', midE(enemy(e.uid))[0], headE(enemy(e.uid)) - 14, '#ffe27a', 14, 900, 12);
    lookAt(e.to).cast = now;
  },
  trip(e) { text('衝不出去', midE(enemy(e.uid))[0], headE(enemy(e.uid)) - 14, '#8df09a', 13, 800, 10); },
  hit(e) {
    const o = enemy(e.uid);
    if (['burn', 'lava', 'bus'].includes(e.how)) return; // 一直在掉的血不跳數字，看血條和火就知道
    if (e.how === 'art') { // 盟約絕技
      struck(e.uid, 900);
      return pop(e.uid, e.n, { bythos: 'wet', shamayim: 'zap', nemora: 'thorn' }[fight.last] ?? 'big', midE(o)[0], headE(o) - 11, true);
    }
    if (e.how === 'tie') { // 紅線把痛傳過來
      play('vine', { vol: 0.5, rate: 1.7 }, 200);
      struck(e.uid, 500);
      return pop(e.uid, e.n, 'hell', midE(o)[0], headE(o) - 11);
    }
    if (e.how === 'bell') { // 最後的鐘：全場一起震
      struck(e.uid, 900);
      return pop(e.uid, e.n, 'soul', midE(o)[0], headE(o) - 11, true);
    }
    if (e.how === 'shade') { // 影子兵撲上來炸開
      const [x, y] = midE(o);
      play('ink', { rate: 1.3 }, 120);
      struck(e.uid);
      ring(x, y, 44, '#8a5cdc', 320, 7, 1);
      add(400, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 2); for (let i = 0; i < 9; i++) ball(x + Math.cos(i * 0.7) * 44 * Math.sqrt(k), y + Math.sin(i * 0.7) * 32 * Math.sqrt(k), 9 * (1 - k * 0.7), i % 3 ? '#2a1a48' : '#8a5cdc'); });
      return pop(e.uid, e.n, 'dark', x, headE(o) - 11, true);
    }
    if (e.how === 'soul') { // 靈體撞一下
      const [x, y] = midE(o);
      play('spell', { vol: 0.4, rate: 1.6 }, 160);
      ring(x, y, 24, '#9af0d4', 260, 5, 1);
      struck(e.uid, 500);
      return pop(e.uid, e.n, 'soul', x, headE(o) - 11);
    }
    if (e.how === 'sting') { // 蜜蜂：小小叮一下
      play('gem', { vol: 0.35, rate: 1.7 }, 160);
      return pop(e.uid, e.n, e.weak ? 'hard' : 'hit', midE(o)[0], headE(o) - 11);
    }
    const u = friend(e.by);
    const land = () => {
      struck(e.uid, o.boss ? 900 : SQUASH);
      if (e.how === 'zap') play('kanaf', { vol: 0.5 }, 400);
      else if (!['claw', 'splash', 'bolt', 'pop', 'ult', 'boom', 'hell', 'order'].includes(e.how)) play(HIT[u.id] ?? 'bump', { rate: u.id === 'sagitta' ? 1.5 : e.weak ? 0.8 : 1 }, 100);
      const [x, y] = midE(o);
      const big = ['bolt', 'claw', 'splash', 'ult', 'hell'].includes(e.how);
      const zap = e.how === 'bolt' || (e.how === 'ult' && ['shamayim', 'volta', 'kanaf'].includes(u.ult.id));
      if (e.how === 'hell') add(420, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 2); for (let i = 0; i < 5; i++) blit(ctx, blaze(Math.floor(k * 9 + i), true), x + (i - 2) * 13, y + 22 - Math.sin(k * 3 + i) * 12); });
      const kind = e.weak ? 'hard' : { hell: 'hell', bolt: 'zap', zap: 'zap', thorn: 'thorn', splash: 'wet', claw: 'big', ult: zap ? 'zap' : 'big' }[e.how] ?? 'hit';
      pop(e.uid, e.n, kind, x, headE(o) - 11, big);
      impact(x, y, big);
      if (e.weak && !(told[o.id] > 1)) { // 灰色數字是什麼意思：一種怪一波說兩次就好
        told[o.id] = (told[o.id] ?? 0) + 1;
        text(o.link ? '護盾' : '太硬', x + 28, headE(o) + 4, '#cbc4d8', 12, 700, 8);
      }
      if (zap) lightning(x, y);
      if (e.how === 'claw') add(200, k => {
        ctx.globalAlpha = 1 - k * k;
        for (const d of [-9, 0, 9]) {
          const p = new Path2D(`M${x - 13} ${y + d - 13}Q${x + 12} ${y + d} ${x - 10 + 8 * k} ${y + d + 15}`);
          stroke(p, '#e2873b', 5);
          stroke(p, '#fff6c4', 2.4);
        }
      });
    };
    if (e.how === 'zap') {
      const [a, b] = [midF(u), midE(o)];
      add(170, k => {
        ctx.globalAlpha = 1 - k;
        const p = new Path2D();
        for (let i = 0; i <= 5; i++) p.lineTo(a[0] + ((b[0] - a[0]) * i) / 5 + (i % 5 ? rnd(-8, 8) : 0), a[1] + ((b[1] - a[1]) * i) / 5 + (i % 5 ? rnd(-8, 8) : 0));
        stroke(p, '#7fb8ff', 6);
        stroke(p, '#fffbe0', 2.4);
      });
    }
    if (e.how === 'order') fly(midF(u), midE(o), RANGED, 30, SHOT.aquila); // 阿奎菈點名：每個人都補一下，再遠也飛過去
    if (['shot', 'magic', 'arrow', 'order'].includes(e.how)) afterFly(land);
    else land();
  },
  clang(e) { // 厚殼：這一下沒打痛
    const o = enemy(e.uid);
    const land = () => {
      const [x, y] = midE(o);
      play('clash', { vol: 0.5, rate: 1.5 }, 90);
      struck(e.uid, 500);
      ring(x, y, 26, '#dfe6ff', 220, 4, 1);
      if (!e.n) text('殼破了！', x, headE(o) - 6, '#ffe27a', 16, 1100, 12); // 還剩幾下寫在牠頭上
    };
    if (['shot', 'magic', 'arrow'].includes(e.how)) afterFly(land);
    else land();
  },
  nurse(e) {
    const o = enemy(e.uid);
    const [x, y] = footOf(o.x, o.y);
    play('heal', { rate: 0.8, vol: 0.7 }, 300);
    ring(x, y, T.elite.near * TW, '#8df09a', 520, 6, TH / TW);
    text('補血', midE(o)[0], headE(o) - 8, '#8df09a', 14, 800, 12);
  },
  guard(e) { // 凱蘿妮替夥伴擋
    const [a, b] = [friend(e.uid), friend(e.to)];
    if (since(lookAt(e.uid), 'guarded') < 500) return;
    lookAt(e.uid).guarded = now;
    lookAt(e.uid).cast = now;
    speak(e.uid, a.d.shout);
    fly(midF(a), midF(b), 200, 16, (x, y) => { ball(x, y, 9, '#1d5560'); ball(x, y, 7, '#7fd8bd'); ball(x - 2, y - 2, 2.5, '#d2fbe2'); });
  },
  pump(e) {
    const [x, y] = midF(friend(e.uid));
    ring(x, y + 14, 34, '#ffe27a', 380, 5);
    bits(x, y, 26, 7, 0.2, '#ffe27a', 5);
  },
  nap(e) {
    const o = enemy(e.uid);
    for (const [i, s] of ['z', 'Z', 'Z'].entries()) delay(() => text(s, midE(o)[0] + 8 + i * 9, headE(o) - 2 - i * 7, '#dbe8ff', 13 + i * 3, 900, 16), i * 140);
  },
  boom(e) {
    const [x, y] = midE(enemy(e.uid));
    afterFly(() => {
      play('bump', { rate: 0.7, big: 0.3 }, 120);
      shake(120, 2);
      ring(x, y + 12, 1.2 * TW, '#ffb347', 340, 9, 0.6);
      add(360, k => {
        ctx.globalAlpha = Math.min(1, (1 - k) * 2);
        for (let i = 0; i < 8; i++) ball(x + Math.cos(i * 0.785) * 62 * Math.sqrt(k), y + 6 + Math.sin(i * 0.785) * 34 * Math.sqrt(k), 13 * (1 - k * 0.7), ['#ff8a3c', '#ffd34d', '#fff6c4'][i % 3]);
      });
    });
  },
  cast(e) {
    const u = friend(e.uid);
    if (u.five) prism(...midF(u), 50);
    lookAt(e.uid).cast = now;
    speak(e.uid, u.d.shout);
    chip(e.uid);
    const [tune, rate] = [CAST[u.id] ?? []].flat();
    if (tune) play(tune, { rate: rate ?? (tune === 'slash' ? 0.8 : 1) }, 300);
    if (u.id === 'ultima') { // 鐘聲一圈一圈傳到全場
      const [x, y] = cellFoot(u.cell);
      shake(260, 3);
      for (const wait of [0, 170, 340]) add(900, k => { ctx.globalAlpha = 0.85 * (1 - k); stroke(oval(x, y - 20, view.w * 0.85 * Math.sqrt(k), TH / TW), wait === 170 ? '#ffe27a' : '#7fe0c8', 9 * (1 - k) + 2); }, wait);
    }
    if (['nebula', 'kanaf', 'pelagos', 'agna', 'cyanea', 'domina', 'signa', 'asphodel', 'resona'].includes(u.id)) {
      const [x, y] = cellFoot(u.cell);
      add(420, k => { // 亮一下範圍
        ctx.globalAlpha = 0.5 * (1 - k);
        stroke(oval(x, y, u.d.range * TW * Math.sqrt(k), TH / TW), colorOf(u.id), 5);
      });
    }
    if (u.id === 'marea') for (const wait of [0, 150]) add(560, k => { // 退潮：從營地往外推
      ctx.globalAlpha = 0.8 * (1 - k);
      const x = view.w * (0.1 + k * 0.9);
      for (let i = 0; i < 9; i++) stroke(new Path2D(`M${x - 30} ${170 + i * 34}q22 -12 34 6`), i % 2 ? '#8fdcff' : '#dff6ff', 5);
    }, wait);
    if (u.id === 'nebula') for (const o of fight.foes) if (!o.out && Math.hypot(o.x - u.x, o.y - u.y) <= u.d.range) {
      const [x, y] = midE(o);
      add(520, k => {
        cloud(x, y - 52, 1);
        for (let i = 0; i < 5; i++) stroke(new Path2D(`M${x - 14 + i * 7} ${y - 38 + ((k * 90 + i * 13) % 42)}v7`), '#8fdcff', 2.4);
      });
    }
    if (u.id === 'tetra') {
      const [x, y] = midF(u);
      add(320, k => {
        ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 9; i++) ball(x + 20 + k * 70 + (i % 3) * 8, y - 16 + i * 4, 6 * (1 - k * 0.5), i % 2 ? '#8fdcff' : '#dff6ff');
      });
      shake(140, 2);
    }
  },
  candy(e) { // 朵琪雅：怪變成糖果
    const o = enemy(e.uid), [x, y] = midE(o);
    play('pop', { rate: 1.3, vol: 1.4 }, 120);
    ['#ffffff', '#ff8cba', '#aeeed8'].forEach((c, i) => add(480, k => bits(x, y, 40 + i * 16, 10, k, c, 9), i * 40));
  },
  bind(e) { // 莫伊拉：紅線從她手上飛到每一隻
    const a = midF(friend(e.uid)), list = e.to.map(enemy);
    for (const o of list) add(300, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 4); red(string(a, midE(o), Math.min(1, k * 2), -26)); });
  },
  mark(e) { // 阿奎菈點名：大家一起打這一隻
    play('shine', { rate: 1.4, vol: 0.7 }, 200);
    const o = enemy(e.uid);
    add(900, k => {
      const [x, y] = midE(o), r = (o.boss ? 58 : 30) + 44 * (1 - Math.min(1, k * 4));
      ctx.globalAlpha = Math.min(1, (1 - k) * 4);
      for (const [c, w] of [['#14305c', 7], ['#ffffff', 3.4]]) {
        stroke(oval(x, y, r), c, w);
        for (let i = 0; i < 4; i++) { const [p, q] = [Math.cos(i * 1.5708 + k * 1.2), Math.sin(i * 1.5708 + k * 1.2)]; stroke(new Path2D(`M${x + p * (r - 9)} ${y + q * (r - 9)}L${x + p * (r + 10)} ${y + q * (r + 10)}`), c, w); }
      }
    });
  },
  dash(e) { // 希洛可：坐飛毯飛到那一格，落地的風往外推
    const [a, b] = [e.from, friend(e.uid).cell].map(cellFoot);
    Object.assign(lookAt(e.uid), { dash: now, from: a });
    if (e.had) text('先放手了', a[0], a[1] - 50, '#ffd0a0', 12, 900, 12);
    add(460, k => { ctx.globalAlpha = 1 - k; for (const [d, c] of [[-34, '#35b8b0'], [-24, '#e0466a']]) stroke(string([a[0], a[1] + d], [b[0], b[1] + d], Math.min(1, k * 2), -34), c, 7 * (1 - k) + 1); });
    for (const wait of [DASH, DASH + 110]) add(520, k => { ctx.globalAlpha = 1 - k; stroke(oval(b[0], b[1] - 6, 1.6 * TW * Math.sqrt(k), TH / TW), wait > DASH ? '#fff2cc' : '#e8b864', 11 * (1 - k) + 2); bits(b[0], b[1] - 6, 96, 12, k, '#e8b864', 8); }, wait);
  },
  wet() {}, // 淋濕、點燃、變慢：看牠頭上的小圖示
  light() {},
  slow() {},
  push(e) {
    const [x, y] = midE(enemy(e.uid));
    add(300, k => { ctx.globalAlpha = 1 - k; for (const d of [-14, 0, 14]) stroke(new Path2D(`M${x - 34 + 22 * k} ${y + d}h${22 * (1 - k)}`), '#8fdcff', 4); });
  },
  heal(e) {
    const [u, by] = [friend(e.uid), friend(e.by)];
    lookAt(e.uid).healed = now;
    const [x, y] = midF(u);
    fly(midF(by), [x, y], 180, 20, (a, b) => ball(a, b, 5, '#a8ffc0'));
    pop(e.uid, e.n, 'heal', ...foot(u, 1));
  },
  shield(e) {
    const [u, by] = [friend(e.uid), friend(e.by)];
    fly(midF(by), midF(u), 220, 26, (x, y) => cloud(x, y, 0.9));
  },
  block(e) {
    const u = friend(e.uid), [x, y] = midF(u);
    if (since(lookAt(e.uid), 'safe') > 700) text(u.hide > 0 ? '沒打到' : '擋住', ...foot(u, 1), '#cfe6ff', 12, 700, 8);
    lookAt(e.uid).safe = now;
    add(260, k => {
      ctx.globalAlpha = 1 - k;
      for (const d of [-1, 1]) cloud(x + d * 30 * k, y - 12 * k, 0.8);
    });
  },
  ouch(e) {
    const u = friend(e.uid);
    struck(e.uid);
    pop(e.uid, e.n, 'ouch', ...foot(u, -1));
  },
  bite(e) { lookAt(e.uid).bite = now; },
  bare(e) { // 裝甲強化：出手之後露出弱點
    const [x, y] = midE(enemy(e.uid));
    play('clash', { rate: 1.6, vol: 0.5 }, 200);
    ring(x, y, 38, '#ffe27a', 300, 6, 1);
  },
  warn({ lane }) { // 等一下要打的格子亮起來：一整條路，或試煉「頭目新招」的紅色格子
    const { warn } = fight.marks[0], name = map.routes[lane]?.name;
    if (name) say(`要打${name}了！`, `${warn} 秒後，那條路上的夥伴掉 ${T.lane.hurt * 100}% 的血`, '#ff8aa4', warn * 1000);
    else say(`${SHAPES[run.wave.boss].name}要來了！`, `${warn} 秒後打紅色的格子`, '#ff8aa4', warn * 1000);
    play('roar', { rate: 1.25, vol: 0.7 });
  },
  omen({ cells }) {
    const [name, draw] = SLAMS[run.wave.boss];
    shake(300, 4);
    play(name, { rate: 0.75, big: 1.3 });
    cells.forEach((c, i) => {
      const [x, y] = cellFoot(c);
      add(760, k => {
        ctx.globalAlpha = Math.min(1, (1 - k) * 3);
        draw(x, y, Math.sin(Math.min(1, k * 1.15) * Math.PI), k, i);
      }, i * 40);
    });
  },
  eat(e) {
    const u = friend(e.by);
    const [x, y] = midF(u);
    if (e.all) lookAt(e.uid).eaten = cellFoot(u.cell);
    add(420, k => jaws(x + 14, y, 32, k));
    text(e.all ? '吃掉！' : '咬一大口！', x, y - 40, '#8fdcff', 17, 1000, 18);
  },
  grow(e) {
    lookAt(e.uid).grew = now;
    const [x, y] = midF(friend(e.uid));
    text(`攻 +${e.n}`, x, y - 28, '#d8ff9a', 12, 700, 14);
    chip(e.uid);
  },
  up(e) {
    const [x, y] = midF(friend(e.uid));
    text('站起來了！', x, y - 40, '#9be06a', 14, 1200, 16);
    ring(x, y + 20, 36, '#9be06a', 420, 5);
    play('levelUp', { vol: 0.5 });
  },
  down(e) {
    const u = friend(e.uid);
    lookAt(e.uid).down = now;
    const [x, y] = midF(u);
    if (u.id !== 'sprout') text(`${defName(selfId(u))}倒下了`, x, y - 40, '#ffb3c6', 14, 1300, 14);
    play('fall');
  },
  sprout(e) {
    const u = friend(e.uid);
    pops.set(u.uid, now);
    const [x, y] = cellFoot(u.cell);
    ring(x, y, 28, '#9be06a', 380, 4);
  },
  kill(e) {
    const o = enemy(e.uid);
    const wait = o.boss || lookAt(e.uid).eaten ? 0 : 240; // 先把最後一下的動作做完（遠攻要等飛到）
    lookAt(e.uid).gone = now + wait;
    const [x, y] = midE(o);
    if (!o.boss) {
      poof(x, y, wait);
      if (o.bet) { // 加碼的倒了
        ring(x, y, 80, '#ffd34d', 560, 7, 1);
        add(700, k => bits(x, y, 86, 20, k, '#ffe27a', 9), wait);
        text(`擋下 ${fight.foes.filter(x => x.bet && x.out && !x.leaked).length}／${betOf(run.wave)}`, x, y - 50, '#ffd34d', 20, 1500, 16);
        play('pay', { big: 0.8 });
      }
      return play('pop', {}, 90);
    }
    for (const [dx, dy, w] of [[0, 0, 0], [-34, -22, 110], [36, 14, 200], [4, -40, 300]]) poof(x + dx, y + dy, w);
    flare('255, 255, 240', 0.8, 800);
    shake(600, 5);
    play('die', { rate: 0.8 });
    play('bossDown', { big: 1.6 });
    say('黑霧散了！', `${foeName(o.id)}恢復原狀`, '#fff3b0', 1900);
  },
  leak(e) {
    lookAt(e.uid).gone = now;
    const [x, y] = footOf(0, 2);
    text(`漏掉了 -${e.n} 心`, x + 30, y - 66, '#ff6b88', 17, 1400, 20);
    flare('255, 60, 90', 0.3, 320);
    shake(220, 4);
    play('leak', { big: 0.6 }, 300);
    if (run) hearts(run.hearts - fight.hearts);
    if (run && betOf(run.wave) && !fight.lost) {
      fight.lost = true;
      say('加碼失敗', '漏掉一隻，這次沒有獎勵', '#ffb0c0', 1500);
    }
  },
  mend(e) {
    const o = enemy(e.uid);
    play('heal', { rate: 0.7 });
    const [x, y] = midE(o);
    ring(x, y, 80, '#8df09a', 520, 10, 1);
    add(700, k => { ctx.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const [a, b] = [x + ((i * 37) % 90) - 45, y + 40 - k * 90 - (i % 3) * 14]; ctx.fillStyle = '#8df09a'; ctx.fillRect(a - 2, b - 6, 4, 12); ctx.fillRect(a - 6, b - 2, 12, 4); } });
    text(`補血 +${e.n}`, x, headE(o) - 12, '#8df09a', 15, 1000, 16);
  },
  glare(e) {
    const [x, y] = midE(enemy(e.uid));
    add(700, k => {
      ctx.globalAlpha = 0.5 * (1 - k);
      ball(x, y - 30, 190 * Math.sqrt(k), '#fff3b0');
    });
    play('shine', { rate: 0.6 });
  },
  strike(e) {
    const [x, y] = midF(friend(e.uid));
    lightning(x, y);
    play('kanaf');
    flare('210, 220, 255', 0.2, 160);
  },
  hiss() { play('spell', { rate: 0.6, vol: 0.8 }); }, // 噴口冒煙
  vent() {
    play('spell', { rate: 0.8, big: 1 });
    play('bump', { rate: 0.6 });
    shake(220, 3);
    for (const c of map.vents) {
      const [x, y] = footOf(...xy(c));
      add(760, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 3); SLAMS.cerbos[1](x, y - 14, Math.sin(Math.min(1, k * 1.15) * Math.PI), k); });
    }
  },
  swell() { play('rain', { rate: 1.3, vol: 0.45 }); }, // 快漲潮了
  surge() {
    play('splash', { rate: 0.7, big: 0.6 });
    say('水流來了！', '沒被擋住的怪往前沖', '#9fe0ff', 900);
  },
  break(e) {
    const { path, bridge: [a, b] } = map.routes[e.route];
    const [x, y] = footOf((path[a][0] + path[b][0]) / 2, path[a][1]);
    shake(420, 4);
    play('die', { rate: 0.6, big: 0.8 });
    play('bump', { rate: 0.6 }, 0);
    for (let i = 0; i < 10; i++) {
      const [px, spin, wait] = [x - 60 + i * 12, rnd(-3, 3), rnd(0, 160)];
      add(800, k => {
        ctx.globalAlpha = 1 - k * k;
        ctx.translate(px, y - 14 + k * k * 120);
        ctx.rotate(spin * k);
        ctx.fillStyle = '#4a2c1c';
        ctx.fillRect(-6, -20, 12, 40);
        ctx.fillStyle = '#b27a46';
        ctx.fillRect(-5, -19, 10, 38);
      }, wait);
    }
    say('橋斷了！', `走路的怪全部改走${map.routes[1 - e.route].name}`, '#ffd0a0', 1700);
  },
  detour(e) {
    const [x, y] = footOf(e.x, e.y);
    Object.assign(lookAt(e.uid), { x: undefined, y: undefined, born: now });
    text('繞路', x, y - 40, '#d8b8ff', 13, 800, 14);
    add(420, k => {
      ctx.globalAlpha = 0.8 * (1 - k);
      for (let i = 0; i < 5; i++) ball(x + Math.cos(i * 1.3) * 26 * k, y - 18 + Math.sin(i * 1.3) * 20 * k, 13 * (1 - k * 0.4), i % 2 ? '#4a2a72' : '#6a4a9a');
    });
  },
  spill(e) {
    const [x, y] = midE(enemy(e.uid));
    play('splash', { vol: 0.5, rate: 1.4 }, 250);
    ring(x, y + 14, 92, '#8fdcff', 420, 6, 0.5);
    add(420, k => { for (let i = 0; i < 10; i++) ball(x + Math.cos(i * 0.63) * 84 * k, y + Math.sin(i * 0.63) * 40 * k - Math.sin(k * Math.PI) * 26, 5 * (1 - k * 0.6), i % 2 ? '#4f86d8' : '#bfeaff'); });
  },
  pop(e) {
    const [x, y] = midE(enemy(e.uid));
    play('pop', { rate: 0.75, vol: 1.4 }, 120);
    add(480, k => {
      ctx.globalAlpha = Math.min(1, 2 - k * 2);
      for (let i = 0; i < 9; i++) {
        const [a, b] = [x + Math.cos(i * 0.7) * 74 * k, y + Math.sin(i * 0.7) * 34 * k - Math.sin(k * Math.PI) * 34];
        ball(a, b, 6.5, '#8a5a34');
        ball(a - 1.5, b - 1, 4.5, '#fff6dc');
        ball(a + 2.5, b + 1.5, 3, '#ffe27a');
      }
    });
  },
  relay(e) { // 五星「接力」：把力氣傳給旁邊
    const [a, b] = [friend(e.by), friend(e.uid)];
    fly(midF(a), midF(b), 260, 40, (x, y) => { ball(x, y, 9, '#7a2c6c'); ball(x, y, 7, '#ffb0f0'); ball(x - 2, y - 2, 2.5, '#ffffff'); });
    text('接力！', midF(b)[0], midF(b)[1] - 50, '#ffb0f0', 14, 1000, 14);
  },
  ward(e) { // 緊急後送：快倒下的時候罩一層護盾
    const [x, y] = midF(friend(e.uid));
    play('shine', { rate: 0.8 }, 200);
    text('緊急後送！', x, y - 50, '#bff0ff', 15, 1000, 14);
    for (const c of ['#ffffff', '#5fc8f0']) ring(x, y, 52, c, 420, c === '#ffffff' ? 4 : 9);
  },
  hype(e) { // 席格娜的節拍
    const u = friend(e.uid);
    const [x, y] = cellFoot(u.cell);
    for (const wait of [0, 130]) add(420, k => { ctx.globalAlpha = 1 - k; stroke(oval(x, y, u.d.range * TW * Math.sqrt(k), TH / TW), '#ffb0d8', 6); }, wait);
  },
  breath(e) { // 刻洛斯噴火
    const [x, y] = midE(enemy(e.uid));
    play('roar', { rate: 1.1, big: 0.8 });
    shake(300, 3);
    for (let i = 0; i < 26; i++) add(620, k => {
      const a = Math.PI + (((i * 37) % 26) / 26 - 0.5) * 1.5, r = (40 + ((i * 53) % 60)) * (0.6 + k * 2);
      ctx.globalAlpha = Math.min(1, (1 - k) * 2);
      blit(ctx, blaze(Math.floor(k * 9 + i), i % 3 === 0), x + Math.cos(a) * r, y + 20 + Math.sin(a) * r * 0.7);
    }, (i % 6) * 40);
  },
  relic(e) { // 會自己發動的寶物
    const say2 = { hourglass: ['沙漏！', '有人快倒了，怪全部停住 2 秒'], whistle: ['嗶！', '沒被擋住的怪全部退回去'], bus: ['末班車來了！', '場上的怪每秒掉一截血，直到打完'], door: ['旋轉門！', '第一隻走進營地的怪，轉一圈回到入口'] }[e.id];
    if (say2) say(...say2, '#ffe27a', e.id === 'bus' ? 1900 : 1300);
    if (e.id === 'butterfly') { // 捕蝶網：從天上把飛的撈下來
      const [x, y] = midE(enemy(e.to[0]));
      text('抓下來了', x, y - 40, '#bfe6ff', 14, 900, 12);
      add(460, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 3); ults?.icon('butterfly', x + 26 - 34 * Math.min(1, k * 2), y - 60 + 52 * Math.min(1, k * 2), 52, -0.8 + 1.2 * Math.min(1, k * 2)); });
      return play('flip', { rate: 0.9 }, 200);
    }
    play(e.id === 'whistle' ? 'flip' : 'shine', { rate: 0.7, big: 0.8 });
    if (e.id === 'bus') flare('255, 200, 90', 0.35, 700);
    if (e.id === 'door') { // 轉到入口去，別讓牠從營地一路滑過去
      Object.assign(lookAt(e.to[0]), { x: undefined, y: undefined, born: now });
      const [x, y] = footOf(0, 2);
      add(1000, k => { ctx.globalAlpha = Math.min(1, k * 8, (1 - k) * 3); ults?.icon('door', x + 44, y - 40, 60); for (const d of [0, 2.1, 4.2]) ball(x + 44 + Math.cos(k * 14 + d) * 42, y - 12 + Math.sin(k * 14 + d) * 14, 5, '#ffe27a'); });
    }
    if (e.id === 'hourglass') flare('255, 236, 170', 0.4, 500);
    if (e.id !== 'magnet') return;
    const list = e.to.map(enemy).map(midE), [x, y] = list.reduce((m, p) => (p[0] > m[0] ? p : m));
    text('吸過來', x, y - 46, '#ffb0b8', 15, 1000, 14);
    for (const [a, b] of list) add(360, k => { ctx.globalAlpha = 1 - k; stroke(new Path2D(`M${a} ${b}L${a + (x - a) * k} ${b + (y - b) * k}`), '#e2506a', 6); });
  },
  art(e) { // 盟約絕技：畫面停一下，出力的人一起亮相，再放整個畫面的大場面（寫在 ults.js）
    const r = PACTS[e.id], wait = (fight.arts.find(a => a.id === e.id).used > 1 ? 650 : 1000) / Math.sqrt(set.speed), foes = e.to.map(enemy).filter(Boolean), by = e.by.map(friend);
    Object.assign(fight, { hush: now + wait, last: e.id });
    fx.length = texts.length = nums.length = 0;
    banner = null;
    for (const u of by) for (const ms of [0, wait]) delay(() => (lookAt(u.uid).cast = now), ms);
    e.by.forEach(chip);
    artRows();
    delay(() => { shake(700, 5); flare('255, 255, 255', 0.45, 260); }, wait);
    if (!ults) return say(`${r.art.name}！`, '', r.color, 1400);
    ults.art(e.id, { wait, name: r.art.name, home: r.name, color: r.color, who: [...new Set(by.map(selfId))].slice(0, 5), at: foes.map(midE), pals: fight.friends.filter(m => !m.down).map(m => cellFoot(m.cell)), road: [...new Set(map.routes.flatMap(l => l.path.map(([x, y]) => cellAt(x, y))))].filter(c => c >= 0).map(cellFoot), sec: (T.art.serusha.sec * 1000) / set.speed });
  },
  ult(e) { // 閃耀的大招：每一招長什麼樣子寫在 ults.js
    const u = friend(e.uid);
    const [x, y] = cellFoot(u.cell);
    const { id, name, far } = u.ult;
    const color = wearing('glow') || (PACTS[id]?.color ?? colorOf(id));
    const [R, flat] = [(far ? 1.2 : T.shine.range) * TW, TH / TW];
    lookAt(e.uid).cast = now;
    chip(e.uid);
    calls = now - calledAt < 1100 ? (calls + 1) % 3 : 0; // 接連放的大招，名字錯開寫
    calledAt = now;
    text(`${u.mirror ? '鏡中的' : ''}${name}！`, x, y - 96 - calls * 28, '#fff6c4', 24, 1300, 16);
    flare('255, 246, 214', 0.22, 300);
    shake(260, 3);
    ring(x, y - 8, R, '#ffffff', 460, 5, flat);
    ring(x, y - 8, R, color, 640, 11, flat);
    if (u.five) { // 五星：同一招，外面多一層彩色
      prism(x, y - 40, 110);
      for (let i = 0; i < 4; i++) ring(x, y - 8, R * (0.55 + i * 0.12), `hsl(${i * 90 + 20}, 95%, 72%)`, 520 + i * 90, 5, flat);
    }
    for (const k of u.mirror ? ['mimis', id] : [id]) ults?.show(k, { x, y, R, flat, color, home: footOf(0, 2), foes: e.to.map(enemy).filter(Boolean), at: e.to.map(enemy).filter(Boolean).map(midE), pals: fight.friends.filter(m => !m.down).map(m => cellFoot(m.cell)) });
  },
  echo(e) { // 蕾索娜：火和水從一隻連到旁邊的怪，火走上面、水走下面
    const a = midE(enemy(e.uid));
    fly(midF(friend(e.by)), a, 160, 24, SHOT.resona);
    e.to.forEach((uid, i) => {
      const b = midE(enemy(uid));
      for (const [edge, color, core, sag] of [e.burn && FIRE, e.wet && WATER].filter(Boolean)) add(620, k => {
        const q = Math.min(1, k * 2.4), p = string(a, b, q, sag), [x, y] = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * Math.PI) * sag];
        ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
        for (const [c, w] of [[edge, 9], [color, 5.5], [core, 2]]) stroke(p, c, w);
        if (q < 1) { ball(x, y, 8, edge); ball(x, y, 5.5, core); } else stroke(oval(b[0], b[1], 34 * Math.sqrt((k - 0.41) / 0.59), 0.8), color, 5 * (1 - k) + 1);
      }, 150 + i * 90);
    });
  },
  spread(e) { // 火柴盒：火跳到旁邊
    const [x, y] = midE(enemy(e.uid));
    play('spell', { vol: 0.5, rate: 1.3 }, 200);
    add(420, k => {
      ctx.globalAlpha = Math.min(1, (1 - k) * 2);
      for (let i = 0; i < 6; i++) blit(ctx, blaze(Math.floor(k * 8 + i), i % 2 === 0), x + Math.cos(i * 1.05) * 78 * k, y + 14 + Math.sin(i * 1.05) * 36 * k - Math.sin(k * Math.PI) * 24);
    });
  },
  dizzy(e) {
    const o = enemy(e.uid);
    text('撞暈了', midE(o)[0], headE(o) - 6, '#ffe27a', 13, 800, 12);
    play('bump', { rate: 0.7 }, 120);
  },
  coin(e) {
    const [x, y] = midE(enemy(e.uid));
    text('+1 金幣', x, y - 26, '#ffe27a', 16, 1100, 20);
    play('pay', { vol: 0.6 });
  },
  miss(e) { text('咬空了', midE(enemy(e.uid))[0], headE(enemy(e.uid)) - 6, '#d9c8ff', 13, 700, 12); },
  net(e) {
    const [x, y] = midE(enemy(e.uid));
    text('黏住了', x, headE(enemy(e.uid)) - 6, '#fff6dc', 14, 900, 12);
    add(500, k => {
      ctx.globalAlpha = 1 - k * k;
      for (let i = -2; i <= 2; i++) {
        stroke(new Path2D(`M${x - 24} ${y + i * 9}L${x + 24} ${y + i * 9 + 6}`), '#fff6dc', 2);
        stroke(new Path2D(`M${x + i * 10} ${y - 24}L${x + i * 10 + 6} ${y + 24}`), '#fff6dc', 2);
      }
    });
    play('place', { rate: 0.8 }, 200);
  },
  rocket() {
    say('煙火！', '場上的怪全部受傷', '#ffe27a', 1300);
    play('pullSSR', { big: 1.2 });
    flare('255, 240, 190', 0.4, 500);
    shake(300, 3);
    for (let i = 0; i < 6; i++) {
      const [x, y] = [view.w * (0.2 + 0.12 * i), 170 + (i % 3) * 70];
      ring(x, y, 70, `hsl(${i * 60}, 95%, 72%)`, 700 + i * 60, 7, 1);
      add(760, k => bits(x, y, 84, 20, k, i % 2 ? '#ffffff' : '#ffe27a', 9), i * 70);
    }
  },
  fog(e) { say(e.end ? '霧太濃了' : '霧越來越濃', e.end ? '夥伴快撐不住了，每秒都會痛' : '敵人越打越痛', '#d8b8ff', 1800); },
  stun() {},
  end() {
    if (!run || !betOf(run.wave) || fight.leaks) return;
    say('加碼成功！', `一隻都沒漏，+${betOf(run.wave) * T.bet.gold} 金幣`, '#ffd34d', 1600);
    play('pullSR', { big: 1 });
    flare('255, 236, 170', 0.4, 420);
  },
};

// 頭目新招打在一格上的樣子：[聲音, 怎麼畫]。up 從 0 長到 1 再回來，k 是時間 0～1
const SLAMS = {
  dryas: ['vine', (x, y, up) => { for (const d of [-1, 1, 0]) vine(x + d * 19, y + 10, up * (d ? 44 : 66), d || 1); }],
  bashmu: ['bump', (x, y, up, k) => { // 沙往下陷，周圍噴起來
    for (let i = 0; i < 3; i++) stroke(oval(x, y, 34 * (1 - ((k * 1.6 + i / 3) % 1)), 0.55), i % 2 ? '#fff0c0' : '#a8742c', 5);
    for (let i = 0; i < 8; i++) ball(x + (i - 3.5) * 9, y - up * (18 + (i * 23) % 30), 6 * (1 - k * 0.5), i % 2 ? '#f2cf86' : '#c8923e');
  }],
  lanterna: ['splash', (x, y, up) => { // 一根水柱
    const top = y - up * 88;
    for (const [w, c] of [[38, '#2f6fc0'], [26, '#6fc0ff'], [8, '#e8faff']]) stroke(new Path2D(`M${x} ${y + 2}V${top}`), c, w);
    for (const d of [-1, 0, 1]) ball(x + d * 15, top - 6 + Math.abs(d) * 7, 11, '#f4fdff');
    stroke(oval(x, y + 4, 30, 0.35), '#e8faff', 4);
  }],
  procella: ['kanaf', (x, y, up, k, i) => {
    const p = new Path2D(`M${x + 14} -10L${x - 12 + i * 3} ${y * 0.4}L${x + 11} ${y * 0.55}L${x} ${y}`);
    if (k < 0.45 || (k > 0.55 && k < 0.7)) for (const [w, c] of [[13, '#4f86ff'], [5, '#fffbe0']]) stroke(p, c, w);
    ball(x, y, 26 * (1 - k), '#fff3b0');
    stroke(oval(x, y + 2, 10 + 24 * k, 0.4), '#ffe27a', 4);
  }],
  cerbos: ['spell', (x, y, up, k) => { for (const d of [-1, 1, 0]) if (up > 0.15) { ctx.save(); ctx.translate(x + d * 19, y + 8); ctx.scale(1 + up * 0.6, up * (d ? 2 : 3)); blit(ctx, blaze(Math.floor(k * 9 + d + 1)), 0, 0); ctx.restore(); } }],
};
function shadeOf(o, x, y, grow) { // 怪自己的影子：同一個樣子、全黑、只有眼睛亮
  const look = foeLook(o), { top, wide, mid } = mobBox(o.id, look), boss = isBoss(o.id);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.25 + grow * 0.2, 1.5 * grow);
  drawMob(ctx, { ...look, id: o.id, x: 0, y: 0, coat: 'shade', flip: boss });
  ctx.restore();
  for (const d of [-1, 1]) ball(x + (boss ? -mid : mid) + d * Math.min(26, wide * 0.17), y - top * grow * 1.05, boss ? 7 : 4, '#ffdc8c');
}
let ults = null; // 閃耀的大招長什麼樣子：開始玩才載
const needUlts = lazy(() => import('./ults.js?v=6257fa20'), m => { ults = m.makeUlts({ ctx, add, shade: shadeOf, oval, stroke, fill, ball, bits, cloud, jaws, lightning, vine, play, flare, label, drawHero, calm, over: f => later.push(f), view: () => view, flame: (i, hot, x, y) => blit(ctx, blaze(Math.floor(calm ? 0 : i), hot), x, y), later: delay }); });

const faces = new Map();
// 牌上的圖：56×50 格，角色取上半身
function face(id, king = false) {
  const key = `${id}/${king}`;
  if (!faces.has(key)) {
    const c = document.createElement('canvas');
    const box = !hero(id) && mobBox(id, { king });
    const { top, wide } = isBoss(id) ? box : { top: 50, wide: 56 }; // Boss 畫整隻
    c.width = wide;
    c.height = top;
    const x = c.getContext('2d');
    if (isBoss(id)) drawMob(x, { id, x: wide / 2 - box.mid, y: top });
    else if (hero(id)) drawHero(x, { id, x: 28, y: 79 });
    else drawMob(x, { id, king, state: 'calm', x: 28 - box.mid, y: Math.max(49, box.top) });
    faces.set(key, c.toDataURL());
  }
  const i = el('img');
  i.alt = '';
  i.draggable = false;
  i.src = faces.get(key);
  return i;
}

// 介面 ------------------------------------------------------------------

const pactIcon = id => Object.assign(relicIcon(id), { className: 'pi', title: PACTS[id].name });
const pactTag = (id, str = PACTS[id].name) => { // 盟約的小牌子：圖＋名字
  const s = el('span', 'tag');
  s.style.setProperty('--c', PACTS[id].color);
  s.append(pactIcon(id), document.createTextNode(str));
  return s;
};
const tagsOf = id => {
  const s = el('span', 'tags');
  s.append(...UNITS[id].pacts.map(p => pactTag(p)));
  return s;
};
const farOf = u => (u.range > 3 ? '射程遠' : u.range > 2 ? '射程中' : '射程近');
const rare = (r, more = '') => { // 稀有度的牌子：名字和顏色都從 sim.js 的 RARITY 來
  const i = el('i', 'rare', r.name + more);
  Object.assign(i.style, { background: r.color, color: r.ink });
  return i;
};
const whereOf = id => {
  const u = UNITS[id];
  if (u.both) return el('span', 'where both', '路上高台都行');
  return el('span', `where ${u.spot}`, u.spot === 'road' ? `路上・擋 ${u.block} 隻` : `高台・${farOf(u)}`);
};
function card(id, onClick) {
  const u = UNITS[id];
  const b = button('card', undefined, onClick);
  b.style.setProperty('--c', colorOf(id));
  const side = el('div');
  const name = el('div', 'n', u.name);
  name.append(rare(rarityOf(id)));
  side.append(name, whereOf(id), el('div', 'nums2', u.atk ? `攻 ${u.atk}　血 ${u.hp}` : `血 ${u.hp}`));
  const strip = el('div', 'strip'); // 最上面一條：他的盟約。上場就會湊成的，直接寫會怎樣
  const link = linkOf(id);
  const n = pactsNow()[u.region].count, step = n && n < 4 && !onField(run).some(o => o.id === id) ? ` ${n + 1}/4` : ''; // 離絕技近一步
  strip.append(...(link ? [...u.pacts.map(pactIcon), el('b', '', `上場就${link}`)] : u.pacts.flatMap(p => [pactIcon(p), document.createTextNode(PACTS[p].name + (p === u.region ? step : ''))])));
  b.classList.toggle('linked', Boolean(link));
  b.append(strip, face(id), side, el('p', u.text(1).length > 32 ? 'long' : '', u.text(1)), ...(FIVE[id] ? [el('i', 'top5', '5★')] : [])); // 可以進化五星
  return b;
}
// 這個人上場，剛好湊成一種盟約嗎？
function linkOf(id) {
  const now = pactsNow();
  if ([...onField(run), ...guest(run.units, run.relics)].some(u => u.id === id)) return '';
  const p = UNITS[id].pacts.find(p => needOf(p)[now[p].level] === now[p].count + 1);
  return p ? PACTS[p].go[now[p].level] : '';
}
function hearts(n) {
  put($('hearts'), `♥ ${Math.max(0, n)}`);
  $('hearts').setAttribute('aria-label', `還有 ${n} 顆心`);
}
const unitOf = uid => run.units.find(u => u.uid === uid);
const starsOf = u => (u.five ? 5 : u.shine ? 4 : u.star); // 畫面上幾顆星：閃耀是四星，再進化是五星
const titled = u => `${u.five ? '' : u.shine ? '閃耀' : ''}${defName(selfId(u))}`;
const defName = id => UNITS[id]?.name ?? '小苗';
const selfId = u => u.skin ?? u.id; // 蜜米絲照著別人的時候，名字和臉還是她自己
const spotNow = u => (u.cell == null ? UNITS[u.id].spot : spot(u.cell)); // 四處為家的夥伴，看現在站哪
const reachOf = u => rangeOf(u.id, run.relics, spotNow(u), run.mist);
const canGo = (u, c) => canStand(u, c, map); // 這個人能不能站這一格
// 左邊的地區那一行：湊滿 4 種有哪個絕技，湊滿了寫一波放幾次，打架時寫放了沒
function artText(id, p) {
  const { name } = REGIONS[id].art, left = fight?.arts.find(a => a.id === id)?.left, times = n => (n > 1 ? ` ×${n}` : '');
  return p.level < 2 ? name : !fight ? name + times(1 + p.up) : left ? `${name} 準備好${times(left)}` : `${name} 放過了`;
}
function artRows() {
  for (const { id, left } of fight.arts) {
    const d = $('perks').querySelector(`[data-perk=${id}]`);
    if (!d) continue;
    put(d.lastChild, artText(id, fight.perks[id]));
    d.classList.toggle('ready', left > 0);
  }
}
let proud = { run: null, ids: [] }; // 湊滿的那一刻說一聲，一場一個地區說一次
function filled() {
  const now = pactsNow(), ids = Object.keys(REGIONS).filter(id => now[id].level > 1);
  const id = proud.run === run && ids.find(id => !proud.ids.includes(id)), r = REGIONS[id];
  proud = { run, ids: [...new Set([...(proud.run === run ? proud.ids : []), ...ids])] };
  if (!r || fight) return;
  say(`湊滿 4 種：有「${r.art.name}」了！`, r.art.text, r.color, 3200);
  play('pullSR', { big: 1.2 });
}
// 左邊盟約下面：霧象、條件、玩法
function noteRow(kind, id, icon, name, str, color) {
  const d = el('div', 'dark perk on note');
  d.style.setProperty('--c', color);
  d.dataset[kind] = id;
  d.append(Object.assign(relicIcon(icon), { className: 'pi' }), el('b', '', name), el('span', '', str));
  return d;
}

function render() {
  if (!run) return;
  put($('roundno'), `第 ${run.no} 波${run.no > T.waves ? '・無限' : ''}`);
  hearts(run.hearts - (fight?.hearts ?? 0) * (run.phase === 'shop' ? 1 : 0));
  const from = Math.max(0, run.waves.length - T.waves); // 無限模式只留最近幾波
  const brief = run.talents.includes('brief');
  const legs = []; // 同一張地圖的幾波排在一起，下面寫名字：一開場就看得到這一場走哪幾張
  run.waves.slice(from, run.no > T.waves ? undefined : lastOf(run)).forEach((w, k) => {
    const i = from + k, m = mapOf(w, i + 1);
    const crowned = (brief || i < seenTo(run)) && w.groups.some(g => g.elite); // 看得到哪一波有菁英怪
    const n = el('i', `${w.boss ? 'boss' : crowned ? 'crowned' : ''}${i < run.no - 1 ? ' done' : i === run.no - 1 ? ' now' : ''}`, w.boss ? '王' : '');
    n.dataset.wave = i + 1;
    if (i >= run.no && i < seenTo(run)) n.classList.add('seen');
    if (legs.at(-1)?.dataset.map !== m.id) {
      legs.push(el('div', 'leg'));
      legs.at(-1).dataset.map = m.id;
      legs.at(-1).append(el('span'), el('b', '', m.name));
    }
    legs.at(-1).firstChild.append(n);
    if (i === run.no - 1) legs.at(-1).classList.add('on');
  });
  $('track').replaceChildren(...legs);
  const chosen = el('div', 'line');
  filled();
  $('perks').replaceChildren(...Object.entries(pactsNow()).filter(([, p]) => p.count).sort((a, b) => Boolean(REGIONS[b[0]]) - Boolean(REGIONS[a[0]]) || b[1].level - a[1].level || b[1].count - a[1].count).map(([id, p]) => {
    const r = PACTS[id], core = REGIONS[id];
    const d = el('div', `dark perk${p.level ? ' on' : ''}${core ? ' core' : ''}${core && p.level > 1 ? ' full' : ''}`);
    d.style.setProperty('--c', r.color);
    d.append(pactIcon(id), el('b', '', r.name), el('i', '', core ? '●'.repeat(Math.min(4, p.count)).padEnd(4, '○') : `${p.count}/${needOf(id).at(-1)}`), el('span', '', core ? artText(id, p) : `${r.go[0]}${p.up ? '・強化' : ''}`));
    d.dataset.perk = id;
    return d;
  }), ...(run.mist ? [noteRow('mist', run.mist, 'mist', MISTS[run.mist].name, MISTS[run.mist].bad, '#a08ad0')] : []), ...run.rules.map(id => noteRow('rule', id, 'board', RULES[id].name, RULES[id].text, '#c23a55')), chosen);
  chosen.replaceChildren(...(run.hard.length ? [noteRow('hard', '1', 'oath', modeName(run.mode), '', '#e0506a')] : []), ...(run.ban ? [noteRow('ban', run.ban, 'ban', `封鎖${banName(run.ban)}`, '', '#8fb0ff')] : [])); // 出發前選的，排成一行才不佔地方
  renderRelics();
  trickText();
  $('gold').replaceChildren(document.createTextNode(String(run.gold)), el('small', '', '金幣'));
  const shut = run.stop !== 'recruit';
  $('roll').hidden = !canRoll(run);
  $('station').hidden = !shut;
  $('roll').parentElement.classList.toggle('tight', shut && canRoll(run)); // 兩顆都在的時候擠一點，下面的才不會被切掉
  if (shut) $('station').replaceChildren(relicIcon(run.stop), document.createTextNode(`回${STOPS[run.stop].name}`));
  const left1 = rollsLeft(run); // 補給限制：這一波還能換幾批
  const stuck = run.rules.includes('noroll') || !left1;
  const soon = peekRoll(run); // 預告單
  $('roll').disabled = stuck || run.gold < rollCost(run);
  $('roll').classList.toggle('free', !rollCost(run) && !stuck);
  $('roll').replaceChildren(document.createTextNode('換一批'), el('small', '', !left1 ? '本波換完了' : stuck ? '這一場不能換' : `${rollCost(run) ? '1 金幣' : `免費${run.free > 1 ? ` ×${run.free}` : ''}`}${left1 < 99 ? `・剩 ${left1} 次` : '（R）'}`));
  if (soon && !stuck) {
    const row = el('div', 'soon');
    row.append(...soon.map(face));
    row.title = `會來：${soon.map(defName).join('、')}`;
    $('roll').append(row);
  }
  const sure = run.rolled || !run.offers.some(o => o && UNITS[o.id].tier === treat(run)) ? 0 : treat(run); // 這一批一定有哪一種。買走了就不用再提醒
  $('opens').classList.toggle('new', sure > 0);
  if (sure) $('opens').style.setProperty('--c', RARITY[sure - 1].color);
  put($('opens').firstChild, sure ? `這批一定有${tierName(sure)}` : '這一波的機率');
  $('opens').lastChild.replaceChildren(...pages.oddsLine(run.pool, run.no));
  $('gift').hidden = !run.gifts.length && !run.prize;
  put($('gift'), run.gifts.length ? '領夥伴' : prizeName(run));
  const [n, max] = [onField(run).length, fieldMax(run.no, run.rules, run.crew)];
  put($('cap'), `上場 ${n}／${max}${has('emptychair') && n < max ? `　空椅子 +${Math.round((max - n) * RELICS.emptychair.n * 100)}%` : ''}`);
  $('cap').className = n < max && onBench(run).length ? 'room' : '';
  $('fight').disabled = !canFight(run);
  renderBet();
  $('omen').hidden = !has('crystal') || run.phase !== 'shop' || !canFight(run);
  if (!$('omen').hidden) { // 水晶球：站法沒變就不用再算一次
    const key = JSON.stringify([run.no, betOf(run.wave), run.units, optOf(run)]);
    if (omen[0] !== key) omen = [key, foresee(run)];
    $('omen').className = omen[1] ? 'bad' : '';
    $('omen').replaceChildren(relicIcon('crystal'), document.createTextNode(omen[1] >= run.hearts ? '會守不住' : omen[1] ? `會漏 ${omen[1]} 顆心` : '全部擋得住'));
  }
  $('offers').replaceChildren(...run.offers.map((o, i) => {
    if (!o) return el('div', 'gone');
    const price = priceOf(run, i);
    const poor = run.gold < price;
    const { slot, c, told } = marked(o.id, poor);
    c.dataset.offer = i;
    if (o.kept) c.classList.add('kept');
    if (poor) c.classList.add('poor');
    const cost = el('span', `cost${price < T.price ? ' less' : price > T.price ? ' more' : ''}`, String(price));
    cost.append(el('span', '', ' 金幣')); // 畫面窄的時候只留數字
    c.append(cost);
    c.setAttribute('aria-label', `買${UNITS[o.id].name}，${price} 金幣。${told}${UNITS[o.id].text(1)}`);
    const lock = button(`lock${o.kept ? ' on' : ''}`, o.kept ? '已留著' : '留著', () => hold(i));
    lock.title = '換一批和下一波都會留著。對牌按右鍵也可以';
    slot.append(lock);
    return slot;
  }));
  renderBench();
  renderCells();
  renderLanes();
  hint();
  if (run.phase === 'shop' && !fight && !busy) store();
  hoped = has('wish');
}
// 加碼：開打前多引幾隻強怪。第一場先學會打，過了第一隻 Boss 才出現
const canBet = () => !run.wave.boss && (saved.vet || saved.total.runs > 1 || run.no > T.bossAt[0]);
const boxLeft = () => (relicsLeft(run).length ? T.bet.chest - (run.bets % T.bet.chest) : Infinity); // 再擋下幾隻就有寶箱；寶物都拿完了就沒有
const boxText = () => (boxLeft() < Infinity ? `再擋 ${boxLeft()} 隻開寶箱` : '寶物都拿完了');
let newBet = 0; // 剛剛引來的是第幾隻：右邊那張跳一下
function renderBet() {
  const n = betOf(run.wave), next = betsOf(run.wave, run.no, run.ban)[n], most = T.bet.hp.length;
  $('bet').hidden = !canBet();
  $('betDown').hidden = !n;
  $('betUp').disabled = !next;
  const words = el('span');
  words.append(el('b', '', next ? '加碼' : '加滿了'), document.createTextNode('●'.repeat(n).padEnd(most, '○')));
  $('betUp').replaceChildren(words, ...(next ? [face(next.id, true)] : []));
  $('betUp').setAttribute('aria-label', next ? `加碼：再引一隻${foeName(next.id)}` : '加滿了');
  put($('bet').lastChild, n ? `全擋住 +${n * T.bet.gold} 金幣${n < boxLeft() ? '' : '＋寶箱'}` : boxText());
  $('fight').classList.toggle('bet', n > 0);
  $('fight').replaceChildren(document.createTextNode('開打'), ...(n ? [el('small', '', `加碼 ${n} 隻`)] : []));
}
function wager(d) { // 多引一隻、退掉一隻
  const n = betOf(run.wave) + d;
  if (!canShop() || !raise(run, n)) return;
  learned.bet = true;
  newBet = d > 0 ? n : 0;
  play(d > 0 ? 'roar' : 'flip', d > 0 ? { rate: 1.6, vol: 0.45 } : {});
  render();
  newBet = 0;
}
$('betUp').addEventListener('click', () => wager(1));
$('betDown').addEventListener('click', () => wager(-1));
let omen = ['', 0]; // 水晶球上次算的：[站法, 會漏幾顆心]
let hoped = false; // 許願星剛才還在不在
function hold(i) { // 留著這張牌，再按一次取消
  keep(run, i);
  play('click');
  render();
}
// 一張牌，加上「有 1 個」「升 ★★」「上場就湊成盟約」的提示
function marked(id, poor, onClick) {
  const slot = el('div', 'slot');
  const c = card(id, onClick);
  const [have, twos] = [1, 2].map(n => run.units.filter(u => u.id === id && u.star === n).length);
  const stars = have < 2 ? 0 : twos < 2 ? 2 : 3; // 拿了會升到幾星（兩個 ★★ 在等，就一路升到 ★★★）
  if (run.picks.includes(id)) c.append(Object.assign(el('i', 'star', '★'), { title: '核心夥伴' }));
  if (have) {
    c.classList.add(stars ? 'up' : 'same');
    c.append(el('span', 'flag', stars ? `升 ${'★'.repeat(stars)}` : '有 1 個'));
  }
  if (stars && !poor) { // 買得起又會升星：金光、掃過去的亮光、四個角閃星星
    slot.classList.add('up');
    slot.style.setProperty('--at', `${-(performance.now() % 2400)}ms`); // 畫面重畫時，動畫接著播、不從頭來
    c.append(el('i', 'sheen'), ...[0, 1, 2, 3].map(() => el('i', 'spark')));
  }
  slot.append(c);
  return { slot, c, told: stars ? `會升到 ${stars} 星。` : have ? '已經有 1 個。' : '' };
}
function renderRelics() {
  const core = button('dark relic core');
  core.dataset.core = '1';
  core.append(relicIcon('core'), el('span', '', String(run.cores)));
  core.setAttribute('aria-label', `星核 ${run.cores} 顆`);
  const ore = button('dark relic ore');
  ore.dataset.ore = '1';
  ore.append(relicIcon('ore'), el('span', '', String(run.ore)));
  ore.setAttribute('aria-label', `素材 ${run.ore} 個`);
  const bag = run.items.map(id => {
    const b = button('dark relic item');
    b.dataset.item = id;
    b.append(relicIcon(id));
    b.setAttribute('aria-label', `${ITEMS[id].name}：${ITEMS[id].text}`);
    return b;
  });
  $('relics').replaceChildren(...(run.cores ? [core] : []), ...(run.ore ? [ore] : []), ...bag, ...run.relics.map(id => {
    const b = button('dark relic');
    b.dataset.relic = id;
    b.append(relicIcon(id), el('span', '', id === 'photo' ? `${new Set(onField(run).map(u => UNITS[u.id].region)).size}/4` : ''));
    b.setAttribute('aria-label', `${RELICS[id].name}：${relicText(id)}`);
    return b;
  }));
}
function renderBench() {
  const sits = guest(run.units, run.relics);
  const seats = Array.from({ length: T.bench }, (_, i) => {
    const u = onBench(run).find(o => o.seat === i);
    const b = button(`seat${u ? ' full' : ''}${u?.five ? ' shine five' : u?.shine ? ' shine' : u && canShine(u) ? ' ready' : ''}${u && u.uid === selected ? ' sel' : ''}`);
    b.dataset.seat = i;
    if (!u) {
      b.setAttribute('aria-label', `待機區第 ${i + 1} 格：空的`);
      return b;
    }
    b.dataset.uid = u.uid;
    b.style.setProperty('--c', colorOf(u.id));
    b.append(face(u.id), el('span', '', u.star > 1 ? '★'.repeat(starsOf(u)) : ''), el('em', roams(u) ? 'both' : UNITS[u.id].spot, roams(u) ? '都能站' : UNITS[u.id].spot === 'road' ? '路上' : '高台'));
    const xp = trainOf(u);
    if (xp) {
      const d = el('b', `xp${u.star > 1 ? ' low' : ''}`);
      d.append(...Array.from({ length: xp.need }, (_, k) => el('u', k < xp.now ? 'on' : '')));
      b.append(d);
    }
    b.setAttribute('aria-label', `待機區：${UNITS[u.id].name}`);
    if (sits.includes(u)) { // 旁聽證：坐這裡也算進盟約
      b.classList.add('guest');
      b.append(el('i', '', '算盟約'));
    }
    return b;
  });
  const name = el('b', '', '待機區');
  $('bench').replaceChildren(name, ...seats);
}
// 能站的格子各一個透明按鈕：滑鼠、鍵盤都用它；有人的格子按鈕高一點，點到頭也算
function renderCells() {
  $('cells').replaceChildren(...Array.from({ length: COLS * ROWS }, (_, c) => c).filter(spot).map(c => {
    const u = run.units.find(o => o.cell === c);
    const [x, y] = xy(c);
    const up = spot(c) === 'high' ? RISE : 0;
    const more = u ? 34 : 0;
    const b = button('cell');
    b.dataset.cell = c;
    if (u) b.dataset.uid = u.uid;
    b.style.cssText = `left:${(left() + x * TW) * UI}px;top:${(TOP + y * TH - up - CAM - more) * UI}px;width:${TW * UI}px;height:${(TH + more) * UI}px;z-index:${u ? y + 1 : 0};touch-action:none`;
    b.setAttribute('aria-label', `${spot(c) === 'high' ? '高台' : '路'}第 ${x + 1} 行第 ${y + 1} 列：${u ? UNITS[u.id].name : '空的'}`);
    return b;
  }));
  $('cells').hidden = Boolean(fight);
}
function kindTag(id, elite, hunt, bet) {
  const f = FOES[id];
  return el('span', `kind ${bet ? 'bet' : elite ? 'elite' : f ? f.kind : 'king'}`, elite ? `${bet ? KINDS[f.kind].name : hunt ? '追擊' : '菁英'}・${ELITES[elite].name}` : f ? KINDS[f.kind].name : 'Boss');
}
function renderLanes() {
  $('lanes').replaceChildren(...map.routes.map((lane, r) => {
    const box = el('div', 'dark lane');
    const list = run.wave.groups.filter(g => g.route === r);
    box.append(...list.map(g => {
      const b = button(FOES[g.id] ? '' : 'boss');
      b.dataset.foe = g.id;
      if (g.elite) b.dataset.elite = g.elite;
      if (g.hunt) b.dataset.hunt = '1';
      if (g.bet) b.dataset.bet = g.bet, b.className = `bet${g.bet === newBet ? ' new' : ''}`;
      b.append(face(g.id, Boolean(g.elite)), document.createTextNode(g.elite ? '' : `×${g.n}`), kindTag(g.id, g.elite, g.hunt, g.bet));
      b.setAttribute('aria-label', `${g.bet ? '加碼的' : g.elite ? '菁英怪' : ''}${foeName(g.id)} ${g.n} 隻`);
      return b;
    }));
    box.hidden = !list.length;
    const row = lane.path[0][1]; // 最上面那排往下長、最下面那排往上長，才不會蓋到別的東西
    if (map.routes[1]?.path[0][1] === map.routes[0].path[0][1]) { // 兩條路同一個入口：一個在上、一個在下，寫清楚走哪條
      box.prepend(el('small', '', `走${lane.name}`));
      box.style.top = `${(TOP + (row + 0.5) * TH - CAM) * UI}px`;
      box.style.transform = `translateY(${r ? '5px' : 'calc(-100% - 5px)'})`;
      return box;
    }
    box.style.top = `${row === 0 ? 100 : row === ROWS - 1 ? 460 : (TOP + (row + 0.5) * TH - CAM) * UI}px`;
    box.style.transform = `translateY(${row === 0 ? 0 : row === ROWS - 1 ? -100 : -50}%)`;
    return box;
  }));
  $('lanes').hidden = Boolean(fight);
  $('lanes').style.setProperty('--k', run.wave.groups.length > 7 ? 0.6 : run.wave.groups.length > 4 ? 0.8 : 1);
  const k = UI / view.css, up = ui.getBoundingClientRect().top; // 擺好以後量一次：怪多的時候會疊到，從上往下推開，再從下往上收，不壓到地圖的說明和商店
  const list = [...$('lanes').children].filter(b => !b.hidden).map(b => {
    const r = b.getBoundingClientRect();
    return { b, was: (r.top - up) * k, h: r.height * k };
  }).sort((a, b) => a.was - b.was);
  let edge = 86;
  for (const o of list) edge = (o.y = Math.max(o.was, edge)) + o.h + 6;
  edge = 448;
  for (const o of list.reverse()) edge = (o.y = Math.min(o.y, edge - o.h)) - 6;
  for (const o of list) o.b.style.marginTop = `${o.y - o.was}px`;
}

// 說明小卡 ----------------------------------------------------------------

// 能力值：基礎 → 現在，下面列出每一筆加成從哪裡來。沒有加成的擠在同一行
function statBox(p, live) {
  const box = el('div', 'stats');
  const plain = [];
  const row = (name, base, now, list) => {
    if (!list.length) return plain.push(`${name} ${now}`);
    const d = el('div');
    d.append(el('b', '', name), document.createTextNode(`${base} → `), el('b', 'now', String(now)));
    const why = el('div', 'why');
    why.append(...list.map(str => el('i', '', str)));
    box.append(d, why);
  };
  const plus = list => ['夥伴', '寶物', '本場天賦', '永久天賦'].map(of => [of, list.filter(a => (a.name === '永久天賦' ? a.name : a.of ?? '夥伴') === of)]).filter(x => x[1].length) // 照從哪裡來分開寫
    .map(([of, l]) => `${of}｜${l.map(a => `${a.name === of ? '' : a.name}${a.k ? ` ${Number((a.k * 100).toFixed(1))}%` : ''} +${a.n}`.trim()).join('、')}`);
  const lit = live ? live.atk - p.atk.now : 0; // 露希歐這一波多亮了多少
  if (p.atk.now) row('攻擊', `基礎 ${p.atk.base}`, p.atk.now + lit, [...plus(p.atk.from), ...(lit ? [`夥伴｜越打越亮 +${lit}`] : [])]);
  row('血', `基礎 ${p.hp.base}`, live ? `${Math.max(0, Math.ceil(live.hp))}／${p.hp.now}` : p.hp.now, plus(p.hp.from));
  const sec = n => `${Number(n.toFixed(2))} 秒`;
  if (p.atk.now) row('多久打一下', sec(p.every.base), sec(p.every.now), p.every.from.map(a => `${a.name} 快 ${Math.round(a.n * 100)}%`));
  if (plain.length) box.prepend(el('div', '', plain.join('　')));
  return box;
}
// 變閃耀之前先看清楚：數字會變多少、多哪一招、兩條路各要什麼
function shinePreview(u, mine) {
  const ult = ultOf(u);
  const twin = twinOf(run, u);
  const [a, b] = [u, { ...u, shine: true }].map(x => powerOf(x, onField(run).map(o => (o === u ? x : o)), run.no, optOf(run)));
  const change = el('p', 'ult');
  change.append(el('b', '', '變閃耀（四星）之後'), el('br'), document.createTextNode(`攻 ${a.atk.now} → ${b.atk.now}　血 ${a.hp.now} → ${b.hp.now}`), el('br'), document.createTextNode(`多一個大招「${ult.name}」：${ult.text}`), el('small', '', '出手、被打、時間久了都會集能量，滿了自己放。什麼時候放，你來選'));
  const out = [change];
  if (mine && run.cores) out.push(button('shiny', '用星核變閃耀', () => doShine(u.uid)));
  if (mine && twin) out.push(button('shiny', '兩個三星合成', () => doShine(u.uid, fuse)), el('small', '', '合成不用星核，永久加成加在一起，再送你一個夥伴'));
  if (!mine && canShine(u)) out.push(el('small', 'got-it', '可以變閃耀了：點他一下'));
  else if (!run.cores && !twin) out.push(el('small', '', '要 1 顆星核（打贏 Boss 就有），或再湊一個一樣的三星'));
  return out;
}
// 四星 → 五星：這裡只說一句，三種效果在 risePage 看清楚再選
function riseBox(u, mine) {
  const box = el('div', 'ult five'), way = wayOf(u);
  if (way) box.append(el('div', '', `五星「${way.name}」：${way.text}`));
  else if (!FIVE[u.id]) return [el('small', '', '最高閃耀四星：史詩以上才能進化成五星')];
  else if (!mine || fight) return [];
  else box.append(el('div', '', `再進化成五星：${T.five.cost} 顆星核（現在 ${run.cores}）`), button('shiny', '看五星的三種效果', () => risePage(u.uid)));
  return [box];
}
// 選了這一種會變怎樣：拿現在場上的人算給他看
function wayPreview(u, way, n) {
  const next = { ...u, five: n }, swap = l => l.map(o => (o === u ? next : o));
  if (way.pact) {
    const [a, b] = [pactsNow(), bonuses(swap(run.units), optOf(run))].map(p => p[way.pact]), r = PACTS[way.pact];
    if (u.cell == null) return `「${r.name}」現在 ${a.count} 種。他上場才會多算`;
    return `「${r.name}」${a.count} 種 → ${b.count} 種${b.level > a.level ? `：馬上${r.go[b.level - 1]}` : ''}`;
  }
  if (way.free) {
    const free = x => Array.from({ length: COLS * ROWS }, (_, c) => c).filter(c => canGo(x, c)).length;
    return `能站的格子：${free(u)} 格 → ${free(next)} 格`;
  }
  if (way.relay || way.toll) {
    if (u.cell == null) return '他上場才看得到會傳給誰';
    const far = o => Math.hypot((o.cell % COLS) - (u.cell % COLS), Math.floor(o.cell / COLS) - Math.floor(u.cell / COLS));
    const pals = onField(run).filter(o => o !== u && far(o) <= T.five.near).sort((a, b) => far(a) - far(b)).slice(0, T.five.most).map(o => defName(o.id));
    return pals.length ? `現在會傳給：${pals.join('、')}` : '現在旁邊沒有人可以傳，先把夥伴排近一點';
  }
  return `改的是「${UNITS[u.id].shout}」這一招`;
}
function risePage(uid) { // 五星進化：要幾顆星核、數字變多少、三種效果各會改變什麼。選過的記在營地，之後每一場都一樣
  lay(() => {
    const u = unitOf(uid), field = onField(run), power = x => powerOf(x, field.map(o => (o === u ? x : o)), run.no, optOf(run));
    const [a, b] = [power(u), power({ ...u, five: 1 })], made = run.ways[u.id], short = T.five.cost - run.cores;
    const top = el('div', 'dark rise'), words = el('div');
    words.append(el('h2', '', `${defName(u.id)}：閃耀四星 → 五星`), el('p', '', `攻 ${a.atk.now} → ${b.atk.now}　血 ${a.hp.now} → ${b.hp.now}（+${FIVE[u.id][0].n * 100}%）`),
      el('p', short > 0 ? 'bad' : '', `要 ${T.five.cost} 顆星核，現在有 ${run.cores} 顆${short > 0 ? `，還差 ${short} 顆：打贏 Boss 會掉` : ''}`),
      el('small', '', made ? `你選過「${FIVE[u.id][made - 1].name}」，這一場就用它。想換的話，回營地到招募池點他，不用星核` : '選了會記住，之後的每一場都用這一種；想換可以回營地換，不用再花星核'));
    top.append(picture(u.id, 110, 104), words);
    const cards = pages.ways(u.id, made, (n, way) => {
      const go = button('shiny', made && made !== n ? '這一場不能選' : '進化，選這個', () => { unlay(); doShine(uid, (r, x) => rise(r, x, n)); });
      go.disabled = short > 0 || Boolean(made && made !== n);
      return [el('p', 'got-it', wayPreview(u, way, n)), go];
    });
    cards.classList.add('three');
    open(false, el('h1', '', '五星進化'), top, cards, button('plainbtn', '先不要', unlay));
  });
}
// 閃耀的夥伴：大招說明；選起來的時候，可以選什麼時候放、改放哪一招
function ultBox(u, mine) {
  const now = ultOf(u);
  const when = u.when ?? 'full';
  const box = el('div', 'ult');
  box.append(el('div', '', `大招「${now.name}」：${now.text}${u.aim ? `（${AIMS[u.aim].name}：${AIMS[u.aim].text}）` : ''}`));
  if (!mine) box.append(el('small', '', `什麼時候放：${WHEN[when].text}`));
  if (!mine || fight) return box;
  const row = (name, list) => {
    const d = el('div', 'opts');
    d.append(el('small', '', name), ...list.map(([str, on, more]) => {
      const b = button(on ? 'on' : '', str, () => {
        plan(run, u.uid, more);
        play('click');
        render();
        tipUnit(u, true);
      });
      b.setAttribute('aria-pressed', String(on));
      return b;
    }));
    box.append(d);
  };
  row('能量滿了，什麼時候放', Object.entries(WHEN).map(([id, w]) => [w.name, id === when, { when: id }]));
  box.append(el('small', '', `${WHEN[when].text}${when === 'full' ? '' : `；等超過 ${T.shine.wait} 秒就直接放`}`));
  if (run.talents.includes('learn')) row('旁通：換一招', [[ultOf({ id: u.id }).name, !u.alt, { alt: null }], ...Object.entries(REGIONS).filter(([id]) => id !== ultOf({ id: u.id }).id).map(([id, r]) => [r.ult.name, u.alt === id, { alt: id }])]);
  return box;
}
function tipUnit(u, mine) {
  const d = UNITS[u.id];
  const lv = u.lv ?? lvOf(u); // 打架時，蜜米絲的招式算照著的那個人的星星
  const live = fight && friend(u.uid);
  const top = el('div');
  top.append(el('strong', '', `${titled(u)}${u.star > 1 ? ` ${'★'.repeat(starsOf(u))}` : ''}`), rare(rarityOf(u.id)), tagsOf(u.id));
  const road = spotNow(u) === 'road';
  const block = blockOf(u.id, run.relics, spotNow(u));
  const extra = road ? (run.relics.includes('pot') ? '（大鐵鍋 +1）' : '') : `${run.relics.includes('rod') ? '（長釣竿：大一圈）' : ''}${run.mist === 'dense' ? '（濃霧：小一圈）' : ''}`;
  const twin = u.id === 'mimis' && u.cell != null && !fight ? actAs(u, onField(run)) : null; // 現在會照著誰
  const seen = u.skin ? `現在是${defName(u.id)}的倒影` : !twin ? '' : twin === u ? '旁邊沒有別的夥伴可以照：會自己上場' : `現在會照著${defName(twin.id)}${twin.star > 1 ? ` ${'★'.repeat(twin.star)}` : ''}：「${UNITS[twin.id].shout}」${UNITS[twin.id].text(lvOf(twin))}`;
  const nodes = [top, el('p', '', `「${d.shout}」${d.text(lv)}${u.forged ? '（強化過）' : ''}`), ...(seen ? [el('p', 'got-it', seen)] : []), statBox(live ? live.power : powerOf(u, onField(run), run.no, optOf(run)), live), el('small', '', `${road ? `站路上，一次擋 ${block} 隻` : `站高台，${farOf({ range: reachOf(u) })}`}${extra}${roams(u) ? '。路上和高台都能站' : ''}`)];
  const vows = pactsNow(), held = pactsOf(u, onField(run)).filter(p => vows[p]?.level && (live || u.cell != null)); // 他正在吃到的盟約
  if (held.length) nodes.push(el('small', '', `盟約｜${held.map(p => `${PACTS[p].name}：${PACTS[p].go[vows[p].level - 1]}${strong(vows[p].k)}`).join('、')}`));
  const gains = home.gains(run, ['charge', 'heal', 'guard']); // 攻擊和血在上面那一格，其他的在營地看得到
  if (gains.length) nodes.push(el('small', '', `永久天賦｜${gains.join('、')}`));
  if (d.pacts.includes('hold')) nodes.push(el('small', 'got-it', '頭目準備出招的時候，打得到牠就會去打斷（剛被打斷過的那次不行）'));
  if (u.star < 3 && !fight) {
    const xp = trainOf(u), up = '★'.repeat(u.star + 1);
    if (xp) nodes.push(el('small', 'got-it', `上場打仗會升星：守住 ${xp.need} 波升 ${up}，現在 ${xp.now}／${xp.need}。在待機區不算`));
    nodes.push(el('small', '', `三個一樣的${xp ? '也能' : ''}升 ${up}：${d.text(lv + 1)}`));
  }
  if (u.shine) nodes.splice(seen ? 3 : 2, 0, ultBox(u, mine), ...riseBox(u, mine));
  else if (u.star > 2 && !fight) nodes.push(...shinePreview(u, mine));
  if (mine) nodes.push(button('', '賣掉 +1 金幣', () => doSell(u.uid)));
  tip(nodes, mine);
}
const strong = k => (k ? `（強度 ${k > 0 ? '+' : ''}${Math.round(k * 100)}%）` : '');
function tipPerk(id) { // 盟約：要誰、湊幾種、有什麼用
  const r = PACTS[id];
  const list = fight ? fight.friends.filter(u => UNITS[u.id]) : onField(run);
  const p = pactsNow()[id];
  const field = onField(run);
  const on = new Set([...field, ...guest(run.units, run.relics)].filter(u => pactsOf(u, field).includes(id)).map(u => u.id)); // 場上的、旁聽證算進來的，蜜米絲還有她照著的那個人的
  const top = el('div');
  top.append(pactIcon(id), el('strong', '', r.name), document.createTextNode(`${REGIONS[id] ? '核心盟約' : '附加盟約'}・${p.count} 種`));
  const who = el('div', 'who');
  who.append(...Object.keys(UNITS).filter(k => on.has(k) || (UNITS[k].pacts.includes(id) && (run.pool.includes(k) || run.units.some(u => u.id === k)))).map(k => {
    const d = el('div', on.has(k) ? 'on' : '');
    const fed = id === 'tartaro' && fight ? list.filter(u => selfId(u) === k).reduce((n, u) => n + (u.did.blaze ?? 0), 0) : 0; // 誰疊了幾層
    d.append(face(k), el('span', '', fed ? `${UNITS[k].name} +${fed}` : UNITS[k].name));
    return d;
  }));
  if (id === 'tartaro' && fight && p.level) top.append(el('p', 'got-it', `現在 ${fight.blaze}／${T.blaze} 層：灼燒和塔塔羅的夥伴多痛 ${Math.round(fight.blaze * p.n * 100)}%。圖下面是誰疊了幾層`));
  if (id === 'serusha' && p.level) top.append(el('p', 'got-it', `一隻怪最多疊 ${fight ? fight.hot : T.maxBurn + pactsNow().burn.n + (run.mist === 'arid' ? 4 : 0)} 層`));
  const art = REGIONS[id]?.art;
  const extra = [p.up && !art && '本場已強化', run.flag === id && '盟約增員：本波多算 1 種', run.vow === id && '立約：本場多算 1 種', field.some(u => wayOf(u)?.pact === id || (wayOf(u)?.all && pactsOf(u, field).includes(id))) && '有五星的夥伴，多算 1 種', p.k && `永久天賦：強度 ${p.k > 0 ? '+' : ''}${Math.round(p.k * 100)}%${r.grow ? `，${r.grow(p.k)}` : ''}`].filter(Boolean).join('；');
  tip([top, ...needOf(id).map((n, i) => el('p', p.level > i ? 'got-it' : '', `${n} 種不一樣的：${r.text(p.level === i + 1 ? p.n : r.n[i])}`)), art && el('p', p.level > 1 ? 'got-it' : '', `4 種還有全隊絕技「${art.name}」：${art.text}`), art && el('small', '', `一波自動放 ${1 + p.up} 次：有怪快走進營地、前面沒人擋的時候。Boss 只受一半影響`), extra && el('small', 'got-it', extra), r.note && el('small', '', r.note), who].filter(Boolean));
}
function tipFoe(id, elite, hunt, bet) {
  const plated = Boolean(elite) && run.hard.includes('plate'), zone = !FOES[id] && run.wave.zone;
  const s = statOf(x => foeNow(x, run.no, optOf(run)), { id, elite, bet, twin: run.wave.groups.find(g => g.id === id)?.twin }, run.no, plated);
  const f = FOES[id];
  const top = el('div');
  top.append(el('strong', '', `${bet ? '加碼的' : elite ? '菁英' : ''}${foeName(id)}`), kindTag(id, elite, hunt, bet));
  tip([top, elite && el('p', '', ELITES[elite].text), el('p', '', f ? KINDS[f.kind].text : BOSSES[id].text), !f && el('p', 'got-it', CUT), plated && el('p', 'bad', HARD.plate.text), hunt && el('p', 'got-it', '打贏牠，下一站多一次強化絕技的機會'), zone && el('p', 'bad', `新招「${SHAPES[run.wave.boss].name}」：${HARD.omen.text}`), !f && mapNow(run).gates && el('p', 'bad', `${mapNow(run).name}：${mapNow(run).trick.text}`), el('small', '', `血 ${s.hp}${s.atk ? `・攻 ${Math.round(s.atk)}` : ''}${s.armor ? `・每一下少痛 ${s.armor}` : ''}${f && !elite ? '' : `・漏掉扣 ${bet ? T.bet.leak : elite ? T.elite.leak : T.bossLeak} 顆心`}`), elite && el('small', 'got-it', bet ? `這一波一隻都沒漏：一隻給 ${T.bet.gold} 金幣，每擋下 ${T.bet.chest} 隻開一個寶箱。漏了就沒有` : `打贏多給 ${T.elite.gold} 金幣、1 霧晶`)].filter(Boolean));
}
// 打架時游標指著誰（或手機點了誰）：人和怪都可以看
function whoAt() {
  const [mx, my] = mouse;
  const near = [...fight.friends.filter(u => !u.down && UNITS[u.id]).map(u => [u, ...cellFoot(u.cell), 26, topOf(u.id)]), ...fight.foes.filter(o => !o.out).map(o => { const { x = -99, y } = lookAt(o.uid); return [o, x, y - (o.fly ? FLY : 0), o.boss ? 52 : 24, topOf(o.id, foeLook(o))]; })]
    .filter(([, x, y, w, h]) => Math.abs(mx - x) <= w && my <= y + 12 && my >= y - h)
    .sort((a, b) => Math.hypot(mx - a[1], my - a[2] + a[4] / 2) - Math.hypot(mx - b[1], my - b[2] + b[4] / 2));
  return near[0]?.[0];
}
function tipLive(o) { // 打到一半的怪：剩多少血、身上有什麼
  tipFoe(o.id, o.elite, o.hunt, o.bet);
  spy = o.uid;
  const live = el('div', 'states');
  live.append(el('b', '', `現在血 ${Math.max(0, Math.ceil(o.hp))}／${o.max}`), ...stateOf(o).map(([i, , , str]) => { const p = el('p'), g = el('img'); g.src = i.src ?? i.toDataURL(); g.alt = ''; p.append(g, document.createTextNode(str)); return p; }));
  $('tip').firstChild.after(live);
}
function tipRelic(id) {
  const top = el('div');
  top.append(el('strong', '', RELICS[id].name), rare(rarityOf(id), `・${typeOf(id)}`));
  tip([top, el('p', '', relicText(id)), el('small', '', fight ? `本波：${RELICS[id].saw(fight.relics[id] ?? 0)}` : '本場生效')]);
}
const treat = r => (tierOf(r, treatOf(r)).length ? treatOf(r) : 0); // 打贏 Boss 的下一批一定有哪一種。招募池裡沒有人就不算
function tipOpens() { // 每一波的機率、升星送哪一種、打贏下一隻 Boss 會變怎樣
  const no = run.waves.findIndex((w, i) => i >= run.no - 1 && w.boss) + 1, then = { ...run, no: no + 1 }, now = giftOf(run);
  const more = no && no < lastOf(run) ? [treat(then) && `下一批一定有一張${tierName(treat(then))}`, giftOf(then) > now && `升星改送${tierName(giftOf(then))}`].filter(Boolean) : [];
  tip([el('strong', '', '每一波的機率'), pages.chances(run.pool, run.no), el('p', '', '先照機率抽稀有度，再從招募池那一種裡抽一個人'), el('p', '', `現在升星送的是${tierName(now)}，三選一`),
    more.length ? el('p', '', `打贏第 ${no} 波的 Boss：${more.join('，')}`) : '']);
}
function tipCore() {
  tip([el('strong', '', `星核 ×${run.cores}`), el('p', '', `1 顆：三星變閃耀（四星），攻擊和血 +${T.shine.n * 100}%，多一個大招`), el('p', '', `${T.five.cost} 顆：史詩以上的閃耀變五星，再強一點，從三種效果選一種`), el('small', '', '點夥伴就會看到按鈕')]);
}
function tipWave(no) { // 上面那排波數：偵查過的看得到有什麼怪
  const w = run.waves[no - 1], m = mapOf(w, no);
  const nodes = [el('strong', '', `第 ${no} 波${w.boss ? `：${BOSSES[w.boss].name}` : ''}`), el('p', '', `在${m.name}${m.trick ? `，有${m.trick.name}` : ''}`), planPicture([], m)];
  if (no <= seenTo(run)) nodes.push(stops.foes(w));
  else nodes.push(el('small', '', '還看不到有什麼怪。補給站可以偵查'));
  if (run.talents.includes('brief') || no <= seenTo(run)) { // 情報網（天賦）：Boss 和菁英怪的本事
    if (w.boss) nodes.push(el('p', '', BOSSES[w.boss].text));
    for (const id of new Set(w.groups.map(g => g.elite).filter(Boolean))) nodes.push(el('p', '', `菁英・${ELITES[id].name}：${ELITES[id].text}`));
  }
  tip(nodes);
}
function tip(nodes, hold) {
  const box = $('tip');
  box.hidden = !nodes;
  if (!nodes) return;
  box.className = `${hold ? 'hold' : ''}${fight ? ' high' : ''}`;
  box.replaceChildren(...nodes);
  box.classList.toggle('wide', Boolean(box.querySelector('.opts, .ways, .chances'))); // 大招的選項多，放寬才不會頂到畫面上面
  if (box.offsetHeight > 720 - parseFloat(getComputedStyle(box).bottom) - 8) box.classList.add('cols'); // 還是太高就排成兩欄
}
function showTip(target) {
  const foe = target?.closest?.('[data-foe]');
  const chipAt = target?.closest?.('[data-chip]');
  const uid = Number(target?.closest?.('[data-uid]')?.dataset.uid ?? 0);
  const offer = target?.closest?.('[data-offer]');
  const relic = target?.closest?.('[data-relic]');
  const perk = target?.closest?.('[data-perk]');
  const [wave, item] = ['wave', 'item'].map(k => target?.closest?.(`[data-${k}]`)?.dataset[k]);
  hover = spy = 0;
  if (wave) return tipWave(Number(wave));
  if (item) return tip([el('strong', '', ITEMS[item].name), el('p', '', ITEMS[item].text), el('small', '', '本波自己會用掉')]);
  if (target?.closest?.('[data-ore]')) return tip([el('strong', '', `素材 ×${run.ore}`), el('p', '', '在鍛造站用：強化招式、補一張缺的牌')]);
  if (target?.closest?.('#opens')) return tipOpens();
  if (target?.closest?.('[data-core]')) return tipCore();
  if (target?.closest?.('[data-ban]')) return tip([el('strong', '', `本場封鎖：${banName(run.ban)}`), el('p', '', `一般波次不會出現${banName(run.ban)}。Boss 與固定遭遇不受影響。`)]);
  if (target?.closest?.('[data-hard]')) return tip([el('strong', '', '盟約試煉的條件'), ...run.hard.flatMap(id => {
    const p = el('p');
    p.append(el('b', '', HARD[id].name), document.createTextNode(`　${HARD[id].text}`));
    return [p, el('small', 'got-it', `應付：${HARD[id].vs}`)];
  })]);
  const [fog, rule] = ['mist', 'rule'].map(k => target?.closest?.(`[data-${k}]`)?.dataset[k]);
  if (fog) return tip([el('strong', '', `霧象：${MISTS[fog].name}`), el('p', '', `壞處：${MISTS[fog].bad}`), el('p', 'got-it', `好處：${MISTS[fog].good}`), el('small', '', '換下一張地圖時會再挑一次')]);
  if (rule) return tip([el('strong', '', `這一場的條件：${RULES[rule].name}`), el('p', '', RULES[rule].text)]);
  if (perk) return tipPerk(perk.dataset.perk);
  if (relic) return tipRelic(relic.dataset.relic);
  if (target?.closest?.('#trick')) return tip([el('strong', '', trick()), el('p', '', map.trick.text)]);
  if (target?.closest?.('.king')) return enemy(Number(foe.dataset.king))?.out === false ? tipLive(enemy(Number(foe.dataset.king))) : tip(null);
  if (foe) {
    learned.foe = true;
    return tipFoe(foe.dataset.foe, foe.dataset.elite, foe.dataset.hunt, foe.dataset.bet);
  }
  if (target?.closest?.('#bet')) { // 下一隻是誰、多硬；加滿了就說規則
    const g = betsOf(run.wave, run.no, run.ban)[Math.min(betOf(run.wave), T.bet.hp.length - 1)];
    return tipFoe(g.id, g.elite, undefined, g.bet);
  }
  if (chipAt) {
    const u = friend(Number(chipAt.dataset.chip));
    hover = u?.uid ?? 0;
    return u && tipUnit(u, false);
  }
  if (selected && unitOf(selected)) return tipUnit(unitOf(selected), true);
  if (uid && unitOf(uid)) {
    hover = uid;
    learned.look = true;
    return tipUnit(unitOf(uid), false);
  }
  if (offer && run?.offers[offer.dataset.offer]) return tipUnit({ id: run.offers[offer.dataset.offer].id, star: 1 }, false);
  const seen = fight && !target?.closest?.('button, #tip, #top, #perks, #battle') && whoAt();
  if (seen?.d) {
    hover = seen.uid;
    return tipUnit(seen, false);
  }
  if (seen) return tipLive(seen);
  if (!target?.closest?.('#tip')) tip(null);
}

let warned = 0;
function nearest() { // 前幾波說一聲：離哪個絕技最近
  const [id, p] = Object.entries(pactsNow()).filter(([id]) => REGIONS[id]).sort((a, b) => b[1].count - a[1].count)[0];
  return p.count > 1 && p.count < 4 ? `再湊 ${4 - p.count} 種${PACTS[id].name}的夥伴，全隊每波會放一次「${REGIONS[id].art.name}」` : '';
}
function hint() {
  if (now < warned) return;
  const [n, max] = [onField(run).length, fieldMax(run.no, run.rules, run.crew)];
  const risky = onField(run).filter(u => run.wave.zone?.includes(u.cell)).length;
  const say = busy || fight ? '' : run.units.length && !palHere(run) ? `這是${defName(run.mode.id)}的試煉：他要在場上才能開打` : fresh ? '換地圖了：夥伴先站到最近的格子，記得調整' : !run.units.length ? '點下面的牌買夥伴，會先放到待機區' : !n ? '把待機區的夥伴拖到地圖上：路上擋怪，高台遠攻' : risky ? `${risky} 個夥伴站在紅色格子上：Boss 每 ${T.hard.omen.every} 秒打那裡一次，換個位置比較安全` : run.units.some(canShine) ? '點一下三星的夥伴，可以讓他變閃耀' : run.cores >= T.five.cost && run.units.some(u => u.shine && !u.five && FIVE[u.id]) ? '星核夠了：點一下史詩以上的閃耀夥伴，可以進化成五星' : n < max && onBench(run).length ? `還能再上場 ${max - n} 個` : onBench(run).some(trainOf) ? `${defName(onBench(run).find(trainOf).id)}上場打仗才會升星，可以換他上去` : run.no < 3 && !learned.foe ? '滑鼠指到右邊的怪，看牠有什麼本事' : run.no < 4 && !learned.look ? '滑鼠指到夥伴，會亮出他打得到的地方' : (run.no < 5 && nearest()) || (run.no < 6 && canBet() && !learned.bet && !run.bets ? '有把握就按右下角的「加碼」：多引一隻強怪，全部擋住有獎勵' : '');
  $('hint').hidden = !say;
  $('hint').className = '';
  put($('hint'), say);
}
function warn(str) {
  warned = now + 1700;
  $('hint').hidden = false;
  $('hint').className = 'bad';
  put($('hint'), str);
  play('no');
}

// 買、賣、搬 ---------------------------------------------------------------

function starUp(u) {
  const [x, y] = u.cell == null ? [view.w / 2, 330] : cellFoot(u.cell);
  play('pullSR', { big: 1.4 });
  flare('255, 236, 170', 0.4, 420);
  shake(200, 2);
  for (const r of [40, 70, 100]) ring(x, y - 30, r, '#ffd34d', 520, 6, 1);
  add(620, k => bits(x, y - 40, 90, 22, k, '#ffe27a', 9));
  text(`${UNITS[u.id].name} ${'★'.repeat(u.star)}`, x, y - 94, '#ffd34d', 22, 1600, 14);
}
function doBuy(i, cell) {
  const foxes = onField(run).filter(u => u.id === 'vulpina').map(u => [u, u.dAtk, u.dHp]);
  const got = buy(run, i, cell);
  if (typeof got === 'string') {
    if (run.offers[i]) warn(got);
    return render();
  }
  settle(got);
  for (const [u, a, h] of foxes) if (u.dAtk > a) {
    const [x, y] = cellFoot(u.cell);
    lookAt(u.uid).grew = now;
    text(`挖寶 +${u.dAtk - a} 攻 +${u.dHp - h} 血`, x, y - 70, '#ffe27a', 14, 1200, 14);
  }
}
function settle({ unit, made }) { // 新夥伴進來之後：升星、送夥伴、更新畫面
  if (unit.cell != null) pops.set(unit.uid, now);
  selected = 0;
  tip(null);
  for (const u of made) starUp(u);
  if (hoped && !has('wish')) {
    const u = made.find(u => u.star > 2);
    say('許願星實現了！', `${defName(u.id)}直接變成三星`, '#ffe27a', 2600);
    play('pullSSR', { big: 1.4 });
  }
  if (!made.length) play('buy');
  render();
  ask();
}
let landed = 0; // 剛到這一站：要選的都選完，還有幾頁要打開。2＝先看王關獎勵，1＝站裡的畫面
const ask = () => { // 開局、升星、換地圖之後，還有東西要選的話
  if (run.gifts.length) gift();
  else if (run.vows.length) stops.askVow();
  else if (run.asks.length) stops.askNext();
  else if (landed) landed-- > 1 ? stops.prize(true) : stops.visit(true);
};
function doShine(uid, how = shine) {
  const id = unitOf(uid)?.id;
  const why = how(run, uid);
  if (why) return warn(why);
  const u = unitOf(uid) ?? run.units.find(o => o.id === id && o.shine); // 合成的時候，留下來的是站在場上的那個
  const five = Boolean(u.five);
  const [x, y] = u.cell == null ? [view.w / 2, 330] : cellFoot(u.cell);
  play('pullSSR', { big: 1.6 });
  flare('255, 255, 255', 0.75, 700);
  shake(420, 3);
  for (let i = 0; i < 5; i++) ring(x, y - 30, 60 + i * 34, `hsl(${i * 72}, 95%, 72%)`, 700 + i * 90, 8, 1);
  for (const wait of [0, 160, 320]) add(760, k => bits(x, y - 40, 130, 26, k, wait === 160 ? '#ffffff' : '#ffe27a', 10), wait);
  if (five) say(`五星${UNITS[u.id].name}！`, `「${wayOf(u).name}」：${wayOf(u).text}`, '#ffffff', 3200);
  else say(`閃耀${UNITS[u.id].name}！`, `大招「${ultOf(u).name}」：${ultOf(u).text}`, '#ffd0f6', 3200);
  cheer(bankNow({ add: five ? { fives: 1 } : { shines: 1, fused: how === fuse ? 1 : 0 }, ways: run.ways }));
  selected = 0;
  tip(null);
  render();
  if (run.gifts.length || run.asks.length) setTimeout(() => run && canShop() && ask(), 900);
}
// 累計數字和成就。達成的時候說一聲，霧晶直接給
function bankNow(more) {
  let got = [];
  change(c => {
    got = home.bank(c, { dust: 0, ...more });
    return true;
  });
  return got;
}
function cheer(ids, news = []) { // news：委託、試煉、故事這些，{ title, sub, dust }
  const list = [...news.map(x => ['board', x.title, `${x.sub}${x.dust ? `　霧晶 +${x.dust}` : ''}`]), ...ids.map(id => ['medal', `成就：${home.MEDALS[id].name}`, `霧晶 +${home.MEDALS[id].dust}`])];
  if (!list.length) return;
  play('pullSR', { big: 0.8 });
  const box = el('div', 'dark toast');
  box.append(...list.map(([icon, name, str]) => {
    const d = el('div');
    d.append(relicIcon(icon), el('b', '', name), document.createTextNode(str));
    return d;
  }));
  $('toasts').append(box);
  setTimeout(() => box.remove(), 4200 + list.length * 700);
}
function doSell(uid) {
  if (!sell(run, uid)) return warn('這是他的試煉，他要留下來');
  selected = hover = 0;
  tip(null);
  play('sell');
  render();
}
function doMove(uid, to) {
  const u = unitOf(uid);
  const same = to.cell != null ? u.cell === to.cell : u.cell == null && u.seat === to.seat;
  const why = same ? '' : move(run, uid, to);
  if (why) warn(why);
  else if (!same) {
    fresh = false;
    if (to.cell != null) pops.set(uid, now);
    play('place');
  }
  selected = 0;
  tip(null);
  render();
}
const ui = $('ui');
const canShop = () => run && !busy && !fight && $('sheet').hidden;
const pointAt = e => {
  const r = $('stage').getBoundingClientRect();
  return [(e.clientX - r.left) / view.css, (e.clientY - r.top) / view.css];
};
function cellUnder(e) {
  const [x, y] = pointAt(e);
  const cx = Math.floor((x - left()) / TW);
  const cy = Math.floor((y + CAM - TOP + 4) / TH);
  if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return null;
  return cellAt(cx, cy);
}
const seatUnder = e => {
  const s = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-seat]');
  return s ? Number(s.dataset.seat) : null;
};
ui.addEventListener('pointerdown', e => {
  unlock();
  if (e.target.closest('.go, .tool, .plainbtn, #speed button')) play('click');
  mouse.splice(0, 2, ...pointAt(e));
  if (fight && (!e.target.closest('button') || e.target.closest('#trick, [data-perk]'))) return showTip(e.target);
  if (!canShop() || e.button || e.ctrlKey) return; // Mac 的 Ctrl＋點一下就是右鍵
  const o = e.target.closest('[data-offer]');
  const own = e.target.closest('[data-uid]');
  if (o) drag = { offer: Number(o.dataset.offer), id: run.offers[o.dataset.offer].id };
  else if (own) drag = { uid: Number(own.dataset.uid), id: unitOf(Number(own.dataset.uid)).id };
  else {
    if (e.target.closest('[data-foe], [data-relic], [data-core], [data-perk], [data-mist], [data-rule], [data-hard], [data-ban], [data-wave], [data-item], [data-ore], #trick, #opens, #bet')) return showTip(e.target); // 手機沒有滑鼠，點一下看說明
    const spot = e.target.closest('[data-cell], [data-seat]');
    if (selected && spot) doMove(selected, spot.dataset.cell ? { cell: Number(spot.dataset.cell) } : { seat: Number(spot.dataset.seat) });
    else if (selected && !e.target.closest('#tip, button')) {
      selected = 0;
      tip(null);
      renderBench();
    }
    return;
  }
  Object.assign(drag, { x: e.clientX, y: e.clientY, moved: false });
});
addEventListener('pointermove', e => {
  mouse.splice(0, 2, ...pointAt(e));
  if (!drag) return run && $('sheet').hidden && showTip(e.target);
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) {
    drag.moved = true;
    selected = 0;
    tip(null);
    drag.ghost = face(drag.id);
    drag.ghost.id = 'ghost';
    drag.ghost.style.width = `${64 * view.css}px`;
    document.body.append(drag.ghost);
    if (drag.uid) {
      $('sell').hidden = false;
      put($('sell'), '拖到這裡賣掉 +1 金幣');
    }
  }
  if (!drag.moved) return;
  drag.ghost.style.left = `${e.clientX}px`;
  drag.ghost.style.top = `${e.clientY}px`;
  drag.over = cellUnder(e);
  const seat = seatUnder(e);
  document.querySelectorAll('.seat').forEach((s, i) => s.classList.toggle('can', i === seat));
});
addEventListener('pointerup', e => {
  const d = drag;
  drag = null;
  if (!d) return;
  d.ghost?.remove();
  $('sell').hidden = true;
  if (!d.moved) {
    if (d.offer !== undefined) return doBuy(d.offer);
    selected = selected === d.uid ? 0 : d.uid;
    play('click');
    renderBench();
    return showTip(e.target);
  }
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const cell = cellUnder(e);
  const seat = seatUnder(e);
  if (seat !== null) d.uid ? doMove(d.uid, { seat }) : doBuy(d.offer);
  else if (target?.closest('#shop')) d.uid && target.closest('#mid') ? doSell(d.uid) : render();
  else if (cell !== null) d.uid ? doMove(d.uid, { cell }) : doBuy(d.offer, cell);
  else render();
});
addEventListener('contextmenu', e => { // 不跳瀏覽器的選單；對商店的牌按右鍵＝留著
  if (e.target.closest('input:not([type=range])')) return; // 貼約戰代碼要用選單
  e.preventDefault();
  const c = e.target.closest('.slot')?.querySelector('[data-offer]');
  if (c && !drag && canShop()) hold(Number(c.dataset.offer));
});
addEventListener('pointercancel', () => {
  drag?.ghost?.remove();
  drag = null;
  $('sell').hidden = true;
  if (run) render();
});
ui.addEventListener('click', e => { // 用鍵盤按 Enter 的時候沒有 pointer 事件
  if (e.detail || !canShop()) return;
  const o = e.target.closest('[data-offer]');
  const spot = e.target.closest('[data-cell], [data-seat]');
  if (o) return doBuy(Number(o.dataset.offer));
  if (!spot) return;
  const uid = Number(spot.dataset.uid ?? 0);
  if (selected && selected !== uid) return doMove(selected, spot.dataset.cell ? { cell: Number(spot.dataset.cell) } : { seat: Number(spot.dataset.seat) });
  selected = selected === uid ? 0 : uid;
  renderBench();
  showTip(spot);
});
function roll() {
  if (!canShop() || !reroll(run)) return;
  play('flip');
  render();
}
$('roll').addEventListener('click', roll);
$('gift').addEventListener('click', () => (run.gifts.length ? gift() : canShop() && stops.prize(true)));
$('fight').addEventListener('click', startFight);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  unlock();
  if (e.code === 'Escape') return under.length ? unlay() : menu();
  if (['INPUT', 'SELECT'].includes(e.target.tagName)) return; // 正在打字、選東西
  const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
  if (!$('sheet').hidden) {
    const c = $('sheet').querySelectorAll('.card, .stop')[n];
    if (c) c.click();
    else if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON') $('sheet').querySelector('.go')?.click();
    return;
  }
  if (e.code === 'KeyR') roll();
  else if (n >= 0 && canShop()) doBuy(n);
});

// 打一波 ------------------------------------------------------------------

let fought = null;
let snap = ''; // 開打那一刻的存檔，標上「霧晶給過了」
function startFight() {
  if (!canShop() || !canFight(run)) return;
  selected = hover = 0;
  tip(null);
  busy = true;
  // 打架算得出來，所以只存「按下開打」那一刻：打到一半關掉，回來會重打同一波，結果一樣
  const [mid, after] = [false, true].map(done => pack(run, now - run.began, { fighting: true, paid: done }));
  store(paid ? after : mid);
  snap = after;
  change(c => home.meet(c, [...run.wave.groups.flatMap(g => [g.id, g.elite ?? g.id])]));
  const grown = prepare(run);
  fresh = false;
  fought = { units: run.units.map(u => ({ ...u })), opt: optOf(run), grown };
  looks = new Map();
  told = {};
  queue.length = 0;
  fight = createFight(run.units, run.wave, run.no, optOf(run));
  acc = 0;
  play('clash');
  const dress = wearing('enter'); // 出場特效
  if (dress) for (const u of fight.friends) {
    const [x, y] = cellFoot(u.cell);
    dress.forEach((c, i) => add(900, k => { ctx.globalAlpha = Math.min(1, (1 - k) * 2); bits(x, y - 34 + k * 26, 58, 9, k, c, 8); }, i * 90));
  }
  for (const g of grown) {
    const u = friend(g.uid);
    lookAt(g.uid).grew = now;
    text(`星光祝福 +${g.atk} 攻 +${g.hp} 血`, midF(u)[0], midF(u)[1] - 44, '#ffe27a', 13, 1500, 14);
    friend(g.by).did.casts++;
  }
  const on = Object.entries(fight.perks).filter(([, p]) => p.level).map(([id, p]) => `${PACTS[id].name}：${PACTS[id].go[p.level - 1]}`);
  if (run.mist && mistDue(run.no)) say(`${MISTS[run.mist].name}`, `${MISTS[run.mist].bad}；${MISTS[run.mist].good}`, '#d8c8ff', 2600);
  else if (on.length) say(`第 ${run.no} 波`, on.slice(0, 4).join('　'), '#fff3b0', 2200);
  else say(`第 ${run.no} 波`, '', '#fff3b0', 1200);
  $('shop').classList.add('away');
  $('boss').replaceChildren();
  $('boss').hidden = $('battle').hidden = false;
  $('hint').hidden = true;
  $('crew').replaceChildren(...fight.friends.filter(u => u.id !== 'sprout').map(u => {
    const c = el('div', `chip${u.shine ? ' shine' : ''}`);
    c.dataset.chip = u.uid;
    c.style.setProperty('--c', colorOf(selfId(u)));
    c.append(face(selfId(u)), el('b'), el('div'), ...(charge(u) === null ? [] : [el('u', 'load')]), ...(u.ult ? [el('u', 'load en')] : []));
    return c;
  }));
  renderCells();
  renderLanes();
  crew();
}
const doneText = u => { // 這個人這一波做了什麼，用一句話講完
  const n = u.did.casts;
  const guard = Math.round(u.did.guard);
  const extra = Math.round(u.did.extra);
  const heal = Math.round(u.did.heal);
  return [u.did.cuts && `打斷頭目 ${u.did.cuts} 次`, u.did.ults && `大招${u.ult.name} ${u.did.ults} 次`, u.did.held && `擋了 ${u.did.held} 隻`, n && `${u.d.shout} ${n} 次`, extra && `多打 ${extra}`, guard && `替人擋 ${guard} 傷害`, heal && `補 ${heal} 血`].filter(Boolean).join('，') || (u.did.dmg ? '' : '沒碰到怪，換個位置吧');
};
function kings() { // 畫面上面的頭目：血、狀態、下一招什麼時候來
  const box = $('boss');
  for (const o of fight.bosses) {
    let d = [...box.children].find(d => d.dataset.king === String(o.uid));
    if (!d) {
      d = el('div', 'king dark');
      Object.assign(d.dataset, { king: o.uid, foe: o.id });
      const [top, hp, move] = [el('div'), el('u'), el('div', 'move')];
      top.append(el('b', '', foeName(o.id)), el('span'), el('em'));
      hp.append(el('i'));
      move.append(el('i'), el('span'));
      d.append(top, hp, move);
      box.append(d);
    }
    d.hidden = o.out;
    if (o.out) continue;
    const [top, hp, move] = d.children, m = MOVES[o.id];
    const [how, k, str] = o.cast > 0 ? ['aim', 1 - o.cast / T.cast.time, `準備「${m.name}」${o.wary ? '：打不斷' : ''}`] : o.bare > 0 ? ['bare', o.bare / T.cast.sec, `打斷了！弱點：多痛 ${T.cast.more * 100}%`] : ['', 1 - Math.max(0, o.skill) / m.every, `${o.skill > 0 ? '下一招' : '等機會'}「${m.name}」`];
    d.className = `king dark ${how}`;
    hp.firstChild.style.setProperty('--k', Math.max(0, o.hp / o.max));
    move.firstChild.style.setProperty('--k', Math.min(1, k));
    put(move.lastChild, str);
    put(top.lastChild, `${Math.max(0, Math.ceil(o.hp))}／${o.max}`);
    const list = stateOf(o), sig = list.map(([i, s]) => (i.src?.length ?? '火') + String(s)).join();
    if (d.dataset.sig === sig) continue;
    d.dataset.sig = sig;
    top.children[1].replaceChildren(...list.map(([i, s]) => { const x = el('i'), g = el('img'); g.src = i.src ?? i.toDataURL(); g.alt = ''; x.append(g, document.createTextNode(s)); return x; }));
  }
}
function stakes() { // 加碼的這一波：每一隻打到哪了。漏掉一隻（誰都算）就沒有獎勵
  const list = run.wave.groups.filter(g => g.bet), box = $('boss');
  if (!list.length) return;
  if (!box.firstChild) {
    const d = el('div', 'stake dark'), row = el('div'), p = el('p');
    p.append(el('b', '', '加碼'), el('span'));
    row.append(...list.map(g => {
      const x = el('span'), u = el('u');
      Object.assign(x.dataset, { foe: g.id, elite: g.elite, bet: g.bet });
      u.append(el('i'));
      x.append(face(g.id, true), u, el('b'));
      return x;
    }));
    d.append(p, row);
    box.append(d);
  }
  const d = box.firstChild, [p, row] = d.children;
  list.forEach((g, i) => {
    const o = fight.foes.find(o => o.bet === g.bet), x = row.children[i];
    x.className = !o ? 'wait' : !o.out ? '' : o.leaked ? 'gone' : 'done';
    x.children[1].firstChild.style.setProperty('--k', !o ? 1 : o.out && !o.leaked ? 0 : Math.max(0, o.hp / o.max));
    put(x.lastChild, !o?.out ? '' : o.leaked ? '漏了' : '✓');
  });
  d.classList.toggle('lost', fight.leaks > 0);
  put(p.lastChild, fight.leaks ? '漏掉了，這次沒有獎勵' : fight.left ? `一隻都不能漏，還剩 ${fight.left} 隻` : `全部擋住了，+${list.length * T.bet.gold} 金幣`);
}
function crew() {
  kings();
  stakes();
  for (const c of $('crew').children) {
    const u = friend(Number(c.dataset.chip));
    put(c.children[1], u.d.atk ? `傷害 ${Math.round(u.did.dmg)}` : `補 ${Math.round(u.did.heal)}`);
    put(c.children[2], u.did.casts ? `${u.d.shout.slice(0, 5)} ×${u.did.casts}` : '　');
    c.querySelector('.load:not(.en)')?.style.setProperty('--k', charge(u));
    c.querySelector('.en')?.style.setProperty('--k', u.en / T.shine.full);
    c.classList.toggle('out', u.down);
    c.classList.toggle('lit', since(lookAt(u.uid), 'chip') < 300);
  }
  if (hover && !$('tip').hidden && friend(hover)) tipUnit(friend(hover), false); // 打到一半，血和攻擊會變
  if (spy && !$('tip').hidden) enemy(spy)?.out === false ? tipLive(enemy(spy)) : tip(null);
  // 還在的大招效果，倒數幾秒
  const loud = [...fight.friends].sort((a, b) => (b.hype > 0 ? b.hypeK : 0) - (a.hype > 0 ? a.hypeK : 0))[0]; // 席格娜的旗子
  const rows = Object.entries(fight.on).filter(([, s]) => s > 0).map(([id, s]) => [LASTING[id], s]);
  if (loud?.hype > 0) rows.push([`旗子旁邊多痛 ${Math.round(loud.hypeK * 100)}%`, loud.hype]);
  $('lasting').replaceChildren(...rows.map(([name, s]) => {
    const d = el('div', 'dark');
    d.append(el('b', '', name), document.createTextNode(left1(s)));
    return d;
  }));
  // 地獄烈焰現在幾層：左邊那一行跟著變
  const p = fight.perks.tartaro, hell = $('perks').querySelector('[data-perk="tartaro"] span');
  if (hell && p.level) {
    put(hell, `${p.level > 1 ? `${artText('tartaro', p)}・` : ''}烈焰 ${fight.blaze}／${T.blaze}${p.level > 1 ? '' : `：多痛 ${Math.round(fight.blaze * p.n * 100)}%`}`);
    hell.parentNode.classList.toggle('hot', fight.blaze >= T.blaze);
  }
}
function relicCounts() { // 寶物幫了幾次，數字變了就亮一下
  for (const b of $('relics').children) {
    const id = b.dataset.relic;
    const n = Math.round(fight.relics[id] ?? 0);
    if (Number(b.dataset.n ?? 0) !== n) {
      b.dataset.n = n;
      b.dataset.lit = now;
      put(b.lastChild, n && id !== 'crown' ? String(n) : '');
    }
    b.classList.toggle('lit', now - Number(b.dataset.lit ?? -1e9) < 250);
  }
}
const chip = uid => (lookAt(uid).chip = now);
function runFight(dt) {
  if (!fight) return;
  if (fight.ended && endAt && now >= endAt) return endFight();
  if (!fight.ended && !(now < fight.hush)) {
    acc += (dt / 1000) * set.speed;
    while (acc >= DT && !fight.ended) {
      acc -= DT;
      step(fight);
      for (const e of fight.events.splice(0)) ON[e.t](e);
      if (now < fight.hush) acc = 0; // 絕技亮相：停在這一刻
    }
    if (fight.ended) {
      fight.won = fight.hearts < run.hearts;
      landNow();
      endAt = now + (debug ? 0 : betOf(run.wave) && !fight.leaks ? 1500 : 900);
    }
    crew();
    relicCounts();
    trickText();
  }
  due();
}
function skip() {
  if (!fight || fight.ended) return;
  fight.log = false;
  while (!fight.ended) step(fight);
  fight.events.length = queue.length = fx.length = texts.length = nums.length = 0;
  banner = null;
  for (const o of fight.foes) lookAt(o.uid).gone = -1e9;
  for (const u of fight.friends) if (u.down) lookAt(u.uid).down = -1e9;
  crew();
  endFight();
}
$('skip').addEventListener('click', skip);
$('station').addEventListener('click', () => canShop() && stops.visit(true));
$('fast').addEventListener('click', () => {
  setTo({ speed: set.speed === 1 ? 2 : set.speed === 2 ? 4 : 1 });
});

// 蓋在上面的畫面 ------------------------------------------------------------

const sheet = $('sheet');
function open(light, ...nodes) {
  sheet.className = light ? 'light' : '';
  sheet.replaceChildren(...nodes.filter(Boolean));
  sheet.hidden = false;
}
function report(f) {
  const box = el('div', 'report dark');
  const list = f.friends.filter(u => u.id !== 'sprout').sort((a, b) => b.did.dmg + b.did.extra + b.did.heal - a.did.dmg - a.did.extra - a.did.heal);
  const most = Math.max(1, ...list.map(u => u.did.dmg));
  for (const u of list) {
    const row = el('div');
    row.style.setProperty('--c', colorOf(selfId(u)));
    const wide = el('u');
    wide.style.width = `${(u.did.dmg / most) * 100}%`;
    const line = el('i');
    line.style.fontStyle = 'normal';
    line.append(document.createTextNode(`傷害 ${Math.round(u.did.dmg)}`), wide);
    row.append(face(selfId(u)), el('b', '', `${defName(selfId(u))}${u.star > 1 ? ` ${starsOf(u)}★` : ''}`), line, el('span', '', `${u.skin ? `照著${defName(u.id)}：` : ''}${doneText(u)}`));
    box.append(row);
  }
  return box;
}
function relicReport(f, saved = 0) { // 絕技、盟約、寶物這一波幫了什麼。saved：沒有絕技會多漏幾顆心
  const pacts = Object.entries(f.aid).filter(([, n]) => n > 0);
  const arts = f.arts.filter(a => a.used), many = Object.keys(f.relics).length + pacts.length + arts.length;
  const casts = f.casts + f.cuts;
  if (!many && !f.burned && !casts) return null;
  const box = el('div', `got dark${many > 6 ? ' many' : ''}`);
  arts.forEach((a, i) => {
    const d = el('div', 'art');
    d.style.setProperty('--c', PACTS[a.id].color);
    d.append(relicIcon(a.id), el('b', '', REGIONS[a.id].art.name), el('span', '', `放了 ${a.used} 次，掃到 ${a.hit} 隻怪`), ...(saved && !i ? [el('em', '', `沒有絕技會多漏 ${saved} 顆心`)] : []));
    box.append(d);
  });
  if (casts) { // 頭目的招，擋下來幾次
    const d = el('div');
    d.append(relicIcon('hold'), el('b', '', '打斷頭目'), el('span', '', f.cuts ? `準備了 ${casts} 次，打斷 ${f.cuts} 次` : `準備了 ${casts} 次，都沒打斷。「控制」的夥伴站在打得到牠的地方，就會去打斷`));
    box.append(d);
  }
  if (f.burned) {
    const d = el('div');
    d.append(relicIcon('fire'), el('b', '', '灼燒'), el('span', '', `燒掉 ${Math.round(f.burned)} 血`));
    box.append(d);
  }
  for (const [id, n] of pacts) {
    const d = el('div');
    d.append(relicIcon(id), el('b', '', PACTS[id].name), el('span', '', PACTS[id].saw(n)));
    box.append(d);
  }
  for (const [id, n] of Object.entries(f.relics)) {
    const d = el('div');
    d.append(relicIcon(id), el('b', '', RELICS[id].name), el('span', '', RELICS[id].saw(n)));
    box.append(d);
  }
  return box;
}
function planPicture(units, m = map) { // 小地圖：同一隊怎麼站會更好，或只看某一張長怎樣
  const c = document.createElement('canvas');
  const [w, h, s] = [40, 32, 2];
  c.width = COLS * w * s;
  c.height = ROWS * h * s;
  c.className = 'plan';
  const g = c.getContext('2d');
  g.scale(s, s);
  const p = PAINT[m.look];
  g.fillStyle = '#2a1c48';
  g.fillRect(0, 0, COLS * w, ROWS * h);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = m.rows[y][x];
    if (ch === '.') continue;
    const gap = ch === 'H' ? 1 : 0;
    g.fillStyle = { H: p.side, '~': '#b57f3c', '#': '#8f5a34', '^': '#f0642c', w: '#5f9c96', v: '#f08a4a' }[ch] ?? p.path;
    g.fillRect(x * w + gap, y * h + gap, w - gap * 2, h - gap * 2);
  }
  for (const u of units) if (u.cell != null) {
    const [x, y] = xy(u.cell);
    const old = fought.units.find(o => o.uid === u.uid);
    if (old.cell !== u.cell) {
      g.strokeStyle = '#ff4d8d';
      g.lineWidth = 3;
      g.strokeRect(x * w + 1.5, y * h + 1.5, w - 3, h - 3);
    }
    const i = face(u.id);
    const put = () => g.drawImage(i, x * w + 2, y * h, 36, 32);
    if (i.complete && i.naturalWidth) put();
    else i.onload = put;
  }
  return c;
}
let raised = []; // 剛剛靠上場升星的人：回到買東西的畫面再放特效
function endFight() {
  if (!fight) return;
  endAt = 0;
  const f = fight;
  if (regret(run, f, fought.grown)) return undo(f);
  const no = run.no;
  const wave = run.wave;
  const res = finish(run, f);
  const { earn, core, dust, elites, drum } = res;
  raised = res.trained;
  run.dust += dust;
  const alive = run.phase !== 'lost';
  let news = [];
  if (!paid) {
    const real = run.mode?.kind !== 'boss'; // 頭目練習不算進紀錄和成就
    let got = [];
    change(c => {
      news = record(c, run, f, res);
      got = home.bank(c, { dust, no: real ? no : 0, same: Math.max(...Object.keys(REGIONS).map(id => f.perks[id].count)), add: real ? { waves: alive ? 1 : 0, bosses: alive && wave.boss ? 1 : 0, elites, perfect: f.leaks ? 0 : 1, wins: run.phase === 'won' && lastOf(run) === T.waves ? 1 : 0 } : {} });
      return true;
    });
    run.dust += news.reduce((n, x) => n + x.dust, 0);
    cheer(got, news.filter(x => !x.big)); // 大消息寫在結算畫面上，不用再跳一次
  }
  paid = true;
  if (alive) store(snap);
  else drop();
  bars();
  $('boss').hidden = $('battle').hidden = true;
  tip(null);
  hearts(run.hearts);
  if (run.phase !== 'result') return finale(f, news);
  const go = run.treasure ? button('go', wave.boss ? '打開 Boss 的寶箱' : '打開加碼的寶箱', treasure) : stops.choose();
  const money = el('div', 'loot-line');
  const got = (icon, str, cls) => {
    const d = el('span', cls);
    d.append(...(icon ? [relicIcon(icon)] : []), document.createTextNode(str));
    return d;
  };
  const up = treat({ ...run, no: no + 1 }), grown = up ? got('hike', `下一批一定有${tierName(up)}的夥伴`) : ''; // 打贏這隻 Boss 送的
  if (up) grown.style.color = RARITY[up - 1].color;
  const pay = T.gold + run.rules.reduce((n, id) => n + (RULES[id].gold ?? 0), 0) + (run.mist && !mistDue(no + 1) ? MISTS[run.mist].gold ?? 0 : 0);
  money.append(got('', `下一波 +${pay} 金幣${earn ? `，另外多賺 ${earn}${elites || res.bet?.won ? `（${[elites && '打贏菁英怪', res.bet?.won && '加碼成功'].filter(Boolean).join('、')}）` : ''}` : ''}`), got('dust', `霧晶 +${dust}`), grown, ...(raised.length ? [got('', `上場升星：${raised.map(u => `${defName(u.id)} ${'★'.repeat(u.star)}`).join('、')}`, 'core')] : []), ...(core ? [got('core', run.units.some(canShine) ? '星核 +1：三星的夥伴可以變閃耀了' : '星核 +1：有三星的夥伴就能變閃耀', 'core')] : []), ...(drum ? [got('drum', `慶功鼓：${PACTS[drum].name}強化了，本場生效`)] : []), ...(wave.boss && has('copier') ? [got('copier', '影印機：下一波開始前，挑兩次場上的夥伴，多拿一個')] : []));
  if (earn) play('pay');
  const spared = f.arts.some(a => a.used) ? Math.max(0, resolve(fought.units, wave, no, { ...fought.opt, calm: true }).hearts - f.hearts) : 0; // 同一場再打一次，只是不放絕技
  const bet = betLine(res.bet, f, wave, no);
  if (!f.leaks) {
    play('levelUp', { big: 1 });
    return open(true, el('h1', '', '全部擋住了！'), bet, report(f), relicReport(f, spared), money, go);
  }
  const best = betterPlan(fought.units, wave, no, { ...fought.opt, tries: 140 });
  const better = best.hearts < f.hearts;
  open(true, el('h1', '', `漏掉 ${f.leaks} 隻，扣 ${f.hearts} 顆心`), el('p', '', better ? `同一隊換位置，${best.hearts ? `只會扣 ${best.hearts} 顆` : '就能全部擋住'}（粉紅框是換過的）` : '這隊換位置也擋不住更多，去湊更強的夥伴吧'), bet, better ? pair(planPicture(best.units), report(f)) : report(f), relicReport(f, spared), money, go);
}
function betLine(bet, f, wave, no) { // 加碼的結果，順便說猜得準不準：同一隊同樣站法再打幾次就知道
  const n = bet?.n ?? 0;
  if (!canBet() || (!n && f.leaks)) return null;
  const room = roomFor(fought.units, wave, no, run.ban, fought.opt, f.leaks ? -1 : n);
  if (!n) return room > 0 ? el('p', 'got-it', `這一隊還有餘力：加碼 ${room} 隻也擋得住`) : null;
  const d = el('div', `betline dark${bet.won ? '' : ' lost'}`);
  d.append(relicIcon('crown'), el('b', '', bet.won ? `加碼成功 +${bet.gold} 金幣` : '加碼失敗，沒有獎勵'), ...(bet.won ? [el('span', '', run.treasure ? '贏到一個寶箱！' : boxText())] : []),
    el('span', '', bet.won ? (n === T.bet.hp.length ? '加滿了還是一隻都沒漏！' : room > n ? `其實加到 ${room} 隻也擋得住` : '剛剛好，再加一隻就會漏') : room > 0 ? `只加 ${room} 隻的話擋得住` : room ? '沒加碼也會漏' : '沒加碼的話擋得住'));
  return d;
}
function undo(f) { // 後悔藥：剛才那一場不算，回到開打之前重新擺
  const best = betterPlan(run.units, run.wave, run.no, { ...fought.opt, tries: 140 });
  const better = best.hearts < run.hearts;
  const what = better ? pair(planPicture(best.units), report(f)) : report(f);
  clean();
  bars();
  render(); // 這裡會存檔，關掉再回來也是重來過的樣子
  play('shine', { rate: 0.7, big: 1.5 });
  const title = el('h1', '', '後悔藥：這一波重來！');
  title.prepend(relicIcon('pill'));
  open(true, title, el('p', '', `剛才那一場不算，你還有 ${run.hearts} 顆心，夥伴和金幣都跟開打之前一樣`), el('p', '', better ? `同一隊換位置，${best.hearts ? `只會扣 ${best.hearts} 顆` : '就能全部擋住'}（粉紅框是換過的）` : '這隊只換位置還不夠，看看能不能換人上場'), what, button('go', '重新擺位置', () => { sheet.hidden = true; }));
}
const pair = (a, b) => {
  const d = el('div', 'two');
  d.append(a, b);
  return d;
};
function next(stop) {
  sheet.hidden = true;
  fight = null;
  busy = paid = false;
  fx.length = texts.length = nums.length = 0;
  banner = null;
  looks = new Map();
  nextWave(run, stop);
  $('shop').classList.remove('away');
  landed = run.prize ? 2 : 1;
  if (mapNow(run) !== map) {
    map = mapNow(run);
    fresh = true;
    if (map.trick) return render(), cheerUp(), arrive();
  }
  render();
  cheerUp();
  ask();
}
const cheerUp = () => { for (const u of raised.splice(0)) if (run.units.includes(u)) starUp(u); };
function arrive() { // 換地圖：下面說明機關，上面直接看得到新地圖
  open(false, el('h1', '', `到了${map.name}：${map.trick.name}`), el('p', '', map.trick.text), button('go', '知道了', () => {
    sheet.hidden = true;
    hint();
    ask();
  }));
  sheet.className = 'low';
}
function fits(id) { // 這個寶物跟現在的隊伍合不合
  const f = onField(run);
  const roads = f.filter(u => UNITS[u.id].spot === 'road').length;
  const twins = new Set(run.units.filter(u => run.units.some(o => o !== u && o.id === u.id)).map(u => u.id)).size;
  return {
    leakcloud: `場上 ${f.filter(u => SOAKS.includes(u.id)).length} 個夥伴會淋濕怪`,
    emptychair: `下一波最多上場 ${fieldMax(run.no + 1, run.rules, run.crew)} 個，現在 ${f.length} 個`,
    sleepbag: `手上有 ${twins} 組一樣的夥伴`,
    pot: `場上 ${roads} 個擋路的`,
    nightlight: `場上 ${roads} 個擋路的`,
    rod: `場上 ${f.length - roads} 個站高台的`,
    photo: `場上有 ${new Set(f.map(u => UNITS[u.id].region)).size} 個地區`,
    clock: `場上 ${f.filter(u => TIMED.includes(u.id)).length} 個有這種招式`,
    crown: f.length ? `現在會戴在${UNITS[topUnit(f).id].name}頭上` : '',
    piggy: `手上有 ${run.gold} 金幣`,
    matchbox: pactsNow().serusha.level || pactsNow().burn.level ? '你的隊伍會點火' : '要湊到會點火的盟約才用得上',
    snack: `現在剩 ${run.gold} 金幣`,
    roadblock: `場上 ${roads} 個擋路的`,
    sticker: `場上 ${f.filter(u => u.star === 1).length} 個一星的`,
    badge: Object.entries(pactsNow()).filter(([id, p]) => REGIONS[id] && p.count > 1).sort((a, b) => b[1].count - a[1].count).map(([id, p]) => `現在會讓${PACTS[id].name}從 ${p.count} 種變 ${p.count + 1} 種`)[0] ?? '現在還沒有地區湊到 2 種',
    drum: `現在有 ${Object.entries(pactsNow()).filter(([id, p]) => (REGIONS[id] ? p.level > 1 && p.up < T.art.most : p.level && !p.up)).length} 種可以強化`,
    tea: `後面還有 ${run.waves.slice(run.no).filter(w => w.boss || w.groups.some(g => g.elite)).length} 波有 Boss 或菁英怪`,
    pill: `現在剩 ${run.hearts} 顆心`,
    pass: `待機區現在有 ${onBench(run).length} 個夥伴`,
    butterfly: `後面 ${run.waves.slice(run.no).filter(w => w.groups.some(g => FOES[g.id]?.kind === 'fly')).length} 波有會飛的怪`,
    door: `現在剩 ${run.hearts} 顆心`,
    copier: `後面還有 ${run.waves.slice(run.no).filter(w => w.boss).length} 隻 Boss`,
    candle: `現在少 ${optOf(run).lost} 顆心：攻擊 +${Math.round(optOf(run).lost * RELICS.candle.n * 100)}%`,
    wish: `手上有 ${new Set(run.units.filter(u => u.star === 1).map(u => u.id)).size} 種一星的夥伴在等升星`,
    clover: `手上有 ${new Set(run.units.filter(u => u.star < 3).map(u => u.id)).size} 種夥伴還能升星`,
    bag: `手上有 ${onBench(run).length} 個在待機區`,
    magnet: `場上 ${f.filter(u => home.FITS.magnet[1].includes(u.id)).length} 個夥伴會打一片`,
  }[id] ?? '什麼隊伍都用得上';
}
function treasure() {
  change(c => home.meet(c, run.treasure));
  const row = el('div', `row${run.treasure.length > 4 ? ' tight' : ''}`);
  for (const id of run.treasure) {
    const b = button('card loot', undefined, () => {
      if (!takeRelic(run, id)) return;
      play('pullSR', { big: 1 });
      stops.ask();
    });
    b.append(relicIcon(id), el('div', 'n', RELICS[id].name), rare(rarityOf(id), `・${typeOf(id)}`), el('p', '', relicText(id)), el('small', '', fits(id)));
    row.append(b);
  }
  play('shine', { big: 0.8 });
  const more = canReopen(run) && button('plainbtn', '重開：整批換掉（一場一次）', () => {
    reopen(run);
    treasure();
  });
  open(true, ...[el('h1', '', run.wave.boss ? 'Boss 留下的寶物，選一個' : '加碼贏來的寶物，選一個'), el('p', '', '本場生效，效果持續到本場結束'), row, more].filter(Boolean));
}
// 這一輪的紀錄：戰績頁和結算都用這一份
const entry = () => ({
  key: run.key, at: Date.now(), no: run.no, won: run.phase === 'won' || run.no > T.waves, mode: modeName(run.mode).slice(0, 20), min: Math.floor((now - run.began) / 60000),
  team: onField(run).map(u => ({ id: u.id, star: u.star, shine: Boolean(u.shine), five: Boolean(u.five) })), perks: Object.entries(pactsNow()).filter(([, p]) => p.level).map(([id]) => id), relics: [...run.relics],
});
function growth() { // 這一輪主要的成長：升星、閃耀、永久加成最多的人
  const names = run.units.filter(u => u.shine).map(u => `${u.five ? '五星' : '閃耀'}${UNITS[u.id].name}`);
  const top = run.units.filter(u => u.dAtk || u.dHp).sort((a, b) => b.dAtk * 4 + b.dHp - a.dAtk * 4 - a.dHp)[0];
  return [run.stats.stars && `升星 ${run.stats.stars} 次`, ...names, top && `${UNITS[top.id].name}永久 +${top.dAtk} 攻 +${top.dHp} 血`].filter(Boolean);
}
function finale(f, news = []) {
  banner = null;
  const won = run.phase === 'won';
  if (won) play('pullSSR', { big: 2.5 });
  else play('leak', { rate: 0.7, big: 1.5 });
  const old = Math.max(0, ...saved.log.filter(e => e.key !== run.key).map(e => e.no));
  if (run.mode?.kind !== 'boss') change(c => {
    home.logRun(c, entry());
    return true;
  });
  const rank = run.mode?.kind === 'boss' ? [] : rankNews();
  if (!rank.length && run.mode?.kind !== 'boss') rank.push(rankBox());
  const nums = el('div', 'nums');
  for (const [n, name] of [[`第 ${run.no} 波`, won ? `通關，還有 ${run.hearts} 顆心` : run.no >= saved.total.best && old && run.no > old ? '新紀錄！' : '停在'], [`第 ${saved.total.best} 波`, '最遠紀錄'], [run.stats.perfect, '全擋住的波數'], [run.stats.elites + run.stats.bosses, '菁英怪和 Boss'], [`${Math.floor((now - run.began) / 60000)} 分`, '花的時間'], [`+${run.dust}`, `霧晶（共 ${saved.dust}）`]]) {
    const d = el('div');
    d.append(el('b', '', String(n)), document.createTextNode(name));
    nums.append(d);
  }
  const sum = el('div', 'sum dark');
  const line = (name, list) => {
    const d = el('div');
    d.append(el('b', '', name), ...list);
    sum.append(d);
  };
  const perks = Object.entries(pactsNow()).filter(([, p]) => p.level);
  line('盟約', perks.length ? perks.map(([id, p]) => pactTag(id, `${PACTS[id].name} ${p.count} 種`)) : [el('span', '', '這一隊沒有湊成')]);
  line('主要成長', growth().map(t => el('span', 'fact', t)));
  const bets = run.waves.slice(0, run.no).map(betOf), tries = bets.filter(Boolean).length;
  if (tries) line('加碼', [el('span', 'fact', `加了 ${tries} 波、${bets.reduce((a, b) => a + b, 0)} 隻，成功 ${run.bets} 隻`)]);
  if (run.relics.length) line('寶物', run.relics.map(id => {
    const i = relicIcon(id);
    i.title = RELICS[id].name;
    return i;
  }));
  const far = lastOf(run) === T.waves; // 試煉六波、頭目練習沒有「繼續守」
  const how = run.mode && !['pact', 'deal'].includes(run.mode.kind) && boardPage.again(run);
  const again = button(won && far ? 'plainbtn' : 'go', run.mode ? '再試一次' : '再來一場', () => (how ? start(how) : embark()));
  const on = won && far && button('go', '繼續守下去', () => {
    if (goOn(run)) run.treasure ? treasure() : stops.ask();
  });
  const title = won && !far ? (run.mode.kind === 'boss' ? `打贏${BOSSES[run.mode.id].name}了！` : '試煉過關！') : won ? '黑霧全散了！' : run.no > T.waves ? `守到第 ${run.no} 波！` : '營地被霧蓋住了';
  const foot = el('div', 'row');
  foot.append(...[on, again, home.isOpen(saved, 'camp') && campButton(), button('plainbtn', '回主頁', goHome)].filter(Boolean));
  const side = run.mode && boardPage.result(run);
  open(false, el('h1', '', title), run.mode && el('p', '', modeName(run.mode)), ...news.filter(x => x.big).map(x => el('p', 'got-it', `${x.title}。${x.sub}${x.dust ? `　霧晶 +${x.dust}` : ''}`)), won && far && el('p', '', '同一隊可以繼續守：每三波換一張地圖，怪一波比一波強，每三波一隻 Boss，換地圖還要挑一種霧象。看你能守到第幾波'), nums, ...rank, side ? pair(side, sum) : sum, side ? null : report(f), foot);
}
function gift() {
  const row = el('div', 'row');
  for (const id of run.gifts[0]) row.append(marked(id, false, () => {
    const got = takeGift(run, id);
    if (typeof got === 'string') {
      sheet.hidden = true;
      return warn(got);
    }
    sheet.hidden = true;
    play('shine');
    settle(got);
  }).slot);
  const copied = has('copier') && run.gifts[0].every(id => onField(run).some(u => u.id === id)); // 影印機印的都是場上的人
  open(true, el('h1', '', copied ? '影印機：選一個，多拿一張一樣的' : run.stats.stars || run.stats.fused ? '選一個夥伴送你' : run.mode?.kind === 'pal' && run.gifts[0].length === 1 ? `${defName(run.mode.id)}的試煉：帶他守住 ${lastOf(run)} 波` : run.talents.includes('troop') ? '點兵：選一個跟你走' : '老朋友來了！選一個跟你走'), row, canTake(run, run.gifts[0][0]) ? null : button('plainbtn', '待機區滿了，等一下再領', () => { sheet.hidden = true; }));
}

const WAR = { nemora: 'fight-1', serusha: 'fight-2', bythos: 'fight-3', shamayim: 'fight-2', tartaro: 'fight-3' }; // 沒有 Boss 的那幾波放的曲子
function clean() { // 換一輪之前，上一輪的字和特效不要留著
  drag?.ghost?.remove();
  drag = null;
  under.length = 0;
  fight = fought = null;
  busy = paid = false;
  landed = 0;
  endAt = selected = hover = 0;
  fx.length = texts.length = nums.length = queue.length = 0;
  banner = null;
  looks = new Map();
  fresh = false;
  sheet.hidden = true;
  tip(null);
  $('shop').classList.remove('away');
  $('boss').hidden = $('battle').hidden = $('sell').hidden = true;
}
function start(how) { // how：挑戰板給的條件（board.js 的 setup）；沒有就是平常的一輪
  readCamp();
  clean();
  how ??= home.loadout(saved);
  const seed = how.seed ?? Math.floor(Math.random() * 2 ** 32);
  run = Object.assign(createRun(dice(seed), { maps: drawMaps(seed, !saved.total.runs), ...how }), { began: now, dust: 0, key: Date.now() });
  learned = {};
  map = mapNow(run);
  cheer(bankNow({ add: { runs: 1 } }));
  bars();
  render();
  ask();
  const [here, ...then] = new Set(run.waves.slice(0, lastOf(run)).map((w, i) => mapOf(w, i + 1).name));
  if (then.length) say(here, `接著是${then.join('、')}`, '#ffe27a', 3600);
}
function depart(how) { // 開始新的一場。打到一半的那一場會清掉，先問一次
  const why = !['daily', 'duel'].includes(how?.mode?.kind) && home.lackWhy(saved); // 每日挑戰和約戰用排好的名單，不看自己的
  if (why) return lay(() => {
    const row = el('div', 'row');
    row.append(button('go', '去調整', () => (unlay(), pages.book())), button('plainbtn', '回去', unlay));
    open(false, el('h1', '', '招募池還不能出發'), el('p', '', why), row);
  });
  const old = run?.phase === 'won' ? null : kept(); // 通關畫面按的「再來一場」：玩家知道這一場結束了
  if (!old) return start(how);
  sure('要開始新的一場嗎？', [`打到第 ${old.run.no} 波的那一場會清掉，不能再接著玩。`], '清掉，出發', () => start(how));
}
function resume(s) { // 接著上次的玩；打到一半的那一波，從頭重打
  readCamp();
  clean();
  run = Object.assign(s.run, { began: now - s.ms });
  learned = { foe: true, look: true };
  map = mapNow(run);
  bars();
  render();
  if (!s.fighting) return ask();
  paid = s.paid;
  startFight();
  if (paid) skip(); // 已經打完、看過結果：直接回到結果
}
const embark = () => (home.isOpen(saved, 'prep') ? prep.show() : depart()); // 剛開始玩的人直接出發，不用先看一頁設定
// 隊長等級：幾級、還差多少、下一級開什麼
function rankBox() {
  const { lv, now: got, need } = home.rankOf(saved), next = !saved.vet && Object.values(home.OPENS).find(o => o.lv === lv + 1);
  const d = el('div', 'dark rank'), bar = el('u');
  bar.style.setProperty('--k', Math.min(1, got / need));
  d.append(el('b', '', `隊長 ${lv} 級`), bar, el('small', '', `再 ${Math.max(0, need - got)} 點經驗升級，${next ? `開放${next.name}` : `霧晶 +${home.LEVEL.dust}`}`));
  d.title = `守住一波 ${home.LEVEL.wave} 點、打贏 Boss ${home.LEVEL.boss} 點、通關 ${home.LEVEL.win} 點`;
  return d;
}
function rankNews() { // 升級了就寫出來，沒有就是空的
  let up = null;
  change(c => (up = home.rankUp(c)));
  if (!up) return [];
  play('shine');
  const d = el('div', 'dark rankup');
  d.append(el('b', '', `隊長升到 ${up.lv} 級！`), el('span', '', `霧晶 +${up.dust}`));
  if (up.opens.length) d.append(el('em', '', `開放${up.opens.map(o => `「${o.name}」`).join('')}`));
  if (up.opens.length === 1) d.append(el('span', '', up.opens[0].text)); // 一次開好幾樣就只寫名字，不然結算頁放不下
  return [d];
}
function goHome() {
  clean();
  run = null;
  map = MAPS[0];
  title();
}
function giveUp() {
  let news = [];
  change(c => {
    if (run.mode?.kind !== 'boss') home.logRun(c, entry());
    if (run.mode?.kind === 'pact' && !['won', 'lost'].includes(run.phase)) news = record(c, Object.assign(run, { phase: 'lost' })); // 盟約試煉：放棄也照守住幾波給
    return true;
  });
  drop();
  goHome();
  cheer([], news);
}

// 營地：天賦和寶物 ------------------------------------------------------------

function campButton() { // 結算畫面用；從營地回來時數字會更新
  const b = button('plainbtn tocamp', undefined, () => openCamp(fresh));
  const fresh = () => {
    readCamp();
    b.replaceChildren(relicIcon('dust'), document.createTextNode(`營地：天賦和寶物（霧晶 ${saved.dust}）`));
    b.classList.toggle('free', home.canSpend(saved));
  };
  fresh();
  return b;
}
let campPage = null; // 營地的畫面：點了才載
const needCamp = lazy(() => import('./camppage.js?v=6257fa20'), m => { campPage = m.makeCamp(kit); });
const openCamp = (back, tab) => needCamp().then(() => (campPage ? campPage.show(back, tab) : warn('營地還沒載好，等一下再點一次')));
// 疊一層畫面，關掉就回到原本的（主頁、暫停、結算上面都能疊）。有疊東西的時候，打架會停住
const under = [];
function lay(show, back) {
  drag?.ghost?.remove();
  drag = null;
  $('sell').hidden = true;
  tip(null);
  under.push({ nodes: [...sheet.childNodes], cls: sheet.className, hidden: sheet.hidden, back });
  show();
  bars();
}
function unlay() {
  const u = under.pop();
  if (!u) return;
  sheet.className = u.cls;
  sheet.replaceChildren(...u.nodes);
  sheet.hidden = u.hidden;
  bars();
  if (!run && !under.length) title();
  else u.back?.();
}
function bars() { // 主頁上不放商店那些東西；玩的時候右上角一直有選單
  $('ui').classList.toggle('home', !run);
  $('ui').style.setProperty('--frame', wearing('frame') || 'transparent');
  $('menu').hidden = !run || under.length > 0 || run.phase === 'lost';
  if (run) needUlts();
}
const stops = makeStops({ el, button, face, relicIcon, relicText, card, play, say, ask: () => ask(), open, sheet, next, settle, render, get run() { return run; } });
const kit = { el, button, face, relicIcon, tagsOf, pactTag, rare, whereOf, kindTag, relicText, play, open, lay, unlay, change, cheer, sheet, drawFriend: picture, tentOn, fireOn, flagOn, go: depart, sure, bars, needTales, needDemo, get tales() { return tales; }, get demo() { return demo; }, get saved() { return saved; }, get run() { return run; } };
const pages = makePages(kit);
const prep = makePrep(kit);
Object.assign(kit, { pages, prep });
const boardPage = makeBoard(kit);
function picture(id, w = 150, h = 130) { // 夥伴大一點的全身圖
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(16, 10, 34, .4)';
  g.fill(oval(w / 2, h - 10, 24, 0.28));
  drawHero(g, { id, x: w / 2, y: h - 10 });
  return c;
}
function switches() { // 音樂和音效的音量、打架速度
  const box = el('div', 'switches');
  for (const [k, name] of [['music', '音樂'], ['sound', '音效']]) {
    const bar = document.createElement('input');
    Object.assign(bar, { type: 'range', min: 0, max: 100, step: 5, value: set[k] });
    const num = el('b');
    const show = () => { put(num, set[k] ? `${set[k]}%` : '靜音'); bar.setAttribute('aria-valuetext', num.textContent); };
    bar.addEventListener('input', () => { setTo({ [k]: Number(bar.value) }); show(); });
    if (k === 'sound') bar.addEventListener('change', () => play('buy')); // 放開時響一聲，聽得出現在多大聲
    show();
    const line = el('label');
    line.append(el('span', '', name), bar, num);
    box.append(line);
  }
  const fast = button('dark tool', `打架速度：×${set.speed}`, () => {
    setTo({ speed: set.speed === 1 ? 2 : set.speed === 2 ? 4 : 1 });
    put(fast, `打架速度：×${set.speed}`);
    play('click');
  });
  box.append(fast);
  return box;
}
function sure(title, lines, yes, act) { // 會丟掉進度的事，先問一次
  lay(() => {
    const foot = el('div', 'row');
    foot.append(button('go', '不要，回去', unlay), button('plainbtn danger', yes, act));
    open(false, el('h1', '', title), ...lines.map(t => el('p', '', t)), foot);
  });
}
function menu() { // 暫停：ESC 或右上角的選單
  if (!run || under.length || run.phase === 'lost') return;
  play('click');
  lay(() => {
    const list = el('div', 'menu');
    list.append(
      button('go', '繼續', unlay),
      button('big', '本場招募池和圖鑑', () => pages.book()),
      button('big', '怎麼玩', () => pages.how()),
      button('big', '存檔並回主頁', goHome),
      button('big danger', '放棄這一場', () => sure('要放棄這一場嗎？', [`第 ${run.no} 波的進度會清掉，不能再接著玩。`, `已經拿到的 ${run.dust} 霧晶會留著，戰績也會記下來。`, ...(run.mode?.kind === 'pact' && passedOf(run.track) < T.waves ? [`盟約試煉照守住幾波給：現在放棄，再給 ${payOf(run.hard, passedOf(run.track))} 霧晶。`] : [])], '放棄這一場', giveUp)),
    );
    const where = fight && !fight.ended ? '本波還沒打完：現在離開，回來會從頭重打本波，結果一樣。' : fight ? '本波的結果存好了：現在離開，回來會從這裡接著玩。' : `每買一樣東西就會自動存檔：現在離開，下次從第 ${run.no} 波接著玩。`;
    open(false, el('h1', '', '暫停'), el('p', '', where), list, el('h3', '', '設定'), switches());
  });
}
$('menu').addEventListener('click', menu);
function title() { // 主頁
  readCamp();
  const s = kept();
  const side = el('div', 'homeside');
  const main = (cls, name, small, act) => {
    const b = button(cls, name, () => {
      unlock();
      act();
    });
    b.append(el('small', '', small));
    return b;
  };

  const nick = home.LOOKS.title.items[saved.wear.title];
  side.append(el('div', 'logo', '驅霧小隊'), el('p', '', saved.wear.title === 'none' ? '收夥伴，擺好位置，守住營地' : `「${nick.name}」的營地`));
  if (s) side.append(main('go main', '繼續旅程', `${s.run.mode ? `${modeName(s.run.mode)}・` : ''}${mapNow(s.run).name}・第 ${s.run.no} 波・${s.run.hearts} 顆心${s.fighting && !s.paid ? '・打到一半' : ''}`, () => resume(s)));
  const has = id => home.isOpen(saved, id);
  side.append(main(s ? 'big main' : 'go main', '開始新旅程', [`撐過 ${T.waves} 波就通關`, has('prep') && '封鎖一種怪', has('pact') && '盟約試煉'].filter(Boolean).join('・'), embark));
  const grid = el('div', 'homegrid');
  const tile = (icon, name, small, act, hot, wide, key) => { // key：要幾級才開的
    const shut = key && !has(key), b = button(`big tile${hot && !shut ? ' free' : ''}${wide ? ' wide' : ''}`, undefined, act);
    const words = el('span');
    if (shut) [b.disabled, small] = [true, `隊長 ${home.OPENS[key].lv} 級開放`];
    words.append(el('b', '', name), el('small', '', small));
    b.append(relicIcon(icon), words);
    grid.append(b);
  };
  tile('board', '挑戰板', boardPage.brief(), () => boardPage.show(), false, true, 'board');
  tile('ticket', '招募', saved.pulls ? `新夥伴 ${saved.friends.length}／${NEW.length}` : '第一次免費', () => pages.recruit(), saved.friends.length < NEW.length && saved.dust >= home.pullCost(saved));
  tile('book', '招募池和圖鑑', home.lackWhy(saved).split('，')[0] || `招募池 ${saved.deck.length}／${T.deck.max} 名`, () => pages.book());
  tile('market', '營地', '天賦、寶物、外觀', () => openCamp(), home.canSpend(saved), false, 'camp');
  tile('medal', '戰績和成就', saved.total.best ? `最遠第 ${saved.total.best} 波` : '還沒有紀錄', () => pages.records());
  tile('sign', '怎麼玩', '一頁看懂', () => pages.how());
  tile('gear', '設定', '音樂、音效、速度', () => lay(() => pages.page(pages.head('設定'), switches(), el('p', '', '進度存在這個瀏覽器裡。清掉瀏覽資料、換瀏覽器或用無痕模式，就會看不到。'))));
  side.append(grid);
  const purse = el('div', 'dark purse');
  const up = rankNews(), last = el('div', 'homefoot'); // 中途放棄、關掉網頁的，回到主頁才升級
  purse.append(relicIcon('dust'), el('b', '', String(saved.dust)), document.createTextNode('霧晶'));
  last.append(purse, up[0] ?? rankBox());
  side.append(last);
  open(false, side);
  sheet.className = 'homepage';
  bars();
}
// 主頁右邊的營地：上一輪的隊伍站在那裡，還沒玩過就是一開始的幾個
function resting() {
  const last = saved.log[0]?.team ?? [];
  const team = last.length ? last : ['felis', 'agna', 'mycena', 'sagitta', 'tetra'].map(id => ({ id, star: 1 }));
  const at = { road: [[6, 2], [8, 1], [5, 3], [8, 3], [4, 2], [9, 1], [9, 3], [3, 2]], high: [[7, 2], [8, 2], [6, 4], [6, 0], [9, 2], [3, 3], [3, 1], [7, 4]] };
  const free = { road: at.road.filter(([x, y]) => spot(cellAt(x, y)) === 'road'), high: at.high.filter(([x, y]) => spot(cellAt(x, y)) === 'high') };
  return team.map((u, i) => ({ ...u, uid: i + 1, cell: (c => c && cellAt(...c))(free[UNITS[u.id].spot].shift()) })).filter(u => u.cell !== undefined);
}

// 主迴圈 ------------------------------------------------------------------

function fit() {
  if (!innerWidth || !innerHeight) return; // 藏起來的分頁還沒有大小
  const css = Math.min(innerHeight / H, innerWidth / 900);
  const w = Math.min(1170, Math.floor(innerWidth / css));
  const z = Math.min(4, Math.max(1, Math.ceil(css * Math.min(2, devicePixelRatio || 1) - 0.05)));
  const key = `${w}:${z}:${css}`;
  if (view.key === key) return;
  view = { w, z, css, key, x: 0, y: 0, cw: w };
  low.width = w;
  low.height = H;
  canvas.width = w * z;
  canvas.height = H * z;
  out.imageSmoothingEnabled = false;
  const s = $('stage').style;
  s.width = `${w * css}px`;
  s.height = `${H * css}px`;
  s.left = `${(innerWidth - w * css) / 2}px`;
  s.top = `${(innerHeight - H * css) / 2}px`;
  $('ui').style.width = `${w * UI}px`;
  $('ui').style.transform = `scale(${css / UI})`;
  if (run) render();
}
const AURA = ['tintinna', 'signa']; // 會讓旁邊的夥伴出手變快
function skyOn() { // 營地背景（外觀）：把天空染色，只在主頁
  const c = !run && !fight && wearing('sky');
  if (!c) return;
  const g = ctx.createLinearGradient(0, 0, 0, 190);
  g.addColorStop(0, c[1]);
  g.addColorStop(0.75, c[0]);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, view.w, 190);
  ctx.restore();
}
function chatter(t, x, y, u) { // 主頁：通過個人試煉的夥伴會說話，一次一個人
  const list = resting().filter(o => saved.pals[o.id]?.[3]);
  if (list.length && !tales) return void needTales();
  if (!list.length || list[Math.floor(t / 6) % list.length].id !== u.id || t % 6 > 4.6) return;
  later.push(() => label(tales[u.id].line, Math.min(view.w - 120, x), y - 104, '#fff6dc', 15));
}
function effects(floor) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    if (now < f.t0 || f.floor !== floor) continue;
    const k = (now - f.t0) / f.dur;
    if (k >= 1) {
      fx.splice(i, 1);
      continue;
    }
    ctx.save();
    f.draw(k);
    ctx.restore();
  }
}
function draw() {
  const t = (now < fight?.hush ? fight.hush : now) / 1000; // 絕技亮相的時候大家都停住
  const to = run && !fight ? CAM : 0;
  camY += (to - camY) * (calm ? 1 : 0.14);
  if (Math.abs(to - camY) < 0.5) camY = to;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(board(map), 0, -Math.round(camY));
  skyOn();
  if (run?.wave.boss) {
    ctx.fillStyle = 'rgba(30, 6, 50, .22)';
    ctx.fillRect(0, 0, view.w, H);
  }
  ctx.setTransform(1, 0, 0, 1, 0, -Math.round(camY));
  later.length = front.length = 0;
  TRICKS[trick()]?.(calm ? 0 : t);
  if (run && !fight) arrows(t);
  redCells(t);
  if (fight && !fight.ended) telegraph(calm ? 0 : t);
  // 亮出打得到的格子；拖著的時候亮出能放的格子。會幫旁邊加速的夥伴，幫得到的格子亮粉紫色
  if (run && !fight) {
    const d = drag?.moved ? drag : null;
    const who = d ? unitOf(d.uid) ?? { id: d.id } : null;
    if (d) for (let c = 0; c < COLS * ROWS; c++) if (canGo(who, c)) shade(c, 'rgba(255, 211, 77, .28)', c === d.over ? '#ffffff' : '#ffd34d');
    const u = d ? null : unitOf(selected || hover);
    const at = d ? (d.over != null && canGo(who, d.over) ? d.over : null) : u?.cell;
    if (at != null) {
      const { id } = who ?? u;
      const cells = reach(at, rangeOf(id, run.relics, spot(at), run.mist));
      if (AURA.includes(id)) for (const c of cells) if (spot(c) && c !== at) shade(c, 'rgba(255, 150, 230, .34)', '#ffb0f0');
      for (const c of cells) if (onPath(...xy(c))) shade(c, 'rgba(255, 90, 140, .42)', '#ff5a8c');
      if (u) shade(at, 'rgba(255, 255, 255, .35)', '#ffffff');
    }
  } else if (view.demo) shade(friend(view.demo).cell, 'rgba(255, 211, 77, .3)', '#ffd34d'); // 示範的是誰
  if (fight && hover && friend(hover)) for (const c of reach(friend(hover).cell, friend(hover).d.range)) if (onPath(...xy(c))) shade(c, 'rgba(255, 90, 140, .3)', '#ff5a8c');
  const list = [{ y: footOf(0, 2)[1], draw: () => camp(t) }];
  if (fight) {
    for (const u of fight.friends) {
      const [x, y] = cellFoot(u.cell);
      list.push({ y: y + (spot(u.cell) === 'high' ? RISE : 0), draw: () => drawFriend(u, t, x, y, { hp: u.hp / u.max }) });
    }
    for (const o of fight.foes) {
      const y = footOf(o.x, o.y)[1] + 0.5;
      list.push({ y: o.boss && o.held ? Math.min(y, cellFoot(o.held.cell)[1]) - 1 : y, draw: () => drawEnemy(o, t) }); // 頭目排在擋著牠的夥伴後面
    }
  } else if (run) for (const u of onField(run)) {
    const [x, y] = cellFoot(u.cell);
    list.push({ y, draw: () => drawFriend(u, t, x, y, { dim: drag?.moved && drag.uid === u.uid ? 0.3 : 1, crown: has('crown') && topUnit(onField(run)) === u, fast: has('sleepbag') && isTwin(u, onField(run)) }) });
  }
  if (!run && !fight) for (const u of resting()) {
    const [x, y] = cellFoot(u.cell);
    list.push({ y, draw: () => { drawFriend(u, t, x, y); chatter(t, x, y, u); } });
  }
  mist(t);
  if (run || fight) for (const u of fight ? fight.friends : onField(run)) if (u.shine && !u.down) glory(...cellFoot(u.cell), calm ? 0 : t + u.uid, colorOf(u.id)); // 先畫光再畫人，才不會蓋到旁邊的夥伴
  effects(true);
  for (const x of list.sort((a, b) => a.y - b.y)) x.draw();
  if (run || fight) fires(calm ? 0 : t);
  if (fight) for (const b of fight.bees) {
    const [x, y] = footOf(b.x, b.y);
    if (b.spirit) {
      if (b.life < 1) ctx.globalAlpha = Math.max(0.15, b.life);
      blit(ctx, soul(Math.floor(calm ? 0 : t * 6) % 4), x, y - 26 + Math.sin(t * 5) * 4 - (b.to?.fly ? FLY : 0), b.to && b.to.x < b.x);
      ctx.globalAlpha = 1;
    } else blit(ctx, bee(), x + Math.sin(t * 9 + b.by.uid + fight.bees.indexOf(b)) * 5, y - 40 + Math.cos(t * 7 + fight.bees.indexOf(b) * 2) * 4 - (b.to?.fly ? FLY : 0), b.to && b.to.x < b.x);
  }
  if (fight) {
    for (const s of fight.shades) { // 安布蕾的影子兵
      const [x, y] = footOf(s.x, s.y);
      ctx.globalAlpha = Math.min(1, 0.3 + (fight.t - s.t) * 3);
      fill(oval(x, y, 11, 0.3), 'rgba(40, 16, 80, .55)');
      blit(ctx, shadow(Math.floor(calm ? 0 : t * 8) % 2), x, y - Math.abs(Math.sin(t * 9 + s.y)) * 5 - (s.to?.fly ? FLY : 0), Boolean(s.to) && s.to.x < s.x);
    }
    ctx.globalAlpha = 1;
    const tied = fight.foes.filter(o => !o.out && o.tied > 0).sort((a, b) => a.x - b.x || a.y - b.y).map(midE); // 莫伊拉的紅線
    tied.slice(1).forEach((b, i) => red(string(tied[i], b)));
    for (const [x, y] of tied) { ball(x, y, 4.5, '#5a1028'); ball(x, y, 3, '#ff9aac'); }
  }
  if (now < fight?.hush) later.length = front.length = 0; // 絕技亮相：名字、血條先收起來
  effects(false);
  for (const f of front) {
    ctx.save();
    f();
    ctx.restore();
  }
  drawNums();
  const j = !calm && !view.demo && now < shakeUntil ? shakeSize * view.z : 0;
  out.drawImage(low, Math.round(rnd(-j, j)), Math.round(rnd(-j, j)), view.w * view.z, H * view.z);
  for (const f of later) f();
  for (let i = texts.length - 1; i >= 0; i--) {
    const m = texts[i];
    const k = (now - m.t0) / m.dur;
    if (k >= 1) {
      texts.splice(i, 1);
      continue;
    }
    out.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    const half = (m.str.length * m.size) / 2;
    label(m.str, Math.max(view.x + half, Math.min(view.x + view.cw - half, m.x)), m.y - camY - m.rise * Math.sqrt(k), m.color, m.size * (k < 0.12 ? 1.4 - k * 3.3 : 1));
  }
  if (banner) {
    const k = (now - banner.t0) / banner.dur;
    if (k >= 1) banner = null;
    else {
      out.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : Math.min(1, k * 12);
      const y = !fight ? 116 : topped() ? 124 : 82; // 買東西時讓開上面的提示，打架時讓開上面的框
      label(banner.title, view.x + view.cw / 2, view.y + y, banner.color, 34 * (k < 0.08 ? 1.4 - k * 5 : 1));
      if (banner.sub) label(banner.sub, view.x + view.cw / 2, view.y + y + 26, '#ffffff', 16);
    }
  }
  out.globalAlpha = 1;
  if (flash) {
    const k = (now - flash.t0) / flash.dur;
    if (k >= 1 || calm) flash = null;
    else {
      out.fillStyle = `rgba(${flash.color}, ${flash.a * (1 - k)})`;
      out.fillRect(0, 0, view.w * view.z, H * view.z);
    }
  }
}
function tick(dt) {
  const paused = Boolean(run) && under.length > 0; // 暫停：畫面和打架都停在這一刻
  if (!paused) now += dt;
  fit();
  if (!paused) runFight(dt);
  if (warned && now >= warned) {
    warned = 0;
    if (run) hint();
  }
  const war = run && (run.wave.boss ? `boss-${run.wave.boss}` : WAR[map.look]);
  if (fight && !fight.ended) voice?.song(war);
  else voice?.song(`town-${map.look}`, war);
  if (demo?.screen.isConnected) demo.tick(dt); // 頁面上有示範：後面的戰場看不到，省下來不畫
  else draw();
}

// 夥伴示範的小視窗 --------------------------------------------------------
// 播的是真的打架：把畫面用的狀態整組換成小視窗的，算完、畫完再換回來。所以畫法、特效、規則都跟玩的時候同一套，正在玩的這一場也不會被動到

const scene = () => ({ run, now, view, camY, fight, looks, acc, shakeUntil, shakeSize, flash, banner, calls, calledAt, map, hover, spy, fx, texts, nums, pops, told, queue, out });
const enter = s => { ({ run, now, view, camY, fight, looks, acc, shakeUntil, shakeSize, flash, banner, calls, calledAt, map, hover, spy, fx, texts, nums, pops, told, queue, out } = s); };
const SEE = { x: 137, y: 134, w: 360, h: 222 }; // 看得到戰場的哪一塊：中間五格寬、三列高（從第一格的左邊算起）
// f：demo.js 排好的一場。uid：示範的是誰，腳下的格子會亮，一開始也亮出他打得到的格子
const film = (f, uid, g) => ({ run: null, now: 0, camY: 0, fight: f, looks: new Map(), acc: 0, shakeUntil: 0, shakeSize: 0, flash: null, banner: null, calls: 0, calledAt: -1e9, map: f.map, hover: uid, spy: 0, fx: [], texts: [], nums: [], pops: new Map(), told: {}, queue: [], out: g, uid });
function reel(s, dt, title) { // 往前播 dt 毫秒
  const back = scene(), c = s.out.canvas;
  const z = Math.max(2, Math.ceil((view.css / UI) * Math.min(2, devicePixelRatio || 1) - 0.05));
  if (c.width !== SEE.w * z) [c.width, c.height] = [SEE.w * z, SEE.h * z];
  enter({ ...s, view: { ...view, z, x: left() + SEE.x, y: SEE.y, cw: SEE.w, demo: s.uid } });
  try {
    now += dt;
    if (now > 1800) hover = 0;
    if (!fight.ended) {
      acc += dt / 1000;
      while (acc >= DT && !fight.ended) {
        acc -= DT;
        fight.go();
        for (const e of fight.events.splice(0)) ON[e.t](e);
      }
      if (fight.ended) {
        fight.won = !fight.leaks;
        landNow();
      }
    }
    due();
    out.setTransform(1, 0, 0, 1, -view.x * z, -view.y * z);
    out.imageSmoothingEnabled = false;
    draw();
    label(title, view.x + 34, view.y + 20, '#ffffff', 14);
    label(`漏 ${fight.leaks} 隻`, view.x + view.cw - 34, view.y + 20, fight.leaks ? '#ff8aa0' : '#a8f0c0', 14);
    Object.assign(s, scene());
  } finally {
    enter(back);
  }
}
let last = performance.now();
function frame(at) {
  requestAnimationFrame(frame);
  tick(Math.min(100, at - last));
  last = at;
}
needSound();
put($('fast'), `速度 ×${set.speed}`);
document.addEventListener('visibilitychange', () => voice?.sleep(document.hidden));
if (debug) globalThis.trial = { get demo() { return demo; }, seen: () => demo.shot.fight, peek: () => voice?.peek(), next, treasure, get map() { return map; }, set map(m) { map = m; }, get run() { return run; }, get fight() { return fight; }, tick, start, render, startFight, skip, menu, goHome, resume, kept };

fit();
title();
requestAnimationFrame(frame);
// 趁看說明的時候先把圖產生好，玩的時候才不會頓
const jobs = (function* () {
  for (const m of MAPS) yield board(m);
  for (let i = 0; i < 16; i++) yield fog(i);
  for (let i = 0; i < 4; i++) yield smoke(i);
  for (const r of [15, 24]) for (let i = 0; i < 3; i++) yield burst(i, r);
  yield* warm(saved.deck, [], []);
  yield* warmMobs([...Object.keys(FOES), ...Object.keys(BOSSES)], id => [foeLook({ id })]);
  yield* warmMobs(Object.keys(FOES), id => [foeLook({ id, elite: true }), foeLook({ id, small: true })]);
  yield* warm(CHAR_IDS.filter(id => !saved.deck.includes(id)), [], []);
})();
const warming = setInterval(() => {
  const until = performance.now() + 10;
  while (performance.now() < until) if (jobs.next().done) {
    if (debug) trial.warm = true;
    return clearInterval(warming);
  }
}, 24);
