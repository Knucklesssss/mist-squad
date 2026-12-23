// 四個地區的背景，一格一格畫，不縮放。座標：畫面正中央的地平線是 (0, 0)，往外往下是正的；寬螢幕只是看到更多。
// 顏色都比角色淡，中央最亮、邊緣壓暗。
import { any, both, box, chain, dots, every, grid, limb, not, oval, peek, poly, put, stamp } from './grid.js';
import { bush, leaf, lit, puffs } from './shade.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rng = n => { let v = (n * 7919 + 12345) % 2147483647; const f = () => (v = (v * 16807) % 2147483647) / 2147483647; f(); f(); return f; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const [p, q] = [hex(a), hex(b)]; return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// 從 (cx, cy) 往外一圈一圈換色，交界處用網點過渡
function bands(g, y0, y1, cx, cy, rx, ry, colors, top) {
  const L = g.left, n = colors.length;
  if (!top) rx *= Math.max(1, g.w / 420);
  for (let x = -L; x < g.w - L; x++) for (let y = Math.max(-g.top, top ? Math.round(top(x)) : y0); y < y1; y++) {
    // 地面的邊緣不規則，才不會像靶心
    const w = top ? Math.sin(x * 0.11 + y * 0.05) * 0.18 + Math.sin(x * 0.047 - y * 0.09 + 2) * 0.26 + Math.sin(x * 0.23 + 1) * 0.09 : 0;
    const v = Math.max(0, Math.min(n - 1, Math.hypot((x - cx) / rx, (y - cy) / ry) * n + w)), i = Math.floor(v);
    put(g, x, y, colors[Math.min(n - 1, i + (v - i > 0.7 + 0.3 * (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0))]);
  }
}
// 從中間往兩邊排，i 越大越外面；亂數跟著位置走，螢幕多寬都長一樣
function spread(g, step, seed, fn, from = 0) {
  const n = Math.ceil(g.w / 2 / step) + 2;
  for (let i = from; i < n; i++) for (const d of [-1, 1]) fn(d * (i + 0.5) * step, rng(seed * 100 + i * 2 + (d > 0 ? 1 : 0)), d, i);
}
function veil(g, f, color, t) { // 光線、倒影：蓋上一層淡淡的顏色
  const [x0, y0, x1, y1] = f.b.map(Math.round);
  for (let y = Math.max(-g.top, y0); y <= Math.min(g.h - g.top - 1, y1); y++) for (let x = Math.max(-g.left, x0); x <= Math.min(g.w - g.left - 1, x1); x++) if (f(x, y)) { const c = peek(g, x, y); if (c) put(g, x, y, mix(c, color, t)); }
}
// 樹幹：底下張開成樹根
function trunk(g, x, y, w, top, c) {
  const f = poly([x - w * 0.42, top], [x + w * 0.42, top], [x + w * 0.48, y - w * 2.2], [x + w * 0.7, y - w * 0.8], [x + w * 1.4, y + 0.6], [x + w * 0.3, y - 0.4], [x - w * 0.3, y + 0.6], [x - w * 1.4, y + 0.6], [x - w * 0.7, y - w * 0.8], [x - w * 0.48, y - w * 2.2]);
  stamp(g, f, c.f, c.line, [[(i, j) => !f(i + w * 0.3, j), c.d], [(i, j) => c.l && !f(i - w * 0.18, j), c.l], [(i, j) => w > 8 && every(5, Math.round(-x))(i) && Math.sin(j * 0.35 + i) > -0.2, c.d]]);
}
const tuft = (g, x, y, a, b) => dots(g, Math.round(x), Math.round(y), ['a..b', 'ab.b', '.bb.'], { a, b });
const bottom = g => g.h - g.top;

const SCENES = {
  nemora(g) { // 涅莫拉：陽光從樹縫斜照下來的森林
    const T = -g.top, B = bottom(g);
    bands(g, T, 6, 0, -30, 170, 118, ['#f4f8d0', '#e0f0b2', '#bfe09a', '#9acd8a', '#79b67e', '#5fa074', '#4c8a6c']);
    spread(g, 27, 1, (x, r) => trunk(g, x + r() * 12 - 6, 0, 3 + r() * 3, T, { f: '#9bcb8a', d: '#8cc083' }));
    spread(g, 24, 2, (x, r) => bush(g, [[x - 6, T * 0.82 + r() * 12, 14], [x + 7, T * 0.78 + r() * 10, 15]], { f: '#86c283', d: '#79b67e', l: '#9ed08d', line: null }));
    for (const [a, b, dx] of [[-34, -14, -46], [10, 20, -40], [52, 78, -44], [-92, -80, -40]]) veil(g, poly([a, T], [b, T], [b + dx * (-T / 105), 0], [a + dx * (-T / 105) - 12, 0]), '#fdffdc', 0.26);
    spread(g, 47, 3, (x, r, d) => trunk(g, x + d * (15 + r() * 8), 1, 6 + r() * 2, T, { f: '#6ba578', d: '#5b9670', l: '#82b985' }));
    spread(g, 34, 4, (x, r) => bush(g, [[x - 10, T * 0.96 + r() * 8, 15], [x + 9, T * 0.93 + r() * 10, 17]], { f: '#64a271', d: '#559268', l: '#7fb87e', line: null }));
    spread(g, 23, 5, (x, r) => r() < 0.85 && bush(g, [[x - 5, -2, 7 + r() * 3], [x + 5, -1, 6 + r() * 3]], { f: '#7fb969', d: '#67a45f', l: '#a4d17c', line: '#558f5a' }), 1);
    spread(g, 104, 6, (x, r, d, i) => trunk(g, x + d * (26 + r() * 10 + i * 6), 5, 13 + r() * 3, T, { f: '#7d6a5a', d: '#64554f', l: '#9a8468', line: '#463f43' }));
    spread(g, 30, 7, (x, r, d, i) => bush(g, [[x + 12, T - 2 + r() * 5 + Math.min(i, 3) * 2, 15], [x - 6, T - 1 + r() * 7 + Math.min(i, 3) * 3, 16]], { f: '#45875f', d: '#377455', l: '#62a270', line: '#2b5f4a' }));
    spread(g, 41, 8, (x, r) => { // 垂下來的藤蔓
      const n = 16 + r() * 24, y0 = T + 14;
      for (let j = 0; j < n; j++) { const a = Math.round(x + Math.sin(j / 6) * 2); put(g, a, Math.round(y0 + j), '#3c7a58'); if (j % 6 === 3) dots(g, a + (j % 12 === 3 ? 1 : -3), Math.round(y0 + j), ['aa.', '.ab'], { a: '#76b272', b: '#4d9063' }); }
    });
    bands(g, 0, B, 0, 8, 330, 205, ['#c4e288', '#acd577', '#93c76b', '#7bb761', '#67a65a', '#559455', '#458150'], x => 2 + Math.sin(x * 0.06) * 1.5);
    for (let x = -g.left; x < g.w - g.left; x++) { const h = [2, 0, 1, 3, 1, 0, 2, 1][(x * 5 + 800) % 8]; for (let j = 0; j < h; j++) put(g, x, Math.round(1 + Math.sin(x * 0.06) * 1.5) - j, j === h - 1 ? '#b6da7e' : '#8fc468'); }
    spread(g, 19, 9, (x, r) => { for (let k = 0; k < 4; k++) { const y = 14 + r() * (B - 24), X = x + r() * 16 - 8; if (Math.abs(X) > 34 || r() < 0.25) tuft(g, X, y, '#a9d473', y > 90 ? '#4b8a52' : '#6aa95b'); } });
    spread(g, 33, 10, (x, r) => { for (let k = 0; k < 3; k++) { const y = 16 + r() * (B - 30), c = r() < 0.5 ? '#fff6e6' : '#ffd3dc'; dots(g, Math.round(x + r() * 26 - 13), Math.round(y), ['.w.', 'wyw', '.w.'], { w: c, y: '#f2c95e' }); } }, 1);
    for (const [x, y, k, c, d] of [[-78, 17, 1, '#e98a78', '#c76a66'], [-67, 21, 0.65, '#eeb26a', '#cd8b52'], [79, 14, 0.85, '#d98aa4', '#b56a8b'], [-168, 22, 1, '#eeb26a', '#cd8b52'], [176, 19, 1.1, '#e98a78', '#c76a66']]) {
      stamp(g, box(x - 2 * k, y - 8 * k, x + 2 * k, y), '#f3e8cf', '#8a7560', [[i => i > x + 0.5, '#d8c6a6']]);
      const cap = both(oval(x, y - 8 * k, 8 * k, 7.5 * k), (i, j) => j < y - 6.5 * k);
      stamp(g, cap, c, '#7b4450', [[i => i > x + 3 * k, d], [any(oval(x - 3.5 * k, y - 11 * k, 1.5 * k), oval(x + 2 * k, y - 12.5 * k, 1.3 * k)), '#fff3e2']]);
    }
    for (const d of [-1, 1]) for (const [dx, dy, a, b] of [[4, 2, -34, -26], [-2, 0, -14, -36], [16, 4, -28, -13], [-10, 2, -30, -20]]) stamp(g, ...lit(leaf(d * (g.w / 2 + dx), B + dy, d * a, b, 0.26), { f: '#3d7a50', d: '#2f6747', l: '#5d9a5f', line: '#25533e' }));
  },

  serusha(g) { // 瑟魯沙：夕陽下的沙漠，埋了一半的石柱
    const T = -g.top, B = bottom(g);
    bands(g, T, 8, 34, -34, 190, 135, ['#fff4ca', '#ffe6a8', '#ffd091', '#fdb381', '#ee957b', '#d27a7c', '#ad6680']);
    stamp(g, oval(34, -40, 19), '#fffbe4', '#ffefb4');
    for (const [x, y, n] of [[-62, -74, 34], [-20, -88, 22], [70, -80, 30], [112, -58, 24], [-120, -56, 30], [-190, -80, 34], [190, -84, 36], [250, -62, 28], [-260, -60, 30]]) stamp(g, any(box(x - n / 2, y, x + n / 2, y + 1), box(x - n / 3, y - 2, x + n / 5, y - 1), box(x - n / 6, y + 2, x + n / 2.5, y + 2)), '#ffd9a6', null);
    const mesa = (x, w, h, c) => { const f = poly([x - w * 0.62, 2], [x - w * 0.5, -h * 0.5], [x - w * 0.44, -h * 0.56], [x - w * 0.42, -h], [x + w * 0.4, -h - 2], [x + w * 0.44, -h * 0.6], [x + w * 0.52, -h * 0.54], [x + w * 0.66, 2]); stamp(g, f, c.f, null, [[(i, j) => i > x + w * 0.1 + Math.sin(j * 0.7) * 2, c.d], [(i, j) => Math.abs(((-j + 200) % 13) - 6) < 0.6 && Math.sin(i * 0.4 + j) > -0.6, c.d], [(i, j) => !f(i, j - 1.5) || !f(i - 1.5, j), c.l]]); };
    spread(g, 96, 1, (x, r, d) => mesa(x + d * r() * 14, 46 + r() * 18, 30 + r() * 14, { f: '#dc8f79', d: '#cf7f74', l: '#eba486' }));
    spread(g, 112, 2, (x, r, d) => mesa(x + d * (30 + r() * 12), 50 + r() * 12, 44 + r() * 12, { f: '#c47765', d: '#ac6461', l: '#dc9074' }));
    const dune = (y, a, k, p, c) => stamp(g, Object.assign((i, j) => j > y - Math.sin(i * k + p) * a - Math.sin(i * k * 2.3 + p) * a * 0.3 && j < 14, { b: [-g.left, y - a * 1.4, g.w - g.left, 14] }), c.f, null, [[(i, j) => Math.cos(i * k + p) < -0.15 && j > y - Math.sin(i * k + p) * a + 2, c.d]]);
    dune(-7, 5, 0.034, 0.6, { f: '#f3c184', d: '#e6ad77' });
    const pillar = (x, y, h, w) => { stamp(g, box(x - w / 2, y - h, x + w / 2, y), '#e2ae7e', '#8d5a4a', [[i => i > x + w * 0.15, '#c48c66'], [i => every(3, Math.round(-x + w / 2))(i), '#cf9a70'], [(i, j) => every(14, Math.round(-y))(j), '#b57f60']]); stamp(g, box(x - w / 2 - 2, y - h - 3, x + w / 2 + 2, y - h - 1), '#eec08e', '#8d5a4a', [[i => i > x + 2, '#c48c66']]); };
    spread(g, 118, 3, (x, r, d) => { const X = x + d * 4; pillar(X - d * 9, 7, 38, 9); pillar(X + d * 12, 8, 24, 9); stamp(g, poly([X + d * 20, 10], [X + d * 36, 6], [X + d * 37, 12], [X + d * 21, 15]), '#e2ae7e', '#8d5a4a', [[(i, j) => j > 10, '#c48c66']]); });
    const palm = (x, y, h, d) => {
      stamp(g, chain([[x, y, 1.8], [x + d * 2, y - h * 0.5, 1.5], [x + d * 6, y - h, 1.3]]), '#a8755a', '#6d483f', [[(i, j) => every(4)(j), '#8a5d4a']]);
      for (const [dx, dy] of [[-15, 5], [-12, -5], [-3, -11], [10, -7], [15, 3], [7, 9], [-8, 10]]) stamp(g, ...lit(leaf(x + d * 6, y - h, dx, dy, 0.17), { f: '#74a077', d: '#568464', l: '#9cbf86', line: '#41684f' }));
    };
    spread(g, 124, 4, (x, r, d) => { palm(x + d * 26, 8, 40 + r() * 6, d); palm(x + d * 34, 10, 26, -d); });
    bands(g, 0, B, 0, 8, 330, 205, ['#ffeab8', '#ffdca0', '#f8ca8a', '#ecb577', '#dc9f68', '#c7885c', '#ab7054'], x => 4 + Math.sin(x * 0.045) * 2);
    for (let x = -g.left; x < g.w - g.left; x++) put(g, x, Math.round(4 + Math.sin(x * 0.045) * 2), '#fff3cc');
    spread(g, 52, 5, (x, r) => { for (let k = 0; k < 5; k++) { const y = 18 + r() * (B - 30), n = 12 + r() * 16, X = x + r() * 40 - 20; for (let i = 0; i < n; i++) put(g, Math.round(X + i), Math.round(y + Math.sin(i * 0.45) * 1.2), i % 7 < 6 ? (y > 100 ? '#b67d58' : '#e3b076') : '#fff0c4'); } });
    const cactus = (x, y, k) => { const f = any(limb(x, y, x, y - 24 * k, 4 * k), chain([[x, y - 9 * k, 2.6 * k], [x - 8 * k, y - 10 * k, 2.6 * k], [x - 8 * k, y - 18 * k, 2.5 * k]]), chain([[x, y - 13 * k, 2.5 * k], [x + 8 * k, y - 14 * k, 2.5 * k], [x + 8 * k, y - 21 * k, 2.3 * k]])); stamp(g, f, '#74a67a', '#3f6853', [[(i, j) => !f(i + 2, j), '#568a68'], [(i, j) => !f(i - 1.5, j), '#9ac48c'], [(i, j) => every(4)(j) && every(3)(i), '#cfe0a8']]); dots(g, Math.round(x) - 2, Math.round(y - 29 * k), ['.p.p.', 'ppypp', '.ppp.'], { p: '#ee9aa6', y: '#ffe08a' }); };
    spread(g, 110, 6, (x, r, d) => cactus(x + d * 27, 27 + r() * 4, 1));
    spread(g, 90, 7, (x, r, d) => { const y = 40 + r() * 30, X = Math.round(x + d * 32); dots(g, X, Math.round(y), ['.bb......bb.', 'bwwb....bwwb', 'bwwwbbbbwwwb', '.bwwwwwwwwb.', 'bwwwbbbbwwwb', 'bwwb....bwwb', '.bb......bb.'], { b: '#a98a74', w: '#fff2dc' }); });
    for (const d of [-1, 1]) for (const [dx, r, h] of [[2, 26, 16], [-24, 16, 9]]) { const f = oval(d * (g.w / 2 + dx), B + 6, r, h + 6); stamp(g, f, '#96604f', '#613c40', [[(i, j) => !f(i, j - 2.5), '#b97e60'], [(i, j) => j > B - 4, '#7b4c48']]); }
  },

  bythos(g) { // 布托斯：陽光照得到的海底，遠處有沉沒的拱門
    const T = -g.top, B = bottom(g);
    bands(g, T, 8, 0, T - 20, 230, -T * 1.35, ['#b6ecff', '#93dafb', '#74c1f3', '#5ca4e8', '#4e88d8', '#486fc6', '#455cb2']);
    for (const [a, b, dx] of [[-60, -36, -50], [-14, 4, -14], [34, 52, 22], [92, 118, 52], [-130, -112, -60], [170, 200, 70], [-220, -190, -70]]) veil(g, poly([a, T], [b, T], [b + dx + 10, 6], [a + dx - 8, 6]), '#d8f8ff', 0.18);
    const rock = (x, w, h, c, r) => stamp(g, poly([x - w * 0.6, 4], [x - w * 0.46, -h * 0.4], [x - w * 0.3, -h * 0.58], [x - w * 0.2, -h * (0.85 + r * 0.1)], [x + w * 0.05, -h], [x + w * 0.2, -h * 0.78], [x + w * 0.32, -h * 0.7], [x + w * 0.45, -h * 0.3], [x + w * 0.62, 4]), c.f, null, [[(i, j) => i > x + w * 0.08 + Math.sin(j * 0.3) * 3, c.d], [(i, j) => i < x - w * 0.15 && Math.sin(i * 0.5 + j * 0.3) > 0.65, c.l]]);
    spread(g, 78, 1, (x, r, d) => rock(x + d * 24, 66 + r() * 20, 40 + r() * 16, { f: '#4b6cc4', d: '#4562ba', l: '#5a7ed0' }, r()));
    const S = { f: '#7a9ae2', d: '#6482d0', l: '#9cb8f0', line: '#4c66b8' }; // 沉沒的石拱門
    const arch = (x, y, k) => { const f = any(both(any(oval(x, y - 26 * k, 17 * k, 17 * k), box(x - 17 * k, y - 26 * k, x + 17 * k, y)), not(any(oval(x, y - 25 * k, 10 * k, 10 * k), box(x - 10 * k, y - 25 * k, x + 10 * k, y + 1)))), box(x - 20 * k, y - 28 * k, x - 9 * k, y - 25 * k), box(x + 9 * k, y - 28 * k, x + 20 * k, y - 25 * k)); f.b = [x - 21 * k, y - 45 * k, x + 21 * k, y + 1]; stamp(g, f, S.f, S.line, [[(i, j) => !f(i + 2, j), S.d], [(i, j) => !f(i - 1.5, j), S.l], [(i, j) => every(8)(j), S.d]]); };
    arch(42, 6, 0.9);
    for (const [x, h] of [[-46, 30], [-34, 19], [178, 34], [192, 20], [-206, 28]]) { stamp(g, box(x - 4, 5 - h, x + 4, 5), S.f, S.line, [[i => i > x + 1, S.d], [(i, j) => every(7)(j), S.d]]); stamp(g, box(x - 6, 2 - h, x + 6, 4 - h), S.l, S.line); }
    const kelp = (x, y, h, p, c) => { const at = u => [x + Math.sin(u * 5 + p) * 4, y - h * u], f = chain(Array.from({ length: 13 }, (_, i) => [...at(i / 12), 1.6 - i * 0.07])); for (let i = 1; i < 12; i++) { const [a, b] = at(i / 12), d = i % 2 ? 1 : -1; stamp(g, ...lit(leaf(a, b, d * 9, -5, 0.26), c)); } stamp(g, f, c.f, c.line); };
    spread(g, 100, 2, (x, r, d) => { kelp(x + d * 26, 8, 66 + r() * 16, r() * 6, { f: '#4aa39c', d: '#3a8c92', l: '#74c4ae', line: '#2f6f86' }); kelp(x + d * 38, 9, 44 + r() * 12, r() * 6, { f: '#5fb5a4', d: '#4a9d98', l: '#8ad4b8', line: '#377a8a' }); });
    spread(g, 60, 3, (x, r, d) => { const X = Math.round(x + d * r() * 16), y = Math.round(T * (0.4 + r() * 0.35)); for (const [a, b] of [[0, 0], [9, 5], [-7, 7], [4, 12]]) dots(g, X + a, y + b, d > 0 ? ['..aa..a', '.aaaaaa', '..aa..a'] : ['a..aa..', 'aaaaaa.', 'a..aa..'], { a: '#9cc4f6' }); });
    bands(g, 0, B, 0, 8, 330, 205, ['#d3e6ff', '#bcd5fc', '#a2c0f5', '#88a7ea', '#718edb', '#5d76c8', '#4b60b0'], x => 4 + Math.sin(x * 0.05 + 1) * 2);
    for (let x = -g.left; x < g.w - g.left; x++) put(g, x, Math.round(4 + Math.sin(x * 0.05 + 1) * 2), '#e6f4ff');
    spread(g, 46, 4, (x, r) => { for (let k = 0; k < 5; k++) { const y = 16 + r() * (B - 28), n = 9 + r() * 14, X = x + r() * 36 - 18; for (let i = 0; i < n; i++) put(g, Math.round(X + i), Math.round(y + Math.sin(i * 0.5) * 1.3), y > 100 ? '#6a84d4' : '#8fb0ee'); } });
    const coral = (x, y, k, c) => { const b = [[0, 0, 0, -16], [0, -7, -9, -13], [-9, -13, -9, -20], [0, -11, 8, -17], [8, -17, 8, -25], [0, -16, -3, -25], [-9, -14, -14, -18]].map(p => limb(...p.map((v, i) => (i % 2 ? y : x) + v * k), 2.3 * k, 1.9 * k)), f = any(...b); stamp(g, f, c.f, c.line, [[(i, j) => !f(i + 1.5, j + 0.5), c.d], [(i, j) => !f(i - 1, j - 1), c.l]]); };
    const RED = { f: '#ec8fa6', d: '#cc7096', l: '#ffc0c8', line: '#8f5488' }, ORA = { f: '#f0ae86', d: '#d48b7a', l: '#ffd6ae', line: '#96667e' }, AQU = { f: '#86d6d4', d: '#68b8c8', l: '#bdf2e6', line: '#4a86ac' };
    spread(g, 108, 5, (x, r, d) => { const p = r() < 0.5; coral(x + d * 24, 24, 1, p ? RED : ORA); coral(x + d * 40, 20, 0.7, AQU); coral(x + d * 8, 15, 0.55, p ? ORA : RED); });
    spread(g, 90, 6, (x, r, d) => { const X = Math.round(x + d * 34), y = Math.round(48 + r() * 40); dots(g, X, y, r() < 0.5 ? ['..sss..', '.sSsSs.', 'sSsSsSs', 'sSsSsSs', '.sssss.', '..sss..'] : ['...y...', '..yyy..', 'yyyyyyy', '.yyyyy.', '.yy.yy.', '.y...y.'], { s: '#ffc4d2', S: '#ffe6ea', y: '#f8d49a' }); });
    spread(g, 38, 7, (x, r) => { for (let k = 0; k < 3; k++) { const q = 1.2 + r() * 1.8, X = x + r() * 30 - 15, y = T * r(); stamp(g, oval(X, y, q), null, '#c8f0ff'); dots(g, Math.round(X - q * 0.4), Math.round(y - q * 0.4), ['w'], { w: '#ffffff' }); } });
    for (const d of [-1, 1]) for (const [dx, h, p] of [[2, 52, 0], [-12, 34, 2], [-24, 22, 4]]) kelp(d * (g.w / 2 + dx), B + 3, h, p, { f: '#456fae', d: '#395c9c', l: '#5f8cc4', line: '#304a8a' });
  },

  shamayim(g) { // 夏瑪因：雲海上的浮島和小神殿
    const T = -g.top, B = bottom(g);
    bands(g, T, 8, 20, -4, 210, 128, ['#fffcf0', '#eef7f8', '#d5edfd', '#b8defb', '#9accf6', '#7eb8f0', '#68a4e8']);
    for (const [k, c] of [[0, '#ffb3bb'], [3, '#ffd9a6'], [6, '#fff2b4'], [9, '#c0ebc0'], [12, '#b4d4fb']]) veil(g, Object.assign(both(oval(-6, 10, 118 - k, 104 - k), not(oval(-6, 10, 115 - k, 101 - k))), { b: [-125, -96, 113, 4] }), c, 0.6);
    const W = { f: '#f4f9ff', d: '#d6e6fb', l: '#ffffff', line: '#bcd3f4' };
    const cloud = (x, y, k, c = W) => puffs(g, [[x - 16 * k, y, 6 * k], [x - 7 * k, y - 4 * k, 8 * k], [x + 4 * k, y - 6 * k, 9 * k], [x + 14 * k, y - 1 * k, 7 * k], [x, y + 1, 7 * k]], c);
    spread(g, 64, 1, (x, r, d) => cloud(x + d * r() * 20, T * (0.62 + r() * 0.26), 0.7 + r() * 0.35, { ...W, line: null }));
    const island = (x, y, k, what) => {
      const rock = poly([x - 26 * k, y], [x - 19 * k, y + 9 * k], [x - 10 * k, y + 12 * k], [x - 5 * k, y + 24 * k], [x + 1 * k, y + 32 * k], [x + 5 * k, y + 20 * k], [x + 13 * k, y + 14 * k], [x + 20 * k, y + 8 * k], [x + 26 * k, y]);
      stamp(g, rock, '#b7a9dc', '#7f74b2', [[(i, j) => i > x + 3 * k + Math.sin(j * 0.5) * 2, '#9c8dc8'], [(i, j) => i < x - 6 * k && Math.sin(i * 0.7 + j * 0.5) > 0.6, '#d0c5ec']]);
      if (what === 'temple') {
        stamp(g, box(x - 13, y - 5, x + 13, y - 3), '#ffffff', '#9aa6cc');
        for (const a of [-11, -4, 4, 11]) stamp(g, box(x + a - 1, y - 20, x + a + 1, y - 5), '#ffffff', '#9aa6cc', [[i => i > x + a, '#d6def2']]);
        stamp(g, poly([x - 15, y - 20], [x + 15, y - 20], [x, y - 31]), '#f7d98e', '#b58d5a', [[i => i > x + 2, '#e2b96c'], [oval(x, y - 23.5, 2), '#fff6d0']]);
      } else {
        stamp(g, box(x - 1, y - 12 * k, x + 1, y), '#b08a70', '#77594f');
        bush(g, [[x - 6 * k, y - 15 * k, 6 * k], [x + 6 * k, y - 16 * k, 6 * k], [x, y - 21 * k, 7 * k]], { f: '#93d09a', d: '#74b88a', l: '#bfe8b0', line: '#5c9a7c' });
      }
      const grass = both(oval(x, y, 27 * k, 5 * k), (i, j) => j < y + 2 + 1.5 * Math.sin(i * 0.9));
      stamp(g, grass, '#a4d98c', '#67a57c', [[(i, j) => j > y + 0.5, '#83c380'], [(i, j) => j < y - 3 * k, '#c8ee9f']]);
    };
    const fall = (x, y) => { for (let j = y; j < 4; j++) for (let i = 0; i < 6; i++) if ((j - y) / (4 - y) < 0.55 || BAYER[(j & 3) * 4 + ((x + i) & 3)] / 16 > ((j - y) / (4 - y) - 0.55) * 2) put(g, x + i, j, (i + (j >> 2)) % 3 ? '#e6f6ff' : '#ffffff'); };
    fall(-49, -43); island(-60, -46, 0.95, 'temple'); island(66, -56, 0.8, 'tree'); island(18, -78, 0.42, 'tree');
    if (g.w > 240) { fall(196, -51); island(184, -54, 1, 'temple'); island(-182, -60, 0.9, 'tree'); island(-250, -34, 0.6, 'tree'); island(262, -30, 0.7, 'tree'); }
    for (const [x, y] of [[-8, -58], [6, -64], [22, -58], [110, -70], [124, -76], [-116, -74]]) dots(g, x, y, ['b.....b', '.bb.bb.', '...b...'], { b: '#7f9fd4' });
    spread(g, 58, 2, (x, r, d) => cloud(x + d * (10 + r() * 14), -10 - r() * 8, 0.9 + r() * 0.3));
    bands(g, 0, B, 0, 8, 330, 205, ['#ffffff', '#f4f8ff', '#e7effe', '#d6e3fb', '#c2d3f6', '#adc0ef', '#98abe4'], () => 2);
    spread(g, 15, 3, (x, r) => puffs(g, [[x + r() * 5, 5, 8 + r() * 3]], { f: '#ffffff', d: '#e4eefe', l: '#ffffff', line: null }));
    bands(g, 0, B, 0, 8, 330, 205, ['#ffffff', '#f4f8ff', '#e7effe', '#d6e3fb', '#c2d3f6', '#adc0ef', '#98abe4'], x => 7 + 3 * Math.abs(Math.sin(x * 0.17)));
    spread(g, 44, 4, (x, r) => { for (let k = 0; k < 4; k++) { const y = Math.round(20 + r() * (B - 36)), X = Math.round(x + r() * 34 - 17); if (Math.abs(X) > 24 || r() < 0.4) dots(g, X, y, ['..aaaa.....', '.a....a.aa.', 'a..aa..a..a', '....a......'], { a: y > 100 ? '#a4b8ea' : '#c6d8f8' }); } });
    spread(g, 40, 5, (x, r) => { for (let k = 0; k < 2; k++) dots(g, Math.round(x + r() * 30 - 15), Math.round(24 + r() * (B - 50)), ['..y..', '.yyy.', 'yywyy', '.yyy.', '..y..'], { y: '#f9dc94', w: '#fffbe6' }); }, 1);
    for (const d of [-1, 1]) puffs(g, [[d * (g.w / 2 - 2), B + 2, 20], [d * (g.w / 2 - 22), B + 5, 15], [d * (g.w / 2 - 38), B + 7, 11]], { f: '#aebfee', d: '#95a7e0', l: '#c8d6f8', line: '#8093d2' });
  },
};
export const SCENE_IDS = Object.keys(SCENES);

// w × h 格，horizon 是地平線在第幾列
export function scene(id, w, h, horizon) {
  if (!SCENE_IDS.includes(id)) throw new Error(`沒有這張圖：${id}`);
  const g = grid(w, h, horizon, Math.floor(w / 2));
  SCENES[id](g);
  return g;
}
