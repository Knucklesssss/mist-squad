// 四隻 Boss，約 110 格寬、118 格高。座標跟小怪一樣：腳底中央是 (0, 0)
import { any, both, box, chain, dots, every, limb, not, oval, poly, stamp } from './grid.js';
import { CREAM, GOLD, INK, MOSS, PINK, ball, bush, leaf, lit, puffs } from './shade.js';

// 大眼睛用形狀畫。d 是左 -1 右 1
function eyes(g, x, y, gap, r, s, line = INK) {
  for (const d of [-1, 1]) {
    const X = x + d * gap;
    if (s === 'hurt') {
      stamp(g, any(limb(X + d * r, y - r * 0.8, X - d * r * 0.8, y, 0.9), limb(X - d * r * 0.8, y, X + d * r, y + r * 0.8, 0.9)), line, null);
    } else if (s === 'calm') {
      stamp(g, oval(X, y, r, r * 1.15), '#2c1c3c', line, [[(i, j) => j > y + r * 0.3 && Math.hypot((i - X) / r, (j - y) / r / 1.15) < 0.8, '#7a6aa8'], [oval(X - r * 0.3, y - r * 0.42, r * 0.42, r * 0.42), '#ffffff'], [oval(X + r * 0.42, y + r * 0.42, r * 0.2, r * 0.2), '#ffffff']]);
    } else {
      stamp(g, both(oval(X, y, r, r * 1.05), (i, j) => j > y - r * 0.5 + (d * (X - i)) * 0.45), '#ff4fc8', line, [[oval(X, y + r * 0.3, r * 0.56, r * 0.5), '#ffb0ea'], [oval(X, y + r * 0.3, r * 0.22, r * 0.28), '#ffffff']]);
      stamp(g, limb(X + d * r * 1.25, y - r * 1.35, X - d * r * 0.9, y - r * 0.25, 1.1), line, null);
    }
  }
}
function mouth(g, x, y, n, s, line = INK) {
  const f = s === 'dark' ? (i => (i / n) ** 2 * 4) : i => -(((Math.abs(i) - n / 2) / (n / 2)) ** 2) * 3;
  if (s === 'hurt') return stamp(g, oval(x, y + 1, n * 0.35, n * 0.45), '#ff7f95', line);
  for (let i = -n; i <= n; i++) dots(g, Math.round(x) + i, Math.round(y + f(i)), ['L', 'L'], { L: line });
}

export const BOSSES = {
  dryas(g, s, w, q) { // 德律雅：會走路的老樹。樹根當腳，葉子當鬍子，右邊枝頭停著一隻鳥
    const B = { f: '#a8744e', d: '#7d5040', l: '#cf9f6a', line: '#472a2c' }, F = { f: '#63b356', d: '#3b8450', l: '#aadc6c', line: '#1f4a3a' }, D = { f: '#3f8a52', d: '#2c6a4a', l: '#5fae58', line: '#1b4237' };
    bush(g, [[-40, -72, 14], [40, -74, 14], [-28, -92, 17], [28, -93, 17], [0, -102, 15], [0, -84, 22]], D);
    // 樹枝手臂
    for (const d of [-1, 1]) {
      const arm = chain([[d * 15, -38, 6], [d * 30, -34 - d * w, 5], [d * 41, -44 - d * w * 2, 3.8], [d * 45, -53 - d * w * 2, 2.6]]);
      for (const [dx, dy] of [[-6, -8], [1, -10], [7, -6]]) stamp(g, limb(d * 45, -52 - d * w * 2, d * (45 + dx), -52 + dy - d * w * 2, 2, 1), B.f, B.line);
      stamp(g, arm, B.f, B.line, [[(x, y) => !arm(x + 1.5, y + 2), B.d], [(x, y) => !arm(x - 1, y - 1.5), B.l]]);
      stamp(g, ...lit(leaf(d * 38, -40 - d * w * 2, d * 9, 5), MOSS)); stamp(g, ...lit(leaf(d * 40, -50 - d * w * 2, d * -8, -7), MOSS));
    }
    // 樹幹和樹根
    const trunk = poly([-17, -84], [17, -84], [19, -52], [21, -30], [26, -15], [36, -6], [47, -3], [45, 0.6], [28, 0.6], [20, -5], [14, 0.6], [3, 0.6], [0, -5], [-4, 0.6], [-15, 0.6], [-20, -5], [-28, 0.6], [-46, 0.6], [-48, -3], [-36, -7], [-26, -15], [-21, -30], [-19, -52]);
    stamp(g, trunk, B.f, B.line, [[(x, y) => !trunk(x + 5, y), B.d], [(x, y) => !trunk(x - 2.5, y), B.l],
      [(x, y) => Math.abs(((x * (1 - (y + 84) * -0.002) + Math.sin(y / 7) * 1.5 + 60) % 9) - 4) < 0.55 && (y > -24 || y < -68) && Math.sin(y * 0.6 + x) > -0.5, B.d]]);
    // 樹洞和年輪
    stamp(g, oval(-14, -13, 5, 6), '#5a3438', B.line, [[(x, y) => y > -10, '#3d2430']]);
    for (let a = 0; a < 13; a += 0.25) dots(g, Math.round(13 + Math.cos(a) * a * 0.45), Math.round(-20 + Math.sin(a) * a * 0.45), ['s'], { s: B.d });
    // 臉
    eyes(g, 0, -56, 9.5, 5.2, s);
    stamp(g, ...ball(0, -47, 4, 3.6, { ...B, f: '#c98f62' }));
    for (const d of [-1, 1]) dots(g, d * 15 - 2, -49, ['ccccc', '.ccc.'], { c: '#e88a72' });
    // 鬍子：一片一片的葉子
    for (const [x, y, n] of [[-12, -42, 14], [12, -42, 14], [-7, -40, 19], [7, -40, 19], [0, -38, 23]]) { const f = leaf(x, y, x * 0.15 + w * 0.7, n, 0.3); stamp(g, f, F.f, F.line, [[(i, j) => !f(i + 1.5, j), F.d], [(i, j) => !f(i - 1.5, j), F.l]]); }
    mouth(g, 0, -40, 4, s);
    // 前面的樹冠和花
    bush(g, [[0, -105, 14], [-24, -100, 13], [24, -101, 13], [-34, -80, 12], [34, -81, 12], [0, -88, 13], [-18, -83, 12], [18, -84, 12]], F);
    for (const d of [-1, 1]) stamp(g, ...lit(leaf(d * 3, -68, d * 15, -5 + (s === 'dark' ? 5 : 0), 0.26), F));
    for (const [x, y] of [[-34, -82], [-12, -92], [17, -80], [33, -94], [-25, -106], [6, -110]]) dots(g, x - 3, y - 3, ['..LLL..', '.LpppL.', 'LppwppL', 'LpwywpL', 'LppwppL', '.LpppL.', '..LLL..'], { L: PINK.line, p: PINK.f, w: '#ffe6ea', y: GOLD.f });
    // 肩上的蘑菇、枝頭的鳥
    stamp(g, box(-31, -44, -28, -38), CREAM.f, CREAM.line);
    stamp(g, both(oval(-29.5, -43, 7, 6.5), (x, y) => y < -42), '#f2705c', '#7a2a36', [[x => x > -26, '#c94a52'], [any(oval(-32, -46, 1.5, 1.2), oval(-27.5, -47, 1.3, 1.1)), '#ffffff']]);
    const by = -57 - q * 0.5;
    stamp(g, ...lit(leaf(38, by + 3, -9, 3), { ...GOLD, f: '#f0b43e' })); stamp(g, ...ball(43, by, 6, 5.6, GOLD));
    dots(g, 45, Math.round(by) - 2, ['LL', 'LL'], { L: INK }); dots(g, 49, Math.round(by) - 1, ['oo', 'o.'], { o: '#f07a3a' });
  },
  bashmu(g, s, w) { // 巴什姆：長角的眼鏡蛇，盤成一圈，額頭一顆寶石
    const S = { f: '#e8a94c', d: '#bd7438', l: '#ffdc8c', line: '#5e2f2a' }, T = { f: '#3fb6ac', d: '#22808a', l: '#9cecd4', line: '#164a56' }, H = { f: '#fbeed0', d: '#d6b98e', l: '#ffffff', line: '#74553f' };
    const scale = (x, y) => Math.round(y) % 5 === 0 && Math.round(x + (Math.round(y / 5) % 2 ? 0 : 3) + 90) % 6 < 2;
    // 尾巴、盤起來的身體
    const tail = chain([[34, -8, 7], [49, -13, 5], [54 + w, -25, 3.5], [50 + w * 2, -35, 2]]);
    stamp(g, tail, S.f, S.line, [[(x, y) => !tail(x + 2, y + 1), S.d], [(x, y) => every(6)(y) && x > 40, T.f]]);
    stamp(g, ...ball(50 + w * 2, -38, 3.5, 4.5, H));
    for (const [y, rx, ry] of [[-10, 47, 10.5], [-23, 37, 9.5]]) {
      const f = oval(0, y, rx, ry);
      stamp(g, f, S.f, S.line, [[(x, j) => ((x + 4) / rx) ** 2 + ((j - y + 3) / ry) ** 2 > 0.9, S.d], [oval(-rx * 0.45, y - ry * 0.55, rx * 0.25, 1.5), S.l], [(x, j) => Math.abs(((x + 200) % 22) - 11) < 3.5 - Math.abs(j - y) * 0.25, T.f], [(x, j) => scale(x, j) && f(x + 3, j) && f(x - 3, j), S.d]]);
    }
    // 張開的頸部
    const hood = any(oval(0, -62, 32, 27), poly([-20, -46], [20, -46], [13, -26], [-13, -26]));
    stamp(g, hood, S.f, S.line, [[(x, y) => !hood(x + 5, y + 2), S.d], [(x, y) => !hood(x - 2.5, y - 1.5), S.l], [both(oval(0, -61, 26, 22), not(oval(0, -60, 22, 18.5))), T.f], [(x, y) => oval(0, -61, 26, 22)(x, y) && !oval(0, -60, 22, 18.5)(x, y) && x > 12, T.d]]);
    const belly = poly([-11, -66], [11, -66], [11, -40], [9, -26], [-9, -26], [-11, -40]);
    stamp(g, belly, CREAM.f, S.line, [[x => x > 6, CREAM.d], [(x, y) => every(5)(y), CREAM.d]]);
    for (const d of [-1, 1]) { stamp(g, oval(d * 18, -56, 3.5, 5), '#d5525a', S.line); stamp(g, oval(d * 18, -56, 1.2, 2), GOLD.f, null); }
    // 角、頭
    for (const d of [-1, 1]) { const f = chain([[d * 11, -92, 4.5], [d * 21, -97, 4], [d * 27, -106, 3], [d * 24, -117 + w * 0.5, 1.2]]); stamp(g, f, H.f, H.line, [[(x, y) => !f(x + 2, y + 1), H.d], [(x, y) => every(5)(y + x * 0.5) && y > -110, H.d]]); }
    const head = any(oval(0, -83, 20, 15.5), oval(0, -76, 17, 11));
    stamp(g, head, S.f, S.line, [[(x, y) => !head(x + 4, y + 2), S.d], [oval(-8, -93, 6, 2.2), S.l], [(x, y) => scale(x, y) && y < -88 && Math.abs(x) < 15, S.d], [(x, y) => y > -73.5 && head(x + 1, y + 1), CREAM.f]]);
    eyes(g, 0, -81, 10, 4.8, s);
    dots(g, -3, -76, ['n.....n'], { n: S.line });
    mouth(g, 0, -73, 6, s);
    if (s === 'dark') for (const d of [-1, 1]) stamp(g, poly([d * 6 - 1.7, -71], [d * 6 + 1.7, -71], [d * 6, -64]), '#ffffff', S.line);
    if (s !== 'hurt') { stamp(g, limb(0, -69, w, -61, 1), '#f0566c', null); dots(g, w - 2, -60, ['r...r', '.r.r.'], { r: '#f0566c' }); }
    stamp(g, poly([0, -98], [4.5, -93], [0, -87], [-4.5, -93]), '#f0506e', GOLD.line, [[(x, y) => x < 0 && y < -92, '#ffc4cc'], [x => x > 1.5, '#b8284e']]);
  },
  lanterna(g, s, w, q) { // 蘭特娜：深海大鮟鱇，嘴巴比身體還寬，頭上提一盞燈
    const B = { f: '#4d84d8', d: '#33589f', l: '#9cc8ff', line: '#1c2b60' }, F = { f: '#8a7be4', d: '#5f50b4', l: '#c8bcff', line: '#2c2466' }, Y = -6 - q * 0.7;
    // 尾鰭、背鰭、側鰭
    for (const d of [-1, 1]) {
      const f = poly([d * 40, -42 + Y], [d * 56, -58 + Y + d * w * 2], [d * 60, -46 + Y + d * w * 2], [d * 55, -38 + Y + d * w], [d * 59, -27 + Y + d * w], [d * 50, -22 + Y], [d * 40, -28 + Y]);
      stamp(g, f, F.f, F.line, [[(x, y) => !f(x + 2, y + 2), F.d], [(x, y) => every(4)(y + x * 0.3 * d) && Math.abs(x) > 44, F.l]]);
      stamp(g, ...lit(poly([d * 12, -14 + Y], [d * 26, -16 + Y], [d * 31, -1 + Y - d * w], [d * 24, -3 + Y], [d * 19, 3 + Y - d * w], [d * 14, -4 + Y]), F));
    }
    const dorsal = poly([-24, -80 + Y], [-20, -96 + Y], [-11, -87 + Y], [-2, -101 + Y], [7, -88 + Y], [18, -96 + Y], [24, -79 + Y]);
    stamp(g, dorsal, F.f, F.line, [[(x, y) => !dorsal(x + 2, y + 2), F.d]]);
    const body = any(oval(0, -46 + Y, 45, 39), oval(0, -30 + Y, 47, 27));
    stamp(g, body, B.f, B.line, [[(x, y) => ((x + 7) / 46) ** 2 + ((y + 47 - Y) / 41) ** 2 > 0.88 && x > -30, B.d], [oval(-20, -74 + Y, 12, 4), B.l], [(x, y) => y > -16 + Y, '#b9d3f6'], [(x, y) => y > -9 + Y || (y > -16 + Y && x > 22), '#8fb0e0'],
      [(x, y) => [[30, -66, 3], [36, -58, 2], [24, -73, 2], [-37, -56, 2.5], [-33, -64, 1.6]].some(([a, b, r]) => Math.hypot(x - a, y - b - Y) < r), '#7fd8f0']]);
    // 大嘴巴：上排、下排牙齒
    const open = s === 'calm' ? 0.6 : 1, jaw = any(both(oval(0, -36 + Y, 36, 20 * open), (x, y) => y > -36 + Y - (s === 'calm' ? 0 : (x / 36) ** 2 * -4 + 6)), oval(0, -34 + Y, 34, 3));
    stamp(g, jaw, '#5a2350', INK, [[(x, y) => ((x) / 34) ** 2 + ((y + 24 - Y) / 9) ** 2 < 1, '#e8607e'], [(x, y) => ((x + 3) / 26) ** 2 + ((y + 25 - Y) / 5) ** 2 < 1, '#ff93a4']]);
    for (let x = -28; x <= 28; x += 8) stamp(g, poly([x - 3.6, -39 + Y + (s === 'calm' ? 2 : -1)], [x + 3.6, -39 + Y + (s === 'calm' ? 2 : -1)], [x, -29 + Y - (s === 'calm' ? 3 : 0) + Math.abs(x) * 0.04]), CREAM.l, '#5a4a7c', [[i => i > x + 1, '#d4d8f0']]);
    if (s !== 'calm') for (let x = -20; x <= 20; x += 8) { const b = -36 + Y + 20 * Math.sqrt(1 - (x / 36) ** 2); stamp(g, poly([x - 3.2, b], [x + 3.2, b], [x, b - 8]), CREAM.l, '#5a4a7c', [[i => i > x + 1, '#d4d8f0']]); }
    eyes(g, 0, -58 + Y, 20, 7.5, s);
    for (const d of [-1, 1]) dots(g, d * 33 - 3, -48 + Y | 0, ['ccccccc', '.ccccc.'], { c: '#f095b8' });
    // 燈籠
    const [lx, ly] = [31 + w * 1.5, -103 + Y + Math.abs(w)];
    stamp(g, chain([[4, -84 + Y, 2.6], [7, -104 + Y, 2.2], [18, -115 + Y, 1.9], [28 + w, -114 + Y, 1.7], [lx, ly - 6, 1.5]]), B.f, B.line);
    stamp(g, oval(lx, ly + 4, 13, 13), '#fff3b2', null, [[(x, y) => (Math.round(x) + Math.round(y)) % 2 === 0, null]]);
    stamp(g, ...ball(lx, ly + 4, 9, 9, { ...GOLD, f: '#ffe680', l: '#ffffff' }));
    stamp(g, oval(lx - 1, ly + 3, 4.5, 4.5), '#fffbe0', null);
    stamp(g, box(lx - 5, ly - 6, lx + 5, ly - 4), B.f, B.line); stamp(g, box(lx - 4, ly + 13, lx + 4, ly + 14), B.f, B.line);
    for (const [x, y, r] of [[-46, -88 + w, 3], [-38, -98 - w, 2], [52, -80 - w, 2.5]]) stamp(g, oval(x, y + Y, r), '#cdeeff', '#5f9ade', [[oval(x - r * 0.3, y + Y - r * 0.3, r * 0.4), '#ffffff']]);
  },
  procella(g, s, w, q) { // 普洛塞菈：暴風鳥，胸口一道閃電，踩著雷雲
    const B = { f: '#4c56a8', d: '#343a80', l: '#8c9ae4', line: '#1d1f4c' }, L = { f: '#6f8ce8', d: '#4a60bc', l: '#b8d0ff', line: '#232c68' }, C = { f: '#7a80b4', d: '#575c92', l: '#b4bae0', line: '#30325e' }, Y = -4 - q * 0.6;
    // 尾羽、翅膀
    for (const [x, n] of [[-16, 24], [16, 24], [-8, 28], [8, 28], [0, 31]]) stamp(g, ...lit(leaf(x * 0.5, -26 + Y, x, n, 0.18), L));
    for (const d of [-1, 1]) {
      for (const [dx, dy, y0, c] of [[34, 22, -44, L], [42, 11, -49, B], [47, -2, -54, L], [48, -17, -58, B], [42, -31, -61, L]]) { const f = leaf(d * 13, y0 + Y, d * dx, dy - w * 3, 0.17); stamp(g, f, c.f, c.line, [[(x, y) => !f(x, y + 1.5), c.d], [(x, y) => !f(x, y - 1.5), c.l]]); }
      const f = chain([[d * 16, -58 + Y, 9], [d * 30, -68 + Y - w, 7.5], [d * 41, -79 + Y - w * 2, 5]]);
      stamp(g, f, B.f, B.line, [[(x, y) => !f(x + 1, y + 3), B.d], [(x, y) => !f(x, y - 2), B.l]]);
    }
    // 冠羽、身體
    for (const [dx, dy] of [[-15, -16], [15, -16], [-8, -24], [8, -24], [0, -29]]) stamp(g, ...lit(leaf(dx * 0.5, -86 + Y, dx + w, dy, 0.2), dx ? L : { ...GOLD }));
    const body = any(oval(0, -44 + Y, 23, 29), oval(0, -72 + Y, 21, 18.5));
    stamp(g, body, B.f, B.line, [[(x, y) => !body(x + 5, y + 3), B.d], [oval(-9, -83 + Y, 6, 2.6), B.l], [(x, y) => y > -56 + Y && Math.round(y - Y) % 6 === 0 && Math.round(x + (Math.round((y - Y) / 6) % 2 ? 0 : 3) + 60) % 6 < 3 && body(x + 4, y + 2) && body(x - 3, y), B.d]]);
    const mask = both(any(oval(-9, -70 + Y, 11, 11), oval(9, -70 + Y, 11, 11)), (x, y) => y < -58 + Y);
    stamp(g, mask, '#eaf0ff', null, [[x => x > 13, '#bcc8ee']]);
    eyes(g, 0, -71.5 + Y, 10.5, 5.2, s);
    const beak = poly([-4.5, -66 + Y], [4.5, -66 + Y], [3.5, -61 + Y], [0, -54 + Y], [-3.5, -61 + Y]);
    stamp(g, beak, GOLD.f, GOLD.line, [[x => x > 1.5, GOLD.d], [(x, y) => x < -2 && y < -63 + Y, GOLD.l], [(x, y) => Math.abs(y - Y + 62) < 0.6, GOLD.line]]);
    if (s === 'hurt') stamp(g, poly([-3, -57 + Y], [3, -57 + Y], [0, -51 + Y]), '#ff7f95', GOLD.line);
    const bolt = poly([3, -50 + Y], [-9, -34 + Y], [-2, -34 + Y], [-6, -20 + Y], [9, -38 + Y], [1, -38 + Y], [8, -50 + Y]);
    stamp(g, bolt, '#ffe35c', GOLD.line, [[(x, y) => !bolt(x + 1.5, y + 1.5), GOLD.d], [(x, y) => !bolt(x - 1.5, y), '#fffbd0']]);
    // 雷雲和腳爪
    puffs(g, [[-40, -8, 9], [40, -8, 9], [-26, -12, 11], [26, -12, 11], [-10, -9, 12], [10, -9, 12], [0, -7, 10]], C);
    for (const d of [-1, 1]) for (const k of [-4, 0, 4]) stamp(g, ...lit(limb(d * 11 + k * 0.6, -21, d * 11 + k, -14, 1.7, 1.5), GOLD, 1));
    for (const [x, y] of [[-54, -92 + w], [50, -100 - w], [-50, -22]]) dots(g, x - 2, y - 4, ['..yyy', '.yyy.', 'yyyyy', '..yy.', '.yy..', '.y...'], { y: '#ffe96a' });
  },
};
