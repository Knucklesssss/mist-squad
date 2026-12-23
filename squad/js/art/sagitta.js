// 薩吉塔：精靈弓手。長尖耳、深綠高馬尾、皮背心和斗篷，拿枝條做的長弓
import { any, box, chain, dots, every, limb, poly, stamp } from './grid.js';
import { flare, shoe } from './body.js';

const L = { f: '#a5683e', d: '#7f4a30', l: '#cf9560', line: '#43241c' }; // 皮革
const K = { f: '#2f7d55', d: '#22604a', l: '#58a86f', line: '#123a34' }; // 斗篷
const T = { f: '#fff0d6', d: '#e2c4a2', line: '#92694f' }; // 麻布
const G = { f: '#f3c95b', d: '#c98a35', line: '#6b3f1c' };

export const sagitta = {
  C: { hair: '#35946a', hairM: '#277755', hairD: '#195642', hairDD: '#103f36', hairL: '#a4ecb0', hairLine: '#0d2f2e', eyeD: '#80430f', eye: '#e8a22e', eyeL: '#ffee9c', pupil: '#3d1d0a', lip: '#c9606a' },
  rest: { armB: [52, 59] },
  eyes: { open: ['', '.LLLL......LLLL..', 'L.hPe......hPe.L.', '.wePE......EPew..', '..EEE......EEE...', '..lll......lll...'], angry: ['', 'LLLLL......LLLLL.', '..hPe......hPe...', '.wePE......EPew..', '..EEE......EEE...', '..lll......lll...'] },
  mouth: { open: ['.o.'] },
  wrist: { fill: L.f, dark: L.d, line: L.line, r: [1.5, 1.7, 1.7], gap: [4, 4.5, 5] }, // 護腕
  sleeve: { r: [2.2, 3], fill: T.f, dark: T.d, line: T.line, cuff: T.d },
  leg: { sockAt: 0.2, sock: '#5b6b4a', sockD: '#445239', sockLine: '#26301f', band: '#7f915f', shoe: shoe(8, { fill: L.f, dark: L.d, light: L.l, sole: L.line, line: L.line }, (g, x, y) => dots(g, x - 2, y - 8, ['lllll', '.....', '.....', 'gyggg'], { l: L.l, g: L.line, y: G.f })) },
  hairBack({ g, C, P, hx, hy, p }) { // 高馬尾，慢半拍甩
    stamp(g, P([22, 30], [49, 30], [49, 43], [45, 47], [26, 47], [22, 43]), C.hairD, C.hairLine);
    const w = p.tail * 0.7, q = (x, y, k = 0) => [x - w * k, y];
    const f = P(q(33, 23), q(30, 15), q(23, 10.5), q(14, 11), q(7.5, 17, 0.2), q(4.5, 27, 0.5), q(5, 38, 0.8), q(2, 48, 1.2), q(-1, 54, 1.6), q(6, 52.5, 1.4), q(7, 60, 1.6), q(12.5, 52, 1.2), q(14.5, 42, 0.8), q(15, 32, 0.5), q(18, 25, 0.2), q(25, 24));
    stamp(g, f, C.hair, C.hairLine, [[(x, y) => !f(x + 3, y), C.hairM], [(x, y) => y > hy + 46, C.hairM], [(x, y) => Math.abs(x - hx - 9.5 + w * (y - hy - 15) * 0.03) < 0.6 && y > hy + 20 && y < hy + 50, C.hairD], [(x, y) => Math.abs(x - hx - 12.5 + w * (y - hy - 15) * 0.03) < 0.6 && y > hy + 26 && y < hy + 44, C.hairD], [(x, y) => Math.abs(y - hy - 15 + (x - hx - 15) * 0.35) < 1.2 && x > hx + 10 && x < hx + 23, C.hairL]]);
  },
  back(g, cx, y, { p }) { // 斗篷、箭筒
    const w = p.hair;
    const f = poly([cx - 7, y + 1], [cx + 7, y + 1], [cx + 12 - w, y + 16], [cx + 13 - w * 1.5, y + 24], [cx + 6 - w, y + 22], [cx - 3 - w, y + 25], [cx - 9 - w, y + 22], [cx - 14 - w * 1.5, y + 24], [cx - 12 - w, y + 14]);
    stamp(g, f, K.d, K.line, [[(x, yy) => every(6, -cx)(x) && yy > y + 14, K.line]]);
    stamp(g, limb(cx - 13, y + 25, cx - 14, y + 14, 2.4, 2.9), L.f, L.line, [[x => x > cx - 13, L.d], [(x, yy) => yy < y + 14, L.l]]);
    dots(g, cx - 17, y + 6, ['w.r.w', 'w.r.w', 'wwrrw', '.w.r.', '.b.b.'], { w: '#ffffff', r: '#ff8f7a', b: L.line });
  },
  skirt(g, sx, y, sway, puff) { // 奶油襯裙、兩片葉子形的外襬
    const u = flare(sx, y, { top: 6, bottom: 10.5 + puff, h: 11.5, n: 6, sway });
    stamp(g, u.f, T.f, T.line, [[(x, yy) => u.at(x, yy).u > 0.6, T.d], [u.fold([0.5, 0.65]), T.d]]);
    const o = flare(sx, y, { top: 6.5, bottom: 11.5 + puff, h: 10, n: 4, sway, wave: 0 });
    const f = Object.assign((x, yy) => { const a = o.at(x, yy); return o.f(x, yy) && a.t < 0.7 + 0.42 * (1 - Math.abs(a.d / a.wide - 0.5) * 2) && Math.abs(a.u) > a.t * 0.12; }, { b: o.f.b });
    stamp(g, f, '#5b9a55', K.line, [[(x, yy) => o.at(x, yy).u > 0.5, '#467f49'], [(x, yy) => { const a = o.at(x, yy); return Math.abs(a.d - a.wide / 2) < 0.6 && a.t > 0.25; }, '#a6d57c'], [(x, yy) => o.at(x, yy).u < -0.7 && yy < y + 6, '#7cb868']]);
  },
  top(g, cx, y) { // 麻布衣、皮背心、腰帶
    stamp(g, poly([cx - 5, y], [cx + 5, y], [cx + 5.5, y + 13], [cx - 5.5, y + 13]), T.f, T.line, [[x => x > cx + 3, T.d]]);
    stamp(g, poly([cx - 5.5, y + 4], [cx - 2, y + 4], [cx, y + 8], [cx + 2, y + 4], [cx + 5.5, y + 4], [cx + 6, y + 13], [cx - 6, y + 13]), L.f, L.line, [[x => x > cx + 3, L.d], [(x, yy) => x < cx - 3 && yy < y + 9, L.l], [(x, yy) => x === cx && every(2, y)(yy), T.f]]);
    dots(g, cx - 7, y + 11, ['kkkkkkkkkkkkkkk', 'kddddLLLLLddddk', 'kkkkkLyyyLkkkkk'], { k: L.line, d: L.d, L: G.line, y: G.f });
  },
  over(g, cx, y) { // 兜帽領、葉子扣
    const f = poly([cx - 6, y - 1], [cx + 6, y - 1], [cx + 10, y + 3], [cx + 9, y + 6.4], [cx + 4, y + 5], [cx, y + 7.4], [cx - 4, y + 5], [cx - 9, y + 6.4], [cx - 10, y + 3]);
    stamp(g, f, K.f, K.line, [[x => x > cx + 5, K.d], [(x, yy) => x < cx - 5 && yy < y + 4, K.l], [(x, yy) => !f(x, yy + 1), G.f]]);
    dots(g, cx - 3, y + 1, ['.LL.LL.', 'LlgLglL', 'LgyyygL', '.LgygL.', '..LgL..', '...L...'], { L: K.line, l: '#b9ec8c', g: '#6fc06a', y: G.f });
  },
  ears({ g, C, P, hx, hy, p }) { // 長尖耳
    const e = p.ear;
    stamp(g, P([26, 41], [18, 39], [8, 33 + e * 1.5], [6.5, 31 + e * 2], [17, 32.5 + e * 0.5], [26, 34]), C.skin, C.skinLine, [[P([25, 39.5], [18, 37.4], [11, 33.5 + e * 1.5], [18, 34.5 + e * 0.5], [25, 36]), '#ffb4a4'], [(x, y) => y > hy + 39, C.skinD]]);
    stamp(g, P([46, 34], [54, 32.5 + e * 0.5], [64, 31 + e * 2], [62.5, 33 + e * 1.5], [53.5, 39], [46, 41]), C.skin, C.skinLine, [[P([47, 36], [53.5, 34.5 + e * 0.5], [60, 33.5 + e * 1.5], [53.5, 37.4], [47, 39.5]), '#ff9c90'], [(x, y) => y > hy + 38.5, C.skinD]]);
  },
  hair({ g, C, hx, hy, P, D }) { // 往右撥的瀏海、兩側長鬢
    stamp(g, P([21, 43], [20.5, 35], [22, 28], [27, 23.4], [35, 21.4], [43, 22.6], [48, 27], [50, 33], [50, 43], [49, 53, 1.2], [46.5, 57, 1.5], [45, 50, 0.8], [44.5, 42.5], [45.5, 41], [45.5, 37], [44.5, 33], [43, 36], [40, 31.5], [37, 35.4], [35.5, 32], [32, 37], [31, 33], [29, 37], [28, 38], [28, 42], [28.5, 48, 0.8], [26.5, 55, 1.5], [24, 50, 1.2], [22, 47]), C.hair, C.hairLine, [
      [(x, y) => x <= hx + 23 || x >= hx + 48 || (y > hy + 44), C.hairM],
      [(x, y) => (x === hx + 25 && y > hy + 29) || (x === hx + 30 && y > hy + 27 && y < hy + 34) || (x === hx + 38 && y > hy + 28 && y < hy + 34) || (x === hx + 47 && y > hy + 30), C.hairD]]);
    D(25, 25, ['.............hhh...', '.....hh..hh.hhhh...', '...hhhh..hhh.......', '..hh...............'], { h: C.hairL });
  },
  crown({ D }) { // 髮帶和葉子
    D(27, 15, ['.LLLL.', 'LyyyyL', 'LgyygL', '.LLLL.'], { L: G.line, y: G.f, g: G.d });
    D(17, 23, ['.LLL....', 'LlggL...', 'LgglgLL.', '.LggLglL', '..LLLggL', '....LLL.'], { L: K.line, l: '#b9ec8c', g: '#6fc06a' });
  },
  hold({ g, p }) { // 弓：nock 是拉弦的位置，有箭才畫箭
    const [x, y] = p.armB.map(Math.round), n = p.nock ?? [x - 5, y], bend = p.nock ? 2 : 0;
    const arc = [[x - 5 - bend, y - 25 + bend, 0.9], [x - 1 - bend / 2, y - 20 + bend, 1.2], [x + 2, y - 10, 1.5], [x + 1, y, 1.7], [x + 2, y + 10, 1.5], [x - 1 - bend / 2, y + 20 - bend, 1.2], [x - 5 - bend, y + 25 - bend, 0.9]];
    for (const [a, c] of [[arc[0], n], [arc[6], n]]) stamp(g, limb(a[0], a[1], c[0], c[1], 0.55), '#fff6da', null);
    if (p.arrow) {
      stamp(g, limb(n[0], n[1], x + 13, y, 0.5), '#e2b978', L.line);
      dots(g, x + 12, y - 2, ['L..', 'LL.', 'wwL', 'LL.', 'L..'], { L: L.line, w: '#e8f4ff' });
    }
    stamp(g, chain(arc), L.f, L.line, [[i => i < x + 1, L.l], [(i, j) => Math.abs(j - y) < 3, L.d]]);
    dots(g, x + 2, y - 18, ['.LL..', 'LglL.', '.LggL', '..LL.'], { L: K.line, l: '#b9ec8c', g: '#6fc06a' });
    dots(g, x + 2, y + 13, ['..LL.', '.LlgL', 'LggL.', '.LL..'], { L: K.line, l: '#b9ec8c', g: '#6fc06a' });
  },
  moves: {
    attack: [
      { lean: 1, armB: [57, 55], armF: [44, 55], nock: [44, 55], arrow: 1, tail: 0 },
      { lean: 0, armB: [58, 55], armF: [38, 55], nock: [38, 55], arrow: 1, tail: 1 },
      { lean: -1, armB: [58, 55], armF: [30, 53], tail: 3, hair: 2 },
      { lean: 0, armB: [55, 57], armF: [27, 57], tail: 2, hair: 1 }],
    skill: [
      { lean: 0, armB: [58, 53], armF: [39, 54], nock: [39, 54], arrow: 1, tail: 1 },
      { lean: -1, armB: [58, 53], armF: [31, 52], tail: 3, hair: 2 },
      { lean: 0, armB: [58, 57], armF: [39, 57], nock: [39, 57], arrow: 1, tail: 2 },
      { lean: -1, armB: [58, 57], armF: [31, 55], tail: 3, hair: 2 }],
    dizzy: { armB: [49, 60] }, win: { palm: false },
  },
};
