// 守路版的地形、傷害數字、打擊光。全部一格一格自己畫。怪物在 mobs.js
import { any, both, chain, dots, grid, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { puffs } from '../squad/js/art/shade.js';
import { scene } from '../squad/js/art/index.js';

export function toCanvas({ w, h, a }) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  a.forEach((hex, i) => {
    if (!hex) return;
    const n = parseInt(hex.slice(1), 16);
    img.data.set([n >> 16, (n >> 8) & 255, n & 255, 255], i * 4);
  });
  ctx.putImageData(img, 0, 0);
  return c;
}
const made = new Map();
export const keep = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
// (x, y) 是腳底中央，對齊到整格
export function blit(ctx, s, x, y, flip) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(s.img, -s.mid, -s.foot);
  ctx.restore();
}
const rand = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const blend = (c, d, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - t) + parseInt(d.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// 地形 ------------------------------------------------------------------
// 每個地區一套顏色和材質：road 路、top 高台的面、wall 高台的牆。
// edge 路邊、hang 從高台垂下來的東西、rock 牆的紋路：各自的畫法在下面
const LOOK = {
  nemora: {
    road: { base: '#cfa66c', worn: '#dcb980', damp: '#b98c54', pit: '#8f6a40', stone: ['#efd9b4', '#c9a98a', '#a08064'] },
    top: { base: '#6fbd55', sun: '#8fd467', lip: '#c4f08a', low: '#549f4a', line: '#25502f' },
    wall: { soil: '#94623f', deep: '#6d442f', mid: '#b9977a', light: '#dcc0a0', dark: '#8a6a56', crack: '#4a2d25' },
    edge: { kind: 'blade', top: ['#7fc063', '#4c8a48'], low: ['#74b65c', '#a8dc78'] }, hang: 'blade', rock: 'stones',
    vine: { rate: 0.72, stem: '#8fd467', leaf: ['#b8ec7c', '#5fae4e'], line: '#25502f' },
  },
  serusha: {
    road: { base: '#f0d79c', worn: '#fae8ba', damp: '#dcb876', pit: '#b58a50', stone: ['#fff3d0', '#d9b48a', '#b08a64'] },
    mud: { base: '#cf9a52', worn: '#dcab64', damp: '#b98242', pit: '#9a6a34' },
    top: { base: '#de9a60', sun: '#efb87a', lip: '#ffe3a6', low: '#c67e4c', line: '#6b3527' },
    wall: { soil: '#b8694a', deep: '#8a4636', mid: '#cf8258', light: '#eaa878', dark: '#a2583f', crack: '#5c2c26' },
    edge: { kind: 'drift', top: ['#e6bd7a', '#b58a50'], low: ['#fff0c4', '#dcb876'] }, hang: 'drift', rock: 'strata',
  },
  bythos: {
    road: { base: '#cbdcf0', worn: '#e2eefa', damp: '#a8c0e0', pit: '#6f8fc0', stone: ['#ffffff', '#e8c8dc', '#b094c4'] },
    top: { base: '#58b4c0', sun: '#7fd4d4', lip: '#d2fbee', low: '#3f94a8', line: '#1c4a66' },
    wall: { soil: '#4a569e', deep: '#343c7c', mid: '#6f78c4', light: '#a0aaea', dark: '#555ca6', crack: '#232858' },
    edge: { kind: 'drift', top: ['#8fabd8', '#5f7fb4'], low: ['#f2f9ff', '#a8c0e0'] }, hang: 'kelp', rock: 'stones',
    vine: { rate: 0.8, stem: '#f08aa8', leaf: ['#ffc4d0', '#d86a92'], line: '#7a2c58' },
  },
  shamayim: {
    road: { base: '#f8e8c8', worn: '#fff6e0', damp: '#e4cc9e', pit: '#b39a78', stone: ['#ffffff', '#ecd6a4', '#ccb080'] },
    top: { base: '#e4ebff', sun: '#f4f7ff', lip: '#ffffff', low: '#c6d2f6', line: '#6d80c0' },
    wall: { soil: '#a3b1e4', deep: '#7c8ccc', mid: '#b7c4f0', light: '#d8e2ff', dark: '#8d9cd8', crack: '#5f70b4' },
    edge: { kind: 'none' }, hang: 'cloud', rock: 'bricks', slab: 9, paved: true,
    vine: { rate: 0.5, stem: '#ffd86a', leaf: ['#fff3b0', '#e8a83c'], line: '#a07838' },
  },
};
const LIFT = 12; // 高台的面往上抬多少（跟人站的位置配好，別改）
const WALL = 20; // 看得到的牆多高
const bump = f => Math.sqrt(Math.max(0, 1 - (f * 2 - 1) ** 2)); // 0～1 之間一個圓弧
const HANG = { // 第 x 行垂下來幾格
  blade: x => { const b = Math.floor(x / 7), f = (x % 7 + 0.5) / 7; return 4 + (2 + rand(b, 7) * 6) * (1 - Math.abs(f * 2 - 1)) ** 0.8; },
  drift: x => { const b = Math.floor(x / 15), f = (x % 15 + 0.5) / 15; return 4 + Math.sin(x * 0.23) * 1.2 + (rand(b, 7) < 0.55 ? 3 + rand(b, 8) * 7 : 1) * bump(f) ** 2; },
  kelp: x => { const b = Math.floor(x / 9), f = (x % 9 + 0.5) / 9; return 3 + (2.5 + rand(b, 7) * 4.5) * bump(f); },
  cloud: x => { const b = Math.floor(x / 14), f = (x % 14 + 0.5) / 14; return 4 + (4 + rand(b, 7) * 4) * bump(f); },
};
const ROCK = { // 牆上的一格是什麼顏色；v 是從上往下第幾格
  stones(x, v, c) {
    const row = Math.floor((v - 3) / 8), u = x + row * 11 + 400, col = Math.floor(u / 17);
    const [a, b] = [(u % 17) - 8 + rand(col, row) * 3, ((v - 3 + 80) % 8) - 3.5];
    const q = (a / (5.5 + rand(col, row + 9) * 2.4)) ** 2 + (b / 3.6) ** 2;
    const stone = rand(col, row + 4) < 0.72 && row >= 0;
    if (stone && q < 1) return b < -1.4 ? c.light : b > 1.2 || a > 4 ? c.dark : c.mid;
    return stone && q < 1.7 ? c.crack : v > WALL - 4 || rand(x, v) < 0.1 ? c.deep : c.soil;
  },
  strata(x, v, c) {
    const u = v + Math.sin(x * 0.07) * 1.4 + Math.sin(x * 0.19 + 1) * 0.7, b = Math.floor(u / 3.4);
    if (rand(Math.floor(x / 23), 3) < 0.6 && Math.abs((x % 23) - 9 - Math.round(Math.sin(v * 0.9) * 1.5)) < 0.6 && v > 6) return c.crack;
    if (v > WALL - 3) return c.deep;
    return u - b * 3.4 < 0.9 ? c.dark : [c.mid, c.light, c.soil, c.mid, c.soil, c.dark][((b % 6) + 6) % 6];
  },
  bricks(x, v, c) {
    const row = Math.floor(v / 6), u = x + (row % 2) * 8 + 400, col = Math.floor(u / 16);
    if (v % 6 === 5 || u % 16 === 0) return c.crack;
    if (v % 6 === 0 || u % 16 === 1) return c.light;
    return rand(col, row) < 0.3 ? c.dark : rand(col, row) < 0.6 ? c.mid : c.soil;
  },
};
// 高台後緣的小東西：[圖, 顏色, 多常出現]，靠後面放，人站上去才不會打架
const DECO = {
  nemora: [
    [['.w.', 'wyw', '.w.', '.g.'], { w: '#fffdf0', y: '#ffcf4a', g: '#549f4a' }, 0.34], [['.w.', 'wyw', '.w.', '.g.'], { w: '#ffd3e4', y: '#ffcf4a', g: '#549f4a' }, 0.3],
    [['a..b', 'ab.b', '.bb.'], { a: '#c4f08a', b: '#549f4a' }, 1], [['a..b', 'ab.b', '.bb.'], { a: '#c4f08a', b: '#549f4a' }, 1]],
  serusha: [
    [['..pp..', '.LggL.', 'LghgdL', 'LghgdL', 'LgggdL', '.LLLL.'], { p: '#ff9db4', L: '#23563f', g: '#64b872', h: '#a9e39a', d: '#41926a' }, 0.42],
    [['..LLL.', '.LllmL', 'LlmmdL', '.LLLL.'], { L: '#8a4636', l: '#ffe3a6', m: '#efb87a', d: '#c67e4c' }, 0.4],
    [['.aaaa......', 'a....a.aaa.', '......a...a'], { a: '#c67e4c' }, 1], [['.aaaa......', 'a....a.aaa.', '......a...a'], { a: '#ffe3a6' }, 0.8]],
  bythos: [
    [['.L...L..', 'LpL.LpL.', 'LpL.LpLL', 'LppLppLp', '.LpppL.L', '..LpL...', '..LdL...'], { L: '#8c2f58', p: '#ff9db4', d: '#e06c92' }, 0.42],
    [['..o..', '..o..', 'ooyoo', '.ooo.', '.o.o.'], { o: '#ffb25c', y: '#fff0b0' }, 0.36],
    [['.aa.', 'a..a', 'a..a', '.aa.'], { a: '#d2fbee' }, 0.8], [['.a', 'a.', '.a'], { a: '#3f94a8' }, 0.9]],
  shamayim: [
    [['..y..', '.yyy.', 'yywyy', '.yyy.', '.y.y.'], { y: '#ffd86a', w: '#fffbe6' }, 0.4], [['.w.', 'wyw', '.w.', '.g.'], { w: '#c8a8f8', y: '#ffe27a', g: '#8d9cd8' }, 0.36],
    [['..aaaa...', '.a....aa.', 'a.......a'], { a: '#c6d2f6' }, 1], [['..aaaa...', '.a....aa.', 'a.......a'], { a: '#c6d2f6' }, 0.8]],
};

// rows 是地圖（= 路、H 高台、~ 流沙、# 橋、@ 營地、A B 入口）；一格 tw × th，左上角在 (left, top)
export function terrain(id, w, h, horizon, rows, { left, top, tw, th }) {
  const L = LOOK[id];
  const g = scene(id, w, h, horizon);
  const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? g.a[y * w + x] : null);
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) g.a[y * w + x] = c; };
  const icon = (x, y, list, key) => dots(g, x - g.left, y - g.top, list, key);
  const kind = (x, y) => (x >= rows[0].length && 'AB'.includes(rows[y]?.at(-1)) ? '=' : rows[y]?.[x] ?? '.');
  const road = (x, y) => '=~#@AB'.includes(kind(x, y));
  const high = (x, y) => kind(x, y) === 'H';
  // 離這一格露在外面的邊幾格：往裡縮一點、角磨圓，才不會是方塊
  const inside = (is, cx, cy, mx, my, r, wob) => {
    const [l, e, u, d] = [!is(cx - 1, cy), !is(cx + 1, cy), !is(cx, cy - 1), !is(cx, cy + 1)];
    const dx = l && mx < tw / 2 ? mx - wob(cy * th + my, 1) : e && mx >= tw / 2 ? tw - 1 - mx - wob(cy * th + my, 2) : 99;
    const dy = u && my < th / 2 ? my - wob(cx * tw + mx, 3) : d && my >= th / 2 ? th - 1 - my - wob(cx * tw + mx, 4) : 99;
    if (dx < 0 || dy < 0) return -1;
    return dx < r && dy < r ? r - Math.hypot(r - dx, r - dy) : Math.min(dx, dy);
  };
  const wave = L.paved ? () => 1 : (v, k) => 1.2 + Math.sin(v * 0.19 + k * 2) * 1.2 + Math.sin(v * 0.47 + k) * 0.8;
  const [x0, x1, y0, y1] = [Math.max(0, left - 4), w, top - LIFT - 4, top + rows.length * th + 16];
  const cell = (x, y) => [Math.floor((x - left) / tw), Math.floor((y - top) / th)];

  // 路
  const isRoad = new Uint8Array(w * h);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const [cx, cy] = cell(x, y);
    if (!road(cx, cy) || kind(cx, cy) === '#') continue;
    const [mx, my] = [x - left - cx * tw, y - top - cy * th];
    const d = inside(road, cx, cy, mx, my, L.paved ? 7 : 13, wave);
    if (d < 0) continue;
    isRoad[y * w + x] = 1;
    const soft = L.mud && kind(Math.floor((x + Math.sin(y * 0.33) * 3 + Math.sin(y * 0.8) * 2 - left) / tw), cy) === '~';
    const c = soft ? L.mud : L.road;
    const n = Math.sin(x * 0.09 + y * 0.13) + Math.sin(x * 0.05 - y * 0.21 + 2);
    let color = d < 2 ? c.pit : d < 6 + n ? c.damp : d > 15 + n * 4 ? c.worn : c.base;
    if (L.paved) { // 石板路
      const row = Math.floor(my / 18), u = x + row * 13, col = Math.floor(u / 24);
      color = d < 1.5 ? '#c99b4a' : d < 3 ? '#ffe39a' : my % 18 === 0 || u % 24 === 0 ? c.damp : my % 18 === 1 || u % 24 === 1 ? c.worn : rand(col, row + cy * 3) < 0.35 ? '#f2dfba' : c.base;
    }
    put(x, y, color);
  }
  const onRoad = (x, y) => x >= 0 && x < w && isRoad[y * w + x] === 1;
  for (let i = 0; i < 230 && !L.paved; i++) { // 小石頭和腳印
    const [x, y] = [Math.round(x0 + rand(i, 1) * (x1 - x0)), Math.round(y0 + rand(i, 2) * (y1 - y0))];
    if (![[-4, -4], [8, -4], [-4, 6], [8, 6]].every(([a, b]) => onRoad(x + a, y + b))) continue;
    const [l, m, d] = L.road.stone;
    if (i % 3) icon(x, y, i % 2 ? ['.aa', 'aa.'] : ['aa'], { a: L.road.damp });
    else icon(x, y, ['.ll.', 'lmmd', 'mmdd', '.ss.'], { l, m, d, s: L.road.damp });
  }
  if (L.edge.kind !== 'none') for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) if (onRoad(x, y)) { // 旁邊的草或沙蓋過來
    const blade = L.edge.kind === 'blade';
    const b = Math.floor(x / 5), tip = 1 - Math.abs((((x % 5) + 0.5) / 5) * 2 - 1), dune = 2 + Math.sin(x * 0.16) * 1.2 + Math.sin(x * 0.07 + 2);
    if (!onRoad(x, y - 1) && !road(...cell(x, y - 6))) { const n = Math.round(blade ? 2 + (1 + rand(b, 5) * 4) * tip : dune); for (let j = 0; j < n; j++) put(x, y + j, L.edge.top[j === n - 1 ? 1 : 0]); }
    if (!onRoad(x, y + 1) && !road(...cell(x, y + 6))) { const n = Math.round(blade ? 1 + (1 + rand(b, 6) * 6) * tip : dune + 1); for (let j = 0; j < n; j++) put(x, y - j, L.edge.low[j === n - 1 ? 1 : 0]); }
  }
  if (L.slab) for (let x = x0; x < x1; x++) for (let y = y1; y > y0; y--) if (onRoad(x, y) && !onRoad(x, y + 1) && !road(...cell(x, y + 6))) { // 浮在天上的石板有厚度，底下是雲
    const n = L.slab + Math.round(HANG.cloud(x + 5) * 0.6);
    for (let j = 1; j <= n; j++) put(x, y + j, j < L.slab - 1 ? (j === 1 ? '#c99b4a' : (x + (j > 4 ? 9 : 0)) % 19 === 0 ? L.wall.crack : j > 5 ? L.wall.dark : L.wall.mid) : j === n ? L.top.low : '#ffffff');
  }

  // 高台：1 上面、2 牆
  const part = new Uint8Array(w * h);
  const depth = new Uint8Array(w * h); // 牆從上往下第幾格
  const curve = (v, k) => 1.2 + Math.sin(v * 0.19 + k * 2) * 1.2 + Math.sin(v * 0.47 + k) * 0.8;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const [cx, cy] = cell(x, y);
    const [mx, my] = [x - left - cx * tw, y - top - cy * th];
    if (high(cx, cy) && !high(cx, cy + 1) && my >= th - WALL) {
      const sink = Math.max(0, my - th + 7) * 0.7; // 牆腳往內收
      if ((!high(cx - 1, cy) && mx < 2 + curve(y, 1) * 0.6 + sink) || (!high(cx + 1, cy) && mx > tw - 3 - curve(y, 2) * 0.6 - sink)) continue;
      part[y * w + x] = 2;
      depth[y * w + x] = my - th + WALL;
      put(x, y, ROCK[L.rock](x, my - th + WALL, L.wall));
      continue;
    }
    const uy = Math.floor((y + LIFT - top) / th);
    if (!high(cx, uy)) continue;
    const d = inside((a, b) => b > uy || high(a, b), cx, uy, mx, y + LIFT - top - uy * th, 11, curve);
    if (d < 0) continue;
    part[y * w + x] = 1;
    const n = d < 2.2 ? 9 : 5 - d + Math.sin(x * 0.4) * 1.6 + ((x + y) % 2) * 1.4; // 邊緣受光，交界處一格一格錯開
    put(x, y, n > 8 ? L.top.lip : n > 0 ? L.top.sun : L.top.base);
  }
  const is = (x, y, k) => x >= 0 && x < w && part[y * w + x] === k;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { // 描邊，和牆腳的影子
    if (part[y * w + x]) continue;
    if (is(x - 1, y, 1) || is(x + 1, y, 1) || is(x, y + 1, 1)) put(x, y, L.top.line);
    else if (is(x - 1, y, 2) || is(x + 1, y, 2) || is(x, y - 1, 2)) put(x, y, L.wall.crack);
    else for (let j = 2; j < 8; j++) if (is(x - 2, y - j, 2)) { put(x, y, blend(at(x, y), '#1f2a4a', 0.4 - j * 0.03)); break; }
  }
  const hang = x => Math.round(HANG[L.hang](x + 700));
  for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) if (is(x, y, 2)) { // 從高台邊緣垂下來的
    const [v, n] = [depth[y * w + x], hang(x)];
    if (v < n) put(x, y, v < 2 ? L.top.lip : v < n - 3 ? L.top.sun : v < n - 1 ? L.top.base : L.top.low);
    else if (v <= n || v < Math.max(hang(x - 1), hang(x + 1))) put(x, y, L.top.line);
  }
  rows.forEach((line, cy) => [...line].forEach((ch, cx) => {
    const [px, py] = [left + cx * tw, top + cy * th];
    const corners = (y, low, color) => { for (const [a, b, s, t] of [[7, 7, 1, 1], [tw - 8, 7, -1, 1], [7, low, 1, -1], [tw - 8, low, -1, -1]]) for (let i = 0; i < 6; i++) { put(px + a + s * i, y + b, color); if (i < 5) put(px + a, y + b + t * i, color); } };
    if (ch === '=') corners(py, th - 9, L.road.pit); // 四個角有淡淡的記號：這裡能站人
    if (ch !== 'H') return;
    const [y, open] = [py - LIFT, !high(cx, cy + 1)];
    corners(y, open ? th - 13 : th - 5, id === 'shamayim' ? '#a9b8ec' : L.top.lip);
    DECO[id].forEach(([art, key, rate], i) => {
      if (rand(cx * 3 + i, cy + 20) > rate) return;
      const big = art.length > 3;
      icon(px + 9 + Math.round(rand(cx * 5 + i, cy + 3) * (tw - 18 - art[0].length)), y + (big ? 4 : 12) + Math.round(rand(cx + i * 7, cy) * (big ? 4 : th - 38)), art, key);
    });
    if (!open || !L.vine) return;
    for (let k = 0; k < 2; k++) { // 藤蔓、海草、金色的星星串
      if (rand(cx + k * 7, cy + 30) > L.vine.rate) continue;
      const vx = px + 10 + Math.round(rand(cx + k, cy + 31) * 20) + k * 32, n = 13 + Math.round(rand(cx + k, cy + 32) * 11);
      const [a, b] = L.vine.leaf, line2 = L.vine.line, sx = j => vx + Math.round(Math.sin(j / 4 + k) * 1.6);
      for (let j = 0; j <= n; j++) {
        const [i, q] = [sx(j), py + th - WALL + 1 + j];
        put(i - 1, q, line2); put(i + 1, q, line2); put(i, q, j === n ? line2 : L.vine.stem);
        if (j % 5 === 3 && j < n - 1) j % 2 ? icon(i + 1, q - 1, ['.LL.', 'LaaL', 'LbL.', '.L..'], { L: line2, a, b }) : icon(i - 4, q - 1, ['.LL.', 'LaaL', '.LbL', '..L.'], { L: line2, a, b });
      }
    }
  }));
  return toCanvas(g);
}

// 傷害數字 ----------------------------------------------------------------

const RING = (x, y, a, b, r) => both(oval(x, y, a, b), not(oval(x, y, a - r, b - r * 0.94)));
const LINES = { // 每個數字的筆畫，座標 0～1
  1: [[0.16, 0.24], [0.56, 0.04], [0.56, 1]], 2: [[0.08, 0.24], [0.3, 0.03], [0.72, 0.03], [0.92, 0.26], [0.74, 0.52], [0.1, 0.97], [0.95, 0.97]],
  3: [[0.1, 0.05], [0.86, 0.05], [0.5, 0.42], [0.86, 0.54], [0.92, 0.78], [0.62, 0.98], [0.08, 0.92]], 4: [[0.72, 1], [0.72, 0], [0.04, 0.7], [1, 0.7]],
  5: [[0.9, 0.03], [0.2, 0.03], [0.14, 0.44], [0.66, 0.4], [0.93, 0.64], [0.72, 0.97], [0.08, 0.95]], 6: [[0.8, 0], [0.36, 0.2], [0.1, 0.62]], 7: [[0.04, 0.03], [0.96, 0.03], [0.4, 1]], 9: [[0.2, 1], [0.64, 0.8], [0.9, 0.38]],
};
function digit(ch, x, y, w, h, r) {
  const list = LINES[ch] && chain(LINES[ch].map(([a, b]) => [x + r + a * (w - r * 2), y + r + b * (h - r * 2), r]));
  const k = r * 1.55; // 圓圈的粗細：中間的洞要留得夠大，縮小才認得出來
  if (ch === '+' || ch === '-') { const [m, c, q] = [x + w / 2, y + h * 0.54, w * 0.34]; const flat = limb(m - q, c, m + q, c, r); return ch === '-' ? flat : any(flat, limb(m, c - q, m, c + q, r)); }
  if (ch === '0') return RING(x + w / 2, y + h / 2, w / 2, h / 2, k);
  if (ch === '8') return any(RING(x + w / 2, y + h * 0.27, w * 0.45, h * 0.28, k), RING(x + w / 2, y + h * 0.7, w / 2, h * 0.31, k));
  if (ch === '6') return any(list, RING(x + w / 2, y + h * 0.66, w / 2, h * 0.35, k));
  if (ch === '9') return any(list, RING(x + w / 2, y + h * 0.34, w / 2, h * 0.35, k));
  return list;
}
const INKS = { // 上、中、下三階、外框
  hit: ['#ffffff', '#fff0b4', '#ffce5c', '#6a2743'], big: ['#fff9c2', '#ffbe3c', '#ff7a3a', '#6b1433'],
  hard: ['#f4f1f8', '#cbc4d8', '#9a91ae', '#41384f'], wet: ['#ffffff', '#a8e8ff', '#4fb0f2', '#1b3a78'],
  thorn: ['#fbffd8', '#c8ec7c', '#7cbc4a', '#2c5030'], zap: ['#ffffff', '#fff27a', '#ffc42e', '#3a3a9a'],
  heal: ['#f0ffe4', '#a4f09a', '#4cc87c', '#1c5648'], ouch: ['#ffe4e0', '#ff9a98', '#ec5470', '#5a1238'],
  burn: ['#ffe9a8', '#ff9f3c', '#f0642c', '#5a1c14'], blaze: ['#fff0fa', '#ff9ad6', '#ec4fa8', '#5a1246'], // 灼燒、疊滿的灼燒
};
const nums = new Map();
// big：外面多一圈亮邊
export function number(n, kind, h, big = false) {
  const key = `${n}/${kind}/${h}/${big}`;
  if (nums.size > 600) nums.clear(); // 打越久數字越多種，不要一直留著
  if (!nums.has(key)) nums.set(key, drawNumber(n, kind, h, big));
  return nums.get(key);
}
function drawNumber(n, kind, h, big) {
  const s = String(n);
  const [w, r] = [Math.round(h * 0.78), h * 0.128];
  const step = w + 1;
  const [a, b, c, line] = INKS[kind];
  const g = grid(Math.ceil(step * s.length) + 12, Math.ceil(h) + 14, 7, 6);
  [...s].forEach((ch, i) => { // 一高一低，看起來會跳
    const y = i % 2 ? 1.5 : -1;
    const f = digit(ch, i * step, y, w, h, r);
    stamp(g, f, b, line, [[(i2, j) => j < y + h * 0.36, a], [(i2, j) => j > y + h * 0.68, c]]);
  });
  const halo = (color, from) => { const old = [...g.a]; old.forEach((v, i) => { if (!v && [i - 1, i + 1, i - g.w, i + g.w].some(k => from(old[k]))) g.a[i] = color; }); };
  halo(line, v => v === line);
  if (big) halo('#fff6dc', Boolean);
  return { img: toCanvas(g), mid: g.w / 2, foot: g.h - 6 };
}

// 黑霧散掉：一團一團往外散開，越來越小
export function smoke(i) {
  return keep(`smoke/${i}`, () => {
    const g = grid(120, 100, 56, 60);
    const [far, r] = [[15, 24, 33, 40][i], [10.5, 8, 5, 2.4][i]];
    const list = Array.from({ length: 8 }, (_, k) => { const a = k * 0.785 + 0.3, n = k % 2 ? 1 : 0.8; return [[0, 0, 1], [0.24, 0.12, 0.62], [-0.2, -0.16, 0.5]].map(([dx, dy, q]) => [Math.cos(a + dx) * far * n * (1 + dy), Math.sin(a + dx) * far * n * 0.8 * (1 + dy) - i * 4, r * q * (k % 3 ? 1 : 0.7)]); }).flat();
    puffs(g, list, { f: '#8f70cc', d: '#7354b4', l: '#c0a8ee', line: '#6245a2' });
    return { img: toCanvas(g), mid: 60, foot: 56 };
  });
}

// 打擊光：第一格是整片白的星芒，再撐大變黃，最後只剩飛散的尖角
export function burst(i, r) {
  return keep(`burst/${i}/${r}`, () => {
    const R = Math.ceil(r * 1.7);
    const g = grid(R * 2, R * 2, R, R);
    const star = (a, b, n, turn) => poly(...Array.from({ length: n * 2 }, (_, k) => { const t = turn + (k * Math.PI) / n, d = (k % 2 ? b : a) * (k % 4 === 2 ? 0.72 : 1); return [Math.cos(t) * d, Math.sin(t) * d]; }));
    if (i === 0) stamp(g, star(r, r * 0.48, 8, 0.2), '#ffffff', '#ffe46a');
    if (i === 1) { stamp(g, star(r * 1.35, r * 0.46, 8, 0.2), '#ffe46a', '#ff9a3c'); stamp(g, star(r * 0.8, r * 0.36, 8, 0.2), '#ffffff', null); }
    if (i === 2) for (let k = 0; k < 8; k++) { const t = 0.2 + (k * Math.PI) / 4, [c, s] = [Math.cos(t), Math.sin(t)], n = k % 2 ? 1 : 1.25; stamp(g, poly([c * r * 0.8 * n - s * 2, s * r * 0.8 * n + c * 2], [c * r * 1.3 * n, s * r * 1.3 * n], [c * r * 0.8 * n + s * 2, s * r * 0.8 * n - c * 2]), k % 2 ? '#ffffff' : '#ffe46a', '#ff9a3c'); }
    return { img: toCanvas(g), mid: R, foot: R };
  });
}

// 霧的入口：一大團翻滾的黑霧，裡面有眼睛在看。i 是 0～15
export function fog(i) {
  return keep(`fog/${i}`, () => {
    const g = grid(184, 116, 80, 98);
    const turn = (i / 16) * Math.PI * 2;
    const list = Array.from({ length: 11 }, (_, k) => { const a = turn * (k % 2 ? 1 : -1) + k * 1.9, far = 0.45 + (k % 4) * 0.2; return [Math.cos(a) * 26 * far, -32 + Math.sin(a) * 22 * far, 14 - (k % 4) * 2.2]; });
    const deep = { f: '#3b2266', d: '#29154c', l: '#57389a', line: '#1c0d38' }, thin = { f: '#5a3a94', d: '#432a76', l: '#8a68c8', line: '#2c1650' };
    puffs(g, list.map(([x, y, r]) => [x * 1.18, y + 2, r + 3]), thin);
    puffs(g, list, deep);
    if (i % 8 !== 3) for (const [x, y] of [[-8, -34], [6, -34]]) dots(g, x, y - Math.round(Math.sin(turn) * 1.5), ['p..', 'ppp', '.pp'].map(r => (x > 0 ? [...r].reverse().join('') : r)), { p: '#ff6ad2' });
    return { img: toCanvas(g), mid: 80, foot: 98 };
  });
}
