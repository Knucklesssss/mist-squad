// 瑟魯沙的四位夥伴：跟沙漠裡的怪同一族，但都是人。仙人掌、蜥蜴、戴獸骨帽的狐狸、蛇（芬妮克在 pals.js）
import { any, both, box, chain, dots, every, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { shoe } from '../squad/js/art/body.js';
import { GOLD, PINK, leaf, lit } from '../squad/js/art/shade.js';
import { BASH, CAST, LASH, SWING, back, bodice, cape, hair, held, patch, skirt, stick } from './wear.js?v=bb64df3b';

const TAN = { skin: '#f0bd8e', skinD: '#d08f66', skinLine: '#7c452f', chin: '#6e3b2e', blush: '#ee8a72' }; // 曬過的膚色
const SAND = { f: '#f6dca8', d: '#d8b076', l: '#fff3d0', line: '#7a5230' };
const CLAY = { f: '#d9764a', d: '#ad5236', l: '#f4a678', line: '#5f2a20' };
const TEAL = { f: '#35b8b0', d: '#238890', l: '#92ecdc', line: '#12494e' };
const WOOD = { f: '#b9794a', d: '#8c5434', l: '#e2ac74', line: '#4a2a22' };
const BONE = { f: '#fdf6e6', d: '#dccfb8', l: '#ffffff', line: '#7a6658' };
const zig = (c, at, cx = 0) => [(x, y) => Math.round(y - at) === Math.round(Math.abs((((x - cx) % 6) + 6) % 6 - 3)), c]; // 鋸齒花紋

// 歐潘蒂：仙人掌族護衛，頭上一朵大花，仙人掌手臂盾牌長滿刺
const CACT = { f: '#4cb06c', d: '#2f8458', l: '#9ce49a', line: '#174a3c' };
const thorns = (g, at, list) => { for (const [x, y] of list) dots(g, Math.round(at[0] + x) - 1, Math.round(at[1] + y) - 1, ['w.w', '.w.'], { w: '#fffbe0' }); };
export const opuntia = {
  C: { ...TAN, hair: '#5cc07a', hairM: '#46a468', hairD: '#2f7f56', hairDD: '#225f48', hairL: '#c4f4b4', hairLine: CACT.line, eyeD: '#96305c', eye: '#e8608c', eyeL: '#ffc2c8', pupil: '#4c1434' },
  rest: { armB: [53, 60] },
  eyes: LASH.bold,
  sleeve: { r: [2.6, 3.6], fill: SAND.f, dark: SAND.d, line: SAND.line, cuff: CLAY.f, trim: 1.4, short: 3 },
  leg: { sockAt: 0.5, sock: SAND.f, sockD: SAND.d, sockLine: SAND.line, band: CLAY.f, shoe: shoe(6, { fill: '#a85a3c', dark: '#80402e', light: '#d88a5c', sole: '#4a241e', line: '#40201c' }) },
  hairBack: back('bob'),
  skirt: skirt(SAND, { bottom: 11, h: 11, hem: CLAY.f, mark: { c: TEAL.f, at: 5, n: 3 } }),
  top: bodice(SAND, { belt: TEAL.d, buckle: GOLD.f }),
  over(g, cx, y) { // 斗篷：鋸齒花紋和流蘇
    const f = poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 10, y + 4], [cx + 12, y + 9], [cx, y + 11], [cx - 12, y + 9], [cx - 10, y + 4]);
    stamp(g, f, CLAY.f, CLAY.line, [[x => x > cx + 5, CLAY.d], [(x, j) => x < cx - 5 && j < y + 4, CLAY.l], zig(GOLD.f, y + 3, cx), [(x, j) => j > y + 7.6 && f(x, j + 1), TEAL.f], [(x, j) => !f(x, j + 1.4), SAND.l], [(x, j) => !f(x, j + 1.4) && every(2)(x), CLAY.d]]);
  },
  hair: hair('round', ({ g, hx, hy }) => { // 兩邊各一片仙人掌
    for (const d of [-1, 1]) {
      const [x, y] = [hx + 35.5 + d * 19, hy + 25], f = any(oval(x, y, 5.4, 8), limb(x - d * 2, y + 5, x - d * 4, y + 8, 2.4), limb(x + d * 3, y - 2, x + d * 8, y - 4, 2.2), limb(x + d * 8, y - 4, x + d * 8.4, y - 9, 2.2));
      stamp(g, ...lit(f, CACT)); thorns(g, [x, y], [[-1, -4], [1, 1], [-1.6, 4], [d * 8, -8]]);
    }
  }),
  crown({ g, hx, hy }) { // 大粉紅花
    const [x, y] = [hx + 35.5, hy + 18];
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; stamp(g, oval(x + Math.cos(a) * 6.4, y + Math.sin(a) * 5, 4.6, 4), PINK.f, PINK.line, [[(p, q) => q > y + Math.sin(a) * 5 + 1.4, PINK.d], [(p, q) => q < y + Math.sin(a) * 5 - 1.6, PINK.l]]); }
    stamp(g, oval(x, y, 3.4, 3), GOLD.f, GOLD.line, [[(p, q) => q > y + 1, GOLD.d]]);
  },
  hold({ g, p }) { // 仙人掌盾：中間一片，上面兩隻小手臂
    const [x, y] = [p.armB[0] + 2, p.armB[1] - 1], f = any(oval(x, y, 7.6, 12), limb(x - 6, y - 4, x - 9, y - 6, 2.4), limb(x - 9, y - 6, x - 9, y - 11, 2.4), limb(x + 6, y - 1, x + 10, y - 3, 2.4), limb(x + 10, y - 3, x + 10, y - 9, 2.4));
    stamp(g, f, CACT.f, CACT.line, [[(i, j) => !f(i + 2.4, j + 1.6), CACT.d], [(i, j) => every(5)(i - Math.round(x)) && Math.abs(j - y) < 10, CACT.d], [(i, j) => !f(i - 1.4, j - 1.4), CACT.l]]);
    thorns(g, [x, y], [[-3, -7], [3, -5], [-3, 1], [3, 4], [0, 8], [-9, -10], [10, -8]]);
  },
  hand: (k, at, how, side) => side === 'B',
  moves: BASH,
};

// 拉瑟妲：沙丘蜥族的尋寶人，頭上一排鰭，腰上掛著錢袋，拿彎刀
const LIZ = { f: '#f0924a', d: '#c56430', l: '#ffc78a', line: '#6b2f1e' };
export const lacerta = {
  C: { ...TAN, hair: '#fbe2a4', hairM: '#ecc678', hairD: '#c4934c', hairDD: '#9c6c3c', hairL: '#fffbe0', hairLine: '#7a4a26', eyeD: '#0f6a6c', eye: '#2ec0b4', eyeL: '#c0fff0', pupil: '#0c3a40' },
  rest: { armB: [52, 59], aim: -52 },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'], open: ['oRo', 'wRo'] },
  sleeve: { r: [2.4, 3], fill: '#fff6e2', dark: '#e4cba4', line: '#8a6448', cuff: TEAL.f, short: 4 },
  leg: { sockAt: 0.15, sock: '#7a5240', sockD: '#5c3c32', sockLine: '#35201c', band: GOLD.f, shoe: shoe(6, { fill: '#c07a44', dark: '#925632', light: '#eaae72', sole: '#4a2a22', line: '#40241c' }) },
  behind({ g, p, b }) { // 又粗又長的條紋尾巴
    const w = p.tail, f = chain([[33, 65 + b, 5], [25, 73 + b, 4.8], [14 - w * 0.4, 77 + b, 4], [4 - w * 0.9, 73 + b, 3], [0 - w * 1.3, 64 + b, 2], [2 - w * 1.6, 57 + b, 1]]);
    for (const [x, y, dx, dy, k] of [[22, 69, -5, -6, 0.2], [13, 73, -5, -6, 0.5], [4, 70, -6, -3, 1]]) stamp(g, ...lit(poly([x + 4 - w * k, y + b], [x + dx - w * k, y + dy + b], [x - 3 - w * k, y + 2 + b]), TEAL, 1));
    stamp(g, f, LIZ.f, LIZ.line, [[(x, y) => !f(x + 1, y + 2.6), SAND.f], [(x, y) => every(7)(x + Math.round((y - b) * 0.6)) && f(x + 1, y + 3), LIZ.d], [(x, y) => !f(x, y - 1.4), LIZ.l]]);
  },
  hairBack(k) { back('bob')(k); const { g, P, C } = k; stamp(g, P([44, 44], [52, 42], [57, 50, 1], [58, 60, 2], [53, 57, 1.6], [50, 63, 2], [47, 54, 1]), C.hair, C.hairLine, [[(x, y) => every(4)(x), C.hairM]]); },
  skirt: skirt({ f: '#8a5a44', d: '#683f34', l: '#b48064', line: '#35201c' }, { bottom: 9.6, h: 8.6, n: 4, hem: '#b48064' }),
  top(g, cx, y) { // 短背心、腰上的錢袋
    bodice({ f: '#fff6e2', d: '#e4cba4', l: '#ffffff', line: '#8a6448' }, { belt: '#8a5236', buckle: GOLD.f })(g, cx, y);
    for (const d of [-1, 1]) stamp(g, poly([cx + d * 6, y], [cx + d * 2.6, y + 1], [cx + d * 2, y + 8.6], [cx + d * 6.4, y + 8.6]), TEAL.f, TEAL.line, [[() => d > 0, TEAL.d], [(x, j) => j > y + 7, GOLD.f]]);
    stamp(g, any(oval(cx - 8, y + 16, 4, 4), box(cx - 9.6, y + 11, cx - 6.4, y + 13)), '#c98a56', '#54301f', [[(x, j) => x > cx - 7, '#9c6240']]);
    dots(g, cx - 10, y + 14, ['.yy.', 'ywyy', '.yy.'], { y: GOLD.f, w: '#ffffff' });
  },
  over(g, cx, y) { stamp(g, oval(cx, y + 2, 7.6, 3.2), LIZ.f, LIZ.line, [[(x, j) => j > y + 3, LIZ.d], zig(GOLD.f, y, cx)]); },
  ears({ g, p, P }) { // 臉旁邊的鰭
    const e = p.ear;
    for (const m of [0, 1]) { const q = (x, y) => [m ? 71.4 - x : x, y], f = P(q(25, 42), q(16, 45 + e), q(17.6, 40 + e), q(11.6, 38 + e), q(16.6, 34.6 + e), q(12.6, 29 + e), q(25, 32)); stamp(g, f, TEAL.f, TEAL.line, [[(x, y) => !f(x, y + 3), TEAL.d], [(x, y) => !f(x, y - 1.4), TEAL.l]]); }
  },
  hair: hair('wild'),
  crown({ g, hx, hy, sw }) { // 頭頂一排背鰭
    for (const [x, y, dx, dy] of [[24, 28, -7, -7], [30, 23.6, -4, -11], [38, 22.4, 1, -13], [45, 24.6, 5, -9]]) stamp(g, ...lit(poly([hx + x - 4.6, hy + y], [hx + x + dx - sw * 0.6, hy + y + dy], [hx + x + 4.6, hy + y]), TEAL));
  },
  hold({ g, p }) { // 彎刀
    const at = held(p), f = poly(at(2, -1.6), at(9, -3), at(16, -2.6), at(23, 2.6), at(15, 2), at(9, 2), at(2, 1.6));
    stamp(g, f, '#eef6ff', '#4f5f84', [[(i, j) => at.v(i, j) > 0.3, '#b4c4e0']]);
    stamp(g, limb(...at(2, -3), ...at(2, 3), 0.8), GOLD.f, GOLD.line);
    stick(g, at, -4, 0, 1, WOOD);
  },
  moves: SWING,
};

// 芙碧娜：骨頭狐族的考古學家，斜戴獸骨帽，扛著大鏟子
const FOX = { f: '#ef8c48', d: '#c4602f', l: '#ffbe84', line: '#642c1c' };
export const vulpina = {
  C: { hair: FOX.f, hairM: '#dc7638', hairD: '#b0532a', hairDD: '#8a3f26', hairL: '#ffd8a6', hairLine: FOX.line, eyeD: '#7c4a12', eye: '#dca02c', eyeL: '#fff0a4', pupil: '#442408' },
  rest: { armB: [53, 58], aim: -78 },
  mouth: { smile: ['.ow'] },
  sleeve: { r: [2.5, 3.6], fill: SAND.f, dark: SAND.d, line: SAND.line, cuff: SAND.l, short: 2.5 },
  leg: { sockAt: 0.45, sock: '#e8c48c', sockD: '#c49a60', sockLine: '#6e4a30', band: '#8a5236', shoe: shoe(7, { fill: '#8a5236', dark: '#673b2a', light: '#ba7a50', sole: '#3a201a', line: '#34201a' }) },
  behind({ g, p, b }) { // 比身體還蓬的尾巴，尾尖白色
    const w = p.tail, f = any(chain([[33, 67 + b, 2.4], [25, 71 + b, 4.4], [15 - w * 0.4, 67 + b, 7.4], [9 - w * 0.8, 56 + b, 7.4], [9 - w * 1.2, 46 + b, 5]]), poly([3 - w * 1.1, 49 + b], [10 - w * 1.6, 35 + b], [15 - w * 1.1, 48 + b])), tip = (x, y) => y < 51 + b + Math.abs(((x + 60) % 6) - 3);
    stamp(g, f, FOX.f, FOX.line, [[(x, y) => !f(x + 2.6, y + 2), FOX.d], [(x, y) => !f(x - 1.6, y - 1), FOX.l], [tip, BONE.f], [(x, y) => tip(x, y) && !f(x + 2.6, y + 1), BONE.d]]);
  },
  hairBack: back('long', BONE.f),
  skirt: skirt({ f: '#a8744a', d: '#825434', l: '#d2a070', line: '#43281e' }, { bottom: 9.4, h: 8.6, n: 4, hem: '#d2a070' }),
  top(g, cx, y) { // 探險襯衫、斜背帶、捲起來的地圖
    bodice(SAND, { belt: '#8a5236', buckle: GOLD.f })(g, cx, y);
    stamp(g, limb(cx - 5, y + 1, cx + 5, y + 10, 0.7), '#8a5236', null);
    stamp(g, limb(cx - 9, y + 12, cx - 6, y + 16, 2), BONE.f, BONE.line, [[(x, j) => Math.abs(j - y - 14) < 0.7, '#d85a58']]);
  },
  over(g, cx, y) { stamp(g, poly([cx - 7, y], [cx + 7, y], [cx + 5, y + 4], [cx + 1, y + 7.6], [cx - 6, y + 4]), TEAL.f, TEAL.line, [[x => x > cx + 2, TEAL.d], [(x, j) => every(3)(x) && every(3)(Math.round(j)), TEAL.l]]); },
  ears({ g, p, hx, hy }) {
    const e = p.ear;
    for (const d of [-1, 1]) { const X = hx + 35.5, f = poly([X + d * 17, hy + 30], [X + d * (20 + e), hy + 8 + e * 1.5], [X + d * 4, hy + 23]); stamp(g, f, FOX.f, FOX.line, [[poly([X + d * 15, hy + 27], [X + d * (18 + e), hy + 13 + e * 1.5], [X + d * 8, hy + 23]), '#ffe4cc'], [(x, y) => y < hy + 13 + e * 1.5, '#6b3424']]); }
  },
  hair: hair('tuft'),
  crown({ g, hx, hy }) { // 獸骨帽：眼窩、鼻孔、兩支短角
    const X = hx + 36;
    for (const d of [-1, 1]) stamp(g, ...lit(chain([[X + d * 9, hy + 19, 2.6], [X + d * 14, hy + 15, 2.2], [X + d * 14.6, hy + 9.6, 1.1]]), BONE, 1));
    const f = any(oval(X, hy + 18, 11.4, 8.4), box(X - 7, hy + 20, X + 7, hy + 27.4));
    stamp(g, f, BONE.f, BONE.line, [[(x, y) => !f(x + 2.6, y + 1), BONE.d], [oval(X - 5, hy + 12.6, 3.6, 1.4), BONE.l]]);
    dots(g, X - 7, hy + 17, ['.kkk.....kkk.', 'kkkkk...kkkkk', 'kkkkk...kkkkk', '.kkk..k..kkk.', '.....kk......'], { k: '#3a2a3c' });
    dots(g, X - 6, hy + 25, ['L.L.L.L.L.L.L', 'L.L.L.L.L.L.L'], { L: BONE.line });
  },
  hold({ g, p }) { // 大鏟子
    const at = held(p);
    stick(g, at, -20, 15, 0.9, WOOD);
    stamp(g, limb(...at(-21, -3), ...at(-21, 3), 1), WOOD.f, WOOD.line);
    const f = poly(at(14, -4.6), at(22, -5), at(27, -2), at(29, 0), at(27, 2), at(22, 5), at(14, 4.6));
    stamp(g, f, '#d4dcec', '#4a5270', [[(i, j) => at.v(i, j) > 1, '#9aa6c4'], [(i, j) => Math.abs(at.v(i, j)) < 0.7 && at.u(i, j) < 23, '#7f8cb0'], [(i, j) => at.v(i, j) < -3, '#ffffff']]);
  },
  moves: SWING,
};

// 薇佩拉：蛇族祭司，陶罐裡養著一團不會熄的火
const VIP = { f: '#a880e4', d: '#7c58bc', l: '#d8bcff', line: '#3c2470' };
const FIRE = (g, x, y, k = 1, t = 0) => { // 火苗
  const f = (s, dy) => poly([x - 5 * s * k, y], [x - 5.6 * s * k, y - 5 * s * k], [x - (2.6 - t) * s * k, y - 8 * s * k], [x + t, y - 14 * s * k + dy], [x + 3 * s * k, y - 8 * s * k], [x + 5.8 * s * k, y - 5 * s * k], [x + 5 * s * k, y]);
  stamp(g, f(1, 0), '#ff7a34', '#9a2e20'); stamp(g, f(0.68, 1), '#ffb83c', null); stamp(g, f(0.36, 1), '#fff4b0', null);
};
export const vipera = {
  C: { hair: '#b48cec', hairM: '#9a70d8', hairD: '#7350b2', hairDD: '#573c90', hairL: '#ecd8ff', hairLine: VIP.line, eyeD: '#8c5a08', eye: '#ecb42c', eyeL: '#fff4a0', pupil: '#3a1a10', skin: '#fbe6d6' },
  rest: { armB: [47, 67], armF: [28, 67], pot: [38, 67] },
  eyes: LASH.bold,
  sleeve: { r: [2.8, 5], fill: CLAY.f, dark: CLAY.d, line: CLAY.line, cuff: GOLD.f, trim: 1.6 },
  leg: { sockAt: 0, sock: SAND.f, sockD: SAND.d, sockLine: SAND.line, band: GOLD.f, shoe: shoe(2, { fill: GOLD.f, dark: GOLD.d, light: GOLD.l, sole: '#8a4a24', line: GOLD.line }) },
  behind({ g, p, b }) { // 細長的蛇尾巴，捲一圈
    const w = p.tail, f = chain([[34, 66 + b, 3.6], [25, 76 + b, 3.6], [13 - w * 0.4, 80 + b, 3.4], [4 - w, 74 + b, 2.8], [7 - w * 1.2, 66 + b, 2.2], [13 - w * 1.2, 67 + b, 1.4], [13 - w, 71 + b, 0.8]]);
    stamp(g, f, VIP.f, VIP.line, [[(x, y) => !f(x, y + 2), VIP.d], [(x, y) => every(6)(x + Math.round(y - b)) && f(x, y + 2), '#ffe27a'], [(x, y) => !f(x, y - 1.3), VIP.l]]);
  },
  hairBack: back('long', '#f0b8f0'),
  skirt: skirt(CLAY, { bottom: 12.4, h: 16, n: 5, hem: GOLD.f, band: SAND.f, mark: { c: SAND.f, at: 7, n: 3 } }),
  top: bodice(CLAY, { front: SAND.f, belt: GOLD.d, buckle: TEAL.f }),
  over(g, cx, y) { // 大圓領：一圈一圈的金色和青色
    const f = both(oval(cx, y - 1, 12, 9), box(cx - 13, y - 0.4, cx + 13, y + 12));
    stamp(g, f, GOLD.f, GOLD.line, [[(x, j) => Math.hypot((x - cx) / 12, (j - y + 1) / 9) < 0.76, TEAL.f], [(x, j) => Math.hypot((x - cx) / 12, (j - y + 1) / 9) < 0.5, CLAY.l], [(x, j) => Math.hypot((x - cx) / 12, (j - y + 1) / 9) > 0.76 && x > cx + 4, GOLD.d]]);
  },
  hair: hair('hime'),
  crown({ g, hx, hy, P }) { // 眼鏡蛇頭巾：兩邊展開，額頭一顆寶石
    for (const m of [0, 1]) { const q = (x, y) => [m ? 71 - x : x, y], f = P(q(30, 21), q(21, 22), q(14.6, 29), q(13, 38), q(16, 47), q(20.6, 48), q(20.6, 36), q(23, 28), q(30, 25)); stamp(g, f, SAND.f, SAND.line, [[(x, y) => every(4)(y - hy), CLAY.f], [(x, y) => every(4)(y - hy) && m, CLAY.d], [(x, y) => !f(x, y + 1.6), GOLD.f]]); }
    const band = P([21, 28], [28, 22.4], [35.5, 20.6], [43, 22.4], [50, 28], [49, 30], [43, 26], [35.5, 24.6], [28, 26], [22, 30]);
    stamp(g, band, GOLD.f, GOLD.line, [[(x, y) => x > hx + 40, GOLD.d]]);
    patch(g, hx + 36, hy + 21, ['...L...', '..LrL..', '.LrwrL.', 'LrwrrdL', '.LrrdL.', '..LdL..', '...L...'], { L: GOLD.line, r: '#4fe0cc', w: '#e2fff8', d: '#238890' });
  },
  hold({ g, p }) { // 陶罐：罐口冒火
    const [x, y] = p.pot, f = any(oval(x, y + 2, 9, 7.6), box(x - 5, y - 6, x + 5, y));
    FIRE(g, x, y - 5, p.hot ?? 0.8, p.hair);
    if (p.fly) FIRE(g, p.fly[0], p.fly[1], 0.8, -2);
    stamp(g, f, CLAY.f, CLAY.line, [[(i, j) => !f(i + 2.6, j + 1.6), CLAY.d], [oval(x - 4, y - 0.5, 2.4, 1.6), CLAY.l], [(i, j) => Math.round(j - y - 3) === Math.round(Math.abs((((i - x) % 6) + 6) % 6 - 3)), SAND.l]]);
    stamp(g, box(x - 6.4, y - 7, x + 6.4, y - 5), CLAY.l, CLAY.line, [[i => i > x + 2, CLAY.f]]);
  },
  moves: {
    attack: [
      { lean: -1, armB: [47, 58], armF: [28, 58], pot: [38, 58], hot: 1, tail: -1 },
      { lean: 2, armB: [58, 55], armF: [42, 58], pot: [51, 56], hot: 1.25, tail: 3, hair: 2 },
      { lean: 2, armB: [58, 56], armF: [42, 59], pot: [51, 57], hot: 0.6, fly: [72, 50], tail: 3, hair: 2 },
      { lean: 1, armB: [50, 61], armF: [31, 62], pot: [41, 61], hot: 0.7, tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [48, 20 - i % 2], armF: [26, 20 - i % 2], pot: [37, 12 - [0, 2, 3, 1][i]], hot: 1.2, eye: 'shut', mouth: 'small', hair: i % 2, tail: i })),
    hurt: { armB: [48, 60], armF: [28, 60], pot: [38, 60] }, dizzy: { armB: [47, 69], armF: [28, 69], pot: [38, 69], hot: 0.4 },
    win: { palm: false, armB: [48, 26], armF: [26, 26], pot: [37, 15] },
  },
};

// 絲柯琵：蠍子族，大尾巴從背後彎到頭上，尾針有毒；兩把短刀
const STING = { f: '#7a4a9c', d: '#583274', l: '#b888d4', line: '#2c1440' };
export const scorpia = {
  C: { ...TAN, hair: '#5c3c78', hairM: '#4c2e66', hairD: '#38204e', hairDD: '#2a163c', hairL: '#a47cc4', hairLine: '#1c0e2c', eyeD: '#147a4c', eye: '#3cd07c', eyeL: '#d4ffc4', pupil: '#0a3420' },
  rest: { armB: [53, 59], armF: [20, 59], aim: -30, aimF: -150 },
  eyes: LASH.bold,
  sleeve: { r: [2.4, 3], fill: STING.f, dark: STING.d, line: STING.line, cuff: GOLD.f, trim: 1.6, short: 4 },
  leg: { sockAt: 0.1, sock: STING.d, sockD: '#402254', sockLine: STING.line, band: GOLD.f, shoe: shoe(5, { fill: GOLD.f, dark: GOLD.d, light: GOLD.l, sole: '#8a4a24', line: GOLD.line }) },
  behind({ g, p, b }) { // 一節一節的尾巴
    const w = p.tail * 1.2, pts = [[33, 67, 4.6], [22, 72, 4.8], [11 - w * 0.3, 67, 4.8], [4 - w * 0.6, 56, 4.6], [3 - w * 0.6, 44, 4.4], [5 + w * 0.4, 32, 4.2], [10 + w, 22, 4]];
    for (const [i, [x, y, r]] of pts.flatMap((q, i) => (pts[i + 1] ? [q, q.map((v, k) => (v + pts[i + 1][k]) / 2)] : [q])).entries()) stamp(g, oval(x, y + b, r + 0.8, r + 0.8), STING.f, STING.line, [[(a, c) => a - x + c - y - b > r * 0.7, STING.d], [oval(x - 1.4, y + b - 1.6, 1.8, 1.2), STING.l], [() => i === 0, STING.d]]);
    const [x, y] = [18 + w * 1.4, 13 + b]; stamp(g, any(oval(x, y, 6, 5.4)), '#e8505c', '#5c1430', [[(a, c) => a - x + c - y > 3, '#b03050'], [oval(x - 2, y - 2, 2, 1.2), '#ffb0a4']]);
    stamp(g, poly([x + 3, y - 4], [x + 13, y + 2 + w * 0.4], [x + 4, y + 4]), GOLD.f, GOLD.line, [[(a, c) => c > y + 1, GOLD.d], [(a) => a > x + 9, '#9cf08c']]);
  },
  hairBack: back('bob'),
  skirt: skirt(STING, { bottom: 10, h: 10, n: 5, hem: GOLD.f, band: CLAY.f }),
  top(g, cx, y) { bodice(STING, { front: SAND.f, belt: CLAY.f, buckle: GOLD.f })(g, cx, y); },
  over(g, cx, y) { // 沙漠面巾圍在脖子上
    const f = poly([cx - 9, y], [cx + 9, y], [cx + 10, y + 4], [cx + 3, y + 7], [cx - 2, y + 10], [cx - 10, y + 4]); stamp(g, f, CLAY.f, CLAY.line, [[x => x > cx + 3, CLAY.d], [(x, j) => !f(x, j + 1.4), GOLD.f], [(x, j) => every(4)(x) && Math.round(j - y) === 3, GOLD.l]]);
  },
  hair: hair('part', ({ g, hx, hy, sw }) => { // 側邊一條長辮子
    for (let i = 0; i < 5; i++) stamp(g, oval(hx + 52 - sw * 0.25 * i, hy + 42 + i * 5, 3.6 - i * 0.24, 3.2), '#4c2e66', '#1c0e2c', [[(x, y) => y < hy + 41 + i * 5, '#7c58a0']]);
    stamp(g, box(hx + 49.6 - sw, hy + 65, hx + 54 - sw, hy + 67), GOLD.f, GOLD.line);
  }),
  crown({ g, hx, hy }) { // 兩隻螯夾成的髮飾、額飾
    const X = hx + 35.5;
    for (const d of [-1, 1]) { const q = (x, y) => [X + d * x, hy + y]; stamp(g, any(oval(...q(15, 23), 4.6, 5), poly(q(11, 21), q(13, 10), q(17, 17)), poly(q(17, 18), q(22, 11), q(20, 23))), GOLD.f, GOLD.line, [[(x) => d > 0 && x > X + 16, GOLD.d]]); }
    stamp(g, chain([[X - 14, hy + 30, 0.7], [X, hy + 25.6, 0.9], [X + 14, hy + 30, 0.7]]), GOLD.f, GOLD.line); stamp(g, oval(X, hy + 27.6, 1.8, 2.4), '#9cf08c', GOLD.line);
  },
  hold({ g, p }) { // 兩把彎短刀，刀刃上抹了毒
    for (const [hand, aim] of [['armB', p.aim], ['armF', p.aimF]]) { const at = held({ ...p, aim }, hand), s = hand === 'armF' ? -1 : 1, f = poly(at(2, -1.4), at(9, -2.4 * s), at(16, 1.6 * s), at(9, 1.6), at(2, 1.4)); stamp(g, f, '#eef6ff', '#4f5f84', [[(i, j) => at.v(i, j) * s > 0.2, '#b4c4e0'], [(i, j) => at.u(i, j) > 11, '#9cf08c']]); stick(g, at, -3, 1, 0.9, GOLD); }
  },
  moves: { ...SWING, attack: [
    { lean: -2, armB: [46, 54], armF: [18, 52], aim: -60, aimF: -120, tail: -2 },
    { lean: 3, armB: [62, 53], armF: [44, 58], aim: 0, aimF: -20, tail: 4, hair: 2 },
    { lean: 3, armB: [56, 60], armF: [60, 52], aim: 20, aimF: -10, tail: 4, hair: 2 },
    { lean: 1, armB: [54, 59], armF: [21, 60], aim: -30, tail: 1 }], win: { palm: false, aim: -70, aimF: -110 }, hurt: { aim: -20 }, dizzy: { aim: 30, aimF: 150 } },
};

// 席格娜：戰地支援官。軍帽、急救包、號角，一面大旗子插在哪裡，大家就跟到哪裡
const FIELD = { f: '#7c9a5c', d: '#5a7844', l: '#b4cc88', line: '#2c4024' };
export const signa = {
  C: { hair: '#f4c49c', hairM: '#e0a478', hairD: '#b87c58', hairDD: '#946044', hairL: '#fff0d8', hairLine: '#5c3828', eyeD: '#2c5c8c', eye: '#58a4d8', eyeL: '#d4f4ff', pupil: '#142c48' },
  rest: { armB: [53, 58], aim: -86 },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'], open: ['oRo', 'wRo'] },
  sleeve: { r: [2.8, 3.8], fill: FIELD.f, dark: FIELD.d, line: FIELD.line, cuff: SAND.f, trim: 1.8 },
  leg: { sockAt: 0.2, sock: SAND.f, sockD: SAND.d, sockLine: SAND.line, band: FIELD.f, shoe: shoe(7, { fill: '#8a5236', dark: '#673b2a', light: '#ba7a50', sole: '#3a201a', line: '#34201a' }) },
  hairBack: back('long'),
  skirt: skirt(FIELD, { bottom: 11, h: 11, n: 6, hem: SAND.f }),
  top(g, cx, y) { // 軍服、斜背帶、急救包
    bodice(FIELD, { front: SAND.f, belt: '#8a5236', buckle: GOLD.f })(g, cx, y); stamp(g, limb(cx + 6, y + 1, cx - 7, y + 12, 1), '#8a5236', '#40241c');
    stamp(g, box(cx - 15, y + 14, cx - 3, y + 25), '#ffffff', '#7a5a50', [[(x, j) => j < y + 16, '#e8dcd0']]);
    dots(g, Math.round(cx) - 12, Math.round(y) + 18, ['..rr..', '..rr..', 'rrrrrr', 'rrrrrr', '..rr..', '..rr..'], { r: '#f0506c' });
  },
  over(g, cx, y) { // 肩章、紅領巾、掛在脖子上的小號角
    for (const d of [-1, 1]) stamp(g, oval(cx + d * 8, y + 2.4, 4, 2.2), GOLD.f, GOLD.line, [[(x, j) => j > y + 3, GOLD.d]]);
    stamp(g, poly([cx - 6, y], [cx + 6, y], [cx + 2, y + 4], [cx + 3, y + 9], [cx, y + 6], [cx - 3, y + 9], [cx - 2, y + 4]), '#f0506c', '#6c1c34', [[x => x > cx + 1, '#c03454']]);
    stamp(g, any(limb(cx + 5, y + 10, cx + 9, y + 9, 1), poly([cx + 8, y + 7.6], [cx + 13, y + 5], [cx + 13, y + 13], [cx + 8, y + 10.4])), GOLD.f, GOLD.line, [[(x, j) => j > y + 9.6, GOLD.d]]);
  },
  hair: hair('side'),
  crown({ g, hx, hy }) { // 斜戴的軍帽
    const X = hx + 34, f = poly([X - 15, hy + 23], [X - 17, hy + 14], [X - 4, hy + 9], [X + 12, hy + 11], [X + 17, hy + 18], [X + 15, hy + 24]);
    stamp(g, f, FIELD.f, FIELD.line, [[(x, y) => !f(x + 2.4, y + 2), FIELD.d], [(x, y) => !f(x - 1, y - 1.6), FIELD.l], [(x, y) => y > hy + 19.6, SAND.f]]);
    stamp(g, poly([X - 14, hy + 23], [X + 15, hy + 23], [X + 11, hy + 27.4], [X - 10, hy + 27.4]), '#5a4038', '#2c1c1c', [[(x, y) => y < hy + 24.6, '#8c6a58']]);
    patch(g, X + 1, hy + 16, ['...L...', '..LyL..', 'LLyyyLL', '.LyyyL.', '.LyLyL.', '.L...L.'], { L: GOLD.line, y: GOLD.f });
  },
  hold({ g, p }) { // 大旗：旗面會飄
    const at = held(p), s = p.hair + (p.tail > 0 ? 1 : 0); stick(g, at, -24, 32, 1, WOOD); stamp(g, oval(...at(33), 2.4, 2.4), GOLD.f, GOLD.line);
    const n = 6, up = [], low = []; for (let i = 0; i <= n; i++) { const u = i * 4.6, w = Math.sin(i * 1.1 + s * 1.6) * 1.8; up.push(at(30 + w * (i > 0), u)); low.unshift(at(13 + w * (i > 0) + (i === n ? 4 : 0), u - (i === n ? 5 : 0))); }
    const f = poly(...up, ...low); stamp(g, f, '#f0506c', '#6c1c34', [[(i, j) => every(7)(Math.round(at.v(i, j) + s * 2)), '#c83a5c'], [(i, j) => at.u(i, j) > 27.6 || at.u(i, j) < 15, GOLD.f]]);
    const [x, y] = at(21.6, 11); patch(g, x, y, ['...w...', '..www..', '.wwwww.', 'www.www', 'ww...ww', 'w.....w'], { w: '#fff8e0' });
  },
  moves: { ...CAST, attack: CAST.attack.map((a, i) => ({ ...a, armB: [a.armB[0] - 5, a.armB[1]], aim: [-100, -62, -70, -84][i] })) },
};

// 希洛可：踩著飛毯的信差。哪條路沒人守就飛去哪裡，人還沒到，風先到
const RUG = { f: '#e0466a', d: '#a82c54', l: '#ff8c9c', line: '#541434' };
export const sirocco = {
  C: { ...TAN, hair: '#fbf8ff', hairM: '#dcd4ec', hairD: '#a89cc4', hairDD: '#8478a4', hairL: '#ffffff', hairLine: '#4a3e68', eyeD: '#147878', eye: '#30ccc0', eyeL: '#d0fff4', pupil: '#0a383c' },
  rest: { armB: [55, 57], armF: [16, 57], legB: [42, 79, 0], legF: [31, 80, 0] },
  eyes: LASH.bold,
  mouth: { smile: ['.ow'], open: ['oRo', 'oRo'] },
  sleeve: { r: [2.8, 3.4], fill: '#ffffff', dark: '#d8d0e8', line: '#6c6088', cuff: GOLD.f, trim: 1.4, short: 5 },
  wrist: { fill: GOLD.f, dark: GOLD.d, line: GOLD.line, r: [1.8, 1.9, 2.1], gap: [4, 4, 5] },
  leg: { sockAt: 0, sock: RUG.f, sockD: RUG.d, sockLine: RUG.line, band: GOLD.f, shoe: (g, x, y, up) => { const f = any(box(x - 2, y - 3, x + 2, y), box(x - 2, y - 2 - up, x + 4, y - up), limb(x + 4, y - 2 - up, x + 5.4, y - 4.4 - up, 0.9)); stamp(g, f, TEAL.f, TEAL.line, [[i => i > x + 1, TEAL.d], [(i, j) => j > y - 1, GOLD.d]]); } },
  behind({ g, p, b }) { // 往後飄的長圍巾
    const w = p.tail, s = p.hair;
    for (const [a, slope, c] of [[53, 0.34, { ...TEAL, f: TEAL.d, d: '#1c6c78', l: TEAL.f }], [47, -0.12, TEAL]]) {
      const y = i => a + b + i * i * 0.9 * slope + Math.sin(i * 1.1 + s * 1.2) * (0.6 + i * 0.34) - w * i * 0.2, up = [], low = [];
      for (let i = 0; i <= 8; i++) { const x = 34 - i * 5.6 - w * i * 0.1, r = 2.6 + i * 0.22; up.push([x, y(i) - r]); low.unshift([x, y(i) + r]); }
      const end = 34 - 44.8 - w * 0.8, f = poly(...up, ...low); for (const k of [-3, 0, 3]) stamp(g, limb(end, y(8) + k, end - 4, y(8) + k + 1 - s, 0.6), GOLD.f, GOLD.line);
      stamp(g, f, c.f, c.line, [[(i, j) => !f(i, j + 2), c.d], [(i, j) => !f(i, j - 1.6), c.l], [(i) => i < end + 5 && i > end + 2.4, GOLD.f]]);
    }
  },
  back(g, cx, y0, { p, b }) { // 飛毯：波浪一樣地飄，兩頭有流蘇
    const s = p.hair * 1.3 + p.tail * 0.5, n = 9, top = [], low = [], y = i => Math.sin(i * 0.85 + s) * 1.8;
    for (let i = 0; i <= n; i++) { top.push([1 + i * 7.8, 76.6 + y(i) - (i === n ? 4 : 0) + b]); low.unshift([-5 + i * 9, 84.6 + y(i) - (i === n ? 5 : 0) + b]); }
    const f = poly(...top, ...low), mid = x => 80.6 + b + Math.sin(((x + 2) / 8.4) * 0.85 + s) * 1.8 - (x > 66 ? (x - 66) * 0.7 : 0);
    for (const [x, i, d] of [[-2, 0, -1], [73, n, 1]]) for (const k of [-3, 0, 3]) stamp(g, limb(x, mid(x) + k, x + d * 5.4, mid(x) + k + 2.4 - p.hair * 0.6, 0.6), GOLD.f, GOLD.line);
    stamp(g, f, RUG.f, RUG.line, [[(x, j) => j > mid(x) + 1.6, RUG.d], [(x, j) => !f(x, j - 1.6) || !f(x, j + 1.8), GOLD.f], [(x, j) => Math.abs(j - mid(x)) + Math.abs((((x + 60) % 12) - 6) * 0.7) < 2.6, TEAL.f], [(x, j) => Math.abs(j - mid(x)) + Math.abs((((x + 60) % 12) - 6) * 0.7) < 1.1, '#fff6d8']]);
  },
  hairBack: back('bob'),
  skirt(g, sx, y, sway, puff) { // 短袍，腰上綁一條紅腰帶
    skirt({ f: '#fff6e4', d: '#e0c8b8', l: '#ffffff', line: '#7a5a58' }, { bottom: 11.4, h: 11.4, n: 6, hem: TEAL.f, band: GOLD.f })(g, sx, y, sway, puff);
    stamp(g, poly([sx - 7, y - 1], [sx + 7, y - 1], [sx + 7, y + 3], [sx - 1, y + 3.4], [sx - 2 + sway, y + 12], [sx - 6 + sway, y + 11], [sx - 5, y + 3]), RUG.f, RUG.line, [[x => x > sx + 2, RUG.d], [(x, j) => j > y + 9.4, GOLD.f]]); // 腰帶，一頭垂下來
  },
  top(g, cx, y) { bodice({ f: '#ffffff', d: '#d8d0e8', l: '#ffffff', line: '#6c6088' })(g, cx, y); for (const d of [-1, 1]) { const f = poly([cx + d * 1.8, y], [cx + d * 6.4, y], [cx + d * 6.6, y + 11], [cx + d * 3.4, y + 11]); stamp(g, f, RUG.f, RUG.line, [[() => d > 0, RUG.d], [(x, j) => !f(x - d * 1.4, j), GOLD.f]]); } },
  over(g, cx, y) { // 圍在脖子上的圍巾
    const f = any(oval(cx, y + 2, 8.6, 3.6), oval(cx - 5, y + 3.6, 4, 3)); stamp(g, f, TEAL.f, TEAL.line, [[(x, j) => j > y + 3.6, TEAL.d], [(x, j) => j < y + 0.4 && x < cx, TEAL.l]]); stamp(g, oval(cx + 3.4, y + 3.4, 2.2, 2.2), GOLD.f, GOLD.line, [[(x, j) => x < cx + 3 && j < y + 3, '#ffffff']]);
  },
  hair: hair('wild'),
  crown({ g, hx, hy, sw }) { // 頭巾、寶石、一根羽毛
    const X = hx + 35.5, f = poly([X - 16, hy + 31], [X - 16.4, hy + 22], [X - 11, hy + 14], [X, hy + 11], [X + 11, hy + 14], [X + 16.4, hy + 22], [X + 16, hy + 31], [X + 9, hy + 25.6], [X, hy + 23.4], [X - 9, hy + 25.6]);
    stamp(g, chain([[X + 2, hy + 16, 1.8], [X + 6 - sw * 0.6, hy + 4, 2.8], [X + 13 - sw, hy - 4, 1.6]]), '#ffffff', '#6c6088', [[(x, y) => x > X + 6 + (hy + 6 - y) * 0.6, RUG.l]]);
    stamp(g, f, TEAL.f, TEAL.line, [[(x, y) => !f(x + 2.6, y + 1), TEAL.d], [(x, y) => !f(x - 1.2, y - 1.6), TEAL.l], [(x, y) => Math.abs((x - X) * 0.42 + (y - hy - 18)) < 0.8 || Math.abs((x - X) * -0.42 + (y - hy - 22)) < 0.8, TEAL.d]]);
    stamp(g, poly([X, hy + 14], [X + 4, hy + 18.6], [X, hy + 23.6], [X - 4, hy + 18.6]), RUG.f, GOLD.line, [[(x, y) => x < X && y < hy + 18.6, RUG.l], [(x, y) => x > X + 1 && y > hy + 19, RUG.d]]);
  },
  hold({ g, p }) { // 出拳的時候，風繞著拳頭轉
    if (!p.gust) return;
    const [x, y] = p.armB; for (const [r, a] of [[7, 0.4], [10.6, 1.6]]) { const f = both(both(oval(x + 3, y, r, r * 0.86), not(oval(x + 3, y, r - 1.7, r * 0.86 - 1.7))), (i, j) => Math.sin(Math.atan2(j - y, i - x - 3) * 1.5 + a + p.gust) > -0.3); stamp(g, f, '#eafffb', TEAL.d); }
  },
  moves: {
    attack: [
      { lean: -2, armB: [44, 56], armF: [18, 54], tail: -1 },
      { lean: 4, armB: [64, 54], armF: [15, 52], big: 'B', gust: 1, tail: 5, hair: 2 },
      { lean: 4, armB: [64, 55], armF: [15, 53], big: 'B', gust: 2, tail: 4, hair: 1 },
      { lean: 1, armB: [56, 57], armF: [16, 57], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[2, 5, 6, 4][i], legB: [42, 79 - [2, 5, 6, 4][i], 0], legF: [31, 80 - [2, 5, 6, 4][i], 0], armB: [60, 44], armF: [12, 44], gust: i + 1, hair: i % 3, tail: 3 + i, mouth: 'open' })),
    win: { palm: false, armB: [57, 44], armF: [15, 46] },
  },
};
