// 菲莉絲：貓。橘毛、葉子髮飾。葉綠短和服、金色腰帶、紅繩和鈴鐺。
import { any, box, chain, dots, edge, every, limb, oval, poly, stamp } from './grid.js';
import { flare } from './body.js';

const PAWS = {
  rest: ['..HHH..', '.HhhhH.', '.LhfhL.', 'LfffffL', 'LftftfL', '.LLLLL.'],
  palm: ['..LLL..', '.LofoL.', 'LofffoL', 'LffoffL', 'LfoOofL', '.LLLLL.'],
  big: ['..LLLLL..', '.LfofofL.', 'LofffffoL', 'LfffffffL', 'LffoooffL', 'LfoooOofL', '.LsffffL.', '..LLLLL..'],
};

function geta(g, x, y, up) { // 白足袋加紅鼻緒，厚底木屐
  dots(g, x - 2, y - 5, ['r...r', '.r.r.'], { r: '#d8465a' });
  stamp(g, any(box(x - 3, y - 2 - up, x + 3, y - 1), box(x - 3, y - 1, x - 1, y), box(x + 1, y - 1, x + 3, y)), '#a45c3c', '#4a2430', [[(i, j) => j === y - 2 - up, '#cf8a55'], [i => i >= x + 3, '#83442f']]);
}

export const felis = {
  sleeve: { r: [2.2, 3], drop: 5, fill: '#4fae72', dark: '#35885c', line: '#1f5b4b', cuff: '#d8465a', dot: '#ffd2d8' },
  leg: { sockAt: 0.5, sock: '#ffffff', sockD: '#d8cfe0', sockLine: '#8f7c92', band: '#d8465a', shoe: geta },
  back(g, cx, y) {
    for (const d of [-1, 1]) stamp(g, any(oval(cx + d * 8, y + 9, 4.4, 3.4), poly([cx + d * 5, y + 11], [cx + d * 9, y + 10], [cx + d * 12, y + 19], [cx + d * 8, y + 18])), '#e8506a', '#7d1f3b', [[(x, yy) => (x - cx) * d < 7 || yy > y + 16, '#b8334f'], [(x, yy) => yy === y + 7, '#ff9aa2']]);
  },
  skirt(g, sx, y, sway, puff) {
    const u = flare(sx, y, { top: 6, bottom: 11 + puff, h: 14, n: 7, sway });
    stamp(g, u.f, '#fff1d8', '#a5795f', [[u.fold([0.7]), '#ecc9a8'], [(x, yy) => u.at(x, yy).u > 0.62, '#f3d9bc']]);
    const o = flare(sx, y, { top: 6, bottom: 11.5 + puff, h: 11, n: 5, sway });
    stamp(g, o.f, '#4fae72', '#1f5b4b', [[(x, yy) => o.at(x, yy).u > 0.55, '#3d9665'], [(x, yy) => o.at(x, yy).u < -0.72 && yy < y + 7, '#72c886'], [o.fold([0.5, 0.65, 0.4]), '#2f7f58'], [(x, yy) => o.low(x, yy) === 0, '#d8465a']]);
    dots(g, sx - 7 + Math.round(sway / 2), y + 3, ['.p..........', 'pyp......p..', '.p......pyp.', '....p....p..', '...pyp......', '....p.......'], { p: '#ffd2d8', y: '#ffd561' });
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 5.5, y], [cx + 5.5, y], [cx + 6, y + 13], [cx - 6, y + 13]), '#4fae72', '#1f5b4b', [[x => x > cx + 3, '#35885c']]);
    dots(g, cx - 4, y - 1, ['cc.....cc', 'rcc...ccr', '.rcc.ccr.', '..rcccr..', '...rcc...', '....rcc..', '.....rcc.'], { c: '#fff1d8', r: '#d8465a' });
    const obi = poly([cx - 6, y + 6], [cx + 6, y + 6], [cx + 6.5, y + 12.4], [cx - 6.5, y + 12.4]);
    stamp(g, obi, '#f3c95b', '#8a5226', [[x => x > cx + 3, '#d99d3c'], [(x, yy) => yy === y + 9, '#d8465a'], [(x, yy) => (yy === y + 7 || yy === y + 11) && every(3, -cx)(x), '#fff0b0']]);
    dots(g, cx - 2, y + 7, ['.LLL.', 'LywyL', 'LyyGL', 'LGLGL', '.LLL.', '.r.r.', '.r.r.'], { L: '#7a4320', y: '#ffd561', w: '#fff7d0', G: '#d98f35', r: '#d8465a' });
  },
  C: {
    hair: '#eda05a', hairM: '#d98649', hairD: '#b9623f', hairDD: '#8d4338', hairL: '#ffe2a6', hairLine: '#5d2a30',
    pink: '#ff9ea9', eyeD: '#0f5a4c', eye: '#27b07b', eyeL: '#a9f08a', pupil: '#0b2f33',
    fur: '#fff6e6', furD: '#e9cdb6', furLine: '#a07a6a', leaf: '#5fbf6a', leafL: '#b4ec86', leafLine: '#1d5a48',
  },
  wrist: { fill: '#eda05a', dark: '#d98649', line: '#5d2a30', r: [1.4, 2, 2.9], gap: [3, 5.5, 8] }, // 橘毛手腕
  behind({ g, p, b, C }) {
    // 尾巴：粗細一致，彎成 S，尾尖圓圓的。w 是尾尖往左甩幾格，越上面甩越多
    const w = p.tail;
    const tail = [[33, 65, 1.7, 0], [26, 69.5, 2, 0], [18.5, 69, 2.2, 0], [13, 63.5, 2.2, 0.2], [12.5, 57, 2.1, 0.5], [14.5, 51, 2.2, 0.9], [13, 45.5, 2.4, 1.3], [8.5, 43, 2.3, 1.6]].map(([x, y, r, k]) => [x - w * k, y + b, r]);
    const [ex, ey] = tail.at(-1), band = (i, k) => { // 虎斑只從外側包到一半
      const [[x1, y1], [x2, y2]] = [tail[i], tail[i + 1]], n = Math.hypot(x2 - x1, y2 - y1), [nx, ny] = [(y2 - y1) / n, (x1 - x2) / n], [x, y] = [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k];
      return limb(x + nx * 2.8, y + ny * 2.8, x - nx * 0.4, y - ny * 0.4, 1.15, 0.6);
    };
    const shape = chain(tail);
    stamp(g, shape, C.hair, C.hairLine, [[edge(shape, -1, 1), C.hairM], [(x, y) => x > 24 && y > 60, C.hairD], [any(band(1, 0.9), band(2, 0.9), band(3, 0.9), band(5, 0.2)), C.hairD],
      [(x, y) => Math.hypot(x - ex, y - ey) < 3.9, C.fur], [(x, y) => Math.hypot(x - ex, y - ey) < 3.9 && edge(shape, -1, 1)(x, y), C.furD]]);
  },
  hairBack({ g, sw, hx, hy, C }) { // 到肩膀，髮尾外翹
    stamp(g, poly([hx + 22, hy + 30], [hx + 48, hy + 32], [hx + 49.5, hy + 42], [hx + 49.5 - sw, hy + 46], [hx + 47 - sw, hy + 50.4], [hx + 45.5, hy + 48], [hx + 43 - sw, hy + 50.4], [hx + 40, hy + 47], [hx + 32, hy + 47], [hx + 29 - sw, hy + 52.4], [hx + 26, hy + 49], [hx + 22 - sw, hy + 52.4], [hx + 20, hy + 44]), C.hairD, C.hairLine, [[(x, y) => x > hx + 28 && y > hy + 40, C.hairDD], [(x, y) => every(5, -hx)(x) && y > hy + 40, C.hairDD]]);
  },
  ears({ g, p, hx, hy, C }) {
    const e = p.ear;
    // 貓耳：矮、底寬、往兩側開，裡面有粉色耳廓和一撮毛。m 把同一組座標左右翻過去
    const ear = m => {
      const at = (x, y, k = 1) => [hx + (m ? 70.6 - x + e * k : x - e * k), hy + y + e * k];
      const f = poly(at(21.5, 33, 0), at(18.8, 25, 0.4), at(18.3, 17.5), at(19.3, 15.6), at(21.2, 15.6), at(27, 19, 0.6), at(33.5, 24, 0));
      stamp(g, f, C.hair, C.hairLine, [
        [poly(at(23, 31, 0), at(20.5, 24, 0.4), at(20.2, 19), at(21.5, 18.4), at(26, 21, 0.6), at(31, 25, 0)), C.pink], [poly(at(20.5, 24, 0.4), at(20.2, 19), at(21.5, 18.4), at(26, 21, 0.6), at(22.5, 21.6)), '#e8788c'],
        [poly(at(22, 32, 0), at(21.8, 23.4, 0.4), at(23.4, 25, 0.3), at(24.2, 21, 0.4), at(25.8, 23, 0.3), at(27.6, 20.6, 0.2), at(28.6, 22.6, 0.2), at(33, 26, 0)), C.fur], [(x, y) => y <= hy + 16.5 + e, C.hairD]]);
    };
    ear(false);
    ear(true);
  },
  hair({ g, sw, hx, hy, C }) {
    // 前面的頭髮：兩側鼓起再收，髮尾分成幾束
    stamp(g, poly([hx + 20, hy + 41], [hx + 20, hy + 34], [hx + 22, hy + 28], [hx + 27, hy + 23.4], [hx + 35, hy + 21.4], [hx + 41.5, hy + 22.6], [hx + 46, hy + 25.5], [hx + 49, hy + 30], [hx + 50.5, hy + 36], [hx + 50.5, hy + 42], [hx + 47 - sw, hy + 48.4], [hx + 44.5, hy + 45], [hx + 44.5, hy + 42], [hx + 45.5, hy + 41], [hx + 45.5, hy + 37],
      [hx + 44, hy + 34.4], [hx + 42.5, hy + 30], [hx + 40.5, hy + 30], [hx + 39, hy + 34.4], [hx + 36, hy + 35.4], [hx + 33.5, hy + 30], [hx + 31, hy + 30], [hx + 29.5, hy + 34.4], [hx + 28, hy + 36.4], [hx + 28, hy + 41.5], [hx + 29.5, hy + 42.5], [hx + 29.5, hy + 45], [hx + 27 - sw, hy + 49.4], [hx + 24.5, hy + 44], [hx + 22.5 - sw, hy + 50.4], [hx + 21, hy + 44], [hx + 19 - sw, hy + 47.4]), C.hair, C.hairLine, [
      [(x, y) => x <= hx + 22 || x >= hx + 49 || (x < hx + 28 && y >= hy + 38 + [0, 2, 4, 3, 1][(x - hx + 50) % 5]), C.hairM],
      [(x, y) => (x === hx + 23 && y > hy + 33) || (x === hx + 26 && y > hy + 28 && y < hy + 41) || (x === hx + 38 && y > hy + 30) || (x === hx + 47 && y > hy + 32 && y < hy + 46) , C.hairD]]);
  },
  crown({ g, hx, hy, C }) {
    dots(g, hx + 25, hy + 25, ['..............hh....', '..........hh.hhhh...', '....hhh..hhh........', '..hhhh...h..........', '.hh.................'], { h: C.hairL });
    dots(g, hx + 32, hy + 13, ['...LLL..', '..LhhhL.', '.LhhLLhL', '.LhL..L.', '.LhhL...', '..LhhL..', '..LhhL..', '..hhhh..', '..hhhh..'], { L: C.hairLine, h: C.hair });
    // 葉子和小花
    dots(g, hx + 43, hy + 27, ['.....LLL.', '...LLlGL.', '..LlGGL..', '.wwLGLLL.', 'wwgwwGGGL', '.wwwLGGL.', '..w..LL..'], { L: C.leafLine, l: C.leafL, G: C.leaf, w: C.white, g: '#ffd561' });
  },
  // 貓掌：平常小小的只露出袖口；palm 是舉手露肉球，big 是出拳那隻放大
  hand({ g, C }, [x, y], how) {
    const rows = PAWS[how];
    dots(g, x - (rows[0].length >> 1), y - (rows.length >> 1), rows, { H: C.hairLine, h: C.hair, L: C.furLine, f: C.fur, s: C.furD, t: '#c9a48f', o: C.pink, O: '#f0788a' });
    return true;
  },
};
