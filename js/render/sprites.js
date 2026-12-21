// 像素圖（§7、§19）：每張圖是文字格子，一個字元一種顏色，'.' 是透明。
// mirror: true 時每列只寫左半邊，右半邊左右翻轉。
// frames 是蓋在基本圖（idle1）上的長方形補丁：整塊蓋上去，補丁裡的 '.' 也會蓋成透明。
import { CHAR_ART } from './art-characters.js';
import { MONSTER_ART } from './art-monsters.js';

const ART = { ...CHAR_ART, ...MONSTER_ART };
const HEX = /^#[0-9a-f]{6}$/i;
const SILHOUETTE = '#54487a'; // 要比介面的深紫底色亮，剪影才看得出來

// 回傳錯誤訊息，空陣列代表沒問題
export function validateSprite(def, { maxColors }) {
  const errors = [];
  const colors = Object.entries(def.palette);
  if (colors.length > maxColors) errors.push(`顏色 ${colors.length} 種，上限 ${maxColors} 種`);
  for (const [ch, hex] of colors) if (!HEX.test(hex)) errors.push(`顏色 ${ch} 不是 #rrggbb：${hex}`);

  const checkChars = (rows, where) => rows.forEach((row, y) => {
    for (const ch of row) if (ch !== '.' && !Object.hasOwn(def.palette, ch)) errors.push(`${where}第 ${y} 列有調色盤沒有的字元「${ch}」`);
  });

  const rowW = def.mirror ? def.w / 2 : def.w;
  if (def.rows.length !== def.h) errors.push(`有 ${def.rows.length} 列，應該是 ${def.h} 列`);
  def.rows.forEach((row, y) => {
    if (row.length !== rowW) errors.push(`第 ${y} 列寬 ${row.length}，應該是 ${rowW}`);
  });
  checkChars(def.rows, '');

  for (const [name, patches] of Object.entries(def.frames ?? {})) {
    for (const p of patches) {
      const pw = Math.max(...p.rows.map(r => r.length));
      if (p.x < 0 || p.y < 0 || p.x + pw > def.w || p.y + p.rows.length > def.h) errors.push(`補丁 ${name} 超出邊界`);
      checkChars(p.rows, `補丁 ${name} `);
    }
  }
  return errors;
}

// 某一格影格的完整格子（每列 w 個字元）
export function spritePixels(def, frame = 'idle1') {
  const grid = def.rows.map(row => [...(def.mirror ? row + [...row].reverse().join('') : row)]);
  const patches = frame === 'idle1' ? [] : def.frames?.[frame] ?? [];
  for (const p of patches) {
    p.rows.forEach((row, dy) => [...row].forEach((ch, dx) => { grid[p.y + dy][p.x + dx] = ch; }));
  }
  return grid.map(r => r.join(''));
}

function artOf(id) {
  const def = ART[id];
  if (!def) throw new Error(`沒有這張像素圖：${id}`);
  return def;
}

function draw(def, rows, fill) {
  const canvas = document.createElement('canvas');
  canvas.width = def.w;
  canvas.height = def.h;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    ctx.fillStyle = fill ?? def.palette[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
  return canvas;
}

const cache = new Map();

// 第一次用到時才畫，之後都拿快取
export function getFrame(id, frame = 'idle1') {
  const key = `${id}:${frame}`;
  if (!cache.has(key)) cache.set(key, draw(artOf(id), spritePixels(artOf(id), frame)));
  return cache.get(key);
}

// 同一張圖塗成單一深色，給還沒有立繪的角色當剪影
export function getSilhouette(id) {
  const key = `${id}:silhouette`;
  if (!cache.has(key)) cache.set(key, draw(artOf(id), spritePixels(artOf(id)), SILHOUETTE));
  return cache.get(key);
}
