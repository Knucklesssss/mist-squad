// 圖的名冊，和「部件 → SVG 文件 → 圖片網址」。一隻圖的欄位見 docs/superpowers/plans/2026-12-22-smooth-art.md 的任務 1
import { felis } from './felis.js';
import { sagitta } from './sagitta.js';
import { saltatrix } from './saltatrix.js';
import { aster } from './aster.js';
import { pelagos } from './pelagos.js';
import { lamna } from './lamna.js';
import { kanaf } from './kanaf.js';
import { nebula } from './nebula.js';
import { mossball } from './mossball.js';
import { vinemouse } from './vinemouse.js';
import { fogfly } from './fogfly.js';
import { dryas } from './dryas.js';
import { cactball } from './cactball.js';
import { dunelizard } from './dunelizard.js';
import { bonefox } from './bonefox.js';
import { bashmu } from './bashmu.js';
import { puffer } from './puffer.js';
import { inkling } from './inkling.js';
import { jellylamp } from './jellylamp.js';
import { lanterna } from './lanterna.js';
import { cloudsheep } from './cloudsheep.js';
import { chimebird } from './chimebird.js';
import { sparkball } from './sparkball.js';
import { procella } from './procella.js';
import { ITEM_ART } from './items.js';
import { SCENES, sceneSvg } from './scenes.js';

export { ITEM_ART, SCENES, sceneSvg };

export const CHAR_ART = { felis, sagitta, saltatrix, aster, pelagos, lamna, kanaf, nebula };
export const MONSTER_ART = {
  mossball, vinemouse, fogfly, dryas, cactball, dunelizard, bonefox, bashmu, puffer, inkling, jellylamp, lanterna, cloudsheep, chimebird, sparkball, procella,
};

const ART = { ...CHAR_ART, ...MONSTER_ART, ...ITEM_ART };

export function artOf(id) {
  if (!Object.hasOwn(ART, id)) throw new Error(`沒有這張圖：${id}`);
  return ART[id];
}

// 部件的 svg 是字串（每種狀態都一樣），或是 { 狀態: 字串 }
export const statesOf = part => (typeof part.svg === 'string' ? [] : Object.keys(part.svg));

// 整隻塗成同一個顏色：剪影、受擊閃白
const flatDefs = hex => {
  const [r, g, b] = [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3));
  return `<filter id="flat" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 1 0"/></filter>`;
};

function doc(art, body, { box = art.box, w, h, flat } = {}) {
  const size = w ? ` width="${w}" height="${h}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}"${size}><defs>${art.defs}${flat ? flatDefs(flat) : ''}</defs>`
    + `<g stroke-linejoin="round" stroke-linecap="round"${flat ? ' filter="url(#flat)"' : ''}>${body}</g></svg>`;
}

const bodyOf = (part, state) => (typeof part.svg === 'string' ? part.svg : part.svg[state]);
const REST = art => (art.top ? 'calm' : 'open'); // 選單裡：怪物是恢復原樣的樣子，角色睜著眼睛

export const partSvg = (art, part, state, w, h) => doc(art, bodyOf(part, state), { w, h });
export const wholeSvg = (art, { state = REST(art), box, w, h, flat } = {}) => doc(art, art.parts.map(p => bodyOf(p, state)).join(''), { box, w, h, flat });

export const toUrl = svg => `data:image/svg+xml,${encodeURIComponent(svg)}`;

const urls = new Map();

// 給 <img> 用的圖片網址。crop：只要角色的頭像；flat：整隻塗成這個顏色
export function artUrl(id, { state, crop = false, flat } = {}) {
  const key = `${id}:${state}:${crop}:${flat}`;
  if (!urls.has(key)) {
    const art = artOf(id);
    const [x, y, size] = art.face ?? [];
    urls.set(key, toUrl(wholeSvg(art, { state, flat, box: crop ? [x, y, size, size] : undefined })));
  }
  return urls.get(key);
}
