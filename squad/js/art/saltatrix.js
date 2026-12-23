// 莎塔翠：沙漠舞孃。小麥色皮膚、紅金色長捲髮、額飾，拿一條長紗跳舞，腳踝掛鈴鐺
import { any, chain, dots, every, oval, poly, stamp } from './grid.js';
import { block, flare } from './body.js';

const G = { f: '#ffd257', d: '#dd9330', l: '#fff3b0', line: '#7d3f1c' }; // 金
const R = { f: '#ee5a58', d: '#c23c50', l: '#ff8f7c', line: '#6e1c36' }; // 珊瑚紅
const V = { f: '#ffd9cb', d: '#f5aea2', l: '#fff3ea', line: '#c06a68' }; // 薄紗
const T = { f: '#37b7ae', d: '#23878c', l: '#8fe8d4', line: '#17505c' }; // 藍綠

export const saltatrix = {
  C: { skin: '#eab183', skinD: '#c98659', skinLine: '#7c412a', chin: '#71341f', blush: '#ee7f68', lip: '#c94452', mouth: '#ff9d8c', hair: '#f5733c', hairM: '#e25632', hairD: '#b63a30', hairDD: '#8c2934', hairL: '#ffd68e', hairLine: '#601a28', eyeD: '#8f1f50', eye: '#ec4c80', eyeL: '#ffc2b6', pupil: '#430d2a' },
  eyes: { open: ['', 'L.LLL......LLL.L.', 'LLhPe......hPeLL.', '.wePE......EPew..', '.wEPE......EPEw..', '..lll......lll...'] },
  sleeve: { r: [1.9, 4], fill: V.f, dark: V.d, line: V.line, cuff: G.f, short: 1 },
  leg: {
    sockAt: 1, sock: null,
    shoe(g, x, y, up) { // 金色涼鞋、腳踝鈴鐺
      stamp(g, block(x, y, up, 4), '#eab183', '#7c412a', [[i => i >= x + 2, '#c98659'], [(i, j) => j >= y - (i > x + 2 ? up : 0), G.d], [(i, j) => j === y - 2 - up, G.f]]);
      dots(g, x - 3, y - 6, ['LyLyLyL', 'LlLyLdL', '.L.L.L.'], { L: G.line, y: G.f, l: G.l, d: G.d });
    },
  },
  behind({ g, p }) { // 長紗：從兩手往外飄。veil 是另外指定的路線
    const w = p.tail, [bx, by] = p.armB, [fx, fy] = p.armF;
    const paths = p.veil ?? [[[fx, fy], [fx - 9, fy + 9], [fx - 15 - w, fy + 1], [fx - 13 - w * 1.5, fy - 11], [fx - 19 - w * 2, fy - 19]], [[bx, by], [bx + 9, by + 10], [bx + 15 + w * 0.5, by + 2], [bx + 13 + w, by - 9], [bx + 18 + w, by - 17]]];
    for (const path of paths) { // 緞帶：沿路線平滑走，寬窄交替，翻面的地方換深色
      const n = path.length - 1, pt = u => {
        const i = Math.min(n - 1, Math.floor(u)), t = u - i, q = k => path[Math.max(0, Math.min(n, k))];
        return [0, 1].map(a => { const [p0, p1, p2, p3] = [q(i - 1)[a], q(i)[a], q(i + 1)[a], q(i + 2)[a]]; return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); });
      };
      const wide = u => 0.7 + 1.5 * Math.abs(Math.cos(u * 1.9 + 0.9)) * (u > n - 0.5 ? 0.6 : 1), us = Array.from({ length: n * 6 + 1 }, (_, i) => i / 6);
      const f = chain(us.map(u => [...pt(u), wide(u)])), back = any(...us.filter(u => Math.cos(u * 1.9 + 0.9) < 0).map(u => oval(...pt(u), wide(u) + 0.6)));
      stamp(g, f, V.f, V.line, [[(x, y) => !f(x - 1, y - 1), V.l], [(x, y) => !f(x + 1, y + 1), G.f], [back, V.d], [(x, y) => back(x, y) && !f(x + 1, y + 1), G.d]]);
    }
  },
  hairBack({ g, C, P, hx, hy }) { // 到腰的長捲髮
    const f = P([22, 27], [49, 27], [53, 35], [54.5, 43], [53, 49], [56, 56, 0.8], [60, 60, 1.5], [57, 65, 1.8], [52, 64, 1.5], [50, 69, 2], [46, 64, 1.2], [42, 60, 0.5], [30, 60, 0.5], [26, 64, 1.2], [22, 69, 2], [20, 64, 1.5], [15, 65, 1.8], [12, 60, 1.5], [16, 56, 0.8], [18.5, 49], [17, 43], [18.5, 35]);
    stamp(g, f, C.hairM, C.hairLine, [[(x, y) => y > hy + 45 && Math.abs(x - hx - 36) < 9, C.hairDD], [(x, y) => Math.abs(((x - hx + Math.sin((y - hy) / 4) * 1.5 + 100) % 5) - 2) < 0.5 && y > hy + 38, C.hairD], [(x, y) => !f(x - 2, y) && y < hy + 58, C.hair], [(x, y) => !f(x + 2, y), C.hairD]]);
  },
  skirt(g, sx, y, sway, puff, { b }) { // 三層紗裙
    for (const [bottom, h, n, c, wave] of [[13, 15, 8, V, 1], [12.5, 11, 6, { f: '#ff9a86', d: '#e6756c', l: '#ffc0a8', line: '#a03d4a' }, 1], [11, 7, 5, R, 1]]) {
      const u = flare(sx, y, { top: 6, bottom: bottom + puff, h, n, sway, wave });
      stamp(g, u.f, c.f, c.line, [[(x, yy) => u.at(x, yy).u > 0.58, c.d], [(x, yy) => u.at(x, yy).u < -0.72, c.l], [u.fold([0.55, 0.7]), c.d], [(x, yy) => u.low(x, yy) === 0, c === V ? G.f : c.l]]);
    }
    // 藍綠腰巾、金幣腰鏈
    const s = poly([sx - 7, y - 1], [sx + 7, y - 1], [sx + 8, y + 2.4], [sx - 8, y + 2.4]);
    stamp(g, any(s, poly([sx + 4, y + 1], [sx + 8, y + 1], [sx + 10 + sway, y + 9], [sx + 6 + sway, y + 11])), T.f, T.line, [[x => x > sx + 5, T.d], [(x, yy) => yy === y - 1, T.l]]);
    for (let i = -6; i <= 3; i += 3) dots(g, sx + i, y + 3 + (Math.abs(i) < 4 ? 1 : 0), ['LyL', 'LdL', '.L.'], { L: G.line, y: G.f, d: G.d });
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 5, y], [cx + 5, y], [cx + 5.5, y + 13], [cx - 5.5, y + 13]), R.f, R.line, [[x => x > cx + 3, R.d], [(x, yy) => x < cx - 3 && yy < y + 8, R.l], [(x, yy) => yy === y + 7, G.f]]);
    dots(g, cx - 1, y + 9, ['.y.', 'y.y', '.y.'], { y: G.f });
  },
  over(g, cx, y) { // 金色大領片、紅寶石
    const f = poly([cx - 5, y - 0.4], [cx + 5, y - 0.4], [cx + 7.5, y + 2], [cx + 6, y + 5], [cx, y + 7], [cx - 6, y + 5], [cx - 7.5, y + 2]);
    stamp(g, f, G.f, G.line, [[x => x > cx + 3, G.d], [(x, yy) => yy < y + 1.5, G.l], [(x, yy) => !f(x, yy + 1) && every(2)(x), T.f]]);
    dots(g, cx - 1, y + 2, ['rrr', 'hrR', '.R.'], { r: '#ff5a78', h: '#ffd0d8', R: '#b8284e' });
  },
  hair({ g, C, hx, hy, P, D }) { // 中分，兩側大捲
    const f = P([19.5, 44], [19, 35], [21.5, 28], [27, 23.4], [35.5, 21.4], [44, 23.4], [49.5, 28], [52, 35], [51.5, 44], [53, 49, 0.5], [51, 54, 1], [47, 55, 1], [45, 50, 0.5], [46.5, 46], [44.5, 42.5], [45.5, 41], [45.5, 36], [43, 33], [40, 30], [36.5, 28], [33, 30], [30, 33], [28, 36.5], [28, 42], [29.5, 45], [28, 50, 0.5], [29, 53, 0.8], [25, 55.5, 1], [20.5, 54, 1], [18.5, 49, 0.5]);
    stamp(g, f, C.hair, C.hairLine, [
      [(x, y) => x <= hx + 22 || x >= hx + 49 || y > hy + 48, C.hairM],
      [(x, y) => (Math.abs(x - hx - 25 - Math.sin((y - hy) / 3.5)) < 0.5 && y > hy + 30) || (Math.abs(x - hx - 47 - Math.sin((y - hy) / 3.5)) < 0.5 && y > hy + 30) || (Math.abs(x - hx - 36) < 0.5 && y < hy + 29) || (Math.abs(x - hx - 30 + (y - hy - 25) * 0.5) < 0.5 && y < hy + 33) || (Math.abs(x - hx - 42 - (y - hy - 25) * 0.5) < 0.5 && y < hy + 33), C.hairD]]);
    D(23, 25, ['........hhhh....hhhh.....', '.....hhhhh.......hhhh....', '...hhh..............hh...'], { h: C.hairL });
  },
  crown({ D }) { // 額鍊、紅寶石、太陽花
    D(26, 29, ['..................', '...ddyyy....yyydd.', '.dd.....yyyy.....d', 'd.......LLLL......'], { y: G.f, d: G.d, L: G.line });
    D(34, 30, ['.LL.', 'LrhL', 'LrRL', '.LL.'], { L: G.line, r: '#ff5a78', h: '#ffd0d8', R: '#b8284e' });
    D(44, 21, ['...L.L...', '.LLyLyLL.', '.LyyyyyL.', 'LyyLLLyyL', '.LyLtLyL.', 'LyyLLLyyL', '.LyyyyyL.', '.LLyLyLL.', '...L.L...'], { L: G.line, y: G.f, t: T.l });
  },
  moves: {
    attack: [
      { lean: -2, armB: [44, 56], armF: [21, 54], tail: 3, hair: -1 },
      { lean: 2, armB: [59, 52], armF: [22, 58], hair: 2, veil: [[[59, 52], [68, 46], [76, 52], [84, 48], [89, 54]], [[22, 58], [12, 62], [6, 54], [2, 58], [-8, 52]]] },
      { lean: 2, armB: [59, 55], armF: [23, 58], hair: 2, veil: [[[59, 55], [69, 60], [77, 54], [84, 60], [89, 57]], [[23, 58], [13, 63], [7, 57], [1, 61], [-8, 57]]] },
      { lean: 0, armB: [52, 58], armF: [23, 60], tail: 2, hair: 1 }],
    skill: [
      { by: -2, lean: 1, armB: [57, 40], armF: [18, 46], palm: true, eye: 'happy', hair: 2, veil: [[[57, 40], [68, 34], [74, 44], [68, 56], [76, 64]], [[18, 46], [7, 42], [0, 50], [4, 62], [-6, 68]]] },
      { by: -3, lean: 0, armB: [55, 36], armF: [17, 40], palm: true, eye: 'happy', hair: 1, veil: [[[55, 36], [66, 28], [75, 34], [74, 46], [84, 52]], [[17, 40], [6, 32], [-2, 38], [-2, 50], [-12, 54]]] },
      { by: -2, lean: -1, armB: [54, 42], armF: [15, 40], palm: true, eye: 'happy', hair: -1, veil: [[[54, 42], [66, 40], [71, 50], [64, 60], [70, 70]], [[15, 40], [4, 34], [-4, 42], [0, 54], [-8, 62]]] },
      { by: -3, lean: 0, armB: [55, 36], armF: [17, 40], palm: true, eye: 'happy', hair: -2, veil: [[[55, 36], [67, 30], [73, 40], [70, 52], [78, 58]], [[17, 40], [5, 34], [0, 44], [-3, 56], [-12, 60]]] }],
  },
};
