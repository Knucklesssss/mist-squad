// 畫一隻角色、怪物或小圖：部件先各轉成一張點陣圖存起來，每一幀只移動、旋轉、縮放這些圖，
// 不在每一幀重畫向量圖。import 時不碰 DOM（測試會 import）。
import { artOf, partSvg, wholeSvg, statesOf, toUrl } from '../art/index.js';

// 動作 ------------------------------------------------------------------

const wave = (t, sec, phase = 0) => Math.sin((t / sec) * Math.PI * 2 + phase);
const swell = (t, sec) => (1 - Math.cos((t / sec) * Math.PI * 2)) / 2; // 0 → 1 → 0，t = 0 時是 0

// 攻擊：很快伸出去，慢慢收回。k 是進度，0 和 1 以外都是原樣
export const strike = k => (k <= 0 || k >= 1 ? 0 : k < 0.35 ? k / 0.35 : (1 - k) / 0.65);

// 被打：壓扁、彈高、回到原樣，回傳 [橫向, 直向] 的倍率
const SQUASH = [[0, 1, 1], [0.25, 1.14, 0.8], [0.45, 1.14, 0.8], [0.75, 0.96, 1.06], [1, 1, 1]];
export function squash(k) {
  if (!(k > 0 && k < 1)) return [1, 1];
  const i = SQUASH.findIndex(([end]) => end >= k);
  const [a, ax, ay] = SQUASH[i - 1];
  const [b, bx, by] = SQUASH[i];
  const f = (k - a) / (b - a);
  return [ax + (bx - ax) * f, ay + (by - ay) * f];
}

export const blinking = t => t % 4.4 > 4.2;

// 點陣圖 ----------------------------------------------------------------

export function raster(svg, w, h) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(c);
    };
    img.onerror = () => reject(new Error('圖轉不出來'));
    img.src = toUrl(svg);
  });
}

const ready = new Map(); // id → { white, parts }：全部部件和狀態都轉好的
const asked = new Map(); // id → 高度：正在轉，或轉失敗過（同一個大小不再重試）

// px：整個框要畫成幾個像素高。還沒好就回傳 undefined；換大小時，新的轉好以前先用舊的
export function figure(id, px) {
  const h = Math.round(px);
  if (asked.get(id) !== h) {
    asked.set(id, h);
    const art = artOf(id);
    const w = Math.round((h * art.box[2]) / art.box[3]);
    const part = p => Promise.all((statesOf(p).length ? statesOf(p) : ['']).map(async s => [s, await raster(partSvg(art, p, s, w, h), w, h)])).then(Object.fromEntries);
    Promise.all([raster(wholeSvg(art, { w, h, flat: '#ffffff' }), w, h), ...art.parts.map(part)]).then(
      ([white, ...parts]) => asked.get(id) === h && ready.set(id, { white, parts }),
      () => {}, // 轉失敗就一直當作還沒好：不畫這隻，遊戲照常
    );
  }
  return ready.get(id);
}

function spin(ctx, [x, y], deg) {
  ctx.translate(x, y);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.translate(-x, -y);
}

// (x, y) 是腳底中央，h 是框高，單位跟 ctx 一樣。t 是秒（0 = 不動），act、hit 是動作進度 0–1，flash 是閃白的濃度。
// 圖還沒好就不畫，回傳 false
export function drawFigure(ctx, id, { x, y, h, px, state = '', t = 0, act = 0, hit = 0, flash = 0, flip = false }) {
  const bitmaps = figure(id, px);
  if (!bitmaps) return false;
  const art = artOf(id);
  const [bx, by, bw, bh] = art.box;
  const k = h / bh;
  const a = strike(act);
  const [sx, sy] = squash(hit);
  const puff = art.top ? swell(t, 2.2) : 0; // 怪物整隻一縮一放；角色是上半身呼吸
  ctx.save();
  ctx.translate(x, y - (art.fly ? wave(t, 2.8) * 5 * k : 0));
  ctx.scale((flip ? -k : k) * sx * (1 + 0.03 * puff), k * sy * (1 - 0.035 * puff));
  ctx.translate(-(bx + bw / 2), -art.foot);
  art.parts.forEach((part, i) => {
    ctx.save();
    if (part.group) ctx.translate(0, swell(t, 2.6) * 5);
    if (part.group === 'head') spin(ctx, art.neck, wave(t, 5.2) * 1.4);
    if (part.act && a) {
      ctx.translate(part.act[1] * a, part.act[2] * a);
      spin(ctx, part.pivot, part.act[0] * a);
    }
    if (part.sway && t) spin(ctx, part.pivot, part.sway[0] * wave(t, part.sway[1], part.sway[2]));
    ctx.drawImage(bitmaps.parts[i][state] ?? bitmaps.parts[i][''], bx, by, bw, bh);
    ctx.restore();
  });
  if (flash) {
    ctx.globalAlpha *= flash;
    ctx.drawImage(bitmaps.white, bx, by, bw, bh);
  }
  ctx.restore();
  return true;
}
