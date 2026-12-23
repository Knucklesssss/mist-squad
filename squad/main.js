// 排陣試玩版的畫面、操作和聲音。規則在 sim.js。用完就丟：不存檔，不碰正式版的存檔。
import { BOSSES, REGIONS, SIZE, T, UNITS, betterOrder, bonuses, buy, createRun, fight, isBossId, keep, move, nameOf, nextRound, regionOf, reroll, sell, sellPrice, starOf, takeGift, textOf } from './sim.js';
import { playMusic, setAudio, sfx, sleepAudio, unlockAudio } from './js/audio.js';
import { CHAR_IDS, MONSTER_IDS, foeBox, isBoss } from './js/art/index.js';
import { backdrop, drawFoe, drawHero, warm } from './js/render/figure.js';
import { button, el, put } from './js/ui/dom.js';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
const out = canvas.getContext('2d');
const low = document.createElement('canvas');
const ctx = low.getContext('2d'); // 戰場：一格一個像素，最後整張放大
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = 'system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif';
const H = 360;
const DEEP = 411; // 背景比畫面高一點：買東西時鏡頭往下移，讓出商店的位置
const LINE = 246; // 大家站的那條線
const debug = new URLSearchParams(location.search).has('debug');

let run = null;
let now = 0;
let view = { w: 640, z: 2, css: 2 };
let camY = DEEP - H;
let show = null; // 打架時畫面上的兩隊；買東西時是 null，直接照 run.team 畫
let film = null; // 正在播的戰鬥
let speed = 1;
let shakeUntil = 0;
let shakeSize = 0;
let flash = null;
let banner = null;
let busy = false;
const fx = [];
const texts = [];
const heard = {};
const pops = new WeakMap(); // 隊員 → 剛放下來／剛升星的時間
const rnd = (a, b) => a + Math.random() * (b - a);
const hero = id => CHAR_IDS.includes(id);

// 小工具 ----------------------------------------------------------------

function play(name, quiet, gap = 70) {
  if (now - (heard[name] ?? -1e9) < gap) return;
  heard[name] = now;
  sfx(name, quiet);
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

// 位置 ------------------------------------------------------------------

const gap = () => Math.min(66, (view.w / 2 - 82) / 4);
// 一排人的 x：0 是最前面，靠近中間。Boss 比較寬
function rowX(side, ids) {
  let d = 36;
  return ids.map((id, i) => {
    const wide = u => (u && isBossId(u) ? 1.75 : 1);
    d += i ? (gap() * (wide(ids[i - 1]) + wide(id))) / 2 : (gap() * (wide(id) - 1)) / 2;
    return view.w / 2 + (side ? d : -d);
  });
}
const lookOf = (id, star) => (id === 'sprout' ? { size: 0.75 } : isBoss(id) || star < 2 ? {} : star === 2 ? { size: 1.25 } : { size: 1.25, king: true });
const spriteOf = id => (id === 'sprout' ? 'mossball' : id);
const topOf = (id, star) => (hero(id) ? 82 : foeBox(spriteOf(id), lookOf(id, star)).top);

// 播戰鬥 ----------------------------------------------------------------

// 把 log 排成時間表：招式一個接一個，同一招打到很多人就一起發生
function direct(log) {
  const list = [];
  let cur = 0;
  let until = 0;
  let mode = 'cast';
  let from = null;
  let n = 0;
  const at = (t, fn) => list.push({ t, fn });
  const sync = () => (cur = Math.max(cur, until));
  const effect = (e, fly) => { // 招式的效果：先飛過去，到了才發生
    const t = cur + n++ * 45;
    const who = from;
    if (mode === 'cast' && fly) at(t, () => fly(who, e.uid));
    const hit = t + (mode === 'cast' && fly ? 190 : 0);
    at(hit, () => APPLY[e.t](e, who));
    until = Math.max(until, hit + 260);
  };
  for (const e of log) {
    if (e.t === 'start') {
      at(0, () => {
        show = { units: new Map(), sides: e.sides.map(s => s.map(u => u.uid)) };
        e.sides.forEach((s, side) => {
          const xs = rowX(side, s.map(u => u.id));
          s.forEach((u, i) => show.units.set(u.uid, { ...u, x: xs[i], y: LINE, born: -1e9 }));
        });
      });
      until = 650;
    } else if (e.t === 'cast') {
      sync();
      mode = 'cast';
      from = e.uid;
      n = 0;
      at(cur, () => hop(e.uid));
      cur += 150;
      until = Math.max(until, cur + 60);
    } else if (e.t === 'clash') {
      sync();
      mode = 'clash';
      from = null;
      n = 0;
      at(cur, () => { for (const id of [e.a, e.b]) if (unitOf(id)) unitOf(id).lunge = now; });
      cur += 230;
      at(cur, () => ram(e));
      until = cur + 380;
    } else if (e.t === 'perk') {
      sync();
      mode = 'perk';
      from = null;
      n = 0;
      at(cur, () => text(REGIONS[e.id].name, view.w / 2 + (e.side ? 130 : -130), LINE - 104, REGIONS[e.id].color, 16, 1000, 12));
      cur += 240;
      until = cur + 200;
    } else if (e.t === 'faint') {
      sync();
      at(cur, () => faint(e.uid));
      until = cur + 190;
      mode = 'after';
      n = 0;
    } else if (e.t === 'summon') {
      sync();
      at(cur, () => summon(e));
      until = cur + 260;
    } else if (e.t === 'fog') {
      sync();
      mode = 'perk';
      n = 0;
      at(cur, () => text('霧越來越濃，大家越打越痛', view.w / 2, LINE - 120, '#d8b8ff', 13, 1300, 8));
    } else if (e.t === 'pull') {
      at(cur + 100, () => pull(e.uid));
      until = Math.max(until, cur + 620);
    } else if (e.t === 'eat') {
      at(cur, () => eat(e));
      until = Math.max(until, cur + 420);
    } else if (e.t === 'end') {
      sync();
      at(cur + 500, () => {});
    } else effect(e, e.t === 'dmg' ? FLY[e.how] : FLY[e.t]);
  }
  return list.sort((a, b) => a.t - b.t);
}

const unitOf = uid => show?.units.get(uid);
const mid = u => u.y - topOf(u.id, u.star) * 0.5;
const head = u => u.y - topOf(u.id, u.star);
const hop = uid => {
  const u = unitOf(uid);
  if (!u) return;
  u.cast = now;
  ring(u.x, u.y, 30, REGIONS[regionOf(u.id)]?.color ?? '#ff7ab8', 360, 4);
};
function throwing(who, to, dur, arc, draw) {
  const [a, b] = [unitOf(who), unitOf(to)];
  if (!a || !b) return;
  const [x0, y0] = [a.x, mid(a)];
  add(dur, k => draw(x0 + (b.x - x0) * k, y0 + (mid(b) - y0) * k - Math.sin(k * Math.PI) * arc, k, b.x > x0 ? 1 : -1));
}
const FLY = {
  wet: (a, b) => throwing(a, b, 190, 40, (x, y) => cloud(x, y, 0.8)),
  shield: (a, b) => throwing(a, b, 190, 24, (x, y) => cloud(x, y)),
  buff: (a, b) => throwing(a, b, 190, 34, (x, y, k) => bits(x, y, 7, 5, 0.3, '#ffe27a', 5)),
  heal: (a, b) => throwing(a, b, 190, 26, (x, y) => ball(x, y, 4, '#a8ffc0')),
  thorn: (a, b) => throwing(a, b, 190, 6, (x, y, k, d) => stroke(new Path2D(`M${x - 7 * d} ${y}h${14 * d}`), '#dff2a0', 3)),
  arrow: (a, b) => throwing(a, b, 190, 30, (x, y, k, d) => {
    stroke(new Path2D(`M${x - 14 * d} ${y}h${26 * d}`), '#6a4408', 5);
    stroke(new Path2D(`M${x - 14 * d} ${y}h${26 * d}`), '#c8f04a', 2.4);
  }),
  claw: (a, b) => throwing(a, b, 190, 16, (x, y) => ball(x, y, 5, '#ffb0c8')),
  burst: null,
  bolt: null,
};
const HOW = {
  bolt(u) {
    lightning(u.x, mid(u));
    play('kanaf', true, 120);
    flare('210, 235, 255', 0.14, 120);
  },
  claw(u) {
    play('felis', true, 100);
    const [x, y] = [u.x, mid(u)];
    add(200, k => {
      ctx.globalAlpha = 1 - k * k;
      for (const d of [-9, 0, 9]) {
        const p = new Path2D(`M${x - 13} ${y + d - 13}Q${x + 12} ${y + d} ${x - 10 + 8 * k} ${y + d + 15}`);
        stroke(p, '#e2873b', 5);
        stroke(p, '#fff6c4', 2.4);
      }
    });
  },
  burst: () => play('crit', true, 100),
  arrow: () => play('sagitta', true, 120),
};

// log 裡的每一種事 → 改數字、放特效
const APPLY = {
  dmg(e) {
    const u = unitOf(e.uid);
    if (!u) return;
    u.hp = e.hp;
    u.hit = now;
    HOW[e.how]?.(u);
    const big = e.n >= 15;
    text(`-${e.n}`, u.x + (u.side ? 8 : -8), head(u) + 10, big ? '#ffd34d' : '#ff8a94', Math.min(30, 17 + e.n * 0.4), 850, 26);
    add(200, k => bits(u.x, mid(u), big ? 40 : 26, big ? 12 : 7, k, '#fff3b0', big ? 6 : 4));
    if (e.wet > 0) add(260, k => {
      ctx.globalAlpha = 1 - k;
      bits(u.x, mid(u), 32, 8, k, '#8fdcff', 5);
    });
    if (e.how === 'hit') play(big ? 'crit' : 'tap', false, 60);
    if (big) shake(160, Math.min(5, 1 + e.n / 12));
  },
  block(e) {
    const u = unitOf(e.uid);
    if (!u) return;
    u.shield = e.shield;
    text('棉被擋住了', u.x, head(u) + 4, '#cfe6ff', 13, 900, 18);
    add(300, k => {
      ctx.globalAlpha = 1 - k;
      for (const d of [-1, 1]) cloud(u.x + d * 34 * k, mid(u) - 14 * k, 1);
    });
    play('nebula', true, 120);
  },
  wet(e) {
    const u = unitOf(e.uid);
    if (!u) return;
    u.wet = e.wet;
    text(`濕 +${e.n}`, u.x, head(u) + 8, '#8fdcff', 13, 800, 16);
    add(300, k => {
      ctx.globalAlpha = 1 - k;
      bits(u.x, mid(u), 26, 9, k, '#8fdcff', 5);
    });
    play('nebula', true, 200);
  },
  shield(e) {
    const u = unitOf(e.uid);
    if (!u) return;
    u.shield = e.shield;
    text('蓋棉被', u.x, head(u) + 6, '#eaf4ff', 13, 800, 16);
    play('gold', true, 160);
  },
  buff(e) {
    const u = unitOf(e.uid);
    if (!u) return;
    [u.atk, u.hp, u.grew] = [e.atk, e.hp, now];
    text(`+${e.dAtk}/+${e.dHp}`, u.x, head(u) + 4, '#ffe27a', 16, 1000, 20);
    ring(u.x, u.y, 32, '#ffe27a', 360, 4);
    play('levelUp', true, 160);
  },
  heal(e) {
    const u = unitOf(e.uid);
    if (!u) return;
    u.hp = e.hp;
    text(`+${e.n}`, u.x, head(u) + 8, '#8df09a', 16, 850, 20);
    play('gold', true, 200);
  },
};
function ram(e) {
  const x = view.w / 2;
  ring(x, LINE - 26, 46, '#ffffff', 260, 5, 1);
  add(200, k => bits(x, LINE - 30, 54, 12, k, '#fff3b0', 6));
  shake(110, 2);
}
function faint(uid) {
  const u = unitOf(uid);
  if (!u) return;
  for (const s of show.sides) if (s.includes(uid)) s.splice(s.indexOf(uid), 1);
  u.gone = now;
  if (u.id === 'puffer') {
    ring(u.x, mid(u), 90, '#ffb35a', 420, 9, 1);
    shake(180, 3);
  }
  if (isBossId(u.id)) {
    flare('255, 255, 240', 0.8, 800);
    shake(600, 5);
    play('bossDown');
    say('黑霧散了！', `${nameOf(u.id)}恢復原狀`, '#fff3b0', 1900);
  } else play('gold', true, 90);
}
function summon({ unit, at }) {
  const side = show.sides[unit.side];
  side.splice(at, 0, unit.uid);
  const xs = rowX(unit.side, side.map(id => unitOf(id)?.id ?? unit.id));
  show.units.set(unit.uid, { ...unit, x: xs[at], y: LINE, born: now });
  ring(xs[at], LINE, 26, '#9be06a', 380, 4);
  play('tap', true, 90);
}
function eat({ uid, food }) {
  const [u, f] = [unitOf(uid), unitOf(food)];
  if (!u || !f) return;
  f.eaten = { t0: now, x: u.x, y: mid(u) };
  add(420, k => jaws(u.x + (u.side ? -14 : 14), mid(u), 32, k));
  play('lamna');
  shake(140, 2);
}
function pull(uid) {
  const side = show.sides.find(s => s.includes(uid));
  side.splice(side.indexOf(uid), 1);
  side.unshift(uid);
  const u = unitOf(uid);
  text('被燈光拉到最前面！', u.x, head(u) - 4, '#8ff0ff', 14, 1200, 14);
  play('pelagos');
}

// 畫一個夥伴 --------------------------------------------------------------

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

const later = []; // 數字要疊在最上面，等戰場放大後才畫
function drawUnit(u, t, { side, x, y, dim = 1 }) {
  let [dx, dy] = [0, 0];
  const since = k => now - (u[k] ?? -1e9);
  const dir = side ? -1 : 1;
  const L = since('lunge');
  if (L < 460) { // 先往後縮一下再撞上去
    const k = L / 460;
    dx = dir * (k < 0.3 ? -10 * (k / 0.3) : k < 0.5 ? -10 + 32 * ((k - 0.3) / 0.2) : 22 * (1 - (k - 0.5) / 0.5));
    dy = k > 0.3 && k < 0.7 ? -6 : 0;
  }
  if (since('cast') < 300) dy -= Math.sin((since('cast') / 300) * Math.PI) * 14;
  if (since('born') < 260) dy += (1 - since('born') / 260) * 14;
  const landed = now - (pops.get(u) ?? -1e9);
  if (landed < 220) dy -= (1 - landed / 220) ** 2 * 60;
  let alpha = dim;
  let calmDown = side === 0;
  if (u.eaten) {
    const k = Math.min(1, (now - u.eaten.t0) / 240);
    dx += (u.eaten.x - x) * k;
    dy += (u.eaten.y - y + 20) * k;
    alpha *= 1 - k;
  } else if (u.gone) { // 怪物霧散了就變回可愛的樣子跑走；自己人退場休息
    const k = Math.min(1, (now - u.gone) / 520);
    dx -= dir * 90 * k * k;
    dy -= Math.abs(Math.sin(k * Math.PI * 2)) * 14;
    alpha *= 1 - k * k;
    calmDown = true;
  }
  if (alpha <= 0) return;
  const hit = since('hit');
  const flashing = hit < 90 ? 0.75 : since('grew') < 120 ? 0.5 : landed > 200 && landed < 300 ? 0.5 : 0;
  ctx.globalAlpha = alpha;
  fill(oval(x + dx, y, isBossId(u.id) ? 50 : 19, 0.28), 'rgba(16, 10, 34, .3)');
  if (hero(u.id) && u.star > 1) { // 角色升星：腳下的光環
    stroke(oval(x + dx, y, 24 + Math.sin(t * 4) * 1.5, 0.3), u.star > 2 ? '#ff9cf0' : '#ffd34d', 2.5);
    for (let i = 0; i < (u.star > 2 ? 6 : 3); i++) {
      const k = (t * 0.7 + i / (u.star > 2 ? 6 : 3)) % 1;
      ctx.globalAlpha = alpha * (1 - k);
      ctx.fillStyle = u.star > 2 ? '#ffc4f6' : '#ffe27a';
      ctx.fillRect(Math.round(x + dx + Math.sin(i * 2.4 + t) * 24), Math.round(y - k * 74), 3, 3);
    }
    ctx.globalAlpha = alpha;
  }
  const at = { x: x + dx, y: y + dy, flip: side === 1, flash: flashing };
  if (hero(u.id)) {
    const name = u.gone ? 'hurt' : hit < 220 ? 'hurt' : L < 420 ? 'attack' : since('cast') < 420 ? 'skill' : 'idle';
    drawHero(ctx, { ...at, id: u.id, name, t: name === 'attack' ? Math.max(0, L - 80) / 1000 : calm ? 0 : t + (u.uid ?? 0) * 0.7 });
  } else drawFoe(ctx, { ...at, ...lookOf(u.id, u.star), id: spriteOf(u.id), flip: side === 1 && !isBossId(u.id), t: calm ? 0 : t + x * 0.01, state: hit < 220 ? 'hurt' : calmDown || u.id === 'sprout' ? 'calm' : 'dark' });
  const top = y + dy - topOf(u.id, u.star);
  if (u.wet > 0 && !u.gone) for (let i = 0; i < 3; i++) {
    const k = (t * 1.2 + i / 3) % 1;
    ball(x + dx + (i - 1) * 13, top + 10 + k * (y - top - 14), 2 * (1 - k * 0.5), '#8fdcff');
  }
  ctx.globalAlpha = 1;
  if (u.gone || u.eaten) return;
  later.push(() => {
    const [bx, by] = [x + dx, y + 11 - camY];
    pill(String(u.atk), bx - 11, by, '#c8641c', since('grew') < 260);
    pill(String(Math.max(0, u.hp)), bx + 11, by, '#c23a55', since('grew') < 260 || hit < 200);
    for (let i = 0; i < u.star - 1 + (u.star > 1 ? 1 : 0); i++) star5(bx + (i - (u.star - 1) / 2) * 10, by + 12, 4.6, u.star > 2 ? '#ff9cf0' : '#ffd34d');
    if (u.shield > 0) label(`棉被${u.shield > 1 ? `×${u.shield}` : ''}`, bx, top - camY - 4, '#dcecff', 9);
    if (u.wet > 0) label(`濕 ${u.wet}`, bx, top - camY - (u.shield > 0 ? 15 : 4), '#8fdcff', 10);
  });
}

// 畫面 ------------------------------------------------------------------

const placeOf = run => (run.wins < 3 ? 'nemora' : run.wins < 6 ? 'serusha' : run.wins < 8 ? 'bythos' : 'shamayim');
let place = 'nemora';

function fit() {
  const css = Math.min(innerHeight / H, innerWidth / 600);
  const w = Math.min(780, Math.floor(innerWidth / css));
  const z = Math.min(4, Math.max(2, Math.ceil(css * Math.min(2, devicePixelRatio || 1))));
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
  $('ui').style.width = `${w * 2}px`;
  $('ui').style.transform = `scale(${css / 2})`;
  if (run) render();
}

function draw() {
  const t = now / 1000;
  const to = run && !show ? DEEP - H : 0;
  camY += (to - camY) * (calm ? 1 : 0.14);
  if (Math.abs(to - camY) < 0.5) camY = to;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(backdrop(place, view.w, DEEP, 130), 0, -Math.round(camY));
  if (run?.foe?.boss || show?.boss) {
    ctx.fillStyle = 'rgba(30, 6, 50, .26)';
    ctx.fillRect(0, 0, view.w, H);
  }
  ctx.setTransform(1, 0, 0, 1, 0, -Math.round(camY));
  later.length = 0;
  if (show) {
    show.sides.forEach((ids, side) => {
      const xs = rowX(side, ids.map(id => unitOf(id).id));
      ids.forEach((id, i) => {
        const u = unitOf(id);
        u.x += (xs[i] - u.x) * 0.16;
      });
    });
    for (const u of [...show.units.values()].sort((a, b) => (b.gone ? 1 : 0) - (a.gone ? 1 : 0))) drawUnit(u, t, { side: u.side, x: u.x, y: u.y });
  } else if (run) {
    const xs = rowX(0, Array(SIZE).fill(null));
    for (let i = SIZE - 1; i >= 0; i--) if (run.team[i]) {
      const u = run.team[i];
      u.star = starOf(u.n);
      drawUnit(u, t, { side: 0, x: xs[i], y: LINE, dim: drag?.moved && drag.slot === i ? 0.3 : 1 });
    }
    const foes = run.foe.team;
    const fx2 = rowX(1, foes.map(u => u.id));
    for (let i = foes.length - 1; i >= 0; i--) {
      foes[i].star = starOf(foes[i].n);
      drawUnit(foes[i], t, { side: 1, x: fx2[i], y: LINE });
    }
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
      label(banner.title, view.w / 2, 92, banner.color, 30 * (k < 0.08 ? 1.4 - k * 5 : 1));
      if (banner.sub) label(banner.sub, view.w / 2, 113, '#ffffff', 12);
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

// 介面：買東西 ------------------------------------------------------------

const faces = new Map();
// 牌上的圖：56×50 格，角色取上半身
function face(id) {
  if (!faces.has(id)) {
    const c = document.createElement('canvas');
    c.width = 56;
    c.height = 50;
    const x = c.getContext('2d');
    if (hero(id)) drawHero(x, { id, x: 28, y: 84 });
    else drawFoe(x, { id, state: 'calm', x: 28, y: foeBox(id).top > 50 ? foeBox(id).top : 49 });
    faces.set(id, c.toDataURL());
  }
  const i = el('img');
  i.alt = '';
  i.draggable = false;
  i.src = faces.get(id);
  return i;
}
const colorOf = id => REGIONS[regionOf(id)]?.color ?? '#a03a6a';
const tagOf = id => {
  const s = el('span', 'tag', REGIONS[regionOf(id)]?.name ?? 'Boss');
  s.style.setProperty('--c', colorOf(id));
  return s;
};
function stats(u) {
  const a = el('div', 'stat a');
  a.append(el('small', '', '攻'), document.createTextNode(String(u.atk)));
  const h = el('div', 'stat h');
  h.append(el('small', '', '血'), document.createTextNode(String(u.hp)));
  return [a, h];
}
function card(id, onClick) {
  const u = UNITS[id];
  const b = button('card', undefined, onClick);
  b.style.setProperty('--c', colorOf(id));
  const name = el('div', 'n');
  name.append(el('span', '', u.name), el('small', '', REGIONS[u.region].name));
  b.append(face(id), ...stats(u), name, el('p', '', u.text(1)));
  return b;
}

let selected = -1;
let drag = null;

function render() {
  if (!run) return;
  const mine = run.team.filter(Boolean);
  put($('roundno'), `第 ${run.round} 回合`);
  $('hearts').replaceChildren(...Array.from({ length: T.lives }, (_, i) => (i < run.lives ? document.createTextNode('♥') : el('i', '', '♥'))));
  $('hearts').setAttribute('aria-label', `還有 ${run.lives} 顆心`);
  $('track').replaceChildren(...Array.from({ length: T.wins }, (_, i) => {
    const boss = T.bossAt.includes(i);
    const n = el('i', `${boss ? 'boss' : ''}${i < run.wins ? ' done' : i === run.wins ? ' now' : ''}`, boss ? '王' : '');
    n.title = boss ? `第 ${i + 1} 勝：${BOSSES[T.bossAt.indexOf(i)].name}` : `第 ${i + 1} 勝`;
    return n;
  }));
  const perk = ([id, p], both) => {
    const r = REGIONS[id];
    const next = r.at.find(n => p.count < n);
    const d = el('div', `dark perk${p.level ? ' on' : ''}`);
    d.style.setProperty('--c', r.color);
    const b = el('b');
    b.append(el('i', '', '● '), document.createTextNode(`${r.name} ${p.count}${both && next ? `/${next}` : ''}`));
    d.append(b);
    if (p.level) d.append(el('div', '', r.text(p.n)));
    else d.title = `${r.at[0]} 個：${r.text(r.n[0])}`; // 還沒湊到的只寫名字，免得擋住人
    return d;
  };
  $('perks').replaceChildren(...Object.entries(bonuses(run.team)).filter(([, p]) => p.count).sort((a, b) => b[1].count - a[1].count).map(p => perk(p, true)));
  $('foeperks').replaceChildren(...Object.entries(bonuses(run.foe.team)).filter(([, p]) => p.level).map(p => perk(p, false)));
  $('foename').replaceChildren(document.createTextNode(run.foe.boss ? `下一戰：${run.foe.name}` : '下一戰：霧影小隊'));
  if (run.foe.boss) $('foename').append(el('small', '', textOf(run.foe.boss, 1)));

  $('gold').replaceChildren(document.createTextNode(String(run.gold)), el('small', '', '金幣'));
  $('roll').disabled = run.gold < 1;
  $('fight').disabled = !mine.length;
  $('offers').replaceChildren(...run.offers.map((o, i) => {
    if (!o) return el('div', 'gone');
    const slot = el('div', 'slot');
    const c = card(o.id);
    c.dataset.offer = i;
    const same = run.team.find(u => u && u.id === o.id && starOf(u.n) < 3);
    if (same) c.classList.add('same');
    if (same && starOf(same.n + 1) > starOf(same.n)) c.classList.add('up');
    if (o.kept && !o.free) c.classList.add('kept');
    c.append(el('div', 'cost', o.free ? '免費' : `${T.price} 金幣`));
    if (!o.free && run.gold < T.price) c.classList.add('poor');
    if (o.free) c.append(el('span', 'flag gift', '送你的'));
    else if (same) c.append(el('span', 'flag', c.classList.contains('up') ? '買了就升星！' : `疊上去 +${T.copy}/+${T.copy}`));
    c.setAttribute('aria-label', `買${UNITS[o.id].name}，${o.free ? '免費' : `${T.price} 金幣`}。${UNITS[o.id].text(1)}`);
    slot.append(c);
    if (!o.free) {
      const lock = button(`lock${o.kept ? ' on' : ''}`, o.kept ? '已留著' : '留著', () => {
        keep(run, i);
        render();
      });
      lock.title = '換一批和下一回合都會留著';
      slot.append(lock);
    }
    return slot;
  }));
  renderSpots();
  hint();
}

function renderSpots() {
  const xs = rowX(0, Array(SIZE).fill(null));
  const w = gap() * 2 - 4;
  const nodes = run.team.map((u, i) => {
    const b = button(`spot mine${u ? '' : ' empty'}${selected === i ? ' sel' : ''}`);
    b.dataset.slot = i;
    b.style.cssText = `left:${xs[i] * 2 - w / 2}px;width:${w}px;height:180px;touch-action:none`;
    b.setAttribute('aria-label', u ? `第 ${i + 1} 位：${nameOf(u.id)}` : `第 ${i + 1} 位：空的`);
    return b;
  });
  const foes = run.foe.team;
  const fx2 = rowX(1, foes.map(u => u.id));
  foes.forEach((u, i) => {
    const b = el('div', 'spot');
    const wide = isBossId(u.id) ? w * 1.7 : w;
    b.dataset.foe = i;
    b.style.cssText = `left:${fx2[i] * 2 - wide / 2}px;width:${wide}px;height:${isBossId(u.id) ? 240 : 180}px`;
    nodes.push(b);
  });
  $('spots').replaceChildren(...nodes);
  $('spots').hidden = Boolean(show);
}

// 說明小卡：指到誰就說誰
function tip(u, x, mine) {
  const box = $('tip');
  box.hidden = !u;
  $('hint').style.visibility = u ? 'hidden' : '';
  if (!u) return;
  const star = starOf(u.n);
  const title = el('div');
  title.append(el('strong', '', nameOf(u.id)), tagOf(u.id));
  const nodes = [title, el('p', '', textOf(u.id, star))];
  if (star > 1) title.append(document.createTextNode(` ${'★'.repeat(star)}`));
  if (UNITS[u.id] && star < 3) nodes.push(el('small', '', `再疊 ${(star === 1 ? 3 : 6) - u.n} 個升 ${'★'.repeat(star + 1)}：${textOf(u.id, star + 1)}`));
  if (mine) {
    const b = button('', `賣掉 +${sellPrice(u)} 金幣`, () => doSell(selected));
    nodes.push(b);
  }
  box.className = mine ? 'hold' : '';
  box.replaceChildren(...nodes);
  const wide = view.w * 2;
  box.style.left = `${Math.max(8, Math.min(wide - 278, x - 135))}px`;
  box.style.bottom = '500px';
}
const slotX = i => rowX(0, Array(SIZE).fill(null))[i] * 2;
function showTip(target) {
  const m = target?.closest?.('[data-slot]');
  const f = target?.closest?.('[data-foe]');
  if (selected >= 0 && run.team[selected]) tip(run.team[selected], slotX(selected), true);
  else if (m && run.team[m.dataset.slot]) tip(run.team[m.dataset.slot], slotX(m.dataset.slot), false);
  else if (f) tip(run.foe.team[f.dataset.foe], rowX(1, run.foe.team.map(u => u.id))[f.dataset.foe] * 2, false);
  else if (!target?.closest?.('#tip')) tip(null);
}

let learned = {};
function hint() {
  const room = run.team.includes(null);
  const mine = run.team.filter(Boolean).length;
  const say = busy || show ? '' : !mine ? '點下面的牌買夥伴，一個 3 金幣' : run.round < 3 && run.gold >= T.price && room ? '還有錢，再買一個' : run.round < 5 && !learned.move && mine > 1 ? '拖曳夥伴可以換位置：最右邊的站最前面，先挨打' : run.round < 4 && !learned.foe ? '滑鼠指到夥伴或對手，可以看牠的招式' : '';
  $('hint').hidden = !say;
  put($('hint'), say);
}

// 買、賣、換位置 ------------------------------------------------------------

const popAt = i => {
  const u = run.team[i];
  if (!u) return;
  pops.set(u, now);
  setTimeout(() => {
    ring(rowX(0, Array(SIZE).fill(null))[i], LINE, 30, colorOf(u.id), 320, 4);
    play('tap', false, 40);
  }, calm ? 0 : 200);
};
function starUp(i) {
  const u = run.team[i];
  const x = rowX(0, Array(SIZE).fill(null))[i];
  u.grew = now;
  play('pullSR');
  flare('255, 236, 170', 0.4, 420);
  shake(200, 2);
  for (const r of [40, 70, 100]) ring(x, LINE - 30, r, '#ffd34d', 520, 6, 1);
  add(620, k => bits(x, LINE - 40, 90, 22, k, '#ffe27a', 9));
  text(`${nameOf(u.id)} ${'★'.repeat(starOf(u.n))}`, x, LINE - 94, '#ffd34d', 18, 1500, 14);
}
// 做一件會動到隊伍的事，前後比一比：誰長大了、誰升星了
function act(change) {
  const before = new Map(run.team.filter(Boolean).map(u => [u, [u.atk, u.hp, starOf(u.n)]]));
  const done = change();
  if (done === false) {
    play('tap', true);
    return false;
  }
  run.team.forEach((u, i) => {
    const old = before.get(u);
    if (!old) return;
    if (starOf(u.n) > old[2]) starUp(i);
    else if (u.atk > old[0]) {
      u.grew = now;
      text(`+${u.atk - old[0]}/+${u.hp - old[1]}`, rowX(0, Array(SIZE).fill(null))[i], LINE - topOf(u.id, starOf(u.n)) - 2, '#ffe27a', 14, 900, 14);
    }
  });
  selected = -1;
  tip(null);
  render();
  if (run.gifts.length) gift();
  return done;
}
function doBuy(i, slot) {
  const o = run.offers[i];
  if (!o) return;
  const full = !run.team.includes(null) && !run.team.some(u => u.id === o.id && starOf(u.n) < 3);
  const poor = !o.free && run.gold < T.price;
  const fresh = run.team.slice();
  const at = act(() => buy(run, i, slot));
  if (at === false) return warn(poor ? '金幣不夠' : full ? '隊伍滿了：先賣掉一個，或拖到同樣的夥伴身上' : '這裡放不下');
  if (!fresh[at]) popAt(at);
  play('gold', true);
}
function doSell(i) {
  const u = run.team[i];
  if (!u) return;
  text(`+${sellPrice(u)} 金幣`, rowX(0, Array(SIZE).fill(null))[i], LINE - 50, '#ffd34d', 16);
  act(() => sell(run, i));
  play('gold');
}
function doMove(a, b) {
  learned.move = true;
  act(() => move(run, a, b));
  play('tap', true);
}
let warnTimer = 0;
function warn(str) {
  $('hint').hidden = false;
  put($('hint'), str);
  clearTimeout(warnTimer);
  warnTimer = setTimeout(() => run && render(), 1500);
}

// 拖曳和點擊共用：移動超過一點點就算拖
const ui = $('ui');
const canShop = () => run && !busy && !show && $('sheet').hidden;
ui.addEventListener('pointerdown', e => {
  unlockAudio();
  if (!canShop() || e.button) return;
  const o = e.target.closest('[data-offer]');
  const s = e.target.closest('[data-slot]');
  if (o) drag = { offer: Number(o.dataset.offer), id: run.offers[o.dataset.offer].id };
  else if (s && run.team[s.dataset.slot]) drag = { slot: Number(s.dataset.slot), id: run.team[s.dataset.slot].id };
  else {
    if (s && selected >= 0) doMove(selected, Number(s.dataset.slot));
    else if (!e.target.closest('#tip')) {
      selected = -1;
      tip(null);
      renderSpots();
    }
    return;
  }
  Object.assign(drag, { x: e.clientX, y: e.clientY, moved: false, touch: e.pointerType !== 'mouse' });
});
addEventListener('pointermove', e => {
  if (!drag) {
    if (canShop()) {
      if (e.target.closest?.('[data-slot], [data-foe]')) learned.foe = true;
      showTip(e.target);
    }
    return;
  }
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
    drag.moved = true;
    selected = -1;
    tip(null);
    drag.ghost = face(drag.id);
    drag.ghost.id = 'ghost';
    drag.ghost.style.width = `${56 * view.css}px`;
    document.body.append(drag.ghost);
    if (drag.slot !== undefined) {
      $('sell').hidden = false;
      put($('sell'), `拖到這裡賣掉 +${sellPrice(run.team[drag.slot])} 金幣`);
    }
  }
  if (!drag.moved) return;
  drag.ghost.style.left = `${e.clientX}px`;
  drag.ghost.style.top = `${e.clientY}px`;
  const over = slotAt(e);
  document.querySelectorAll('.spot.mine').forEach((s, i) => s.classList.toggle('can', i === over));
});
// 放在戰場左半邊的哪裡都算，自動找最近的位子
function slotAt(e) {
  const r = $('stage').getBoundingClientRect();
  const [x, y] = [(e.clientX - r.left) / view.css, (e.clientY - r.top) / view.css];
  if (y < 60 || y > H - 134 || x > view.w / 2) return -1;
  return rowX(0, Array(SIZE).fill(null)).reduce((b, sx, i, xs) => (Math.abs(sx - x) < Math.abs(xs[b] - x) ? i : b), 0);
}
function dropAt(e) {
  const d = drag;
  drag = null;
  if (!d) return;
  d.ghost?.remove();
  $('sell').hidden = true;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const over = slotAt(e);
  if (!d.moved) {
    if (d.offer !== undefined) return doBuy(d.offer);
    if (selected >= 0 && selected !== d.slot) return doMove(selected, d.slot);
    selected = selected === d.slot ? -1 : d.slot;
    renderSpots();
    return showTip(target);
  }
  if (over >= 0 && d.offer !== undefined) doBuy(d.offer, over);
  else if (over >= 0) doMove(d.slot, over);
  else if (d.slot !== undefined && target?.closest('#shop')) doSell(d.slot);
  else render();
}
addEventListener('pointerup', dropAt);
addEventListener('pointercancel', () => {
  drag?.ghost?.remove();
  drag = null;
  $('sell').hidden = true;
  if (run) render();
});
ui.addEventListener('click', e => { // 鍵盤按 Enter 的時候沒有 pointer 事件
  if (e.detail || !canShop()) return;
  const o = e.target.closest('[data-offer]');
  const s = e.target.closest('[data-slot]');
  if (o) doBuy(Number(o.dataset.offer));
  else if (s) {
    const i = Number(s.dataset.slot);
    if (selected >= 0 && selected !== i) doMove(selected, i);
    else {
      selected = selected === i || !run.team[i] ? -1 : i;
      renderSpots();
      showTip(null);
    }
  }
});

function roll() {
  if (!canShop() || !reroll(run)) return;
  play('tap');
  render();
}
$('roll').addEventListener('click', roll);
$('fight').addEventListener('click', startFight);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  unlockAudio();
  const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(e.code);
  if (!$('sheet').hidden) {
    const c = $('sheet').querySelectorAll('.card')[n];
    if (c) c.click();
    else if ((e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON') $('sheet').querySelector('.go')?.click();
    return;
  }
  if (e.code === 'KeyR') roll();
  else if (n >= 0 && canShop()) doBuy(n);
});

// 打架 ------------------------------------------------------------------

function startFight() {
  if (!canShop() || !run.team.some(Boolean)) return;
  selected = -1;
  tip(null);
  busy = true;
  const old = run.team.filter(Boolean).map(u => [u.atk, u.hp]);
  const boss = run.foe.boss;
  place = placeOf(run);
  const res = fight(run);
  film = { list: direct(res.log), at: 0, i: 0, res };
  show = { units: new Map(), sides: [[], []], boss };
  tickFilm(0);
  show.boss = boss;
  res.log[0].sides[0].forEach((u, i) => { // 雅絲黛開打前幫旁邊的人加的
    if (u.atk > old[i][0]) APPLY.buff({ uid: u.uid, dAtk: u.atk - old[i][0], dHp: u.hp - old[i][1], atk: u.atk, hp: u.hp });
  });
  if (boss) {
    say(nameOf(boss), textOf(boss, 1), '#ff9ab0', 1700);
    play('bossAppear');
  }
  $('shop').classList.add('away');
  $('spots').hidden = $('foename').hidden = $('hint').hidden = true;
  $('speed').hidden = false;
}
function tickFilm(dt) {
  if (!film) return;
  film.at += dt * speed * (1 + Math.max(0, film.at - 7000) / 9000); // 打久了就越播越快
  while (film.i < film.list.length && film.list[film.i].t <= film.at) film.list[film.i++].fn();
  if (film.i >= film.list.length) endFight();
}
function endFight() {
  const { res } = film;
  film = null;
  $('speed').hidden = true;
  if (res.win > 0) play('levelUp');
  render();
  setTimeout(() => result(res), debug ? 0 : 450);
}
function skip() {
  if (!film) return;
  const f = film;
  while (f.i < f.list.length) f.list[f.i++].fn();
  fx.length = texts.length = 0;
  banner = null;
  shakeUntil = 0;
  for (const u of show.units.values()) if (u.gone) u.gone = -1e9;
}
$('skip').addEventListener('click', skip);
$('fast').addEventListener('click', () => {
  speed = speed === 1 ? 2 : speed === 2 ? 3 : 1;
  put($('fast'), `速度 ×${speed}`);
});

// 蓋在上面的畫面 ------------------------------------------------------------

const sheet = $('sheet');
function open(light, ...nodes) {
  sheet.className = light ? 'light' : '';
  sheet.replaceChildren(...nodes);
  sheet.hidden = false;
}
function lineup(team) {
  const row = el('div', 'line dark');
  [...team].reverse().forEach((u, i) => {
    const d = el('div');
    d.append(face(u.id), document.createTextNode(`${nameOf(u.id)}${i === team.length - 1 ? '（前）' : ''}`));
    row.append(d);
  });
  return row;
}
function result(res) {
  if (run.phase === 'won' || run.phase === 'lost') return finale();
  const go = button('go', '下一回合', () => {
    sheet.hidden = true;
    show = null;
    busy = false;
    nextRound(run);
    place = placeOf(run);
    $('shop').classList.remove('away');
    $('foename').hidden = false;
    render();
  });
  if (res.win > 0) open(true, el('h1', '', '贏了！'), el('p', '', run.last.boss && run.lives <= T.lives ? `打贏 Boss，補 1 顆心。${run.wins}／${T.wins} 勝` : `${run.wins}／${T.wins} 勝`), go);
  else if (!res.win) open(true, el('h1', '', '平手'), el('p', '', '兩邊一起倒下，不扣心'), go);
  else {
    const best = betterOrder(run.last.team, run.foe.team, run.last.gold);
    open(true, el('h1', '', '輸了'), el('p', '', `少 1 顆心，還有 ${run.lives} 顆`), ...(best ? [el('p', '', '其實換個順序就能贏：'), lineup(best)] : [el('p', '', '這隊怎麼排都贏不了，去湊更強的夥伴吧')]), go);
  }
}
function finale() {
  const won = run.phase === 'won';
  play(won ? 'pullSSR' : 'bossAppear');
  const nums = el('div', 'nums');
  const min = Math.floor((now - run.began) / 60000);
  for (const [n, name] of [[`${run.wins} 勝`, '成績'], [run.round, '回合'], [run.stats.stars, '升星次數'], [`${min} 分`, '花的時間']]) {
    const d = el('div');
    d.append(el('b', '', String(n)), document.createTextNode(name));
    nums.append(d);
  }
  open(false, el('h1', '', won ? '黑霧全散了！' : `停在 ${run.wins} 勝`), el('p', '', won ? '這是帶你走到最後的隊伍' : '最後的隊伍'), lineup(run.last.team), nums, button('go', '再來一輪', start));
}
function gift() {
  const row = el('div', 'row');
  for (const id of run.gifts[0]) row.append(card(id, () => {
    takeGift(run, id);
    sheet.hidden = true;
    play('pullR');
    // 有位子或有同樣的就直接入隊，不然先放在商店
    if (run.team.includes(null) || run.team.some(u => u?.id === id && starOf(u.n) < 3)) doBuy(0);
    else render();
    if (run.gifts.length) gift();
  }));
  open(true, el('h1', '', '升星！選一個送你'), row);
}

function start() {
  run = createRun();
  run.began = now;
  learned = {};
  show = film = null;
  busy = false;
  selected = -1;
  place = placeOf(run);
  sheet.hidden = true;
  $('shop').classList.remove('away');
  $('foename').hidden = false;
  render();
}
function title() {
  const how = el('div', 'how');
  for (const [name, t] of [['買夥伴', '每回合 10 金幣，一個 3 金幣。三個一樣的疊在一起會升星，再送你一個'], ['排位置', '最前面的先挨打。招式會看前後順序，所以位置比強弱重要'], ['看他們打', '先看得到對手的陣容，再決定怎麼排。打架是自動的，沒有運氣']]) {
    const d = el('div', 'dark');
    d.append(el('b', '', name), document.createTextNode(t));
    how.append(d);
  }
  open(false, el('h1', '', '收夥伴，排陣，打散黑霧'), el('p', '', `贏 ${T.wins} 場就通關，輸 ${T.lives} 場就結束`), how, button('go', '開始', () => {
    unlockAudio();
    start();
  }));
}

// 主迴圈 ------------------------------------------------------------------

function tick(dt) {
  now += dt;
  fit();
  tickFilm(dt);
  playMusic(run?.foe?.boss && run.phase !== 'won' ? 'boss' : place);
  draw();
}
let last = performance.now();
function frame(at) {
  requestAnimationFrame(frame);
  tick(Math.min(100, at - last));
  last = at;
}
let soundOn = true;
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  setAudio({ sound: soundOn, music: soundOn });
  unlockAudio();
  put($('sound'), soundOn ? '聲音：開' : '聲音：關');
});
document.addEventListener('visibilitychange', () => sleepAudio(document.hidden));
if (debug) globalThis.trial = { get run() { return run; }, get film() { return film; }, tick, start, render, startFight, skip };

fit();
title();
// 趁看說明的時候先把圖產生好，玩的時候才不會頓
const jobs = (function* () {
  for (const id of Object.keys(REGIONS)) yield backdrop(id, view.w, DEEP, 130);
  yield* warm(CHAR_IDS, MONSTER_IDS, [{}, lookOf('mossball', 2), lookOf('mossball', 3)]);
})();
const warming = setInterval(() => {
  const until = performance.now() + 10;
  while (performance.now() < until) if (jobs.next().done) return clearInterval(warming);
}, 24);
requestAnimationFrame(frame);
