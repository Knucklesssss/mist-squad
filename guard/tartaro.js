// 塔塔羅的夥伴：地底下的人，都是兩隻腳站著的。犬裔、提燈人、守門人、冥河邊的花、男爵、鐵匠、領主、擺渡人、剪線的人、操偶師、共鳴咒師
import { any, both, box, chain, dots, every, limb, not, oval, poly, stamp, put, tint } from '../squad/js/art/grid.js';
import { shoe } from '../squad/js/art/body.js';
import { GOLD, leaf, lit } from '../squad/js/art/shade.js';
import { BASH, CAST, LASH, SWING, back, bodice, cape, hair, held, patch, puppet, skirt, stick } from './wear.js?v=eff1b26a';

const COAL = { f: '#4a4058', d: '#342c44', l: '#786c8c', line: '#1c1628' };
const EMBER = { f: '#ff8a3c', d: '#dc5a28', l: '#ffd27a', line: '#7a2a1c' };
const WINE = { f: '#b83a50', d: '#8a2844', l: '#e87078', line: '#48142c' };
const IRON = { f: '#8c8ca8', d: '#66667e', l: '#c4c4d8', line: '#30304a' };
const IVORY = { f: '#fff4e4', d: '#e2ccb4', l: '#ffffff', line: '#80604e' };
const WOOD = { f: '#a86c4a', d: '#7e4c36', l: '#d49c70', line: '#40241e' };
const boots = (c, tall = 6) => shoe(tall, { fill: c.f, dark: c.d, light: c.l, sole: c.line, line: c.line });
// 火苗：外紅、中橘、裡面黃白；t 是往旁邊歪幾格
const flame = (g, x, y, k = 1, t = 0, c = ['#ff6a3c', '#ffb03c', '#fff4b0', '#8c2a24']) => {
  const f = (s, dy) => poly([x - 4 * s * k, y], [x - 4.8 * s * k, y - 4 * s * k], [x - (2 - t) * s * k, y - 7 * s * k], [x + t, y - 12 * s * k + dy], [x + 2.6 * s * k, y - 7 * s * k], [x + 4.8 * s * k, y - 4 * s * k], [x + 4 * s * k, y]);
  stamp(g, f(1, 0), c[0], c[3]); stamp(g, f(0.66, 0.6), c[1], null); if (k > 0.6) stamp(g, f(0.34, 0.6), c[2], null);
};
const STYX = ['#3fb8a8', '#8ceccc', '#f0fff4', '#1a5458']; // 冥河的火是青色的

// 歐絲拉：犬裔，兩隻手套是兩隻小狗頭，咬住就不放
const MUTT = { f: '#6a5a78', d: '#4c3f5c', l: '#a090b0', line: '#261c34' };
const PUP = { f: '#94809c', d: '#6e5c7c', l: '#ccb8cc', line: MUTT.line };
const pup = (g, x, y, open) => { // 狗頭手套
  const f = any(oval(x, y, 6, 5.4), oval(x + 4.4, y + 1.6, 4.6, 3.4));
  for (const d of [-1, 1]) stamp(g, ...lit(poly([x - 1 + d * 3 - 2.4, y - 3], [x - 1 + d * 4.4, y - 10], [x - 1 + d * 3 + 2.4, y - 3]), EMBER, 1));
  stamp(g, f, PUP.f, PUP.line, [[(i, j) => !f(i + 1.4, j + 1.6), PUP.d], [oval(x - 2, y - 2.4, 2, 1.2), PUP.l]]);
  if (open) stamp(g, poly([x + 2, y + 1], [x + 9, y - 1], [x + 9, y + 5]), '#ffb03c', '#8c2a24');
  dots(g, Math.round(x), Math.round(y) - 1, ['y..y', 'y..y'], { y: '#ffd24c' });
  dots(g, Math.round(x) + 6, Math.round(y), ['kk'], { k: '#1c1628' });
};
export const orthra = {
  C: { hair: MUTT.f, hairM: '#5c4c6a', hairD: '#453854', hairDD: '#332840', hairL: '#b8a8c8', hairLine: MUTT.line, eyeD: '#b03a18', eye: '#ff8a2c', eyeL: '#ffe07a', pupil: '#4a1410' },
  rest: { armB: [52, 60], armF: [20, 60] },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'], open: ['wRw', 'oRo'] },
  sleeve: { r: [2.6, 3.4], fill: EMBER.f, dark: EMBER.d, line: EMBER.line, cuff: COAL.f, trim: 1.6, short: 3 },
  leg: { sockAt: 0.4, sock: COAL.f, sockD: COAL.d, sockLine: COAL.line, band: EMBER.f, shoe: boots(MUTT, 5) },
  behind({ g, p, b }) { // 尾巴尖是燒著的炭
    const w = p.tail, f = chain([[33, 67 + b, 2.8], [25, 71 + b, 4], [16 - w * 0.5, 66 + b, 4.6], [13 - w, 56 + b, 3.6], [15 - w * 1.4, 49 + b, 1.6]]);
    stamp(g, f, MUTT.f, MUTT.line, [[(x, y) => !f(x + 1.8, y + 1.8), MUTT.d], [(x, y) => !f(x - 1.4, y - 1), MUTT.l], [(x, y) => y < 57 + b + (Math.round(x) % 2) * 2, EMBER.f], [(x, y) => y < 53 + b, EMBER.l]]);
  },
  hairBack: back('wild', EMBER.f),
  skirt: skirt(COAL, { bottom: 10, h: 9, n: 5, hem: EMBER.f }),
  top: bodice(COAL, { front: EMBER.f, belt: WINE.f, buckle: GOLD.f }),
  over(g, cx, y) { // 項圈和兩塊名牌
    const f = oval(cx, y + 1.6, 7, 2.6); stamp(g, f, WINE.f, WINE.line, [[(x, j) => j > y + 2.2, WINE.d], [(x, j) => every(4)(x - cx) && Math.round(j - y) === 1, GOLD.l]]);
    for (const d of [-1, 1]) stamp(g, oval(cx + d * 2.4, y + 6, 1.8, 1.8), GOLD.f, GOLD.line);
  },
  ears({ g, p, hx, hy, C }) { // 尖尖的狗耳，一邊的尖端折下來
    const e = p.ear, X = hx + 35.5;
    for (const d of [-1, 1]) {
      const f = poly([X + d * 17, hy + 32], [X + d * (18 + e), hy + 11 + e * 1.4], [X + d * 5, hy + 23]);
      stamp(g, f, C.hair, C.hairLine, [[poly([X + d * 14.6, hy + 28], [X + d * (15.6 + e), hy + 17 + e * 1.4], [X + d * 9, hy + 24]), '#ffa07a'], [(x, y) => y < hy + 16 + e * 1.4, EMBER.f]]);
    }
    stamp(g, poly([X + 11 + e, hy + 16 + e], [X + 18 + e, hy + 11 + e * 1.4], [X + 23 + e, hy + 19 + e], [X + 17 + e, hy + 19 + e]), MUTT.d, C.hairLine);
  },
  hair: hair('wild', ({ g, hx, hy }) => { for (const [a, c, x, y] of [[20.6, 20, 23, 24], [30, 15.6, 31, 20], [39.6, 15, 39, 20], [49.6, 18.6, 47.4, 23]]) stamp(g, limb(hx + a, hy + c, hx + x, hy + y, 0.8, 1.8), EMBER.f, EMBER.line); }),
  hold({ g, p }) { pup(g, p.armF[0] - 1, p.armF[1], p.bite === 'F'); pup(g, p.armB[0] + 1, p.armB[1], p.bite === 'B'); },
  hand: () => true,
  moves: {
    attack: [
      { lean: -2, armB: [44, 56], armF: [18, 56], tail: -1 },
      { lean: 3, armB: [66, 53], armF: [22, 58], bite: 'B', tail: 3, hair: 2, ear: 1 },
      { lean: 3, armB: [50, 58], armF: [62, 56], bite: 'F', tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [54, 60], armF: [22, 60], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 1, 2, 1][i], armB: [56, 46 - i % 2], armF: [15, 46 - i % 2], bite: i % 2 ? 'B' : 'F', eye: 'shut', mouth: 'open', hair: i % 2, tail: i, ear: i % 2 })),
    win: { palm: false, armB: [54, 34], armF: [18, 34] },
  },
};

// 莉克妮：提燈人，頭髮像燭火，長竿上掛一盞燈
const lamp = (g, x, y, k, t, c, roof = WINE, glow = '#ffe9a4') => { // 一盞提燈
  stamp(g, oval(x, y, 9 * k, 9 * k), glow, null);
  stamp(g, any(box(x - 4, y - 5, x + 4, y + 5)), c ? '#e8fff4' : '#fff6cc', COAL.line, [[i => Math.abs(i - x) > 3, COAL.f]]);
  flame(g, x, y + 4, 0.62, t, c);
  stamp(g, poly([x - 6, y - 5], [x, y - 9.4], [x + 6, y - 5]), roof.f, roof.line, [[i => i > x + 1, roof.d]]);
  stamp(g, box(x - 5, y + 5, x + 5, y + 6.6), roof.f, roof.line);
};
export const lychnis = {
  C: { hair: '#ffb45a', hairM: '#ff9440', hairD: '#e06a30', hairDD: '#b8482a', hairL: '#fff0a8', hairLine: '#7c2e1c', eyeD: '#8c3060', eye: '#e0609c', eyeL: '#ffd0dc', pupil: '#40102c' },
  rest: { armB: [53, 58], aim: -84 },
  eyes: LASH.soft,
  sleeve: { r: [2.6, 4.8], fill: IVORY.f, dark: IVORY.d, line: IVORY.line, cuff: WINE.f, trim: 1.8 },
  leg: { sockAt: 0, sock: COAL.f, sockD: COAL.d, sockLine: COAL.line, band: GOLD.f, shoe: boots(WINE, 3) },
  hairBack: back('bob'),
  skirt: skirt(WINE, { bottom: 12, h: 13, hem: GOLD.f, mark: { c: EMBER.l, at: 5, n: 4 } }),
  top: bodice(IVORY, { front: WINE.f, belt: WINE.d, buckle: GOLD.f }),
  over: cape(WINE, GOLD.f),
  ears({ g, hx, hy, sw }) { // 兩束往上翹的燭火馬尾
    for (const d of [-1, 1]) {
      const X = hx + 35.5 + d * 17, s = -sw * 0.8, f = poly([X - d * 3, hy + 30], [X + d * 4, hy + 34], [X + d * 9 + s, hy + 26], [X + d * 7 + s, hy + 16], [X + d * 10 + s, hy + 6], [X + d * 2 + s, hy + 13], [X - d * 2 + s, hy + 21]);
      stamp(g, f, '#ff9440', '#7c2e1c', [[(x, y) => y < hy + 19, '#ffd070'], [(x, y) => y < hy + 12, '#fff4b0'], [(x, y) => !f(x + 2, y + 1) && y > hy + 19, '#e06a30']]);
      stamp(g, box(X - 2.4, hy + 28, X + 2.4, hy + 31), WINE.f, WINE.line);
    }
  },
  hair: hair('part'),
  crown({ g, hx, hy, sw }) { flame(g, hx + 36, hy + 23, 0.9, -sw * 0.5); stamp(g, box(hx + 31, hy + 21.4, hx + 41, hy + 24), GOLD.f, GOLD.line, [[(x, y) => y > hy + 22.6, GOLD.d]]); },
  hold({ g, p }) { // 長竿和燈
    const at = held(p); stick(g, at, -22, 26, 0.9, WOOD);
    const [x, y] = at(26), h = p.hair * 0.6 + p.tail * 0.4;
    stamp(g, limb(x, y, x + 7, y + 1, 0.8), WOOD.f, WOOD.line); stamp(g, limb(x + 7, y + 1, x + 7 - h, y + 5, 0.4), GOLD.f, GOLD.line);
    lamp(g, x + 7 - h, y + 14, p.big ? 1.3 : 1, h * 0.6);
  },
  moves: CAST,
};

// 瑟貝拉：守門人，盾牌就是一扇門，腰上一串鑰匙，帽子有三個尖
const GATE = { f: '#7c86b4', d: '#58628e', l: '#b8c2e4', line: '#262c50' };
export const cerbera = {
  C: { hair: '#f2e2d4', hairM: '#dcc4b8', hairD: '#b0948c', hairDD: '#8c706c', hairL: '#ffffff', hairLine: '#5c4244', eyeD: '#285890', eye: '#4c98dc', eyeL: '#c4f0ff', pupil: '#102848' },
  rest: { armB: [53, 60] },
  eyes: LASH.calm,
  sleeve: { r: [3, 4], fill: GATE.f, dark: GATE.d, line: GATE.line, cuff: GOLD.f, trim: 1.6 },
  leg: { sockAt: 0.2, sock: IVORY.f, sockD: IVORY.d, sockLine: IVORY.line, band: GATE.f, shoe: boots(IRON, 7) },
  behind({ g, p, b }) { const w = p.tail * 0.7, f = chain([[33, 67 + b, 3], [25, 72 + b, 4.4], [17 - w, 72 + b, 4.4], [12 - w * 1.4, 65 + b, 2.6]]); stamp(g, f, '#f2e2d4', '#5c4244', [[(x, y) => !f(x + 2, y + 2), '#b0948c'], [(x, y) => !f(x - 1, y - 1), '#ffffff']]); },
  hairBack: back('long'),
  skirt: skirt(GATE, { bottom: 12, h: 13, n: 5, hem: GOLD.f, band: IVORY.f }),
  top(g, cx, y) { // 制服、一串鑰匙
    bodice(GATE, { front: IVORY.f, belt: COAL.f, buckle: GOLD.f })(g, cx, y);
    for (const j of [3, 6, 9]) for (const d of [-1, 1]) dots(g, Math.round(cx + d * 3.6) - 1, Math.round(y) + j, ['yy'], { y: GOLD.f });
    stamp(g, both(oval(cx - 8, y + 14, 3, 3), not(oval(cx - 8, y + 14, 1.6, 1.6))), GOLD.f, GOLD.line);
    for (const [dx, n] of [[-10, 6], [-8, 8], [-6, 5]]) stamp(g, limb(cx + dx, y + 16, cx + dx, y + 16 + n, 0.6), GOLD.f, GOLD.line);
  },
  over: cape(COAL, GOLD.f, 11),
  ears({ g, p, hx, hy, C }) { // 垂下來的大狗耳
    for (const d of [-1, 1]) { const X = hx + 35.5 + d * 14, e = p.ear, f = poly([X, hy + 24], [X + d * 7, hy + 25], [X + d * (10 + e), hy + 35], [X + d * (8 + e), hy + 44], [X + d * 3, hy + 41], [X + d * 1.6, hy + 33]); stamp(g, f, C.hairM, C.hairLine, [[(x, y) => !f(x + d * 1.6, y + 2), C.hairD], [(x, y) => !f(x - 1, y - 1.4), C.hair]]); }
  },
  hair: hair('side'),
  crown({ g, hx, hy }) { // 三個尖角的守衛帽
    const X = hx + 35.5, f = any(poly([X - 14, hy + 25], [X - 12.6, hy + 11], [X - 6, hy + 18], [X, hy + 8], [X + 6, hy + 18], [X + 12.6, hy + 11], [X + 14, hy + 25]));
    stamp(g, f, GATE.f, GATE.line, [[(x, y) => !f(x + 2, y + 1), GATE.d], [(x, y) => !f(x - 1.4, y - 1), GATE.l], [(x, y) => y > hy + 22, COAL.f]]);
    for (const [x, y] of [[-12.6, 10], [0, 7], [12.6, 10]]) stamp(g, oval(X + x, hy + y, 2, 2), GOLD.f, GOLD.line);
    patch(g, X + 0.5, hy + 19, ['.LLL.', 'LyyyL', 'LyLyL', '.LyL.', '.LyL.', '.LLL.'], { L: GOLD.line, y: GOLD.f });
  },
  hold({ g, p }) { // 一扇門：拱形、鐵條、鑰匙孔、三個狗頭門環
    const [x, y] = [p.armB[0] + 2, p.armB[1]], f = any(both(oval(x, y - 7, 11, 11), (i, j) => j < y - 6), box(x - 11, y - 7, x + 11, y + 16));
    stamp(g, f, WOOD.f, WOOD.line, [[(i, j) => !f(i + 2.4, j + 1), WOOD.d], [(i, j) => every(5)(i - Math.round(x)), WOOD.d], [(i, j) => !f(i - 1.4, j - 1.4), WOOD.l]]);
    for (const j of [-8, 11]) stamp(g, both(f, box(x - 12, y + j, x + 12, y + j + 3)), IRON.f, IRON.line, [[(i, k) => k > y + j + 1.6, IRON.d], [(i) => every(5)(i - Math.round(x) + 2), IRON.l]]);
    patch(g, x, y + 2, ['.LLLLL.', 'LyyyyyL', 'LyLLLyL', 'LyLLLyL', 'LyyLyyL', 'LyyLyyL', 'LyyyyyL', '.LLLLL.'], { L: GOLD.line, y: GOLD.f });
    for (const d of [-1, 0, 1]) patch(g, x + d * 7, y - 11 - (d ? 0 : 3), ['L...L', 'LLLLL', 'LrLrL', '.LLL.'], { L: COAL.f, r: '#ff7a4a' });
  },
  hand: (k, at, how, side) => side === 'B',
  moves: BASH,
};

// 雅芙黛：冥河邊的白花，捧著一盞青色的花燈
const PALE = { f: '#e4e0f8', d: '#b4acdc', l: '#ffffff', line: '#5c5490' };
const RIVER = { f: '#4aa8a0', d: '#2f7c80', l: '#a4e8d4', line: '#1a4650' };
const bloom = (g, x, y, k = 1) => { // 六瓣的白花
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 - Math.PI / 2, [dx, dy] = [Math.cos(a), Math.sin(a)]; stamp(g, leaf(x, y, dx * 7 * k, dy * 6.4 * k, 0.4), '#ffffff', PALE.line, [[(p, q) => Math.abs((p - x) * dy - (q - y) * dx) < 0.6, '#c89ab8']]); }
  stamp(g, oval(x, y, 1.6 * k + 0.4, 1.6 * k + 0.4), GOLD.f, GOLD.line);
};
export const asphodel = {
  C: { hair: PALE.f, hairM: '#cfc8ee', hairD: '#a098d0', hairDD: '#7e76b4', hairL: '#ffffff', hairLine: PALE.line, eyeD: '#1c6c6c', eye: '#48b8a8', eyeL: '#d4ffec', pupil: '#0c3438' },
  rest: { armB: [45, 62], armF: [27, 62], cup: [36, 62] },
  eyes: LASH.calm,
  sleeve: { r: [2.6, 5], fill: IVORY.f, dark: PALE.d, line: PALE.line, cuff: RIVER.l, drop: 8, trim: 1.6 },
  leg: { sockAt: 0, sock: PALE.f, sockD: PALE.d, sockLine: PALE.line, band: RIVER.f, shoe: boots(RIVER, 2) },
  hairBack: back('long', RIVER.l),
  skirt: skirt({ f: '#fbf8ff', d: '#cfc8ee', l: '#ffffff', line: PALE.line }, { bottom: 13, h: 16, n: 5, hem: RIVER.f, band: RIVER.l }),
  top: bodice({ f: '#fbf8ff', d: '#cfc8ee', l: '#ffffff', line: PALE.line }, { front: RIVER.f, belt: RIVER.d, buckle: GOLD.f }),
  over: cape(PALE, RIVER.f, 11),
  hair: hair('hime'),
  crown({ g, hx, hy }) { // 頭紗和三朵白花
    for (const m of [0, 1]) { const q = (x, y) => [hx + (m ? 71 - x : x), hy + y], f = poly(q(34, 20), q(24, 22), q(17, 30), q(14, 44), q(15, 58), q(19, 57), q(20, 42), q(23, 30)); stamp(g, f, RIVER.l, RIVER.line, [[(x, y) => every(3)(y - hy) && every(2)(x), '#ffffff'], [(x, y) => y > hy + 54, GOLD.f]]); }
    bloom(g, hx + 24, hy + 23, 0.8); bloom(g, hx + 47, hy + 23, 0.8); bloom(g, hx + 35.5, hy + 19, 1.05);
  },
  hold({ g, p }) { // 花燈：青色的火在花心
    const [x, y] = p.cup;
    for (const d of [-1, 1]) stamp(g, leaf(x, y + 7, d * 7, -12, 0.4), PALE.f, PALE.line);
    flame(g, x, y + 2, (p.hot ?? 0.9) + 0.3, p.hair * 0.6, STYX);
    for (const [dx, dy] of [[-12, -5], [12, -5], [0, -5]]) stamp(g, leaf(x, y + 7, dx, dy, 0.44), '#ffffff', PALE.line, [[(i, j) => j > y + 5, '#c89ab8']]);
  },
  moves: {
    attack: [
      { lean: -1, armB: [46, 62], armF: [27, 62], cup: [36, 62], hot: 1, tail: -1 },
      { lean: 2, armB: [57, 53], armF: [42, 56], cup: [50, 54], hot: 1.5, tail: 3, hair: 2 },
      { lean: 2, armB: [57, 54], armF: [42, 57], cup: [50, 55], hot: 1.2, tail: 2, hair: 2 },
      { lean: 1, armB: [48, 57], armF: [31, 58], cup: [40, 57], hot: 0.8, tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [46, 24 - i % 2], armF: [27, 24 - i % 2], cup: [37, 14 - [0, 2, 3, 1][i]], hot: 1.4, eye: 'shut', mouth: 'small', hair: i % 2, tail: i })),
    hurt: { cup: [38, 60] }, dizzy: { cup: [36, 64], armB: [45, 65], armF: [27, 65], hot: 0.4 }, win: { palm: false, armB: [46, 30], armF: [26, 30], cup: [36, 18] },
  },
};

// 巴蘿娜：地獄男爵，決鬥高手。短彎角、斜戴的高禮帽、燕尾服，細劍燒得發紅
const DUSK = { f: '#3c3454', d: '#292240', l: '#665c88', line: '#151024' };
const horns = (g, pts, c = IVORY) => { const f = chain(pts); stamp(g, f, c.f, c.line, [[(x, y) => !f(x + 1.4, y + 1.2), c.d], [(x, y) => every(4)(x + y), c.d], [(x, y) => !f(x - 1, y - 1), c.l]]); };
const HORN = { f: '#d8505c', d: '#a03450', l: '#ff9a8c', line: '#4c1430' };
export const barona = {
  C: { hair: '#f4e6ea', hairM: '#dcc4d0', hairD: '#b494a8', hairDD: '#907086', hairL: '#ffffff', hairLine: '#5c3c54', eyeD: '#8c1c34', eye: '#e8384c', eyeL: '#ffb4a4', pupil: '#3c0818' },
  rest: { armB: [53, 57], armF: [27, 61], aim: -58 },
  eyes: LASH.calm,
  sleeve: { r: [2.6, 3.6], fill: DUSK.f, dark: DUSK.d, line: DUSK.line, cuff: IVORY.f, trim: 2 },
  leg: { sockAt: 0, sock: IVORY.f, sockD: IVORY.d, sockLine: IVORY.line, band: DUSK.f, shoe: boots(DUSK, 8) },
  behind({ g, p, b }) { // 細尾巴，尾端一個尖
    const w = p.tail, [x, y] = [9 - w * 1.4, 54 + b];
    stamp(g, chain([[33, 67 + b, 1.4], [24, 74 + b, 1.3], [15 - w * 0.6, 71 + b, 1.2], [11 - w * 1.2, 61 + b, 1], [x, y, 0.8]]), WINE.f, WINE.line);
    stamp(g, poly([x - 5, y + 2], [x, y - 8], [x + 5, y + 2], [x, y]), WINE.f, WINE.line, [[i => i > x, WINE.d]]);
  },
  back(g, cx, y0, { p, b }) { // 燕尾
    const w = p.hair; for (const d of [-1, 1]) stamp(g, poly([cx + d * 2, y0 + 10], [cx + d * 9, y0 + 10], [cx + d * 12 - w, 79 + b], [cx + d * 7 - w, 82 + b], [cx + d * 3, 70 + b]), DUSK.f, DUSK.line, [[() => d > 0, DUSK.d], [(x, y) => y > 77 + b, WINE.f]]);
  },
  hairBack: back('bob'),
  skirt: skirt(DUSK, { bottom: 9.4, h: 8.6, n: 5, hem: WINE.f }),
  top(g, cx, y) { bodice(DUSK, { front: IVORY.f, belt: WINE.f, buckle: GOLD.f })(g, cx, y); for (const d of [-1, 1]) stamp(g, poly([cx + d * 2.4, y], [cx + d * 6, y], [cx + d * 3, y + 9]), WINE.f, WINE.line, [[() => d > 0, WINE.d]]); },
  over(g, cx, y) { // 荷葉領巾和紅寶石
    for (const [r, j] of [[4.6, 6.6], [3.8, 3]]) stamp(g, poly([cx - 2, y + j - 3], [cx + 2, y + j - 3], [cx + r, y + j + 2], [cx + r * 0.4, y + j + 1], [cx, y + j + 3], [cx - r * 0.4, y + j + 1], [cx - r, y + j + 2]), IVORY.f, IVORY.line, [[x => x > cx + 1, IVORY.d]]);
    stamp(g, oval(cx, y + 1.6, 2, 2), '#ff5064', WINE.line, [[(x, j) => x < cx && j < y + 1.4, '#ffd0c8']]);
    for (const d of [-1, 1]) { stamp(g, oval(cx + d * 8, y + 3, 4, 2.4), GOLD.f, GOLD.line, [[(x, j) => j > y + 3.4, GOLD.d]]); for (const i of [-2, 0, 2]) stamp(g, limb(cx + d * 8 + i, y + 5, cx + d * 8 + i, y + 7.4, 0.4), GOLD.f, null); }
  },
  hair: hair('side'),
  crown({ g, hx, hy }) { // 短彎角、斜戴的高禮帽
    const X = hx + 35.5;
    for (const d of [-1, 1]) horns(g, [[X + d * 13, hy + 24, 3], [X + d * 19, hy + 21, 2.6], [X + d * 21, hy + 15, 1.6], [X + d * 18.6, hy + 11, 0.8]], HORN);
    const brim = limb(X - 9, hy + 21.6, X + 13, hy + 18, 1.8), body = poly([X - 4, hy + 20], [X - 5.6, hy + 4], [X + 9, hy + 2], [X + 10, hy + 17.6]);
    stamp(g, body, DUSK.f, DUSK.line, [[x => x > X + 5, DUSK.d], [x => x < X - 3, DUSK.l], [(x, y) => y > hy + 14.6 - (x - X) * 0.14, WINE.f]]);
    stamp(g, brim, DUSK.f, DUSK.line, [[(x, y) => y > hy + 20.6 - (x - X) * 0.16, DUSK.d]]);
    stamp(g, leaf(X - 3, hy + 16, -9, -9, 0.34), '#ff8a4c', EMBER.line, [[(x, y) => y < hy + 11, '#ffd27a']]);
  },
  hold({ g, p }) { // 細劍，劍身燒紅
    const at = held(p), f = poly(at(2, -1), at(22, -0.9), at(29, 0), at(22, 0.9), at(2, 1));
    stamp(g, f, '#ffe0b0', '#9c3a28', [[(i, j) => at.u(i, j) > 14, '#ffa050'], [(i, j) => at.v(i, j) > 0.2, '#f0703c']]);
    stamp(g, both(oval(...at(1), 4, 4), not(oval(...at(1), 2.2, 2.2))), GOLD.f, GOLD.line); stick(g, at, -4, 0, 0.9, DUSK);
  },
  moves: { ...SWING, attack: [
    { lean: -2, armB: [48, 54], armF: [23, 52], aim: -8, tail: -1 },
    { lean: 4, armB: [64, 54], armF: [18, 50], aim: -4, tail: 3, hair: 2 },
    { lean: 4, armB: [66, 55], armF: [18, 51], aim: 2, tail: 3, hair: 2 },
    { lean: 1, armB: [54, 56], armF: [24, 58], aim: -40, tail: 1 }] },
};

// 辛黛拉：鐵匠，背上背著小火爐，煙囪冒煙，一把大鐵鎚
export const cindra = {
  C: { hair: '#f0705c', hairM: '#d8544c', hairD: '#a83840', hairDD: '#842a38', hairL: '#ffb89c', hairLine: '#4c1a28', eyeD: '#7a4a10', eye: '#e8a82c', eyeL: '#fff0a0', pupil: '#3c2008', skin: '#ffe2c4', skinD: '#e8ae88' },
  rest: { armB: [53, 59], aim: -76 },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'] },
  glove: { L: WOOD.line, s: '#d89858', d: WOOD.f },
  sleeve: { r: [2.6, 3.6], fill: IVORY.f, dark: IVORY.d, line: IVORY.line, cuff: WOOD.f, short: 4, trim: 1.8 },
  leg: { sockAt: 0.3, sock: COAL.f, sockD: COAL.d, sockLine: COAL.line, band: WOOD.f, shoe: boots(WOOD, 6) },
  behind({ g, b, p }) { // 小火爐和煙囪
    const f = box(12, 47 + b, 34, 71 + b);
    for (const [x, y, r] of [[14 - p.hair, 20 + b, 3.6], [11 - p.hair * 1.6, 13 + b, 4.4], [15 - p.hair * 2, 7 + b, 3]]) stamp(g, oval(x, y, r, r), '#cfc6d8', '#8c8098', [[(i, j) => j < y - r * 0.3, '#f2ecf6']]);
    stamp(g, box(12, 26 + b, 18, 48 + b), IRON.f, IRON.line, [[x => x > 15.6, IRON.d], [(x, y) => y < 28.6 + b, IRON.l]]);
    stamp(g, f, IRON.d, IRON.line, [[x => x < 14, IRON.f], [(x, y) => every(6)(x) && every(6)(Math.round(y - b)), IRON.l]]);
    stamp(g, oval(19, 60 + b, 6, 6.4), '#ff9a3c', COAL.line, [[oval(19, 62 + b, 3.6, 3.6), '#fff0a0'], [(x) => every(4)(x), COAL.f]]);
  },
  hairBack: back('bob'),
  skirt: skirt(COAL, { bottom: 11, h: 11, n: 5, hem: EMBER.f }),
  top: bodice(IVORY, { belt: WOOD.d }),
  over(g, cx, y, { b }) { // 皮圍裙
    const f = poly([cx - 4, y + 3], [cx + 4, y + 3], [cx + 6, y + 11], [cx + 8, 73 + b], [cx - 8, 73 + b], [cx - 6, y + 11]);
    for (const d of [-1, 1]) stamp(g, limb(cx + d * 4, y + 4, cx + d * 5, y, 0.8), WOOD.f, WOOD.line);
    stamp(g, f, WOOD.f, WOOD.line, [[x => x > cx + 3, WOOD.d], [(x, j) => !f(x - 1.4, j), WOOD.l], [(x, j) => Math.round(j - y) === 11, WOOD.line]]);
    stamp(g, box(cx - 4, y + 14, cx + 4, y + 19), WOOD.d, WOOD.line); dots(g, Math.round(cx) - 2, Math.round(y) + 11, ['i.t', 'i.t'], { i: IRON.l, t: EMBER.f });
  },
  hair: hair('tuft', ({ g, hx, hy }) => { for (const d of [-1, 1]) stamp(g, limb(hx + 35.5 + d * 14, hy + 40, hx + 35.5 + d * 15, hy + 49, 2.6, 1), '#ffb03c', '#842a38'); }),
  crown({ g, hx, hy, sw }) { // 高馬尾、頭巾
    const s = -sw, f = poly([hx + 38, hy + 22], [hx + 48, hy + 14 + s * 0.3], [hx + 58 + s, hy + 15], [hx + 63 + s, hy + 25], [hx + 60 + s * 1.4, hy + 36], [hx + 56 + s, hy + 28], [hx + 50, hy + 24]);
    stamp(g, f, '#d8544c', '#4c1a28', [[(x, y) => y > hy + 27, '#ffb03c'], [(x, y) => !f(x, y - 1.6), '#ffb89c']]);
    const band = chain([[hx + 20.6, hy + 32, 2], [hx + 26, hy + 26, 2.2], [hx + 35.5, hy + 23.6, 2.2], [hx + 45, hy + 26, 2.2], [hx + 50.4, hy + 32, 2]]);
    stamp(g, band, '#3f7ca8', '#1c3a58', [[(x, y) => every(5)(x) && every(2)(y), '#ffffff'], [(x) => x > hx + 42, '#2f5e88']]);
  },
  hold({ g, p }) { // 大鐵鎚，敲擊面燒紅
    const at = held(p); stick(g, at, -10, 16, 1.1, WOOD);
    const f = poly(at(14, -8), at(23, -8), at(23, 8), at(14, 8)); stamp(g, f, IRON.f, IRON.line, [[(i, j) => at.u(i, j) < 17, IRON.d], [(i, j) => at.u(i, j) > 21, IRON.l], [(i, j) => Math.abs(at.v(i, j)) > 5.4, EMBER.f], [(i, j) => Math.abs(at.v(i, j)) > 6.8, EMBER.l]]);
  },
  moves: SWING,
};

// 多米娜：地獄領主。往上彎的大角、一頂火冠、蝙蝠翅膀、拖地長袍，權杖上關著一團火
const ROYAL = { f: '#7a2a5c', d: '#561c48', l: '#b85488', line: '#2c0c28' };
export const domina = {
  C: { hair: '#3c2c50', hairM: '#322244', hairD: '#241736', hairDD: '#1a1028', hairL: '#8468a0', hairLine: '#120a1e', eyeD: '#a8480c', eye: '#ffa424', eyeL: '#fff2a0', pupil: '#4a1408' },
  rest: { armB: [54, 57], aim: -86 },
  eyes: LASH.bold,
  sleeve: { r: [2.8, 5.4], fill: ROYAL.f, dark: ROYAL.d, line: ROYAL.line, cuff: GOLD.f, drop: 7, trim: 1.8 },
  leg: { sockAt: 0, sock: COAL.f, sockD: COAL.d, sockLine: COAL.line, band: GOLD.f, shoe: boots(ROYAL, 2) },
  behind({ g, p, b }) { // 蝙蝠翅膀
    const w = p.tail * 1.4;
    for (const d of [-1, 1]) {
      const X = 36 + d * 4, q = (x, y) => [X + d * x, y + b], f = poly(q(0, 52), q(14, 36 - w), q(30, 30 - w * 1.4), q(29, 44 - w), q(24, 41 - w * 0.6), q(22, 55 - w * 0.6), q(16, 50), q(13, 62), q(0, 62));
      stamp(g, f, WINE.d, ROYAL.line, [[(x, y) => (x - 36) * d > 8 && !f(x, y + 4), WINE.f]]);
      for (const [x, y] of [[29, 44], [22, 55], [13, 62]]) stamp(g, limb(...q(10, 40 - w * 0.7), ...q(x, y - w * (x / 26)), 0.6), ROYAL.f, null);
      stamp(g, chain([[...q(0, 52), 1.6], [...q(14, 36 - w), 1.5], [...q(30, 30 - w * 1.4), 0.9]]), ROYAL.f, ROYAL.line);
    }
  },
  hairBack: back('long', '#c8445c'),
  skirt(g, sx, y, sway, puff) { skirt(ROYAL, { bottom: 14, h: 20, n: 5, hem: GOLD.f, mark: { c: EMBER.f, at: 5, n: 3 } })(g, sx, y, sway, puff); stamp(g, poly([sx - 2.4, y], [sx + 2.4, y], [sx + 5 + sway, y + 18], [sx - 5 + sway, y + 18]), COAL.d, ROYAL.line, [[(x, j) => every(4)(Math.round(j - y) + Math.round(Math.abs(x - sx))), EMBER.f]]); },
  top: bodice(ROYAL, { front: COAL.d, belt: GOLD.d, buckle: '#ff6a4c' }),
  over(g, cx, y) { // 毛領和一顆火寶石
    for (const d of [-1, 1]) { const f = poly([cx + d, y + 2], [cx + d * 6, y - 4], [cx + d * 13, y - 3], [cx + d * 13, y + 4], [cx + d * 8, y + 8], [cx + d * 2, y + 6]); stamp(g, f, '#f8e8ec', '#6c4460', [[(x, j) => !f(x + 1, j + 2.4), '#cfaec0'], [(x, j) => every(4)(x + Math.round(j) * 2) && every(3)(j), COAL.f]]); }
    stamp(g, poly([cx, y + 2], [cx + 3, y + 5], [cx, y + 9.4], [cx - 3, y + 5]), '#ff7a3c', GOLD.line, [[(x, j) => x < cx && j < y + 5, '#ffe9a0']]);
  },
  hair: hair('hime'),
  crown({ g, hx, hy, sw }) { // 大角、火冠
    const X = hx + 35.5;
    for (const d of [-1, 1]) horns(g, [[X + d * 11, hy + 24, 3.8], [X + d * 19, hy + 20, 3.8], [X + d * 23, hy + 11, 3], [X + d * 20, hy + 2, 2.1], [X + d * 14, hy - 4, 0.9]], { f: '#5a4668', d: '#3c2c4a', l: '#a48cb4', line: '#1a1028' });
    for (const [x, k] of [[-7, 0.62], [0, 0.9], [7, 0.62]]) flame(g, X + x, hy + 21, k, -sw * 0.4);
    const f = poly([X - 11, hy + 25], [X - 11, hy + 19], [X - 6, hy + 21.6], [X, hy + 18], [X + 6, hy + 21.6], [X + 11, hy + 19], [X + 11, hy + 25]);
    stamp(g, f, GOLD.f, GOLD.line, [[(x, y) => y > hy + 23, GOLD.d], [(x, y) => !f(x, y - 1), GOLD.l]]); for (const x of [-7, 0, 7]) stamp(g, oval(X + x, hy + 22.6, 1.4, 1.2), '#ff5064', null);
  },
  hold({ g, p }) { // 權杖：金籠子裡一團火
    const at = held(p); stick(g, at, -22, 20, 1, GOLD);
    const [x, y] = at(27); stamp(g, oval(x, y, 8.6, 8.6), p.big ? '#ffd68a' : '#ffbc6a', null);
    flame(g, x, y + 5, p.big ? 1.3 : 1, p.hair * 0.5);
    for (const d of [-1, 1]) stamp(g, chain([[...at(20), 1], [...at(24, d * 6), 1], [...at(31, d * 5.4), 0.9], [...at(35, d * 1.4), 0.6]]), GOLD.f, GOLD.line, [[(i, j) => at.v(i, j) > 4, GOLD.d]]);
  },
  moves: CAST,
};

// 卡蓉：冥河的擺渡人。壓低的大斗笠、長斗篷，船槳前面掛一盞青燈
const DEEP = { f: '#34587c', d: '#23405e', l: '#6c98b8', line: '#101f38' };
export const charon = {
  C: { hair: '#8cb8c0', hairM: '#6c9cac', hairD: '#4a7890', hairDD: '#365e78', hairL: '#d8f4f0', hairLine: '#183848', eyeD: '#1c7c70', eye: '#48d8b4', eyeL: '#e0fff0', pupil: '#083830' },
  rest: { armB: [53, 57], aim: -80 },
  eyes: LASH.calm,
  sleeve: { r: [2.8, 5], fill: DEEP.f, dark: DEEP.d, line: DEEP.line, cuff: RIVER.l, trim: 1.6 },
  leg: { sockAt: 0, sock: IVORY.f, sockD: IVORY.d, sockLine: IVORY.line, band: WOOD.f, shoe: boots(WOOD, 2) },
  hairBack: back('long'),
  back(g, cx, y0, { p, b }) { // 斗篷，下擺被河水泡成青色
    const w = p.hair, f = poly([cx - 7, y0], [cx + 7, y0], [cx + 15, y0 + 14], [cx + 18 - w, 79 + b], [cx + 10 - w, 83 + b], [cx + 3 - w, 79 + b], [cx - 5 - w, 83 + b], [cx - 12 - w, 80 + b], [cx - 18 - w * 1.6, 82 + b], [cx - 15, y0 + 14]);
    stamp(g, f, DEEP.d, DEEP.line, [[(x, y) => y > 74 + b + Math.sin(x * 0.7) * 1.4, RIVER.d], [(x, y) => every(7)(x) && y < 73 + b, DEEP.line]]);
  },
  skirt: skirt(DEEP, { bottom: 11.4, h: 15, n: 4, hem: RIVER.f, band: RIVER.l }),
  top: bodice(DEEP, { front: IVORY.f, belt: WOOD.f, buckle: GOLD.f }),
  over: cape(DEEP, RIVER.l, 12),
  hair: hair('part'),
  crown({ g, hx, hy, p }) { // 斗笠，前面一枚渡河的銅板，兩邊垂繩子
    const X = hx + 35.5, f = poly([X - 25, hy + 27], [X - 12, hy + 16], [X, hy + 6], [X + 12, hy + 16], [X + 25, hy + 27], [X + 12, hy + 28.6], [X, hy + 29.4], [X - 12, hy + 28.6]);
    stamp(g, f, '#d8b878', '#5c4028', [[(x, y) => { const a = (x - X) / (y - hy - 3); return Math.abs(((a * 6 + 60) % 2) - 1) < 0.28; }, '#b08c54'], [(x, y) => x > X + 8 && y > hy + 16, '#b89458'], [(x, y) => !f(x, y - 1.4), '#f8e4b0'], [(x, y) => !f(x, y + 1.6), '#8c6a40']]);
    stamp(g, oval(X, hy + 20, 4, 4), GOLD.f, GOLD.line, [[(x, y) => x > X + 1.4, GOLD.d]]); dots(g, Math.round(X) - 1, Math.round(hy) + 19, ['LL', 'LL'], { L: GOLD.line });
    for (const d of [-1, 1]) { const s = p.hair * 0.6; stamp(g, limb(X + d * 18, hy + 28, X + d * 18 - s, hy + 39, 0.6), RIVER.l, RIVER.line); stamp(g, oval(X + d * 18 - s, hy + 40, 1.8, 2.2), GOLD.f, GOLD.line); }
  },
  hold({ g, p }) { // 船槳，槳頭掛一盞青燈
    const at = held(p); stick(g, at, -24, 18, 1.1, WOOD);
    const f = poly(at(16, -2), at(20, -4.4), at(32, -4), at(34, 0), at(32, 4), at(20, 4.4), at(16, 2)); stamp(g, f, WOOD.l, WOOD.line, [[(i, j) => at.v(i, j) > 1.4, WOOD.f], [(i, j) => at.u(i, j) > 29, RIVER.f]]);
    if (!p.calm) { const [x, y] = at(13), s = p.hair * 0.6; stamp(g, limb(x, y, x + 8, y, 0.7), WOOD.f, WOOD.line); lamp(g, x + 8 - s, y + 10, 0.9, s, STYX, DEEP, '#c4f4e0'); }
  },
  moves: { ...SWING, attack: SWING.attack.map(a => ({ ...a, calm: 1, armB: [a.armB[0] - 4, a.armB[1]] })) },
};

// 莫伊拉：剪命運的線的人。頭髮就是紅線，一圈一圈捲在兩個線軸上；大剪刀比她的人還長
const YARN = { f: '#b8304c', d: '#861f3e', l: '#f08088', line: '#3c0c22' };
const CLOTH = { f: '#4a4456', d: '#343040', l: '#7c748c', line: '#1a1622' };
const STEEL = { f: '#c8d0e0', d: '#8c96b0', l: '#ffffff', line: '#343c58' };
export const moira = {
  C: { hair: YARN.f, hairM: '#9c2844', hairD: '#741c38', hairDD: '#54142c', hairL: '#ff9ca0', hairLine: YARN.line, eyeD: '#8a6420', eye: '#e8b848', eyeL: '#fff4b0', pupil: '#3c2408' },
  rest: { armB: [55, 61], armF: [22, 61], aim: -80, snip: 0 },
  eyes: LASH.calm,
  sleeve: { r: [2.8, 4.2], fill: CLOTH.f, dark: CLOTH.d, line: CLOTH.line, cuff: IVORY.f, trim: 1.8 },
  leg: { sockAt: 0, sock: IVORY.f, sockD: IVORY.d, sockLine: IVORY.line, band: YARN.f, shoe: boots(CLOTH, 5) },
  hairBack: back('bob'),
  skirt: skirt(CLOTH, { bottom: 12.4, h: 15, n: 5, hem: IVORY.f, mark: { c: IVORY.d, at: 5, n: 3 } }),
  top: bodice(CLOTH, { front: IVORY.f, belt: YARN.f, buckle: GOLD.f }),
  over(g, cx, y) { // 掛在脖子上的皮尺
    for (const d of [-1, 1]) { const f = chain([[cx + d * 1.6, y + 0.6, 1.6], [cx + d * 5.4, y + 3, 1.7], [cx + d * 5.8, y + 10, 1.7], [cx + d * (d > 0 ? 5 : 6.4), y + (d > 0 ? 15 : 19), 1.7]]); stamp(g, f, '#ffe07a', '#7c5418', [[(x, j) => !f(x + 1.4, j), '#e0b04c'], [(x, j) => every(3)(j) && j > y + 5 && f(x - 1.4, j), '#7c5418']]); }
  },
  ears({ g, p, hx, hy, sw }) { // 線軸：上下兩片木頭，中間捲滿紅線，線頭垂下來
    for (const d of [-1, 1]) {
      const x = hx + 35.5 + d * 20.6 - sw * 0.4, y = hy + 34 + p.ear, s = sw * 0.8;
      stamp(g, chain([[x + d * 3, y + 8, 0.7], [x + d * 6 - s, y + 16, 0.7], [x + d * 2 - s, y + 23, 0.7], [x + d * 5 - s * 1.4, y + 30, 0.7]]), YARN.f, YARN.line);
      const f = any(box(x - 6, y - 7, x + 6, y + 7), oval(x, y, 7.4, 6.4)); stamp(g, f, YARN.f, YARN.line, [[(i, j) => every(3)(j + (i - x) * 0.3), YARN.d], [i => i > x + 3.4, YARN.d], [(i, j) => i < x - 3 && every(3)(j + (i - x) * 0.3 + 1), YARN.l]]);
      for (const j of [-9, 9]) stamp(g, box(x - 8, y + j - 1.4, x + 8, y + j + 1.4), WOOD.f, WOOD.line, [[i => i > x + 3, WOOD.d], [(i, k) => i < x - 3 && k < y + j, WOOD.l]]);
    }
  },
  hair: hair('hime'),
  crown({ g, hx, hy }) { // 頂針當帽子，插著幾根珠針
    const X = hx + 29, Y = hy + 23, f = poly([X - 7, Y], [X - 6, Y - 9], [X - 4, Y - 10.6], [X + 3, Y - 10.6], [X + 5, Y - 9], [X + 6.6, Y]);
    for (const [dx, dy, c] of [[-7, -18, '#7ce0d0'], [0, -21, '#ffd257'], [7, -17, '#ff8ca0']]) { stamp(g, limb(X + dx * 0.4, Y - 9, X + dx, Y + dy, 0.8), STEEL.f, STEEL.line); stamp(g, oval(X + dx, Y + dy, 2.2, 2.2), c, STEEL.line, [[(x, y) => x < X + dx && y < Y + dy, '#ffffff']]); }
    stamp(g, f, STEEL.f, STEEL.line, [[(x) => x > X + 3, STEEL.d], [(x, y) => every(3)(x - Math.round(X)) && every(3)(y - Math.round(Y)) && y < Y - 3, STEEL.d], [(x) => x < X - 4.6, STEEL.l], [(x, y) => y > Y - 2.4, GOLD.f]]);
  },
  hold({ g, p }) { // 大剪刀：握把是兩個圈，張開的時候兩片刀往兩邊分
    const at = held(p);
    for (const d of [1, -1]) { // 一片刀連著另一邊的握把，繞著中間的釘子轉
      const t = d * (0.05 + p.snip * 0.3), q = (u, v) => at(10 + u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)), c = q(-15, -d * 5), ring = both(oval(...c, 5.2, 5.2), not(oval(...c, 2.7, 2.7)));
      stamp(g, limb(...q(0, 0), ...q(-11, -d * 3.4), 1.5), YARN.f, YARN.line); stamp(g, ring, YARN.f, YARN.line, [[(i, j) => i + j > c[0] + c[1] + 2, YARN.d]]);
      const edgeOf = poly(q(-2, d * 1.4), q(-1, -d * 2.4), q(11, -d * 2.6), q(23, d * 0.6), q(11, d * 1.6)); stamp(g, edgeOf, d > 0 ? STEEL.f : STEEL.l, STEEL.line, [[poly(q(-1, d * 1.6), q(0, -d * 0.6), q(23, d * 0.4), q(11, d * 1.8)), d > 0 ? STEEL.d : STEEL.f]]);
    }
    stamp(g, oval(...at(10), 2.4, 2.4), GOLD.f, GOLD.line, [[(i, j) => i < at(10)[0] && j < at(10)[1], '#ffffff']]);
  },
  moves: { ...SWING, attack: SWING.attack.map((a, i) => ({ ...a, armB: [[53, 44], [55, 55], [56, 57], [54, 60]][i], aim: [-100, -24, -10, -60][i], snip: [1, 1, 0, 0][i] })), skill: SWING.skill.map((a, i) => ({ ...a, snip: i % 2, eye: 'shut', mouth: 'small' })), win: { palm: false, aim: -86, snip: 1 } },
};

// 安布蕾：影子戲的操偶師。戴著長耳朵的兜帽，背後一輪點著燈的紙月亮，手上吊著一隻紙片影偶
const SHADE = { f: '#46386a', d: '#2f254c', l: '#8270ac', line: '#150d26' };
const LAMP = { f: '#ffdc8c', d: '#f4b058', l: '#fff8d8', line: '#7c4418' };
export const umbra = {
  C: { hair: '#b49cb8', hairM: '#9880a0', hairD: '#746084', hairDD: '#584868', hairL: '#f4dcec', hairLine: '#2c1e3c', eyeD: '#c05810', eye: '#ffb040', eyeL: '#fff4b8', pupil: '#4c1c08' },
  rest: { armB: [57, 49], armF: [22, 60] },
  eyes: LASH.calm,
  sleeve: { r: [2.8, 5], fill: SHADE.f, dark: SHADE.d, line: SHADE.line, cuff: LAMP.f, drop: 8, trim: 1.4 },
  leg: { sockAt: 0, sock: SHADE.d, sockD: '#221a38', sockLine: SHADE.line, band: LAMP.f, shoe: boots(SHADE, 4) },
  behind({ g, p, b }) { // 紙月亮：木框、燈光、三個剪影
    const [X, Y] = [36, 34 + b], r = 29, on = oval(X, Y, r, r), glow = 20 + (p.hair ? 1.6 : 0);
    stamp(g, on, LAMP.f, WOOD.line, [[(x, y) => Math.hypot(x - X, y - Y) < glow, LAMP.l], [(x, y) => Math.hypot(x - X, y - Y) > r - 3, WOOD.f], [(x, y) => Math.hypot(x - X, y - Y) > r - 3 && x + y > X + Y + 12, WOOD.d]]);
    for (const [x, y, rows] of [[11, 36, ['..s...s.', '.ss..ss.', '.ssssss.', '.ssssss.', '..ssss..', '..ssss..', '.ss..ss.']], [58, 27, ['ss.......', '.sss...s.', '..sssssss', '...ssss..', '....ss...']], [57, 47, ['...s...', '..sss..', '.sssss.', '..sss..', '.sssss.', 'sssssss', '...s...']], [15, 21, ['.ss.', 'ss..', 'ss..', '.ss.']]]) patch(g, x, y + b, rows, { s: '#a86838' });
  },
  back(g, cx, y0, { p, b }) { const w = p.hair, f = poly([cx - 7, y0], [cx + 7, y0], [cx + 16 - w, 74 + b], [cx + 12 - w, 81 + b], [cx + 8 - w, 76 + b], [cx + 4 - w, 83 + b], [cx - 1 - w, 77 + b], [cx - 6 - w, 83 + b], [cx - 9 - w, 76 + b], [cx - 14 - w * 1.4, 81 + b], [cx - 17 - w * 1.4, 73 + b]); stamp(g, f, SHADE.d, SHADE.line, [[(x) => every(5)(x), '#221a38'], [(x, y) => !f(x + 1.4, y), SHADE.f]]); },
  hairBack: back('long'),
  skirt: skirt(SHADE, { bottom: 12, h: 14, n: 5, hem: LAMP.d, mark: { c: LAMP.f, at: 5, n: 4 } }),
  top: bodice(SHADE, { front: LAMP.l, belt: WOOD.f, buckle: LAMP.f }),
  over(g, cx, y) { cape(SHADE, LAMP.f, 11)(g, cx, y); for (const d of [-1, 1]) { stamp(g, limb(cx + d, y + 3, cx + d * 3, y + 11, 0.5), LAMP.f, LAMP.line); stamp(g, oval(cx + d * 3, y + 12, 1.8, 1.8), LAMP.f, LAMP.line); } },
  ears({ g, p, hx, hy, sw }) { // 兜帽上的兩隻長耳朵，一隻折下來
    const X = hx + 35.5, e = p.ear, a = any(limb(X - 8, hy + 20, X - 13 - sw * 0.6, hy + 2 - e, 4.4, 4), limb(X - 13 - sw * 0.6, hy + 2 - e, X - 14 - sw, hy - 9 - e, 4, 1.8)), c = chain([[X + 8, hy + 20, 4.4], [X + 13 - sw * 0.4, hy + 4 - e, 4], [X + 20 - sw, hy + 1 - e, 3.6], [X + 25 - sw, hy + 9, 2.2]]);
    for (const f of [a, c]) stamp(g, f, SHADE.f, SHADE.line, [[(x, y) => !f(x + 1.6, y + 0.6), SHADE.d], [(x, y) => !f(x - 1.2, y - 1), SHADE.l]]);
    stamp(g, limb(X - 10, hy + 14, X - 13.4 - sw * 0.8, hy - 4 - e, 1.6, 0.8), LAMP.d, null); stamp(g, limb(X + 10, hy + 14, X + 13 - sw * 0.4, hy + 5 - e, 1.6, 1), LAMP.d, null);
  },
  hair: hair('part'),
  crown({ g, hx, hy, P }) { // 兜帽：包住頭，露出瀏海和臉
    const out = P([17, 45], [16.6, 32], [21, 22], [28, 17], [35.5, 15.6], [43, 17], [50, 22], [54.4, 32], [54, 45], [50, 51], [47, 47], [47.6, 36], [45, 29.6], [40, 26.4], [35.5, 25.4], [31, 26.4], [26, 29.6], [23.4, 36], [24, 47], [21, 51]);
    stamp(g, out, SHADE.f, SHADE.line, [[(x, y) => x > hx + 46, SHADE.d], [(x, y) => !out(x - 1.4, y - 1.4) && x < hx + 36, SHADE.l], [(x, y) => { const u = (x - hx - 35.5) / 13.4, v = (y - hy - 38) / 13.8; return y < hy + 40 && u * u + v * v < 1.12; }, LAMP.f], [(x, y) => x > hx + 34.8 && x < hx + 36.2 && y < hy + 23, SHADE.d]]);
    for (const d of [-1, 1]) dots(g, Math.round(hx + 35 + d * 7) - 1, hy + 20, ['yy', 'yy'], { y: LAMP.f }); // 兜帽上縫的兩顆扣子眼睛
  },
  hold({ g, p }) { // 提線木架，下面吊著影偶
    const [x, y] = p.armB, w = p.hair * 0.8, dy = p.lift ?? 0;
    for (const d of [-5, 0, 5]) for (let j = 0; j < 12 + dy; j++) put(g, Math.round(x + d * (1 - j / 26) - (w * j) / 14), Math.round(y + j), '#fff0c0');
    stamp(g, limb(x - 7, y - 1.6, x + 7, y + 0.6, 1.1), WOOD.f, WOOD.line, [[(i, j) => i > x, WOOD.d]]); stamp(g, limb(x - 1, y - 5, x + 1, y + 4, 1), WOOD.l, WOOD.line);
    puppet(g, x - w, y + 23 + dy, p.hair);
  },
  moves: {
    attack: [
      { lean: -1, armB: [54, 40], armF: [23, 57], lift: -2, tail: -1 },
      { lean: 2, armB: [62, 46], armF: [21, 54], lift: -5, tail: 3, hair: 2, ear: 1 },
      { lean: 2, armB: [63, 49], armF: [21, 55], lift: -4, tail: 3, hair: 1, ear: 1 },
      { lean: 1, armB: [58, 50], armF: [22, 59], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [59, 40 - (i % 2) * 3], armF: [14, 42 + (i % 2) * 3], lift: (i % 2) * 3, hair: i % 2, tail: i, eye: 'open', mouth: 'open' })),
    hurt: { lift: 2 }, dizzy: { armB: [55, 58], lift: -4 }, win: { palm: false, armB: [58, 42], armF: [16, 44], lift: 1 },
  },
};

// 蕾索娜：共鳴咒師。一半是火、一半是水：全部先畫成火的顏色，最後把右半邊換成水。音叉杖一根冒火、一根滴水
const WAVE = { f: '#3cb0e8', d: '#2480c0', l: '#a8ecff', line: '#173a6a' };
export const resona = {
  C: { hair: '#a198aa', hairM: '#887f94', hairD: '#665d74', hairDD: '#494256', hairL: '#e2dae6', hairLine: '#2c2638', eyeD: '#a0601c', eye: '#ffc23c', eyeL: '#fff4a8', pupil: '#4a2408' },
  rest: { armB: [54, 58], aim: -84 },
  eyes: LASH.bold,
  sleeve: { r: [2.8, 5], fill: COAL.f, dark: COAL.d, line: COAL.line, cuff: EMBER.f, drop: 7, trim: 2 },
  leg: { sockAt: 0, sock: IVORY.f, sockD: IVORY.d, sockLine: IVORY.line, band: EMBER.f, shoe: boots(COAL, 4) },
  hairBack: back('long', EMBER.f),
  skirt: skirt(COAL, { bottom: 12.6, h: 15, n: 5, hem: EMBER.f, mark: { c: EMBER.l, at: 5, n: 4 } }),
  top: bodice(COAL, { front: IVORY.f, belt: GOLD.d, buckle: GOLD.f }),
  over: cape(EMBER, EMBER.l, 11),
  ears({ g, p, hx, hy, sw }) { // 兩邊各三根羽毛
    for (const d of [-1, 1]) for (const [dx, dy] of [[17, 2], [20, -11], [12, -24]]) {
      const x = hx + 35.5 + d * 14, y = hy + 31, f = leaf(x, y, d * (dx + p.ear) - sw * 0.6, dy + p.ear, 0.26);
      stamp(g, f, EMBER.f, EMBER.line, [[(i, j) => !f(i + d * 2, j - 1), EMBER.l], [(i, j) => Math.abs((i - x) * dy - (j - y) * d * dx) < 9, EMBER.d]]);
    }
  },
  hair: hair('side'),
  crown({ g, hx, hy }) { patch(g, hx + 35.5, hy + 25, ['L...L', 'yL.Ly', 'yL.Ly', 'LyyyL', '.LyL.', '..L..'], { L: GOLD.line, y: GOLD.f }); }, // 額頭上的小音叉
  hold({ g, p }) {
    const at = held(p), [a, c] = [at(30, 6), at(33, -6)]; stick(g, at, -20, 12, 1, WOOD);
    if (p.big) stamp(g, oval(...at(25), 10, 10), '#fff2c8', null);
    const f = chain([[...at(29, -6), 1.2], [...at(19, -6), 1.5], [...at(13, 0), 1.8], [...at(19, 6), 1.5], [...at(29, 6), 1.2]]); stamp(g, f, GOLD.f, GOLD.line, [[(i, j) => at.v(i, j) > 0, GOLD.d], [(i, j) => !f(i - 1, j - 1), GOLD.l]]);
    flame(g, ...a, p.big ? 1 : 0.7, p.hair * 0.5);
    const w = any(oval(...c, 3.2, 3.2), poly([c[0] - 3, c[1] - 1], [c[0], c[1] - 7.4], [c[0] + 3, c[1] - 1])); stamp(g, w, WAVE.f, WAVE.line, [[(i, j) => i < c[0] - 0.6 && j < c[1] + 1, WAVE.l]]);
  },
  floor({ g, hx }) { for (const k in WAVE) tint(g, hx + 36, -20, 50, 110, EMBER[k], WAVE[k]); },
  moves: { ...CAST, attack: CAST.attack.map(a => ({ ...a, armB: [a.armB[0] - 4, a.armB[1]] })), skill: CAST.skill.map(a => ({ ...a, big: 1 })) },
};
