// 卡娜芙：見習天使。金色雙馬尾、歪掉的光環、小翅膀，拿著比自己高的長矛
import { any, both, dots, every, limb, not, oval, poly, stamp } from './grid.js';
import { flare, shoe } from './body.js';

const G = { f: '#ffd25a', d: '#d9963a', l: '#fff4b8', line: '#7d4a1c' }; // 金
const F = { f: '#ffffff', m: '#e4ecfa', d: '#c3d2ee', line: '#7f90ba' }; // 羽毛、白布
const B = { f: '#74c3f4', d: '#4a98d8', l: '#c2ebff', line: '#2b5a96' }; // 天藍

export const kanaf = {
  C: { hair: '#ffd45c', hairM: '#f3b740', hairD: '#d08a2e', hairDD: '#a8642a', hairL: '#fff8c8', hairLine: '#6d3c1c', eyeD: '#1c4a9e', eye: '#3f97ec', eyeL: '#b4ecff', pupil: '#11285e' },
  rest: { armB: [52, 59], aim: -88, up: 46 },
  glove: { L: F.line, s: F.f, d: F.d },
  wrist: { fill: F.f, dark: F.d, line: F.line, r: [1.3, 1.5, 1.6], gap: [2.5, 3, 4] },
  sleeve: { r: [2.8, 2.7], fill: F.f, dark: F.d, line: F.line, cuff: G.f },
  leg: {
    sockAt: 0.25, sock: F.f, sockD: F.d, sockLine: F.line, band: B.f,
    shoe: shoe(6, { fill: B.f, dark: B.d, light: B.l, sole: G.d, line: B.line }, (g, x, y) => { // 腳踝的小翅膀
      dots(g, x - 2, y - 6, ['yyyyy'], { y: G.f });
      dots(g, x - 5, y - 8, ['L...', 'wL..', 'LwL.', '.LwL', '..L.'], { L: F.line, w: F.f });
    }),
  },
  back(g, cx, y0, { p, b }) { // 翅膀：每邊四根羽毛，從下往上疊，在雙馬尾前面
    const w = p.tail;
    for (const d of [-1, 1]) for (const [x, y, k, r] of [[15, 8, 0.4, 1.9], [21, 4.5, 0.8, 2.1], [26, -1, 1.2, 2.3], [28, -7.5, 1.7, 2.2]]) {
      const f = limb(cx + d * 5, 55 + b, cx + d * x, 55 + b + y - w * k, 2.8, r);
      stamp(g, f, F.f, F.line, [[(i, j) => !f(i, j + 1.5), F.d], [i => Math.abs(i - cx) < 12, F.m]]);
    }
  },
  hairBack({ g, C, P, hx, hy }) { // 雙馬尾
    stamp(g, P([22, 30], [49, 30], [49, 44], [45, 47], [26, 47], [22, 44]), C.hairD, C.hairLine);
    for (const m of [0, 1]) {
      const q = (x, y, s = 0) => [m ? 71.4 - x : x, y, m ? s : s];
      const f = P(q(23, 24), q(19, 20), q(14, 20), q(9.5, 25), q(7, 33), q(6.5, 41), q(4.5, 47, 1), q(1, 51, 1.5), q(8, 51.5, 1.5), q(8, 56, 1.5), q(13, 51, 1.2), q(16, 44, 0.5), q(17, 36), q(19, 29.5), q(23, 28));
      const v = x => (m ? 71.4 - (x - hx) : x - hx);
      stamp(g, f, C.hair, C.hairLine, [[(x, y) => !f(x + (m ? -2.5 : 2.5), y) || y > hy + 46, C.hairM], [(x, y) => Math.abs(v(x) - 12.5 + (y - hy - 30) * 0.14) < 0.6 && y > hy + 26, C.hairD], [(x, y) => Math.abs(v(x) - 12 + (y - hy - 25) * 0.2) < 1.3 && y > hy + 22 && y < hy + 30, C.hairL]]);
    }
  },
  skirt(g, sx, y, sway, puff) {
    const u = flare(sx, y, { top: 6, bottom: 11.5 + puff, h: 13.5, n: 7, sway });
    stamp(g, u.f, B.f, B.line, [[u.fold([0.6]), B.d], [(x, yy) => u.at(x, yy).u > 0.6, B.d], [(x, yy) => u.low(x, yy) === 0, B.l]]);
    const o = flare(sx, y, { top: 6, bottom: 12 + puff, h: 10, n: 5, sway });
    stamp(g, o.f, F.f, F.line, [[(x, yy) => o.at(x, yy).u > 0.55, F.m], [o.fold([0.45, 0.6]), F.d], [(x, yy) => o.low(x, yy) === 1, G.f]]);
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 5, y], [cx + 5, y], [cx + 5.5, y + 13], [cx - 5.5, y + 13]), F.f, F.line, [[x => x > cx + 3, F.d], [(x, yy) => yy >= y + 11, G.f], [(x, yy) => yy >= y + 11 && x > cx + 2, G.d]]);
    dots(g, cx, y + 7, ['y', '', 'y'], { y: G.d });
  },
  over(g, cx, y) { // 天藍短披肩、星星胸針
    const f = poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 9, y + 3], [cx + 10, y + 6.4], [cx + 5, y + 7.4], [cx, y + 5], [cx - 5, y + 7.4], [cx - 10, y + 6.4], [cx - 9, y + 3]);
    stamp(g, f, B.f, B.line, [[x => x > cx + 5, B.d], [(x, yy) => x < cx - 5 && yy < y + 4, B.l], [(x, yy) => !f(x, yy + 1), F.f]]);
    dots(g, cx - 3, y + 1, ['...L...', '..LyL..', 'LLywyLL', 'LyyyyyL', '.LyyyL.', '.LyLyL.', '.LL.LL.'], { L: G.line, y: G.f, w: G.l });
  },
  hair({ g, C, hx, hy, P, D }) {
    stamp(g, P([20.5, 44], [20, 35], [22, 28], [27, 23.4], [35.5, 21.4], [44, 23.4], [49, 28], [51, 35], [50.5, 44], [48, 50, 1], [45.5, 46], [44.5, 42.5], [45.5, 41], [45.5, 37], [44, 33.5], [42.5, 35.4], [40.5, 30], [38.5, 34.5], [36.5, 37.4], [34.5, 34.5], [32.5, 30], [30.5, 35.4], [29, 33.5], [28, 37], [28, 41.5], [29, 42.5], [28.5, 46], [25.5, 50, 1], [23.5, 45], [21.5, 48, 1]), C.hair, C.hairLine, [
      [(x, y) => x <= hx + 22 || x >= hx + 49 || (x < hx + 28 && y > hy + 40), C.hairM],
      [(x, y) => (x === hx + 25 && y > hy + 30) || (x === hx + 36 && y > hy + 29) || (x === hx + 31 && y > hy + 27 && y < hy + 33) || (x === hx + 41 && y > hy + 27 && y < hy + 33) || (x === hx + 47 && y > hy + 32), C.hairD]]);
    D(25, 25, ['............hhh...', '....hh..hh.hhhhh..', '..hhhh..hhh.......', '.hhh..............'], { h: C.hairL });
    for (const x of [16, 47]) D(x, 20, ['LLL.LLL', 'LbbLbbL', 'LbdydbL', 'LddLddL', 'LLL.LLL'], { L: B.line, b: B.f, d: B.d, y: G.f });
  },
  crown({ g, hx, hy }) { // 光環歪一邊
    const [x0, y0] = [hx + 39, hy + 13], v = (x, y) => y - y0 + (x - x0) * 0.25;
    const ring = (rx, ry) => (x, y) => ((x - x0) / rx) ** 2 + (v(x, y) / ry) ** 2 <= 1;
    const f = Object.assign(both(ring(11, 3.7), not(ring(8, 1.6))), { b: [x0 - 12, y0 - 7, x0 + 12, y0 + 7] });
    stamp(g, f, G.f, G.line, [[(x, y) => v(x, y) < -1, G.l], [(x, y) => v(x, y) > 1.5 && x > x0, G.d]]);
  },
  hold({ g, p }) { // 長矛：aim 是角度，up 是手前面多長
    const [x, y] = p.armB, a = (p.aim * Math.PI) / 180, [ux, uy] = [Math.cos(a), Math.sin(a)];
    const at = (u, v) => [x + ux * u - uy * v, y + uy * u + ux * v], n = p.up;
    stamp(g, limb(...at(n - 72, 0), ...at(n, 0), 0.6), G.f, G.line);
    stamp(g, any(poly(at(n - 1, 0), at(n - 2, -5), at(n + 1, -6.5), at(n + 3, -3), at(n + 3, 3), at(n + 1, 6.5), at(n - 2, 5))), F.f, F.line, [[(i, j) => (i - x) * -uy + (j - y) * ux > 0.5, F.d]]);
    stamp(g, poly(at(n + 1, -2.2), at(n + 6, -3.4), at(n + 14, 0), at(n + 6, 3.4), at(n + 1, 2.2)), B.l, B.line, [[(i, j) => (i - x) * -uy + (j - y) * ux > 0, B.f]]);
    stamp(g, oval(...at(n + 0.5, 0), 1.3), '#ff8fa8', '#8a2f55');
  },
  moves: {
    attack: [
      { lean: -1, armB: [44, 57], armF: [27, 58], aim: -8, up: 26, tail: 2 },
      { lean: 2, armB: [58, 55], armF: [44, 57], aim: -4, up: 19, tail: -1, hair: 2 },
      { lean: 2, armB: [57, 55], armF: [43, 57], aim: -4, up: 20, tail: 0, hair: 2 },
      { lean: 1, armB: [50, 57], armF: [26, 59], aim: -30, up: 26, tail: 1 },
    ],
    skill: [
      { by: -2, armB: [50, 40], armF: [24, 56], aim: -88, up: 24, tail: 3 },
      { by: -4, armB: [50, 36], armF: [22, 52], aim: -88, up: 24, tail: 0 },
      { by: -4, armB: [50, 36], armF: [22, 52], aim: -88, up: 24, tail: 3 },
      { by: -2, armB: [50, 40], armF: [24, 56], aim: -88, up: 24, tail: 0 },
    ],
    hurt: { aim: -70 }, dizzy: { aim: -60, armB: [49, 64] }, win: { palm: false },
  },
};
