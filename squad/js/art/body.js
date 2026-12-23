// Q 版角色的共用骨架：同一張臉、同一種身材。每位角色給自己的頭髮、衣服、種族特徵和手。
// 幾乎正面、微微朝右：頭髮包住臉，臉扁扁的：寬 17 格，眼睛上緣到下巴只有 7 格，下巴是平的。虹膜 3 格寬，中間隔 6 格，嘴巴 1 格。
// 輪廓線跟著每塊顏色走，不用同一種深色。每個姿勢都由同一組部件重畫，不是旋轉圖片。
import { any, box, dots, edge, every, grid, limb, poly, stamp, tint } from './grid.js';

const TOP = 26, LEFT = 20;
export const W = 72 + LEFT * 2, H = 92 + TOP, FOOT = 86 + TOP, MID = 36 + LEFT;
const BASE = {
  ink: '#33203a', white: '#ffffff', glint: '#e4fff4', // 睫毛、反光
  skin: '#ffefdc', skinD: '#f2bd9b', skinLine: '#94553f', chin: '#6e3b38', blush: '#ffaa9f', lip: '#d8606a', mouth: '#ff8f8f',
};
export const REST = { by: 0, hx: 0, hy: 0, lean: 0, eye: 'open', mouth: 'smile', armB: [49, 61], armF: [23, 61], legB: [40, 85, 0], legF: [32, 86, 0], tail: 0, ear: 0, hair: 0 };

const EYES = { // 從 (hx + 28, hy + 35) 開始。L 睫毛、h 反光、P 瞳孔、e E l 虹膜由深到亮
  open: ['', '..LLL......LLL...', 'LLhPe......hPeL..', '.wePE......EPewL.', '.wEPE......EPEw..', '..lll......lll...'],
  shut: ['', '', '', 'L....L.....L...L.', '.LLLL.......LLL..'],
  happy: ['', '', '..LLL.......LLL..', '.L...L.....L...L.', 'L...............L'],
  hurt: ['', '', '.LL..........LL..', '...LL......LL....', '...LL......LL....', '.LL..........LL..'],
  angry: ['.L.............L.', '..LLL......LLL...', '.LhPe......hPeL..', '.wEPE......EPEw..', '.wEEE......EEEw..', '..lll......lll...'],
};
const MOUTH = { smile: ['.o.'], open: ['oRo', '.o.'], sad: ['.o.', 'o.o'], small: ['.o.'] }; // 從 (hx + 35, hy + 42) 開始

// 人的手：平常小小一顆，握拳，張開
const HANDS = {
  rest: ['.LLL.', 'LsssL', 'LsssL', '.LdL.'],
  palm: ['..L.L..', '.LsLsL.', 'LsssssL', 'LsssssL', '.LsssL.', '..LLL..'],
  big: ['.LLLL.', 'LssssL', 'LssssL', 'LsddsL', '.LLLL.'],
};
export const handKey = C => ({ L: C.skinLine, s: C.skin, d: C.skinD });

// 鞋子：方頭、正面朝前，只有鞋尖往面對的那邊多一格。(x, y) 是腳底中間，up 是鞋尖抬幾格
export const block = (x, y, up, tall) => any(box(x - 2, y - tall, x + 2, y), box(x - 2, y - 2 - up, x + 3, y - up));
// 一般的鞋：c 是 { fill, dark, light, sole, line }，tall 是鞋筒高
export const shoe = (tall, c, more) => (g, x, y, up) => {
  stamp(g, block(x, y, up, tall), c.fill, c.line, [[i => i >= x + 2, c.dark], [(i, j) => j === y - 2 - up && i > x && i < x + 3, c.light], [(i, j) => j >= y - (i > x + 2 ? up : 0), c.sole]]);
  more?.(g, x, y, up);
};

// 裙子：從腰往外散開，n 片褶。下擺中間低、兩側高，每片褶再垂下去一格，所以是波浪
// sway 是下擺往旁邊甩幾格。low 是離下擺幾格（0 = 最下面那排），fold 是褶痕，from 是從多高開始畫（0 腰、1 下擺）
export function flare(sx, y, { top, bottom, h, n, sway = 0, wave = 1 }) {
  const at = (x, yy) => {
    const t = Math.max(0, Math.min(1.2, (yy - y) / h)), half = top + (bottom - top) * t ** 0.75;
    const u = (x - sx - sway * t * t) / half, k = ((u + 1) / 2) * n;
    return { t, u, i: Math.floor(k), d: ((k - Math.floor(k)) * 2 * half) / n, wide: (2 * half) / n };
  };
  const low = (x, yy) => { const a = at(x, yy); return Math.round(y + h - 2 * a.u * a.u + (a.d >= 1 && a.d < a.wide - 0.4 ? wave : 0)) - yy; };
  const arc = (x, yy) => Math.round(y + h - 2 * at(x, yy).u ** 2) - yy; // 同樣是離下擺幾格，但不跟波浪，畫橫條用
  const f = Object.assign((x, yy) => yy >= y - 1 && Math.abs(at(x, yy).u) <= 1 && low(x, yy) >= 0, { b: [sx - bottom - Math.abs(sway) * 1.5 - 3, y - 1, sx + bottom + Math.abs(sway) * 1.5 + 3, y + h + 2] });
  return { at, low, arc, f, fold: from => (x, yy) => { const a = at(x, yy); return a.d < 1 && a.i > 0 && a.t > from[a.i % from.length]; } };
}

// who 可以給：C 顏色、rest 平常姿勢、behind（尾巴、翅膀）、hairBack、back（背後的衣服）、leg、sleeve、wrist、skirt、top、over（披肩、領結）、
// ears、eyes、mouth、hair（前面的頭髮）、crown（帽子、頭飾）、hold（手上的東西，畫在手下面）、hand（自己畫手）、floor（最前面，例如雲）
export function chibi(who, pose = {}) {
  const p = { ...REST, ...who.rest, ...pose };
  const g = grid(W, H, TOP, LEFT);
  const C = { ...BASE, ...who.C };
  const b = p.by, sw = p.hair;
  const hx = p.hx + Math.round(p.lean * 1.5), hy = p.hy + b + 2; // 頭
  const cx = 36 + Math.round(p.lean), sx = 36 + Math.round(p.lean / 2), y0 = 48 + b; // 上身、腰、肩膀高度
  const kind = side => (p.big === side ? 'big' : p.palm ? 'palm' : 'rest');
  const k = {
    g, p, b, sw, C, hx, hy, cx, sx, y0, kind,
    P: (...pts) => poly(...pts.map(([x, y, s = 0]) => [hx + x - sw * s, hy + y])), // 頭上的形狀；第三個數字是被風吹動幾分
    D: (x, y, rows, key) => dots(g, hx + x, hy + y, rows, key),
  };

  who.behind?.(k);
  who.hairBack?.(k);
  who.back?.(g, cx, y0, k);

  // 腳：[腳跟 x, 鞋底 y, 鞋尖抬起]
  const L = who.leg;
  const leg = ([x, y, up], hip) => {
    if (!L) return;
    const y1 = 68 + b, ky = y - 4, at = t => [hip + (x - hip) * t, y1 + (ky - y1) * t];
    const [mx, my] = at(L.sockAt);
    const right = (i, j) => i >= hip + ((x - hip) * (j - y1)) / (ky - y1 || 1) + 1;
    stamp(g, limb(hip, y1, x, ky, 2.1), C.skin, C.skinLine, [[right, C.skinD]]);
    if (L.sock) stamp(g, limb(mx, my + 1, x, ky, 2.1), L.sock, L.sockLine, [[right, L.sockD], [(i, j) => j <= my + 0.5, L.band]]);
    L.shoe(g, x, y, up);
  };
  leg(p.legB, 40 + (sx - 36));

  // 手臂：從肩膀往外，袖子越往下越寬、袖口平切，手掌只露出一點。drop 是和服那種往下垂的袖袋
  const S = who.sleeve, arms = who.wrist ?? { fill: C.skin, dark: C.skinD, line: C.skinLine, r: [1.2, 1.4, 1.4], gap: [2, 3, 4] };
  const arm = ([x, y], ax, how) => {
    const n = ['rest', 'palm', 'big'].indexOf(how);
    const ay = y0 + 3, len = Math.hypot(x - ax, y - ay) || 1, [ux, uy] = [(x - ax) / len, (y - ay) / len], end = Math.max(2, len - (S.short ?? 0) - arms.gap[n]);
    const u = (i, j) => (i - ax) * ux + (j - ay) * uy, v = (i, j) => (j - ay) * ux - (i - ax) * uy, on = t => [ax + ux * end * t, ay + uy * end * t];
    const cone = (i, j) => { const t = u(i, j); return t <= end && (t < 0 ? Math.hypot(i - ax, j - ay) <= S.r[0] : Math.abs(v(i, j)) <= S.r[0] + ((S.r[1] - S.r[0]) * t) / end); };
    const [mx, my] = on(0.4), [ex, ey] = on(1), out = Math.sign(ux) || 1;
    const f = S.drop ? any(cone, poly([mx, my], [ex, ey], [ex + out * 0.5, ey + S.drop], [mx + out * 1.5, my + S.drop * 0.9])) : cone;
    stamp(g, limb(ex - ux, ey - uy, x, y, arms.r[n]), arms.fill, arms.line, [[(i, j) => v(i, j) > 0.5, arms.dark]]); // 手腕
    stamp(g, f, S.fill, S.line, [
      [(i, j) => edge(f, 0, 1)(i, j) || edge(f, 1, 0)(i, j), S.dark], [(i, j) => S.dot && u(i, j) > end - 5 && every(4)(i + 2 * j) && every(2)(j), S.dot],
      [(i, j) => (S.drop ? edge(f, out, 0)(i, j) && u(i, j) > end - 3 : u(i, j) > end - (S.trim ?? 1)), S.cuff]]);
  };
  arm(p.armB, 40 + cx - 36, kind('B'));
  leg(p.legF, 32 + (sx - 36));
  who.skirt?.(g, sx, 60 + b, -sw - Math.round(p.lean / 2), b < -2 ? 1.5 : 0, k); // 下擺慢半拍，跳起來會撐開
  who.top(g, cx, y0, k);
  arm(p.armF, 32 + cx - 36, kind('F'));
  stamp(g, poly([hx + 34, hy + 43], [hx + 38, hy + 43], [cx + 2.5, y0 + 1], [cx - 1.5, y0 + 1]), C.skinD, null);
  who.over?.(g, cx, y0, k);
  who.ears?.(k);

  // 臉：扁的一整塊長方形，下巴一條平線。兩側下角不收窄，是前面的頭髮蓋住的
  stamp(g, poly([hx + 25, hy + 31], [hx + 47, hy + 31], [hx + 47, hy + 43.4], [hx + 25, hy + 43.4]), C.skin, C.chin, [[(x, y) => y <= hy + 35, C.skinD]]);
  k.D(34, 44, ['nnnnn'], { n: C.skinD });
  k.D(28, 41, ['bbb...........bbb'], { b: C.blush });
  const eyes = who.eyes?.[p.eye] ?? EYES[p.eye], key = { L: C.ink, w: C.white, e: C.eyeD, P: C.pupil, E: C.eye, l: C.eyeL, h: C.glint };
  k.D(28, 35, eyes, key);
  k.D(35, 42, who.mouth?.[p.mouth] ?? MOUTH[p.mouth], { o: C.lip, R: C.mouth, w: C.white });

  who.hair(k);
  tint(g, hx + 28, hy + 28, 18, 16, C.hairLine, C.hairD); // 瀏海蓋在臉上的邊不用深線
  k.D(28, 35, eyes.slice(0, 3), key); // 睫毛畫在頭髮上面
  who.crown?.(k);

  who.hold?.(k);
  const hand = ([x, y], how, side) => {
    if (who.hand?.(k, [Math.round(x), Math.round(y)], how, side)) return;
    const rows = HANDS[how];
    dots(g, Math.round(x) - (rows[0].length >> 1), Math.round(y) - (rows.length >> 1), rows, who.glove ?? handKey(C));
  };
  hand(p.armB, kind('B'), 'B');
  hand(p.armF, kind('F'), 'F');
  who.floor?.(k);
  return g;
}
