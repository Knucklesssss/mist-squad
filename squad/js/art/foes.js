// 12 種小怪。座標：腳底中央是 (0, 0)，往上是負的，一隻約 36 格寬。
// 每隻是 (g, s, w, L)：s 是表情 dark / calm / hurt，w 是左右晃 -1、0、1，L 是離地幾格（會飛的才有）
import { any, both, box, chain, dots, every, flip, grid, limb, not, oval, poly, stamp } from './grid.js';
import { BOSSES } from './bosses.js';
import { CREAM, GOLD, INK, KEY, MOSS, PINK, ball, leaf, lit, puffs } from './shade.js';

const EYE = {
  small: {
    dark: ['LL..', 'LLLL', 'LmpL', 'LpmL', '.LL.'], calm: ['.LL.', 'LwLL', 'LLLL', 'LLcL', '.LL.'], hurt: ['L...', '.LL.', '...L', '.LL.', 'L...'],
  },
  big: {
    dark: ['LL.....', 'LLLL...', 'LmmLLL.', 'LmpmmLL', 'LmppmmL', '.LmpmL.', '..LLL..'], calm: ['..LLL..', '.LLLLL.', 'LwwLLLL', 'LwwLLLL', 'LLLLLcL', '.LLLcL.', '..LLL..'], hurt: ['LL.....', '.LLL...', '...LLL.', '.....LL', '...LLL.', '.LLL...', 'LL.....'],
  },
};
const MOUTH = {
  small: { dark: ['.LLL.', 'L...L'], calm: ['L.L.L', '.L.L.'], hurt: ['.L.', 'LrL', '.L.'] },
  big: { dark: ['..LLL..', '.LwLwL.', 'L.....L'], calm: ['L..L..L', 'L..L..L', '.LL.LL.'], hurt: ['.LLL.', 'LrrrL', 'LrrrL', '.LLL.'] },
};

// 眼睛和嘴巴直接點格子，戴王冠的用大一號的；(x, y) 是兩眼中間
export function face(g, x, y, gap, s, { mouth = 5.5, cheek = '#ff9d9d', line = INK } = {}) {
  const size = g.kx > 1.2 ? 'big' : 'small', X = v => Math.round(v * g.kx), Y = v => Math.round(v * g.ky), key = { ...KEY, L: line };
  const e = EYE[size][s], n = e[0].length, h = Math.floor(n / 2), y0 = Y(y) - Math.floor(e.length / 2);
  dots(g, X(x - gap) - h, y0, e, key);
  dots(g, X(x + gap) - (n - 1 - h), y0, s === 'calm' ? e : flip(e), key);
  const m = MOUTH[size][s];
  if (mouth) dots(g, X(x) - Math.floor(m[0].length / 2), Y(y + mouth), m, key);
  if (cheek) for (const d of [-1, 1]) dots(g, X(x + d * (gap + 3.5)) - 1, Y(y + 3.5), size === 'big' ? ['ccc', 'ccc'] : ['ccc'], { c: cheek });
}
export const FOES = {
  mossball(g, s, w) { // 苔球菇：苔蘚菇傘、奶油色圓身體、頭上一株小芽
    for (const d of [-1, 1]) stamp(g, ...ball(d * 5.5, -1.4, 4.2, 2.6, { ...CREAM, f: CREAM.d, d: '#c99f78' }));
    stamp(g, ...ball(0, -8.6, 12.5, 8.8, CREAM));
    face(g, 0, -8.4, 5.5, s, { mouth: 3.6 });
    stamp(g, limb(0, -29, w * 1.5, -35, 0.9), MOSS.d, MOSS.line);
    for (const d of [-1, 1]) stamp(g, ...lit(leaf(w * 1.5, -35, d * 8.5, -2.5 + d * w), { ...MOSS, f: '#a6dc62' }));
    const cap = both(oval(0, -16, 18.5, 14.5), (x, y) => y < -14 + 1.8 * Math.abs(Math.sin((x + 20) * 0.42)));
    const spot = any(oval(-9.5, -21, 3.7, 2.8), oval(3, -25.5, 4.2, 2.8), oval(11.5, -18.5, 2.8, 2.8), oval(-1.5, -17.6, 2.2, 1.6));
    stamp(g, cap, MOSS.f, MOSS.line, [[(x, y) => ((x + 3) / 18.5) ** 2 + ((y + 18.5) / 14.5) ** 2 > 0.88, MOSS.d], [oval(-8, -26, 6, 2.2), MOSS.l], [(x, y) => y > -14.5 && every(4)(x), '#3f8348'], [spot, '#fff6cf'], [(x, y) => spot(x, y) && !spot(x + 1.2, y + 1.2), '#e3cf92']]);
  },
  vinemouse(g, s, w) { // 藤蔓鼠：圓滾滾的小鼠，藤蔓做的尾巴和頭環
    stamp(g, ...lit(chain([[10, -4, 2.2], [18, -4, 2.1], [23, -10, 1.9], [21 + w, -18, 1.7], [15 + w, -18, 1.5], [15 + w, -14, 1.2]]), MOSS));
    stamp(g, ...lit(leaf(23, -10, 5.5, -4), MOSS)); stamp(g, ...lit(leaf(19 + w, -19, 1, -7.5, 0.42), MOSS));
    const B = { f: '#d79a63', d: '#ad6d48', l: '#f5c78e', line: '#5e3429' };
    for (const d of [-1, 1]) {
      stamp(g, ...ball(d * 11.5, -26.5, 6.8, 6.8, B));
      stamp(g, oval(d * 11.2, -26, 4, 4.2), PINK.f, null, [[(x, y) => y > -25 || x > d * 11.2 + 1.5, PINK.d]]);
      stamp(g, ...ball(d * 6, -1.4, 4.2, 2.2, PINK));
    }
    stamp(g, ...ball(0, -13.5, 15.5, 13.5, B));
    stamp(g, oval(0, -7.5, 9.8, 7), CREAM.f, null, [[(x, y) => x > 5 || y > -3, CREAM.d]]);
    face(g, 0, -16, 6, s, { mouth: 5 });
    dots(g, Math.round(-1), Math.round(-13 * g.ky), ['ppp', '.p.'], { p: '#e0607c' });
    if (s === 'calm') dots(g, Math.round(-1 * g.kx), Math.round(-8.5 * g.ky), ['www'], { w: '#ffffff' });
    for (const d of [-1, 1]) stamp(g, ...ball(d * 8.5, -7.5, 2.6, 2.4, B));
    const vine = both(oval(0, -13.5, 15.8, 14), both(not(oval(0, -10.8, 17, 13)), (x, y) => y < -19));
    stamp(g, ...lit(vine, MOSS));
    stamp(g, ...lit(leaf(-7, -25, -6, -5), MOSS)); stamp(g, ...lit(leaf(3, -26, 5, -6), MOSS));
    dots(g, Math.round(-3 * g.kx) - 2, Math.round(-27.5 * g.ky) - 2, ['.LLL.', 'LwLwL', 'LLyLL', 'LwLwL', '.LLL.'], { L: '#d46a92', w: '#ffe4ec', y: GOLD.f });
  },
  fogfly(g, s, w, L) { // 霧螢蟲：發光的肚子、薄翅膀、觸角上兩顆小燈
    const B = { f: '#7f9ad8', d: '#566fb4', l: '#c0d3fa', line: '#2d3a72' }, W = { f: '#e6f3ff', d: '#b8cff0', l: '#ffffff', line: '#7f97c6' };
    for (const d of [-1, 1]) {
      stamp(g, ...lit(leaf(d * 6, -17 - L, d * 16, -8 - w * 4, 0.36), W)); stamp(g, ...lit(leaf(d * 6, -14 - L, d * 13, 2 + w * 3, 0.34), W));
      stamp(g, chain([[d * 4, -31 - L, 0.7], [d * 6, -37 - L, 0.7], [d * 9 + w, -39 - L, 0.7]]), B.d, B.line);
      stamp(g, ...ball(d * 10 + w, -40 - L, 2.7, 2.7, GOLD));
    }
    const belly = oval(0, -8.5 - L, 9.5, 9);
    stamp(g, belly, GOLD.f, GOLD.line, [[(x, y) => ((x + 2) / 9.5) ** 2 + ((y + 10 + L) / 9) ** 2 > 0.85, GOLD.d], [oval(-1, -8 - L, 5, 4.5), GOLD.l], [(x, y) => Math.abs(y + L + 4 - Math.abs(x) * -0.12) < 0.6, GOLD.d]]);
    stamp(g, ...ball(0, -22 - L, 13.5, 11, B));
    face(g, 0, -21 - L, 6, s, { mouth: 4.5 });
  },
  cactball(g, s, w) { // 仙人掌球：一瓣一瓣的綠球、短刺、頭上一朵粉紅花
    const C = { f: '#5bb673', d: '#378a63', l: '#a9e39a', line: '#1d4c46' };
    for (const d of [-1, 1]) { stamp(g, ...ball(d * 6, -1.3, 4, 2.3, { ...C, f: C.d, d: '#2b6e55' })); stamp(g, ...ball(d * 17, -14 - d * w, 4, 5, C)); }
    const f = oval(0, -14, 16.5, 13.8);
    stamp(g, f, C.f, C.line, [[(x, y) => ((x + 3) / 16.5) ** 2 + ((y + 16.5) / 13.8) ** 2 > 0.9, C.d], [oval(-7, -23, 5, 2), C.l], [(x, y) => [-0.78, -0.3, 0.3, 0.78].some(k => Math.abs(x - k * 16.5 * Math.sqrt(Math.max(0, 1 - ((y + 14) / 13.8) ** 2))) < 0.55) && (y < -19 || y > -7), C.d]]);
    for (const [x, y] of [[-15, -20], [-17, -9], [15.5, -21], [-9, -25.5], [9.5, -25], [-10, -4], [10, -4], [0, -4], [17, -8]]) dots(g, Math.round(x * g.kx) - 1, Math.round(y * g.ky) - 1, ['w.w', '.w.'], { w: '#fff9d8' });
    face(g, 0, -14, 6.5, s, { mouth: 4.6 });
    for (const [a, b] of [[-5, -29], [5, -29], [-3, -34], [3, -34], [0, -27.5]]) stamp(g, ...ball(a + w * 0.5, b, 3.3, 3, PINK));
    stamp(g, ...ball(w * 0.5, -31, 2.4, 2.2, GOLD));
  },
  dunelizard(g, s, w) { // 沙丘蜥：從沙堆探出頭，背上藍綠色的冠
    const O = { f: '#f29a4e', d: '#cb6a3c', l: '#ffd08a', line: '#6e2f2a' }, T = { f: '#41bdb0', d: '#25868c', l: '#9cecd6', line: '#17505c' }, S = { f: '#f4d292', d: '#d9a968', l: '#fff0c4', line: '#93683f' };
    stamp(g, ...lit(chain([[12, -3, 4], [19, -7, 3.2], [22 + w, -14, 2.3], [19 + w, -20, 1.2]]), O));
    for (const [x, y, dx, dy] of [[-8, -28, -5, -7], [-3, -30, -2, -10], [3, -30, 2, -10], [8, -28, 5, -7]]) stamp(g, ...lit(leaf(x, y, dx + w, dy, 0.42), T));
    stamp(g, ...ball(0, -17, 15, 13.5, O));
    stamp(g, oval(0, -10, 11, 7.5), CREAM.f, O.line, [[(x, y) => y > -6 || x > 7, CREAM.d]]);
    for (const [x, y] of [[-9, -26], [9, -26], [0, -27.5], [-12, -21], [12, -21]]) stamp(g, oval(x, y, 1.5, 1.2), O.d, null);
    face(g, 0, -17.5, 7.5, s, { mouth: 7.5 });
    dots(g, Math.round(-2 * g.kx), Math.round(-13.5 * g.ky), g.kx > 1.2 ? ['n....n'] : ['n..n'], { n: O.line });
    const dune = both(any(oval(0, 1, 18, 8), oval(-13, 1, 10, 4.5), oval(14, 1, 9, 4)), (x, y) => y < 0.6);
    stamp(g, dune, S.f, S.line, [[(x, y) => y > -2, S.d], [(x, y) => !dune(x, y - 1.5), S.l], [(x, y) => Math.abs(y + 3 - Math.sin(x * 0.5)) < 0.5 && x > -8 && x < 12, S.d]]);
    for (const d of [-1, 1]) stamp(g, ...ball(d * 9, -6, 3.6, 2.6, O));
  },
  bonefox(g, s, w) { // 骨頭狐：戴著獸骨帽的小狐狸，蓬蓬的尾巴
    const O = { f: '#ee9a62', d: '#c46a4a', l: '#ffc894', line: '#64302e' }, B = { f: '#fbf5e4', d: '#d8c9ae', l: '#ffffff', line: '#76614f' };
    const tail = chain([[8, -4, 3], [16, -6, 5.5], [20 + w, -14, 6.5], [18 + w * 1.5, -22, 4], [15 + w * 2, -27, 0.8]]);
    stamp(g, tail, O.f, O.line, [[(x, y) => !tail(x + 2, y + 1), O.d], [(x, y) => y < -19 + Math.abs(((x + 40) % 4) - 2), CREAM.f]]);
    stamp(g, ...ball(0, -6.5, 9.5, 7.5, O)); stamp(g, oval(0, -5.5, 5, 5.5), CREAM.f, null);
    for (const d of [-1, 1]) stamp(g, ...ball(d * 5, -1.3, 3.4, 2.2, { ...O, f: O.d, d: '#9c4c3c' }));
    for (const d of [-1, 1]) { stamp(g, ...lit(poly([d * 4, -25], [d * 13, -37], [d * 15.5, -21]), O)); stamp(g, poly([d * 8, -27], [d * 12, -33.5], [d * 13.5, -24]), '#7d3d44', null); }
    stamp(g, ...ball(0, -18, 14.5, 10.5, O));
    const ruff = any(poly([-15, -18], [-1, -13], [-4, -8], [-13, -9.5]), poly([15, -18], [1, -13], [4, -8], [13, -9.5]));
    stamp(g, ruff, CREAM.f, null, [[(x) => x > 8, CREAM.d]]);
    face(g, 0, -16.5, 6.5, s, { mouth: 5.5 });
    dots(g, Math.round(-1), Math.round(-12.8 * g.ky), ['nnn', '.n.'], { n: O.line });
    // 獸骨帽
    const skull = any(both(oval(0, -25, 12, 8.5), (x, y) => y < -21.5), poly([-8, -23], [8, -23], [4.5, -19.5], [-4.5, -19.5]));
    const hole = any(oval(-5, -25.5, 2.6, 2.2), oval(5, -25.5, 2.6, 2.2), poly([-1.2, -21.5], [1.2, -21.5], [0, -23.5]));
    stamp(g, skull, B.f, B.line, [[(x, y) => !skull(x + 2, y + 1), B.d], [hole, '#4a3040']]);
    for (const d of [-1, 1]) stamp(g, ...lit(chain([[d * 10, -29, 2], [d * 15, -32, 1.7], [d * 17, -37, 0.8]]), B));
  },
  puffer(g, s, w, L) { // 泡泡魨：黃色刺球、奶油色肚子，邊飄邊吐泡泡
    const Y = { f: '#ffd45e', d: '#eea23c', l: '#fff3b0', line: '#80451f' }, F = { f: '#ff9f5c', d: '#dd6f42', l: '#ffcd94', line: '#80361f' };
    for (let i = 0; i < 13; i++) { const a = Math.PI * (0.08 + (i / 12) * 0.84) + Math.PI, [c, n] = [Math.cos(a), Math.sin(a)]; stamp(g, ...lit(poly([c * 14 - n * 2.6, -16 - L + n * 12 + c * 2.6], [c * 21.5, -16 - L + n * 18.5], [c * 14 + n * 2.6, -16 - L + n * 12 - c * 2.6]), F)); }
    for (const d of [-1, 1]) stamp(g, ...lit(poly([d * 13, -14 - L], [d * 22, -19 - L + w * 2], [d * 23.5, -12 - L + w * 2], [d * 20, -8 - L + w], [d * 13, -9 - L]), F));
    stamp(g, ...ball(0, -15 - L, 16.5, 14.5, Y));
    const belly = both(oval(0, -15 - L, 16, 14), (x, y) => y > -11 - L + Math.abs(x) * -0.15);
    stamp(g, belly, CREAM.f, null, [[(x, y) => ((x + 3) / 16) ** 2 + ((y + 17 + L) / 14) ** 2 > 0.85, CREAM.d]]);
    for (const [x, y] of [[-6, -26], [0, -27.5], [7, -25.5]]) stamp(g, oval(x, y - L, 2, 1.3), F.f, null);
    face(g, 0, -15 - L, 7.5, s, { mouth: 4.5 });
    for (const [x, y, r] of [[19, -33 + w, 2.2], [24, -27 - w, 1.5], [-21, -32 - w, 1.8]]) stamp(g, oval(x, y - L, r), '#d9f4ff', '#6fb0e0', [[oval(x - r * 0.3, y - L - r * 0.3, r * 0.4), '#ffffff']]);
  },
  inkling(g, s, w) { // 墨小章：頭上頂著一攤墨水的小章魚
    const P = { f: '#ff93ae', d: '#dd6291', l: '#ffd0d8', line: '#80285a' }, K = { f: '#4b4290', d: '#33296c', l: '#8f86dc', line: '#1f1848' };
    for (const [x, d] of [[-9, -1], [9, 1], [-4, -1], [4, 1]]) {
      const n = Math.abs(x) > 5 ? 1 : 0;
      stamp(g, ...lit(chain([[x, -10, 4], [x + d * (3 + n * 3), -4, 3.6], [x + d * (5 + n * 6) + w * n, -2, 2.8], [x + d * (6 + n * 9) + w, -5 - n * 3, 1.7]]), P));
    }
    stamp(g, ...ball(0, -20, 15.5, 14.5, P));
    face(g, 0, -15.5, 6.5, s, { mouth: 5 });
    const ink = any(both(oval(0, -21, 15.8, 14.8), (x, y) => y < -25), limb(-9, -26, -9, -21, 2.4, 2.2), limb(-2, -26, -2, -23.5, 2.2, 2), limb(6, -26, 6, -20 + w * 0.5, 2.6, 2.3), limb(12, -26, 12, -23.5, 1.8));
    stamp(g, ink, K.f, K.line, [[(x, y) => x > 7 || y > -23, K.d], [oval(-6, -31, 4.5, 1.8), K.l]]);
    stamp(g, ...lit(poly([-2.5 + w, -34], [w * 1.5, -41], [3 + w, -34]), K));
  },
  jellylamp(g, s, w, L) { // 水母燈：玻璃燈罩裡有一盞光，金色的提把，飄帶觸手
    const V = { f: '#a9d8ff', d: '#6da2e8', l: '#e9faff', line: '#3a5aa8' }, R = { f: '#c4a7f6', d: '#9474da', l: '#ecdfff', line: '#54408f' };
    for (const [x, n, c] of [[-10, 0, R], [10, 1, R], [-3.5, 1, V], [3.5, 0, V]]) stamp(g, ...lit(chain([0, 1, 2, 3, 4].map(i => [x + Math.sin(i * 1.5 + n * 2 + w) * 2.6, -13 - L + i * 3.8, 2.4 - i * 0.35])), c, 1));
    const dome = both(oval(0, -17 - L, 16.5, 17), (x, y) => y < -10.5 - L + 1.6 * Math.abs(Math.sin((x + 16) * 0.39)));
    stamp(g, dome, V.f, V.line, [[(x, y) => ((x + 2) / 16.5) ** 2 + ((y + 18.5 + L) / 17) ** 2 > 0.86, V.d], [oval(0, -18 - L, 11, 9.5), '#ffe9a6'], [oval(0, -18.5 - L, 7.5, 6.5), '#fff8d8'], [oval(-10, -26 - L, 2.2, 4), '#ffffff'], [(x, y) => y > -13 - L, R.f], [(x, y) => y > -13 - L && x > 6, R.d]]);
    face(g, 0, -18.5 - L, 6, s, { mouth: 3.6 });
    stamp(g, ...lit(poly([-6.5, -32 - L], [-4, -36 - L], [4, -36 - L], [6.5, -32 - L]), GOLD));
    const ring = both(oval(0, -39 - L, 3.8, 3.6), not(oval(0, -39 - L, 1.7, 1.6)));
    stamp(g, ring, GOLD.f, GOLD.line);
  },
  cloudsheep(g, s, w) { // 雲朵羊：一團雲、捲捲的角，四隻小腳
    const W = { f: '#eef0fd', d: '#bfc4ea', l: '#ffffff', line: '#6d72b0' }, H = { f: '#f0bd72', d: '#c5834a', l: '#ffe2a4', line: '#724026' }, F = { f: '#ffdcc6', d: '#eab096', l: '#fff0e2', line: '#8a5550' };
    for (const x of [-9, -3.5, 4.5, 10]) stamp(g, box(x - 1.3, -5, x + 1.3, 0), '#8f7fb4', '#4e4076');
    puffs(g, [[-13, -13, 6.5], [13, -13, 6.5], [-8, -8, 6.5], [8, -8, 6.5], [0, -7, 7], [-10, -21, 7], [10, -21, 7], [0, -25, 8], [0, -15, 12]], W);
    stamp(g, ...ball(0, -14.5, 9.8, 8.5, F));
    face(g, 0, -14.5, 4.8, s, { mouth: 4 });
    puffs(g, [[-5, -23, 4], [5, -23, 4], [0, -25, 4.6]], W);
    for (const d of [-1, 1]) {
      const horn = chain([[d * 9, -22, 3], [d * 15, -23.5 - d * w * 0.3, 3.2], [d * 18, -18, 2.8], [d * 14.5, -14.5, 2.2], [d * 12.8, -17.5, 1.2]]);
      stamp(g, horn, H.f, H.line, [[(x, y) => !horn(x + 1.3, y + 1.3), H.d], [(x, y) => !horn(x - 1, y - 1), H.l], [(x, y) => every(4)(x + y), H.d]]);
    }
  },
  chimebird(g, s, w, L) { // 風鈴鳥：玻璃風鈴做的身體，下面掛一張短籤
    const B = { f: '#86d2f2', d: '#4f9fd8', l: '#e2faff', line: '#2c5a94' }, R = { f: '#ff8d86', d: '#dc5c6a', l: '#ffc6ba', line: '#842f48' };
    stamp(g, limb(0, -9 - L, w * 1.5, -4 - L, 0.5), '#ffffff', B.line);
    const tag = poly([-3.5 + w * 1.5, -4 - L], [3.5 + w * 1.5, -4 - L], [3.5 + w * 2.5, 5 - L], [-3.5 + w * 2.5, 5 - L]);
    stamp(g, tag, CREAM.f, CREAM.line, [[(x, y) => every(3)(y + 1) && Math.abs(x - w * 2) < 2, R.f]]);
    for (const d of [-1, 1]) { const f = any(leaf(d * 12, -20 - L, d * 13, -9 - w * 3, 0.3), leaf(d * 12, -18 - L, d * 13, -2 - w * 2, 0.3), leaf(d * 12, -16 - L, d * 10, 4 - w, 0.3)); stamp(g, f, B.d, B.line, [[(x, y) => !f(x, y - 1.2), B.f]]); }
    const bell = both(any(oval(0, -21 - L, 14.5, 14.5), poly([-14.5, -21 - L], [14.5, -21 - L], [17, -9 - L], [-17, -9 - L])), (x, y) => y < -9 - L + 0.4);
    stamp(g, bell, B.f, B.line, [[(x, y) => !bell(x + 3, y), B.d], [(x, y) => y > -12 - L, '#ffffff'], [(x, y) => y > -12 - L && x > 9, '#cfe2f6'], [oval(-8.5, -28 - L, 2.4, 4), '#ffffff'], [(x, y) => Math.abs(y + 30 + L - Math.sin(x * 0.7) * 1.2) < 0.7 && x > -3, R.f]]);
    face(g, 0, -20.5 - L, 6.5, s, { mouth: 0 });
    stamp(g, ...lit(poly([-3, -18.5 - L], [3, -18.5 - L], [0, -14.5 - L]), GOLD, 1));
    for (const [x, d] of [[-3, -1], [0, 0], [3, 1]]) stamp(g, ...lit(leaf(x * 0.5, -35 - L, d * 4 + w, -6.5 + Math.abs(d) * 2, 0.3), R, 1));
  },
  sparkball(g, s, w) { // 雷電球：黃色毛球，頭上豎著藍色電光，身上黏了幾片葉子
    const Y = { f: '#ffd95a', d: '#eda638', l: '#fff8bc', line: '#7f4a1e' }, B = { f: '#5b8cf0', d: '#3a60c8', l: '#b0d4ff', line: '#23347e' };
    for (const [x, dx, dy] of [[-10, -8, -8], [-5, -5, -14], [1, 1 + w, -17], [7, 6, -13], [11, 9, -7]]) stamp(g, ...lit(poly([x - 4, -22], [x + dx, -26 + dy], [x + 4, -23]), B));
    for (const d of [-1, 1]) { stamp(g, ...ball(d * 6, -1.3, 3.8, 2.2, B)); stamp(g, ...lit(poly([d * 13, -17], [d * 20, -21 + d * w], [d * 18.5, -15], [d * 23, -13 + d * w], [d * 13, -9]), B)); }
    const f = Object.assign((x, y) => { const a = Math.atan2(y + 14, x); return Math.hypot(x / 15, (y + 14) / 13) < 1 + 0.05 * Math.sin(a * 13); }, { b: [-17, -29, 17, 1] });
    stamp(g, f, Y.f, Y.line, [[(x, y) => ((x + 3) / 15) ** 2 + ((y + 16.5) / 13) ** 2 > 0.88, Y.d], [oval(-6, -22.5, 5, 2.4), Y.l]]);
    face(g, 0, -13.5, 6, s, { mouth: 4.5 });
    stamp(g, ...lit(leaf(11, -6, 6, 3, 0.4), MOSS)); stamp(g, ...lit(leaf(-11, -21, -6, -2, 0.4), MOSS));
    for (const [x, y, r] of [[-21, -26 + w, 0], [19, -31 - w, 1]]) dots(g, Math.round(x * g.kx) - 2, Math.round(y * g.ky) - 3, r ? ['.yy', 'yy.', 'yyy', '.yy', 'yy.'] : ['yy.', '.yy', 'yyy', 'yy.', '.yy'], { y: '#fff27a' });
  },
};
export const HOVER = { fogfly: 9, puffer: 6, jellylamp: 7, chimebird: 8 }; // 會飛的離地幾格
const CROWN = { mossball: -29, vinemouse: -26, fogfly: -31, cactball: -34, dunelizard: -32, bonefox: -32, puffer: -28, inkling: -34, jellylamp: -33, cloudsheep: -31, chimebird: -34, sparkball: -27 }; // 王冠底邊的高度

export function crown(g, x, y) { // 精英怪頭上的小王冠，(x, y) 是底邊中央
  const f = poly([x - 9, y], [x - 11, y - 11], [x - 5, y - 6], [x, y - 13], [x + 5, y - 6], [x + 11, y - 11], [x + 9, y]);
  stamp(g, f, GOLD.f, GOLD.line, [[(i) => i > x + 3, GOLD.d], [(i, j) => i < x - 5, GOLD.l], [(i, j) => j > y - 2.5, GOLD.d]]);
  for (const [dx, dy, c] of [[-11, -12, '#ff8fa8'], [0, -14, '#ff5a78'], [11, -12, '#ff8fa8']]) stamp(g, oval(x + dx, y + dy, 1.5), c, GOLD.line);
  dots(g, Math.round((x) * g.kx) - 1, Math.round((y - 5) * g.ky), ['.r.', 'rhr', '.r.'], { r: '#ff5a78', h: '#ffe0e6' });
}

// 一張怪物圖：foot、mid 是腳底中央在圖裡的位置。i 是待機的第幾格（0～3）；
// size 是小怪放大幾倍（同一組形狀重畫，描線還是一格），king 是戴王冠。Boss 只有一種大小
export function foe(id, { state = 'dark', size = 1, king = false, i = 0 } = {}) {
  const q = [0, 1, 2, 1][i], w = [0, 1, 0, -1][i], fly = HOVER[id] ?? 0;
  if (BOSSES[id]) {
    const g = grid(150, 136, 128, 75, 1 + q * 0.008, 1 - q * 0.01);
    BOSSES[id](g, state, w, q);
    return { ...g, foot: 128, mid: 75 };
  }
  const W = 72 * size, foot = 64 * size;
  const g = grid(W, foot + 6, foot, W / 2, size * (fly ? 1 : 1 + q * 0.025), size * (fly ? 1 : 1 - q * 0.03));
  FOES[id](g, state, w, fly + (fly ? q * 0.7 : 0));
  if (king) crown(g, 0, CROWN[id] - fly);
  return { ...g, foot, mid: W / 2 };
}
