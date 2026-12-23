// 佩菈歌：人魚歌姬。淡藍漸層長髮、珍珠、魚鰭耳，尾巴的鱗片會發光，坐在自己的水花上
import { any, chain, dots, every, limb, oval, poly, stamp } from './grid.js';
import { flare } from './body.js';

const F = { f: '#45c7c4', d: '#2a94b0', dd: '#256d9c', l: '#a8f5e0', line: '#17506e' }; // 尾巴、鰭
const W = { f: '#ffffff', d: '#cfe2f6', line: '#7396c4' }; // 白紗
const A = { f: '#7cc6f5', d: '#4f97de', l: '#c9efff', line: '#2a5a9e' }; // 海藍
const P0 = { f: '#fffaf2', d: '#e8cfd8', line: '#a98aa6' }; // 珍珠
const S = { f: '#ff9db0', d: '#e06c8c', l: '#ffd6dc', line: '#8f3558' }; // 貝殼

export const pelagos = {
  C: { hair: '#a5e2fb', hairM: '#7ccaf4', hairD: '#5299e2', hairDD: '#5a6cd4', hairL: '#f2ffff', hairLine: '#264c92', eyeD: '#1b519e', eye: '#3aaaea', eyeL: '#b4fff2', pupil: '#112a5c', lip: '#e0607c' },
  rest: { legB: [40, 85, 0], legF: [32, 86, 0] },
  eyes: { open: ['', '..LLL......LLL...', '.LhPe......hPeL..', 'L.ePE......EPe.L.', '..EPE......EPE...', '..lll......lll...'] },
  mouth: { open: ['oRo', 'oRo'] },
  sleeve: { r: [2.6, 3.7], fill: W.f, dark: W.d, line: W.line, cuff: A.f, short: 0.5 },
  behind({ g, p, b, sx }) { // 魚尾：從腰往下，往後捲起來，尾鰭朝上
    const w = p.tail * 0.7, t = (x, y, k) => [x - w * k, y + b];
    const fin = (pts, d) => { const f = poly(...pts); stamp(g, f, F.f, F.line, [[(x, y) => !f(x + 2, y + 2), F.d], [(x, y) => every(3, d)(x * 0.8 + y) && f(x, y - 2), F.l]]); };
    fin([t(20, 81, 0.6), t(14, 74, 0.9), t(11, 65, 1.3), t(5, 58, 1.7), t(4, 67, 1.4), t(7, 75, 1), t(12, 82, 0.7)], 0);
    fin([t(20, 80, 0.6), t(12, 78, 0.9), t(4, 78, 1.3), t(-4, 75, 1.7), t(-1, 82, 1.5), t(6, 86, 1.1), t(16, 85, 0.7)], 1);
    const f = chain([[sx, 60 + b, 7], [sx + 1, 67 + b, 7.2], [sx, 74 + b, 6.2], [sx - 5, 79.5 + b, 4.8], [sx - 12, 81.5 + b * 0.6, 3.4], [...t(18, 80, 0.5), 2.2]]);
    stamp(g, f, F.f, F.line, [[(x, y) => !f(x + 3, y + 1), F.d], [(x, y) => !f(x + 1.5, y + 1), F.dd], [(x, y) => !f(x - 2, y - 1) && y < 78 + b, F.l],
      [(x, y) => Math.round(y - b) % 4 === 1 && Math.round(x + (Math.round(y - b) % 8 === 1 ? 0 : 2) + 40) % 4 === 0 && f(x + 2, y) && f(x - 2, y), '#e2fff2'], [(x, y) => Math.round(y - b) % 4 === 2 && Math.round(x + (Math.round(y - b) % 8 === 2 ? 0 : 2) + 40) % 4 !== 2 && f(x + 2, y) && f(x - 2, y), F.d]]);
  },
  hairBack({ g, C, P, hx, hy }) { // 到腰的長髮，髮尾變紫
    const f = P([21, 28], [50, 28], [53, 38], [54, 48, 0.5], [57, 57, 1], [61, 62, 1.6], [55, 63, 1.5], [54, 68, 1.8], [49, 62, 1.2], [45, 57, 0.5], [28, 57, 0.5], [24, 62, 1.2], [18, 68, 1.8], [17, 63, 1.5], [11, 62, 1.6], [15, 57, 1], [18, 48, 0.5], [18, 38]);
    stamp(g, f, C.hairM, C.hairLine, [[(x, y) => y > hy + 46, C.hairD], [(x, y) => y > hy + 55 + (Math.round(x) % 3), '#8d86ea'], [(x, y) => Math.abs(x - hx - 36) < 9 && y > hy + 42, C.hairDD], [(x, y) => !f(x - 2, y) && y < hy + 54, C.hair]]);
  },
  skirt(g, sx, y, sway, puff) { // 短短一圈白紗，蓋住魚尾上緣
    const u = flare(sx, y, { top: 6, bottom: 11 + puff, h: 8, n: 6, sway });
    stamp(g, u.f, W.f, W.line, [[(x, yy) => u.at(x, yy).u > 0.6, W.d], [u.fold([0.4, 0.55]), W.d], [(x, yy) => u.low(x, yy) === 0, A.l]]);
    const o = flare(sx, y, { top: 6, bottom: 9.5 + puff, h: 4.5, n: 4, sway });
    stamp(g, o.f, A.f, A.line, [[(x, yy) => o.at(x, yy).u > 0.5, A.d], [(x, yy) => o.at(x, yy).u < -0.6, A.l]]);
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 5, y], [cx + 5, y], [cx + 5.5, y + 13], [cx - 5.5, y + 13]), W.f, W.line, [[x => x > cx + 3, W.d], [(x, yy) => yy > y + 10, A.f], [(x, yy) => yy > y + 10 && x > cx + 3, A.d]]);
    dots(g, cx - 3, y + 8, ['w.w.w.w'], { w: A.f });
  },
  over(g, cx, y) { // 海藍水手披肩、貝殼、珍珠項鍊
    const f = poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 9, y + 3], [cx + 10, y + 7], [cx + 4, y + 6], [cx, y + 8], [cx - 4, y + 6], [cx - 10, y + 7], [cx - 9, y + 3]);
    stamp(g, f, A.f, A.line, [[x => x > cx + 5, A.d], [(x, yy) => x < cx - 5 && yy < y + 4, A.l], [(x, yy) => !f(x, yy + 1), W.f]]);
    dots(g, cx - 5, y, ['w.........w', '.w.......w.', '..w.w.w.w..'], { w: P0.f });
    dots(g, cx - 3, y + 3, ['..LLL..', '.LsSsL.', 'LsSsSsL', 'LSsSsSL', '.LsSsL.', '..LLL..'], { L: S.line, s: S.f, S: S.l });
  },
  ears({ g, P, p, hx, hy }) { // 魚鰭耳
    const e = p.ear;
    for (const m of [0, 1]) {
      const q = (x, y) => [m ? 71.5 - x : x, y];
      const f = P(q(25, 42), q(16, 43 + e * 0.5), q(17, 39 + e * 0.5), q(9.5, 38 + e), q(15, 34.5 + e), q(9, 28.5 + e * 1.5), q(18, 30 + e * 0.5), q(25, 33));
      const v = x => (m ? 71.5 - (x - hx) : x - hx);
      stamp(g, f, F.f, F.line, [[(x, y) => y > hy + 38, F.d], [(x, y) => v(x) < 24 && [31.5, 36, 41].some(k => Math.abs(y - hy - k - (24 - v(x)) * (k < 33 ? -0.1 : 0.05)) < 0.55), F.l]]);
    }
  },
  hair({ g, C, hx, hy, P, D }) { // 圓瀏海、長鬢髮
    stamp(g, P([20, 42], [20, 34], [22, 27.5], [27, 23.4], [35.5, 21.4], [44, 23.4], [49.5, 27.5], [51, 34], [51, 42], [51.5, 50, 0.6], [49, 56, 1.2], [46.5, 51, 0.8], [44.5, 46], [44.5, 42], [45.5, 41], [45.5, 37], [44.5, 34], [42.5, 35.4], [40, 32.5], [38, 35.4], [35.5, 36.4], [33, 35.4], [31, 32.5], [29.5, 36], [28, 36.5], [28, 42], [29, 46], [27.5, 51, 0.8], [25, 56, 1.2], [22, 50, 0.6]), C.hair, C.hairLine, [
      [(x, y) => x <= hx + 22 || x >= hx + 49 || y > hy + 45, C.hairM], [(x, y) => y > hy + 50, C.hairD],
      [(x, y) => (x === hx + 25 && y > hy + 32) || (x === hx + 47 && y > hy + 32) || (x === hx + 36 && y > hy + 30 && y < hy + 36) || (x === hx + 32 && y > hy + 28 && y < hy + 33) || (x === hx + 40 && y > hy + 28 && y < hy + 33), C.hairD]]);
    D(25, 27, ['..........hhhhhh..', '...hhh..hhhhh.....', '.hhhh.............'], { h: C.hairL });
  },
  crown({ D }) { // 珍珠髮帶、貝殼
    for (const [x, y] of [[26, 23], [30, 21], [34, 20], [38, 20], [42, 21], [46, 23]]) D(x - 1, y - 1, ['.LL.', 'LwwL', 'LwdL', '.LL.'], { L: P0.line, w: P0.f, d: P0.d });
    D(17, 21, ['...LLL...', '.LLsSsLL.', 'LsSsSsSsL', 'LsSsSsSsL', '.LsSsSsL.', '..LsSsL..', '...LwL...', '....L....'], { L: S.line, s: S.f, S: S.l, w: P0.f });
  },
  hold({ g, p }) { // 水球
    if (!p.water) return;
    const [x, y, r] = p.water, f = oval(x, y, r);
    stamp(g, f, '#8fdcff', '#3a7cc4', [[(i, j) => Math.hypot(i - x + 1, j - y + 1) > r - 1, '#5fb4f2'], [(i, j) => Math.hypot(i - x + r * 0.4, j - y + r * 0.4) < r * 0.3, '#ffffff']]);
    for (const [i, j] of [[r + 2, -3], [-r - 2, 2], [3, -r - 3]]) dots(g, Math.round(x + i), Math.round(y + j), ['bb', 'bb'], { b: '#c9f2ff' });
  },
  floor({ g, b, p }) { // 腳下的水花
    const w = p.tail;
    dots(g, 14 - w, 85, ['..www...............www.........wwww..', 'wwaaawww..wwwww..wwwaaawww..wwwwaaaaww', '.aaAAaaawwwaaaawwwaaaAAAaawwwaaaaAAaa.', '....AAaaaaaAAaaaaaAA....AAaaaaAAAA....'], { w: '#ffffff', a: '#a4e2ff', A: '#5fb0ec' });
  },
  moves: {
    walk: i => ({ by: -[0, 1, 2, 2, 1, 0][i], tail: [0, 1, 2, 3, 2, 1][i], hair: [1, 1, 2, 2, 1, 1][i] }),
    attack: [
      { lean: -1, armB: [47, 52], armF: [24, 58], water: [50, 46, 4], tail: -1 },
      { lean: 2, armB: [59, 53], armF: [23, 58], palm: true, water: [70, 52, 6], tail: 3, hair: 2 },
      { lean: 2, armB: [59, 54], armF: [23, 58], palm: true, water: [80, 53, 6.5], tail: 2, hair: 2 },
      { lean: 0, armB: [52, 58], armF: [23, 60], tail: 1 }].map(f => ({ ...f, eye: 'open' })),
    skill: [
      { by: -1, armB: [54, 48], armF: [18, 48], palm: true, tail: 1 },
      { by: -2, armB: [55, 45], armF: [17, 45], palm: true, tail: 2, hair: 1 },
      { by: -2, armB: [55, 44], armF: [17, 44], palm: true, tail: 3, hair: 1 },
      { by: -1, armB: [54, 46], armF: [18, 46], palm: true, tail: 1 }].map(f => ({ ...f, eye: 'shut' })),
  },
};
