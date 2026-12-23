// 守路試玩版的畫面、操作和聲音。規則在 sim.js，主頁的其他頁面在 pages.js，停靠站在 stops.js。圖和共用程式借用 ../squad/js/，刪掉 squad 之前要先搬過來。存檔有三份：營地（camp.js）、打到一半的一輪（save.js）、設定；不碰正式版的存檔。
import { BOSSES, COLS, DT, ELITES, FOES, KINDS, MAPS, ITEMS, NEW, PACTS, REGIONS, RELICS, ROWS, SOAKS, STOPS, T, TIMED, ULTS, UNITS, WHEN, betterPlan, blockOf, bonuses, buy, canFight, canTake, cellAt, createFight, createRun, cutOf, fieldMax, finish, foeName, foeStats, fuse, goOn, isPath, isTwin, keep, levelCost, levelDue, levelUp, lvOf, mapAt, move, needOf, nextWave, onBench, onField, optOf, plan, posOf, powerOf, prepare, rangeOf, reach, relicText, reroll, rollCost, seenTo, sell, sellPrice, shine, spotAt, step, takeGift, takeRelic, tierOf, topUnit, twinOf, ultOf, xy } from './sim.js';
import { relicIcon } from './relics.js';
import * as home from './camp.js';
import { dice, pack, unpack } from './save.js';
import { makePages } from './pages.js';
import { makeStops } from './stops.js';
import { peek, sleep, song, sound, turn, unlock } from './sound.js';
import { CHAR_IDS, isBoss } from '../squad/js/art/index.js';
import { drawHero, warm } from '../squad/js/render/figure.js';
import { button, el, put } from '../squad/js/ui/dom.js';
import { blit, burst, fog, number, smoke, terrain } from './look.js';
import { blaze, fireLine, flame } from './fire.js';
import { SQUASH, bee, drawMob, mobBox, warmMobs } from './mobs.js';
import './pals.js';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
const out = canvas.getContext('2d');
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
let view = { w: 960, z: 1, css: 1 };
let camY = CAM;
let fight = null; // 正在打的這一波
let looks = new Map(); // 打架時每個人的動作時間
let acc = 0;
let shakeUntil = 0;
let shakeSize = 0;
let flash = null;
let banner = null;
let busy = false;
let map = MAPS[0];
let fresh = false; // 剛換地圖，還沒調整過位置
let selected = 0; // 點選的夥伴 uid
let hover = 0;
let paid = false; // 這一波的霧晶給過了沒：打完還沒按下一波就關掉網頁，再打開不會多給
let endAt = 0; // 打完之後，什麼時候跳出結果
let drag = null;
let learned = {};
const fx = [];
const texts = [];
const nums = []; // 傷害和補血的數字
const heard = {};
const pops = new Map();
const rnd = (a, b) => a + Math.random() * (b - a);
const hero = id => CHAR_IDS.includes(id);
const spot = c => spotAt(c, map.waves[0]);
const onPath = (x, y) => isPath(x, y, map.waves[0]);
const has = id => Boolean(run?.relics.includes(id));
const pactsNow = () => (fight ? fight.perks : bonuses(run.units, optOf(run))); // 盟約現在湊到哪
const trick = () => map.trick?.name;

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
const set = { music: true, sound: true, speed: 1 };
try {
  const old = JSON.parse(localStorage.getItem(SET)) ?? {};
  for (const k of ['music', 'sound']) if (typeof old[k] === 'boolean') set[k] = old[k];
  if ([1, 2, 4].includes(old.speed)) set.speed = old.speed;
} catch { /* 沒有就用預設 */ }
function setTo(more) {
  Object.assign(set, more);
  turn(set);
  put($('fast'), `速度 ×${set.speed}`);
  try {
    localStorage.setItem(SET, JSON.stringify(set));
  } catch { /* 同上 */ }
}

// 小工具 ----------------------------------------------------------------

function play(name, opts, gap = 70) {
  if (now - (heard[name] ?? -1e9) < gap) return;
  heard[name] = now;
  sound(name, opts);
}
const add = (dur, draw, wait = 0) => fx.push({ t0: now + wait, dur, draw });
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
};
const boards = new Map();
function board(id) { // 整張地形，一個地區、一種畫面寬度只畫一次
  if (boards.w !== view.w) boards.clear();
  boards.w = view.w;
  if (!boards.has(id)) boards.set(id, terrain(id, view.w, H + CAM, 118, MAPS.find(m => m.id === id).rows, { left: left(), top: TOP, tw: TW, th: TH }));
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
function camp(t) { // 要保護的營地：帳篷和燈
  const [x, y] = footOf(0, 2);
  fill(oval(x, y + 2, 34, 0.28), 'rgba(16, 10, 34, .3)');
  tentOn(ctx, x, y, saved.tent);
  ball(x + 30, y - 12, 13 + Math.sin(t * 5) * 1.5, 'rgba(255, 214, 110, .35)');
  poly([[x + 25, y], [x + 25, y - 16], [x + 35, y - 16], [x + 35, y]], '#ffe27a');
}
function mist(t) { // 霧的入口
  for (const [i, { path: [[x, y]] }] of map.routes.entries()) {
    const [cx, cy] = footOf(x, y);
    blit(ctx, fog((Math.floor(t * 5) + i * 5) % 16), cx + 14, cy + 6);
  }
}
function arrows(t) { // 這一波會走的路
  for (const route of new Set(run.wave.groups.map(g => g.route))) {
    const end = map.routes[route].path.length - 2;
    for (let i = 0; i < 6; i++) {
      const k = ((t * 0.55 + i * (end / 6)) % end) + 0.3;
      const [ax, ay] = posOf(run.no, route, k);
      const [bx, by] = posOf(run.no, route, k + 0.1);
      const [x, y] = footOf(ax, ay);
      const a = Math.atan2((by - ay) * TH, (bx - ax) * TW);
      ctx.save();
      ctx.globalAlpha = 0.85 * Math.min(1, k, (end + 0.3 - k) * 2);
      ctx.translate(x, y - 11);
      ctx.rotate(a);
      const p = new Path2D('M-6 -8L5 0L-6 8');
      stroke(p, '#22123a', 8);
      stroke(p, '#ff7ab8', 4);
      ctx.restore();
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
function currents(t) { // 水流：平常細細地流，沖的時候又快又粗
  const rush = fight?.rush > 0;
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
const TRICKS = { 流沙: sands, 水流: currents, 斷橋: bridges };
function trickText() { // 右上角的小牌：現在這個機關怎麼了
  $('trick').hidden = !map.trick;
  if (!map.trick) return;
  const cut = cutNow();
  const lane = i => map.routes[i].name;
  const soon = fight && trick() === '水流' && fight.surge < 2;
  put($('trick').firstChild, trick());
  put($('trick').lastChild, { 流沙: '怪走過去慢一半', 水流: fight ? (fight.rush > 0 ? '沖！' : `${Math.ceil(fight.surge)} 秒後沖`) : `每 ${T.surge.every} 秒沖一次`, 斷橋: !cut ? '這一波不會斷' : fight?.broken ? `斷了，改走${lane(1 - cut.route)}` : `${lane(cut.route)}的橋會斷` }[trick()]);
  $('trick').classList.toggle('hot', Boolean(soon || fight?.rush > 0));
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

// 人物 ------------------------------------------------------------------

const foeLook = ({ id, elite, small }) => (elite ? { size: 1.5, king: true } : small ? { size: 0.75 } : FOES[id]?.kind === 'thick' ? { size: 1.25 } : id === 'vinemouse' || id === 'fogfly' ? { size: 0.75 } : {});
const topOf = (id, look) => (hero(id) ? 82 : mobBox(id, look).top);
const FLY = 20; // 會飛的怪再抬高幾格
const CROWN = relicIcon('crown');
const later = []; // 數字和名字要疊在最上面，等戰場放大後才畫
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
  if (fight?.awake > 0) stroke(oval(x + dx, y, 33, 0.32), '#cfe0ff', 3); // 守夜：腳下一圈白光
  const at = { x: x + dx, y: y + dy, flash: flashing };
  const sway = calm ? 0 : t + u.uid * 0.7;
  if (hero(u.id)) {
    const name = u.down || hit < 160 ? 'hurt' : since(v, 'swing') < 380 ? 'attack' : since(v, 'cast') < 420 ? 'skill' : 'idle';
    drawHero(ctx, { ...at, id: u.id, name, t: name === 'attack' ? since(v, 'swing') / 1000 : sway });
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
  if (fast && !u.stun) for (let i = 0; i < 2; i++) {
    const k = (t * 0.9 + i / 2) % 1;
    ctx.globalAlpha = 1 - k;
    stroke(new Path2D(`M${x + 20 + i * 5} ${y - 14 - k * 26}l5 -5l5 5`), '#fff3a0', 2.4);
    ctx.globalAlpha = 1;
  }
  later.push(() => {
    for (let i = 0; i < u.star && u.star > 1; i++) star5(x + dx + (i - (u.star - 1) / 2) * 12, y + under - camY, u.shine ? 6.5 : 5.5, u.shine ? `hsl(${(t * 90 + i * 40) % 360}, 95%, 75%)` : u.star > 2 ? '#ff9cf0' : '#ffd34d');
    if (!fight && canShine(u)) label('可以變閃耀！', x, top - camY - 6 - (calm ? 0 : Math.abs(Math.sin(t * 3)) * 5), '#ffd0f6', 14);
    const marks = [full(u) && [{ full: '大招好了', crowd: '等怪聚過來', low: '等人受傷' }[u.when], '#ffb0f0'], fight?.awake > 0 && u.ult?.id === 'agna' && ['大家都不會倒', '#cfe0ff'], u.stun > 0 && ['看呆了', '#ffe27a'], u.hide > 0 && ['躲在屋子裡', '#e6ffb0'], u.pump > 0 && [`下一下 ×${u.pump}`, '#ffe27a'], u.shield > 0 && [`棉被${u.shield > 1 ? `×${u.shield}` : ''}`, '#dcecff']].filter(Boolean);
    marks.forEach(([str, color], i) => label(str, x, top - camY - 3 - i * 12, color, 11)); // 一行一個，不要疊在一起
    if (since(v, 'said') < 900) label(v.say, x, top - camY - 5 - marks.length * 12 - Math.min(8, since(v, 'said') / 20), v.color, 14);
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
  const [fx0, fy0] = footOf(o.x, o.y);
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
  ctx.globalAlpha = alpha;
  fill(oval(x, y, o.boss ? 48 : o.elite ? 26 : 17, 0.28), 'rgba(16, 10, 34, .32)');
  if (o.elite && !o.out) { // 菁英怪腳下一圈光，帶頭和補師的圈就是牠幫得到的範圍
    const wide = ['lead', 'mend'].includes(o.elite);
    stroke(oval(x, y, wide ? T.elite.near * TW : 30 + Math.sin(t * 4) * 2, wide ? TH / TW : 0.3), ELITES[o.elite].color, wide ? 2 : 3);
  }
  if (o.slowT > 0 && !o.out) stroke(oval(x, y, o.boss ? 44 : 22, 0.34), '#8df09a', 3);
  const free = leaving && !o.leaked;
  if (o.blind > 0 && !o.out) for (const d of [-1, 0, 1]) ball(x + d * 13, y - lift - topOf(o.id, look) * 0.62 + Math.sin(t * 3 + d) * 2, 9, '#2a1a48');
  const stuck = (o.root > 0 || o.dizzy > 0) && !o.out;
  drawMob(ctx, {
    x, y: y - lift, ...look, id: o.id, state: free ? 'calm' : 'dark', flip: !o.boss && !free,
    walking: !o.held && !free && !stuck, t: calm ? 0 : t + o.uid * 0.37, pace: o.boss ? 1 : Math.min(1.5, o.speed + 0.25) * (o.slowT > 0 || o.sunk ? 0.6 : 1),
    hit: free ? 1e9 : hit, squash: free || calm ? 1e9 : since(v, 'squash'),
  });
  const top = y - lift - topOf(o.id, look);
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
  bar(x, top - 8, o.hp / o.max, '#ff6b88', o.boss ? 110 : o.elite ? 62 : 34);
  later.push(() => {
    const tags = [o.elite && [o.shell ? `${ELITES[o.elite].name} ${o.shell}` : ELITES[o.elite].name, ELITES[o.elite].color], o.nap && ['睡著', '#cfe0ff'], o.blind > 0 && ['看不見', '#b9a6e8'], o.coin && ['撿錢', '#ffe27a'], o.burn > 0 && [hot ? '滿' : String(o.burn), hot ? '#ff9ad6' : '#ffc46a', flame(0, hot).img], o.wet > 0 && [`濕${o.wet}`, '#8fdcff'], o.root > 0 ? [o.netted && !o.rooted ? '黏住' : '纏住', '#8df09a'] : o.dizzy > 0 && !o.nap ? ['暈', '#ffe27a'] : o.slowT > 0 && ['慢', '#8df09a']].filter(Boolean);
    tags.forEach(([s, c, icon], i) => {
      const at = x + (i - (tags.length - 1) / 2) * 28;
      if (icon) out.drawImage(icon, Math.round((at - 11) * view.z), Math.round((top - camY - 24) * view.z), icon.width * view.z, icon.height * view.z);
      label(s, at + (icon ? 5 : 0), top - camY - 12, c, icon ? 13 : 11);
    });
  });
}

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
function pill(str, x, y, color, grow) {
  const z = view.z;
  const s = grow ? 1.35 : 1;
  out.font = `900 ${Math.round(9 * z * s)}px ${FONT}`;
  const w = Math.max(17 * s, out.measureText(str).width / z + 7) * z;
  const h = 12.5 * z * s;
  const p = new Path2D();
  p.roundRect(x * z - w / 2, y * z - h / 2, w, h, 4 * z);
  out.lineWidth = 2 * z;
  out.strokeStyle = '#22123a';
  out.stroke(p);
  out.fillStyle = color;
  out.fill(p);
  out.textAlign = 'center';
  out.fillStyle = '#ffffff';
  out.fillText(str, x * z, y * z + 3.3 * z * s);
}


// 打架時發生的事 → 特效、字、聲音 ---------------------------------------------

const friend = uid => fight?.friends.find(u => u.uid === uid);
const enemy = uid => fight?.foes.find(o => o.uid === uid);
const midF = u => { const [x, y] = cellFoot(u.cell); return [x, y - topOf(u.id) * 0.5]; };
const midE = o => { const v = lookAt(o.uid); const [x, y] = v.x === undefined ? footOf(o.x, o.y) : [v.x, v.y]; return [x, y - (o.fly ? FLY : 0) - topOf(o.id, foeLook(o)) * 0.5]; };
const headE = o => midE(o)[1] - topOf(o.id, foeLook(o)) * 0.5;
const colorOf = id => REGIONS[UNITS[id]?.region]?.color ?? (id === 'sprout' ? REGIONS.nemora.color : '#a03a6a');
function speak(uid, str, color, gap = 1500) { // 招式名字：同一個人別一直講
  const v = lookAt(uid);
  if (since(v, 'said') < gap) return;
  Object.assign(v, { said: now, say: str, color });
}
// 數字：同一隻連著跳就往上疊，疊太高就從頭來。big 是大招
function pop(uid, n, kind, x, y, big = false) {
  const v = lookAt(uid);
  const s = v.stack;
  const more = s && now - s.t < 620 && s.up < 56;
  v.stack = { t: now, i: more ? s.i + 1 : 0, up: more ? s.up + s.tall : 0, tall: big ? 19 : 13 };
  nums.push({ n, kind, big, x: x + (v.stack.i % 2 ? 4 : -4), y: y - v.stack.up, t0: now, dur: big ? 900 : 700 });
}
function drawNums() {
  for (let i = nums.length - 1; i >= 0; i--) if (now - nums[i].t0 >= nums[i].dur) nums.splice(i, 1);
  for (const m of nums) {
    const ms = now - m.t0;
    const k = ms / m.dur;
    const h = (m.big ? [27, 23, 20] : ['burn', 'blaze'].includes(m.kind) ? [15, 13, 12] : [19, 16, 14])[ms < 45 ? 0 : ms < 90 ? 1 : 2]; // 蹦出來再縮回去，每一格都重畫
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    const s = number(m.n, m.kind, h, m.big);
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
  fennec: (x, y, k) => { ball(x, y, 7.5, '#1d1430'); ball(x, y, 6, '#4b4068'); ball(x - 2, y - 2, 1.8, '#b9aee0'); bits(x + 5, y - 8, 5, 4, (k * 6) % 1, '#ffe27a', 4); },
};
const RANGED = 150;
// 每個夥伴出手的聲音，和放招的聲音（沒寫的招式跟著出手一起響，不另外出聲）
const HIT = { felis: 'slash', lamna: 'slash', saltatrix: 'slash', sagitta: 'slash', sepia: 'ink', liana: 'vine', agna: 'soft', tintinna: 'gem', luciola: 'gem', nebula: 'spell', aster: 'spell', pelagos: 'spell', kanaf: 'spell', vipera: 'spell', grus: 'soft', melissa: 'gem', ovis: 'soft' };
const CAST = { felis: 'slash', lamna: 'bite', saltatrix: 'slash', mycena: 'sprout', tetra: 'splash', agna: 'soft', cyanea: 'heal', nebula: 'rain', luciola: 'shine', kanaf: 'kanaf', pelagos: 'pelagos', pagura: 'splash', cochlea: 'place', melissa: 'shine', ursa: 'clash', ovis: 'heal' };
const queue = []; // 遠攻：飛到了才跳數字
const afterFly = fn => queue.push({ at: now + RANGED, fn });

const ON = {
  spawn(e) {
    const o = enemy(e.uid);
    lookAt(e.uid).born = now;
    if (!e.boss) return;
    say(foeName(o.id), BOSSES[o.id].text, '#ff9ab0', 2200);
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
  hit(e) {
    const o = enemy(e.uid);
    if (e.how === 'burn') return pop(e.uid, e.n, o.burn >= fight.hot ? 'blaze' : 'burn', midE(o)[0], headE(o) - 11); // 灼燒只跳小數字，不壓扁、不閃；疊滿變粉紅
    if (e.how === 'sting') { // 蜜蜂：小小叮一下
      play('gem', { vol: 0.35, rate: 1.7 }, 160);
      return pop(e.uid, e.n, e.weak ? 'hard' : 'hit', midE(o)[0], headE(o) - 11);
    }
    const u = friend(e.by);
    const land = () => {
      struck(e.uid, o.boss ? 900 : SQUASH);
      if (e.how === 'zap') play('kanaf', { vol: 0.5 }, 400);
      else if (!['claw', 'splash', 'bolt', 'pop', 'ult', 'boom'].includes(e.how)) play(HIT[u.id] ?? 'bump', { rate: u.id === 'sagitta' ? 1.5 : e.weak ? 0.8 : 1 }, 100);
      const [x, y] = midE(o);
      const big = ['bolt', 'claw', 'splash', 'ult'].includes(e.how);
      const zap = e.how === 'bolt' || (e.how === 'ult' && ['shamayim', 'volta'].includes(u.ult.id));
      const kind = e.weak ? 'hard' : { bolt: 'zap', zap: 'zap', thorn: 'thorn', splash: 'wet', claw: 'big', ult: zap ? 'zap' : 'big' }[e.how] ?? 'hit';
      pop(e.uid, e.n, kind, x, headE(o) - 11, big);
      impact(x, y, big);
      if (e.weak && since(lookAt(e.uid), 'told') > 1300) { // 灰色數字是什麼意思
        lookAt(e.uid).told = now;
        text('硬', x + 26, headE(o) + 4, '#cbc4d8', 12, 700, 8);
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
    if (['shot', 'magic', 'arrow'].includes(e.how)) afterFly(land);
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
    speak(e.uid, a.d.shout, '#ffffff', 2600);
    fly(midF(a), midF(b), 200, 16, (x, y) => { ball(x, y, 9, '#1d5560'); ball(x, y, 7, '#7fd8bd'); ball(x - 2, y - 2, 2.5, '#d2fbe2'); });
  },
  pump(e) {
    const [x, y] = midF(friend(e.uid));
    ring(x, y + 14, 34, '#ffe27a', 380, 5);
    bits(x, y, 26, 7, 0.2, '#ffe27a', 5);
  },
  nap(e) {
    const o = enemy(e.uid);
    for (const [i, s] of ['z', 'Z', 'Z'].entries()) setTimeout(() => fight && text(s, midE(o)[0] + 8 + i * 9, headE(o) - 2 - i * 7, '#dbe8ff', 13 + i * 3, 900, 16), i * 140);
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
    lookAt(e.uid).cast = now;
    speak(e.uid, u.d.shout, '#ffffff');
    chip(e.uid);
    if (CAST[u.id]) play(CAST[u.id], { rate: CAST[u.id] === 'slash' ? 0.8 : 1 }, 300);
    if (u.id === 'nebula' || u.id === 'kanaf' || u.id === 'pelagos' || u.id === 'agna' || u.id === 'cyanea') {
      const [x, y] = cellFoot(u.cell);
      add(420, k => { // 亮一下範圍
        ctx.globalAlpha = 0.5 * (1 - k);
        stroke(oval(x, y, u.d.range * TW * Math.sqrt(k), TH / TW), colorOf(u.id), 5);
      });
    }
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
  wet(e) {
    const o = enemy(e.uid);
    if (!e.by || o.out || since(lookAt(e.uid), 'wetted') < 1300) return;
    lookAt(e.uid).wetted = now;
    text(`濕 +${e.n}`, midE(o)[0] + 30, headE(o) + 2, '#8fdcff', 11, 700, 12);
  },
  light(e) { // 第一次點燃、疊滿的時候說一聲
    const o = enemy(e.uid);
    const full = o.burn >= fight.hot;
    const word = full ? 'full' : 'lit'; // 一波只喊一次，之後看火就知道
    if (o.out || fight[word]) return;
    fight[word] = true;
    text(full ? '燒滿了！' : '點燃！', midE(o)[0] - 26, headE(o) + 2, full ? '#ff9ad6' : '#ffb25c', 13, 800, 12);
  },
  slow(e) {
    const o = enemy(e.uid);
    text('慢', midE(o)[0] + 16, headE(o) + 8, '#8df09a', 13, 700, 10);
  },
  push(e) {
    const o = enemy(e.uid);
    text('推回去', midE(o)[0], headE(o) - 4, '#8fdcff', 13, 900, 12);
  },
  heal(e) {
    const [u, by] = [friend(e.uid), friend(e.by)];
    lookAt(e.uid).healed = now;
    const [x, y] = midF(u);
    fly(midF(by), [x, y], 180, 20, (a, b) => ball(a, b, 5, '#a8ffc0'));
    pop(e.uid, `+${e.n}`, 'heal', x, y - 24);
  },
  shield(e) {
    const [u, by] = [friend(e.uid), friend(e.by)];
    fly(midF(by), midF(u), 220, 26, (x, y) => cloud(x, y, 0.9));
  },
  block(e) {
    const [x, y] = midF(friend(e.uid));
    text(friend(e.uid).hide > 0 ? '沒打到' : '棉被擋住了', x, y - 34, '#cfe6ff', 12, 800, 14);
    add(260, k => {
      ctx.globalAlpha = 1 - k;
      for (const d of [-1, 1]) cloud(x + d * 30 * k, y - 12 * k, 0.8);
    });
  },
  ouch(e) {
    const u = friend(e.uid);
    struck(e.uid);
    const [x, y] = midF(u);
    pop(e.uid, `-${e.n}`, 'ouch', x, y - 18);
  },
  bite(e) { lookAt(e.uid).bite = now; },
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
    text('涅莫拉：站起來！', x, y - 40, '#9be06a', 14, 1200, 16);
    ring(x, y + 20, 36, '#9be06a', 420, 5);
    play('levelUp', { vol: 0.5 });
  },
  down(e) {
    const u = friend(e.uid);
    lookAt(e.uid).down = now;
    const [x, y] = midF(u);
    if (u.id !== 'sprout') text(`${UNITS[u.id].name}倒下了`, x, y - 40, '#ffb3c6', 14, 1300, 14);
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
    hearts(run.hearts - fight.hearts);
  },
  mend(e) {
    const o = enemy(e.uid);
    play('heal', { rate: 0.7 });
    text(`補血 +${e.n}`, midE(o)[0], headE(o) - 12, '#8df09a', 14, 900, 16);
  },
  glare(e) {
    const [x, y] = midE(enemy(e.uid));
    add(700, k => {
      ctx.globalAlpha = 0.5 * (1 - k);
      ball(x, y - 30, 190 * Math.sqrt(k), '#fff3b0');
    });
    play('shine', { rate: 0.6 });
    text('燈光好亮…', x, y - 60, '#fff3b0', 15, 1200, 12);
  },
  strike(e) {
    const [x, y] = midF(friend(e.uid));
    lightning(x, y);
    play('kanaf');
    flare('210, 220, 255', 0.2, 160);
  },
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
  ult(e) { // 閃耀的大招：一眼就看得出是哪一招
    const u = friend(e.uid);
    const [x, y] = cellFoot(u.cell);
    const { id, name, far } = u.ult;
    const color = PACTS[id]?.color ?? colorOf(id);
    const [R, flat] = [(far ? 1.2 : T.shine.range) * TW, TH / TW];
    const at = e.to.map(enemy).filter(Boolean);
    lookAt(e.uid).cast = now;
    chip(e.uid);
    text(`${name}！`, x, y - 96, '#fff6c4', 24, 1300, 16);
    flare('255, 246, 214', 0.22, 300);
    shake(260, 3);
    ring(x, y - 8, R, '#ffffff', 460, 5, flat);
    ring(x, y - 8, R, color, 640, 11, flat);
    const around = (n, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; return [x + Math.cos(a) * r, y - 8 + Math.sin(a) * r * flat, i]; });
    const sun = big => {
      for (const [a, b, i] of [...around(6, R * 0.45), ...around(12, R * 0.86)]) add(620, k => {
        ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
        blit(ctx, blaze(Math.floor(k * 9 + i), i % 2 === 0), a, b + 8);
      }, big + i * 22);
    };
    const waves = () => {
      play('splash', { rate: 0.65, big: 1.3 });
      for (const wait of [0, 130, 260]) add(620, k => { // 一圈一圈往外推的浪
        ctx.globalAlpha = 1 - k * k;
        const r = R * (0.25 + 0.75 * Math.sqrt(k));
        stroke(oval(x, y - 8, r, flat), '#2f78c4', 13);
        stroke(oval(x, y - 10, r, flat), '#8fdcff', 6);
        for (const [a, b, i] of around(16, r)) ball(a, b - 6 - Math.sin(k * 9 + i) * 4, 5.5 * (1 - k * 0.5), '#ffffff');
      }, wait);
    };
    if (id === 'felis') { // 一隻一隻跳過去抓
      play('slash', { rate: 0.8, big: 1.2 });
      at.forEach((o, i) => {
        const [a, b] = midE(o);
        add(200, k => {
          ctx.globalAlpha = 0.8 * (1 - k);
          stroke(new Path2D(`M${x} ${y - 40}Q${(x + a) / 2} ${Math.min(y, b) - 90} ${a} ${b}`), '#fff6c4', 4);
        }, i * 90);
        add(420, k => {
          ctx.globalAlpha = 1 - k * k;
          for (const d of [-12, 0, 12]) {
            const p = new Path2D(`M${a - 20} ${b + d - 20}Q${a + 16} ${b + d} ${a - 14 + 12 * k} ${b + d + 22}`);
            stroke(p, '#e2873b', 7);
            stroke(p, '#fff6c4', 3.5);
          }
        }, 60 + i * 90);
      });
    } else if (id === 'mycena') {
      play('sprout', { rate: 0.7, big: 1.2 });
      for (const [a, b, i] of around(10, R * 0.7)) add(700, k => {
        ctx.globalAlpha = Math.min(1, (1 - k) * 3);
        ball(a, b - Math.sin(k * Math.PI) * 30, 6, i % 2 ? '#9be06a' : '#fff6dc');
      }, i * 20);
    } else if (id === 'lacerta') { // 金幣撒到每一隻面前
      play('pay', { rate: 0.8, big: 1.2 });
      at.forEach((o, i) => {
        const [a, b] = midE(o);
        for (const d of [-14, 0, 14]) add(560, k => {
          ctx.globalAlpha = Math.min(1, (1 - k) * 4);
          const [p, q] = [x + (a + d - x) * k, y - 40 + (b + 18 - y + 40) * k - Math.sin(k * Math.PI) * 60];
          ball(p, q, 6, '#b06a12');
          ball(p, q, 4.5, '#ffd34d');
        }, i * 40);
      });
    } else if (id === 'saltatrix') { // 一圈火，然後每一隻身上炸開
      play('spell', { rate: 0.6, big: 1.2 });
      sun(0);
      for (const o of at) {
        const [a, b] = midE(o);
        add(480, k => {
          ctx.globalAlpha = Math.min(1, (1 - k) * 2);
          for (let i = 0; i < 6; i++) blit(ctx, blaze(Math.floor(k * 9 + i), i % 2 === 0), a + Math.cos(i * 1.05) * 34 * k, b + 16 + Math.sin(i * 1.05) * 26 * k);
        }, 160);
      }
    } else if (id === 'sepia') { // 墨汁
      play('splash', { rate: 0.5, big: 1.2 });
      for (const [a, b, i] of [...around(5, R * 0.35), ...around(10, R * 0.8)]) add(900, k => {
        ctx.globalAlpha = Math.min(1, (1 - k) * 2) * 0.85;
        ball(a, b - 16, 24 * Math.min(1, k * 5) + (i % 3) * 4, i % 2 ? '#2a1a48' : '#46307a');
      }, i * 16);
    } else if (id === 'lamna') waves();
    else if (id === 'agna') { // 天黑下來，每個夥伴頭上一盞燈
      play('shine', { rate: 0.7, big: 1.2 });
      flare('24, 22, 70', 0.6, 900);
      for (const m of fight.friends) if (!m.down) {
        const [a, b] = cellFoot(m.cell);
        add(1100, k => {
          ctx.globalAlpha = Math.min(1, k * 6, (1 - k) * 3);
          stroke(oval(a, b, 30, 0.34), '#cfe0ff', 4);
          ball(a, b - 92, 9, '#c98a12');
          ball(a, b - 92, 6.5, '#fff6c4');
        });
      }
    } else if (id === 'volta') { // 燈全滅，每一隻劈一下
      play('kanaf', { rate: 0.7, big: 1.2 });
      flare('14, 10, 40', 0.7, 700);
      at.slice(0, 12).forEach((o, i) => setTimeout(() => fight && lightning(...midE(o)), 120 + i * 45));
    } else if (id === 'nemora') {
      play('sprout', { rate: 0.7, big: 1.2 });
      for (const [a, b, i] of [...around(7, R * 0.5), ...around(11, R * 0.88)]) add(900, k => {
        ctx.globalAlpha = Math.min(1, (1 - k) * 3);
        vine(a, b + 6, 52 * Math.min(1, k * 4), i % 2 ? 1 : -1);
      }, i * 18);
    } else if (id === 'serusha') {
      play('spell', { rate: 0.6, big: 1.2 });
      add(900, k => { // 頭上升起一顆太陽
        const r = 26 * Math.min(1, k * 5);
        ctx.globalAlpha = Math.min(1, (1 - k) * 3);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236 + k * 1.4;
          stroke(new Path2D(`M${x + Math.cos(a) * (r + 6)} ${y - 118 + Math.sin(a) * (r + 6)}L${x + Math.cos(a) * (r + 20)} ${y - 118 + Math.sin(a) * (r + 20)}`), '#ffb347', 5);
        }
        ball(x, y - 118, r + 3, '#c2541c');
        ball(x, y - 118, r, '#ffd34d');
        ball(x - 6, y - 124, r * 0.45, '#fff6c4');
      });
      sun(90);
    } else if (id === 'bythos') waves();
    else {
      play('kanaf', { rate: 0.8, big: 1.2 });
      for (const [a, b, i] of [...around(3, R * 0.3), ...around(6, R * 0.8)]) {
        add(800, k => {
          ctx.globalAlpha = Math.min(1, k * 8, (1 - k) * 3) * 0.95;
          ball(a - 15, b - 86, 13, '#4a4f86');
          ball(a + 15, b - 86, 13, '#4a4f86');
          ball(a, b - 92, 17, '#6a72b4');
        });
        if (i % 2) setTimeout(() => fight && lightning(a, b), 140 + i * 60);
      }
    }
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
  fog() { say('霧越來越濃', '敵人越打越痛', '#d8b8ff', 1800); },
  stun() {},
  end() {},
};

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
const whereOf = id => {
  const u = UNITS[id];
  return el('span', `where ${u.spot}`, u.spot === 'road' ? `路上・擋 ${u.block} 隻` : `高台・${farOf(u)}`);
};
function card(id, onClick) {
  const u = UNITS[id];
  const b = button('card', undefined, onClick);
  b.style.setProperty('--c', colorOf(id));
  const side = el('div');
  side.append(el('div', 'n', u.name), whereOf(id), el('div', 'nums2', u.atk ? `攻 ${u.atk}　血 ${u.hp}` : `血 ${u.hp}`));
  const strip = el('div', 'strip'); // 最上面一條：他的盟約。上場就會湊成的，直接寫會怎樣
  const link = linkOf(id);
  strip.append(...(link ? [...u.pacts.map(pactIcon), el('b', '', `上場就${link}`)] : u.pacts.flatMap(p => [pactIcon(p), document.createTextNode(PACTS[p].name)])));
  b.classList.toggle('linked', Boolean(link));
  b.append(strip, face(id), side, el('p', '', u.text(1)));
  return b;
}
// 這個人上場，剛好湊成一種盟約嗎？
function linkOf(id) {
  const now = pactsNow();
  if (onField(run).some(u => u.id === id)) return '';
  const p = UNITS[id].pacts.find(p => needOf(p)[now[p].level] === now[p].count + 1);
  return p ? PACTS[p].go[now[p].level] : '';
}
function hearts(n) {
  put($('hearts'), `♥ ${Math.max(0, n)}`);
  $('hearts').setAttribute('aria-label', `還有 ${n} 顆心`);
}
const unitOf = uid => run.units.find(u => u.uid === uid);

function render() {
  if (!run) return;
  put($('roundno'), `第 ${run.no} 波${run.no > T.waves ? '・無限' : ''}`);
  hearts(run.hearts - (fight?.hearts ?? 0) * (run.phase === 'shop' ? 1 : 0));
  const from = Math.max(0, run.waves.length - T.waves); // 無限模式只留最近幾波
  $('track').replaceChildren(...run.waves.slice(from).map((w, k) => {
    const i = from + k;
    const n = el('i', `${w.boss ? 'boss' : ''}${i < run.no - 1 ? ' done' : i === run.no - 1 ? ' now' : ''}`, w.boss ? '王' : '');
    n.dataset.wave = i + 1;
    if (i >= run.no && i < seenTo(run)) n.classList.add('seen');
    return n;
  }));
  $('perks').replaceChildren(...Object.entries(pactsNow()).filter(([, p]) => p.count).sort((a, b) => b[1].level - a[1].level || b[1].count - a[1].count).map(([id, p]) => {
    const r = PACTS[id];
    const next = needOf(id).find(n => p.count < n);
    const d = el('div', `dark perk${p.level ? ' on' : ''}`);
    d.style.setProperty('--c', r.color);
    d.append(pactIcon(id), el('b', '', r.name), el('i', '', `${p.count}/${next ?? needOf(id).at(-1)}`), el('span', '', `${r.go[Math.max(0, p.level - 1)]}${p.up ? '・加強' : ''}`));
    d.dataset.perk = id;
    return d;
  }));
  renderRelics();
  trickText();
  $('gold').replaceChildren(document.createTextNode(String(run.gold)), el('small', '', '金幣'));
  const shut = run.stop !== 'recruit';
  $('roll').hidden = shut;
  $('station').hidden = !shut;
  if (shut) $('station').replaceChildren(relicIcon(run.stop), document.createTextNode(`回${STOPS[run.stop].name}`));
  $('roll').disabled = run.gold < rollCost(run);
  $('roll').classList.toggle('free', !rollCost(run));
  put($('roll').lastChild, rollCost(run) ? '1 金幣（R）' : '這次免費（R）');
  const price = levelCost(run);
  $('level').hidden = price === null;
  $('level').disabled = run.gold < price;
  $('level').classList.toggle('free', price === 0);
  put($('level').firstChild, `營地升 ${run.level + 1} 級`);
  put($('level').lastChild, price ? `${price} 金幣（E）` : '免費（E）');
  $('gift').hidden = !run.gifts.length;
  const [n, max] = [onField(run).length, fieldMax(run.no)];
  put($('cap'), `上場 ${n}／${max}${has('emptychair') && n < max ? `　空椅子 +${Math.round((max - n) * RELICS.emptychair.n * 100)}%` : ''}`);
  $('cap').className = n < max && onBench(run).length ? 'room' : '';
  $('fight').disabled = !canFight(run);
  $('offers').replaceChildren(...run.offers.map((o, i) => {
    if (!o) return el('div', 'gone');
    const poor = run.gold < T.price;
    const { slot, c, told } = marked(o.id, poor);
    c.dataset.offer = i;
    if (o.kept) c.classList.add('kept');
    if (poor) c.classList.add('poor');
    const cost = el('span', 'cost', String(T.price));
    cost.append(el('span', '', ' 金幣')); // 畫面窄的時候只留數字
    c.append(cost);
    c.setAttribute('aria-label', `買${UNITS[o.id].name}，${T.price} 金幣。${told}${UNITS[o.id].text(1)}`);
    const lock = button(`lock${o.kept ? ' on' : ''}`, o.kept ? '已留著' : '留著', () => {
      keep(run, i);
      render();
    });
    lock.title = '換一批和下一波都會留著';
    slot.append(lock);
    return slot;
  }));
  renderBench();
  renderCells();
  renderLanes();
  hint();
  if (run.phase === 'shop' && !fight && !busy) store();
}
// 一張牌，加上「有 1 個」「升 ★★」「上場就湊成盟約」的提示
function marked(id, poor, onClick) {
  const slot = el('div', 'slot');
  const c = card(id, onClick);
  const [have, twos] = [1, 2].map(n => run.units.filter(u => u.id === id && u.star === n).length);
  const stars = have < 2 ? 0 : twos < 2 ? 2 : 3; // 拿了會升到幾星（兩個 ★★ 在等，就一路升到 ★★★）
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
  const seats = Array.from({ length: T.bench }, (_, i) => {
    const u = onBench(run).find(o => o.seat === i);
    const b = button(`seat${u ? ' full' : ''}${u?.shine ? ' shine' : u && canShine(u) ? ' ready' : ''}${u && u.uid === selected ? ' sel' : ''}`);
    b.dataset.seat = i;
    if (!u) {
      b.setAttribute('aria-label', `待機區第 ${i + 1} 格：空的`);
      return b;
    }
    b.dataset.uid = u.uid;
    b.style.setProperty('--c', colorOf(u.id));
    b.append(face(u.id), el('span', '', u.star > 1 ? '★'.repeat(u.star) : ''), el('em', UNITS[u.id].spot, UNITS[u.id].spot === 'road' ? '路上' : '高台'));
    b.setAttribute('aria-label', `待機區：${UNITS[u.id].name}`);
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
function kindTag(id, elite) {
  const f = FOES[id];
  return el('span', `kind ${elite ? 'elite' : f ? f.kind : 'king'}`, elite ? `菁英・${ELITES[elite].name}` : f ? KINDS[f.kind].name : 'Boss');
}
function renderLanes() {
  $('lanes').replaceChildren(...map.routes.map((lane, r) => {
    const box = el('div', 'dark lane');
    const list = run.wave.groups.filter(g => g.route === r);
    box.append(...list.map(g => {
      const b = button(FOES[g.id] ? '' : 'boss');
      b.dataset.foe = g.id;
      if (g.elite) b.dataset.elite = g.elite;
      b.append(face(g.id, Boolean(g.elite)), document.createTextNode(g.elite ? '' : `×${g.n}`), kindTag(g.id, g.elite));
      b.setAttribute('aria-label', `${g.elite ? '菁英怪' : ''}${foeName(g.id)} ${g.n} 隻`);
      return b;
    }));
    box.hidden = !list.length;
    const row = lane.path[0][1]; // 最上面那排往下長、最下面那排往上長，才不會蓋到別的東西
    box.style.top = `${row === 0 ? 100 : row === ROWS - 1 ? 460 : (TOP + (row + 0.5) * TH - CAM) * UI}px`;
    box.style.transform = `translateY(${row === 0 ? 0 : row === ROWS - 1 ? -100 : -50}%)`;
    return box;
  }));
  $('lanes').hidden = Boolean(fight);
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
  const plus = a => `${a.name}${a.k ? ` ${Math.round(a.k * 100)}%` : ''} +${a.n}`;
  const lit = live ? live.atk - p.atk.now : 0; // 露希歐這一波多亮了多少
  if (p.atk.now) row('攻擊', p.atk.base, p.atk.now + lit, [...p.atk.from.map(plus), ...(lit ? [`越打越亮 +${lit}`] : [])]);
  row('血', p.hp.base, live ? `${Math.max(0, Math.ceil(live.hp))}／${p.hp.now}` : p.hp.now, p.hp.from.map(plus));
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
  change.append(el('b', '', '變閃耀之後'), el('br'), document.createTextNode(`攻 ${a.atk.now} → ${b.atk.now}　血 ${a.hp.now} → ${b.hp.now}`), el('br'), document.createTextNode(`多一個大招「${ult.name}」：${ult.text}`), el('small', '', '出手、被打、時間久了都會集能量，滿了自己放。什麼時候放，你來選'));
  const out = [change];
  if (mine && run.cores) out.push(button('shiny', '用星核變閃耀', () => doShine(u.uid)));
  if (mine && twin) out.push(button('shiny', '兩個三星合成', () => doShine(u.uid, fuse)), el('small', '', '合成不用星核，永久加成加在一起，再送你一個夥伴'));
  if (!mine && canShine(u)) out.push(el('small', 'got-it', '可以變閃耀了：點他一下'));
  else if (!run.cores && !twin) out.push(el('small', '', '要 1 顆星核（第 6 波開始，打贏 Boss 會掉），或再湊一個一樣的三星'));
  return out;
}
// 閃耀的夥伴：大招說明；選起來的時候，可以選什麼時候放、改放哪一招
function ultBox(u, mine) {
  const now = ultOf(u);
  const when = u.when ?? 'full';
  const box = el('div', 'ult');
  box.append(el('div', '', `大招「${now.name}」：${now.text}`));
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
  const live = fight && friend(u.uid);
  const top = el('div');
  top.append(el('strong', '', `${u.shine ? '閃耀' : ''}${d.name}${u.star > 1 ? ` ${'★'.repeat(u.star)}` : ''}`), tagsOf(u.id));
  const road = d.spot === 'road';
  const extra = road ? (blockOf(u.id, run.relics) > d.block ? '（大鐵鍋 +1）' : '') : rangeOf(u.id, run.relics) > d.range ? '（長釣竿：大一圈）' : '';
  const nodes = [top, el('p', '', `「${d.shout}」${d.text(lvOf(u))}${u.forged ? '（強化過）' : ''}`), statBox(live ? live.power : powerOf(u, onField(run), run.no, optOf(run)), live), el('small', '', `${road ? `站路上，一次擋 ${blockOf(u.id, run.relics)} 隻` : `站高台，${farOf(d)}`}${extra}`)];
  if (u.star < 3 && !fight) nodes.push(el('small', '', `三個一樣的升 ${'★'.repeat(u.star + 1)}：${d.text(lvOf(u) + 1)}`));
  if (u.shine) nodes.splice(2, 0, ultBox(u, mine));
  else if (u.star > 2 && !fight) nodes.push(...shinePreview(u, mine));
  if (mine) nodes.push(button('', `賣掉 +${sellPrice(u)} 金幣`, () => doSell(u.uid)));
  tip(nodes, mine);
}
function tipPerk(id) { // 盟約：要誰、湊幾種、有什麼用
  const r = PACTS[id];
  const list = fight ? fight.friends.filter(u => UNITS[u.id]) : onField(run);
  const p = pactsNow()[id];
  const top = el('div');
  top.append(pactIcon(id), el('strong', '', r.name), document.createTextNode(`${REGIONS[id] ? '核心盟約' : '附加盟約'}・${p.count} 種`));
  const who = el('div', 'who');
  who.append(...Object.keys(UNITS).filter(k => UNITS[k].pacts.includes(id) && (run.pool.includes(k) || run.units.some(u => u.id === k))).map(k => {
    const d = el('div', list.some(u => u.id === k) ? 'on' : '');
    d.append(face(k), el('span', '', UNITS[k].name));
    return d;
  }));
  const extra = [p.up && '在盟約站加強過', run.flag === id && '這一波借了一面旗，多算 1 種', run.vow === id && '立約：一直多算 1 種'].filter(Boolean).join('；');
  tip([top, ...needOf(id).map((n, i) => el('p', p.level > i ? 'got-it' : '', `${n} 種不一樣的：${r.text(p.level === i + 1 ? p.n : r.n[i])}`)), extra && el('small', 'got-it', extra), r.note && el('small', '', r.note), who].filter(Boolean));
}
function tipFoe(id, elite) {
  const s = foeStats(id, run.no);
  const f = FOES[id];
  const e = elite ? T.elite : { hp: 1, atk: 1 };
  const top = el('div');
  top.append(el('strong', '', `${elite ? '菁英' : ''}${foeName(id)}`), kindTag(id, elite));
  tip([top, elite && el('p', '', ELITES[elite].text), el('p', '', f ? KINDS[f.kind].text : BOSSES[id].text), el('small', '', `血 ${Math.round(s.hp * e.hp)}${s.atk ? `・攻 ${Math.round(s.atk * e.atk)}` : ''}${s.armor ? `・每一下少痛 ${s.armor}` : ''}${f && !elite ? '' : `・漏掉扣 ${elite ? T.elite.leak : T.bossLeak} 顆心`}`), elite && el('small', 'got-it', `打贏多給 ${T.elite.gold} 金幣、1 霧晶`)].filter(Boolean));
}
function tipRelic(id) {
  const top = el('div');
  top.append(el('strong', '', RELICS[id].name), el('small', '', '寶物，這一輪都有用'));
  tip([top, el('p', '', relicText(id)), fight && el('small', '', `這一波：${RELICS[id].saw(fight.relics[id] ?? 0)}`)].filter(Boolean));
}
function tipLevel() { // 營地升級：會開放誰、什麼時候免費
  const [cost, next] = [levelCost(run), run.level + 1];
  learned.level = next;
  const who = el('div', 'who');
  who.append(...tierOf(run, next).map(id => {
    const d = el('div', 'on');
    d.append(face(id), el('span', '', UNITS[id].name));
    return d;
  }));
  tip([el('strong', '', `營地升到 ${next} 級`), el('p', '', '開放這些夥伴，升星送的也更好'), who, el('small', '', cost ? `現在要 ${cost} 金幣，每過一波便宜 ${cost / (levelDue(run) - run.no)}，第 ${levelDue(run)} 波就免費` : '現在免費'), el('small', '', '先不升也可以：賣的種類少，比較好湊三個一樣的')]);
}
function tipCore() {
  tip([el('strong', '', `星核 ×${run.cores}`), el('p', '', `讓一個三星夥伴變閃耀：攻擊和血 +${T.shine.n * 100}%，還多一個大招。點他就會看到按鈕`)]);
}
function tipWave(no) { // 上面那排波數：偵查過的看得到有什麼怪
  const w = run.waves[no - 1];
  const nodes = [el('strong', '', `第 ${no} 波${w.boss ? `：${BOSSES[w.boss].name}` : ''}`)];
  if (no <= seenTo(run)) nodes.push(stops.foes(w));
  else nodes.push(el('small', '', '還看不到有什麼怪。補給站可以偵查'));
  tip(nodes);
}
function tip(nodes, hold) {
  const box = $('tip');
  box.hidden = !nodes;
  if (!nodes) return;
  box.className = `${hold ? 'hold' : ''}${fight ? ' high' : ''}`;
  box.replaceChildren(...nodes);
  box.classList.toggle('wide', Boolean(box.querySelector('.opts'))); // 大招的選項多，放寬才不會頂到畫面上面
}
function showTip(target) {
  const foe = target?.closest?.('[data-foe]');
  const chipAt = target?.closest?.('[data-chip]');
  const uid = Number(target?.closest?.('[data-uid]')?.dataset.uid ?? 0);
  const offer = target?.closest?.('[data-offer]');
  const relic = target?.closest?.('[data-relic]');
  const perk = target?.closest?.('[data-perk]');
  const [wave, item] = ['wave', 'item'].map(k => target?.closest?.(`[data-${k}]`)?.dataset[k]);
  hover = 0;
  if (wave) return tipWave(Number(wave));
  if (item) return tip([el('strong', '', ITEMS[item].name), el('p', '', ITEMS[item].text), el('small', '', '這一波自己會用掉')]);
  if (target?.closest?.('[data-ore]')) return tip([el('strong', '', `素材 ×${run.ore}`), el('p', '', '在鍛造站用：強化招式、補一張缺的牌')]);
  if (target?.closest?.('#level')) return tipLevel();
  if (target?.closest?.('[data-core]')) return tipCore();
  if (perk) return tipPerk(perk.dataset.perk);
  if (relic) return tipRelic(relic.dataset.relic);
  if (target?.closest?.('#trick')) return tip([el('strong', '', trick()), el('p', '', map.trick.text)]);
  if (foe) {
    learned.foe = true;
    return tipFoe(foe.dataset.foe, foe.dataset.elite);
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
  if (!target?.closest?.('#tip')) tip(null);
}

let warned = 0;
function hint() {
  if (now < warned) return;
  const [n, max] = [onField(run).length, fieldMax(run.no)];
  const say = busy || fight ? '' : fresh ? '換地圖了：夥伴先站到最近的格子，記得調整' : !run.units.length ? '點下面的牌買夥伴，會先放到待機區' : !n ? '把待機區的夥伴拖到地圖上：路上擋怪，高台遠攻' : run.units.some(canShine) ? '點一下三星的夥伴，可以讓他變閃耀' : n < max && onBench(run).length ? `還能再上場 ${max - n} 個` : levelCost(run) === 0 && learned.level !== run.level + 1 ? '營地可以免費升級了：開放新的夥伴' : run.no < 3 && !learned.foe ? '滑鼠指到右邊的怪，看牠有什麼本事' : run.no < 4 && !learned.look ? '滑鼠指到夥伴，會亮出他打得到的地方' : '';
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
  if (!made.length) play('buy');
  render();
  ask();
}
const ask = () => { // 開局和升星之後，還有東西要選的話
  if (run.gifts.length) gift();
  else if (run.vows.length) stops.askVow();
};
function doLevel() {
  if (!canShop()) return;
  if (!run.units.length && levelCost(run) && run.gold - levelCost(run) < T.price) return warn(`先留 ${T.price} 金幣買一個夥伴`);
  if (!levelUp(run)) return;
  const n = tierOf(run, run.level).length;
  play('levelUp', { big: 1 });
  flare('255, 236, 170', 0.3, 400);
  say(`營地 ${run.level} 級`, `開放 ${n} 個新夥伴`, '#ffe27a', 1800);
  tip(null);
  render();
}
function doShine(uid, how = shine) {
  const id = unitOf(uid)?.id;
  const why = how(run, uid);
  if (why) return warn(why);
  const u = unitOf(uid) ?? run.units.find(o => o.id === id && o.shine); // 合成的時候，留下來的是站在場上的那個
  const [x, y] = u.cell == null ? [view.w / 2, 330] : cellFoot(u.cell);
  play('pullSSR', { big: 1.6 });
  flare('255, 255, 255', 0.75, 700);
  shake(420, 3);
  for (let i = 0; i < 5; i++) ring(x, y - 30, 60 + i * 34, `hsl(${i * 72}, 95%, 72%)`, 700 + i * 90, 8, 1);
  for (const wait of [0, 160, 320]) add(760, k => bits(x, y - 40, 130, 26, k, wait === 160 ? '#ffffff' : '#ffe27a', 10), wait);
  say(`閃耀${UNITS[u.id].name}！`, `大招「${ultOf(u).name}」：${ultOf(u).text}`, '#ffd0f6', 3200);
  cheer(bankNow({ add: { shines: 1, fused: how === fuse ? 1 : 0 } }));
  selected = 0;
  tip(null);
  render();
  if (run.gifts.length) setTimeout(() => run?.gifts.length && canShop() && gift(), 900);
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
function cheer(ids) {
  if (!ids.length) return;
  play('pullSR', { big: 0.8 });
  const box = el('div', 'dark toast');
  box.append(...ids.map(id => {
    const d = el('div');
    d.append(relicIcon('medal'), el('b', '', `成就：${home.MEDALS[id].name}`), document.createTextNode(`霧晶 +${home.MEDALS[id].dust}`));
    return d;
  }));
  $('toasts').append(box);
  setTimeout(() => box.remove(), 4200);
}
function doSell(uid) {
  if (!sell(run, uid)) return;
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
  if (e.target.closest('.go, .lock, .tool, .plainbtn, #speed button')) play('click');
  if (fight && e.target.closest('[data-relic], [data-core], [data-perk], [data-chip], #trick')) return showTip(e.target);
  if (!canShop() || e.button) return;
  const o = e.target.closest('[data-offer]');
  const own = e.target.closest('[data-uid]');
  if (o) drag = { offer: Number(o.dataset.offer), id: run.offers[o.dataset.offer].id };
  else if (own) drag = { uid: Number(own.dataset.uid), id: unitOf(Number(own.dataset.uid)).id };
  else {
    if (e.target.closest('[data-foe], [data-relic], [data-core], [data-perk], #trick')) return showTip(e.target); // 手機沒有滑鼠，點一下看說明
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
      put($('sell'), `拖到這裡賣掉 +${sellPrice(unitOf(drag.uid))} 金幣`);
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
$('gift').addEventListener('click', () => gift());
$('level').addEventListener('click', doLevel);
$('fight').addEventListener('click', startFight);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  unlock();
  if (e.code === 'Escape') return under.length ? unlay() : menu();
  const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
  if (!$('sheet').hidden) {
    const c = $('sheet').querySelectorAll('.card, .stop')[n];
    if (c) c.click();
    else if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON') $('sheet').querySelector('.go')?.click();
    return;
  }
  if (e.code === 'KeyR') roll();
  else if (e.code === 'KeyE') doLevel();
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
  fought = { units: run.units.map(u => ({ ...u })), opt: optOf(run) };
  looks = new Map();
  queue.length = 0;
  fight = createFight(run.units, run.wave, run.no, optOf(run));
  acc = 0;
  play('clash');
  for (const g of grown) {
    const u = friend(g.uid);
    lookAt(g.uid).grew = now;
    text(`星光祝福 +${g.atk} 攻 +${g.hp} 血`, midF(u)[0], midF(u)[1] - 44, '#ffe27a', 13, 1500, 14);
    friend(g.by).did.casts++;
  }
  const on = Object.entries(fight.perks).filter(([, p]) => p.level).map(([id, p]) => `${PACTS[id].name}：${PACTS[id].go[p.level - 1]}`);
  if (on.length) say(`第 ${run.no} 波`, on.slice(0, 4).join('　'), '#fff3b0', 2200);
  else say(`第 ${run.no} 波`, '', '#fff3b0', 1200);
  $('shop').classList.add('away');
  $('battle').hidden = false;
  $('hint').hidden = true;
  $('crew').replaceChildren(...fight.friends.filter(u => u.id !== 'sprout').map(u => {
    const c = el('div', `chip${u.shine ? ' shine' : ''}`);
    c.dataset.chip = u.uid;
    c.style.setProperty('--c', colorOf(u.id));
    c.append(face(u.id), el('b'), el('div'), ...(charge(u) === null ? [] : [el('u', 'load')]), ...(u.ult ? [el('u', 'load en')] : []));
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
  return [u.did.ults && `大招${u.ult.name} ${u.did.ults} 次`, u.did.held && `擋了 ${u.did.held} 隻`, n && `${u.d.shout} ${n} 次`, extra && `多打 ${extra}`, guard && `替人擋 ${guard} 傷害`, heal && `補 ${heal} 血`].filter(Boolean).join('，') || (u.did.dmg ? '' : '沒碰到怪，換個位置吧');
};
function crew() {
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
  if (!fight.ended) {
    acc += (dt / 1000) * set.speed;
    while (acc >= DT && !fight.ended) {
      acc -= DT;
      step(fight);
      for (const e of fight.events.splice(0)) ON[e.t](e);
    }
    if (fight.ended) {
      for (const q of queue.splice(0)) q.fn();
      endAt = now + (debug ? 0 : 900);
    }
    crew();
    relicCounts();
    trickText();
  }
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].at <= now) queue.splice(i, 1)[0].fn();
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
    row.style.setProperty('--c', colorOf(u.id));
    const wide = el('u');
    wide.style.width = `${(u.did.dmg / most) * 100}%`;
    const line = el('i');
    line.style.fontStyle = 'normal';
    line.append(document.createTextNode(`傷害 ${Math.round(u.did.dmg)}`), wide);
    row.append(face(u.id), el('b', '', `${UNITS[u.id].name}${u.star > 1 ? '★'.repeat(u.star) : ''}`), line, el('span', '', doneText(u)));
    box.append(row);
  }
  return box;
}
function relicReport(f) { // 每個寶物這一波幫了什麼
  const pacts = Object.entries(f.aid).filter(([, n]) => n > 0);
  const many = Object.keys(f.relics).length + pacts.length;
  if (!many && !f.burned) return null;
  const box = el('div', `got dark${many > 6 ? ' many' : ''}`);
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
function planPicture(units) { // 小地圖：同一隊怎麼站會更好
  const c = document.createElement('canvas');
  const [w, h, s] = [40, 32, 2];
  c.width = COLS * w * s;
  c.height = ROWS * h * s;
  c.className = 'plan';
  c.style.width = `${COLS * w}px`;
  const g = c.getContext('2d');
  g.scale(s, s);
  const p = PAINT[map.id];
  g.fillStyle = '#2a1c48';
  g.fillRect(0, 0, COLS * w, ROWS * h);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = map.rows[y][x];
    if (ch === '.') continue;
    const gap = ch === 'H' ? 1 : 0;
    g.fillStyle = { H: p.side, '~': '#b57f3c', '#': '#8f5a34' }[ch] ?? p.path;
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
function endFight() {
  if (!fight) return;
  endAt = 0;
  const f = fight;
  const no = run.no;
  const wave = run.wave;
  const { earn, core, dust, elites } = finish(run, f);
  run.dust += dust;
  const alive = run.phase !== 'lost';
  if (!paid) cheer(bankNow({ dust, no, same: Math.max(...Object.keys(REGIONS).map(id => f.perks[id].count)), add: { waves: alive ? 1 : 0, bosses: alive && wave.boss ? 1 : 0, elites, perfect: f.leaks ? 0 : 1, wins: run.phase === 'won' ? 1 : 0 } }));
  paid = true;
  if (alive) store(snap);
  else drop();
  bars();
  $('battle').hidden = true;
  tip(null);
  hearts(run.hearts);
  if (run.phase !== 'result') return finale(f);
  const go = run.treasure ? button('go', '打開 Boss 的寶箱', treasure) : stops.choose();
  const money = el('div', 'loot-line');
  const got = (icon, str, cls) => {
    const d = el('span', cls);
    d.append(...(icon ? [relicIcon(icon)] : []), document.createTextNode(str));
    return d;
  };
  money.append(got('', `下一波 +${T.gold} 金幣${earn ? `，另外多賺 ${earn}${elites ? '（打贏菁英怪）' : ''}` : ''}`), got('dust', `霧晶 +${dust}`), ...(core ? [got('core', run.units.some(canShine) ? '星核 +1：三星的夥伴可以變閃耀了' : '星核 +1：有三星的夥伴就能變閃耀', 'core')] : []));
  if (earn) play('pay');
  if (!f.leaks) {
    play('levelUp', { big: 1 });
    return open(true, el('h1', '', '全部擋住了！'), report(f), relicReport(f), money, go);
  }
  const best = betterPlan(fought.units, wave, no, { ...fought.opt, tries: 140 });
  const better = best.hearts < f.hearts;
  open(true, el('h1', '', `漏掉 ${f.leaks} 隻，扣 ${f.hearts} 顆心`), el('p', '', better ? `同一隊換位置，${best.hearts ? `只會扣 ${best.hearts} 顆` : '就能全部擋住'}（粉紅框是換過的）` : '這隊換位置也擋不住更多，去湊更強的夥伴吧'), better ? pair(planPicture(best.units), report(f)) : report(f), relicReport(f), money, go);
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
  if (mapAt(run.no) !== map) {
    map = mapAt(run.no);
    fresh = true;
    if (map.trick) return render(), arrive();
  }
  render();
  stops.visit(true);
}
function arrive() { // 換地圖：下面說明機關，上面直接看得到新地圖
  open(false, el('h1', '', `到了${map.name}：${map.trick.name}`), el('p', '', map.trick.text), button('go', '知道了', () => {
    sheet.hidden = true;
    hint();
    stops.visit(true);
  }));
  sheet.className = 'low';
}
function fits(id) { // 這個寶物跟現在的隊伍合不合
  const f = onField(run);
  const roads = f.filter(u => UNITS[u.id].spot === 'road').length;
  const twins = new Set(run.units.filter(u => run.units.some(o => o !== u && o.id === u.id)).map(u => u.id)).size;
  return {
    leakcloud: `場上 ${f.filter(u => SOAKS.includes(u.id)).length} 個夥伴會淋濕怪`,
    emptychair: `下一波最多上場 ${fieldMax(run.no + 1)} 個，現在 ${f.length} 個`,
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
  }[id] ?? '什麼隊伍都用得上';
}
function treasure() {
  change(c => home.meet(c, run.treasure));
  const row = el('div', 'row');
  for (const id of run.treasure) {
    const b = button('card loot', undefined, () => {
      if (!takeRelic(run, id)) return;
      play('pullSR', { big: 1 });
      stops.ask();
    });
    b.append(relicIcon(id), el('div', 'n', RELICS[id].name), el('p', '', relicText(id)), el('small', '', fits(id)));
    row.append(b);
  }
  play('shine', { big: 0.8 });
  open(true, el('h1', '', 'Boss 留下的寶物，選一個'), el('p', '', '效果一直到這一輪結束'), row);
}
// 這一輪的紀錄：戰績頁和結算都用這一份
const entry = () => ({
  key: run.key, at: Date.now(), no: run.no, won: run.phase === 'won' || run.no > T.waves, min: Math.floor((now - run.began) / 60000), level: run.level,
  team: onField(run).map(u => ({ id: u.id, star: u.star, shine: Boolean(u.shine) })), perks: Object.entries(pactsNow()).filter(([, p]) => p.level).map(([id]) => id), relics: [...run.relics],
});
function growth() { // 這一輪主要的成長：升星、閃耀、永久加成最多的人
  const names = run.units.filter(u => u.shine).map(u => `閃耀${UNITS[u.id].name}`);
  const top = run.units.filter(u => u.dAtk || u.dHp).sort((a, b) => b.dAtk * 4 + b.dHp - a.dAtk * 4 - a.dHp)[0];
  return [run.stats.stars && `升星 ${run.stats.stars} 次`, ...names, top && `${UNITS[top.id].name}永久 +${top.dAtk} 攻 +${top.dHp} 血`, `營地 ${run.level} 級`].filter(Boolean);
}
function finale(f) {
  banner = null;
  const won = run.phase === 'won';
  if (won) play('pullSSR', { big: 2.5 });
  else play('leak', { rate: 0.7, big: 1.5 });
  const old = Math.max(0, ...saved.log.filter(e => e.key !== run.key).map(e => e.no));
  change(c => {
    home.logRun(c, entry());
    return true;
  });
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
  if (run.relics.length) line('寶物', run.relics.map(id => {
    const i = relicIcon(id);
    i.title = RELICS[id].name;
    return i;
  }));
  const again = button(won ? 'plainbtn' : 'go', '再來一輪', start);
  const on = won && button('go', '繼續守下去', () => {
    if (goOn(run)) run.treasure ? treasure() : stops.ask();
  });
  const title = won ? '黑霧全散了！' : run.no > T.waves ? `守到第 ${run.no} 波！` : '營地被霧蓋住了';
  const foot = el('div', 'row');
  foot.append(...[on, again, campButton(), button('plainbtn', '回主頁', goHome)].filter(Boolean));
  open(false, el('h1', '', title), won && el('p', '', '同一隊可以繼續守：四張地圖輪流來，怪一波比一波強，每三波一隻 Boss。看你能守到第幾波'), nums, sum, report(f), foot);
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
  open(true, el('h1', '', run.stats.stars || run.stats.fused ? '選一個夥伴送你' : '老朋友來了！選一個跟你走'), row, canTake(run, run.gifts[0][0]) ? null : button('plainbtn', '待機區滿了，等一下再領', () => { sheet.hidden = true; }));
}

const WAR = { nemora: 'fight-1', serusha: 'fight-2', bythos: 'fight-3', shamayim: 'fight-2' }; // 沒有 Boss 的那幾波放的曲子
function clean() { // 換一輪之前，上一輪的字和特效不要留著
  drag?.ghost?.remove();
  drag = null;
  under.length = 0;
  fight = fought = null;
  busy = paid = false;
  endAt = selected = hover = 0;
  fx.length = texts.length = nums.length = queue.length = 0;
  banner = null;
  looks = new Map();
  fresh = false;
  sheet.hidden = true;
  tip(null);
  $('shop').classList.remove('away');
  $('battle').hidden = $('sell').hidden = true;
}
function start() {
  readCamp();
  clean();
  run = Object.assign(createRun(dice(Math.floor(Math.random() * 2 ** 32)), home.loadout(saved)), { began: now, dust: 0, key: Date.now() });
  learned = {};
  map = mapAt(1);
  cheer(bankNow({ add: { runs: 1 } }));
  bars();
  render();
  ask();
}
function resume(s) { // 接著上次的玩；打到一半的那一波，從頭重打
  readCamp();
  clean();
  run = Object.assign(s.run, { began: now - s.ms });
  learned = { foe: true, look: true };
  map = mapAt(run.no);
  bars();
  render();
  if (!s.fighting) return ask();
  paid = s.paid;
  startFight();
  if (paid) skip(); // 已經打完、看過結果：直接回到結果
}
function goHome() {
  clean();
  run = null;
  map = MAPS[0];
  title();
}
function giveUp() {
  change(c => {
    home.logRun(c, entry());
    return true;
  });
  drop();
  goHome();
}

// 營地：天賦和商店 ------------------------------------------------------------

function campButton() { // 結算畫面用；從營地回來時數字會更新
  const b = button('plainbtn tocamp', undefined, () => openCamp(fresh));
  const fresh = () => {
    readCamp();
    b.replaceChildren(relicIcon('dust'), document.createTextNode(`營地：天賦和商店（霧晶 ${saved.dust}）`));
    b.classList.toggle('free', home.canSpend(saved));
  };
  fresh();
  return b;
}
function openCamp(back) {
  const act = (fn, name) => {
    if (!change(fn)) return play('no');
    play(name, { big: 1 });
    show();
  };
  const priced = (cost, word, fn, key) => { // 買的按鈕：買不起就說還差多少（帳篷的按鈕窄，只寫價錢）
    const b = button('price', saved.dust < cost && !word ? `${cost} 霧晶` : saved.dust < cost ? `${cost} 霧晶（還差 ${cost - saved.dust}）` : `${word || '買'}　${cost} 霧晶`, () => act(fn, 'pullSR'));
    b.disabled = saved.dust < cost;
    b.dataset.key = key;
    return b;
  };
  function show() {
    const key = document.activeElement?.dataset?.key;
    const head = pages.head('營地', '每守住一波 +1，打贏 Boss 再 +2、菁英怪再 +1。這裡只多給選擇，不會讓夥伴變強');
    const perks = el('section', 'dark');
    perks.append(el('h2', '', '天賦'), el('small', saved.back ? 'got-it' : '', saved.back ? `天賦改成三條路線了，以前花的 ${saved.back} 霧晶全部退給你，重新選吧` : '一條路線帶一個，隨時可以換，下一輪開始有用'));
    home.TREE.forEach((r, i) => { // 從左到右開，開過的都能選
      const deep = home.depth(saved, i);
      const top = el('div', 'row-top');
      top.style.setProperty('--c', r.color);
      const name = el('b', '', r.name);
      name.append(el('small', '', r.text));
      top.append(name);
      if (deep) {
        const back = r.nodes.slice(0, deep).reduce((n, _, k) => n + home.costOf(k), 0);
        const b = button('undo', `重來（退 ${back} 霧晶）`, () => act(c => home.resetPath(c, i), 'place'));
        b.dataset.key = `undo${i}`;
        top.append(b);
      }
      const line = el('div', 'tree');
      line.style.setProperty('--c', r.color);
      line.append(...r.nodes.map((id, n) => {
        const [mine, on] = [n < deep, saved.on.includes(id)];
        const d = el('div', `talent${on ? ' on' : mine ? ' mine' : ''}`);
        d.append(relicIcon(id), el('b', '', home.TALENTS[id].name), el('p', '', home.TALENTS[id].text));
        let foot = el('span', 'have-it', on ? '帶著' : `先開左邊（${home.costOf(n)} 霧晶）`);
        if (mine && !on) {
          foot = button('price', '改帶這個', () => act(c => home.choose(c, id), 'place'));
          foot.dataset.key = id;
        } else if (n === deep) foot = priced(home.costOf(n), '打開', c => home.openNode(c, i), `node${i}`);
        d.append(foot);
        return d;
      }));
      perks.append(top, line);
    });
    const shop = el('section', 'dark');
    shop.append(el('h2', '', '商店'), el('small', '', '買過的寶物，之後會出現在 Boss 的寶箱裡'));
    const goods = el('div', 'goods');
    goods.append(...home.GOODS.map(id => {
      const have = saved.goods.includes(id);
      const d = el('div', `good${have ? ' have' : ''}`);
      const words = el('div');
      words.append(el('b', '', RELICS[id].name), el('p', '', relicText(id)));
      d.append(relicIcon(id), words, have ? el('span', 'have-it', '買過了') : priced(RELICS[id].cost, '買', c => home.buyGood(c, id), id));
      return d;
    }));
    const tents = el('div', 'tents');
    tents.append(...Object.entries(home.TENTS).map(([id, t]) => {
      const d = el('div', `good${saved.tent === id ? ' have' : ''}`);
      const c = document.createElement('canvas');
      c.width = 76;
      c.height = 70;
      tentOn(c.getContext('2d'), 38, 66, id);
      let b = el('span', 'have-it', '用著');
      if (saved.tent !== id) {
        const own = saved.tents.includes(id);
        b = own ? button('price', '換上', () => act(x => home.buyTent(x, id), 'place')) : priced(t.cost, '', x => home.buyTent(x, id), id);
        b.dataset.key = id;
      }
      d.append(c, el('b', '', t.name), b);
      return d;
    }));
    shop.append(goods, el('h3', '', '帳篷顏色'), tents);
    const two = el('div', 'camp');
    two.append(perks, shop);
    pages.page(head, two);
    if (key) sheet.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
  }
  lay(show, back);
}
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
  $('menu').hidden = !run || under.length > 0 || run.phase === 'lost';
}
const stops = makeStops({ el, button, face, relicIcon, play, open, sheet, next, settle, render, get run() { return run; } });
const pages = makePages({ el, button, face, relicIcon, tagsOf, pactTag, whereOf, kindTag, relicText, play, open, lay, unlay, change, cheer, sheet, drawFriend: picture, get saved() { return saved; }, get level() { return run ? run.level : 1; } });
function picture(id, w = 150, h = 130) { // 夥伴大一點的全身圖
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(16, 10, 34, .4)';
  g.fill(oval(w / 2, h - 10, 24, 0.28));
  drawHero(g, { id, x: w / 2, y: h - 10 });
  return c;
}
function switches() { // 音樂、音效、打架速度
  const box = el('div', 'row switches');
  for (const [k, name] of [['music', '音樂'], ['sound', '音效']]) {
    const b = button('dark tool', '', () => {
      setTo({ [k]: !set[k] });
      show();
      play('click');
    });
    const show = () => { put(b, `${name}：${set[k] ? '開' : '關'}`); b.setAttribute('aria-pressed', String(set[k])); };
    show();
    box.append(b);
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
      button('big', '圖鑑和名單', () => pages.book()),
      button('big', '怎麼玩', () => pages.how()),
      button('big', '存檔並回主頁', goHome),
      button('big danger', '放棄這一輪', () => sure('要放棄這一輪嗎？', [`第 ${run.no} 波的進度會清掉，不能再接著玩。`, `已經拿到的 ${run.dust} 霧晶會留著，戰績也會記下來。`], '放棄這一輪', giveUp)),
    );
    const where = fight && !fight.ended ? '這一波還沒打完：現在離開，回來會從頭重打這一波，結果一樣。' : fight ? '這一波的結果存好了：現在離開，回來會從這裡接著玩。' : `每買一樣東西就會自動存檔：現在離開，下次從第 ${run.no} 波接著玩。`;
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
  const bring = home.loadout(saved).talents.map(id => home.TALENTS[id].name).join('、');
  const fresh = `撐過 ${T.waves} 波就通關，還能繼續守${bring ? `・帶著${bring}` : ''}`;
  side.append(el('div', 'logo', '驅霧小隊'), el('p', '', '收夥伴，擺好位置，守住營地'));
  if (s) side.append(main('go main', '繼續旅程', `${mapAt(s.run.no).name}・第 ${s.run.no} 波・${s.run.hearts} 顆心${s.fighting && !s.paid ? '・打到一半' : ''}`, () => resume(s)));
  side.append(main(s ? 'big main' : 'go main', '開始新旅程', fresh, () => (s ? sure('要重新開始嗎？', [`打到第 ${s.run.no} 波的那一輪會清掉，不能再接著玩。`], '清掉，重新開始', start) : start())));
  const grid = el('div', 'homegrid');
  const tile = (icon, name, small, act, hot) => {
    const b = button(`big tile${hot ? ' free' : ''}`, undefined, act);
    const words = el('span');
    words.append(el('b', '', name), el('small', '', small));
    b.append(relicIcon(icon), words);
    grid.append(b);
  };
  tile('ticket', '招募', saved.pulls ? `新夥伴 ${saved.friends.length}／${NEW.length}` : '第一次免費', () => pages.recruit(), saved.friends.length < NEW.length && saved.dust >= home.pullCost(saved));
  tile('book', '圖鑑和名單', '挑誰跟你上路', () => pages.book());
  tile('market', '營地', '天賦和商店', () => openCamp(), home.canSpend(saved));
  tile('medal', '戰績和成就', saved.total.best ? `最遠第 ${saved.total.best} 波` : '還沒有紀錄', () => pages.records());
  tile('sign', '怎麼玩', '七格看懂', () => pages.how());
  tile('gear', '設定', '音樂、音效、速度', () => lay(() => pages.page(pages.head('設定'), switches(), el('p', '', '進度存在這個瀏覽器裡。清掉瀏覽資料、換瀏覽器或用無痕模式，就會看不到。'))));
  side.append(grid);
  const purse = el('div', 'dark purse');
  purse.append(relicIcon('dust'), el('b', '', String(saved.dust)), document.createTextNode('霧晶'));
  side.append(purse);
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
  view = { w, z, css, key };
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
function draw() {
  const t = now / 1000;
  const to = run && !fight ? CAM : 0;
  camY += (to - camY) * (calm ? 1 : 0.14);
  if (Math.abs(to - camY) < 0.5) camY = to;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(board(map.id), 0, -Math.round(camY));
  if (run?.wave.boss) {
    ctx.fillStyle = 'rgba(30, 6, 50, .22)';
    ctx.fillRect(0, 0, view.w, H);
  }
  ctx.setTransform(1, 0, 0, 1, 0, -Math.round(camY));
  later.length = 0;
  TRICKS[trick()]?.(calm ? 0 : t);
  if (run && !fight) arrows(t);
  // 亮出打得到的格子；拖著的時候亮出能放的格子
  if (run && !fight) {
    const d = drag?.moved ? drag : null;
    if (d) for (let c = 0; c < COLS * ROWS; c++) if (spot(c) === UNITS[d.id].spot) shade(c, 'rgba(255, 211, 77, .28)', c === d.over ? '#ffffff' : '#ffd34d');
    const u = d ? null : unitOf(selected || hover);
    const at = d ? (spot(d.over ?? -1) === UNITS[d.id].spot ? d.over : null) : u?.cell;
    if (at != null) {
      for (const c of reach(at, rangeOf(d?.id ?? u.id, run.relics))) if (onPath(...xy(c))) shade(c, 'rgba(255, 90, 140, .42)', '#ff5a8c');
      if (u) shade(at, 'rgba(255, 255, 255, .35)', '#ffffff');
    }
  } else if (fight && hover && friend(hover)) for (const c of reach(friend(hover).cell, friend(hover).d.range)) if (onPath(...xy(c))) shade(c, 'rgba(255, 90, 140, .3)', '#ff5a8c');
  const list = [{ y: footOf(0, 2)[1], draw: () => camp(t) }];
  if (fight) {
    for (const u of fight.friends) {
      const [x, y] = cellFoot(u.cell);
      list.push({ y: y + (spot(u.cell) === 'high' ? RISE : 0), draw: () => drawFriend(u, t, x, y, { hp: u.hp / u.max }) });
    }
    for (const o of fight.foes) list.push({ y: footOf(o.x, o.y)[1] + 0.5, draw: () => drawEnemy(o, t) });
  } else if (run) for (const u of onField(run)) {
    const [x, y] = cellFoot(u.cell);
    list.push({ y, draw: () => drawFriend(u, t, x, y, { dim: drag?.moved && drag.uid === u.uid ? 0.3 : 1, crown: has('crown') && topUnit(onField(run)) === u, fast: has('sleepbag') && isTwin(u, onField(run)) }) });
  }
  if (!run) for (const u of resting()) {
    const [x, y] = cellFoot(u.cell);
    list.push({ y, draw: () => drawFriend(u, t, x, y) });
  }
  mist(t);
  if (run) for (const u of fight ? fight.friends : onField(run)) if (u.shine && !u.down) glory(...cellFoot(u.cell), calm ? 0 : t + u.uid, colorOf(u.id)); // 先畫光再畫人，才不會蓋到旁邊的夥伴
  for (const x of list.sort((a, b) => a.y - b.y)) x.draw();
  if (run) fires(calm ? 0 : t);
  if (fight) for (const b of fight.bees) {
    const [x, y] = footOf(b.x, b.y);
    blit(ctx, bee(), x + Math.sin(t * 9 + b.by.uid + fight.bees.indexOf(b)) * 5, y - 40 + Math.cos(t * 7 + fight.bees.indexOf(b) * 2) * 4 - (b.to?.fly ? FLY : 0), b.to && b.to.x < b.x);
  }
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    if (now < f.t0) continue;
    const k = (now - f.t0) / f.dur;
    if (k >= 1) {
      fx.splice(i, 1);
      continue;
    }
    ctx.save();
    f.draw(k);
    ctx.restore();
  }
  drawNums();
  const j = !calm && now < shakeUntil ? shakeSize * view.z : 0;
  out.drawImage(low, Math.round(rnd(-j, j)), Math.round(rnd(-j, j)), canvas.width, canvas.height);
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
    label(m.str, Math.max(half, Math.min(view.w - half, m.x)), m.y - camY - m.rise * Math.sqrt(k), m.color, m.size * (k < 0.12 ? 1.4 - k * 3.3 : 1));
  }
  if (banner) {
    const k = (now - banner.t0) / banner.dur;
    if (k >= 1) banner = null;
    else {
      out.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : Math.min(1, k * 12);
      const y = fight ? 82 : 116; // 買東西時讓開上面的提示
      label(banner.title, view.w / 2, y, banner.color, 34 * (k < 0.08 ? 1.4 - k * 5 : 1));
      if (banner.sub) label(banner.sub, view.w / 2, y + 26, '#ffffff', 16);
    }
  }
  out.globalAlpha = 1;
  if (flash) {
    const k = (now - flash.t0) / flash.dur;
    if (k >= 1 || calm) flash = null;
    else {
      out.fillStyle = `rgba(${flash.color}, ${flash.a * (1 - k)})`;
      out.fillRect(0, 0, canvas.width, canvas.height);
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
  const war = run && (run.wave.boss ? `boss-${run.wave.boss}` : WAR[map.id]);
  if (fight && !fight.ended) song(war);
  else song(`town-${map.id}`, war);
  draw();
}
let last = performance.now();
function frame(at) {
  requestAnimationFrame(frame);
  tick(Math.min(100, at - last));
  last = at;
}
turn(set);
put($('fast'), `速度 ×${set.speed}`);
document.addEventListener('visibilitychange', () => sleep(document.hidden));
if (debug) globalThis.trial = { peek, next, treasure, get map() { return map; }, set map(m) { map = m; }, get run() { return run; }, get fight() { return fight; }, tick, start, render, startFight, skip, menu, goHome, resume, kept };

fit();
title();
requestAnimationFrame(frame);
// 趁看說明的時候先把圖產生好，玩的時候才不會頓
const jobs = (function* () {
  for (const m of MAPS) yield board(m.id);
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
