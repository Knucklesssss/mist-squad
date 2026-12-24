// 涅莫拉的六位夥伴：跟森林裡的怪同一族，但都是人。蘑菇、鼠、螢火蟲、啄木鳥、蝸牛、蜜蜂
import { any, both, box, chain, dots, every, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { shoe } from '../squad/js/art/body.js';
import { CREAM, GOLD, MOSS, leaf, lit } from '../squad/js/art/shade.js';
import { BASH, CAST, LASH, SWING, back, bodice, cape, hair, held, patch, skirt, stick } from './wear.js?v=32c21c6f';

const WOOD = { f: '#b9794a', d: '#8c5434', l: '#e2ac74', line: '#4a2a22' };
const BARK = { fill: '#9a6240', dark: '#754630', light: '#c98f60', sole: '#4a2a22', line: '#3d2120' };
const WHITE = { f: '#fff8ea', d: '#e4d2b4', l: '#ffffff', line: '#8a6a54' };
const RED = { f: '#ee6a5e', d: '#bf4350', l: '#ff9c86', line: '#6e2234' };

// 米瑟娜：戴著大蘑菇傘帽的守林人，盾牌上長著小苗
const CAP = { f: '#ff93b0', d: '#dd6190', l: '#ffcbd6', line: '#7c2a50' };
export const mycena = {
  C: { hair: '#c3e287', hairM: '#a2cd68', hairD: '#6d9f4c', hairDD: '#4b7c42', hairL: '#f2fcc8', hairLine: '#305a36', eyeD: '#2f6a34', eye: '#63b04a', eyeL: '#d6f59a', pupil: '#1c3f24' },
  rest: { armB: [52, 61] },
  eyes: LASH.soft,
  sleeve: { r: [2.8, 4], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: MOSS.d, trim: 1.6 },
  leg: { sockAt: 0.3, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: MOSS.f, shoe: shoe(5, BARK) },
  hairBack: back('bob'),
  skirt(...a) { skirt(MOSS, { hem: '#c5ec86' })(...a); const [g, sx, y] = a; stamp(g, poly([sx - 4, y], [sx + 4, y], [sx + 5.4, y + 9], [sx, y + 10.6], [sx - 5.4, y + 9]), WHITE.f, WHITE.line, [[x => x > sx + 2, WHITE.d]]); },
  top: bodice(MOSS, { front: WHITE.f, belt: WOOD.f, buckle: GOLD.f }),
  over: cape({ f: '#5f9a4e', d: '#467c44', l: '#8cc468', line: '#244a30' }, '#c5ec86'),
  hair: hair('round'),
  crown({ g, hx, hy }) {
    const X = hx + 35.5, f = both(oval(X, hy + 27, 24.5, 21), box(X - 30, hy, X + 30, hy + 26.6)), under = both(oval(X, hy + 26.4, 21, 3.4), box(X - 30, hy + 25, X + 30, hy + 40));
    stamp(g, under, CREAM.f, CREAM.line, [[(x, y) => every(3)(x) || y > hy + 28, CREAM.d]]);
    stamp(g, f, CAP.f, CAP.line, [[(x, y) => ((x - X + 4) / 24.5) ** 2 + ((y - hy - 23) / 20) ** 2 > 0.86, CAP.d], [oval(X - 9, hy + 11, 6, 2), CAP.l],
      ...[[-14, 20, 3.6, 2.8], [1, 13.6, 4.4, 3.4], [14, 19.6, 3.6, 3], [-3, 23.6, 2.6, 1.6], [7, 24, 2, 1.4]].map(([x, y, a, b]) => [oval(X + x, hy + y, a, b), '#fff4dc'])]);
  },
  hold({ g, p }) { // 圓木盾：邊上長苔，中間冒出一株小苗
    const [x, y] = [p.armB[0] + 2, p.armB[1]], f = oval(x, y, 9.6, 11);
    stamp(g, f, WOOD.f, WOOD.line, [[(i, j) => every(4)(i) && f(i, j), WOOD.d], [(i, j) => !f(i + 2.4, j + 2), WOOD.d], [(i, j) => !oval(x, y, 7.6, 9)(i, j), MOSS.f], [(i, j) => !oval(x, y, 7.6, 9)(i, j) && i + j > x + y, MOSS.d]]);
    patch(g, x, y, ['.LLL.LLL.', 'LlggLglgL', 'LggglgggL', '.LLLgLLL.', '...LgL...', '..LwwwL..', '..LLLLL..'], { L: MOSS.line, l: MOSS.l, g: MOSS.f, w: WHITE.f });
  },
  hand: (k, at, how, side) => side === 'B',
  moves: BASH,
};

// 莉安娜：大圓耳朵的鼠族採藤人，甩長長的藤鞭
const NUT = { f: '#c98a56', d: '#9c6240', l: '#ecb888', line: '#54301f' };
const VINE = { f: '#6cbb52', d: '#468c44', l: '#b8e880', line: '#23502f' };
export const liana = {
  C: { hair: NUT.f, hairM: '#b4774a', hairD: '#8a5438', hairDD: '#6d3f2e', hairL: '#f6d0a4', hairLine: NUT.line, eyeD: '#7a3a5c', eye: '#d0688c', eyeL: '#ffc4cc', pupil: '#451c38' },
  sleeve: { r: [2.6, 4], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: VINE.f, trim: 1.4 },
  leg: { sockAt: 0.45, sock: '#8a5a44', sockD: '#6a4236', sockLine: '#3d2420', band: VINE.f, shoe: shoe(6, BARK, (g, x, y) => dots(g, x - 2, y - 6, ['ggggg'], { g: VINE.l })) },
  behind({ g, p, b }) { // 藤蔓一樣的尾巴，長著葉子
    const w = p.tail, f = chain([[33, 66 + b, 1.8], [24, 72 + b, 1.8], [15 - w * 0.5, 70 + b, 1.7], [11 - w, 61 + b, 1.6], [15 - w * 1.4, 53 + b, 1.4], [11 - w * 1.8, 47 + b, 1.2]]);
    stamp(g, ...lit(f, VINE, 1));
    for (const [x, y, dx, dy, k] of [[20, 72, -4, 6, 0.3], [12, 64, -7, 0, 1], [13, 54, 6, -3, 1.4], [11, 47, -4, -6, 1.8]]) stamp(g, ...lit(leaf(x - w * k, y + b, dx, dy), VINE, 1));
  },
  hairBack(k) { // 兩條麻花辮
    const { g, C, hx, hy, sw } = k;
    back('bob')(k);
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) stamp(g, oval(hx + 35.5 + d * (17.4 + i * 0.5) - sw * i * 0.5, hy + 49 + i * 5, 3.6 - i * 0.3, 3.2), i % 2 ? C.hairM : C.hair, C.hairLine, [[x => (x - hx - 35.5) * d > 19, C.hairD]]);
    for (const d of [-1, 1]) dots(g, Math.round(hx + 35.5 + d * 19 - sw * 2) - 2, hy + 67, ['.g.g.', 'ggwgg', '.gLg.'], { g: VINE.f, w: WHITE.f, L: VINE.d });
  },
  skirt: skirt({ f: '#8fc968', d: '#66a24f', l: '#c8ec98', line: '#2c5a34' }, { hem: WHITE.f, band: '#66a24f', mark: { c: '#ff9db4', at: 6, n: 5 } }),
  top: bodice(NUT, { front: WHITE.f, belt: VINE.d, buckle: '#ff9db4' }),
  ears({ g, p, hx, hy, C }) {
    for (const d of [-1, 1]) { const x = hx + 35.5 + d * 15.5, y = hy + 21 + p.ear; stamp(g, oval(x, y, 9.4, 9), C.hair, C.hairLine, [[oval(x + d * 0.5, y + 1, 6, 5.8), '#ffb4b0'], [(i, j) => oval(x + d * 0.5, y + 1, 6, 5.8)(i, j) && j < y - 1, '#e88a94']]); }
  },
  hair: hair('part'),
  crown({ g, hx, hy, D }) { // 藤蔓頭冠和小白花
    for (const [x, y, dx, dy] of [[22, 29, -4, -5], [27, 25.6, -2, -6], [33, 23.6, 3, -6], [44, 25.4, 4, -5], [48.6, 29, 5, -3]]) stamp(g, ...lit(leaf(hx + x, hy + y, dx, dy, 0.4), VINE, 1));
    stamp(g, chain([[hx + 21, hy + 30, 1], [hx + 27, hy + 25.4, 1], [hx + 35.5, hy + 23.4, 1], [hx + 44, hy + 25.4, 1], [hx + 50, hy + 30, 1]]), VINE.f, VINE.line);
    D(36, 19, ['..LLL..', '.LwLwL.', 'LwwywwL', 'LLyyyLL', 'LwwywwL', '.LwLwL.', '..LLL..'], { L: '#a86a7c', w: '#ffffff', y: GOLD.f });
  },
  rest: { whip: 0 },
  hold({ g, p }) { // 藤鞭：平常捲起來，出手甩出去
    const [x, y] = p.armB;
    if (!p.whip) { for (const r of [5.4, 3]) stamp(g, both(oval(x + 1, y + 5, r, r), not(oval(x + 1, y + 5, r - 1.6, r - 1.6))), VINE.f, VINE.line); return; }
    const f = chain(p.whip.map(([a, c], i) => [x + a, y + c, 1.9 - i * 0.2]));
    stamp(g, ...lit(f, VINE, 1));
    for (const [i, dx, dy] of [[1, 2, -6], [2, 2, 6], [3, 3, -6]]) if (p.whip[i]) stamp(g, ...lit(leaf(x + p.whip[i][0], y + p.whip[i][1], dx, dy), VINE, 1));
  },
  moves: {
    attack: [
      { lean: -2, armB: [52, 42], armF: [24, 57], whip: [[0, 0], [5, -8], [2, -17], [-7, -22]], tail: -1 },
      { lean: 3, armB: [60, 53], armF: [23, 57], whip: [[0, 0], [9, -6], [18, 1], [28, -3]], tail: 3, hair: 2, ear: 1 },
      { lean: 3, armB: [59, 54], armF: [23, 58], whip: [[0, 0], [9, 4], [18, -2], [27, 4]], tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [52, 58], armF: [23, 60], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [53, 42 - [0, 2, 3, 1][i]], armF: [20, 54], whip: [[0, 0], [7, -7], [2, -14], [-7, -11 - i]], hair: i % 2, tail: i })),
  },
};

// 露希歐：螢火蟲少女，提著裝滿光的燈籠巡夜
const NIGHT = { f: '#4a5fae', d: '#34448a', l: '#7f97de', line: '#1c2356' };
const GLOW = { f: '#ffd84e', d: '#f0a22e', l: '#fffbd0', line: '#7d4a1a' };
const FILM = { f: '#e2f3ff', d: '#b4d2f2', l: '#ffffff', line: '#7f9fd0' };
export const luciola = {
  C: { hair: '#5870c4', hairM: '#465aa8', hairD: '#34438a', hairDD: '#28336e', hairL: '#a9c0ff', hairLine: '#1c2356', eyeD: '#a8641a', eye: '#f2b534', eyeL: '#fff3a0', pupil: '#5c300e' },
  rest: { armB: [52, 57] },
  sleeve: { r: [2.6, 3.8], fill: NIGHT.f, dark: NIGHT.d, line: NIGHT.line, cuff: GLOW.f, trim: 1.4 },
  leg: { sockAt: 0.2, sock: '#3a4478', sockD: '#2b3360', sockLine: '#181d44', band: GLOW.f, shoe: shoe(5, { fill: NIGHT.f, dark: NIGHT.d, light: NIGHT.l, sole: GLOW.d, line: NIGHT.line }) },
  back(g, cx, y0, { p, b }) { // 四片薄翅膀
    const w = p.tail * 1.2;
    for (const d of [-1, 1]) for (const [x, y, x2, y2] of [[27, 46 - w, 24, 58 - w * 0.6], [21, 64 + w * 0.4, 14, 70 + w * 0.3]]) {
      const f = poly([cx + d * 4, 55 + b], [cx + d * x * 0.6, y - 4 + b], [cx + d * x, y + b], [cx + d * x2, y2 + b], [cx + d * x2 * 0.6, y2 + 2 + b]);
      stamp(g, f, FILM.f, FILM.line, [[(i, j) => !f(i, j + 2.4), FILM.d], [(i, j) => every(5)(i * 0.7 + j) && f(i, j - 2), '#cbe4fb']]);
    }
  },
  hairBack: back('bob'),
  skirt: skirt(NIGHT, { bottom: 11, h: 11.5, hem: GLOW.f, mark: { c: GLOW.l, at: 5, n: 4 } }),
  top: bodice(NIGHT, { front: '#f4f7ff', belt: GLOW.d, buckle: GLOW.l }),
  over(g, cx, y) { cape({ f: '#6f88d8', d: '#5068ba', l: '#a4baf6', line: NIGHT.line }, GLOW.f)(g, cx, y); patch(g, cx, y + 4, ['.LLL.', 'LywyL', 'LyyyL', '.LLL.'], { L: GLOW.line, y: GLOW.f, w: GLOW.l }); },
  hair: hair('side'),
  crown({ g, hx, hy, p }) { // 觸角上兩盞小燈
    for (const d of [-1, 1]) {
      const X = hx + 35.5, q = p.ear - p.hair;
      stamp(g, chain([[X + d * 5, hy + 23, 0.8], [X + d * 9, hy + 15, 0.8], [X + d * 15 + q, hy + 10, 0.8]]), NIGHT.f, NIGHT.line);
      stamp(g, oval(X + d * 17.5 + q, hy + 8, 4.4, 4.4), GLOW.f, GLOW.line, [[(i, j) => i > X + d * 17 + q + 1.4 || j > hy + 10, GLOW.d], [oval(X + d * 17 + q - 1.4, hy + 7, 1.7, 1.5), GLOW.l]]);
    }
  },
  hold({ g, p }) { // 燈籠：罩子裡一團光
    const [x, y] = p.armB, t = y + 3;
    stamp(g, limb(x, y, x, t + 1, 0.5), GOLD.f, GOLD.line);
    stamp(g, poly([x - 4, t + 4], [x - 2, t], [x + 2, t], [x + 4, t + 4]), GOLD.f, GOLD.line, [[i => i > x, GOLD.d]]);
    const f = oval(x, t + 10, 6.6, 6.4);
    stamp(g, f, GLOW.l, GLOW.line, [[(i, j) => !oval(x - 0.5, t + 9.5, 4.8, 4.6)(i, j), GLOW.f], [(i, j) => !f(i + 1.6, j + 1.6), GLOW.d], [oval(x, t + 10, 2, 2), '#ffffff']]);
    stamp(g, box(x - 4, t + 16, x + 4, t + 17.4), GOLD.d, GOLD.line);
  },
  moves: {
    attack: [
      { lean: -1, armB: [46, 50], armF: [23, 58], tail: -1 },
      { lean: 2, armB: [61, 46], armF: [22, 57], tail: 3, hair: 2, ear: 1 },
      { lean: 2, armB: [60, 47], armF: [22, 58], tail: 0, hair: 2, ear: 1 },
      { lean: 1, armB: [54, 54], armF: [23, 60], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[1, 3, 4, 2][i], armB: [53, 38 - [0, 2, 3, 1][i]], armF: [19, 50], tail: [0, 3, 0, 3][i], hair: i % 2, eye: 'happy' })),
  },
};

// 琵可：啄木鳥木匠，頭上一撮紅羽毛，扛著比自己還重的木槌
const BLUE = { f: '#5a9be0', d: '#3f77be', l: '#a2d2fb', line: '#1f3f78' };
export const picus = {
  C: { hair: '#6aaaea', hairM: '#528fd6', hairD: '#3a6cb4', hairDD: '#2c5594', hairL: '#d2edff', hairLine: BLUE.line, eyeD: '#7a4416', eye: '#c98232', eyeL: '#ffdf9a', pupil: '#43240c' },
  rest: { armB: [51, 58], aim: -62, mallet: 1 },
  eyes: LASH.bold,
  mouth: { open: ['oRo', '.o.'], smile: ['ow.'] },
  sleeve: { r: [2.5, 3.6], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: RED.f, trim: 1.4, short: 2 },
  leg: { sockAt: 0, sock: '#4f6fa8', sockD: '#3b5588', sockLine: '#22335c', band: '#4f6fa8', shoe: shoe(5, { fill: GOLD.f, dark: GOLD.d, light: GOLD.l, sole: '#8a4a24', line: GOLD.line }) },
  behind({ g, p, b }) { // 尾羽
    const w = p.tail;
    for (const [x, y] of [[13, 81], [8, 75], [7, 67]]) { const [X, Y] = [x - w, y + b - w * 0.6], f = poly([33, 62 + b], [X + 8, Y - 5], [X, Y - 1], [X + 1, Y + 2], [X + 9, Y + 3], [33, 69 + b]); stamp(g, f, BLUE.f, BLUE.line, [[(i, j) => !f(i, j + 2), BLUE.d], [(i, j) => !f(i, j - 1.4), BLUE.l], [i => i < X + 3.4, '#ffffff']]); }
  },
  hairBack: back('wild'),
  skirt: skirt({ f: '#5b7cba', d: '#445f98', l: '#88a6de', line: '#22335c' }, { bottom: 9.4, h: 8.4, n: 4, hem: '#88a6de' }),
  top(g, cx, y) { // 吊帶褲、工具腰帶
    bodice(WHITE)(g, cx, y);
    stamp(g, poly([cx - 4, y + 4], [cx + 4, y + 4], [cx + 6, y + 13], [cx - 6, y + 13]), '#5b7cba', '#22335c', [[x => x > cx + 2.6, '#445f98']]);
    dots(g, cx - 5, y, ['bb.......bb', '.bb.....bb.', '..bb...bb..', '..yb...by..', '..yb...by..'], { b: '#445f98', y: GOLD.f });
    stamp(g, box(cx - 6.5, y + 11, cx + 6.5, y + 13), WOOD.f, WOOD.line, [[x => Math.abs(x - cx) < 1.5, GOLD.f]]);
    dots(g, cx - 9, y + 11, ['LLLL', 'LoyL', 'LooL', 'LLLL'], { L: WOOD.line, o: WOOD.d, y: WHITE.d });
  },
  over: (g, cx, y) => { stamp(g, poly([cx - 6, y], [cx + 6, y], [cx + 4, y + 4], [cx + 2, y + 8], [cx, y + 4.6], [cx - 5, y + 3.6]), RED.f, RED.line, [[x => x > cx + 2, RED.d]]); },
  hair: hair('side'),
  crown({ g, hx, hy, sw }) { // 紅色羽冠，往後倒
    for (const [x, y, a, c] of [[27, 26, 12, 14], [31, 24, 17, 7], [36, 23, 25, 3], [42, 24, 35, 5]]) { const f = poly([hx + x - 5, hy + y + 1], [hx + (x + a) / 2 - 5, hy + (y + c) / 2 + 1], [hx + a - sw, hy + c], [hx + (x + a) / 2 + 5, hy + (y + c) / 2 - 1], [hx + x + 5, hy + y]); stamp(g, f, RED.f, RED.line, [[(i, j) => !f(i + 2, j), RED.d], [(i, j) => !f(i - 1.4, j), RED.l]]); }
  },
  hold({ g, p }) {
    if (p.fly) { const [x, y] = p.fly; stamp(g, limb(x - 7, y + 5, x, y, 1), WOOD.f, WOOD.line); stamp(g, limb(x - 3, y - 6, x + 4, y + 5, 4.6), WOOD.l, WOOD.line, [[(i, j) => (i - x) + (j - y) > 3, WOOD.f]]); }
    if (!p.mallet) return;
    const at = held(p);
    stick(g, at, -9, 16, 1.1, WOOD);
    const f = limb(...at(19, -7), ...at(19, 7), 5);
    stamp(g, f, WOOD.l, WOOD.line, [[(i, j) => at.u(i, j) < 17, WOOD.f], [(i, j) => Math.abs(Math.abs(at.v(i, j)) - 6) < 0.9, WOOD.d], [(i, j) => at.u(i, j) < 15.4, WOOD.d]]);
  },
  moves: {
    ...SWING,
    attack: [
      { lean: -2, armB: [53, 42], armF: [24, 56], aim: -108, tail: -1 },
      { lean: 3, armB: [60, 52], armF: [46, 57], aim: -20, tail: 3, hair: 2, ear: 1 },
      { lean: 3, armB: [60, 54], armF: [24, 57], mallet: 0, fly: [78, 50], tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [52, 58], armF: [23, 60], mallet: 0, tail: 1 }],
  },
};

// 可蕾雅：蝸牛族管家，背後揹著一間小房子，拿自家大門當盾牌
const LIME = { f: '#cfe47e', d: '#9fbf58', l: '#f3fbbc', line: '#4f6a34' };
export const cochlea = {
  C: { hair: '#dcea94', hairM: '#c3d876', hairD: '#94b052', hairDD: '#748f44', hairL: '#fbffd6', hairLine: '#4f6a34', eyeD: '#8a3a34', eye: '#dc6c50', eyeL: '#ffc89c', pupil: '#4c1c1c' },
  rest: { armB: [53, 61] },
  eyes: LASH.calm,
  sleeve: { r: [2.8, 4.2], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: RED.f, trim: 1.5 },
  leg: { sockAt: 0.2, sock: '#fff4dc', sockD: '#e2cca6', sockLine: '#8a6a50', band: LIME.d, shoe: shoe(4, { fill: RED.f, dark: RED.d, light: RED.l, sole: '#5a2430', line: RED.line }) },
  behind({ g, p, b }) { // 揹在背後的小房子
    const X = 16 - p.tail * 0.4, y = b - 5;
    stamp(g, box(X + 5, 24 + y, X + 9, 36 + y), WOOD.f, WOOD.line, [[i => i > X + 7, WOOD.d], [(i, j) => j < 26 + y, WOOD.l]]);
    stamp(g, box(X - 11, 44 + y, X + 18, 76 + y), CREAM.f, CREAM.line, [[i => i > X + 8, CREAM.d], [(i, j) => every(5)(j - y) && i < X - 6, CREAM.d]]);
    const roof = poly([X + 3, 26 + y], [X + 24, 46 + y], [X + 22, 49 + y], [X - 16, 49 + y], [X - 18, 46 + y]);
    stamp(g, roof, RED.f, RED.line, [[(i, j) => i > X + 4 + (j - y - 26) * 0.4, RED.d], [(i, j) => every(5)(j - y + 1), RED.d], [(i, j) => !roof(i - 1.6, j - 1.6) && i < X + 2, RED.l]]);
    patch(g, X - 5, 58 + y, ['.LLLLL.', 'LyyLyyL', 'LywLyyL', 'LLLLLLL', 'LyyLyyL', 'LyyLyyL', '.LLLLL.'], { L: WOOD.line, y: GLOW.f, w: GLOW.l });
  },
  hairBack: back('bob'),
  skirt: skirt({ f: '#a8c763', d: '#84a34a', l: '#d6ea98', line: '#46602f' }, { bottom: 12, h: 14, hem: WHITE.f, band: RED.f }),
  top(g, cx, y) { bodice({ f: '#a8c763', d: '#84a34a', l: '#d6ea98', line: '#46602f' })(g, cx, y); stamp(g, poly([cx - 3.6, y + 3], [cx + 3.6, y + 3], [cx + 4.6, y + 14], [cx - 4.6, y + 14]), WHITE.f, WHITE.line, [[x => x > cx + 2, WHITE.d]]); },
  over(g, cx, y) { cape(RED, RED.l, 9.4)(g, cx, y); dots(g, cx - 3, y + 2, ['LLL.LLL', 'LwwLwwL', 'LLL.LLL'], { L: WHITE.line, w: WHITE.f }); },
  hair: hair('hime', ({ D, C }) => { // 兩側捲成蝸牛殼的髮髻
    const S = ['..LLLLL..', '.LhhhmmL.', 'LhhDDDmmL', 'LhDhhmDmL', 'LhDhLmDmL', 'LhDmmmDmL', '.LmDDDmL.', '..LLLLL..'];
    D(13, 28, S, { L: C.hairLine, h: C.hair, m: C.hairM, D: C.hairD });
    D(49, 28, S, { L: C.hairLine, h: C.hair, m: C.hairM, D: C.hairD });
  }),
  crown({ g, hx, hy, p }) { // 兩根軟軟的觸角
    for (const d of [-1, 1]) { const X = hx + 35.5 + d * 6, q = -p.hair + p.ear * 0.5; stamp(g, any(chain([[X, hy + 23, 1.4], [X + d * 1.6 + q * 0.5, hy + 16, 1.4], [X + d * 3 + q, hy + 11, 1.4]]), oval(X + d * 3 + q, hy + 9, 3, 3)), LIME.f, LIME.line, [[(i, j) => i > X + d * 3 + q + 1, LIME.d], [(i, j) => j < hy + 8 && i < X + d * 3 + q, LIME.l]]); }
  },
  hold({ g, p }) { // 大門盾
    const [x, y] = [p.armB[0] + 2, p.armB[1] - 1], f = any(box(x - 8, y - 6, x + 8, y + 13), oval(x, y - 6, 8.4, 7));
    stamp(g, f, WOOD.f, WOOD.line, [[i => every(4)(i - Math.round(x)), WOOD.d], [(i, j) => !f(i + 1.6, j), WOOD.d], [(i, j) => !f(i - 1.4, j) || !f(i, j - 1.4), WOOD.l], [(i, j) => (Math.abs(j - y - 9) < 1 || Math.abs(j - y + 1) < 1) && i < x + 3, '#6c7488']]);
    patch(g, x, y - 6, ['.LLLLL.', 'LyyLyyL', 'LLLLLLL', 'LyyLyyL', '.LLLLL.'], { L: WOOD.line, y: GLOW.f });
    patch(g, x + 5, y + 4, ['.L.', 'LyL', '.L.'], { L: WOOD.line, y: GOLD.f });
  },
  hand: (k, at, how, side) => side === 'B',
  moves: BASH,
};

// 梅莉莎：養蜂人，寬邊草帽、蜂紋裙，拿著一根蜂蜜棒
const HONEY = { f: '#ffc23c', d: '#e08a22', l: '#ffe99a', line: '#7a4216' };
const STRAW = { f: '#f4d488', d: '#d2a354', l: '#fff0ba', line: '#7a5228' };
const BEE = ['ww.ww.', '.www..', 'LyLyLy', 'LyLyLL', '.yLy..'];
export const melissa = {
  C: { hair: '#ffcf62', hairM: '#f2b340', hairD: '#cc8428', hairDD: '#a5641f', hairL: '#fff6c4', hairLine: '#6d3e1a', eyeD: '#7a4210', eye: '#d8892a', eyeL: '#ffe08a', pupil: '#40200a' },
  rest: { armB: [54, 60], aim: -66 },
  eyes: LASH.soft,
  sleeve: { r: [3, 4.6], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: HONEY.f, trim: 1.6 },
  leg: { sockAt: 0.25, sock: '#fff4dc', sockD: '#e2cca6', sockLine: '#8a6a50', band: '#4a3024', shoe: shoe(6, { fill: '#5a3c30', dark: '#432b26', light: '#8a6248', sole: HONEY.d, line: '#2a1a1a' }, (g, x, y) => dots(g, x - 2, y - 6, ['yyyyy'], { y: HONEY.f })) },
  back(g, cx, y0, { p, b }) { // 小小的蜂翅
    const w = p.tail * 1.3;
    for (const d of [-1, 1]) for (const [x, y, r] of [[20, 50 - w, 4.6], [17, 62 + w * 0.3, 3.4]]) { const f = limb(cx + d * 5, 55 + b, cx + d * x, y + b, 1.6, r); stamp(g, f, FILM.f, FILM.line, [[(i, j) => !f(i, j + 2), FILM.d]]); }
  },
  hairBack: back('long'),
  skirt(g, sx, y, sway, puff) { skirt(HONEY, { bottom: 12.4, h: 13, n: 6, hem: WHITE.f })(g, sx, y, sway, puff); skirt({ f: '#5a3c30', d: '#432b26', l: '#5a3c30', line: '#432b26' }, { top: 6.4, bottom: 8.8 + puff, h: 5, n: 5 })(g, sx, y, sway * 0.4, 0); },
  top: bodice(WHITE, { belt: HONEY.d, buckle: HONEY.l }),
  over(g, cx, y) { cape(HONEY, '#5a3c30')(g, cx, y); patch(g, cx, y + 4, ['.LLL.', 'LlyyL', 'LyydL', '.LLL.'], { L: HONEY.line, l: HONEY.l, y: HONEY.f, d: HONEY.d }); },
  hair: hair('round'),
  crown({ g, hx, hy, p }) { // 草帽上淋了蜂蜜
    const X = hx + 35.5, brim = oval(X, hy + 26, 27, 5.6), dome = both(oval(X, hy + 25, 15.4, 16), box(X - 30, hy - 5, X + 30, hy + 25.6));
    stamp(g, brim, STRAW.f, STRAW.line, [[(x, y) => !brim(x, y + 2.4), STRAW.d], [(x, y) => every(5)(x + y * 2), STRAW.d], [(x, y) => y < hy + 23.6 && x < X - 12, STRAW.l]]);
    stamp(g, dome, STRAW.f, STRAW.line, [[(x, y) => !dome(x + 3, y), STRAW.d], [(x, y) => y > hy + 22, '#5a3c30']]);
    const drip = both(any(oval(X, hy + 13, 14.6, 7), ...[[-11, 20, 2.4], [-4, 18.4, 2], [3, 21.4, 2.6], [10, 18.6, 2.2]].map(([x, y, r]) => limb(X + x, hy + 13, X + x, hy + y, r))), oval(X, hy + 25, 15.8, 16.4));
    stamp(g, drip, HONEY.f, HONEY.line, [[(x, y) => !drip(x + 2, y + 1.6), HONEY.d], [oval(X - 6, hy + 12.4, 4, 1.4), HONEY.l]]);
    dots(g, hx + 58 - p.tail, hy + 9 + (p.tail & 1), BEE, { w: '#eaf6ff', L: '#4a3024', y: HONEY.f });
  },
  hold({ g, p }) { // 蜂蜜棒
    const at = held(p);
    stick(g, at, -16, 14, 0.9, WOOD);
    const f = limb(...at(17), ...at(24), 4.4, 3.4);
    stamp(g, f, WOOD.l, WOOD.line, [[(i, j) => Math.round(at.u(i, j)) % 3 === 0, WOOD.d], [(i, j) => at.v(i, j) > 1.6, WOOD.f]]);
    const [x, y] = at(25); stamp(g, any(oval(x, y, 4, 2.6), limb(x + 2, y, x + 3, y + 7, 1.5)), HONEY.f, HONEY.line, [[i => i > x + 2, HONEY.d], [oval(x - 1.6, y - 1, 1.4, 0.8), HONEY.l]]);
  },
  moves: CAST,
};

// 圖瑞絲：壁壘守衛。一身石頭重甲、頭盔像城垛，左手塔盾右手大斧槍，站定了誰都推不動
const STONE = { f: '#b4bcc4', d: '#8490a0', l: '#e8eef2', line: '#3a4454' };
export const turris = {
  C: { hair: '#d89c64', hairM: '#c0804c', hairD: '#985c38', hairDD: '#78442c', hairL: '#ffd8a4', hairLine: '#4c2818', eyeD: '#2c6c3c', eye: '#58b060', eyeL: '#d8f8b0', pupil: '#143820' },
  rest: { armB: [55, 57], armF: [21, 60], aim: -80 },
  eyes: LASH.calm,
  glove: { L: STONE.line, s: STONE.f, d: STONE.d },
  wrist: { fill: STONE.f, dark: STONE.d, line: STONE.line, r: [2, 2.2, 2.4], gap: [3, 3, 4] },
  sleeve: { r: [3.6, 4.6], fill: STONE.f, dark: STONE.d, line: STONE.line, cuff: GOLD.f, trim: 1.8 },
  leg: { sockAt: 0, sock: STONE.f, sockD: STONE.d, sockLine: STONE.line, band: GOLD.f, shoe: shoe(8, { fill: STONE.f, dark: STONE.d, light: STONE.l, sole: STONE.line, line: STONE.line }, (g, x, y) => dots(g, x - 1, y - 7, ['yy'], { y: GOLD.f })) },
  back(g, cx, y0, { p, b }) { const w = p.hair, f = poly([cx - 8, y0], [cx + 8, y0], [cx + 15 - w, 79 + b], [cx + 6 - w, 82 + b], [cx - 6 - w, 82 + b], [cx - 16 - w * 1.4, 79 + b]); stamp(g, f, MOSS.d, MOSS.line, [[(x, y) => every(6)(x), '#3c7c40'], [(x, y) => y > 78 + b, GOLD.f]]); },
  hairBack: back('bob'),
  skirt(g, sx, y, sway, puff) { // 布裙外面一片片甲裙
    skirt(MOSS, { bottom: 13, h: 15, n: 6, hem: '#c5ec86' })(g, sx, y, sway, puff);
    for (const d of [-1, 0, 1]) { const x = sx + d * 7.4 + sway * 0.4, f = poly([x - 4 + d * 0.6, y], [x + 4 + d * 0.6, y], [x + 4.6 + d * 2, y + 8], [x + d * 2, y + 10.4], [x - 4.6 + d * 2, y + 8]); stamp(g, f, STONE.f, STONE.line, [[i => i > x + 1.6 + d, STONE.d], [(i, j) => !f(i - 1.2, j - 1), STONE.l], [(i, j) => !f(i, j + 1.6), GOLD.f]]); }
  },
  top(g, cx, y) { // 胸甲，中間一棵小樹的紋章
    const f = poly([cx - 7.4, y], [cx + 7.4, y], [cx + 7.6, y + 8], [cx + 6, y + 13], [cx - 6, y + 13], [cx - 7.6, y + 8]); stamp(g, f, STONE.f, STONE.line, [[x => x > cx + 3.4, STONE.d], [(x, j) => x < cx - 4.4 && j < y + 9, STONE.l], [(x, j) => j > y + 11, WOOD.f]]);
    patch(g, cx, y + 7, ['..g..', '.ggg.', 'ggGgg', '.gGg.', '..w..', '..w..'], { g: MOSS.f, G: MOSS.d, w: WOOD.d });
  },
  over(g, cx, y) { // 像石塔一樣的大肩甲
    for (const d of [-1, 1]) { const x = cx + d * 11, f = any(oval(x, y + 5, 6.8, 5.4), box(x - 6, y - 2, x + 6, y + 4)); stamp(g, f, STONE.f, STONE.line, [[(i, j) => !f(i + 2, j + 2), STONE.d], [(i, j) => !f(i - 1, j - 1.4), STONE.l], [(i, j) => j > y + 7, GOLD.f]]); for (const i of [-5, 0, 5]) stamp(g, box(x + i - 1.4, y - 5, x + i + 1.4, y - 2), STONE.f, STONE.line, [[() => d > 0, STONE.d]]); }
    stamp(g, oval(cx, y + 1, 6, 2.6), MOSS.f, MOSS.line, [[(x, j) => j > y + 1.6, MOSS.d]]);
  },
  hair: hair('part'),
  crown({ g, hx, hy }) { // 城垛頭盔，長了一點青苔和一根小樹苗
    const X = hx + 35.5, f = any(poly([X - 17, hy + 30], [X - 16, hy + 14], [X + 16, hy + 14], [X + 17, hy + 30], [X + 12, hy + 26], [X, hy + 24], [X - 12, hy + 26]), box(X - 16, hy + 8, X - 9, hy + 15), box(X - 3.6, hy + 7, X + 3.6, hy + 15), box(X + 9, hy + 8, X + 16, hy + 15));
    stamp(g, f, STONE.f, STONE.line, [[(x) => x > X + 9, STONE.d], [(x, y) => !f(x - 1.2, y - 1.4), STONE.l], [(x, y) => Math.round(y - hy) === 19 || (every(8, y < hy + 19 ? 0 : 4)(x - Math.round(X)) && y > hy + 14), STONE.d], [(x, y) => !f(x, y + 1.8), GOLD.f], [(x, y) => y < hy + 11 + Math.sin(x * 1.7) * 1.4 && x < X - 7, MOSS.f]]);
    stamp(g, limb(X, hy + 7, X, hy + 3, 0.7), WOOD.f, WOOD.line); for (const d of [-1, 1]) stamp(g, ...lit(leaf(X, hy + 4, d * 7, -4, 0.4), MOSS, 1));
  },
  hold({ g, p }) { // 斧槍在後面那隻手，塔盾在前面那隻手
    const at = held(p); stick(g, at, -26, 24, 1.2, WOOD);
    const blade = poly(at(14, 1), at(12, 8), at(18, 11.6), at(25, 8), at(22, 1)); stamp(g, blade, STONE.l, STONE.line, [[(i, j) => at.v(i, j) < 5, STONE.f], [(i, j) => at.v(i, j) < 2.4, STONE.d]]);
    stamp(g, poly(at(15, -1), at(18, -7), at(21, -1)), STONE.f, STONE.line); stamp(g, poly(at(23, -2), at(32, 0), at(23, 2)), STONE.l, STONE.line, [[(i, j) => at.v(i, j) > 0, STONE.f]]);
    const [x, y] = [p.armF[0] - 1, p.armF[1]], f = any(box(x - 9, y - 14, x + 9, y + 11), poly([x - 9, y + 10], [x + 9, y + 10], [x, y + 18])); stamp(g, f, WOOD.f, WOOD.line, [[(i, j) => every(5)(i - Math.round(x) + 2), WOOD.d], [(i, j) => !f(i + 2, j) || !f(i - 2, j) || !f(i, j - 2) || !f(i, j + 2.6), STONE.f], [(i, j) => !f(i + 1, j) || !f(i, j + 1.4), STONE.d]]);
    patch(g, x, y - 1, ['....g....', '...ggg...', '..ggggg..', '.ggGgGgg.', '..gGgGg..', '...gGg...', '....w....', '....w....', '...www...'], { g: MOSS.f, G: MOSS.d, w: STONE.l });
  },
  hand: (k, at, how, side) => side === 'F',
  moves: { ...SWING, attack: [
    { lean: -2, armB: [54, 44], armF: [20, 58], aim: -120, tail: -1 },
    { lean: 3, armB: [57, 53], armF: [24, 58], aim: -6, tail: 3, hair: 2 },
    { lean: 3, armB: [56, 58], armF: [24, 59], aim: 24, tail: 3, hair: 2 },
    { lean: 1, armB: [55, 58], armF: [21, 60], aim: -60, tail: 1 }] },
};

// 朵琪雅：糖果屋的甜點師。薄荷巧克力的頭髮，兩邊紮成包好的糖果，歪戴一個杯子蛋糕，手上一支大棒棒糖
const MINT = { f: '#aeeed8', d: '#74c8b2', l: '#f0fff8', line: '#245c5c' };
const CHOCO = { f: '#8a5444', d: '#663c34', l: '#b88064', line: '#351c1e' };
const BERRY = { f: '#ff86a4', d: '#d85682', l: '#ffc4d0', line: '#842a50' };
export const dulcia = {
  C: { hair: MINT.f, hairM: '#8edcc6', hairD: '#5cb09e', hairDD: '#448c84', hairL: '#f6fffb', hairLine: MINT.line, eyeD: '#a03058', eye: '#f0689c', eyeL: '#ffd4e4', pupil: '#4c1030' },
  rest: { armB: [57, 58], aim: -78 },
  eyes: LASH.soft,
  mouth: { smile: ['o.o', '.o.'], open: ['oRo', 'oRo'] },
  sleeve: { r: [4.2, 3.6], fill: CREAM.f, dark: CREAM.d, line: CREAM.line, cuff: BERRY.f, trim: 1.8, short: 3 },
  leg: { sockAt: 0.2, sock: '#fff4f0', sockD: '#f0b8c4', sockLine: '#94506c', band: BERRY.f, shoe: shoe(4, { fill: CHOCO.f, dark: CHOCO.d, light: CHOCO.l, sole: CHOCO.line, line: CHOCO.line }, (g, x, y) => dots(g, x - 1, y - 4, ['p.p', '.p.'], { p: BERRY.f })) },
  hairBack: back('bob'),
  skirt(g, sx, y, sway, puff) { // 蛋糕裙：下面草莓、上面巧克力，奶油往下滴
    skirt(BERRY, { bottom: 13.4, h: 14, n: 6, hem: '#ffffff', mark: { c: '#fff2a0', at: 4, n: 5 } })(g, sx, y, sway, puff);
    skirt(CHOCO, { top: 6.6, bottom: 10.6 + puff, h: 7.4, n: 5, hem: CREAM.f })(g, sx, y, sway * 0.4, 0);
  },
  top: bodice(CREAM, { front: BERRY.f, belt: CHOCO.f, buckle: GOLD.f }),
  over(g, cx, y) { // 大蝴蝶結，中間一塊餅乾
    for (const d of [-1, 1]) { const f = poly([cx, y + 4], [cx + d * 10, y - 0.6], [cx + d * 11, y + 8.6]); stamp(g, f, BERRY.f, BERRY.line, [[(x, j) => j > y + 5 && Math.abs(x - cx) > 4, BERRY.d], [(x, j) => j < y + 2.4, BERRY.l]]); }
    stamp(g, oval(cx, y + 4, 3.2, 3.2), '#eab46c', '#74421e', [[(x, j) => x + j > cx + y + 5.6, '#c4884a'], [(x, j) => every(2)(x) && every(3)(j), CHOCO.f]]);
  },
  ears({ g, hx, hy, sw, p }) { // 兩顆包好的糖果
    for (const d of [-1, 1]) {
      const x = hx + 35.5 + d * 20 - sw * 0.5, y = hy + 27 + p.ear;
      for (const [a, r] of [[d * 8, 1], [d * -4, 0.6]]) stamp(g, poly([x + a * 0.5, y], [x + a * 1.7, y - 6 * r], [x + a * 1.45, y], [x + a * 1.7, y + 6 * r]), '#ffffff', BERRY.line, [[(i, j) => every(2)(j), BERRY.l]]);
      const f = oval(x, y, 7.6, 6.8); stamp(g, f, '#ffffff', BERRY.line, [[(i, j) => (((i - x) * 0.7 + (j - y) + 60) % 6) < 3, BERRY.f], [(i, j) => !f(i + 2, j + 1.8), BERRY.d], [oval(x - 2.6, y - 3, 1.8, 1.2), '#ffffff']]);
    }
  },
  hair: hair('round', ({ D }) => { for (const [x, y] of [[24, 27], [30, 33], [41, 25], [46, 31], [48, 41], [23, 38], [36, 30]]) D(x, y, ['cc'], { c: CHOCO.d }); }), // 巧克力豆
  crown({ g, hx, hy }) { // 歪戴的杯子蛋糕：條紋紙杯、粉紅糖霜、一顆櫻桃
    const X = hx + 29, Y = hy + 24, top = any(oval(X - 0.6, Y - 9, 10.4, 4), oval(X - 5, Y - 6.6, 4, 2.6), oval(X + 5, Y - 6.4, 4, 2.6), oval(X - 1.6, Y - 13, 6.4, 3.2));
    stamp(g, poly([X - 6.6, Y], [X - 9, Y - 7], [X + 8, Y - 7], [X + 6.6, Y]), '#fff2a0', '#8c5a2c', [[x => ((Math.round(x - X) % 4) + 4) % 4 < 2, '#ffc861']]);
    stamp(g, top, BERRY.l, BERRY.line, [[(x, y) => !top(x + 1.6, y + 2), BERRY.f], [(x, y) => !top(x - 1.4, y - 1.4), '#ffffff'], [(x, y) => every(4)(x + Math.round(y) * 2) && every(3)(y), MINT.d]]);
    stamp(g, limb(X - 1, Y - 18, X + 2.6, Y - 23, 0.6), '#5c8c3c', '#26502c');
    stamp(g, oval(X - 1.6, Y - 16.6, 3.2, 3.2), '#f0405c', '#7c1834', [[(x, y) => x + y > X + Y - 16, '#c02850'], [oval(X - 2.8, Y - 17.8, 1.1, 0.9), '#ffd0d4']]);
  },
  hold({ g, p }) { // 大棒棒糖
    const at = held(p); stick(g, at, -22, 14, 1, { f: '#fff6e8', d: '#e0c8b4', l: '#ffffff', line: '#8a6a58' });
    const [x, y] = at(23), R = p.big ? 12.6 : 11, f = oval(x, y, R, R), turn = (p.hair ?? 0) * 0.16;
    stamp(g, f, '#ffffff', BERRY.line, [[(i, j) => { const a = Math.atan2(j - y, i - x) / (Math.PI * 2) + Math.hypot(i - x, j - y) / 9 + turn; return a - Math.floor(a) < 0.5; }, BERRY.f], [(i, j) => !f(i + 2, j + 2), BERRY.d], [oval(x - R * 0.42, y - R * 0.5, 2.6, 1.6), '#ffffff']]);
    const [a, c] = at(11); for (const d of [-1, 1]) stamp(g, poly([a, c], [a + d * 6.6, c - 3], [a + d * 6, c + 4]), MINT.f, MINT.line, [[(i, j) => j > c + 1, MINT.d]]);
  },
  moves: CAST,
};
