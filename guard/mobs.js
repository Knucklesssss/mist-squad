// 守路版的怪物：12 種小怪、4 隻 Boss。每個姿勢都由同一組形狀重畫，不縮放、不旋轉。
// 座標：腳底中央是 (0, 0)，往上是負的，臉朝右。dark 被黑霧控制、calm 恢復原狀（夥伴也用這個）、hurt 被打
import { any, both, box, chain, dots, every, flip, grid, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { CREAM, GOLD, INK, MOSS, PINK, ball, leaf, lit, puffs } from '../squad/js/art/shade.js';
import { crown } from '../squad/js/art/foes.js';
import { BOSSES } from '../squad/js/art/bosses.js';
import { blit, keep, toCanvas } from './look.js';

// 動作 ------------------------------------------------------------------
// kx、ky 壓扁拉長，hop 離地幾格，foot 哪隻腳抬起來，lag 頭上和尾巴的東西慢半拍，flap 翅膀 -1～1
const F = (kx, ky, hop, foot, lag, flap = 0) => ({ kx, ky, hop, foot, lag, flap });
const MOVES = {
  walk: { fps: 10, frames: [F(1.1, 0.88, 0, 0, 2), F(0.96, 1.05, 2, 1, 0), F(0.92, 1.1, 6, 1, -2), F(1.1, 0.88, 0, 0, 2), F(0.96, 1.05, 2, -1, 0), F(0.92, 1.1, 6, -1, -2)] },
  idle: { fps: 5, frames: [F(1, 1, 0, 0, 0), F(1.03, 0.97, 0, 0, 1), F(1.05, 0.94, 0, 0, 1), F(1.02, 0.98, 0, 0, -1)] },
  fly: { fps: 9, frames: [F(1.04, 0.96, 0, 0, 1, 1), F(1, 1, 2, 0, 0, 0.2), F(0.96, 1.05, 4, 0, -1, -1), F(1, 1, 2, 0, 0, -0.2)] },
  hurt: { fps: 14, once: true, frames: [F(1.26, 0.7, 0, 0, 4, 1), F(0.84, 1.18, 4, 0, -4, -1), F(1.1, 0.9, 0, 0, 3, 0.5), F(1, 1, 0, 0, 0)] },
  // Boss 很重：慢慢撐起來，一腳踩下去
  stomp: { fps: 6, frames: [F(1.05, 0.95, 0, 0, 1, 0), F(1.01, 0.99, 1, 0, 0, 1), F(0.97, 1.04, 4, 0, -1, 2), F(0.98, 1.03, 3, 0, 0, 1)] },
  rest: { fps: 5, frames: [F(1, 1, 0, 0, 0, 0), F(1.01, 0.99, 0, 0, 1, 1), F(1.02, 0.975, 0, 0, 0, 2), F(1.01, 0.99, 0, 0, -1, 1)] },
  flinch: { fps: 16, once: true, frames: [F(1.07, 0.92, 0, 0, 2, 0), F(0.97, 1.04, 2, 0, -2, 1), F(1.02, 0.98, 0, 0, 1, 1), F(1, 1, 0, 0, 0, 0)] },
};
export const SQUASH = 260; // 被打的動作做完要幾毫秒
const frameOf = (move, t) => {
  const { fps, once, frames: { length: n } } = MOVES[move];
  const i = Math.floor(t * fps + 1e-6);
  return once ? Math.min(n - 1, i) : ((i % n) + n) % n;
};

// 臉 --------------------------------------------------------------------

const EYES = {
  dark: ['LL....', 'LLLL..', 'LmmLLL', 'LmpmmL', '.LpmmL', '..LLL.'],
  calm: ['.LLL.', 'LwwLL', 'LwwLL', 'LLLLL', 'LLLcL', 'LLccL', '.LLL.'],
  hurt: ['LL....', 'LLLL..', '..LLLL', '..LLLL', 'LLLL..', 'LL....'],
};
const MOUTHS = { dark: ['.LLLLL.', 'LwLwLwL', 'LLwLwLL', '.LLLLL.'], calm: ['L..L..L', 'LL.L.LL', '.LL.LL.'], hurt: ['.LLLL.', 'LrrrrL', 'LrrrrL', 'LrttrL', '.LLLL.'] };
function face(g, x, y, gap, s, { mouth = 6, cheek = '#ff9aa2' } = {}) {
  const key = { L: INK, m: '#ff4fc8', p: '#ffd9f7', w: '#ffffff', c: '#9a86c8', r: '#e8506c', t: '#ffb0b8' };
  const [X, Y] = [v => Math.round(v * g.kx), v => Math.round(v * g.ky)];
  const e = EYES[s], n = e[0].length, m = MOUTHS[s];
  for (const d of [-1, 1]) dots(g, X(x + d * (gap + 4.5)) - 2, Y(y + 4), ['cccc', '.cc.'], { c: cheek });
  dots(g, X(x - gap) - Math.floor(n / 2), Y(y) - 3, e, key);
  dots(g, X(x + gap) - Math.floor((n - 1) / 2), Y(y) - 3, s === 'calm' ? e : flip(e), key);
  dots(g, X(x) - Math.floor(m[0].length / 2), Y(y + mouth) - 1, m, key);
  if (s === 'hurt') for (const d of [-1, 1]) dots(g, X(x + d * (gap + 7)) - 1, Y(y - 3), ['.b.', 'bwb', 'bbb'], { b: '#7fd0ff', w: '#ffffff' }); // 眼淚
}
const feet = (g, foot, gap, c) => { for (const d of [-1, 1]) stamp(g, ...ball(d * gap + 1, -2 - (foot === d ? 2.5 : 0), 5, 3, c)); };
// 毛茸茸的圓：邊緣一撮一撮
const fur = (cx, cy, rx, ry, n, amp) => Object.assign((x, y) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / rx, (y - cy) / ry) < 1 - amp + amp * 2 * Math.abs(Math.sin(a * n + 0.4)); }, { b: [cx - rx * 1.2, cy - ry * 1.2, cx + rx * 1.2, cy + ry * 1.2] });
// 麻糬身體：右下暗、左上一塊亮光
const mochi = (g, f, c, gx, gy, more = []) => stamp(g, f, c.f, c.line, [[(x, y) => !f(x + 3, y + 2.5), c.d], [oval(gx, gy, 5.5, 2.3), c.l], ...more]);

const FOES = {
  mossball(g, s, { foot, lag }) { // 苔球菇：毛茸茸的苔蘚球，臉從毛裡露出來，頭上長了三朵小菇
    feet(g, foot, 7, { ...CREAM, f: '#f0d2a4', d: '#c99f78' });
    const cap = (x, y, r, c) => { // 小菇：傘蓋和短短的柄
      const k = x + lag * 0.7;
      stamp(g, limb(x * 0.8, y + r + 4, k, y, r * 0.42), CREAM.f, CREAM.line, [[i => i > k, CREAM.d]]);
      const f = both(oval(k, y, r * 1.25, r), (i, j) => j < y + r * 0.35);
      stamp(g, f, c.f, c.line, [[(i, j) => !f(i + 2, j + 1), c.d], [oval(k - r * 0.45, y - r * 0.45, r * 0.42, r * 0.28), '#fff3dc'], [oval(k + r * 0.5, y - r * 0.15, r * 0.24, r * 0.2), '#fff3dc']]);
    };
    const [A, B] = [{ f: '#ff9fb6', d: '#dd6a92', line: '#83305c' }, { f: '#c9a4f2', d: '#9873d2', line: '#51357f' }];
    cap(11, -28.5, 5, B); cap(-10.5, -29, 4.4, B); cap(0.5, -35, 8, A);
    const body = both(fur(0, -14.5, 18, 14.5, 9, 0.06), (x, y) => y < -0.8);
    stamp(g, body, MOSS.f, MOSS.line, [
      [(x, y) => ((x + 3) / 17) ** 2 + ((y + 17.5) / 14) ** 2 > 0.84, MOSS.d],
      [(x, y) => ((x + 5) / 10) ** 2 + ((y + 23) / 5) ** 2 < 0.9, MOSS.l],
      [(x, y) => { const [a, b] = [Math.round(x), Math.round(y)]; return (a * 3 + b * 5) % 13 === 0 && b > -24; }, '#3f8a45'],
      [(x, y) => { const [a, b] = [Math.round(x), Math.round(y)]; return (a * 3 + b * 5) % 13 === 1 && b > -24; }, MOSS.l]]);
    const skin = fur(2.5, -11.5, 13, 8.6, 6, 0.07);
    stamp(g, both(skin, (x, y) => y < -3), CREAM.f, '#4f9a4c', [[(x, y) => ((x - 0.5) / 13) ** 2 + ((y + 13.5) / 8.6) ** 2 > 0.8, CREAM.d]]);
    for (const d of [-1, 1]) stamp(g, ...lit(leaf(d * 1.5, -27, d * 8, -2 + lag * 0.4, 0.34), { ...MOSS, f: '#a6dc62' }));
    face(g, 2.5, -12.5, 6.3, s, { mouth: 5 });
  },
  vinemouse(g, s, { foot, lag }) { // 藤蔓鼠：更胖更圓，大耳朵和尾巴都慢半拍
    const w = lag * 0.6;
    stamp(g, ...lit(chain([[-11, -5, 2.6], [-20, -4, 2.5], [-26, -10, 2.3], [-25 - w, -19, 2.1], [-19 - w, -21, 1.8], [-18 - w, -16, 1.5]]), MOSS));
    stamp(g, ...lit(leaf(-26, -11, -6, -4, 0.42), MOSS)); stamp(g, ...lit(leaf(-23 - w, -21, -2, -9, 0.42), { ...MOSS, f: '#a6dc62' }));
    const B = { f: '#e0a266', d: '#b87446', l: '#ffd59a', line: '#5e3429' };
    for (const d of [-1, 1]) {
      const [x, y] = [d * 13 - lag * 0.4, -28 + lag * 0.9];
      stamp(g, ...ball(x, y, 8.4, 8, B));
      stamp(g, oval(x + d * 0.2, y + 0.8, 5.2, 5.2), PINK.f, null, [[(i, j) => j > y + 2.5 || i > x + 2.5, PINK.d]]);
      stamp(g, ...ball(d * 8, -2 - (foot === d ? 2.5 : 0), 5.4, 2.8, PINK));
    }
    const body = any(oval(0, -11.5, 18.5, 11.5), oval(0, -18, 16, 11.5)); // 上小下大的麻糬
    stamp(g, body, B.f, B.line, [[(x, y) => !body(x + 3, y + 2.5), B.d], [oval(-7, -25, 5.5, 2.4), B.l]]);
    stamp(g, oval(2, -6.5, 11.5, 6), CREAM.f, null, [[(x, y) => ((x + 0.5) / 11.5) ** 2 + ((y + 8) / 6) ** 2 > 0.85, CREAM.d]]);
    for (const d of [-1, 1]) stamp(g, ...ball(2.5 + d * 6, -11, 6.4, 4.8, { ...CREAM, line: '#c98f5c' })); // 鼓鼓的臉頰
    face(g, 2.5, -17, 7, s, { mouth: s === 'hurt' ? 7 : 8, cheek: '#ff8f94' });
    dots(g, Math.round(1 * g.kx), Math.round(-14.5 * g.ky), ['hppp', 'pppp', '.pp.'], { p: '#d94f74', h: '#ffc2d2' });
    const vine = both(oval(0, -17.5, 16.6, 13), both(not(oval(0, -14, 18, 12.4)), (x, y) => y < -22));
    stamp(g, ...lit(vine, MOSS));
    for (const [x, y, dx, dy] of [[-8, -28, -8, -6 + w], [7, -28.5, 8, -7 + w], [1, -30, 1 + w, -9]]) stamp(g, ...lit(leaf(x, y, dx, dy, 0.32), { ...MOSS, f: '#a6dc62' }));
    dots(g, Math.round(-4 * g.kx) - 3, Math.round(-28.5 * g.ky) - 3, ['..LLL..', '.LwwwL.', 'LwwywwL', 'LwyyywL', 'LwwywwL', '.LwwwL.', '..LLL..'], { L: '#c8587e', w: '#ffeaf0', y: GOLD.f });
  },
  fogfly(g, s, { lag, flap }) { // 霧螢蟲：抱著一顆發光的大肚子，觸角上兩盞小燈
    const B = { f: '#86a3e2', d: '#5b76c0', l: '#cbdcff', line: '#2d3a72' }, W = { f: '#e6f3ff', d: '#b8cff0', l: '#ffffff', line: '#7f97c6' };
    for (const d of [-1, 1]) {
      stamp(g, ...lit(leaf(d * 9, -18, d * 21, -10 - flap * 9, 0.42), W)); stamp(g, ...lit(leaf(d * 9, -13, d * 16, 4 - flap * 6, 0.42), W));
      stamp(g, chain([[d * 5, -36, 0.9], [d * 8 - lag * 0.5, -43, 0.9], [d * 12 - lag, -44 + lag * 0.4, 0.9]]), B.d, B.line);
      stamp(g, ...ball(d * 13 - lag, -45 + lag * 0.5, 3.4, 3.4, GOLD));
    }
    const belly = oval(0, -9.5, 12.5, 10);
    stamp(g, belly, GOLD.f, GOLD.line, [[(x, y) => ((x + 2.5) / 12.5) ** 2 + ((y + 11.5) / 10) ** 2 > 0.85, GOLD.d], [oval(-1, -8, 7.5, 5.5), GOLD.l], [oval(-1, -8, 4.5, 3), '#ffffff'], [(x, y) => Math.abs(y + 3.6 + Math.abs(x) * 0.12) < 0.6, GOLD.d]]);
    mochi(g, any(oval(0, -26, 17, 12.5), oval(0, -22.5, 17.5, 9.5)), B, -7, -34);
    for (const d of [-1, 1]) stamp(g, ...ball(d * 6 + 1, -13, 3.2, 2.6, B)); // 小手抱著肚子
    face(g, 2.5, -26.5, 7, s, { mouth: 6 });
  },
  cactball(g, s, { foot, lag }) { // 仙人掌球：兩手舉高高，頭上一大朵花
    const C = { f: '#62bf79', d: '#3b9167', l: '#b4eba2', line: '#1d4c46' };
    feet(g, foot, 7, { ...C, f: C.d, d: '#2b6e55' });
    for (const d of [-1, 1]) stamp(g, ...lit(chain([[d * 15, -13, 3.6], [d * 22.5, -14 - lag * 0.5, 4], [d * 24, -24 - lag, 3.6]]), C));
    const f = oval(0, -16, 19, 15.2);
    stamp(g, f, C.f, C.line, [[(x, y) => ((x + 3.5) / 19) ** 2 + ((y + 18.5) / 15.2) ** 2 > 0.88, C.d], [oval(-8, -26, 5.5, 2.2), C.l], [(x, y) => [-0.8, -0.34, 0.34, 0.8].some(k => Math.abs(x - k * 19 * Math.sqrt(Math.max(0, 1 - ((y + 16) / 15.2) ** 2))) < 0.6) && (y < -23 || y > -6), C.d]]);
    for (const [x, y] of [[-16, -20], [-17, -10], [18, -19], [-12, -27], [12, -27.5], [-10, -4], [11, -4], [23, -21 - lag], [-24, -21 - lag]]) dots(g, Math.round(x * g.kx) - 1, Math.round(y * g.ky) - 1, ['w.w', '.w.'], { w: '#fff9d8' });
    face(g, 2.5, -16.5, 7.2, s, { mouth: 6 });
    const k = lag * 0.7;
    for (const [a, b] of [[-7, -32], [7, -32], [-4.5, -38.5], [4.5, -38.5], [0, -30]]) stamp(g, ...ball(a + k * (b < -35 ? 1.3 : 0.6), b, 4.6, 4, PINK));
    stamp(g, ...ball(k, -34.5, 3.4, 3, GOLD));
  },
  dunelizard(g, s, { foot, lag }) { // 沙丘蜥：背上有沙丘的波紋，藍綠色的冠一甩一甩
    const O = { f: '#f6a254', d: '#d0723e', l: '#ffd692', line: '#6e2f2a' }, T = { f: '#45c4b6', d: '#278c92', l: '#a8f2dc', line: '#17505c' }, w = lag * 0.7;
    const tail = chain([[-9, -5, 6], [-19, -5, 5.2], [-27, -9, 4], [-29 - w * 0.5, -18, 2.8], [-25 - w, -23, 1.4]]);
    stamp(g, tail, O.f, O.line, [[(x, y) => !tail(x + 1, y + 2.5), O.d], [(x, y) => !tail(x, y - 1.5), O.l], [(x, y) => every(6)(x) && y < -4, O.d]]);
    for (const [x, y, dx, dy] of [[-13, -25, -10, -4], [-8, -30, -8, -9], [-1, -32, -3, -12], [6, -31, 4, -10]]) stamp(g, ...lit(leaf(x, y, dx - w, dy + Math.abs(w) * 0.6, 0.44), T));
    feet(g, foot, 8, { ...O, f: O.d, d: '#a8532f' });
    mochi(g, any(oval(0, -17, 18, 15), oval(0, -11, 18.5, 10.5)), O, -7, -27.5, [[(x, y) => (y < -21 || x < -11) && Math.abs(((y + Math.sin(x * 0.4) * 1.5 + 60) % 5) - 2.5) < 0.5 && x < 10, O.d]]);
    stamp(g, oval(3, -8, 13, 7.2), CREAM.f, null, [[(x, y) => ((x - 0.5) / 13) ** 2 + ((y + 10) / 7.2) ** 2 > 0.85, CREAM.d]]);
    face(g, 2.5, -18.5, 7.8, s, { mouth: 7.5 });
    dots(g, Math.round(2.5 * g.kx) - 2, Math.round(-14.5 * g.ky), ['n..n'], { n: O.line });
    for (const d of [-1, 1]) stamp(g, ...ball(2.5 + d * 11, -6.5 + (d > 0 ? lag * 0.3 : -lag * 0.3), 3.4, 2.8, O));
  },
  bonefox(g, s, { foot, lag }) { // 骨頭狐：獸骨帽太大一直滑，尾巴比身體還蓬
    const O = { f: '#f3a368', d: '#ca704c', l: '#ffd2a0', line: '#64302e' }, B = { f: '#fbf5e4', d: '#d8c9ae', l: '#ffffff', line: '#76614f' }, w = lag * 0.8;
    const tail = any(chain([[-9, -5, 4], [-19, -7, 7.5], [-27 - w * 0.3, -16, 8.5], [-25 - w, -27, 6]]), leaf(-25 - w, -26, 4 - w, -13, 0.5));
    stamp(g, tail, O.f, O.line, [[(x, y) => !tail(x + 2, y + 2), O.d], [(x, y) => !tail(x - 1.5, y - 1), O.l], [(x, y) => y < -25 + Math.abs(((x + 60) % 6) - 3), CREAM.f]]);
    feet(g, foot, 7, { ...O, f: '#8c4a40', d: '#6c3434' });
    for (const d of [-1, 1]) { stamp(g, ...lit(poly([d * 5, -27], [d * 15.5 - lag * 0.5, -41 + lag * 0.5], [d * 15, -22]), O)); stamp(g, poly([d * 9.5, -28], [d * 14 - lag * 0.5, -36.5 + lag * 0.5], [d * 13.5, -24]), '#7d3d44', null); }
    mochi(g, any(oval(0, -10.5, 17, 10.5), oval(0, -17.5, 18, 12)), O, -8, -26);
    stamp(g, both(fur(2.5, -8, 14, 7.2, 5, 0.08), (x, y) => y < -1.5), CREAM.f, null, [[(x, y) => ((x - 0.5) / 14) ** 2 + ((y + 10) / 7.2) ** 2 > 0.85, CREAM.d]]);
    face(g, 2.5, -15.5, 7.4, s, { mouth: 6.5 });
    dots(g, Math.round(2.5 * g.kx) - 2, Math.round(-12 * g.ky), ['nnnn', '.nn.'], { n: O.line });
    const [a, b] = [lag * 0.5, Math.abs(lag) * -0.4]; // 帽子
    const skull = any(both(oval(a, -27 + b, 15, 9.5), (x, y) => y < -23 + b), poly([a - 10, -24.5 + b], [a + 12, -24.5 + b], [a + 7, -20.5 + b], [a - 3, -20.5 + b]));
    const hole = any(oval(a - 5, -28 + b, 3.2, 2.6), oval(a + 7, -28 + b, 3.2, 2.6), poly([a - 0.4, -23 + b], [a + 2.8, -23 + b], [a + 1.2, -25.5 + b]));
    for (const d of [-1, 1]) stamp(g, ...lit(chain([[a + d * 12, -31 + b, 2.4], [a + d * 18, -34 + b, 2.1], [a + d * 20, -41 + b, 0.9]]), B));
    stamp(g, skull, B.f, B.line, [[(x, y) => !skull(x + 2.5, y + 1), B.d], [oval(a - 6, -33.5 + b, 3.5, 1.2), B.l], [hole, '#4a3040']]);
  },
  puffer(g, s, { lag, flap }) { // 泡泡魨：鼓到快爆的刺球，小鰭拼命拍
    const Y = { f: '#ffd966', d: '#eea640', l: '#fff6bc', line: '#80451f' }, R = { f: '#ffa463', d: '#e07646', l: '#ffd29c', line: '#80361f' };
    stamp(g, ...lit(poly([-16, -18], [-28, -25 + flap * 2], [-25, -17], [-29, -10 - flap * 2], [-16, -13]), R));
    for (let i = 0; i < 15; i++) { const a = Math.PI * (1.02 + (i / 14) * 0.96), [c, n] = [Math.cos(a), Math.sin(a)], r = 1 + (i % 2) * 0.05; stamp(g, ...lit(poly([c * 17 - n * 2.8, -18 + n * 15 + c * 2.8], [c * 25 * r, -18 + n * 22.5 * r], [c * 17 + n * 2.8, -18 + n * 15 - c * 2.8]), R)); }
    mochi(g, oval(0, -18, 20, 17), Y, -8, -29, [[any(oval(-3, -32, 2.4, 1.4), oval(5, -31.5, 2.2, 1.3), oval(-12, -25, 1.8, 1.6)), R.f]]);
    stamp(g, both(oval(1, -17.5, 18.5, 15.8), (x, y) => y > -13.5 + Math.abs(x - 2) * -0.12), CREAM.f, null, [[(x, y) => ((x + 2.5) / 18.5) ** 2 + ((y + 20) / 15.8) ** 2 > 0.86, CREAM.d]]);
    face(g, 2.5, -18.5, 8.4, s, { mouth: 6.5 });
    stamp(g, ...lit(poly([-9, -13], [-19, -15 - flap * 4], [-20, -8 - flap * 3], [-15, -5 - flap], [-9, -9]), R));
    for (const [x, y, r] of [[22, -38 + lag, 2.6], [27, -31 - lag, 1.7], [-22, -39 - lag, 2]]) stamp(g, oval(x, y, r), '#d9f4ff', '#6fb0e0', [[oval(x - r * 0.3, y - r * 0.3, r * 0.4), '#ffffff']]);
  },
  inkling(g, s, { foot, lag }) { // 墨小章：把墨水瓶倒在頭上當帽子的小章魚
    const P = { f: '#ff9db5', d: '#e06c98', l: '#ffdae0', line: '#80285a' }, K = { f: '#554a9e', d: '#393076', l: '#9d95ea', line: '#1f1848' }, w = lag * 0.6;
    for (const [x, d] of [[-10, -1], [11, 1], [-4, -1], [5, 1]]) {
      const n = Math.abs(x) > 6 ? 1 : 0, up = foot === d ? 3 : 0;
      stamp(g, ...lit(chain([[x, -11, 5], [x + d * (4 + n * 4), -4 - up, 4.4], [x + d * (6 + n * 8), -2.6 - up, 3.4], [x + d * (7 + n * 11) - w * n, -7 - n * 4 - up, 2]]), P));
    }
    mochi(g, any(oval(0, -22, 18.5, 16), oval(0, -15, 17, 10)), P, -9, -17);
    face(g, 2.5, -16.5, 7.4, s, { mouth: 6.2 });
    const ink = any(both(oval(0, -23, 18.9, 16.4), (x, y) => y < -28.5), limb(-13, -29, -13, -22 + w, 2.8, 2.5), limb(-5, -29, -5, -26, 2.6, 2.2), limb(6, -29, 6, -25.5, 2.4, 2), limb(14, -29, 14, -20 - w, 2.8, 2.6));
    stamp(g, ink, K.f, K.line, [[(x, y) => x > 9 || (y > -26 && x > -8), K.d], [oval(-7, -35, 5.5, 2), K.l], [oval(-13.5, -23 + w, 1, 1.6), K.l]]);
    stamp(g, ...lit(poly([-4 - w * 0.5, -38], [-2 - lag * 1.4, -46 + Math.abs(lag) * 0.5], [4.5 - w * 0.5, -37.5]), K));
  },
  jellylamp(g, s, { lag }) { // 水母燈：燈罩裡住著一盞光，飄帶慢慢晃
    const V = { f: '#aedcff', d: '#70a8ee', l: '#eefbff', line: '#3a5aa8' }, R = { f: '#cbb0fa', d: '#9a7ce0', l: '#f0e5ff', line: '#54408f' };
    for (const [x, n, c] of [[-13, 0, R], [13, 1, R], [-5, 1, V], [5, 0, V]]) stamp(g, ...lit(chain([0, 1, 2, 3, 4].map(i => [x + Math.sin(i * 1.4 + n * 2 + lag) * 2.2 - lag * i * 0.5, -14 + i * 3.4, 3 - i * 0.42])), c, 1));
    const dome = both(oval(0, -19, 20, 19), (x, y) => y < -11 + 2 * Math.abs(Math.sin((x + 20) * 0.315)));
    stamp(g, dome, V.f, V.line, [[(x, y) => ((x + 2.5) / 20) ** 2 + ((y + 21) / 19) ** 2 > 0.86, V.d], [oval(1.5, -20, 14.5, 11.5), '#ffe9a6'], [oval(1.5, -20.5, 11, 8.5), '#fffadf'], [oval(-12, -29, 2.4, 4.4), '#ffffff'], [(x, y) => y > -13.8, R.f], [(x, y) => y > -13.8 && x > 8, R.d]]);
    face(g, 2.5, -22, 7, s, { mouth: 5.6 });
    stamp(g, ...lit(poly([-8, -36.5], [-5, -41], [5, -41], [8, -36.5]), GOLD));
    const ring = both(oval(-lag * 0.5, -44.5, 4.6, 4.2), not(oval(-lag * 0.5, -44.5, 2.2, 2)));
    stamp(g, ring, GOLD.f, GOLD.line);
  },
  cloudsheep(g, s, { foot, lag }) { // 雲朵羊：一整團雲，短腳快要看不到
    const W = { f: '#f1f3ff', d: '#c3c9ee', l: '#ffffff', line: '#6d72b0' }, H = { f: '#f3c27a', d: '#ca8a50', l: '#ffe6ac', line: '#724026' }, S = { f: '#ffe0cc', d: '#efb89e', l: '#fff3e6', line: '#8a5550' }, w = lag * 0.5;
    for (const [x, d] of [[-10, 1], [-4, -1], [6, 1], [12, -1]]) stamp(g, box(x - 1.8, -6, x + 1.8, -(foot === d ? 2.5 : 0)), '#8f7fb4', '#4e4076');
    puffs(g, [[-24 - w, -14, 4.5], [-15, -11, 8], [15, -11, 8], [0, -8, 9], [-16, -20, 8.5], [16, -20, 8.5], [-9 - w * 0.5, -28, 8.5], [9 - w * 0.5, -28, 8.5], [0 - w, -32, 8.5], [0, -18, 14]], W);
    stamp(g, ...ball(2.5, -15.5, 13, 10, S));
    face(g, 2.5, -16, 6.4, s, { mouth: 5.8 });
    puffs(g, [[-5 - w, -26, 5], [9 - w, -26, 5], [2 - w, -28.5, 5.8]], W);
    for (const d of [-1, 1]) { // 捲捲的角
      const X = 2 + d * 13, horn = chain([[X, -24, 3.6], [X + d * 7, -26 - w * d * 0.6, 3.9], [X + d * 11, -20, 3.5], [X + d * 7.5, -15.5, 2.8], [X + d * 5, -19, 1.6]]);
      stamp(g, horn, H.f, H.line, [[(x, y) => !horn(x + 1.5, y + 1.5), H.d], [(x, y) => !horn(x - 1, y - 1), H.l], [(x, y) => every(5)(x + y), H.d]]);
    }
  },
  chimebird(g, s, { lag, flap }) { // 風鈴鳥：圓滾滾的玻璃鈴鐺，短籤在下面甩
    const B = { f: '#90dbf8', d: '#57a8e0', l: '#eafcff', line: '#2c5a94' }, R = { f: '#ff968e', d: '#e06270', l: '#ffd0c4', line: '#842f48' };
    stamp(g, limb(0, -8, -lag * 1.2, -3, 0.6), '#ffffff', B.line);
    const tag = poly([-4.5 - lag * 1.2, -4], [4.5 - lag * 1.2, -4], [4.5 - lag * 2.4, 4], [-4.5 - lag * 2.4, 4]);
    stamp(g, tag, CREAM.f, CREAM.line, [[(x, y) => every(3)(y + 1) && Math.abs(x + lag * 1.8) < 2.6, R.f]]);
    for (const d of [-1, 1]) { const f = any(...[[-10, 0.34], [-2, 0.34], [5, 0.34]].map(([dy, r], i) => leaf(d * 14, -21 + i * 2.5, d * (17 - i * 2), dy - flap * (9 - i * 2), r))); stamp(g, f, B.d, B.line, [[(x, y) => !f(x, y - 1.4), B.f], [(x, y) => !f(x, y + 1.6), '#4a90cc']]); }
    const bell = both(any(oval(0, -23, 17.5, 16.5), poly([-17.5, -23], [17.5, -23], [20.5, -8], [-20.5, -8])), (x, y) => y < -7.6);
    stamp(g, bell, B.f, B.line, [[(x, y) => !bell(x + 3.5, y), B.d], [(x, y) => y > -11.5, '#ffffff'], [(x, y) => y > -11.5 && x > 11, '#cfe2f6'], [oval(-10.5, -31, 2.6, 4.4), '#ffffff'], [(x, y) => Math.abs(y + 34 - Math.sin(x * 0.6) * 1.2) < 0.8 && x > -5, R.f]]);
    face(g, 2.5, -23.5, 7.4, s, { mouth: s === 'hurt' ? 7.5 : 99 });
    stamp(g, ...lit(poly([-1.5, -20.5], [6.5, -20.5], [2.8, -14.5]), GOLD, 1)); // 鳥嘴
    for (const [x, d] of [[-4, -1], [0, 0], [4, 1]]) stamp(g, ...lit(leaf(x * 0.5, -38, d * 5.5 - lag, -8.5 + Math.abs(d) * 2.5, 0.36), R, 1));
  },
  sparkball(g, s, { foot, lag }) { // 雷電球：炸開的毛球，頭髮全部豎起來
    const Y = { f: '#ffde68', d: '#eeab3e', l: '#fffac8', line: '#7f4a1e' }, B = { f: '#6496f6', d: '#4069d2', l: '#bcdcff', line: '#23347e' };
    for (const [x, dx, dy] of [[-12, -13, -9], [-7, -8, -15], [0, -1, -19], [7, 7, -15], [12, 13, -8]]) stamp(g, ...lit(poly([x - 5, -23], [x + dx - lag * 1.1, -27 + dy + Math.abs(lag) * 0.5], [x + 5, -25]), B));
    feet(g, foot, 7, B);
    for (const d of [-1, 1]) stamp(g, ...lit(poly([d * 15, -18], [d * 24, -23 + d * lag * 0.6], [d * 22, -16], [d * 28, -13 + d * lag * 0.6], [d * 15, -9]), B));
    const f = both(fur(0, -16, 18.5, 15, 8, 0.05), (x, y) => y < -0.8);
    stamp(g, f, Y.f, Y.line, [[(x, y) => ((x + 3.5) / 18) ** 2 + ((y + 18.5) / 14.6) ** 2 > 0.86, Y.d], [oval(-7.5, -26, 6, 2.6), Y.l]]);
    face(g, 2.5, -16, 7.2, s, { mouth: 6 });
    for (const [x, y, r] of [[-26, -32 + lag, 0], [23, -37 - lag, 1]]) dots(g, Math.round(x * g.kx) - 2, Math.round(y * g.ky) - 3, r ? ['..yy', '.yy.', 'yyyy', '.yy.', 'yy..'] : ['yy..', '.yy.', 'yyyy', '.yy.', '..yy'], { y: '#fff27a' });
  },
};
export const HOVER = { fogfly: 8, puffer: 6, jellylamp: 6, chimebird: 8 }; // 會飛的離地幾格
const BROW = { mossball: -39, vinemouse: -29, fogfly: -36, cactball: -39, dunelizard: -32, bonefox: -35, puffer: -34, inkling: -38, jellylamp: -39, cloudsheep: -38, chimebird: -38, sparkball: -32 }; // 王冠底邊的高度

// 畫 --------------------------------------------------------------------

function bounds({ w, h, a }) { // [最上面一列, 最左, 最右]。從格子算；把畫布讀回來會卡住整個畫面
  let [top, x0, x1] = [h, w, 0];
  a.forEach((c, i) => {
    if (!c) return;
    top = Math.min(top, Math.floor(i / w));
    x0 = Math.min(x0, i % w);
    x1 = Math.max(x1, i % w);
  });
  return [top, x0, x1];
}
function sprite(id, state, move, i, size = 1, king = false, white = false) {
  return keep(`mob/${id}/${state}/${move}/${i}/${size}/${king}/${white}`, () => {
    if (white) { // 整隻變白：拿畫好的那張塗白就好
      const s = sprite(id, state, move, i, size, king);
      const img = document.createElement('canvas');
      [img.width, img.height] = [s.img.width, s.img.height];
      const x = img.getContext('2d');
      x.drawImage(s.img, 0, 0);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = '#ffffff';
      x.fillRect(0, 0, img.width, img.height);
      return { ...s, img };
    }
    const f = MOVES[move].frames[i];
    const boss = BOSSES[id];
    const [half, foot, low] = boss ? [84, 140, 8] : [Math.ceil(52 * size), Math.ceil(72 * size), 8];
    const g = grid(half * 2, foot + low, foot, half, size * f.kx, size * f.ky);
    if (boss) boss(g, state, f.lag, f.flap);
    else FOES[id](g, state, f);
    if (king) crown(g, -f.lag * 0.4, BROW[id]);
    const hop = Math.round((f.hop + (HOVER[id] ?? 0)) * size);
    return { img: toCanvas(g), foot: foot + hop, mid: half, hop, box: bounds(g) };
  });
}
// 站著不動時有多大：top 腳底到頭頂幾格（含離地），wide 寬幾格，mid 中間偏右幾格
export function mobBox(id, { size = 1, king = false } = {}) {
  const { foot, mid, box: [top, x0, x1] } = sprite(id, 'calm', BOSSES[id] ? 'rest' : 'idle', 0, size, king);
  return { top: foot - top, wide: x1 - x0 + 1, mid: (x0 + x1 + 1) / 2 - mid };
}
// t 播了幾秒；squash 被壓扁後過了幾毫秒；hit 被打後幾毫秒；回傳離地幾格（影子要用）
export function drawMob(ctx, { id, x, y, state = 'dark', walking = false, t = 0, pace = 1, hit = 1e9, squash = hit, size = 1, king = false, flip: turn = false, glare = true }) {
  const boss = Boolean(BOSSES[id]);
  const hurt = squash < SQUASH;
  const move = hurt ? (boss ? 'flinch' : 'hurt') : boss ? (walking ? 'stomp' : 'rest') : HOVER[id] ? 'fly' : walking ? 'walk' : 'idle';
  const s = sprite(id, (boss ? squash : hit) < SQUASH ? 'hurt' : state, move, frameOf(move, hurt ? squash / 1000 : t * pace), size, king, glare && !boss && hit < 55);
  blit(ctx, s, x, y, turn);
  return s.hop;
}
// 先把會用到的圖做好，打到一半才不會頓：每次 next() 做一張
export function* warmMobs(looks) {
  for (const id of [...Object.keys(FOES), ...Object.keys(BOSSES)]) {
    const boss = Boolean(BOSSES[id]);
    for (const { size = 1, king = false } of boss ? [{}] : looks) for (const [state, move] of boss ? [['dark', 'stomp'], ['dark', 'rest'], ['hurt', 'flinch'], ['calm', 'rest']] : [...(king ? [] : [['dark', HOVER[id] ? 'fly' : 'walk'], ['dark', 'idle']]), ['hurt', 'hurt'], ['calm', HOVER[id] ? 'fly' : 'idle']]) for (const i of MOVES[move].frames.keys()) yield sprite(id, state, move, i, size, king);
  }
}
