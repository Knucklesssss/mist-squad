// 妮布菈：雲做的魔女。棉花糖捲髮、歪戴的小帽子、雨滴耳環，坐在一朵雲上
import { any, box, dots, limb, oval, poly, stamp } from './grid.js';
import { flare, shoe } from './body.js';

const V = { f: '#8f75d8', d: '#6d55b8', l: '#bba6f2', line: '#3d2d78' }; // 紫
const L = { f: '#cdbcf4', d: '#a794de', l: '#e9dfff', line: '#5d4a98' }; // 淡紫
const N = { f: '#ffffff', m: '#e6e6fa', d: '#c2c4ea', line: '#7a7cb8' }; // 雲
const G = { f: '#ffd561', d: '#d99a3c', line: '#7a4a24' };

// 一團一團的雲：每顆球左上亮、右下暗
const puffs = (g, balls, c) => stamp(g, any(...balls.map(([x, y, r]) => oval(x, y, r))), c.m, c.line, [
  [(x, y) => !balls.some(([a, b, r]) => Math.hypot(x - a + 1, y - b + 1.5) < r - 0.8), c.d],
  [(x, y) => balls.some(([a, b, r]) => Math.hypot(x - a + r * 0.25, y - b + r * 0.3) < r * 0.62), c.f]]);
const CURL = ['.ccc.', 'c...c', 'c.c.c', '..cc.'];

export const nebula = {
  C: { hair: '#fbf7ff', hairM: '#e8def8', hairD: '#bda9e2', hairDD: '#9a84cc', hairL: '#ffffff', hairLine: '#66529e', eyeD: '#6c2a80', eye: '#c06ad4', eyeL: '#ffcdf4', pupil: '#33113f' },
  rest: { armB: [50, 59], armF: [23, 61], legB: [41, 79, 0], legF: [32, 80, 0], aim: -62 },
  eyes: { open: ['', '..LLL......LLL...', '.LhPe......hPeL..', 'L.ePE......EPe.L.', '..EPE......EPE...', '..lll......lll...'] },
  sleeve: { r: [2.2, 3.5], fill: L.f, dark: L.d, line: L.line, cuff: N.f, trim: 2.4 },
  leg: { sockAt: 0.2, sock: '#ffffff', sockD: '#d9d2f0', sockLine: '#8b7fb8', band: L.f, shoe: shoe(5, { fill: V.f, dark: V.d, light: V.l, sole: V.line, line: V.line }, (g, x, y) => dots(g, x - 2, y - 5, ['yyyyy'], { y: G.f })) },
  hairBack({ g, C, hx, hy, sw, D }) {
    const s = -sw * 0.6;
    puffs(g, [[21, 29, 7.5], [50, 29, 7.5], [36, 24, 11], [16.5 + s, 39, 8], [54.5 + s, 39, 8], [20 + s, 48.5, 7], [51 + s, 48.5, 7], [29 + s, 51, 6], [42 + s, 51, 6]].map(([x, y, r]) => [hx + x, hy + y, r]), { f: C.hairM, m: C.hairD, d: C.hairDD, line: C.hairLine });
    for (const [x, y] of [[11, 37], [52, 37], [17, 46], [49, 47]]) D(x + Math.round(s), y, CURL, { c: C.hairD });
  },
  back(g, cx, y, { b, p }) { // 坐著的雲
    const w = p.tail * 0.4;
    puffs(g, [[17 - w, 79, 5.5], [55 + w, 79, 5.5], [25, 75, 7], [47, 75, 7], [36, 77, 8], [28, 81, 5.5], [44, 81, 5.5]].map(([a, c, r]) => [a, c + b, r]), N);
  },
  skirt(g, sx, y, sway, puff) {
    const u = flare(sx, y, { top: 6, bottom: 12.5 + puff, h: 12, n: 6, sway });
    stamp(g, u.f, L.f, L.line, [[(x, yy) => u.at(x, yy).u > 0.55, L.d], [(x, yy) => u.at(x, yy).u < -0.7 && yy < y + 7, L.l], [u.fold([0.4, 0.55]), L.d], [(x, yy) => u.low(x, yy) < 2, N.f], [(x, yy) => u.low(x, yy) === 2, N.d]]);
    const o = flare(sx, y, { top: 6, bottom: 9.5 + puff, h: 6, n: 4, sway });
    stamp(g, o.f, V.f, V.line, [[(x, yy) => o.at(x, yy).u > 0.5, V.d], [(x, yy) => o.low(x, yy) === 0, V.l]]);
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 5, y], [cx + 5, y], [cx + 5.5, y + 13], [cx - 5.5, y + 13]), L.f, L.line, [[x => x > cx + 3, L.d], [(x, yy) => yy >= y + 11, V.f]]);
    dots(g, cx - 1, y + 8, ['b.b', '.b.', 'b.b'], { b: V.d });
  },
  over(g, cx, y) { // 雲朵領子、月亮胸針
    const f = poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 9, y + 3], [cx + 9.5, y + 6], [cx - 9.5, y + 6], [cx - 9, y + 3]);
    stamp(g, any(f, ...[-7, -2.5, 2.5, 7].map(d => oval(cx + d, y + 5.6, 2.7))), V.f, V.line, [[x => x > cx + 5, V.d], [(x, yy) => x < cx - 5 && yy < y + 4, V.l], [(x, yy) => yy > y + 6, V.l]]);
    dots(g, cx - 2, y + 1, ['.LLL.', 'LyyL.', 'LyL..', 'LyyLL', '.LyyL', '..LL.'], { L: G.line, y: G.f });
  },
  hair({ g, C, hx, hy, sw, D }) {
    const s = -sw * 0.4;
    puffs(g, [[25, 27, 6], [47, 27, 6], [32, 24.5, 6.5], [40, 24.5, 6.5], [22, 35, 4.6], [50.5, 35, 4.6], [23.3 + s, 42, 4.6], [49.3 + s, 42, 4.6], [22.5 + s, 48, 3.4], [50 + s, 48, 3.4], [29.5, 31, 3.9], [35, 31.7, 4], [40.5, 31, 3.9], [44.8, 31.5, 3.4]].map(([x, y, r]) => [hx + x, hy + y, r]),
      { f: C.hair, m: C.hairM, d: C.hairD, line: C.hairLine });
    for (const [x, y] of [[23, 25], [32, 23], [41, 25], [20, 34], [48, 34]]) D(x, y, CURL, { c: C.hairD });
    for (const x of [24, 45]) D(x, 45, ['..L..', '.LbL.', 'LbhbL', 'LbbbL', '.LLL.'], { L: '#2f6aa8', b: '#6fc4f4', h: '#ffffff' });
  },
  crown({ g, hx, hy, P, D }) { // 小魔女帽，往右歪
    const cone = P([35, 19], [38, 11], [42, 4], [48, 0], [53, 3], [51, 6], [48, 5.5], [49, 11], [52, 17.5]);
    stamp(g, cone, V.f, V.line, [[(x, y) => !cone(x + 3, y), V.d], [(x, y) => !cone(x - 1.5, y), V.l], [(x, y) => { const v = y - hy - 16 + (x - hx - 43) * 0.08; return v > -2 && v < 1; }, G.f]]);
    const v = (x, y) => y - hy - 18 + (x - hx - 43) * 0.08;
    stamp(g, Object.assign((x, y) => ((x - hx - 43) / 13) ** 2 + (v(x, y) / 2.4) ** 2 <= 1, { b: [hx + 29, hy + 13, hx + 57, hy + 23] }), V.f, V.line, [[(x, y) => v(x, y) > 0.5, V.d], [(x, y) => v(x, y) < -0.7, V.l]]);
    D(41, 12, ['.LL.', 'LywL', 'LyyL', '.LL.'], { L: G.line, y: G.f, w: '#fff7d0' });
  },
  hold({ g, p }) { // 水滴法杖
    const [x, y] = p.armB, a = (p.aim * Math.PI) / 180, [ux, uy] = [Math.cos(a), Math.sin(a)], at = u => [x + ux * u, y + uy * u];
    stamp(g, limb(...at(-9), ...at(14), 0.9), '#e2b56a', '#6b4226');
    const [i, j] = at(18).map(Math.round);
    dots(g, i - 4, j - 6, p.glow ? ['....h....', 'h...L...h', '...LbL...', '..LbbbL..', '.LbhbbbL.', '.LbhbbbL.', 'hLbbbbdLh', '..LbddL..', '...LLL...', 'h...h...h'] : ['....L....', '...LbL...', '..LbbbL..', '.LbhbbbL.', '.LbhbbbL.', '.LbbbbdL.', '..LbddL..', '...LLL...'], { L: '#2b5fa4', b: '#6cc2f6', h: '#ffffff', d: '#4a97da' });
    dots(g, Math.round(at(12)[0]) - 2, Math.round(at(12)[1]) - 1, ['LyyyL', '.LyL.'], { L: G.line, y: G.f });
  },
  moves: {
    walk: i => ({ by: -[0, 1, 2, 2, 1, 0][i], lean: 1, tail: i % 3, hair: [1, 1, 2, 2, 1, 1][i], legB: [40 - (i % 3 === 1), 79 - [0, 1, 2, 2, 1, 0][i], 0], legF: [31 - (i % 3 === 1), 80 - [0, 1, 2, 2, 1, 0][i], 0] }),
    attack: [
      { lean: -1, armB: [46, 50], aim: -100, tail: 1 },
      { lean: 1, armB: [57, 56], aim: -14, glow: 1, tail: 2, hair: 2 },
      { lean: 1, armB: [57, 57], aim: -10, glow: 1, tail: 2, hair: 1 },
      { armB: [53, 58], aim: -40, tail: 1 },
    ],
    skill: [
      { by: -1, armB: [52, 40], armF: [20, 46], aim: -84, glow: 1, eye: 'shut', mouth: 'small' },
      { by: -2, armB: [52, 38], armF: [19, 44], aim: -80, eye: 'shut', mouth: 'small', tail: 1, hair: 1 },
      { by: -2, armB: [52, 38], armF: [19, 44], aim: -84, glow: 1, eye: 'shut', mouth: 'small', tail: 2, hair: 1 },
      { by: -1, armB: [52, 40], armF: [20, 46], aim: -88, eye: 'shut', mouth: 'small', tail: 1 },
    ],
    hurt: { aim: -30, legB: [43, 77, 1], legF: [32, 80, 0] }, dizzy: { aim: -20, armB: [47, 65], legB: [41, 81, 0], legF: [32, 82, 0] },
    win: { palm: false, legs: 1 },
  },
};
