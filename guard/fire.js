// 灼燒的畫面：怪身上和頭上的火、夥伴之間的火線。一格一格自己畫
import { dots, grid } from '../squad/js/art/grid.js';
import { blit, keep, toCanvas } from './look.js?v=eff1b26a';

const INK = [{ o: '#ff6a2a', y: '#ffb93c', w: '#fff3b0' }, { o: '#e0218a', y: '#ff7ac8', w: '#fff0fb' }]; // 一般是橘的，疊滿變粉紅
const FRAMES = [
  ['....o....', '...oo....', '...oyo.o.', '.o.oyo.o.', '.oooyyoo.', '.oyyyyyo.', 'oyyywyyyo', 'oyywwwyyo', 'oyywwwyyo', '.oyywyyo.', '..ooooo..'],
  ['.....o...', '....oo...', '.o.oyo...', '.o.oyyo..', '.ooyyyoo.', '.oyyyyyo.', 'oyyywyyo.', 'oyywwwyyo', 'oyywwwyyo', '.oyywyyo.', '..ooooo..'],
  ['...o.....', '...oo..o.', '...oyo.o.', '..oyyo.o.', '.ooyyyoo.', '.oyyyyyo.', '.oyywyyyo', 'oyywwwyyo', 'oyywwwyyo', '.oyywyyo.', '..ooooo..'],
];
export const flame = (i, hot = false) => keep(`fire/${i % 3}/${hot}`, () => {
  const art = FRAMES[i % 3];
  const [w, h] = [art[0].length + 1, art.length];
  const g = grid(w, h, 0, 0);
  dots(g, 0, 0, art, INK[hot ? 1 : 0]);
  return { img: toCanvas(g), mid: w / 2, foot: h };
});
// 怪身上的大火：15×19，有外框，在沙地上也看得清楚。i 是 0～3
export const blaze = (i, hot = false) => keep(`blaze/${i % 4}/${hot}`, () => {
  const [w, h] = [18, 21];
  const g = grid(w, h, 9, 20);
  const sway = Math.sin((i % 4) * Math.PI / 2);
  const inside = (x, y, k) => { // 上尖下圓，尖端左右晃；k 是大小
    const v = -y / (18 * k); // 0 在底、1 在尖端
    if (v < 0 || v > 1) return false;
    const half = 7.2 * k * (v < 0.3 ? Math.sqrt(1 - ((0.3 - v) / 0.42) ** 2) : ((1 - v) / 0.7) ** 0.8);
    return Math.abs(x - sway * 3 * v * v - Math.sin(v * 9 + i * 1.6) * 0.9 * v) <= half;
  };
  const c = INK[hot ? 1 : 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [a, b] = [x - 8.5, y - 19.5];
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => inside(a + p, b + q, 1));
    g.a[y * w + x] = inside(a, b, 1) ? (inside(a, b + 1, 0.42) ? c.w : inside(a, b + 0.5, 0.7) ? c.y : c.o) : near ? (hot ? '#6a0f4a' : '#7a1f14') : null;
  }
  return { img: toCanvas(g), mid: 9, foot: 20 };
});
// 一串小火在夥伴之間跑，往下垂一點，從腳前面過，才不會被人擋住。list 是腳底的位置，從左到右
export function fireLine(ctx, list, t, quiet) {
  for (let i = 1; i < list.length; i++) {
    const [[ax, ay], [bx, by]] = [list[i - 1], list[i]];
    const far = Math.max(1, Math.hypot(bx - ax, by - ay));
    const up = Math.abs(by - ay) / far; // 上下排的往旁邊彎，才不會穿過身體
    const at = d => { const k = d / far, b = Math.sin(k * Math.PI); return [ax + (bx - ax) * k - b * 38 * up ** 3, ay + (by - ay) * k + 4 + b * 9 * (1 - up)]; };
    for (const [r, color] of [[2, '#8a2a1e'], [1, '#ffae42']]) for (let d = 0; d <= far; d += 2) {
      const [x, y] = at(d);
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x) - r, Math.round(y) - r, r * 2, r * 2);
    }
    if (!quiet) for (let d = (t * 22) % 24; d < far; d += 24) blit(ctx, flame(Math.floor(t * 9 + d)), ...at(d));
  }
  list.forEach(([x, y], i) => blit(ctx, flame(Math.floor(t * 9 + i)), x, y + 6));
}
