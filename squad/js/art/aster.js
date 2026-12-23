// 雅絲黛：占星師。過大的星星帽、銀白短髮、半睜的眼睛，抱著星圖書，袖子太長只露出指尖
import { any, dots, every, oval, poly, stamp } from './grid.js';
import { flare, shoe } from './body.js';

const N = { f: '#3d479e', d: '#2b3178', l: '#6b78d0', line: '#171a4a' }; // 夜空藍
const V = { f: '#a58ee8', d: '#7f68c6', l: '#d2c4ff', line: '#44337f' }; // 紫
const G = { f: '#ffd65c', d: '#d9963a', l: '#fff5bc', line: '#7a4a1c' };
const STAR = ['...L...', '..LyL..', 'LLywyLL', 'LyyyyyL', '.LyyyL.', '.LyLyL.', '.LL.LL.'];
const BIG = ['.....L.....', '....LyL....', '....LyL....', 'LLLLywyLLLL', 'LyyywwwyyyL', '.LyyywyyyL.', '..LyyyyyL..', '..LyyyyyL..', '.LyyLLLyyL.', '.LyL...LyL.', '.LL.....LL.'];
const key = { L: G.line, y: G.f, w: G.l };

export const aster = {
  C: { hair: '#f1f3fd', hairM: '#d9ddf2', hairD: '#a5add6', hairDD: '#7f88bd', hairL: '#ffffff', hairLine: '#4b5390', eyeD: '#473892', eye: '#8c76e4', eyeL: '#ddd0ff', pupil: '#221a56' },
  rest: { armB: [42, 62], armF: [30, 62], book: [36, 60] },
  eyes: { open: ['', '', 'LLLLL......LLLLL.', '.wePE......EPew..', '..EEE......EEE...', '..lll......lll...'], angry: ['', '', 'LLLLL......LLLLL.', '.whPe......hPew..', '..ePE......EPE...', '..lll......lll...'] },
  mouth: { open: ['.o.', '.o.'] },
  sleeve: { r: [2.6, 4.6], fill: N.f, dark: N.d, line: N.line, cuff: G.f, short: -0.5 },
  leg: { sockAt: 0.25, sock: '#f4f0ff', sockD: '#d2caec', sockLine: '#7d74b0', band: V.f, shoe: shoe(5, { fill: V.f, dark: V.d, light: V.l, sole: V.line, line: V.line }, (g, x, y) => dots(g, x - 2, y - 5, ['ddddd', '.....', '..y..'], { y: G.f, d: V.d })) },
  hairBack: ({ g, C, P, hx, hy }) => stamp(g, P([21, 30], [50, 30], [51.5, 42], [50, 48.4, 0.5], [45, 49.4, 0.5], [27, 49.4, 0.5], [22, 48.4, 0.5], [20, 42]), C.hairD, C.hairLine, [[(x, y) => every(5, -hx)(x) && y > hy + 40, C.hairDD]]),
  back(g, cx, y, { sw }) { // 長斗篷
    const w = sw, f = poly([cx - 7, y + 1], [cx + 7, y + 1], [cx + 12 - w * 0.5, y + 14], [cx + 15 - w, y + 26], [cx - 15 - w, y + 26], [cx - 12 - w * 0.5, y + 14]);
    stamp(g, f, N.d, N.line, [[(x, yy) => yy >= y + 24, G.f], [(x, yy) => every(7, -cx + 3)(x) && yy > y + 12 && yy < y + 24, N.line]]);
  },
  skirt(g, sx, y, sway, puff) {
    const u = flare(sx, y, { top: 6, bottom: 11 + puff, h: 13.5, n: 6, sway });
    stamp(g, u.f, V.f, V.line, [[(x, yy) => u.at(x, yy).u > 0.6, V.d], [(x, yy) => u.at(x, yy).u < -0.72 && yy < y + 8, V.l], [u.fold([0.5, 0.65]), V.d], [(x, yy) => u.low(x, yy) === 0, G.f], [(x, yy) => u.low(x, yy) === 3 && every(4)(x), G.l]]);
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 5, y], [cx + 5, y], [cx + 6, y + 13], [cx - 6, y + 13]), V.f, V.line, [[x => x > cx + 3, V.d], [(x, yy) => yy > y + 11, N.f]]);
  },
  over(g, cx, y) { // 短披肩、金邊、星星扣
    const f = poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 9, y + 3], [cx + 11, y + 8], [cx + 6, y + 9.4], [cx + 1, y + 6], [cx - 1, y + 6], [cx - 6, y + 9.4], [cx - 11, y + 8], [cx - 9, y + 3]);
    stamp(g, f, N.f, N.line, [[x => x > cx + 6, N.d], [(x, yy) => x < cx - 6 && yy < y + 5, N.l], [(x, yy) => !f(x, yy + 1), G.f]]);
    stamp(g, poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 5, y + 1.4], [cx, y + 3.4], [cx - 5, y + 1.4]), '#f4f0ff', V.line, [[x => x > cx + 2, '#d2caec']]);
    dots(g, cx - 3, y + 1, STAR, key);
  },
  hair({ g, C, hx, hy, P }) { // 齊瀏海、往內彎的短髮
    stamp(g, P([20, 41], [20, 34], [22, 27], [29, 23], [43, 23], [49.5, 27], [51, 34], [51, 41], [50, 47.4, 0.8], [46, 48.4, 0.5], [44, 46], [44.5, 42], [45.5, 40.5], [45.5, 37], [44.5, 35.4], [42, 35.4], [41, 33.5], [40, 36.4], [36, 36.4], [35, 33.5], [34, 36.4], [30.5, 36.4], [29.5, 34], [28, 37], [28, 41.5], [29.5, 43], [29, 46.5], [26, 48.4, 0.5], [22, 47.4, 0.8]), C.hair, C.hairLine, [
      [(x, y) => x <= hx + 22 || x >= hx + 49 || y > hy + 43, C.hairM], [(x, y) => y < hy + 30, C.hairD], [(x, y) => y >= hy + 30 && y < hy + 32, C.hairM],
      [(x, y) => (x === hx + 25 && y > hy + 32) || (x === hx + 47 && y > hy + 32) || (x === hx + 38 && y > hy + 31 && y < hy + 36), C.hairD]]);
  },
  crown({ g, hx, hy, P, D, p }) { // 過大的星星帽，帽尖垂下來掛一顆星
    const w = p.tail * 0.5;
    const cone = P([20, 24], [23, 13], [28, 4], [36, -3], [45, -6], [53 - w, -3], [57 - w, 3], [56 - w, 7], [52 - w, 5], [48, 5], [50, 13], [53, 24]);
    stamp(g, cone, N.f, N.line, [[(x, y) => !cone(x + 5, y), N.d], [(x, y) => !cone(x - 2, y - 1), N.l], [(x, y) => { const v = y - hy - 19 + (x - hx - 36) * 0.05; return v > -2 && v < 1.5; }, V.f], [(x, y) => { const v = y - hy - 19 + (x - hx - 36) * 0.05; return v > -2 && v < 1.5 && x > hx + 45; }, V.d]]);
    const v = (x, y) => y - hy - 25 + (x - hx - 36) * 0.05 - ((x - hx - 36) / 26) ** 2 * 3;
    stamp(g, Object.assign((x, y) => ((x - hx - 36) / 26.5) ** 2 + (v(x, y) / 4) ** 2 <= 1, { b: [hx + 9, hy + 18, hx + 63, hy + 34] }), N.f, N.line, [[(x, y) => v(x, y) > 1, N.d], [(x, y) => v(x, y) < -1.8, N.l], [(x, y) => Math.round(v(x, y)) === 2, G.f]]);
    D(27, 9, STAR, key);
    D(39, 1, ['.L.', 'LyL', '.L.'], key);
    D(41, 12, ['..L..', '.LyL.', 'LywyL', '.LyL.', '..L..'], key);
    D(33, 16, ['LLLLLLL', 'LyyyyyL', 'LyVVVyL', 'LyyyyyL', 'LLLLLLL'], { ...key, V: V.f });
    const [i, j] = [Math.round(55 - w), 8];
    D(i, j, ['g', 'g', 'g'], { g: G.d });
    D(i - 3, j + 3, STAR, key);
  },
  hold({ g, p }) { // 星圖書；star 是丟出去的星星
    const [x, y] = p.book.map(Math.round);
    const f = poly([x - 6, y - 5], [x + 6, y - 5], [x + 6, y + 6.4], [x - 6, y + 6.4]);
    stamp(g, f, '#7a4fc4', '#2f1a5c', [[i => i > x + 3, '#5f3aa4'], [i => i < x - 4, G.f], [(i, j) => j > y + 5, '#fff3dc']]);
    dots(g, x - 2, y - 3, STAR, key);
    if (p.star) dots(g, Math.round(p.star[0]) - 5, Math.round(p.star[1]) - 5, BIG, key);
  },
  hand({ g, C }, [x, y]) { // 袖子太長，只看得到指尖
    dots(g, x - 2, y - 1, ['.LLL.', 'LsssL', '.LLL.'], { L: C.skinLine, s: C.skin });
    return true;
  },
  moves: {
    idle: i => ({ armB: [42, 62 + (i > 2 && i < 6 ? 1 : 0)], armF: [30, 62 + (i > 2 && i < 6 ? 1 : 0)], book: [36, 60 + (i > 2 && i < 6 ? 1 : 0)], hy: i > 3 && i < 6 ? 1 : 0 }),
    walk: i => ({ armB: [43, 62 - (i % 3 === 1)], armF: [31, 62 - (i % 3 === 1)], book: [37, 60 - (i % 3 === 1)] }),
    attack: [
      { lean: -1, armB: [46, 46], armF: [28, 62], book: [27, 60], star: [47, 38], tail: 1 },
      { lean: 2, armB: [59, 53], armF: [28, 62], book: [28, 60], star: [68, 52], tail: -1, hair: 2 },
      { lean: 2, armB: [59, 55], armF: [28, 62], book: [28, 60], star: [78, 53], tail: -2, hair: 2 },
      { lean: 0, armB: [50, 59], armF: [28, 62], book: [28, 60], tail: 1 }],
    skill: [
      { by: 0, armB: [54, 42], armF: [28, 60], book: [27, 58], star: [55, 33], tail: 0 },
      { by: -1, armB: [54, 40], armF: [28, 59], book: [27, 57], star: [55, 30], tail: 2, hair: 1 },
      { by: -2, armB: [54, 38], armF: [28, 58], book: [27, 56], star: [55, 27], tail: 1, hair: 1 },
      { by: -1, armB: [54, 40], armF: [28, 59], book: [27, 57], star: [55, 30], tail: -1 }],
    hurt: { armB: [44, 58], armF: [30, 59], book: [37, 57] }, dizzy: { armB: [43, 66], armF: [31, 66], book: [37, 64] },
    win: { book: [36, 62], palm: false, eye: 'happy' },
  },
};
