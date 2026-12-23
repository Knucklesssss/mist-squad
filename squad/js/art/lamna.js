// 拉姆娜：鯊魚。連帽外套、背鰭、一排牙、月牙尾巴，嘴裡叼著魚骨。出招時袖口變成鯊魚嘴
import { any, both, box, dots, every, limb, not, oval, poly, put, stamp } from './grid.js';
import { flare, shoe } from './body.js';

const S = { f: '#6091c6', d: '#4a72aa', dd: '#385690', l: '#a3cdf0', line: '#22335c' }; // 鯊魚皮
const W = { f: '#f6faff', d: '#c8d6ec', line: '#7f94bd' };
const JAW = [
  '...LLLLLL...',
  '..LlllffdL..',
  '.LffLLfffdL.',
  'LfffwKffffdL',
  'LfffffffffdL',
  'LffWWgWWgWWL',
  'LfRRWRRWRRW.',
  'LfRRRRRRRR..',
  'LfRRWRRWRRW.',
  'LffWWgWWgWWL',
  '.LffffffffL.',
  '..LLLLLLLL..',
];

export const lamna = {
  C: { hair: '#aebfd8', hairM: '#93a8c9', hairD: '#6d83ab', hairDD: '#51658f', hairL: '#eaf4ff', hairLine: '#33446e', eyeD: '#7d1833', eye: '#e2485c', eyeL: '#ffb3a4', pupil: '#3c0c20' },
  eyes: { open: ['', 'L.LLL......LLL.L.', '.LhPe......hPeL..', '.wePE......EPew..', '.wEPE......EPEw..', '..lll......lll...'] },
  mouth: { open: ['wRw', 'RRR'], smile: ['.o.'] },
  wrist: { fill: S.f, dark: S.d, line: S.line, r: [1.2, 1.4, 3], gap: [2, 3, 5] },
  sleeve: { r: [2.6, 3.7], fill: S.f, dark: S.d, line: S.line, cuff: W.f, trim: 1.5 },
  leg: {
    sockAt: 0.3, sock: '#434c78', sockD: '#303860', sockLine: '#1d2244', band: '#ff8674',
    shoe: shoe(5, { fill: '#ea4c5e', dark: '#bb334c', light: '#ffa7a4', sole: '#fff2ea', line: '#571b30' }, (g, x, y) => dots(g, x - 2, y - 5, ['wwwww', '.w.w.'], { w: '#fff2ea' })),
  },
  behind({ g, p, b }) {
    const w = p.tail, t = (x, y, k) => [x - w * k, y + b];
    const f = any(limb(34, 64 + b, 25 - w * 0.2, 68.5 + b, 4.4, 3.2), limb(25 - w * 0.2, 68.5 + b, 16 - w * 0.6, 67 + b, 3.2, 1.9),
      poly(t(19, 68.5, 0.5), t(14, 63, 0.7), t(8, 53, 1), t(4, 51, 1.1), t(5, 60, 1), t(8, 67, 0.8), t(4, 73, 0.9), t(2, 79, 1), t(8, 77.5, 0.8), t(15, 71.5, 0.6)));
    stamp(g, f, S.f, S.line, [[(x, y) => y > 69.5 + b && x > 13, W.d], [(x, y) => y > 71 + b && x > 13, W.f], [(x, y) => x < 15 - w * 0.6 && f(x + 2, y) && !f(x + 3, y - 1), S.d], [(x, y) => !f(x - 1, y - 1) && y < 66 + b, S.l]]);
  },
  hairBack: ({ g, P }) => stamp(g, P([20, 30], [51, 30], [52, 46], [47, 49], [24, 49], [19, 46]), '#2b3a63', S.line),
  skirt(g, sx, y, sway, puff) {
    const u = flare(sx, y, { top: 7, bottom: 11.5 + puff, h: 13, n: 6, sway });
    stamp(g, u.f, '#4d588c', '#20264a', [[(x, yy) => u.at(x, yy).u > 0.6, '#3f497a'], [(x, yy) => { const a = u.at(x, yy); return a.d >= a.wide / 2 && a.d < a.wide / 2 + 1; }, '#5f6ca3'], [(x, yy) => u.arc(x, yy) === 2, '#ff8674'], [u.fold([0.3, 0.45]), '#343c6a']]);
  },
  top(g, cx, y) { // 外套：白肚皮、拉鍊、口袋，下擺一排牙
    const f = poly([cx - 6, y], [cx + 6, y], [cx + 9, y + 9], [cx + 9.5, y + 16.4], [cx - 9.5, y + 16.4], [cx - 9, y + 9]);
    stamp(g, f, S.f, S.line, [[x => x > cx + 6, S.d], [(x, yy) => x < cx - 6 && yy < y + 8, S.l], [(x, yy) => Math.abs(x - cx - 0.5) < 3 + (yy - y) * 0.12, W.f], [(x, yy) => x > cx + 2 && x < cx + 3.5 + (yy - y) * 0.12, W.d],
      [(x, yy) => yy === y + 10 && Math.abs(x - cx) > 5, S.dd], [(x, yy) => yy > y + 10 && Math.abs(x - cx) === 5, S.dd], [(x, yy) => yy >= y + 15, W.f], [(x, yy) => yy === y + 15 && every(3, -cx)(x), S.dd]]);
    dots(g, cx, y + 5, ['z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z'], { z: '#8a9cc4' });
  },
  over: (g, cx, y) => dots(g, cx - 3, y + 1, ['w.....w', 'w.....w', 'w..y..w', 'r..y..r', 'r.....r'], { w: '#ffffff', r: '#ff8674', y: '#ffd561' }),
  hair({ g, C, hx, hy, P }) {
    stamp(g, P([22, 47], [21, 38], [22, 30], [27, 24], [36, 22], [45, 24], [50, 30], [51, 38], [50, 47], [47, 50, 1], [45, 45], [45.5, 37], [44.5, 35.4], [43, 31.5], [41, 36.4], [38.5, 31], [36, 35.4], [33.5, 31], [31, 37], [29.5, 33.5], [28, 37], [28, 43], [28.5, 46], [26, 50, 1], [24.5, 46]), C.hair, C.hairLine, [
      [(x, y) => x < hx + 26 || x > hx + 47, C.hairM], [(x, y) => y < hy + 31, C.hairD], [(x, y) => y < hy + 29, C.hairDD], [(x, y) => (x === hx + 26 && y > hy + 32) || (x === hx + 34 && y > hy + 30) || (x === hx + 47 && y > hy + 33) || (x === hx + 40 && y > hy + 31), C.hairD]]);
  },
  crown({ g, hx, hy, p, P, D }) { // 鯊魚帽：背鰭、帽子、白色內裡、牙齒、眼睛
    const fin = P([28, 18], [27.5, 11], [23, 3.5], [27, 3], [35, 6.5], [40, 11.5], [42, 18]);
    stamp(g, fin, S.f, S.line, [[(x, y) => !fin(x + 3, y - 1), S.d], [(x, y) => !fin(x - 1, y - 1) && y < hy + 13, S.l]]);
    const inner = oval(hx + 36.6, hy + 38, 13, 11.5), rim = oval(hx + 36.6, hy + 38, 14.6, 13.3);
    const hood = both(any(oval(hx + 35.5, hy + 30.5, 19.4, 16.5), P([16.6, 32], [54.4, 32], [54, 42], [49, 49], [23, 49], [17, 42])), not(inner));
    stamp(g, hood, S.f, S.line, [
      [(x, y) => x > hx + 46 || (y > hy + 41 && x > hx + 36), S.d], [(x, y) => x > hx + 51.5, S.dd], [(x, y) => Math.hypot((x - hx - 28) / 9, (y - hy - 19) / 3.2) < 1, S.l], [(x, y) => x < hx + 21 && y > hy + 25 && y < hy + 33, S.l],
      [rim, W.f], [(x, y) => rim(x, y) && (x > hx + 47 || y > hy + 45), W.d]]);
    for (const [x, y] of [[26, 29], [30, 27], [34, 26], [38, 26], [42, 27], [46, 29]]) D(x - 2, y, ['LWWWL', 'LWWWL', '.LWL.', '..L..'], { L: '#51658f', W: W.f });
    D(20, 21, ['LL...', '.LLLL', '.LwL.', '.LLL.'], { L: '#1a2446', w: '#ffffff' });
    D(46, 21, ['...LL', 'LLLL.', '.wLL.', '.LLL.'], { L: '#1a2446', w: '#ffffff' });
    D(18, 36, ['LLL', '', 'LLL', '', '.LL'], { L: S.dd });
    D(51, 36, ['LLL', '', 'LLL', '', 'LL.'], { L: S.line });
    if (p.mouth === 'smile') D(37, 41, ['.w.w.ww.', 'wwwwwwkw', '.w.w.www', '.l.l.ll.'], { w: '#ffffff', l: '#6d7fae', k: '#33446e' });
  },
  hand({ g }, [x, y], how) {
    if (how !== 'big') return false;
    dots(g, x - 5, y - 6, JAW, { L: S.line, f: S.f, l: S.l, d: S.d, w: '#ffffff', K: '#1a2446', W: '#ffffff', g: S.d, R: '#d8455c' });
    return true;
  },
  moves: { win: { palm: false } },
};
