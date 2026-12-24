// 守路版的怪物：25 種小怪、5 隻 Boss，還有米瑟娜種出來的小苗。夥伴都是人，不在這裡。每個姿勢都由同一組形狀重畫，不縮放、不旋轉。
// 座標：腳底中央是 (0, 0)，往上是負的，臉朝右。dark 被黑霧控制、calm 恢復原狀、hurt 被打
import { any, both, box, chain, dots, every, flip, grid, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { CREAM, GOLD, INK, MOSS, PINK, ball, leaf, lit, puffs } from '../squad/js/art/shade.js';
import { crown } from '../squad/js/art/foes.js';
import { BOSSES as OLD } from '../squad/js/art/bosses.js';
import { blit, keep, toCanvas } from './look.js?v=eff1b26a';
import { puppet } from './wear.js?v=eff1b26a';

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

export const FOES = {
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
  // 以下是要招募才會來的夥伴，不會當怪物出現
  malletbird(g, s, { foot, lag }) { // 木槌鳥：嘴巴就是一把木槌，頭上一撮紅毛
    const R = { f: '#7fb2e8', d: '#5686c6', l: '#c4e2ff', line: '#25406f' }, K = { f: '#ff7a6b', d: '#d94c56', l: '#ffc0a8', line: '#7a2236' }, N = { f: '#d9a066', d: '#ad7040', l: '#f6d29a', line: '#5a3322' }, w = lag * 0.7;
    stamp(g, ...lit(poly([-12, -15], [-26, -20 + w], [-24.5, -15 + w], [-27, -11 + w], [-12, -7]), { ...R, f: R.d, d: '#3f69a6' }));
    for (const [x, dx, dy] of [[-5, -8, -9], [0, -4, -14], [5, 2, -11]]) stamp(g, ...lit(leaf(x, -28, dx - lag, dy + Math.abs(lag) * 0.5, 0.42), K));
    feet(g, foot, 6.5, GOLD);
    mochi(g, any(oval(0, -17, 17, 14.5), oval(0, -11, 17.5, 10.5)), R, -7, -27);
    stamp(g, fur(2, -9, 13, 7.6, 5, 0.07), CREAM.f, null, [[(x, y) => ((x + 0.5) / 13) ** 2 + ((y + 11) / 7.6) ** 2 > 0.85, CREAM.d]]);
    stamp(g, ...lit(oval(-14.5 - Math.abs(w) * 0.6, -13 + w * 0.5, 4.2, 6.8), R));
    face(g, 1, -18.5, 6.6, s, { mouth: 99 });
    stamp(g, ...lit(limb(1.5, -13.5, 15, -11, 2.3, 2), N, 1)); // 槌柄從嘴巴伸出來
    const head = any(oval(18.5, -19, 5.4, 2.6), box(13.1, -19, 23.9, -4), oval(18.5, -4, 5.4, 2.4));
    stamp(g, head, N.f, N.line, [[x => x > 20.5, N.d], [x => x < 15, N.l], [(x, y) => Math.abs(y + 15) < 0.8 || Math.abs(y + 6.5) < 0.8, '#8a5030'], [oval(18.5, -19.2, 3.8, 1.5), '#fbe3b4'], [oval(18.5, -19.2, 1.7, 0.7), N.d]]);
  },
  bottlecrab(g, s, { foot, lag }) { // 瓶子蟹：背著一個漂流瓶當家，瓶子裡的水晃來晃去
    const C = { f: '#ff8a72', d: '#d95a5c', l: '#ffc6a6', line: '#7a2640' }, G = { f: '#c8f1f4', d: '#8fcfe0', l: '#ffffff', line: '#3c7f96' }, w = lag * 0.6;
    const jar = any(oval(-3, -25, 16.5, 14), oval(-3, -20, 16, 11)), neck = poly([-1, -34], [8, -37], [13, -47 + w * 0.3], [3.5, -48.5 + w * 0.3]);
    stamp(g, neck, G.f, G.line, [[x => x > 7.5, G.d]]);
    stamp(g, poly([4.5, -48 + w * 0.3], [12.5, -46 + w * 0.3], [13.5, -52 + w * 0.3], [6, -54 + w * 0.3]), '#d9a066', '#5a3322', [[(x, y) => x > 10, '#ad7040']]);
    stamp(g, any(jar, both(neck, (x, y) => y > -38)), G.f, G.line, [[(x, y) => jar(x, y) && y > -26 + Math.sin(x * 0.35 + lag) * 1.4 + w * x * 0.12, '#5fb4e6'], [(x, y) => jar(x, y) && Math.abs(y + 25.4 - Math.sin(x * 0.35 + lag) * 1.4 - w * x * 0.12) < 0.8, '#e6fbff'], [(x, y) => jar(x, y) && y > -26 && !jar(x + 3, y + 2), '#3f8ccc'], [oval(-11, -31.5, 2.2, 4.2), '#ffffff']]);
    for (const [x, d] of [[-13, -1], [-8, -1], [9, 1], [14, 1]]) stamp(g, chain([[x * 0.7, -7, 2], [x + d * 5, -6 - (foot === d ? 2 : 0), 1.8], [x + d * 7, -0.8 - (foot === d ? 2.5 : 0), 1.3]]), C.d, C.line);
    mochi(g, oval(0, -11.5, 17, 10.5), C, -8, -18.5);
    for (const d of [-1, 1]) { // 兩隻大螯，一開一合
      const [X, Y] = [d * 21, -17 - (d > 0 ? lag : -lag) * 0.5];
      stamp(g, limb(d * 14, -10, X, Y + 3, 2.4), C.d, C.line);
      stamp(g, ...lit(both(oval(X, Y, 6.6, 7), not(poly([X - 1.8 - (s === 'dark' ? 0 : 1), Y - 9], [X + 1.8 + (s === 'dark' ? 0 : 1), Y - 9], [X, Y - 0.5]))), C));
    }
    face(g, 2, -12.5, 6.8, s, { mouth: 5.6, cheek: '#ffd0b0' });
  },
  snailhouse(g, s, { foot, lag }) { // 蝸牛屋：殼是一間小房子，窗戶亮著燈
    const B = { f: '#d6e88e', d: '#a4bf62', l: '#f5ffc6', line: '#4c5e2c' }, R = { f: '#f0776c', d: '#c44a58', l: '#ffb49c', line: '#6e2338' }, W = { f: '#fff0d2', d: '#e3bf92', l: '#ffffff', line: '#7d5a44' }, w = lag * 0.6;
    stamp(g, ...lit(chain([[-6, -5, 5], [-18, -3.6, 3.6], [-27 - w, -2, 1.6]]), B));
    stamp(g, box(-15, -48, -9.5, -35), '#c98a68', '#5e3429', [[x => x > -12, '#a0634c'], [(x, y) => y < -45.5, '#f2c8a0']]); // 煙囪
    const wall = any(oval(-2, -19, 17.5, 12), box(-18.5, -28, 14.5, -16));
    stamp(g, wall, W.f, W.line, [[(x, y) => x > 9 || !wall(x + 2, y), W.d], [(x, y) => every(6)(x + 2) && y < -22 && y > -28, W.d]]);
    const roof = poly([-24, -26], [-13, -38], [-2, -47], [9, -38], [20, -26], [14, -23.5], [-2, -26], [-18, -23.5]);
    stamp(g, roof, R.f, R.line, [[(x, y) => !roof(x + 3, y + 1.5), R.d], [(x, y) => !roof(x - 1.5, y - 1.5), R.l], [(x, y) => every(4)(y) && every(6, every(8)(y) ? 0 : 3)(x), R.d]]);
    stamp(g, oval(-2, -34, 4.2, 4.2), GOLD.f, W.line, [[(x, y) => Math.abs(x + 2) < 0.6 || Math.abs(y + 34) < 0.6, W.line], [oval(-3.6, -35.6, 1, 1), '#ffffff']]);
    for (const d of [-1, 1]) { stamp(g, limb(3 + d * 7, -13, 3 + d * 12 - w, -23, 1.5, 1.2), B.f, B.line); stamp(g, ...ball(3 + d * 12.4 - w, -24.5, 2.8, 2.8, { ...B, f: '#f0f8b8' })); }
    mochi(g, any(oval(3, -10, 15.5, 9.6), oval(2, -5, 17, 5 + (foot ? 0.4 : 0))), B, -4, -16);
    face(g, 5, -10.5, 6.6, s, { mouth: 5.4 });
  },
  potsnake(g, s, { foot, lag }) { // 陶罐蛇：住在罐子裡，探出頭來吐火
    const P = { f: '#d97b50', d: '#a8523e', l: '#f7b487', line: '#5c2723' }, V = { f: '#b98be6', d: '#8a5fc4', l: '#e6ccff', line: '#43286c' }, w = lag * 0.7, h = foot ? -1 : 0;
    stamp(g, ...lit(chain([[-9, -14, 2.8], [-18, -20, 2.6], [-22 - w, -28, 2.2], [-17 - w, -32, 1.4]]), V)); // 尾巴尖從罐口伸出來
    const neck = chain([[0, -10, 7.5], [-1.5 + w * 0.4, -20, 7.5], [2 + w * 0.7, -27, 8]]);
    stamp(g, neck, V.f, V.line, [[(x, y) => !neck(x + 3, y), V.d], [(x, y) => x > -2 && x < 6 && every(3)(y), '#ffe6a4']]);
    const pot = any(both(oval(0, -8, 17.5, 11.5), (x, y) => y > -17 && y < -0.6), poly([-10, -18], [10, -18], [13, -14], [-13, -14]));
    stamp(g, pot, P.f, P.line, [[(x, y) => !pot(x + 4, y + 1), P.d], [(x, y) => Math.abs(y + 8 - Math.abs(((x + 60) % 6) - 3) * 1.1) < 0.9, '#ffe6c0'], [(x, y) => Math.abs(y + 3) < 0.6, '#8a3c34'], [oval(-10.5, -11.5, 2, 2.6), P.l]]);
    const rim = both(oval(0, -17.5, 13.5, 3.4), (x, y) => y > -18.5);
    stamp(g, rim, P.f, P.line, [[(x, y) => y > -16, P.d], [(x, y) => x < -4 && y < -16, P.l]]);
    const X = w * 0.8, Y = h; // 頭
    mochi(g, any(oval(2 + X, -33 + Y, 16, 11.5), oval(3 + X, -29 + Y, 15, 8)), V, -6 + X, -40 + Y, [[any(oval(-3 + X, -42 + Y, 2.6, 1.6), oval(6 + X, -43 + Y, 2.8, 1.4)), '#ffe08a']]);
    if (s !== 'hurt') { const t = lag > 0 ? 1 : 0; dots(g, Math.round((4 + X) * g.kx) - 1, Math.round((-25.5 + Y) * g.ky), ['.r.', '.r.', '.r.', 'r.r'].slice(t), { r: '#ff4f70' }); }
    face(g, 4 + X, -33 + Y, 6.8, s, { mouth: 5.6 });
  },
  papercrane(g, s, { lag, flap }) { // 紙鶴：摺紙的稜角和摺痕，一身碎花紙
    const W = { f: '#f8f7ff', d: '#c9cff2', l: '#ffffff', line: '#5f69ac' }, R = { f: '#ff9cae', d: '#e06a8c', l: '#ffd6da', line: '#8c2f58' }, w = lag * 0.6;
    for (const d of [-1, 1]) { // 翅膀：一大一小兩個三角形
      const tip = [d * 32, -41 - flap * 9], f = poly([d * 5, -27], tip, [d * 27, -17 - flap * 4], [d * 10, -9]), fold = poly([d * 5, -27], tip, [d * 15, -17]);
      stamp(g, f, W.f, W.line, [[(x, y) => (d > 0) !== fold(x, y), W.d], [(x, y) => { const [a, b] = [Math.round(x), Math.round(y)]; return (a * 2 + b * 5) % 11 === 0; }, R.f]]);
    }
    stamp(g, poly([-9, -14], [-20 - w, -33 + lag], [-3, -22]), R.f, R.line, [[(x, y) => y > -20 + x * 0.3, R.d]]); // 尾巴
    const neck = poly([6, -26], [12 - w, -46 + Math.abs(lag) * 0.4], [16 - w, -45 + Math.abs(lag) * 0.4], [15, -20]);
    stamp(g, neck, W.f, W.line, [[(x, y) => x > 11.8 - w * 0.3, W.d]]);
    stamp(g, poly([10.5 - w, -46 + Math.abs(lag) * 0.4], [15 - w, -47 + Math.abs(lag) * 0.4], [25 - w, -41 + Math.abs(lag) * 0.4], [14.5 - w, -41.5 + Math.abs(lag) * 0.4]), R.f, R.line, [[(x, y) => y > -43, R.d]]); // 頭和嘴
    const body = poly([-16, -17], [-11.5, -28], [0, -31], [12.5, -28], [17.5, -17], [12, -7], [1, -1.5], [-10.5, -7]);
    stamp(g, body, W.f, W.line, [[(x, y) => y > -5.5 - Math.abs(x) * 0.62 + 2.5 && y > -17, W.d], [(x, y) => Math.abs(y + 28.5 - Math.abs(x) * 0.5) < 0.6 && y < -21, W.d], [(x, y) => { const [a, b] = [Math.round(x), Math.round(y)]; return y > -9 && (a * 3 + b * 5) % 13 === 0; }, R.f], [poly([-13, -27], [-4, -30], [-9, -24]), R.l]]);
    face(g, 2, -18.5, 6.8, s, { mouth: 5.8 });
  },
  beehive(g, s, { foot, lag }) { // 蜂巢球：一圈一圈的蜂窩，蜂蜜從頭上流下來，兩隻蜜蜂繞著飛
    const H = { f: '#f7bf4f', d: '#d18a34', l: '#ffe79a', line: '#6e3c1c' }, M = { f: '#ffb02e', d: '#e07c1c', l: '#fff0a0', line: '#8a4312' }, w = lag * 0.6;
    feet(g, foot, 7, { ...H, f: '#b97a3a', d: '#8f5728' });
    const rows = [oval(0, -6.5, 15, 5.6), oval(0, -13.5, 18.5, 6.4), oval(0, -21.5, 17.5, 6.6), oval(0, -29, 13, 5.6), oval(0, -35, 7.5, 4)], hive = any(...rows);
    stamp(g, hive, H.f, H.line, [[(x, y) => !hive(x + 3.5, y + 1), H.d], [(x, y) => [-10, -17.5, -25.5, -32.3].some(k => Math.abs(y - k + (x / 18) ** 2 * 1.2) < 0.7), H.d], [(x, y) => rows.some((f, i) => f(x, y) && !f(x - 1, y - 2) && x < -4 && i > 0), H.l]]);
    stamp(g, oval(2.5, -15, 13.5, 8.6), CREAM.f, H.line, [[(x, y) => ((x - 0.5) / 13.5) ** 2 + ((y + 17) / 8.6) ** 2 > 0.8, CREAM.d]]);
    const honey = any(oval(0, -36.5, 9, 4.6), limb(-7, -36, -8.5, -27 + w, 3, 2.3), limb(0, -36, 1, -31, 3, 2.2), limb(7, -35, 9.5, -25.5 - w, 3, 2.4));
    stamp(g, honey, M.f, M.line, [[(x, y) => !honey(x + 2, y + 1), M.d], [any(oval(-4, -38.5, 3, 1), oval(-9, -29 + w, 0.9, 1.8)), M.l]]);
    stamp(g, ...lit(leaf(1, -40, 10 - lag, -6, 0.36), MOSS)); stamp(g, ...lit(leaf(0, -40, -8 - lag, -5, 0.36), MOSS));
    face(g, 2.5, -15.5, 6.8, s, { mouth: 5.4 });
    for (const [x, y, r] of [[-25, -31 + lag * 1.5, 1], [22, -39 - lag * 1.5, 0]]) dots(g, Math.round(x * g.kx) - 3, Math.round(y * g.ky) - 3, r ? BEE : flip(BEE), BEEKEY);
  },
  drumbear(g, s, { foot, lag }) { // 雷鼓熊：肚子就是一面鼓，背上一圈小雷鼓
    const B = { f: '#8a9ce6', d: '#6273c4', l: '#c9d5ff', line: '#28316e' }, R = { f: '#f0606c', d: '#c03c58', l: '#ffaa9c', line: '#6a1c38' }, w = lag * 0.6;
    const ring = both(oval(0, -26, 27, 23), both(not(oval(0, -26, 25, 21)), (x, y) => y < -20));
    stamp(g, ring, GOLD.f, GOLD.line, [[(x) => x > 8, GOLD.d]]);
    for (const [x, y] of [[-25, -27], [-14, -45], [14, -45], [25, -27]]) { stamp(g, oval(x - w * 0.6, y, 6.4, 6.4), R.f, R.line, [[(i, j) => i > x + 3 - w * 0.6 || j > y + 3.6, R.d]]); stamp(g, oval(x - w * 0.6, y, 4, 4), CREAM.f, null, [[(i, j) => Math.abs(i - x + w * 0.6 + (j - y) * 0.5) < 0.8, '#4f7ff0']]); }
    feet(g, foot, 8, { ...B, f: B.d, d: '#4a58a4' });
    for (const d of [-1, 1]) { stamp(g, ...ball(d * 12, -34 + Math.abs(w) * 0.5, 5.4, 5.2, B)); stamp(g, oval(d * 12, -33.4 + Math.abs(w) * 0.5, 2.8, 2.8), PINK.f, null); }
    mochi(g, any(oval(0, -24, 16.5, 12), oval(0, -12, 18, 11.5)), B, -8, -31);
    stamp(g, oval(1.5, -8.5, 13, 8), R.f, R.line, [[(x, y) => ((x + 1) / 13) ** 2 + ((y + 10.5) / 8) ** 2 > 0.95, R.d]]); // 鼓
    stamp(g, oval(1.5, -9, 10.6, 6), CREAM.f, '#8a2c48', [[(x, y) => ((x + 0.5) / 10.6) ** 2 + ((y + 10.4) / 6) ** 2 > 0.85, CREAM.d], [any(poly([3.5, -14], [-1.5, -8.5], [1.5, -8.5]), poly([1, -9.5], [4.8, -9.5], [-0.6, -4])), '#4f7ff0']]);
    stamp(g, oval(2.5, -20.2, 7.2, 4.4), CREAM.f, null, [[(x, y) => y > -17.6, CREAM.d]]);
    face(g, 2.5, -24.5, 7, s, { mouth: 6.4 });
    dots(g, Math.round(2.5 * g.kx) - 2, Math.round(-21.5 * g.ky), ['nnnn', '.nn.'], { n: B.line });
    for (const d of [-1, 1]) { // 手拿鼓棒
      const up = d * lag > 0 ? 5 : 0;
      stamp(g, limb(d * 17, -13 - up, d * 26, -20 - up, 1.3), '#d9a066', '#5a3322'); stamp(g, ...ball(d * 27, -21 - up, 2.8, 2.8, CREAM)); stamp(g, ...ball(d * 16.5, -12 - up, 4.4, 4, B));
    }
  },
  isleturtle(g, s, { foot, lag }) { // 島龜：背上是一座小島，有草地、沙灘和一棵椰子樹
    const T = { f: '#7fd8bd', d: '#4aa89c', l: '#d2fbe2', line: '#1d5560' }, S = { f: '#ffe3a4', d: '#e0b36c', l: '#fff8d8', line: '#7a5230' }, E = { f: '#c98a5e', d: '#96603f', l: '#ecbc8c', line: '#4f2e28' }, w = lag * 0.6;
    stamp(g, ...lit(leaf(-22, -8, -11, 3 + w, 0.4), T)); // 尾巴
    for (const [x, d] of [[-17, -1], [17, 1]]) stamp(g, ...lit(chain([[x, -8, 5.4], [x + d * 6, -4 - (foot === d ? 2.5 : 0), 5], [x + d * 11, -2.6 - (foot === d ? 3 : 0), 2.8]]), T));
    const trunk = chain([[-7, -34, 2.6], [-6, -42, 2.1], [-2 - w * 0.6, -50, 1.8]]); // 椰子樹
    stamp(g, trunk, E.f, E.line, [[(x, y) => every(3)(y), E.d]]);
    for (const [dx, dy] of [[-14, -1], [-10, -8], [2, -10], [12, -6], [13, 3], [-9, 6]]) stamp(g, ...lit(leaf(-2 - w * 0.6, -50, dx - lag * 0.8, dy + Math.abs(lag) * 0.5, 0.3), MOSS));
    for (const [x, y] of [[-4, -48], [0.6, -47.4]]) stamp(g, oval(x - w * 0.6, y, 2.1, 2.1), E.d, E.line);
    const isle = both(oval(0, -15, 25, 21.5), (x, y) => y < -7);
    stamp(g, isle, E.f, E.line, [[(x, y) => !isle(x + 4, y + 1), E.d], [(x, y) => y > -20 && (Math.abs(((x + 60) % 12) - 6 - (y + 14) * 0.4) < 0.7), E.d], [(x, y) => y < -20 + Math.sin(x * 0.42) * 1.3, S.f], [(x, y) => y < -20 + Math.sin(x * 0.42) * 1.3 && x > 13, S.d],
      [(x, y) => y < -25 + Math.sin(x * 0.55 + 1) * 1.6, MOSS.f], [(x, y) => y < -25 + Math.sin(x * 0.55 + 1) * 1.6 && x > 8, MOSS.d], [oval(-9, -32, 5, 1.8), MOSS.l], [(x, y) => Math.abs(y + 9) < 1.2, S.f]]);
    dots(g, Math.round(9 * g.kx), Math.round(-33 * g.ky), ['.w.', 'wyw', '.w.'], { w: '#ffffff', y: '#ffd257' }); dots(g, Math.round(-17 * g.kx), Math.round(-27 * g.ky), ['.p.', 'pyp', '.p.'], { p: '#ff9db4', y: '#ffd257' });
    mochi(g, any(oval(4, -13, 15.5, 11.5), oval(4, -8.5, 16, 8.2)), T, -4, -20.5);
    stamp(g, oval(6, -4.6, 9, 3.2), CREAM.f, null);
    face(g, 6, -13, 7, s, { mouth: 5.8 });
  },
  hellpup(g, s, { foot, lag }) { // 炭尾犬：四隻腳的小地獄犬，尾巴尖燒著，跑起來一路掉火星
    const B = { f: '#5c4c6c', d: '#403450', l: '#8c7a9c', line: '#1e1628' }, E = { f: '#ff8a3c', d: '#dc5a28', l: '#ffd88a', line: '#7a2a1c' }, w = lag * 0.7;
    const tail = chain([[-15, -14, 3.4], [-23, -18, 3], [-26 - w, -26, 2.2]]); stamp(g, ...lit(tail, B));
    stamp(g, poly([-30 - w, -25], [-31 - w, -31], [-27 - w * 1.4, -42], [-23 - w, -33], [-21 - w, -26], [-25 - w, -23]), E.f, E.line, [[poly([-28 - w, -26], [-28 - w, -31], [-26 - w * 1.2, -36], [-24 - w, -31], [-24 - w, -26]), E.l]]);
    for (const [x, k] of [[-12, 1], [-5, -1], [6, 1], [13, -1]]) { const up = foot === k ? 3 : 0, f = any(limb(x, -9, x + (foot ? k * foot * 1.6 : 0), -3 - up, 3), oval(x + 1.4 + (foot ? k * foot * 1.6 : 0), -2 - up, 4, 2.2)); stamp(g, f, k > 0 ? B.d : B.f, B.line, [[(i, j) => j > -4 - up, E.d]]); }
    mochi(g, any(oval(-3, -13, 16, 8.6), oval(3, -14, 13, 8.4)), B, -9, -18, [[(x, y) => y < -18.5 && Math.abs(((x + 60) % 6) - 3) < 1.1 && x < 4, E.f]]); // 背上一條一條的炭火
    for (const d of [-1, 1]) { const f = poly([7 + d * 6, -33], [7 + d * 13 - w * 0.4, -44 + Math.abs(w) * 0.6], [7 + d * 14, -28]); stamp(g, f, B.f, B.line, [[poly([7 + d * 8, -33], [7 + d * 12 - w * 0.4, -40 + Math.abs(w) * 0.6], [7 + d * 12.4, -30]), E.f]]); }
    mochi(g, any(oval(7, -26, 14.5, 11), oval(9, -21, 13, 7.4)), B, 0, -32);
    stamp(g, oval(11, -19.6, 8.4, 4.8), CREAM.f, null, [[(x, y) => y > -17.4, CREAM.d]]); // 口鼻
    face(g, 10, -26, 6.4, s, { mouth: 6.6 }); dots(g, Math.round(10 * g.kx) - 1, Math.round(-22.6 * g.ky), ['kkk', '.k.'], { k: B.line });
    stamp(g, ...ball(6, -13, 3, 3, GOLD)); // 項圈上的鈴鐺
  },
  kettle(g, s, { foot, lag }) { // 鐵鍋怪：一口倒扣著長了腳的大鍋，蓋子一直在跳
    const I = { f: '#74789c', d: '#545878', l: '#b4b8d4', line: '#24263e' }, w = lag * 0.6, up = Math.abs(lag) * 0.9;
    feet(g, foot, 8, { ...I, f: I.d, d: '#3e4260' });
    for (const d of [-1, 1]) stamp(g, both(oval(d * 19, -19, 5.4, 5.4), not(oval(d * 19, -19, 2.8, 2.8))), I.d, I.line, [[(x, y) => y < -21, I.f]]); // 兩邊的把手
    for (const [x, h] of [[-9, 5], [1, 8], [10, 4]]) stamp(g, oval(x + w * 0.4, -30 - h * 0.4 - up, 3.4, 3), '#fff2c4', '#d86a34', [[(i, j) => j > -30 - up, '#ffb84c']]); // 冒泡的湯
    const pot = any(oval(0, -13, 19.5, 12.6), box(-17.5, -26, 17.5, -14)); stamp(g, both(pot, (x, y) => y < -0.8), I.f, I.line, [[(x, y) => !pot(x + 3.6, y + 2), I.d], [oval(-10, -19, 2.4, 5), I.l], [(x, y) => y > -5 && Math.sin(x * 0.9) * 1.6 + y > -4, '#ff8a3c']]);
    stamp(g, limb(-18.6, -26.4, 18.6, -26.4, 1.9), I.l, I.line, [[(x, y) => y > -26, I.f]]);
    const lid = both(oval(0, -28 - up, 17, 8.4), (x, y) => y < -28 - up + w * x * 0.04); stamp(g, lid, I.f, I.line, [[(x, y) => !lid(x + 3, y + 1), I.d], [oval(-7, -33 - up, 4, 1.3), I.l]]); stamp(g, ...ball(0, -38 - up, 3, 2.8, { f: '#f0606c', d: '#c03c58', l: '#ffb0a8', line: '#6a1c38' }));
    face(g, 2, -17, 7, s, { mouth: 6 });
  },
  wisp(g, s, { lag, flap }) { // 鬼火：一團青色的火，中間一張臉，飛來飛去
    const w = lag, C = { f: '#58d4c8', d: '#2f9cac', l: '#c8fff0', line: '#1a5470' };
    const tongue = (k, dy) => poly([-14 * k, -14], [-16 * k, -22], [-12 * k - w * 0.4, -33 * k - 2 + dy], [-7 * k, -27], [-3 * k - w, -47 * k + dy - flap], [4 * k, -31], [9 * k - w * 0.6, -39 * k + dy + flap], [13 * k, -28], [16 * k, -20], [14 * k, -13]);
    const f = any(tongue(1, 0), oval(0, -14, 15.6, 12)); stamp(g, f, C.f, C.line, [[(x, y) => !f(x + 3, y + 2), C.d], [(x, y) => !f(x - 2, y - 1) && y > -30, C.l]]);
    stamp(g, any(tongue(0.7, 3), oval(0, -13, 11.6, 9)), C.l, null, [[any(tongue(0.44, 5), oval(1, -12, 8.6, 6.6)), '#ffffff']]);
    for (const d of [-1, 1]) stamp(g, chain([[d * 13, -13, 3], [d * 19, -16 - flap * 3, 2.4], [d * 23, -21 - flap * 5, 1.2]]), C.f, C.line, [[(x) => d > 0 && x > 18, C.d]]);
    for (const [x, y] of [[-20, -36], [18, -41], [23, -6]]) dots(g, x - Math.round(w), y + Math.round(flap * 2), ['.c.', 'cwc', '.c.'], { c: C.f, w: '#ffffff' });
    face(g, 1.5, -16, 6.4, s, { mouth: 5.6, cheek: '#8fb8ff' });
  },
  lavahog(g, s, { foot, lag }) { // 岩漿豬：背上一塊一塊冷掉的石頭，縫裡流著岩漿
    const R = { f: '#6a5564', d: '#4a3a4a', l: '#9c8490', line: '#281c2c' }, P = { f: '#f08a6c', d: '#c85a50', l: '#ffc4a0', line: '#702a34' }, w = lag * 0.5;
    stamp(g, chain([[-20, -16, 1.8], [-25, -20, 1.7], [-22 - w, -24, 1.5], [-26 - w, -27, 1]]), P.f, P.line); // 捲尾巴
    for (const [x, k] of [[-13, 1], [-6, -1], [8, 1], [14, -1]]) stamp(g, ...ball(x + 1, -2.4 - (foot === k ? 2.5 : 0), 4.6, 3.4, { ...P, f: P.d, d: '#9c3c44' }));
    const body = any(oval(0, -15, 21, 13.6), oval(5, -13, 18, 11.6)); mochi(g, both(body, (x, y) => y < -1), P, 6, -21);
    const shell = both(any(oval(-4, -19, 20.5, 14), oval(-6, -25, 14, 10)), (x, y) => y < -13 + Math.sin(x * 0.7) * 1.6 && x < 2 + (y + 22) * 0.2);
    stamp(g, shell, R.f, R.line, [[(x, y) => { const c = Math.abs(((x + y * 0.5 + 90) % 11) - 5.5) < 0.9 || Math.abs(((y - x * 0.24 + 90) % 9) - 4.5) < 0.8; return c; }, '#ff9a3c'], [(x, y) => !shell(x + 3, y + 2), R.d], [(x, y) => !shell(x - 1.4, y - 1.6), R.l]]);
    for (const [x, y, h] of [[-15, -31, 7], [-7, -35, 9], [2, -33, 7]]) stamp(g, poly([x - 4, y + 3], [x - 1 - w, y - h], [x + 4, y + 3]), R.f, R.line, [[(i) => i > x, R.d], [(i, j) => j > y + 1, '#ff9a3c']]);
    for (const d of [-1, 1]) stamp(g, ...lit(poly([10 + d * 6, -24], [10 + d * 12 - w, -33 + Math.abs(w)], [10 + d * 13, -21]), P));
    face(g, 9, -17, 6.8, s, { mouth: 8 });
    stamp(g, oval(9.6, -11.6, 5.4, 3.4), P.l, P.line, [[(x, y) => y > -10.4, P.f]]); for (const x of [7, 11]) dots(g, Math.round(x * g.kx), Math.round(-12 * g.ky), ['k', 'k'], { k: P.line });
    for (const d of [-1, 1]) stamp(g, poly([9.6 + d * 6, -8], [9.6 + d * 9, -14], [9.6 + d * 9.4, -8]), '#fff6e2', '#80604e');
  },
  chilibomb(g, s, { foot, lag }) { // 辣椒球：圓滾滾的紅辣椒，氣到頭頂冒火，碰到就爆
    const C = { f: '#f0484c', d: '#b82c44', l: '#ff9c80', line: '#5c1428' }, w = lag * 0.7;
    feet(g, foot, 7, { ...MOSS, f: MOSS.d, d: '#3c7a40' });
    const tip = chain([[-12, -9, 6], [-20, -8, 4], [-26 - w, -13, 2.4], [-28 - w * 1.4, -20, 1]]); stamp(g, ...lit(tip, C));
    mochi(g, any(oval(0, -16, 18.5, 14.6), oval(2, -11, 17, 10.4)), C, -7, -25, [[(x, y) => ((x + 8) / 3) ** 2 + ((y + 17) / 7) ** 2 < 1, C.l]]);
    const cap = both(oval(0, -28, 13.6, 7), (x, y) => y < -27 + Math.abs(((x + 60) % 7) - 3.5) * 1.1); stamp(g, cap, MOSS.f, MOSS.line, [[(x) => x > 4, MOSS.d], [(x, y) => !cap(x, y - 1.4), MOSS.l]]);
    stamp(g, chain([[0, -33, 2.4], [2 + w * 0.4, -39, 2], [7 + w, -42, 1.8]]), MOSS.d, MOSS.line);
    const [X, Y] = [8 + w, -43]; stamp(g, poly([X - 4, Y + 1], [X - 5, Y - 4], [X - w * 0.6, Y - 13], [X + 5, Y - 4], [X + 4, Y + 1]), '#ff8a3c', '#8c2a24', [[poly([X - 2, Y + 1], [X - 2.6, Y - 3], [X - w * 0.3, Y - 8], [X + 2.6, Y - 3], [X + 2, Y + 1]), '#fff2a8']]);
    face(g, 2.5, -15.5, 7, s, { mouth: 6 });
  },
  sprout(g, s, { lag }) { // 小苗：不是怪，是米瑟娜留下來擋路的小蘑菇，頭上兩片嫩葉
    const w = lag * 0.6, cap = both(oval(-w * 0.5, -15, 11.5, 11), box(-14, -28, 14, -14));
    for (const [dx, dy] of [[-7, -5], [7, -6]]) stamp(g, ...lit(leaf(-w * 0.5, -25, dx - w, dy, 0.4), MOSS, 1));
    mochi(g, any(oval(0, -6, 7.6, 6), box(-6, -14, 6, -5)), CREAM, -3, -11);
    mochi(g, cap, PINK, -5, -22, [[any(oval(-w * 0.5 + 4, -20, 2.4, 1.9), oval(-w * 0.5 - 6, -16.6, 1.8, 1.4), oval(-w * 0.5, -25, 1.6, 1.1)), '#fff4dc']]);
    const X = Math.round(-1 * g.kx), Y = Math.round(-9 * g.ky), k = { L: INK, w: '#ffffff', c: '#ff9aa2' };
    dots(g, X - 4, Y, s === 'hurt' ? ['L.L...L.L', '.L.....L.', 'L.L...L.L'] : ['.wL...wL.', '.LL...LL.', '.LL...LL.'], k);
    dots(g, X - 5, Y + 4, ['cc..L.L..cc', '.....L.....'], k);
  },
};
// 刻洛斯：三顆頭的地獄犬，塔塔羅的看門狗。四隻腳著地，三顆頭各看各的；q 是呼吸
function cerbos(g, s, w, q) {
  const B = { f: '#544468', d: '#3a2e4c', l: '#8a78a0', line: '#181022' }, E = { f: '#ff8a3c', d: '#dc5a28', l: '#ffe08a', line: '#7a2a1c' }, M = { f: '#ff7044', d: '#c43c38', l: '#ffb45c', line: '#5c1c28' };
  const fire = (x, y, k, t) => { const f = z => poly([x - 5 * k * z, y], [x - 6 * k * z, y - 6 * k * z], [x - 2 * k * z + t, y - 11 * k * z], [x + t * 1.6, y - 18 * k * z], [x + 3 * k * z + t, y - 10 * k * z], [x + 6 * k * z, y - 6 * k * z], [x + 5 * k * z, y]); stamp(g, f(1), E.f, E.line); stamp(g, f(0.62), E.l, null); };
  const tail = chain([[-36, -30, 7], [-52, -36, 6], [-60 - w, -50, 5], [-56 - w * 2, -64, 3.4]]); stamp(g, ...lit(tail, B, 2)); fire(-56 - w * 2, -62, 1.3, -w);
  for (const [x, k] of [[-30, 0], [26, 1]]) { const f = any(limb(x, -28, x - 2, -8, 9, 7), oval(x + 2, -5, 10, 5.4)); stamp(g, f, B.d, B.line, [[(i, j) => j > -4, '#2a2038']]); } // 遠的那兩隻腳
  const body = any(oval(-8, -36, 40, 22), oval(18, -38, 28, 23)); stamp(g, body, B.f, B.line, [[(x, y) => !body(x + 5, y + 5), B.d], [(x, y) => !body(x - 2, y - 2.6), B.l], [(x, y) => y < -44 && Math.abs(((x + y * 0.4 + 120) % 13) - 6.5) < 1.6 && x < 6, E.f]]);
  for (const [i, x] of [-42, -30, -18, -6].entries()) fire(x, -53 - (i === 1 || i === 2 ? 4 : 0) + Math.abs(i - 1.5), 0.86, -w * 0.8); // 背上的火鬃
  for (const [x, k] of [[-20, 1], [38, 0]]) { const up = (w > 0) === (k > 0) && w ? 2 : 0, f = any(limb(x, -30, x + 2, -8 - up, 10, 8), oval(x + 5, -5.6 - up, 12, 6)); stamp(g, f, B.f, B.line, [[(i, j) => !f(i + 3, j + 1), B.d], [(i, j) => j > -4.4 - up, '#2a2038']]); for (const d of [-4, 2, 8]) stamp(g, poly([x + 5 + d - 2, -4 - up], [x + 5 + d + 3, 0.6 - up], [x + 5 + d + 2.6, -5 - up]), '#fff2dc', '#6c5444'); }
  const head = (x, y, r, k) => { // 一顆狗頭：k 1 中間那顆比較大
    for (const d of [-1, 1]) { const f = poly([x + d * r * 0.42, y - r * 0.7], [x + d * r * 1.02 - w * 0.5, y - r * 1.8 + Math.abs(w) * 0.6], [x + d * r * 1.04, y - r * 0.2]); stamp(g, f, B.f, B.line, [[poly([x + d * r * 0.62, y - r * 0.7], [x + d * r * 0.92 - w * 0.5, y - r * 1.4 + Math.abs(w) * 0.6], [x + d * r * 0.92, y - r * 0.34]), M.f], [i => d > 0 && i > x + r * 0.96, B.d]]); }
    const f = any(oval(x, y, r * 1.08, r * 0.94), oval(x + 1, y + r * 0.46, r * 0.98, r * 0.66)); stamp(g, f, B.f, B.line, [[(i, j) => !f(i + r * 0.24, j + r * 0.2), B.d], [oval(x - r * 0.46, y - r * 0.58, r * 0.36, r * 0.13), B.l], [(i, j) => Math.abs(i - x) < r * 0.12 && j < y - r * 0.34, E.f]]);
    const jaw = oval(x + r * 0.1, y + r * 0.52, r * 0.68, r * 0.46); stamp(g, jaw, '#cbb6c4', B.line, [[(i, j) => j > y + r * 0.72, '#9c849c']]);
    eyes(g, x, y - r * 0.06, r * 0.5, r * 0.25, s);
    stamp(g, oval(x + r * 0.1, y + r * 0.26, r * 0.2, r * 0.13), B.line, null, [[(i, j) => i < x && j < y + r * 0.26, '#8a78a0']]);
    if (s === 'dark') { stamp(g, both(oval(x + r * 0.1, y + r * 0.5, r * 0.46, r * 0.36), (i, j) => j > y + r * 0.5), E.f, M.line, [[(i, j) => j > y + r * 0.66, E.l]]); for (const d of [-1, 1]) stamp(g, poly([x + r * 0.1 + d * r * 0.3 - 2, y + r * 0.48], [x + r * 0.1 + d * r * 0.3 + 2, y + r * 0.48], [x + r * 0.1 + d * r * 0.3, y + r * 0.74]), '#ffffff', null); }
    else for (let i = -Math.round(r * 0.3); i <= Math.round(r * 0.3); i++) dots(g, Math.round(x + r * 0.1) + i, Math.round(y + r * 0.6 + (s === 'hurt' ? Math.abs(i) * 0.4 : -Math.abs(i) * 0.3)), ['L'], { L: B.line });
    if (k) for (const [i, n] of [[-0.5, 0.7], [0, 1], [0.5, 0.7]]) fire(x + i * r, y - r * 0.86 + Math.abs(i) * 3, n, -w * 0.6);
  };
  const b = q * 0.6; head(-2 + w * 0.4, -66 + b, 15, 0); head(52 - w * 0.4, -60 - b, 15, 0); head(26, -72 + b * 0.5, 20, 1);
  const neck = chain([[8, -46, 4], [26, -42, 4.4], [44, -46, 4]]); stamp(g, neck, M.d, M.line, [[(x) => every(6)(x), GOLD.f], [(x, y) => !neck(x, y - 1.6), M.f]]); stamp(g, ...ball(26, -37, 6, 6, GOLD)); dots(g, 24, -38, ['LLLLL', '..L..'], { L: GOLD.line });
}
export const BOSSES = { ...OLD, cerbos };
// 大眼睛，跟其他 Boss 同一種
function eyes(g, x, y, gap, r, s) {
  for (const d of [-1, 1]) {
    const X = x + d * gap;
    if (s === 'hurt') stamp(g, any(limb(X + d * r, y - r * 0.8, X - d * r * 0.8, y, 0.9), limb(X - d * r * 0.8, y, X + d * r, y + r * 0.8, 0.9)), '#f0dcff', null);
    else if (s === 'calm') stamp(g, oval(X, y, r, r * 1.15), '#2c1c3c', INK, [[oval(X - r * 0.3, y - r * 0.42, r * 0.42, r * 0.42), '#ffffff']]);
    else { stamp(g, both(oval(X, y, r * 1.1, r * 1.1), (i, j) => j > y - r * 0.5 + d * (X - i) * 0.45), '#ff4fc8', INK, [[oval(X, y + r * 0.3, r * 0.5, r * 0.5), '#ffd9f7']]); stamp(g, limb(X + d * r * 1.25, y - r * 1.35, X - d * r * 0.9, y - r * 0.25, 1), INK, null); }
  }
}
// 靈體：恩黛娜用符片請出來的小幫手，不是怪。一片青色的紗，額頭貼著符，拖著兩條飄帶；i 是第幾格
export const soul = i => keep(`soul/${i}`, () => {
  const g = grid(26, 30, 28, 13), C = { f: '#a8f4dc', d: '#5cc8b4', l: '#ffffff', line: '#1c6c6c' }, w = [0, 1, 0, -1][i];
  for (const d of [-1, 1]) stamp(g, chain([[d * 5, -10, 2.4], [d * 8 + w, -4, 1.8], [d * 6 + w * 2, 0, 0.8]]), C.f, C.line);
  const f = any(oval(0, -16, 8, 8.4), poly([-7.6, -15], [7.6, -15], [6 + w, -5], [2 + w, -8], [w, -3], [-3 + w, -8], [-6 + w, -5])); stamp(g, f, C.f, C.line, [[(x, y) => !f(x + 2, y + 1.6), C.d], [(x, y) => !f(x - 1.4, y - 1.4), C.l]]);
  stamp(g, box(-2, -26, 2, -18), '#fff8e4', '#8a7058', [[(x, y) => y > -20, '#f0606c']]); dots(g, -1, -25, ['r.r', '.r.', 'rrr'], { r: '#d84a5c' });
  dots(g, -4, -15, ['LL...LL', 'LL...LL', '...L...'], { L: '#1c4c54' }); dots(g, -6, -13, ['pp.......pp'], { p: '#ffb4c8' });
  return { img: toCanvas(g), foot: 28, mid: 13 };
});
// 測試用：不碰畫布，直接給格子
export function shape(id, s, f) { const boss = BOSSES[id], g = boss ? grid(168, 148, 140, 84) : grid(104, 80, 72, 52); if (boss) boss(g, s, f.lag, f.flap); else FOES[id](g, s, f); return g; }
// 蜜蜂：蜂巢球身上兩隻，打架時飛出去的也是這一張
const BEE = ['.ww.ww.', '.wwwww.', '.LyLyL.', 'LyLyLyL', 'LyLyLwL', '.LyLyL.'], BEEKEY = { w: '#e4f4ff', L: '#4a2a1c', y: '#ffd257' };
export const bee = () => keep('bee', () => { const g = grid(9, 8, 7, 4); dots(g, -3, -6, BEE, BEEKEY); return { img: toCanvas(g), foot: 7, mid: 4 }; });
// 影子兵：安布蕾手上那隻紙影偶，自己跑出去；i 是第幾格
export const shadow = i => keep(`shadow/${i}`, () => { const g = grid(20, 32, 30, 10); puppet(g, 0, -15, i); return { img: toCanvas(g), foot: 30, mid: 10 }; });
// 糖果紙的一頭（左邊的，右邊翻過來用）：怪變成糖果的時候綁在兩側
const PAPER = poly([1.5, -2.6], [-5, -8], [-12, -9.6], [-10, -4.8], [-13, 0], [-10, 4.8], [-12, 9.6], [-5, 8], [1.5, 2.6]);
export const wrap = () => keep('wrap', () => { const g = grid(18, 23, 11, 14); stamp(g, PAPER, '#ff8cba', '#7c2450', [[(x, y) => Math.abs(y) < 0.24 * (3 - x), '#fff4fa'], [(x, y) => Math.abs(y) > 0.55 * (3 - x), '#fff4fa']]); return { img: toCanvas(g), foot: 11, mid: 14 }; });
export const HOVER = { fogfly: 8, puffer: 6, jellylamp: 6, chimebird: 8, papercrane: 6, wisp: 8 }; // 會飛的離地幾格
const BROW = { mossball: -39, vinemouse: -29, fogfly: -36, cactball: -39, dunelizard: -32, bonefox: -35, puffer: -34, inkling: -38, jellylamp: -39, cloudsheep: -38, chimebird: -38, sparkball: -32, malletbird: -30, bottlecrab: -38, snailhouse: -44, potsnake: -43, papercrane: -29, beehive: -39, drumbear: -35, isleturtle: -35, hellpup: -36, kettle: -38, wisp: -34, lavahog: -33, chilibomb: -33 }; // 王冠底邊的高度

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
function sprite(id, state, move, i, size = 1, king = false, coat = '') {
  return keep(`mob/${id}/${state}/${move}/${i}/${size}/${king}/${coat}`, () => {
    if (coat) { // 整隻變白、變成影子、變成糖果：拿畫好的那張再塗一層就好
      const s = sprite(id, state, move, i, size, king);
      const img = document.createElement('canvas');
      [img.width, img.height] = [s.img.width, s.img.height];
      const x = img.getContext('2d');
      x.drawImage(s.img, 0, 0);
      x.globalCompositeOperation = coat === 'candy' ? 'source-atop' : 'source-in';
      x.fillStyle = { white: '#ffffff', shade: '#1a0f30', candy: 'rgba(255, 120, 178, .5)' }[coat];
      x.fillRect(0, 0, img.width, img.height);
      x.strokeStyle = 'rgba(255, 255, 255, .62)'; // 糖果的斜條紋
      x.lineWidth = 5;
      if (coat === 'candy') for (let a = -img.height; a < img.width; a += 15) x.stroke(new Path2D(`M${a} ${img.height}l${img.height} ${-img.height}`));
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
export function drawMob(ctx, { id, x, y, state = 'dark', walking = false, t = 0, pace = 1, hit = 1e9, squash = hit, size = 1, king = false, flip: turn = false, glare = true, coat = '' }) {
  const boss = Boolean(BOSSES[id]);
  const hurt = squash < SQUASH;
  const move = hurt ? (boss ? 'flinch' : 'hurt') : boss ? (walking ? 'stomp' : 'rest') : HOVER[id] ? 'fly' : walking ? 'walk' : 'idle';
  const s = sprite(id, (boss ? squash : hit) < SQUASH ? 'hurt' : state, move, frameOf(move, hurt ? squash / 1000 : t * pace), size, king, coat || (glare && !boss && hit < 55 ? 'white' : ''));
  blit(ctx, s, x, y, turn);
  return s.hop;
}
// 先把會用到的圖做好，打到一半才不會頓：每次 next() 做一張
export function* warmMobs(ids, looks) { // looks(id)：這隻怪有哪幾種大小
  for (const id of ids) {
    const go = HOVER[id] ? [['dark', 'fly']] : [['dark', 'walk'], ['dark', 'idle']];
    const plan = BOSSES[id] ? [['dark', 'stomp'], ['dark', 'rest'], ['hurt', 'flinch'], ['calm', 'rest']] : [...go, ['hurt', 'hurt'], ['calm', HOVER[id] ? 'fly' : 'idle']];
    for (const { size = 1, king = false } of looks(id)) for (const [state, move] of plan) if (!king || state !== 'calm') for (const i of MOVES[move].frames.keys()) yield sprite(id, state, move, i, size, king);
  }
}
