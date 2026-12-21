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

// 確認視窗：原生 <dialog>（焦點和背景由瀏覽器處理）。按鈕直接處理結果，不等 close 事件：
// 頁面沒有在畫的時候（例如切到背景），Chrome 不會發 close 事件。按「確定」回傳 true
export function ask(title, lines, okText) {
  return new Promise(resolve => {
    const d = el('dialog', 'confirm');
    const finish = value => {
      d.close();
      d.remove();
      resolve(value);
    };
    const row = el('div', 'confirm-actions');
    row.append(button('show-btn ghost', '取消', () => finish(false)), button('show-btn', okText, () => finish(true)));
    d.append(el('h2', 'confirm-title', title), ...lines.map(t => el('p', 'confirm-line', t)), row);
    d.addEventListener('cancel', e => {
      e.preventDefault(); // Esc
      finish(false);
    });
    document.body.append(d);
    d.showModal();
  });
}
