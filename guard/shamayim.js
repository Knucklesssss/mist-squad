// 夏瑪因的五位夥伴：跟天上的怪同一族，但都是人。小羊、風鈴鳥、雷電、紙鶴、雷鼓熊（奧薇絲在 pals.js）
import { any, both, box, chain, dots, every, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { flare, shoe } from '../squad/js/art/body.js';
import { GOLD, lit, puffs } from '../squad/js/art/shade.js';
import { BASH, CAST, LASH, SWING, back, bodice, cape, hair, held, patch, skirt, stick } from './wear.js?v=bb64df3b';

const WHITE = { f: '#ffffff', d: '#d8def4', l: '#ffffff', line: '#7c86b8' };
const WOOD = { f: '#b9794a', d: '#8c5434', l: '#e2ac74', line: '#4a2a22' };
const SKY = { f: '#74bdf4', d: '#4c92da', l: '#c4e8ff', line: '#28548c' };
const RED = { f: '#ec5668', d: '#b83656', l: '#ff9a98', line: '#651c3a' };

// 艾格妮：小羊族，把星空拼布被當披風，看到誰會冷就蓋一層
const WOOL = { f: '#fbfaff', d: '#cdd2f0', l: '#ffffff', line: '#7480b4' };
const QUILT = { f: '#7f9cf0', d: '#5c78cc', l: '#b4ccff', line: '#2e4288' };
export const agna = {
  C: { hair: WOOL.f, hairM: '#e4e8fa', hairD: '#bcc4e6', hairDD: '#99a4d2', hairL: '#ffffff', hairLine: WOOL.line, eyeD: '#7c4c9c', eye: '#b888dc', eyeL: '#ffdcf4', pupil: '#3e2458' },
  rest: { armB: [49, 58], armF: [23, 58] },
  eyes: LASH.soft,
  sleeve: { r: [2.8, 4.4], fill: '#ffe8d4', dark: '#ecc4ac', line: '#94685c', cuff: WHITE.f, trim: 1.8 },
  leg: { sockAt: 0.3, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: '#ffc4b4', shoe: shoe(4, { fill: '#8a6a7c', dark: '#6a4e62', light: '#b494a4', sole: '#4a3448', line: '#3c2a3e' }) },
  hairBack({ g, hx, hy, sw }) { puffs(g, [[21, 33, 6], [50, 33, 6], [20 - sw * 0.5, 41, 6], [51 - sw * 0.5, 41, 6], [36, 26, 11], [28, 46, 6], [43, 46, 6]].map(([x, y, r]) => [hx + x, hy + y, r]), { f: '#e4e8fa', d: '#b4bce2', l: '#f4f6ff', line: WOOL.line }); },
  back(g, cx, y0, { p, b }) { // 拼布被當披風：一塊一塊的花色
    const w = p.hair, f = poly([cx - 7, y0], [cx + 7, y0], [cx + 16, y0 + 12], [cx + 19 - w, 80 + b], [cx + 9 - w, 82 + b], [cx - 9 - w, 82 + b], [cx - 19 - w * 1.6, 80 + b], [cx - 16, y0 + 12]);
    const cell = (x, j) => (((Math.floor((x - cx + 60) / 7) + Math.floor((j - y0 + 70) / 7)) % 3) + 3) % 3;
    stamp(g, f, QUILT.f, QUILT.line, [[(x, j) => cell(x, j) === 1, '#a9b8f8'], [(x, j) => cell(x, j) === 2, '#6a86de'], [(x, j) => every(7)(x - cx + 4) && every(7, 3)(j - y0), '#fff0a0'], [(x, j) => every(7)(x - cx) || every(7)(Math.round(j - y0)), QUILT.d], [(x, j) => !f(x, j + 2.4) || !f(x + 2, j) || !f(x - 2, j), '#ffd8a8']]);
  },
  skirt: skirt({ f: '#ffe8d4', d: '#ecc4ac', l: '#fffaf2', line: '#94685c' }, { bottom: 11.6, h: 14, n: 5, hem: WHITE.f, band: '#ffb0a8', mark: { c: '#ffb0a8', at: 8, n: 5 } }),
  top: bodice({ f: '#ffe8d4', d: '#ecc4ac', l: '#fffaf2', line: '#94685c' }, { front: WHITE.f }),
  over(g, cx, y) { // 被角在胸前打一個大結
    stamp(g, poly([cx - 9, y + 1], [cx - 4, y - 0.4], [cx, y + 3], [cx + 4, y - 0.4], [cx + 9, y + 1], [cx + 8, y + 5], [cx, y + 6], [cx - 8, y + 5]), QUILT.f, QUILT.line, [[x => x > cx + 3, QUILT.d], [(x, j) => every(4)(x) && every(3)(Math.round(j)), '#fff0a0']]);
    for (const d of [-1, 1]) stamp(g, poly([cx, y + 4], [cx + d * 7, y + 6], [cx + d * 6, y + 12], [cx + d * 2, y + 8]), QUILT.f, QUILT.line, [[(x, j) => j > y + 9, '#ffd8a8']]);
    stamp(g, oval(cx, y + 5, 2.4, 2.2), QUILT.l, QUILT.line);
  },
  ears({ g, p, hx, hy }) { for (const d of [-1, 1]) { const x = hx + 35.5 + d * 16, e = p.ear; stamp(g, poly([x - d, hy + 34], [x + d * 5, hy + 32 + e], [x + d * 11, hy + 36 + e * 1.5], [x + d * 8, hy + 40 + e * 1.4], [x, hy + 39]), WOOL.f, WOOL.line, [[(i, j) => j > hy + 35.6 + e && (i - x) * d < 8, '#ffb8bc']]); } },
  hair({ g, hx, hy, sw }) {
    const s = -sw * 0.4;
    puffs(g, [[35.5, 19, 7], [27, 24, 6.4], [44, 24, 6.4], [35.5, 25, 7], [21.8, 32, 4.8], [50, 32, 4.8], [22.4 + s, 40, 4.4], [49.6 + s, 40, 4.4], [30, 31, 4.2], [36, 32, 4.2], [42, 31, 4]].map(([x, y, r]) => [hx + x, hy + y, r]), WOOL);
  },
  crown({ g, hx, hy, D }) { // 小小的捲角，耳邊一朵雲花
    const H = { f: '#d8a060', d: '#a87240', l: '#f8d8a0', line: '#5c3822' };
    for (const d of [-1, 1]) { const X = hx + 35.5 + d * 12, horn = chain([[X, hy + 22, 2.6], [X + d * 5, hy + 18, 2.8], [X + d * 9, hy + 21.6, 2.4], [X + d * 7, hy + 26, 1.7]]); stamp(g, horn, H.f, H.line, [[(x, y) => !horn(x + 1.4, y + 1.4), H.d], [(x, y) => every(3)(x + y) && horn(x + 1.4, y + 1), H.l]]); }
    D(43, 26, ['.y.y.', 'yywyy', '.www.', 'yywyy', '.y.y.'], { y: '#fff0a0', w: '#ffc864' });
  },
  hold({ g, p }) { // 出手時丟一朵小雲
    if (p.fly) puffs(g, [[-5, 1, 4], [0, -2, 5], [5, 1, 4]].map(([x, y, r]) => [p.fly[0] + x, p.fly[1] + y, r]), WOOL);
  },
  moves: {
    attack: [
      { lean: -1, armB: [50, 46], armF: [23, 57], fly: [54, 40], tail: -1 },
      { lean: 2, armB: [60, 51], armF: [22, 56], palm: true, fly: [70, 48], hair: 2, ear: 1 },
      { lean: 2, armB: [59, 53], armF: [22, 57], palm: true, fly: [82, 48], hair: 2, ear: 1 },
      { lean: 1, armB: [52, 58], armF: [23, 59], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [56, 42 - i % 2], armF: [16, 42 - i % 2], palm: true, eye: 'happy', hair: [1, 3, 2, 0][i] })),
  },
};

// 汀汀娜：風鈴鳥族的樂手，裙子就是一口玻璃鈴鐺，搖著手鈴幫大家加速
const FEATHER = { f: '#6cc0f0', d: '#4596d4', l: '#c0ecff', line: '#235488' };
export const tintinna = {
  C: { hair: '#86d2f8', hairM: '#68b8ec', hairD: '#4590cc', hairDD: '#3474ac', hairL: '#e6fbff', hairLine: FEATHER.line, eyeD: '#a03a5c', eye: '#f07890', eyeL: '#ffd4cc', pupil: '#541c38' },
  rest: { armB: [52, 57], aim: 40 },
  mouth: { open: ['oRo', 'oRo'] },
  sleeve: { r: [2.4, 3.4], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: RED.f, trim: 1.2, short: 2 },
  leg: { sockAt: 0, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: RED.f, shoe: shoe(3, { fill: GOLD.f, dark: GOLD.d, light: GOLD.l, sole: '#8a4a24', line: GOLD.line }) },
  back(g, cx, y0, { p, b }) { // 兩片小翅膀
    const w = p.tail * 1.4;
    for (const d of [-1, 1]) for (const [x, y, k, r] of [[14, 10, 0.4, 2.2], [20, 5, 0.8, 2.4], [24, -2, 1.3, 2.4]]) { const f = limb(cx + d * 5, 54 + b, cx + d * x, 55 + b + y - w * k, 2.6, r); stamp(g, f, FEATHER.f, FEATHER.line, [[(i, j) => !f(i, j + 1.6), FEATHER.d], [i => (i - cx) * d > x - 2, '#ffffff']]); }
  },
  hairBack: back('wild'),
  skirt(g, sx, y, sway, puff) { // 玻璃鈴鐺裙，底下掛著短籤
    const k = Math.round(sway * 0.8);
    stamp(g, limb(sx + 1, y + 12, sx + 1 + k * 0.6, y + 17, 0.5), RED.f, RED.line);
    const f = Object.assign((x, j) => { const t = (j - y) / 14; return t >= -0.05 && t <= 1 && Math.abs(x - sx - sway * t * t * 0.6) <= 7 + 7 * Math.sqrt(Math.max(0, t)) + (t > 0.86 ? 1.6 : 0) + puff * t; }, { b: [sx - 20, y - 1, sx + 20, y + 15] });
    stamp(g, f, '#aee4fb', FEATHER.line, [[(x, j) => x > sx + 6, '#7cc4ec'], [(x, j) => x < sx - 6 && x > sx - 9 && j > y + 3 && j < y + 11, '#ffffff'], [(x, j) => Math.round(j - y - 7 + Math.sin((x - sx) * 0.7) * 1.3) === 0, RED.f], [(x, j) => j > y + 12, '#ffffff'], [(x, j) => j > y + 12 && x > sx + 6, '#cfe4f8']]);
    dots(g, Math.round(sx + k * 0.9) - 2, y + 17, ['LLLLLLL', 'LwwwwwL', 'LwrrrwL', 'LwwwwwL', 'LwrrwwL', 'LLLLLLL'], { L: '#94685c', w: '#fff6e2', r: RED.f });
  },
  top: bodice(WHITE, { belt: RED.f, buckle: GOLD.f }),
  over(g, cx, y) { cape(FEATHER, WHITE.f, 9)(g, cx, y); patch(g, cx, y + 5, ['LLLLL', 'LywyL', 'LyyyL', 'LLkLL'], { L: GOLD.line, y: GOLD.f, w: GOLD.l, k: '#3c1a10' }); },
  hair: hair('tuft'),
  crown({ g, hx, hy, sw }) { // 粉紅羽冠、額頭的小鈴鐺
    for (const [x, a, c] of [[31, 24, 11], [35.5, 34, 7], [40, 45, 10]]) { const f = poly([hx + x - 3.6, hy + 24], [hx + (x + a) / 2 - 4, hy + (24 + c) / 2], [hx + a - sw * 0.6, hy + c], [hx + (x + a) / 2 + 4, hy + (24 + c) / 2], [hx + x + 3.6, hy + 24]); stamp(g, f, '#ff9aa4', '#8c2f58', [[(i, j) => !f(i + 2, j), '#e06c86'], [(i, j) => !f(i - 1.4, j), '#ffd0d0']]); }
    for (const d of [-1, 1]) patch(g, hx + 36 + d * 14, hy + 31, ['.LLL.', 'LywyL', 'LyyyL', 'LLLLL', '..L..'], { L: GOLD.line, y: GOLD.f, w: GOLD.l });
  },
  hold({ g, p }) { // 手搖鈴
    const at = held(p);
    stick(g, at, -3, 5, 1.2, WOOD);
    const f = poly(at(5, -2.6), at(9, -4), at(14, -5), at(16, -7), at(18, -7), at(18, 7), at(16, 7), at(14, 5), at(9, 4), at(5, 2.6));
    stamp(g, oval(...at(19), 2, 2), GOLD.d, GOLD.line);
    stamp(g, f, GOLD.f, GOLD.line, [[(i, j) => at.v(i, j) > 2, GOLD.d], [(i, j) => at.v(i, j) < -2 && at.u(i, j) > 7, GOLD.l], [(i, j) => at.u(i, j) > 15.4 && at.u(i, j) < 16.6, GOLD.d]]);
  },
  moves: {
    attack: [
      { lean: -1, armB: [52, 46], armF: [23, 57], aim: -60, tail: -1 },
      { lean: 2, armB: [60, 50], armF: [22, 55], aim: 20, tail: 3, hair: 2 },
      { lean: 2, armB: [59, 49], armF: [22, 56], aim: -20, tail: 0, hair: 2 },
      { lean: 1, armB: [53, 56], armF: [23, 60], aim: 30, tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[1, 3, 4, 2][i], armB: [54, 34], armF: [18, 44], aim: i % 2 ? -50 : -130, eye: 'shut', tail: [0, 3, 0, 3][i], hair: i % 2 })),
    hurt: { aim: 60 }, dizzy: { aim: 70 }, win: { palm: false, aim: -60 },
  },
};

// 沃爾塔：打雷的孩子，頭髮永遠炸開，兩顆電球繞著她轉
const COIL = { f: '#4a86f4', d: '#2f5ec8', l: '#a4d0ff', line: '#182c78' };
const DARK = { f: '#454c7c', d: '#30365e', l: '#7480b8', line: '#191c3c' };
const BOLT = ['...yy', '..yy.', '.yyyy', '...yy', '..yy.', '..y..'];
export const volta = {
  C: { hair: '#ffe25a', hairM: '#fcc63c', hairD: '#d4922a', hairDD: '#aa6a24', hairL: '#fffcc8', hairLine: '#74481c', eyeD: '#1a4cb4', eye: '#3c9cff', eyeL: '#c0f6ff', pupil: '#0e2464' },
  rest: { armB: [50, 60], orb: 1 },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'], open: ['wRw', 'oRo'] },
  glove: { L: DARK.line, s: DARK.f, d: DARK.d },
  wrist: { fill: DARK.f, dark: DARK.d, line: DARK.line, r: [1.4, 1.5, 1.6], gap: [3, 3, 4] },
  sleeve: { r: [2.8, 4.4], fill: COIL.f, dark: COIL.d, line: COIL.line, cuff: '#ffe25a', trim: 1.6 },
  leg: { sockAt: 0, sock: DARK.f, sockD: DARK.d, sockLine: DARK.line, band: '#ffe25a', shoe: shoe(6, { fill: '#f4f7ff', dark: '#c4cee8', light: '#ffffff', sole: COIL.f, line: '#4c5a8c' }, (g, x, y) => dots(g, x - 1, y - 5, ['.y', 'yy', 'y.'], { y: '#ffc83c' })) },
  hairBack: back('wild', COIL.f),
  skirt: skirt(DARK, { bottom: 10, h: 9.5, n: 5, hem: '#ffe25a' }),
  top: bodice(DARK, { belt: COIL.f, buckle: '#ffe25a' }),
  over(g, cx, y) { // 敞開的短外套，胸口一道閃電
    for (const d of [-1, 1]) { const f = poly([cx + d * 2, y], [cx + d * 7, y], [cx + d * 9, y + 5], [cx + d * 8, y + 10], [cx + d * 4, y + 10]); stamp(g, f, COIL.f, COIL.line, [[() => d > 0, COIL.d], [(x, j) => j > y + 8.6, '#ffe25a']]); }
    dots(g, cx - 2, y + 4, BOLT, { y: '#ffe25a' });
  },
  hair: hair('wild'),
  crown({ g, hx, hy }) { // 藍色的髮尾、耳機一樣的線圈
    for (const [a, c, x, y] of [[20.6, 20, 23, 24], [30, 15.6, 31, 20], [39.6, 15, 39, 20], [49.6, 18.6, 47.4, 23], [15.4, 28.6, 19, 29.4], [55, 26.6, 51.6, 29]]) stamp(g, limb(hx + a, hy + c, hx + x, hy + y, 0.9, 2), COIL.f, COIL.line, [[i => i > hx + (a + x) / 2 + 0.6, COIL.d]]);
    for (const d of [-1, 1]) { const x = hx + 35.5 + d * 15.6; stamp(g, box(x - 2.6, hy + 32, x + 2.6, hy + 41), DARK.f, DARK.line, [[(i, j) => every(3)(j - hy), '#ffc27a'], [i => i > x + 1, DARK.d]]); }
  },
  hold({ g, p }) { // 電球：平常在身邊飄，出手飛到前面
    const s = p.hair + p.tail, list = p.zap ?? [[12, 50 - s + p.by], [62, 45 + s + p.by]];
    for (const [x, y] of list) {
      const f = oval(x, y, 5.4, 5.4);
      stamp(g, f, '#8ce4ff', COIL.line, [[(i, j) => !f(i + 2, j + 1.6), COIL.f], [oval(x - 1, y - 1, 2, 2), '#ffffff']]);
      for (const [i, j, r] of [[-8, -6, ['y..', 'yy.', '.y.', '..y']], [6, 2, ['.y.', 'yy.', 'y..']]]) dots(g, Math.round(x) + i, Math.round(y) + j + (s & 1), r, { y: '#ffe25a' });
    }
    if (p.arc) for (const [a, b, c, d] of p.arc) stamp(g, chain([[a, b, 0.7], [(a * 2 + c) / 3, b - 4, 0.7], [(a + c * 2) / 3, d + 4, 0.7], [c, d, 0.7]]), '#fff6a0', '#d4922a');
  },
  moves: {
    attack: [
      { lean: -1, armB: [47, 54], armF: [24, 57], zap: [[24, 46], [52, 46]], tail: -1 },
      { lean: 2, armB: [60, 51], armF: [23, 57], palm: true, zap: [[70, 44], [72, 58]], arc: [[63, 51, 86, 50]], tail: 3, hair: 2 },
      { lean: 2, armB: [60, 52], armF: [23, 58], palm: true, zap: [[74, 46], [70, 60]], arc: [[63, 52, 88, 56]], tail: 3, hair: 2 },
      { lean: 1, armB: [52, 58], armF: [23, 60], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [55, 40], armF: [17, 40], palm: true, zap: [[12, 30 - i], [60, 30 - i]], arc: i % 2 ? [[17, 30 - i, 55, 30 - i]] : null, hair: i % 2 })),
  },
};

// 葛露絲：紙鶴族信差，衣服全是摺出來的，丟出去的紙扇會自己飛
const PAPER = { f: '#fbfaff', d: '#d2d6f0', l: '#ffffff', line: '#646ca8' };
const VERM = { f: '#f0606c', d: '#c43c58', l: '#ff9c9c', line: '#6c1f3c' };
export const grus = {
  C: { hair: '#f6f5ff', hairM: '#dfe0f4', hairD: '#b0b4dc', hairDD: '#8c92c4', hairL: '#ffffff', hairLine: '#5c649c', eyeD: '#a82848', eye: '#ec5870', eyeL: '#ffc4c0', pupil: '#4c1028' },
  rest: { armB: [50, 60], fan: 1 },
  eyes: LASH.calm,
  sleeve: { r: [2.6, 4.6], fill: PAPER.f, dark: PAPER.d, line: PAPER.line, cuff: VERM.f, drop: 9, trim: 1.4 },
  leg: { sockAt: 0, sock: '#3c3e60', sockD: '#2b2d48', sockLine: '#181a30', band: VERM.f, shoe: shoe(3, { fill: VERM.f, dark: VERM.d, light: VERM.l, sole: '#3c3e60', line: VERM.line }) },
  back(g, cx, y0, { p, b }) { // 摺紙翅膀：平平的面、直直的摺線
    const w = p.tail * 1.6;
    for (const d of [-1, 1]) {
      const A = [cx + d * 4, 53 + b], B = [cx + d * 30, 40 + b - w], C = [cx + d * 27, 56 + b - w * 0.4], D = [cx + d * 17, 66 + b], E = [cx + d * 4, 62 + b];
      stamp(g, poly(A, B, C, D, E), PAPER.f, PAPER.line, [[(x, j) => every(5)(x + Math.round(j) * 2) && every(3)(Math.round(j)), VERM.l]]);
      stamp(g, poly(A, B, C), d < 0 ? '#ffffff' : '#e8eaf8', PAPER.line);
      stamp(g, poly(A, C, D), d < 0 ? '#e0e3f6' : PAPER.d, PAPER.line);
    }
  },
  hairBack: back('long', '#3c3e60'),
  skirt(g, sx, y, sway, puff) { // 摺得直直的裙子
    const f = poly([sx - 6.5, y], [sx + 6.5, y], [sx + 14 + puff + sway * 0.6, y + 12], [sx + 7 + sway, y + 15], [sx + sway, y + 12.4], [sx - 7 + sway, y + 15], [sx - 14 - puff + sway * 0.6, y + 12]);
    stamp(g, f, PAPER.f, PAPER.line, [[(x, j) => { const u = (x - sx - sway * ((j - y) / 14) ** 2) / (6.5 + (j - y) * 0.55); return (u > -0.5 && u < 0) || u > 0.5; }, PAPER.d], [(x, j) => every(4)(x) && every(4)(Math.round(j - y)) && j < y + 10, VERM.l], [(x, j) => !f(x, j + 2), VERM.f]]);
  },
  top(g, cx, y) { // 交領、寬腰帶
    bodice(PAPER, { belt: VERM.d })(g, cx, y);
    stamp(g, limb(cx + 4, y + 1, cx - 2, y + 8, 0.9), VERM.f, null); stamp(g, limb(cx - 4, y + 1, cx + 1, y + 6, 0.9), VERM.f, null);
    stamp(g, box(cx - 6.4, y + 8, cx + 6.4, y + 13), VERM.f, VERM.line, [[x => x > cx + 3, VERM.d], [(x, j) => Math.round(j - y) === 10, GOLD.f]]);
    patch(g, cx, y + 11, ['LL.LL', 'LyLyL', 'LL.LL'], { L: GOLD.line, y: GOLD.f });
  },
  hair: hair('hime'),
  crown({ g, hx, hy, p }) { // 頭上停著一隻摺好的紙鶴
    const X = hx + 36, Y = hy + 15, e = p.ear - p.hair * 0.6;
    stamp(g, poly([X - 2, Y + 4], [X - 15, Y - 9 + e], [X - 9, Y + 5]), '#e0e3f6', PAPER.line);
    stamp(g, poly([X + 2, Y + 4], [X + 6, Y - 9], [X + 9, Y - 9.6], [X + 8, Y + 4]), PAPER.f, PAPER.line, [[x => x > X + 6.6, PAPER.d]]);
    stamp(g, poly([X + 6, Y - 9], [X + 16, Y - 5], [X + 8, Y - 5]), VERM.f, VERM.line);
    stamp(g, poly([X - 9, Y + 4], [X + 9, Y + 4], [X, Y + 11]), PAPER.f, PAPER.line, [[x => x > X, PAPER.d]]);
    stamp(g, poly([X - 7, Y + 4], [X - 3, Y - 12 + e], [X + 5, Y + 4]), '#ffffff', PAPER.line, [[(x, j) => x > X - 2, PAPER.d], [(x, j) => every(3)(x) && every(4)(Math.round(j)), VERM.l]]);
    for (const d of [-1, 1]) stamp(g, limb(hx + 35.5 + d * 15, hy + 34, hx + 35.5 + d * 16 - p.hair * 0.6, hy + 46, 0.7), VERM.f, VERM.line);
  },
  hold({ g, p }) { // 紙扇
    const fan = (x, y, a, k) => { const f = Object.assign((i, j) => { const r = Math.hypot(i - x, j - y), t = Math.atan2(j - y, i - x) - a; return r <= 13 * k && Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < 0.86; }, { b: [x - 14, y - 14, x + 14, y + 14] }); stamp(g, f, PAPER.f, PAPER.line, [[(i, j) => Math.round((Math.atan2(j - y, i - x) - a + 9) * 5) % 2 === 0, PAPER.d], [(i, j) => Math.hypot(i - x, j - y) > 10 * k, VERM.f], [(i, j) => Math.hypot(i - x, j - y) < 3.4, GOLD.f]]); };
    if (p.fan) fan(p.armB[0] + 1, p.armB[1] + 1, p.turn ?? -0.5, 1);
    if (p.fly) fan(p.fly[0], p.fly[1], 0.2, 0.9);
  },
  moves: {
    attack: [
      { lean: -1, armB: [52, 48], armF: [23, 58], turn: -1.7, tail: -1 },
      { lean: 2, armB: [60, 52], armF: [22, 56], turn: 0.1, tail: 3, hair: 2, ear: 1 },
      { lean: 2, armB: [60, 53], armF: [22, 57], fan: 0, fly: [72, 52], tail: 2, hair: 2, ear: 1 },
      { lean: 1, armB: [52, 58], armF: [23, 60], fan: 0, tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[1, 3, 4, 2][i], armB: [54, 42], armF: [18, 48], turn: -1.3 + (i % 2) * 0.5, eye: 'shut', mouth: 'small', tail: [0, 3, 0, 3][i], hair: i % 2 })),
  },
};

// 烏爾莎：雷鼓熊族的鼓手，背後一圈雷鼓，一敲大家都有力氣
const BEAR = { f: '#7f98ea', d: '#5c72c4', l: '#b8caff', line: '#28346e' };
export const ursa = {
  C: { hair: '#8ea6f2', hairM: '#748cdc', hairD: '#5468b4', hairDD: '#434f94', hairL: '#dce6ff', hairLine: BEAR.line, eyeD: '#a05c10', eye: '#f4a828', eyeL: '#fff29a', pupil: '#4c280a' },
  rest: { armB: [53, 60], armF: [19, 60], aim: -50, aimF: -130 },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'], open: ['wRw', 'RRR'] },
  sleeve: { r: [3, 4.4], fill: RED.f, dark: RED.d, line: RED.line, cuff: WHITE.f, trim: 1.8, short: 2 },
  leg: { sockAt: 0.35, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: RED.f, shoe: shoe(3, { fill: '#5a4460', dark: '#433148', light: '#806488', sole: RED.f, line: '#2a1c30' }) },
  behind({ g, p, b }) { // 背後一圈雷鼓
    const [X, Y] = [36, 42 + b], ring = both(oval(X, Y, 29, 29), not(oval(X, Y, 26.4, 26.4)));
    stamp(g, ring, GOLD.f, GOLD.line, [[x => x > X + 8, GOLD.d]]);
    for (const i of [-2, -1, 0, 1, 2]) {
      const a = -Math.PI / 2 + i * 0.98, k = p.beat && (i + 2) % 2 === p.beat % 2 ? 1.16 : 1, [x, y] = [X + Math.cos(a) * 28, Y + Math.sin(a) * 28];
      stamp(g, oval(x, y, 8 * k, 8 * k), RED.f, RED.line, [[(q, j) => q - x + j - y > 5, RED.d], [oval(x, y, 5.4 * k, 5.4 * k), '#fff2dc']]);
      patch(g, x, y, ['..b', '.bb', 'bbb', 'bb.', 'b..'], { b: COIL.f });
    }
  },
  hairBack: back('wild'),
  skirt(g, sx, y, sway, puff) { // 祭典短裙，腰前一面大鼓
    skirt({ f: '#4c5a9c', d: '#38447c', l: '#7888cc', line: '#1e2650' }, { bottom: 11, h: 11, n: 5, hem: WHITE.f, band: GOLD.f })(g, sx, y, sway, puff);
  },
  top(g, cx, y) { bodice(WHITE, { belt: '#4c5a9c' })(g, cx, y); stamp(g, box(cx - 5, y + 3, cx + 5, y + 8), WHITE.f, WHITE.line, [[(x, j) => Math.round(j - y) % 3 === 0, WHITE.d]]); },
  over(g, cx, y, { b }) { // 紅色法被、掛在腰前的雷鼓
    for (const d of [-1, 1]) { const f = poly([cx + d * 2.4, y], [cx + d * 7, y], [cx + d * 9.4, y + 6], [cx + d * 9, y + 15], [cx + d * 5, y + 15]); stamp(g, f, RED.f, RED.line, [[() => d > 0, RED.d], [x => Math.abs(x - cx) < 4.4 + 0.5, '#4c5a9c'], [(x, j) => j > y + 13.4, WHITE.f]]); }
    const [X, Y] = [cx, 66 + b];
    stamp(g, oval(X, Y, 11, 8), RED.f, RED.line, [[(x, j) => x - X + j - Y > 7, RED.d], [oval(X, Y, 8.4, 5.8), '#fff2dc'], [(x, j) => oval(X, Y, 8.4, 5.8)(x, j) && j > Y + 3, '#e4ccaa']]);
    patch(g, X, Y, ['...bb', '..bb.', '.bbbb', '...bb', '..bb.'], { b: COIL.f });
  },
  ears({ g, p, hx, hy, C }) { for (const d of [-1, 1]) { const x = hx + 35.5 + d * 13.5, y = hy + 21 + p.ear; stamp(g, oval(x, y, 6.6, 6.4), C.hair, C.hairLine, [[oval(x + d * 0.4, y + 1, 3.8, 3.8), '#ffc0ac'], [(i, j) => oval(x + d * 0.4, y + 1, 3.8, 3.8)(i, j) && j < y - 0.4, '#e8948c']]); } },
  hair: hair('wild'),
  crown({ g, hx, hy, sw }) { // 扭繩頭帶
    const f = chain([[hx + 20, hy + 31, 1.8], [hx + 27, hy + 27, 1.8], [hx + 35.5, hy + 25.4, 1.8], [hx + 44, hy + 27, 1.8], [hx + 51, hy + 31, 1.8]]);
    stamp(g, f, WHITE.f, WHITE.line, [[(x, y) => every(4)(x + Math.round(y)), RED.f], [(x, y) => every(4)(x + Math.round(y) + 1), RED.f]]);
    for (const [a, c] of [[60, 24], [59, 33]]) stamp(g, poly([hx + 50, hy + 30], [hx + a - sw, hy + c], [hx + a - 3 - sw, hy + c + 4], [hx + 51, hy + 33]), WHITE.f, WHITE.line, [[(x, y) => every(3)(x), RED.f]]);
  },
  hold({ g, p }) { // 兩支鼓棒
    for (const [hand, aim] of [['armB', p.aim], ['armF', p.aimF]]) { const at = held({ ...p, aim }, hand); stick(g, at, -3, 12, 1, WOOD); stamp(g, oval(...at(13), 2.6, 2.6), '#fff2dc', WOOD.line, [[(x, y) => y > at(13)[1] + 0.6, '#e4ccaa']]); }
  },
  moves: {
    attack: [
      { lean: -1, armB: [53, 44], armF: [19, 46], aim: -80, aimF: -110, tail: -1 },
      { lean: 3, armB: [61, 54], armF: [26, 58], aim: 10, aimF: 40, beat: 1, tail: 3, hair: 2, ear: 1 },
      { lean: 3, armB: [60, 57], armF: [48, 58], aim: 24, aimF: 0, beat: 2, tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [54, 58], armF: [20, 60], aim: -30, tail: 1 }],
    skill: [
      { by: 0, armB: [54, 42], armF: [24, 58], aim: -80, aimF: 40, beat: 1, hair: 1 },
      { by: -2, armB: [48, 56], armF: [18, 40], aim: 130, aimF: -100, beat: 2, hair: 0 },
      { by: 0, armB: [54, 42], armF: [24, 58], aim: -80, aimF: 40, beat: 1, hair: 1 },
      { by: -2, armB: [48, 56], armF: [18, 40], aim: 130, aimF: -100, beat: 2, hair: 0 }],
    win: { palm: false, aim: -70, aimF: -110 },
  },
};

// 恩黛娜：靈契師。符杖和一圈浮在身邊的符片，把靈體請出來幫忙
const ROBE = { f: '#3a4c8c', d: '#28366c', l: '#7088cc', line: '#141c40' };
const JADE = { f: '#7ce8c4', d: '#48b8a0', l: '#e4fff4', line: '#1c5c5c' };
const slip = (g, x, y, glow) => { // 一張符片：上面是自己畫的雲紋
  stamp(g, box(x - 2.6, y - 5, x + 2.6, y + 5), glow ? '#d8fff0' : '#fff8e4', glow ? JADE.line : '#8a7058', [[(i, j) => j > y + 3.4, glow ? JADE.f : '#f0606c']]);
  dots(g, Math.round(x) - 1, Math.round(y) - 3, ['r.r', '.r.', 'rrr', '.r.', 'r.r'], { r: glow ? JADE.d : '#d84a5c' });
};
export const endana = {
  C: { hair: '#4c5c9c', hairM: '#3c4a84', hairD: '#2c3868', hairDD: '#202a54', hairL: '#a8b8ec', hairLine: '#121a38', eyeD: '#1c8874', eye: '#5ce8bc', eyeL: '#f0fff8', pupil: '#0c4438' },
  rest: { armB: [53, 57], aim: -84, ring: 0 },
  eyes: LASH.calm,
  sleeve: { r: [2.8, 5.4], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: ROBE.f, drop: 10, trim: 2 },
  leg: { sockAt: 0, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: ROBE.f, shoe: shoe(3, { fill: ROBE.f, dark: ROBE.d, light: ROBE.l, sole: JADE.d, line: ROBE.line }) },
  behind({ g, p, b }) { for (const [x, y, k] of [[8, 40, 0], [3, 56, 1], [13, 25, 1], [66, 32, 0]]) slip(g, x - (p.ring ?? 0) * 1.4, y + b + (p.hair + k) % 2 * 2 - (p.ring ?? 0) * 2, p.ring); },
  hairBack: back('long', JADE.f),
  skirt: skirt(ROBE, { bottom: 12.6, h: 16, n: 5, hem: JADE.f, mark: { c: WHITE.f, at: 6, n: 4 } }),
  top(g, cx, y) { // 交領、寬腰帶
    bodice(WHITE)(g, cx, y); stamp(g, limb(cx + 4.6, y + 1, cx - 2, y + 8, 1), ROBE.f, null); stamp(g, limb(cx - 4.6, y + 1, cx + 1, y + 6, 1), ROBE.f, null);
    stamp(g, box(cx - 6.4, y + 8, cx + 6.4, y + 13), ROBE.f, ROBE.line, [[x => x > cx + 3, ROBE.d], [(x, j) => Math.round(j - y) === 10, JADE.f]]); stamp(g, oval(cx, y + 10.4, 2.2, 2.2), JADE.f, JADE.line, [[(x, j) => x < cx && j < y + 10, '#ffffff']]);
  },
  over: cape(ROBE, JADE.f, 12),
  hair: hair('hime'),
  crown({ g, hx, hy, sw }) { // 小圓帽，兩邊流蘇
    const X = hx + 35.5, f = both(oval(X, hy + 24, 15, 12), (x, y) => y < hy + 24); stamp(g, f, ROBE.f, ROBE.line, [[(x, y) => !f(x + 2.4, y + 1), ROBE.d], [(x, y) => !f(x - 1, y - 1.4), ROBE.l], [(x, y) => y > hy + 21, JADE.f], [(x, y) => y > hy + 21 && every(3)(x), JADE.d]]);
    stamp(g, oval(X, hy + 11, 2.6, 2.6), JADE.f, JADE.line, [[(x, y) => x < X && y < hy + 11, '#ffffff']]);
    for (const d of [-1, 1]) { stamp(g, limb(X + d * 14.6, hy + 24, X + d * 16 - sw * 0.6, hy + 36, 0.6), JADE.f, JADE.line); stamp(g, poly([X + d * 16 - sw * 0.6 - 1.6, hy + 36], [X + d * 16 - sw * 0.6 + 1.6, hy + 36], [X + d * 16 - sw + 2.4, hy + 43], [X + d * 16 - sw - 2.4, hy + 43]), JADE.f, JADE.line); }
  },
  hold({ g, p }) { // 符杖：頂端一個環，環裡一團靈光
    const at = held(p); stick(g, at, -22, 18, 0.9, WOOD); const [x, y] = at(26); stamp(g, both(oval(x, y, 8.4, 8.4), not(oval(x, y, 6, 6))), GOLD.f, GOLD.line, [[i => i > x + 3, GOLD.d]]);
    const r = p.ring ? 5 : 3.6; stamp(g, oval(x, y, r, r), JADE.f, JADE.line, [[oval(x - 1, y - 1, r * 0.5, r * 0.5), '#ffffff']]); for (const d of [-1, 1]) slip(g, x + d * 9 - p.hair * 0.4, y + 11, p.ring);
  },
  moves: { attack: CAST.attack.map((a, i) => ({ ...a, ring: i === 1 || i === 2 ? 1 : 0 })), skill: SWING.skill.map((a, i) => ({ ...a, ring: 1 + (i % 2) * 0.6, eye: 'shut', mouth: 'small' })), hurt: SWING.hurt, dizzy: SWING.dizzy, win: { palm: false, aim: -88, ring: 1 } },
};

// 阿奎菈：鷹族的指揮官。翅膀比人還大，白色軍裝，望遠鏡指到哪裡，大家就打哪裡
const PLUME = { f: '#a8703c', d: '#744826', l: '#e0ac68', line: '#3a2014' };
const SKYB = { f: '#4c90d8', d: '#3468ac', l: '#a4d4ff', line: '#1c3464' };
export const aquila = {
  C: { hair: '#6c4a38', hairM: '#583a2e', hairD: '#422a24', hairDD: '#301e1c', hairL: '#c09070', hairLine: '#22120f', eyeD: '#a05810', eye: '#ffb02c', eyeL: '#fff0a0', pupil: '#40200a' },
  rest: { armB: [54, 57], armF: [22, 61], aim: -34 },
  eyes: LASH.bold,
  sleeve: { r: [3, 3.8], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: SKYB.f, trim: 2.2 },
  leg: { sockAt: 0, sock: SKYB.d, sockD: '#28508c', sockLine: SKYB.line, band: GOLD.f, shoe: shoe(7, { fill: PLUME.f, dark: PLUME.d, light: PLUME.l, sole: PLUME.line, line: PLUME.line }, (g, x, y) => dots(g, x - 2, y - 7, ['yyyyy'], { y: GOLD.f })) },
  behind({ g, p, b }) { // 一對大鷹翅：深色的翅尖、白色的一條
    const w = p.tail;
    for (const d of [-1, 1]) {
      const at = (x, y) => [36 + d * x, y + b - w * (x / 14)], P = (...q) => poly(...q.map(k => at(...k)));
      const far = P([5, 56], [13, 34], [21, 21], [28, 14], [36, 12], [43, 17], [40, 22], [45, 29], [40, 31], [43, 39], [37, 40], [39, 49], [32, 47], [32, 57], [25, 53], [24, 62], [17, 57], [14, 64], [8, 60]); // 長羽，尾端一片一片岔開
      stamp(g, far, '#8c5830', PLUME.line, [[(x, y) => !far(x + d * 2.6, y + 2), PLUME.d], [(x, y) => !far(x, y - 1.6), PLUME.l]]);
      for (const [a, c, e, f] of [[27, 22, 39, 23], [26, 25, 38, 32], [24, 29, 35, 41], [21, 34, 30, 48], [17, 39, 23, 54], [13, 44, 16, 58]]) stamp(g, limb(...at(a, c), ...at(e, f), 0.75), PLUME.line, null);
      const mid = any(P([6, 50], [14, 32], [22, 19], [28, 14], [33, 18], [31, 28], [26, 38], [18, 47], [9, 54]), ...[[32, 21], [31, 27], [28, 33], [24, 39], [19, 44], [13, 49], [8, 52]].map(([x, y]) => oval(...at(x, y), 3.4, 3.4))); // 白羽，一瓣一瓣
      stamp(g, mid, '#fff4dc', '#7c5038', [[(x, y) => !mid(x + d * 1.4, y + 1.8), '#dcc09c']]);
      const near = any(P([5, 47], [13, 31], [20, 19], [27, 12], [30, 16], [27, 25], [22, 33], [14, 41], [7, 48]), ...[[28, 18], [26, 24], [22, 30], [17, 36], [11, 42]].map(([x, y]) => oval(...at(x, y), 3.2, 3.2))); // 肩上的短羽
      stamp(g, near, PLUME.f, PLUME.line, [[(x, y) => !near(x + d * 1.2, y + 2), PLUME.d], [(x, y) => !near(x - 0.6, y - 1.6), PLUME.l], [(x, y) => every(5)(Math.round(y) + [0, 1, 2, 1][((Math.round(x) % 4) + 4) % 4]), PLUME.d]]);
    }
  },
  back(g, cx, y0, { p, b }) { const w = p.hair; for (const d of [-1, 1]) stamp(g, poly([cx + d * 1, y0 + 9], [cx + d * 9, y0 + 9], [cx + d * 13 - w, 77 + b], [cx + d * 5 - w, 80 + b]), WHITE.f, WHITE.line, [[() => d > 0, WHITE.d], [(x, y) => y > 75 + b, GOLD.f]]); }, // 軍裝後擺
  hairBack: back('wild', '#fff4dc'),
  skirt: skirt(SKYB, { bottom: 10.4, h: 9.4, n: 5, hem: GOLD.f }),
  top(g, cx, y) { bodice(WHITE, { belt: PLUME.d, buckle: GOLD.f })(g, cx, y); for (const j of [2, 5, 8]) for (const d of [-1, 1]) dots(g, Math.round(cx + d * 2.6) - 1, Math.round(y) + j, ['yy'], { y: GOLD.f }); stamp(g, limb(cx - 5, y + 1, cx + 5.4, y + 9, 1.3), SKYB.f, SKYB.line); },
  over(g, cx, y) { // 金色肩章、藍領巾
    for (const d of [-1, 1]) { stamp(g, oval(cx + d * 8.4, y + 3, 4.4, 2.6), GOLD.f, GOLD.line, [[(x, j) => j > y + 3.4, GOLD.d], [(x, j) => j < y + 1.8, GOLD.l]]); for (const i of [-3, -1, 1, 3]) stamp(g, limb(cx + d * 8.4 + i, y + 5, cx + d * 8.4 + i, y + 8, 0.4), GOLD.f, null); }
    stamp(g, poly([cx - 5, y - 0.6], [cx + 5, y - 0.6], [cx + 3, y + 3], [cx, y + 7], [cx - 3, y + 3]), SKYB.f, SKYB.line, [[x => x > cx + 1, SKYB.d]]);
  },
  hair: hair('wild', ({ g, P }) => stamp(g, P([33.4, 21.6], [39.6, 21.6], [41.4, 28], [41, 33], [39.6, 30.6], [37, 37], [35.6, 32.4], [33.6, 27]), '#fffaf0', '#8c6c58', [[x => every(3)(x), '#e4ccb4']])), // 一撮白的瀏海
  crown({ g, hx, hy }) { // 細髮帶，中間一顆藍寶石
    stamp(g, chain([[hx + 21, hy + 30, 1], [hx + 28, hy + 25.6, 1.2], [hx + 35.5, hy + 24, 1.4], [hx + 43, hy + 25.6, 1.2], [hx + 50, hy + 30, 1]]), GOLD.f, GOLD.line, [[x => x > hx + 40, GOLD.d]]);
    stamp(g, poly([hx + 35.5, hy + 19], [hx + 39.4, hy + 23.6], [hx + 35.5, hy + 28.4], [hx + 31.6, hy + 23.6]), SKYB.f, SKYB.line, [[(x, y) => x < hx + 35 && y < hy + 23.6, SKYB.l]]);
  },
  hold({ g, p }) { // 三節的黃銅望遠鏡
    const at = held(p);
    for (const [a, c, r] of [[14, 21, 4], [6, 14, 3.2], [-4, 6, 2.5]]) { const f = poly(at(a, -r), at(c, -r), at(c, r), at(a, r)); stamp(g, f, GOLD.f, GOLD.line, [[(i, j) => at.v(i, j) > r * 0.3, GOLD.d], [(i, j) => at.v(i, j) < -r * 0.5, GOLD.l], [(i, j) => at.u(i, j) > c - 1.6, PLUME.d]]); }
    stamp(g, limb(...at(21.6, -3), ...at(21.6, 3), 1), p.big ? '#ffffff' : SKYB.l, SKYB.line);
    if (p.big) for (const v of [-7, 0, 7]) stamp(g, limb(...at(25, v * 0.6), ...at(31, v), 0.8), '#fff6b8', GOLD.line);
  },
  moves: {
    attack: [
      { lean: -1, armB: [51, 50], armF: [23, 58], aim: -20, tail: -2 },
      { lean: 3, armB: [60, 48], armF: [21, 55], aim: -4, big: 'B', tail: 4, hair: 2, ear: 1 },
      { lean: 3, armB: [60, 49], armF: [21, 56], aim: -2, big: 'B', tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [54, 56], armF: [22, 60], aim: -24, tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 3, 4, 2][i], armB: [57, 38 - i % 2], armF: [19, 52], aim: -52, big: 'B', tail: [-3, 5, 2, 6][i], hair: i % 2, mouth: 'open' })),
    hurt: { aim: 20 }, dizzy: { aim: 50, armB: [49, 64], tail: -4 }, win: { palm: false, armB: [55, 42], aim: -76, tail: 5 },
  },
};
