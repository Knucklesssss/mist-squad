// 布托斯的五位夥伴：跟海裡的怪同一族，但都是人。章魚、河魨、水母、寄居蟹、海龜
import { any, both, box, chain, dots, every, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { flare, shoe } from '../squad/js/art/body.js';
import { GOLD, leaf, lit } from '../squad/js/art/shade.js';
import { BASH, CAST, LASH, SWING, back, bodice, cape, hair, held, patch, skirt, stick } from './wear.js?v=6e5cd21d';

const WHITE = { f: '#ffffff', d: '#d2e0f4', l: '#ffffff', line: '#7088b4' };
const NAVY = { f: '#3f569c', d: '#2d3f78', l: '#7089d0', line: '#1a2450' };
const WOOD = { f: '#b9794a', d: '#8c5434', l: '#e2ac74', line: '#4a2a22' };
const GLASS = { f: '#c6f2f6', d: '#8fd2e4', l: '#ffffff', line: '#3f86a6' };
const SEA = { f: '#4aaee8', d: '#2f86c8', l: '#ffffff' };

// 賽琵亞：章魚族畫家，墨水從帽子流下來，拿著比人高的大毛筆
const TAKO = { f: '#ff9db4', d: '#e0708f', l: '#ffd2da', line: '#80305a' };
const INKY = { f: '#4a3f96', d: '#33296e', l: '#8a7ede', line: '#191238' };
export const sepia = {
  C: { hair: '#ffb0c0', hairM: '#f58ea6', hairD: '#d06488', hairDD: '#a84a74', hairL: '#ffe6ea', hairLine: TAKO.line, eyeD: '#3c2c8c', eye: '#7464e0', eyeL: '#d4ccff', pupil: '#1c1448' },
  rest: { armB: [53, 59], aim: -80 },
  eyes: LASH.calm,
  sleeve: { r: [2.8, 4.8], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: INKY.f, trim: 2 },
  leg: { sockAt: 0.1, sock: INKY.f, sockD: INKY.d, sockLine: INKY.line, band: TAKO.f, shoe: shoe(4, { fill: TAKO.f, dark: TAKO.d, light: TAKO.l, sole: '#a04070', line: TAKO.line }) },
  behind({ g, p, b }) { // 裙子後面四條觸手，尾端往上捲
    const w = p.tail * 0.8;
    for (const d of [-1, 1]) for (const [a, k] of [[1, 1], [0.62, 0.5]]) {
      const X = x => 36 + d * x * a + w * k * d * 0.5, y = a < 1 ? 4 : 0, f = chain([[X(4), 66 + b, 3.6], [X(16), 74 + b + y, 3.4], [X(26), 73 + b + y, 2.8], [X(30), 66 + b + y - w * 0.4, 2.2], [X(26), 62 + b + y - w * 0.4, 1.5]]);
      stamp(g, f, TAKO.f, TAKO.line, [[(x, j) => !f(x, j + 1.8), TAKO.d], [(x, j) => every(4)(x) && f(x, j + 1.6) && !f(x, j + 3), TAKO.l]]);
    }
  },
  hairBack: back('bob'),
  skirt: skirt(INKY, { bottom: 11.6, h: 11.5, n: 6, hem: TAKO.f, mark: { c: TAKO.l, at: 5, n: 4 } }),
  top(g, cx, y) { bodice(WHITE, { belt: INKY.f, buckle: TAKO.f })(g, cx, y); dots(g, cx + 1, y + 7, ['.ii', 'iii', '.i.'], { i: INKY.f }); },
  over(g, cx, y) { stamp(g, poly([cx - 6, y], [cx + 6, y], [cx + 8, y + 5], [cx + 3, y + 5], [cx, y + 3], [cx - 3, y + 5], [cx - 8, y + 5]), INKY.f, INKY.line, [[x => x > cx + 3, INKY.d]]); patch(g, cx, y + 5, ['pp.pp', '.ppp.', 'pp.pp', 'p...p'], { p: TAKO.f }); },
  hair: hair('round', ({ g, C, hx, hy, sw }) => { // 兩條觸手辮，尾端捲起來
    for (const d of [-1, 1]) {
      const X = hx + 35.5, f = chain([[X + d * 15, hy + 38, 2.6], [X + d * 18 - sw * 0.5, hy + 48, 3], [X + d * 17 - sw, hy + 57, 2.6], [X + d * 21 - sw, hy + 62, 2.1], [X + d * 25 - sw, hy + 58, 1.6], [X + d * 23 - sw, hy + 55, 1]]);
      stamp(g, f, C.hair, C.hairLine, [[(x, y) => !f(x + 1.8, y + 1), C.hairM], [(x, y) => every(4)(y - hy) && !f(x - d * 2, y), C.hairL]]);
    }
  }),
  crown({ g, hx, hy }) { // 倒過來的墨水瓶帽
    const X = hx + 35.5, f = any(both(oval(X, hy + 27, 17.4, 14), box(X - 20, hy, X + 20, hy + 26)), ...[[-14, 30, 2.4], [-6, 28.4, 2], [2, 29.6, 2.2], [9, 28, 1.8], [14.6, 32, 2.2]].map(([x, y, r]) => limb(X + x, hy + 22, X + x, hy + y, r)));
    stamp(g, f, INKY.f, INKY.line, [[(x, y) => !f(x + 2.6, y + 1.6), INKY.d], [oval(X - 7, hy + 17.4, 4.6, 1.7), INKY.l]]);
    const cap = poly([X - 1, hy + 14], [X + 2, hy + 6], [X + 9, hy + 3], [X + 7, hy + 7], [X + 8, hy + 14]);
    stamp(g, cap, INKY.f, INKY.line, [[x => x > X + 5, INKY.d]]);
    dots(g, hx + 23, hy + 20, ['.ppp.', 'pwppp', 'ppppp', '.ppp.'], { p: TAKO.f, w: '#ffffff' });
  },
  hold({ g, p }) { // 大毛筆
    const at = held(p);
    stick(g, at, -22, 15, 1, { f: '#8a4a5c', d: '#643048', line: '#331526' });
    stamp(g, limb(...at(15), ...at(18), 2.6), GOLD.f, GOLD.line, [[(i, j) => at.v(i, j) > 0.8, GOLD.d]]);
    const f = poly(at(19, -3), at(24, -5), at(29, -3.4), at(35, 1), at(29, 3.6), at(24, 4.6), at(19, 3));
    stamp(g, f, WHITE.f, INKY.line, [[(i, j) => at.v(i, j) > 1.6, WHITE.d], [(i, j) => at.u(i, j) > 24 + Math.abs(at.v(i, j)) * 0.5, INKY.f], [(i, j) => at.u(i, j) > 24 + Math.abs(at.v(i, j)) * 0.5 && at.v(i, j) > 1, INKY.d]]);
    if (p.fly) { const [x, y] = p.fly; stamp(g, any(oval(x, y, 6, 4.4), oval(x - 8, y - 2, 2, 1.6), oval(x - 5, y + 6, 1.6, 1.6)), INKY.f, INKY.line, [[oval(x - 1.6, y - 1.6, 2, 1), INKY.l]]); }
  },
  moves: { ...SWING, attack: SWING.attack.map((f, i) => (i === 2 ? { ...f, fly: [84, 60] } : f)) },
};

// 黛朵拉：河魨族，腰上套著一顆鼓鼓的刺球泳圈，誰靠近就彈開
const FUGU = { f: '#ffd24c', d: '#eaa030', l: '#fff3a8', line: '#80461c' };
const SPIKE = { f: '#ff9a4a', d: '#d86a2c', l: '#ffc88a', line: '#80361c' };
export const tetra = {
  C: { hair: '#ffe07a', hairM: '#f8c44e', hairD: '#d69232', hairDD: '#ac6c28', hairL: '#fffad0', hairLine: '#7a4520', eyeD: '#14607c', eye: '#2cb4cc', eyeL: '#b8fbf4', pupil: '#0c3248' },
  rest: { armB: [55, 56], armF: [18, 56] },
  mouth: { smile: ['.o.'], open: ['.o.', 'oRo', '.o.'] },
  sleeve: { r: [2.6, 3.8], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: SPIKE.f, trim: 1.4, short: 1 },
  leg: { sockAt: 0.6, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: SPIKE.f, shoe: shoe(3, { fill: SEA.f, dark: SEA.d, light: '#a8e4ff', sole: '#ffffff', line: '#1f4c80' }) },
  hairBack: back('bob'),
  skirt: skirt({ f: SEA.f, d: SEA.d, l: '#9ad8fa', line: '#1f4c80' }, { bottom: 10, h: 12, n: 5, hem: WHITE.f }),
  top: bodice(WHITE, { front: '#dff0ff' }),
  over(g, cx, y, { b, p }) { // 水手領，和鼓鼓的河魨泳圈
    cape({ f: SEA.f, d: SEA.d, l: '#9ad8fa', line: '#1f4c80' }, WHITE.f, 9)(g, cx, y);
    patch(g, cx, y + 5, ['oo.oo', '.ooo.', '.o.o.'], { o: SPIKE.f });
    const k = p.puff ?? 1, X = cx, Y = 67 + b, [rx, ry] = [19 * k, 8.6 * k], f = oval(X, Y, rx, ry);
    for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2 + 0.1, [c, s] = [Math.cos(a), Math.sin(a)]; stamp(g, poly([X + c * rx - s * 2.6, Y + s * ry + c * 2.2], [X + c * (rx + 5 * k), Y + s * (ry + 5 * k)], [X + c * rx + s * 2.6, Y + s * ry - c * 2.2]), SPIKE.f, SPIKE.line); }
    stamp(g, f, FUGU.f, FUGU.line, [[(x, j) => j > Y + ry * 0.3, '#fff2d2'], [(x, j) => !f(x + 4, j + 2) && j <= Y + ry * 0.3, FUGU.d], [(x, j) => !f(x + 3, j + 2) && j > Y + ry * 0.3, '#e6c69c'], [oval(X - rx * 0.5, Y - ry * 0.5, 5, 1.5), FUGU.l], ...[[-3, -5], [4, -6], [9, -3.6]].map(([x, j]) => [oval(X + x, Y + j * k, 1.8, 1.2), SPIKE.f])]);
    dots(g, Math.round(X + 3), Math.round(Y - 2), ['LL.....LL', 'wL.....wL', 'LL.....LL', '...L.L...', '....L....'], { L: '#4a2430', w: '#ffffff' });
  },
  hair: hair('tuft'),
  crown({ g, hx, hy, p, P }) { // 頭上一圈短刺，兩側小魚鰭
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.14 + i * 0.12), [c, s] = [Math.cos(a), Math.sin(a)], [x, y] = [hx + 35.5 + c * 15, hy + 34 + s * 11.6]; stamp(g, poly([x - s * 2.8, y + c * 2.8], [x + c * 7, y + s * 7], [x + s * 2.8, y - c * 2.8]), SPIKE.f, SPIKE.line, [[q => q > x + c * 3, SPIKE.d]]); }
    for (const m of [0, 1]) { const e = p.ear, q = (x, y) => [m ? 71 - x : x, y], f = P(q(22, 33), q(13, 29 + e), q(10.6, 34 + e), q(13, 36 + e), q(11.4, 40 + e), q(22, 40)); stamp(g, f, SPIKE.f, SPIKE.line, [[(x, y) => every(3)(y - hy), SPIKE.d], [(x, y) => !f(x, y - 1.4), SPIKE.l]]); }
  },
  moves: {
    attack: [
      { lean: -2, armB: [50, 52], armF: [16, 52], puff: 0.86, tail: -1 },
      { lean: 4, armB: [62, 50], armF: [22, 50], puff: 1.2, tail: 3, hair: 2, ear: 1, hx: 1 },
      { lean: 4, armB: [61, 51], armF: [21, 51], puff: 1.14, tail: 3, hair: 2, ear: 1, hx: 1 },
      { lean: 1, armB: [56, 55], armF: [18, 55], puff: 1, tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [58, 46], armF: [14, 46], puff: [1, 1.26, 1.3, 1.16][i], hair: i % 2, lean: 0 })),
    hurt: { puff: 0.9, armB: [56, 52], armF: [15, 53] }, dizzy: { puff: 0.76, armB: [54, 62], armF: [18, 62] },
  },
};

// 希安娜：水母族護士，傘帽下飄著緞帶，提燈照到誰，誰就不痛了
const JELLY = { f: '#a8d8ff', d: '#7cb0f0', l: '#f0faff', line: '#4462a8' };
const LILAC = { f: '#c4a8f4', d: '#9c7cd8', l: '#e8daff', line: '#54408c' };
export const cyanea = {
  C: { hair: '#cfe0ff', hairM: '#b2c6f8', hairD: '#8a9ce0', hairDD: '#7480c4', hairL: '#ffffff', hairLine: '#4a5a9c', eyeD: '#5a48b0', eye: '#9484ec', eyeL: '#ffe4a0', pupil: '#2c2468' },
  rest: { armB: [53, 57] },
  eyes: LASH.soft,
  sleeve: { r: [2.8, 4.8], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: LILAC.f, trim: 1.6 },
  leg: { sockAt: 0.2, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: LILAC.f, shoe: shoe(3, { fill: LILAC.f, dark: LILAC.d, light: LILAC.l, sole: '#7458b4', line: LILAC.line }) },
  behind({ g, p, b, hx, hy }) { // 從傘帽垂下來的長緞帶
    const w = p.tail * 0.9;
    for (const [x, c, k, y] of [[14, LILAC, 0, 70], [21, JELLY, 1, 78], [51, JELLY, 1, 78], [58, LILAC, 0, 70]]) {
      const d = x < 36 ? -1 : 1, f = chain([[hx + x, hy + 28, 1.8], [hx + x + d * 3 - w * 0.5, 44 + b, 1.8], [x + d * 1 - w, 56 + b, 1.7], [x + d * 5 - w * 1.4, 66 + b + k * 2, 1.5], [x + d * 2 - w * 1.8, y + b, 0.9]]);
      stamp(g, f, c.f, c.line, [[(i, j) => every(5)(j - b) || !f(i + 1.4, j), c.d], [(i, j) => !f(i - 1.4, j), c.l]]);
    }
  },
  hairBack: back('long', LILAC.f),
  skirt(g, sx, y, sway, puff) { skirt(LILAC, { bottom: 12.6, h: 15.5, n: 6, hem: LILAC.l })(g, sx, y, sway, puff); skirt(WHITE, { bottom: 12, h: 11.5, n: 6, hem: JELLY.f })(g, sx, y, sway, puff); },
  top(g, cx, y) { bodice(WHITE, { belt: LILAC.f, buckle: GOLD.f })(g, cx, y); patch(g, cx, y + 8, ['.p.', 'ppp', '.p.'], { p: '#ff8fae' }); },
  over: cape(JELLY, WHITE.f, 9.6),
  hair: hair('part'),
  crown({ g, hx, hy }) { // 水母傘帽：半透明，裡面透著光，頂端一個提環
    const X = hx + 35.5, f = both(oval(X, hy + 27, 22, 19), box(X - 30, hy, X + 30, hy + 25.6));
    stamp(g, both(oval(X, hy + 6, 4, 4), not(oval(X, hy + 6, 1.8, 1.8))), GOLD.f, GOLD.line, [[x => x > X + 1, GOLD.d]]);
    stamp(g, f, JELLY.f, JELLY.line, [[oval(X, hy + 24, 15, 11), '#fff0b8'], [oval(X, hy + 25, 10, 7), '#fffbe2'], [(x, y) => ((x - X + 4) / 22) ** 2 + ((y - hy - 25) / 18) ** 2 > 0.9, JELLY.d], [oval(X - 10, hy + 13, 5, 2), JELLY.l]]);
    for (let i = -4; i <= 4; i++) stamp(g, oval(X + i * 5, hy + 26 + (i & 1 ? 0.6 : 0), 3.2, 2.4), i & 1 ? LILAC.f : JELLY.f, i & 1 ? LILAC.line : JELLY.line, [[(x, y) => y > hy + 27, i & 1 ? LILAC.d : JELLY.d]]);
  },
  hold({ g, p }) { // 小水母燈
    const [x, y] = [p.armB[0] + 1, p.armB[1] + 3];
    stamp(g, limb(x, y - 3, x, y, 0.5), GOLD.f, GOLD.line);
    for (const [i, c] of [[-4, LILAC], [0, JELLY], [4, LILAC]]) stamp(g, chain([[x + i, y + 10, 1.1], [x + i * 1.2 - p.hair, y + 15, 0.9], [x + i - p.hair * 1.5, y + 19 - Math.abs(i) * 0.4, 0.6]]), c.f, c.line);
    const f = both(oval(x, y + 9, 7.4, 8.4), box(x - 9, y - 2, x + 9, y + 11));
    stamp(g, f, '#ffe88a', GOLD.line, [[oval(x, y + 7, 4.6, 4.6), '#fffbdc'], [(i, j) => !f(i + 1.8, j), GOLD.f], [(i, j) => j > y + 9, GOLD.d]]);
  },
  moves: {
    skill: [0, 1, 2, 3].map(i => ({ by: -[1, 2, 3, 2][i], armB: [54, 38 - [0, 1, 2, 1][i]], armF: [19, 46], palm: true, eye: 'happy', hair: i % 2, tail: i })),
    attack: [{ armB: [52, 50] }, { lean: 1, armB: [57, 46], hair: 1, tail: 2 }, { lean: 1, armB: [57, 47], hair: 1, tail: 2 }, { armB: [54, 54], tail: 1 }],
  },
};

// 帕古菈：寄居蟹族水手，兩隻大蟹鉗，漂流瓶當家也當背包
const CRAB = { f: '#f26a52', d: '#c44444', l: '#ffa884', line: '#701f30' };
const CLAW = ['...LL....LLL..', '..LlfL..LlffL.', '.LlffL.LlffffL', '.LlfL..LlffffL', '.LlffL.LffffdL', '.LlfffLfffffdL', '..LfffffffffdL', '..LfffffffddL.', '...LfffffddL..', '....LLLLLLL...'];
export const pagura = {
  C: { hair: '#f47c5c', hairM: '#e06048', hairD: '#b4403e', hairDD: '#8c3038', hairL: '#ffc4a0', hairLine: CRAB.line, eyeD: '#14588c', eye: '#38a0dc', eyeL: '#b6f0ff', pupil: '#0c2c50' },
  rest: { armB: [55, 60], armF: [17, 61] },
  mouth: { smile: ['.ow'], open: ['wRw', 'oRo'] },
  sleeve: { r: [2.6, 3.8], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: NAVY.f, trim: 1.4, short: 2 },
  leg: { sockAt: 0.4, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: NAVY.f, shoe: shoe(5, { fill: CRAB.f, dark: CRAB.d, light: CRAB.l, sole: '#fff2ea', line: CRAB.line }) },
  behind({ g, p, b }) { // 斜揹的漂流瓶，裡面的水慢半拍才晃平
    const w = p.tail, at = (u, v) => [23 - u * 0.5 + v * 0.86, 62 + b - u * 0.86 - v * 0.5], U = (x, y) => (23 - x) * 0.5 + (62 + b - y) * 0.86;
    const f = any(limb(...at(-6, 0), ...at(16, 0), 11), limb(...at(20, 0), ...at(32, 0), 5));
    stamp(g, limb(...at(32, 0), ...at(37, 0), 4), WOOD.f, WOOD.line, [[(x, y) => every(2)(x + y), WOOD.d]]);
    stamp(g, f, GLASS.f, GLASS.line, [[(x, y) => y > 58 + b + (x - 20) * w * 0.05, SEA.f], [(x, y) => y > 58 + b + (x - 20) * w * 0.05 && !f(x + 3, y + 2), SEA.d], [(x, y) => Math.abs(y - 58 - b - (x - 20) * w * 0.05) < 1, '#ffffff'], [(x, y) => !f(x - 3, y - 1) && f(x - 1.6, y - 0.6) && U(x, y) > 2, '#ffffff']]);
    stamp(g, limb(...at(20, -5), ...at(20, 5), 1), WOOD.l, WOOD.line);
  },
  hairBack: back('bob'),
  skirt: skirt(NAVY, { bottom: 11.4, h: 11.5, n: 7, hem: WHITE.f, band: WHITE.f }),
  top: bodice(WHITE, { belt: CRAB.f, buckle: GOLD.f }),
  over(g, cx, y) { cape(NAVY, WHITE.f, 10)(g, cx, y); patch(g, cx, y + 6, ['rr...rr', 'rrrrrrr', 'r.rrr.r', '..r.r..'], { r: CRAB.f }); },
  hair: hair('side', ({ g, C, hx, hy, sw }) => { // 左右兩撮翹起來的短辮
    for (const d of [-1, 1]) { const X = hx + 35.5, f = poly([X + d * 14, hy + 34], [X + d * 20, hy + 30], [X + d * 27, hy + 32 + sw], [X + d * 24, hy + 36 + sw], [X + d * 28, hy + 41 + sw], [X + d * 20, hy + 41], [X + d * 14, hy + 40]); stamp(g, f, C.hair, C.hairLine, [[(x, y) => !f(x, y + 3), C.hairM], [(x, y) => !f(x, y - 1.4), C.hairL]]); stamp(g, box(X + d * 16 - 1, hy + 33, X + d * 16 + 1, hy + 40), NAVY.f, NAVY.line); }
  }),
  crown({ g, hx, hy, p }) { // 水手帽，帽子後面兩根蟹眼
    const X = hx + 35.5, q = p.ear;
    for (const d of [-1, 1]) { stamp(g, limb(X + d * 8, hy + 18, X + d * 10, hy + 8 + q, 1.1), CRAB.f, CRAB.line); dots(g, Math.round(X + d * 10) - 2, Math.round(hy + 4 + q), ['.LLL.', 'LwkkL', 'LkkkL', '.LLL.'], { L: '#1a1430', k: '#3a2f58', w: '#ffffff' }); }
    const f = any(oval(X, hy + 18, 14, 5.6), box(X - 11, hy + 19, X + 11, hy + 24));
    stamp(g, f, WHITE.f, WHITE.line, [[(x, y) => !f(x + 3, y + 1) || (y > hy + 17 && y < hy + 20), WHITE.d], [(x, y) => y > hy + 21, NAVY.f], [(x, y) => y > hy + 21 && x > X + 5, NAVY.d]]);
    patch(g, X + 1, hy + 20, ['..y..', 'yyyyy', '.yyy.', '.y.y.'], { y: GOLD.f });
  },
  hand({ g }, [x, y], how, side) { // 兩隻大蟹鉗，右邊開口朝上
    const rows = side === 'B' ? CLAW : CLAW.map(r => [...r].reverse().join(''));
    dots(g, x - 6, y - 6, rows, side === 'B' ? { L: CRAB.line, f: CRAB.f, l: CRAB.l, d: CRAB.d } : { L: CRAB.line, f: CRAB.f, l: CRAB.d, d: CRAB.l });
    return true;
  },
  moves: {
    attack: [
      { lean: -2, armB: [48, 54], armF: [20, 56], tail: -1 },
      { lean: 3, armB: [64, 52], armF: [20, 57], tail: 3, hair: 2, ear: 1 },
      { lean: 3, armB: [62, 54], armF: [50, 60], tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [56, 58], armF: [18, 60], tail: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 2, 3, 1][i], armB: [57, 42 - i % 2 * 2], armF: [14, 42 - i % 2 * 2], hair: i % 2, tail: [0, 3, -2, 1][i] })),
  },
};

// 凱蘿妮：海龜族騎士，背上一座小島，拿著龜殼大盾，誰有危險她就擋在前面
const SHELL = { f: '#5a9e54', d: '#3c7848', l: '#a4d878', line: '#1f4434' };
const AQUA = { f: '#5cc8b4', d: '#38988e', l: '#b2f2de', line: '#175048' };
const STEEL = { f: '#e6eef8', d: '#aebcd8', l: '#ffffff', line: '#54648c' };
export const chelonia = {
  C: { hair: '#66ccb6', hairM: '#4cb2a2', hairD: '#358a84', hairDD: '#286c6c', hairL: '#c8fae6', hairLine: AQUA.line, eyeD: '#8c5414', eye: '#dca03c', eyeL: '#fff0b0', pupil: '#442810' },
  rest: { armB: [54, 62] },
  eyes: LASH.calm,
  sleeve: { r: [3.6, 3.2], fill: STEEL.f, dark: STEEL.d, line: STEEL.line, cuff: GOLD.f, trim: 1.2 },
  leg: { sockAt: 0, sock: '#4a7a74', sockD: '#356058', sockLine: '#1c3c38', band: GOLD.f, shoe: shoe(8, { fill: STEEL.f, dark: STEEL.d, light: '#ffffff', sole: STEEL.line, line: STEEL.line }, (g, x, y) => dots(g, x - 2, y - 8, ['yyyyy'], { y: GOLD.f })) },
  behind({ g, p, b }) { // 揹在背後的小島：龜殼、草地、一棵椰子樹
    const w = p.tail * 0.5, X = 17, Y = 58 + b, f = both(oval(X + 4, Y + 6, 21, 25), box(X - 20, Y - 22, X + 30, Y + 20));
    stamp(g, chain([[X - 3, Y - 16, 2.6], [X - 6 - w * 0.5, Y - 27, 2.1], [X - 5 - w, Y - 37, 1.6]]), '#c08a5a', '#50301f', [[(x, y) => every(4)(y - Y), '#8c5c3c']]);
    for (const [dx, dy, c] of [[-13, 2, SHELL], [-10, -7, AQUA], [13, 0, SHELL], [10, -8, AQUA], [0, -11, SHELL], [-8, 8, SHELL], [8, 7, SHELL]]) stamp(g, ...lit(leaf(X - 5 - w, Y - 38, dx - w, dy, 0.3), c === AQUA ? { ...SHELL, f: '#7cc45c' } : c, 1));
    for (const [x, y] of [[-7, -36], [-3, -35]]) stamp(g, oval(X + x - w, Y + y, 1.8, 1.8), '#8a5236', '#40221c');
    stamp(g, f, '#b98a58', '#50301f', [[(x, y) => !f(x - 3.4, y), '#8f6440'], [(x, y) => y < Y - 5 + Math.abs(((x + 60) % 8) - 4) * 0.8, SHELL.f], [(x, y) => y < Y - 6 + Math.abs(((x + 60) % 8) - 4) * 0.8 && !f(x - 3, y - 3), SHELL.l], [(x, y) => y > Y + 16, '#ffe9b4'], [(x, y) => every(9)(x) && y > Y - 1 && y < Y + 16, '#8f6440']]);
  },
  hairBack: back('bob'),
  skirt(g, sx, y, sway, puff) { skirt(AQUA, { bottom: 12, h: 13, n: 6, hem: WHITE.f })(g, sx, y, sway, puff); const u = flare(sx, y, { top: 6.6, bottom: 9.6, h: 6.5, n: 4, sway: sway * 0.3 }); stamp(g, u.f, STEEL.f, STEEL.line, [[(x, j) => u.at(x, j).u > 0.4, STEEL.d], [u.fold([0]), STEEL.line], [(x, j) => u.low(x, j) < 1, GOLD.f]]); },
  top: bodice(STEEL, { belt: GOLD.d, buckle: AQUA.f }),
  over(g, cx, y) { // 肩甲、綠披風領
    cape(SHELL, GOLD.f, 9)(g, cx, y);
    for (const d of [-1, 1]) stamp(g, oval(cx + d * 8, y + 4, 4.6, 3.8), STEEL.f, STEEL.line, [[(x, j) => j > y + 5, STEEL.d], [(x, j) => j > y + 6.4, GOLD.f], [oval(cx + d * 8 - 1.4, y + 2.4, 1.6, 0.9), '#ffffff']]);
    patch(g, cx, y + 4, ['.LLL.', 'LlyyL', 'LyydL', '.LLL.'], { L: AQUA.line, l: '#ffffff', y: AQUA.f, d: AQUA.d });
  },
  hair: hair('side', ({ g, C, hx, hy, sw }) => { // 一條垂在胸前的長辮子
    for (let i = 0; i < 5; i++) stamp(g, oval(hx + 23 - i * 0.6 - sw * i * 0.4, hy + 46 + i * 4.6, 3.8 - i * 0.3, 3), i % 2 ? C.hairM : C.hair, C.hairLine, [[x => x > hx + 24 - i * 0.6 - sw * i * 0.4, C.hairD]]);
    dots(g, Math.round(hx + 18 - sw * 2), hy + 67, ['yyyyy', '.hhh.', '..h..'], { y: GOLD.f, h: C.hairM });
  }),
  crown({ g, hx, hy, D }) { // 額冠，兩側小鰭
    stamp(g, chain([[hx + 21, hy + 31, 1.2], [hx + 28, hy + 27.4, 1.4], [hx + 35.5, hy + 26, 1.6], [hx + 43, hy + 27.4, 1.4], [hx + 50, hy + 31, 1.2]]), GOLD.f, GOLD.line, [[x => x > hx + 40, GOLD.d]]);
    D(33, 23, ['.LLLL.', 'LlaaaL', 'LlaadL', 'LaaadL', '.LadL.', '..LL..'], { L: AQUA.line, l: '#e8fff8', a: AQUA.f, d: AQUA.d });
    for (const d of [-1, 1]) for (const k of [0, 1]) stamp(g, ...lit(leaf(hx + 35.5 + d * 15, hy + 31 + k * 3, d * (11 - k * 3), -9 + k * 7, 0.26), AQUA, 1));
  },
  hold({ g, p }) { // 龜殼大盾
    const [x, y] = [p.armB[0] + 2, p.armB[1]], f = oval(x, y, 12, 14.4), hex = (a, c, r) => poly(...[0, 1, 2, 3, 4, 5].map(i => [a + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r, c + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r]));
    stamp(g, f, GOLD.f, GOLD.line, [[(i, j) => i + j > x + y + 6, GOLD.d]]);
    const s = oval(x, y, 9.8, 12.2);
    stamp(g, s, SHELL.d, SHELL.line);
    for (const [a, c] of [[0, 0], [0, -9.6], [0, 9.6], [-8, -4.8], [8, -4.8], [-8, 4.8], [8, 4.8]]) { const h = both(hex(x + a, y + c, a || c ? 4.6 : 5), s); stamp(g, Object.assign(h, { b: [x + a - 6, y + c - 6, x + a + 6, y + c + 6] }), SHELL.f, null, [[(i, j) => i - x - a + (j - y - c) > 2.6, SHELL.d], [(i, j) => i - x - a + (j - y - c) < -3, SHELL.l]]); }
  },
  hand: (k, at, how, side) => side === 'B',
  moves: BASH,
};

// 瑪蕾亞：管潮水的人。頭髮就是一道浪，月亮法杖一舉，水就退了
const TIDE = { f: '#5cb4e4', d: '#3a88c4', l: '#c4f0ff', line: '#1c4478' };
const MOON = { f: '#fff0b4', d: '#e4c06c', l: '#ffffff', line: '#80602c' };
export const marea = {
  C: { hair: '#7cccf0', hairM: '#58acdc', hairD: '#3a84bc', hairDD: '#2a689c', hairL: '#e8fcff', hairLine: TIDE.line, eyeD: '#4c3c9c', eye: '#8c78e4', eyeL: '#e4dcff', pupil: '#201850' },
  rest: { armB: [53, 57], aim: -84 },
  eyes: LASH.soft,
  sleeve: { r: [2.6, 5], fill: WHITE.f, dark: WHITE.d, line: WHITE.line, cuff: TIDE.f, drop: 9, trim: 1.8 },
  leg: { sockAt: 0, sock: WHITE.f, sockD: WHITE.d, sockLine: WHITE.line, band: MOON.f, shoe: shoe(2, { fill: TIDE.f, dark: TIDE.d, light: TIDE.l, sole: NAVY.f, line: TIDE.line }) },
  behind({ g, p, b }) { // 一道浪從背後捲起來，浪頭是白的
    const w = p.tail, f = any(chain([[36, 78 + b, 6], [22, 80 + b, 6.4], [10 - w * 0.5, 72 + b, 6.4], [5 - w, 58 + b, 5.6], [9 - w, 46 + b, 4.4], [16 - w, 43 + b, 3], [18 - w, 48 + b, 1.8]]), chain([[36, 78 + b, 6], [52, 81 + b, 5], [62 + w * 0.4, 77 + b, 3.4], [66 + w * 0.6, 71 + b, 1.8]]));
    stamp(g, f, TIDE.f, TIDE.line, [[(x, y) => !f(x + 3, y + 2.6), TIDE.d], [(x, y) => every(6)(x + Math.round(y * 0.6)), TIDE.l], [(x, y) => !f(x - 2, y - 2.4), '#ffffff']]);
    for (const [x, y] of [[4, 37], [23, 36], [70, 64]]) stamp(g, oval(x - w * 0.6, y + b, 1.6, 1.6), '#e8fcff', TIDE.line);
  },
  hairBack: back('long', '#ffffff'),
  skirt: skirt({ f: '#e8f6ff', d: '#b0d4f0', l: '#ffffff', line: '#5478b0' }, { bottom: 13, h: 15, n: 6, hem: TIDE.f, band: TIDE.l }),
  top: bodice(WHITE, { front: TIDE.f, belt: MOON.d, buckle: WHITE.f }),
  over: cape(NAVY, MOON.f, 11),
  hair: hair('round', ({ g, hx, hy, sw }) => { for (const d of [-1, 1]) { const x = hx + 35.5 + d * 17 - sw * 0.4, f = chain([[x, hy + 38, 3], [x + d * 4, hy + 46, 3.4], [x + d * 2, hy + 54, 2.6], [x + d * 6, hy + 58, 1.4]]); stamp(g, f, '#58acdc', TIDE.line, [[(i, y) => y > hy + 53, '#ffffff'], [(i, y) => !f(i - 1.4, y), '#e8fcff']]); } }),
  crown({ g, hx, hy }) { // 月牙髮冠和一排珍珠
    const X = hx + 35.5, f = both(oval(X, hy + 14, 13, 13), not(oval(X, hy + 8.4, 12, 12))); stamp(g, both(f, (x, y) => y > hy + 7), MOON.f, MOON.line, [[x => x > X + 5, MOON.d], [(x, y) => !f(x, y - 1.4), '#ffffff']]);
    for (const x of [-9, -4.6, 0, 4.6, 9]) stamp(g, oval(X + x, hy + 27.4 - Math.abs(x) * 0.02 - (Math.abs(x) < 5 ? 1 : 0), 1.8, 1.8), '#ffffff', '#7088b4');
  },
  hold({ g, p }) { // 月亮法杖，中間浮著一顆水球
    const at = held(p); stick(g, at, -22, 18, 0.9, MOON); const [x, y] = at(27), f = both(oval(x, y, 11, 11), not(oval(x + 3.6, y - 1.6, 8.6, 8.6)));
    stamp(g, f, MOON.f, MOON.line, [[(i, j) => j > y + 5, MOON.d], [(i, j) => !f(i - 1.4, j - 1), '#ffffff']]);
    stamp(g, oval(x + 4, y - 1, p.big ? 7 : 5.4, p.big ? 7 : 5.4), SEA.f, TIDE.line, [[(i, j) => i - x - 4 + j - y > 3, SEA.d], [oval(x + 2.4, y - 3, 1.8, 1.2), '#ffffff']]);
  },
  moves: CAST,
};
