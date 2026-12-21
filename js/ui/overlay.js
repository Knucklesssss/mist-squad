// 蓋在畫面上的東西：新手提示泡泡（§8.7）、離線報告（§8.6）
import { el, button } from './dom.js';
import { formatNumber, formatDuration } from '../format.js';

// 泡泡放在目標上面或下面（目標在畫面上半部就放下面）；很高的目標（戰鬥區）指向怪物腳底附近，不擋住怪物
function place(bubble, target) {
  const b = bubble.getBoundingClientRect();
  const r = target?.getBoundingClientRect();
  if (!r || !r.width) {
    bubble.style.left = `${(innerWidth - b.width) / 2}px`;
    bubble.style.top = `${(innerHeight - b.height) / 2}px`;
    return;
  }
  const tall = r.height > 120;
  const below = (tall ? r.top + r.height * 0.7 : r.top) < innerHeight / 2;
  const anchor = tall ? r.top + r.height * 0.7 : below ? r.bottom : r.top;
  const left = Math.min(innerWidth - b.width - 8, Math.max(8, r.left + r.width / 2 - b.width / 2));
  bubble.style.left = `${left}px`;
  bubble.style.top = `${below ? anchor + 12 : anchor - b.height - 12}px`;
  bubble.style.setProperty('--ax', `${r.left + r.width / 2 - left}px`);
  bubble.classList.toggle('below', below);
}

// 點任何地方（包括目標本身，點擊照樣有效）就關掉；onClose(skipped)
export function showTip(tip, onClose) {
  const target = document.querySelector(tip.target);
  const bubble = el('div', 'tip');
  bubble.setAttribute('role', 'status');
  const skip = button('tip-skip', '略過教學', () => close(true));
  bubble.append(el('p', '', tip.text), skip, el('i', 'tip-arrow'));
  bubble.addEventListener('click', e => {
    if (e.target !== skip) close(false);
  });
  const onDown = e => {
    if (!bubble.contains(e.target)) close(false);
  };
  const onResize = () => place(bubble, target);
  let closed = false;
  function close(skipped) {
    if (closed) return;
    closed = true;
    bubble.remove();
    target?.classList.remove('tip-target');
    document.removeEventListener('pointerdown', onDown, true);
    removeEventListener('resize', onResize);
    onClose(skipped);
  }
  target?.classList.add('tip-target');
  document.body.append(bubble);
  place(bubble, target);
  document.addEventListener('pointerdown', onDown, true);
  addEventListener('resize', onResize);
}

// 離開多久、拿到多少霧晶，加一句隊員的台詞（line 是 { name, text } 或 null）
export function showReport({ ms, gold, line, capped }) {
  const back = el('div', 'sheet report-sheet');
  const box = el('div', 'report');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', '離線報告');
  const ok = button('show-btn', '收下', () => close());
  box.append(
    el('h2', 'confirm-title', '歡迎回來！'),
    el('p', 'confirm-line', `你離開了 ${formatDuration(ms)}`),
    el('p', 'report-gold', `霧晶 +${formatNumber(gold)}`),
  );
  if (capped) box.append(el('p', 'note', capped));
  if (line) {
    const q = el('p', 'quote');
    q.append(el('b', '', `${line.name}：`), `「${line.text}」`);
    box.append(q);
  }
  box.append(ok);
  back.append(box);
  const onKey = e => {
    if (e.key === 'Escape') close();
  };
  back.addEventListener('click', e => {
    if (e.target === back) close();
  });
  function close() {
    back.remove();
    document.removeEventListener('keydown', onKey);
  }
  document.addEventListener('keydown', onKey);
  document.body.append(back);
  ok.focus();
}
