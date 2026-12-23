// 把格子圖變成點陣圖，畫到戰場上或變成 <img> 的網址。每張圖第一次用到才產生，產生過就留著。
// 圖永遠一格對一格畫，不縮放、不旋轉，線條才不會糊。import 時不碰 DOM（測試會 import）。
import { CHAR_IDS, MONSTER_IDS, foeGrid, heroGrid, isBoss, itemGrid, poses, scene } from '../art/index.js';

const made = new Map();
function keep(key, make) {
  if (!made.has(key)) made.set(key, make());
  return made.get(key);
}

const rgb = {};
function toCanvas({ w, h, a }) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  a.forEach((hex, i) => {
    if (!hex) return;
    const [r, g, b] = (rgb[hex] ??= [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16)));
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = g;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  });
  ctx.putImageData(img, 0, 0);
  return c;
}

// 整隻塗成同一個顏色：剪影、受擊閃白
const flat = (g, color) => ({ ...g, a: g.a.map(c => c && color) });

// 動作 ------------------------------------------------------------------

// 第 t 秒播到第幾格
export function frameAt(id, name, t) {
  const { fps, frames, once } = poses(id)[name];
  const i = Math.floor(t * fps + 1e-6);
  return once ? Math.min(frames.length - 1, i) : i % frames.length;
}

const ANGRY = { eye: 'angry' };
const SHUT = { eye: 'shut' };
// 待機的表情：每三輪的最後一格閉眼；暴走時一直瞪著
export function idleLook(t, fever) {
  if (fever) return ANGRY;
  return Math.floor(t * 5 + 1e-6) % 24 === 23 ? SHUT : undefined;
}

// 圖 --------------------------------------------------------------------

const sprite = (key, make) => keep(key, () => {
  const g = make();
  return { img: toCanvas(g), foot: g.foot, mid: g.mid, white: () => keep(`${key}/white`, () => toCanvas(flat(g, '#ffffff'))) };
});
const hero = (id, name, i, look) => sprite(`${id}/${name}/${i}/${look?.eye}`, () => heroGrid(id, name, i, look));
const foe = (id, state, i, { size = 1, king = false } = {}) => sprite(`${id}/${state}/${i}/${size}/${king}`, () => foeGrid(id, { state, i, size, king }));

// ctx 的一個像素就是一格；(x, y) 是腳底中央，會對齊到整格
function blit(ctx, s, x, y, { flip = false, flash = 0 } = {}) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(s.img, -s.mid, -s.foot);
  if (flash) {
    ctx.globalAlpha *= flash;
    ctx.drawImage(s.white(), -s.mid, -s.foot);
  }
  ctx.restore();
}

// t 是這個動作播了幾秒
export const drawHero = (ctx, { id, name = 'idle', t = 0, fever = false, x, y, ...look }) =>
  blit(ctx, hero(id, name, frameAt(id, name, t), name === 'idle' ? idleLook(t, fever) : undefined), x, y, look);

export const drawFoe = (ctx, { id, state = 'dark', t = 0, size, king, x, y, ...look }) =>
  blit(ctx, foe(id, state, Math.floor(t * 5) % 4, { size, king }), x, y, look);

export const drawItem = (ctx, { id, x, y }) => blit(ctx, sprite(id, () => itemGrid(id)), x, y);

// 背景：w × h 格，horizon 是地平線在第幾列
export const backdrop = (id, w, h, horizon) => keep(`${id}/${w}x${h}/${horizon}`, () => toCanvas(scene(id, w, h, horizon)));

// 先把等一下會用到的圖產生好，打到一半才不會卡：每次 next() 做一張。sizes 是小怪的各種大小
export function* warm(team, foes, sizes) {
  for (const id of foes) for (const look of isBoss(id) ? [{}] : sizes) for (const state of ['dark', 'hurt', 'calm']) for (let i = 0; i < 4; i++) yield foe(id, state, i, look);
  for (const id of team) {
    for (const name of ['idle', 'attack', 'skill']) for (const i of poses(id)[name].frames.keys()) yield hero(id, name, i);
    yield hero(id, 'idle', 7, SHUT);
  }
}

// 選單用的圖 ------------------------------------------------------------

function crop(g, x0, y0, w, h) {
  const a = Array.from({ length: w * h }, (_, i) => {
    const x = x0 + (i % w);
    const y = y0 + Math.floor(i / w);
    return x < 0 || y < 0 || x >= g.w || y >= g.h ? null : g.a[y * g.w + x];
  });
  return { w, h, a };
}

const FULL = [80, 94]; // 全身：最寬的佩菈歌、最高的雅絲黛都放得下
const FACE = 40;

function picture(id, face) {
  if (MONSTER_IDS.includes(id)) return foeGrid(id, { state: 'calm' }); // 選單裡是恢復原樣的樣子
  if (!CHAR_IDS.includes(id)) return itemGrid(id);
  const g = heroGrid(id);
  return face ? crop(g, g.mid - 21, g.foot - 72, FACE, FACE) : crop(g, g.mid - FULL[0] / 2, g.foot - FULL[1] + 3, ...FULL);
}

// 給 <img> 用的圖片網址，一格是一個像素。crop：只要角色的臉；flat：整隻塗成這個顏色
export function artUrl(id, { crop: face = false, flat: color } = {}) {
  return keep(`url/${id}/${face}/${color}`, () => {
    const g = picture(id, face);
    return toCanvas(color ? flat(g, color) : g).toDataURL();
  });
}

export const sceneUrl = (id, w, h, horizon) => keep(`url/${id}/${w}x${h}/${horizon}`, () => backdrop(id, w, h, horizon).toDataURL());
