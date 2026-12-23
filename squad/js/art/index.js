// 圖的名冊。每張圖都是一塊格子 { w, h, a, foot, mid }：a 是一格一個顏色（空的是 null），foot、mid 是腳底中央的位置。
// 畫風和比例見 docs/superpowers/specs/2026-12-23-pixel-art-style.md。這裡不碰 DOM；變成圖片在 js/render/figure.js
import { FOOT, MID, chibi } from './body.js';
import { BOSSES } from './bosses.js';
import { FOES, foe } from './foes.js';
import { WHO, poses } from './heroes.js';
import { ITEMS, item } from './items.js';

export { poses };
export { SCENE_IDS, scene } from './scenes.js';

export const CHAR_IDS = Object.keys(WHO);
export const MONSTER_IDS = [...Object.keys(FOES), ...Object.keys(BOSSES)];
export const ITEM_IDS = Object.keys(ITEMS);
export const isBoss = id => Object.hasOwn(BOSSES, id);

const must = (list, id) => {
  if (!list.includes(id)) throw new Error(`沒有這張圖：${id}`);
};

// name 是動作、i 是第幾格；look 可以換表情，例如 { eye: 'shut' }
export function heroGrid(id, name = 'idle', i = 0, look) {
  must(CHAR_IDS, id);
  return { ...chibi(WHO[id], { ...poses(id)[name].frames[i], ...look }), foot: FOOT, mid: MID };
}

export function foeGrid(id, look) {
  must(MONSTER_IDS, id);
  return foe(id, look);
}

export function itemGrid(id) {
  must(ITEM_IDS, id);
  return item(id);
}

// 怪物的身體有多大：top 是腳底到頭頂幾格，wide 是寬幾格。算過就記著
const boxes = new Map();
export function foeBox(id, { size = 1, king = false } = {}) {
  const key = `${id}/${size}/${king}`;
  if (!boxes.has(key)) {
    const { a, w, foot } = foeGrid(id, { size, king });
    const xs = a.flatMap((c, i) => (c ? [i % w] : []));
    boxes.set(key, { top: foot - Math.floor(a.findIndex(Boolean) / w), wide: xs.reduce((m, x) => Math.max(m, x), 0) - xs.reduce((m, x) => Math.min(m, x), w) + 1 });
  }
  return boxes.get(key);
}
