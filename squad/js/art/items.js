// 小圖：四個地區的寶物、「點擊」的圖示。座標：底邊中央是 (0, 0)，往上是負的，一個約 28 格寬
import { any, both, box, chain, dots, grid, limb, not, oval, poly, stamp } from './grid.js';
import { GOLD, INK, MOSS, ball, leaf, lit } from './shade.js';

const ray = (cx, cy, R, r, n, turn = 0) => poly(...Array.from({ length: n * 2 }, (_, i) => {
  const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2 + turn, d = i % 2 ? r : R;
  return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
}));
const twinkle = (g, x, y, c = '#fffbe0') => dots(g, x - 2, y - 2, ['..w..', '..w..', 'wwwww', '..w..', '..w..'], { w: c });

export const ITEMS = {
  fruit(g) { // 涅莫拉：會發光的果子
    stamp(g, ...ball(0, -11, 12, 11, { f: '#ffa24a', d: '#e2683f', l: '#ffe9a0', line: '#8a3a2a' }));
    stamp(g, oval(-1, -13, 6.5, 5.5), '#ffc85e', null);
    stamp(g, oval(-5, -17, 3, 2), '#fff6c8', null);
    stamp(g, limb(0, -21, 2, -26, 0.8), '#8a5a3c', '#4a2c22');
    stamp(g, ...lit(leaf(2, -24, 11, -3, 0.42), MOSS));
    twinkle(g, -12, -25);
    twinkle(g, 13, -8);
  },
  chest(g) { // 瑟魯沙：沙漠寶箱
    const W = { f: '#b9713f', d: '#8a4c30', l: '#dd9a5c', line: '#4a261f' };
    const lid = both(oval(0, -15, 14, 11), box(-14, -27, 14, -15)), base = box(-14, -14, 14, 0);
    stamp(g, ...lit(base, W));
    stamp(g, ...lit(lid, W));
    for (const x of [-9, 9]) stamp(g, both(any(lid, base), box(x - 1.5, -27, x + 1.5, 0)), GOLD.f, null, [[i => i > x + 0.5, GOLD.d]]);
    stamp(g, box(-13, -14, 13, -13), '#fff3a8', null);
    stamp(g, ...lit(box(-3, -17, 3, -9), GOLD));
    dots(g, -1, -14, ['LLL', '.L.', '.L.'], { L: INK });
    twinkle(g, 13, -27);
  },
  bubble(g) { // 布托斯：包著珍珠的泡泡
    const f = oval(0, -14, 13, 13);
    stamp(g, f, '#8fdcf8', '#3a7fb8', [[(x, y) => Math.hypot(x + 1, y + 15) > 11, '#5fb6e8'], [oval(0, -13, 9, 8.5), '#b4ecff']]);
    stamp(g, ...ball(0, -12, 6, 6, { f: '#ffeaf4', d: '#e0b2dc', l: '#ffffff', line: '#9a6aa8' }));
    stamp(g, both(oval(0, -14, 10.5, 10.5), both(not(oval(1.5, -12.5, 10.5, 10.5)), (x, y) => y < -13)), '#ffffff', null);
    dots(g, 6, -9, ['.w', 'ww', 'w.'], { w: '#e8fbff' });
  },
  meteor(g) { // 夏瑪因：拖著尾巴的流星
    stamp(g, chain([[-14, -2, 0.6], [-7, -7, 2.6], [1, -13, 5]]), '#9fdcff', '#5a7fc8', [[(x, y) => y < x * -0.8 - 11, '#d8f4ff'], [(x, y) => y > x * -0.8 - 7, '#7ab4f0']]);
    const f = ray(4, -16, 12.5, 6.2, 5);
    stamp(g, f, GOLD.f, GOLD.line, [[(x, y) => !f(x + 1.6, y + 1.6), GOLD.d], [(x, y) => !f(x - 1.4, y - 1.4), GOLD.l]]);
    dots(g, 1, -18, ['L...L', 'L...L', '.....', '.LLL.'], { L: INK });
    twinkle(g, -10, -24, '#e4f6ff');
  },
  spark(g) { // 點擊：一下打中的火花
    const f = ray(0, -14, 14.5, 8, 8);
    stamp(g, f, GOLD.f, GOLD.line, [[(x, y) => Math.hypot(x, y + 14) > 9, GOLD.d], [oval(0, -14, 6.5), GOLD.l], [oval(0, -14, 4), '#ffffff']]);
  },
};

export function item(id) {
  const g = grid(36, 36, 32, 18);
  ITEMS[id](g);
  return { ...g, foot: 32, mid: 18 };
}
