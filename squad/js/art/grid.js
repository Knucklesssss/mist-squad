// 像素圖的小工具：形狀是 (x, y) => 在不在裡面；stamp 把形狀蓋到格子上，外圍自動描一圈線。
// import 時不碰 DOM。
// left、top：座標 0 的左邊、上面多留幾格。kx、ky：形狀放大幾倍（戴王冠的怪、被壓扁），格子和描線還是一格
export const grid = (w, h, top = 0, left = 0, kx = 1, ky = kx) => ({ w, h, top, left, kx, ky, a: new Array(w * h).fill(null) });
export const put = (g, x, y, c) => { x += g.left; y += g.top; if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.a[y * g.w + x] = c; };
export const peek = (g, x, y) => g.a[(y + g.top) * g.w + x + g.left];

// 形狀帶著自己的範圍 b，蓋的時候只掃那一塊
const boxed = (f, x1, y1, x2, y2) => Object.assign(f, { b: [x1, y1, x2, y2] });
const span = (...p) => [Math.min(...p.map(k => k[0])), Math.min(...p.map(k => k[1])), Math.max(...p.map(k => k[2])), Math.max(...p.map(k => k[3]))];

export const poly = (...p) => boxed((x, y) => {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}, ...span(...p.map(([x, y]) => [x, y, x, y])));
export const oval = (cx, cy, rx, ry = rx) => boxed((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, cx - rx, cy - ry, cx + rx, cy + ry);
export const box = (x1, y1, x2, y2) => boxed((x, y) => x >= x1 && x <= x2 && y >= y1 && y <= y2, x1, y1, x2, y2);
// 粗線：頭尾粗細可以不同
export const limb = (x1, y1, x2, y2, r1, r2 = r1) => {
  const r = Math.max(r1, r2);
  return boxed((x, y) => {
    const [dx, dy] = [x2 - x1, y2 - y1];
    const u = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x1 - dx * u, y - y1 - dy * u) <= r1 + (r2 - r1) * u;
  }, Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r);
};
// 一節一節接起來的粗線（尾巴）
export const chain = p => any(...p.slice(1).map(([x, y, r], i) => limb(p[i][0], p[i][1], x, y, p[i][2], r)));
export const any = (...f) => Object.assign((x, y) => f.some(k => k(x, y)), f.every(k => k.b) && { b: span(...f.map(k => k.b)) });
export const both = (a, b) => Object.assign((x, y) => a(x, y) && b(x, y), (a.b ?? b.b) && { b: a.b ?? b.b });
export const not = f => (x, y) => !f(x, y);
export const move = (f, dx, dy) => Object.assign((x, y) => f(x - dx, y - dy), f.b && { b: [f.b[0] + dx, f.b[1] + dy, f.b[2] + dx, f.b[3] + dy] });

export const edge = (f, dx, dy) => (x, y) => !f(x + dx, y + dy); // 形狀最外面那一格：往 (dx, dy) 就出去了
export const every = (n, k = 0) => x => ((Math.round(x) + k) % n + n) % n === 0;

export function stamp(g, raw, fill, line, tones = []) {
  const { kx, ky } = g, b = raw.b ?? [-g.left / kx, -g.top / ky, (g.w - g.left) / kx, (g.h - g.top) / ky];
  const x0 = Math.max(-g.left, Math.floor(b[0] * kx)) - 2, x1 = Math.min(g.w - g.left, Math.ceil(b[2] * kx)) + 2;
  const y0 = Math.max(-g.top, Math.floor(b[1] * ky)) - 2, y1 = Math.min(g.h - g.top, Math.ceil(b[3] * ky)) + 2;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (w < 1 || h < 1) return;
  const on = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (raw((x0 + i) / kx, (y0 + j) / ky)) on[j * w + i] = 1;
  const near = (a, n) => (n % w ? a[n - 1] : 0) + (n % w < w - 1 ? a[n + 1] : 0) + (n >= w ? a[n - w] : 0) + (n < w * (h - 1) ? a[n + w] : 0);
  const keep = on.map((v, n) => (v && near(on, n) > 1 ? 1 : 0)); // 圓弧頂端常多出孤零零一格，先修掉
  for (let n = 0; n < keep.length; n++) {
    const x = x0 + (n % w), y = y0 + Math.floor(n / w);
    if (!keep[n]) {
      if (line && near(keep, n)) put(g, x, y, line);
      continue;
    }
    let c = fill;
    for (const [t, k] of tones) if (t(x / kx, y / ky)) c = k;
    if (c) put(g, x, y, c);
  }
}
// 直接點格子：rows 是文字，每個字對到 key 裡的顏色，空白跳過
export const dots = (g, x0, y0, rows, key) => rows.forEach((r, y) => [...r].forEach((c, x) => c !== ' ' && c !== '.' && put(g, x0 + x, y0 + y, key[c])));
export const flip = rows => rows.map(r => [...r].reverse().join(''));
// 把一塊範圍裡的某個顏色換掉
export const tint = (g, x0, y0, w, h, from, to) => {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (peek(g, x, y) === from) put(g, x, y, to);
};
