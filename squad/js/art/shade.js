// 怪物共用的上色：圓球、亮邊暗邊、葉子、一團一團的雲
import { any, oval, poly, stamp } from './grid.js';

export const INK = '#35183f';
export const KEY = { L: INK, m: '#ff4fc8', p: '#ffc4f2', w: '#ffffff', c: '#a08fc4', r: '#ff7f95' };
// 圓球：左上一塊亮光，右下暗一階
export const ball = (cx, cy, rx, ry, c) => [oval(cx, cy, rx, ry), c.f, c.line, [
  [(x, y) => ((x - cx + rx * 0.18) / rx) ** 2 + ((y - cy + ry * 0.2) / ry) ** 2 > 0.9, c.d], [oval(cx - rx * 0.38, cy - ry * 0.56, rx * 0.34, ry * 0.2), c.l]]];
export const lit = (f, c, n = 1.5) => [f, c.f, c.line, [[(x, y) => !f(x + n, y + n), c.d], [(x, y) => !f(x - 1, y - 1), c.l]]];
export const leaf = (x, y, dx, dy, r = 0.34) => poly([x, y], [x + dx * 0.35 - dy * r, y + dy * 0.35 + dx * r], [x + dx, y + dy], [x + dx * 0.35 + dy * r, y + dy * 0.35 - dx * r]);
// 雲、羊毛：一團一團，亮光在每一團的左上
export const puffs = (g, balls, c) => stamp(g, any(...balls.map(([x, y, r]) => oval(x, y, r))), c.f, c.line, [
  [(x, y) => !balls.some(([a, b, r]) => Math.hypot(x - a + 1, y - b + 1.5) < r - 0.7), c.d],
  [(x, y) => balls.some(([a, b, r]) => Math.hypot(x - a + 0.5, y - b + 0.5) < r - 1.5 && y - b + (x - a) * 0.35 < -r * 0.15), c.l]]);
// 樹叢：邊緣是一片片葉子的鋸齒，每一團左上亮、右下暗
const clump = ([a, b, r], k = 1, dx = 0, dy = 0) => (x, y) => { const [u, v] = [x - a - dx, y - b - dy], n = Math.round(r * 0.9) + 2; return Math.hypot(u, v) < r * k + Math.abs(Math.sin(Math.atan2(v, u) * n * 0.5 + a)) * 1.8 - 1; };
export const bush = (g, balls, c) => {
  const inside = balls.map(k => clump(k)), core = balls.map(([a, b, r]) => clump([a, b, r], 0.88, -r * 0.1, -r * 0.14)), top = balls.map(([a, b, r]) => clump([a, b, r], 0.48, -r * 0.26, -r * 0.34));
  const f = Object.assign((x, y) => inside.some(k => k(x, y)), { b: [Math.min(...balls.map(k => k[0] - k[2])) - 2, Math.min(...balls.map(k => k[1] - k[2])) - 2, Math.max(...balls.map(k => k[0] + k[2])) + 2, Math.max(...balls.map(k => k[1] + k[2])) + 2] });
  const last = (list, x, y) => { for (let i = balls.length - 1; i >= 0; i--) if (inside[i](x, y)) return list[i](x, y); return false; }; // 後面的團蓋住前面的
  stamp(g, f, c.f, c.line, [[(x, y) => !last(core, x, y), c.d], [(x, y) => last(top, x, y), c.l], [(x, y) => last(top, x, y) && Math.sin(x * 1.9 + Math.round(y) * 2.3) > 0.82, c.f]]);
};

export const MOSS = { f: '#7cc55a', d: '#4f9a4c', l: '#c5ec86', line: '#265038' };
export const CREAM = { f: '#fff0d2', d: '#e6c69c', l: '#ffffff', line: '#7d5a44' };
export const GOLD = { f: '#ffd257', d: '#dd9330', l: '#fff6b8', line: '#7d3f1c' };
export const PINK = { f: '#ff9db4', d: '#e06c92', l: '#ffdbe0', line: '#8c2f58' };
