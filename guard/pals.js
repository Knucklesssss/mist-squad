// 守路版才有的兩位人形夥伴：芬妮克、奧薇絲。骨架和動作借用正式版的 js/art/body.js、heroes.js，正式版不會看到她們
import { any, both, box, chain, dots, edge, every, limb, not, oval, poly, stamp } from '../squad/js/art/grid.js';
import { flare, shoe } from '../squad/js/art/body.js';
import { WHO } from '../squad/js/art/heroes.js';
import { CHAR_IDS } from '../squad/js/art/index.js';
import { puffs } from '../squad/js/art/shade.js';
import * as nemora from './nemora.js?v=6d97534b';
import * as serusha from './serusha.js?v=6d97534b';
import * as bythos from './bythos.js?v=6d97534b';
import * as shamayim from './shamayim.js?v=6d97534b';
import * as tartaro from './tartaro.js?v=6d97534b';

const G = { f: '#ffd561', d: '#d99a3c', l: '#fff5bc', line: '#7a4a24' };

// 芬妮克：耳廓狐，火藥工匠。超大的耳朵、護目鏡、紅圍巾，手上一顆點著的圓火藥
const S = { f: '#f6d9a4', d: '#dcae74', l: '#fff3cf', line: '#76482f' }; // 沙色的毛
const M = { f: '#a8344a', d: '#7d2340', l: '#d8596a', line: '#451430' }; // 暗紅
const TEAL = { f: '#3fa8a0', d: '#2a7a80', line: '#154650' };
const BOMB = ['......y.', '.....yo.', '...LL.s.', '..LkkLs.', '.LkwkkL.', 'LkwkkkkL', 'LkkkkkdL', 'LkkkkddL', '.LkkddL.', '..LLLL..'];
const BOMBKEY = { L: '#1d1430', k: '#4b4068', w: '#b9aee0', d: '#352b50', s: '#c99a62', y: '#fff27a', o: '#ff8a3c' };
const fennec = {
  C: { hair: S.f, hairM: '#ecc68c', hairD: '#c9945c', hairDD: '#9c6844', hairL: '#fffbe6', hairLine: S.line, eyeD: '#8a3a10', eye: '#f08a2c', eyeL: '#ffe07a', pupil: '#4a1a10' },
  rest: { bomb: 1 },
  mouth: { open: ['oRo', '.o.'], smile: ['.ow'] },
  sleeve: { r: [2.4, 3.8], fill: '#fff3de', dark: '#e2c6a4', line: '#8c6a54', cuff: M.f, trim: 1.6 },
  leg: { sockAt: 0.35, sock: '#5a3a3c', sockD: '#432a30', sockLine: '#2c1a22', band: G.f, shoe: shoe(6, { fill: '#b06a3c', dark: '#874a2e', light: '#dc9a5e', sole: '#4a2a22', line: '#3f221e' }, (g, x, y) => dots(g, x - 2, y - 6, ['ttttt', '.....', '..y..'], { t: S.f, y: G.f })) },
  behind({ g, p, b }) { // 蓬蓬的大尾巴，尾尖深色
    const w = p.tail, tail = any(chain([[33, 66 + b, 2.2], [25, 70 + b, 3.6], [16 - w * 0.4, 67 + b, 5.6], [11 - w * 0.8, 58 + b, 6], [12 - w * 1.2, 49 + b, 3.6]]), poly([7 - w * 1.1, 52 + b], [13 - w * 1.5, 41 + b], [17 - w * 1.1, 52 + b]));
    stamp(g, tail, S.f, S.line, [[(x, y) => !tail(x + 2.5, y + 2), S.d], [(x, y) => !tail(x - 1.6, y - 1), S.l], [(x, y) => y < 50 + b + Math.abs(((x + 60) % 5) - 2.5), '#8a5a3e'], [(x, y) => y < 50 + b + Math.abs(((x + 60) % 5) - 2.5) && x > 13 - w, '#6b4030']]);
  },
  hairBack: ({ g, C, P }) => stamp(g, P([21, 30], [50, 30], [52, 42], [53.5, 49, 1], [48, 48], [46, 52, 1], [41, 48], [31, 48], [26, 52.4, 1], [24, 48], [18.5, 49.4, 1], [20, 42]), C.hairD, C.hairLine, [[(x, y) => every(5)(x) && y > 60, C.hairDD]]),
  skirt(g, sx, y, sway, puff) {
    const u = flare(sx, y, { top: 6.5, bottom: 11 + puff, h: 12.5, n: 6, sway });
    stamp(g, u.f, M.f, M.line, [[(x, yy) => u.at(x, yy).u > 0.6, M.d], [(x, yy) => u.at(x, yy).u < -0.72 && yy < y + 8, M.l], [u.fold([0.45, 0.6]), M.d], [(x, yy) => u.low(x, yy) < 2, S.f], [(x, yy) => u.low(x, yy) === 3 && every(3)(x), G.f]]);
  },
  top(g, cx, y) { // 白襯衫、青色背心、皮帶掛著小火藥
    stamp(g, poly([cx - 5.5, y], [cx + 5.5, y], [cx + 6, y + 13], [cx - 6, y + 13]), '#fff3de', '#8c6a54', [[x => x > cx + 3, '#e2c6a4']]);
    for (const d of [-1, 1]) stamp(g, poly([cx + d * 6, y + 1], [cx + d * 2.4, y + 3], [cx + d * 2.6, y + 11], [cx + d * 6.8, y + 11]), TEAL.f, TEAL.line, [[x => (x - cx) * d > 4.6 && d > 0, TEAL.d], [(x, yy) => yy > y + 9.5, G.f]]);
    stamp(g, box(cx - 6, y + 11, cx + 6, y + 13), '#8a5236', '#40221c', [[x => Math.abs(x - cx) < 1.6, G.f]]);
    dots(g, cx - 7, y + 12, ['.s.', 'LkL', 'kwk', 'LkL'], { s: G.f, L: '#1d1430', k: '#4b4068', w: '#b9aee0' });
    dots(g, cx + 5, y + 12, ['.s.', 'LkL', 'kwk', 'LkL'], { s: G.f, L: '#1d1430', k: '#4b4068', w: '#b9aee0' });
  },
  over(g, cx, y, { sw }) { // 紅圍巾，一端在背後飄
    const tail = poly([cx - 6, y + 1], [cx - 14 - sw * 2, y + 4 - sw], [cx - 17 - sw * 2.4, y + 9 - sw], [cx - 11 - sw, y + 9], [cx - 5, y + 5]);
    stamp(g, tail, M.f, M.line, [[(x, yy) => yy > y + 6 - sw * 0.5, M.d], [(x) => x < cx - 14 - sw * 2, G.f]]);
    const f = oval(cx, y + 2, 8.2, 3.6);
    stamp(g, f, M.f, M.line, [[(x, yy) => yy > y + 3.4, M.d], [(x, yy) => yy < y + 0.4 && x < cx, M.l]]);
  },
  ears({ g, p, hx, hy, C }) { // 耳朵比臉還大
    const e = p.ear;
    for (const m of [0, 1]) {
      const at = (x, y, k = 1) => [hx + (m ? 70.6 - x + e * k : x - e * k), hy + y + e * k * 1.4];
      const f = poly(at(21, 34, 0), at(14, 24, 0.4), at(9, 11, 0.8), at(9.5, 3), at(12.5, 2), at(20, 7, 0.8), at(28, 15, 0.5), at(34, 24, 0));
      stamp(g, f, C.hair, C.hairLine, [[poly(at(22.5, 31, 0), at(16, 22, 0.4), at(11.6, 11, 0.8), at(12, 6), at(19, 11, 0.8), at(26, 18, 0.5), at(31, 25, 0)), '#ffb3a6'], [poly(at(16, 22, 0.4), at(11.6, 11, 0.8), at(12, 6), at(15.5, 13, 0.8), at(21, 25, 0.3)), '#e88482'],
        [poly(at(22, 33, 0), at(20, 22, 0.4), at(23, 25, 0.3), at(24, 18, 0.5), at(26.5, 22, 0.3), at(29.5, 19, 0.3), at(32, 25, 0)), '#fffaf0'], [(x, y) => y < hy + 5 + e * 1.4, '#9c6844']]);
    }
  },
  hair({ g, C, hx, hy, P }) {
    stamp(g, P([20, 42], [20, 34], [22, 28], [27, 23.6], [35, 21.6], [43, 23], [48.5, 27.6], [50.6, 34], [50.6, 42], [52, 47.4, 1], [47.5, 45.6], [46, 49.4, 1], [44.6, 45], [44.8, 41], [45.6, 37], [44, 34.4], [42, 30], [39.6, 36.4], [37.4, 30], [34, 35.4], [32.6, 31], [30, 36.4], [28.6, 33], [28, 37], [28, 42], [29, 45], [26.4, 49.4, 1], [24.6, 45.4], [19, 48.4, 1]), C.hair, C.hairLine, [
      [(x, y) => x <= hx + 22 || x >= hx + 49, C.hairM], [(x, y) => (x === hx + 24 && y > hy + 32) || (x === hx + 38 && y > hy + 29) || (x === hx + 47 && y > hy + 33) || (x === hx + 31 && y > hy + 30), C.hairD], [(x, y) => y > hy + 45, C.hairD]]);
  },
  crown({ g, hx, hy, D }) { // 護目鏡推到額頭上
    const f = Object.assign((x, y) => Math.abs(y - hy - 26 - ((x - hx - 35.5) / 15) ** 2 * 2.4) < 1.6 && Math.abs(x - hx - 35.5) < 15.4, { b: [hx + 19, hy + 22, hx + 52, hy + 32] });
    stamp(g, f, '#7a4a3a', '#3f221e');
    for (const x of [26, 36]) D(x, 21, ['..LLLL..', '.LggggL.', 'LgbwbbgL', 'LgwbbbgL', 'LgbbbdgL', '.LggggL.', '..LLLL..'], { L: '#40221c', g: G.f, b: '#5fc4d8', w: '#e6fbff', d: '#3a8fae' });
  },
  hold({ g, p }) {
    if (p.bomb) dots(g, Math.round(p.armB[0]) - 2, Math.round(p.armB[1]) - 9, BOMB, BOMBKEY);
    if (p.fly) dots(g, Math.round(p.fly[0]) - 4, Math.round(p.fly[1]) - 5, BOMB, BOMBKEY);
  },
  moves: {
    attack: [
      { lean: -1, armB: [43, 44], armF: [22, 58], tail: -1, bomb: 1 },
      { lean: 2, armB: [60, 51], armF: [23, 58], fly: [70, 46], bomb: 0, tail: 3, hair: 2, ear: 1 },
      { lean: 2, armB: [59, 55], armF: [23, 59], fly: [80, 44], bomb: 0, tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [51, 58], armF: [23, 60], bomb: 0, tail: 1 }],
    skill: [{ armB: [54, 44], armF: [18, 50], by: 0 }, { armB: [55, 40], armF: [17, 46], by: -2, hair: 1, tail: 2 }, { armB: [54, 38], armF: [18, 44], by: -3, tail: 1 }, { armB: [54, 42], armF: [18, 48], by: -1, tail: -1 }],
    hurt: { bomb: 0 }, dizzy: { bomb: 0 }, win: { bomb: 0 },
  },
};

// 奧薇絲：綿羊。蓬蓬的粉紅捲髮、金色捲角、推到額頭的眼罩，抱著一顆跟身體一樣大的星星枕頭擋怪
const H = { f: '#ffd3e0', d: '#eba0bf', l: '#fff0f4', line: '#7d3f63' };
const K = { f: '#fff4e2', d: '#e4cdb0', l: '#ffffff', line: '#8a6a58' }; // 毛線
const B = { f: '#7fa8f0', d: '#5a80d0', l: '#c0dcff', line: '#2c4488' }; // 枕頭
const ovis = {
  C: { hair: H.f, hairM: '#f8bcd2', hairD: H.d, hairDD: '#c97a9f', hairL: H.l, hairLine: H.line, eyeD: '#2f5aa0', eye: '#5fa4ea', eyeL: '#c8f0ff', pupil: '#1c2a5c' },
  rest: { armB: [45, 62], armF: [26, 62], pillow: [36, 66] },
  eyes: { open: ['', '', 'LLLLL......LLLLL.', '.wePE......EPew..', '..EEE......EEE...', '..lll......lll...'], angry: ['', '..LLL......LLL...', 'LLhPL......LPhLL.', '.wePE......EPew..', '..EEE......EEE...', '..lll......lll...'] },
  mouth: { open: ['.o.', '.o.'] },
  sleeve: { r: [2.8, 4.4], fill: K.f, dark: K.d, line: K.line, cuff: H.d, short: 0 },
  leg: { sockAt: 0.25, sock: '#ffe4ec', sockD: '#f0bccf', sockLine: '#a8698a', band: K.f, shoe: shoe(4, { fill: K.f, dark: K.d, light: K.l, sole: '#b98f78', line: K.line }, (g, x, y) => dots(g, x - 1, y - 4, ['p.p', 'ppp'], { p: H.d })) },
  hairBack: ({ g, hx, hy, sw }) => { const s = -sw * 0.6; puffs(g, [[20, 31, 7], [51, 31, 7], [36, 25, 11], [17 + s, 40, 7], [54 + s, 40, 7], [21 + s, 48, 6.4], [50 + s, 48, 6.4], [30 + s, 50, 6], [41 + s, 50, 6]].map(([x, y, r]) => [hx + x, hy + y, r]), { f: '#f3b2cb', d: '#cf86a8', l: '#fbcadb', line: H.line }); },
  skirt(g, sx, y, sway, puff) { // 毛線長洋裝
    const u = flare(sx, y, { top: 7, bottom: 12.5 + puff, h: 15, n: 5, sway });
    stamp(g, u.f, K.f, K.line, [[(x, yy) => u.at(x, yy).u > 0.6, K.d], [u.fold([0.5, 0.65]), K.d], [(x, yy) => u.arc(x, yy) === 5 || u.arc(x, yy) === 7, H.d], [(x, yy) => u.arc(x, yy) === 6 && every(4)(x), B.f], [(x, yy) => u.low(x, yy) < 1.5, H.f]]);
  },
  top(g, cx, y) {
    stamp(g, poly([cx - 6, y], [cx + 6, y], [cx + 7, y + 13], [cx - 7, y + 13]), K.f, K.line, [[x => x > cx + 4, K.d], [(x, yy) => every(3, -cx)(x) && every(2)(yy), K.d]]);
  },
  over(g, cx, y) { // 毛茸茸的領子和一顆鈴鐺
    puffs(g, [[cx - 7, y + 3, 3.4], [cx - 2.5, y + 4, 3.4], [cx + 2.5, y + 4, 3.4], [cx + 7, y + 3, 3.4]], { f: '#ffffff', d: '#d8cfe8', l: '#ffffff', line: '#8a7aa8' });
    dots(g, cx - 2, y + 5, ['.LLL.', 'LywyL', 'LyyyL', 'LLLLL', '.LLL.'], { L: G.line, y: G.f, w: '#fffbe0' });
  },
  ears({ g, p, hx, hy }) { // 垂下來的羊耳朵
    for (const d of [-1, 1]) { const x = hx + 35.5 + d * 17, e = p.ear; stamp(g, poly([x - d, hy + 33], [x + d * 5, hy + 32 + e], [x + d * 9.5, hy + 37 + e * 1.5], [x + d * 6, hy + 40 + e * 1.4], [x, hy + 38]), '#fff0e8', H.line, [[(i, j) => j > hy + 35.4 + e && (i - x) * d < 7, '#ffb3c0']]); }
  },
  hair({ g, hx, hy, sw }) {
    const s = -sw * 0.4;
    puffs(g, [[25, 27, 6], [47, 27, 6], [32, 24, 6.6], [40, 24, 6.6], [21.6, 35, 4.6], [50.6, 35, 4.6], [23 + s, 42, 4.8], [49.4 + s, 42, 4.8], [22 + s, 48.4, 3.8], [50.4 + s, 48.4, 3.8], [29.4, 31.2, 3.9], [35.4, 31.8, 4], [41, 31.2, 3.9], [45, 32, 3.2]].map(([x, y, r]) => [hx + x, hy + y, r]), { ...H });
  },
  crown({ g, hx, hy, D }) { // 捲角、眼罩
    for (const d of [-1, 1]) {
      const X = hx + 35.5 + d * 13, horn = chain([[X, hy + 21, 3], [X + d * 6, hy + 17, 3.4], [X + d * 11.6, hy + 20.5, 3.3], [X + d * 11, hy + 26.6, 2.8], [X + d * 6.4, hy + 27, 2]]);
      stamp(g, horn, G.f, G.line, [[(x, y) => !horn(x + 1.5, y + 1.5), G.d], [(x, y) => !horn(x - 1, y - 1), G.l], [(x, y) => every(4)(x + y), G.d]]);
    }
    const mask = any(oval(hx + 30, hy + 22.6, 6.4, 3.8), oval(hx + 41, hy + 22.6, 6.4, 3.8), box(hx + 30, hy + 20, hx + 41, hy + 24.4));
    stamp(g, mask, B.f, B.line, [[(x, y) => y > hy + 24, B.d], [(x, y) => y < hy + 20.4, B.l]]);
    for (const x of [27, 38]) D(x, 21, ['w...w', '.www.'], { w: '#ffffff' });
  },
  hold({ g, p }) { // 星星枕頭
    const [x, y] = p.pillow, r = p.big ? 13.5 : 11.6, R = i => (i % 2 ? r * 0.66 : r);
    const star = poly(...Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; return [x + Math.cos(a) * R(i), y + Math.sin(a) * R(i)]; })), f = any(star, oval(x, y, r * 0.72));
    stamp(g, f, B.f, B.line, [[(i, j) => !f(i + 2.5, j + 2), B.d], [(i, j) => !f(i - 1.6, j - 1.6), B.l]]);
    dots(g, Math.round(x) - 5, Math.round(y) - 2, p.eye === 'hurt' ? ['w.w...w.w', '.w.....w.', 'w.w...w.w', '...www...'] : ['.........', 'w..w.w..w', '.ww...ww.', '....w....'], { w: '#ffffff' });
    dots(g, Math.round(x) - 6, Math.round(y) + 2, ['pp.......pp'], { p: '#ffb3d0' });
  },
  hand({ g, C }, [x, y]) { // 袖子長，只看得到指尖
    dots(g, x - 2, y - 1, ['.LLL.', 'LsssL', '.LLL.'], { L: C.skinLine, s: C.skin });
    return true;
  },
  moves: {
    idle: i => ({ pillow: [36, 66 + (i > 2 && i < 6 ? 1 : 0)], armB: [45, 62 + (i > 2 && i < 6 ? 1 : 0)], armF: [26, 62 + (i > 2 && i < 6 ? 1 : 0)], hy: i > 3 && i < 6 ? 1 : 0 }),
    walk: i => ({ pillow: [37, 65 - (i % 3 === 1)], armB: [46, 62 - (i % 3 === 1)], armF: [27, 62 - (i % 3 === 1)] }),
    attack: [
      { lean: -2, armB: [40, 60], armF: [22, 60], pillow: [30, 62], tail: 1 },
      { lean: 3, armB: [58, 57], armF: [48, 63], pillow: [58, 60], big: 1, hair: 2, ear: 1 },
      { lean: 3, armB: [60, 58], armF: [50, 64], pillow: [61, 61], big: 1, hair: 2, ear: 1 },
      { lean: 1, armB: [49, 61], armF: [32, 62], pillow: [42, 64], hair: 1 }],
    skill: [0, 1, 2, 3].map(i => ({ by: -[0, 1, 2, 1][i], armB: [47, 18 - [0, 2, 4, 2][i]], armF: [25, 18 - [0, 2, 4, 2][i]], pillow: [36, 13 - [0, 2, 4, 2][i]], big: 1, eye: 'shut', mouth: 'small', hair: i % 2 })),
    hurt: { armB: [47, 60], armF: [27, 60], pillow: [38, 63] }, dizzy: { armB: [46, 66], armF: [27, 66], pillow: [37, 70] },
    win: { palm: false, armB: [47, 13], armF: [25, 13], pillow: [36, 8], big: 1 },
  },
};

const PALS = { fennec, ovis, ...nemora, ...serusha, ...bythos, ...shamayim, ...tartaro };
Object.assign(WHO, PALS);
CHAR_IDS.push(...Object.keys(PALS));
