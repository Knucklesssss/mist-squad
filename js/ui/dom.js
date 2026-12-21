// UI 共用的小工具。文字一律用 textContent 放進畫面。
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// 只有內容變了才寫，避免一直動到 DOM
export const put = (e, text) => {
  if (e.textContent !== text) e.textContent = text;
};

export function button(cls, text, onClick) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

// 快取裡的像素圖不能同時放在兩個地方，複製一份；放大交給 CSS（整數倍 + pixelated）
export function pixelCanvas(src, cls = 'pixel') {
  const c = el('canvas', cls);
  c.width = src.width;
  c.height = src.height;
  c.getContext('2d').drawImage(src, 0, 0);
  return c;
}

// 減少動態效果：設定裡沒選就跟著系統（系統設定第一次用到才查，之後重複用同一個）
let motionQuery;
export const reducedMotion = state =>
  state.settings.reducedMotion ?? (motionQuery ??= globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'))?.matches ?? false;
