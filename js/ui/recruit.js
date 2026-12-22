// 招募分頁和點燈演出（§10）：霧裡舉起燈，光色是稀有度（白 R、藍 SR、金 SSR），點開跳出 Q 版
import { el, put, button, artImg, reducedMotion } from './dom.js';
import { portrait } from './team.js';
import { pull, RATES, PITY } from '../gacha.js';
import { CHARACTERS, charById } from '../data/characters.js';
import { sfx } from '../audio.js';
import { REVEAL } from '../sound/sfx.js';

const RARITY_NAMES = { R: '白色', SR: '藍色', SSR: '金色' };

// 每一抽要顯示的字。before 是抽之前的 state.chars；照抽的順序重算星級，同一次十連裡連升兩星也對
export function resultLabels(results, before) {
  const run = Object.fromEntries(Object.entries(before).map(([id, c]) => [id, { ...c }]));
  return results.map(r => {
    if (r.isNew) {
      run[r.id] = { stars: 1, copies: 0 };
      return '新角色！';
    }
    if (r.refund) return `+${r.refund} 流明石`;
    const c = run[r.id];
    if (r.starUp) {
      c.stars += 1;
      c.copies = 0;
      return `★${c.stars}！`;
    }
    c.copies += 1;
    return `升星 ${c.copies}/${c.stars}`;
  });
}

let game = null;
let showing = false;
let lumenEl, pityEl, oneBtn, tenBtn;

function mount(root, g) {
  game = g;
  lumenEl = el('p', 'lumen-count');
  oneBtn = button('pull', '', () => doPull(1));
  oneBtn.append(el('span', '', '單抽'), el('small', '', '流明石 1 顆'));
  tenBtn = button('pull', '', () => doPull(10));
  tenBtn.append(el('span', '', '十連'), el('small', '', '流明石 10 顆'));
  const pulls = el('div', 'pulls');
  pulls.append(oneBtn, tenBtn);
  pityEl = el('p', 'pity');

  const rates = el('ul', 'rates');
  for (const [rarity, rate] of Object.entries(RATES)) {
    const li = el('li');
    const names = CHARACTERS.filter(c => c.rarity === rarity).map(c => c.name).join('、');
    li.append(el('b', `rarity rarity-${rarity}`, `${rarity} ${Math.round(rate * 100)}%`), names);
    rates.append(li);
  }
  root.append(
    el('h2', 'panel-title', '在霧裡點一盞燈'),
    lumenEl, pulls, pityEl,
    el('p', 'note', '十連保底：十抽都是 R 的話，最後一抽改成 SR 或 SSR。'),
    el('p', 'note', `SSR 保底：連續 ${PITY - 1} 抽沒有 SSR，下一抽一定是 SSR；單抽和十連一起算。`),
    el('h2', 'panel-title', '機率'),
    rates,
  );
}

function update(state) {
  put(lumenEl, `流明石 ${state.lumen} 顆`);
  put(pityEl, `再 ${PITY - state.pity} 抽必出 SSR`);
  oneBtn.disabled = showing || state.lumen < 1;
  tenBtn.disabled = showing || state.lumen < 10;
}

function doPull(count) {
  if (showing) return;
  const before = structuredClone(game.state.chars);
  const results = pull(game.state, count, Math.random);
  if (!results) return;
  const best = ['SSR', 'SR'].find(r => results.some(x => x.rarity === r)) ?? 'R';
  sfx(`pull${best}`);
  game.save(); // 馬上存，重新整理不能重抽
  game.changed();
  showLamps(results, resultLabels(results, before), REVEAL[best]);
  update(game.state);
}

// 燈先暗著升起來，第 lit 秒（鼓聲停、揭曉的那一刻）一起亮出顏色
function showLamps(results, labels, lit) {
  showing = true;
  const still = reducedMotion(game.state);
  const opener = document.activeElement;
  const back = el('div', `sheet show${still ? ' still' : ''}`);
  back.setAttribute('role', 'dialog');
  back.setAttribute('aria-modal', 'true');
  back.setAttribute('aria-label', '招募結果');
  const lamps = el('div', `lamps${results.length === 1 ? ' one' : ''}`);
  lamps.style.setProperty('--lit', `${lit}s`);
  const cards = []; // 等著滑出來的新角色立繪卡
  let card = null;

  const items = results.map((r, i) => {
    const lamp = button(`lamp lamp-${r.rarity}`, '', () => open(item, true));
    lamp.style.setProperty('--i', i);
    lamp.setAttribute('aria-label', `第 ${i + 1} 盞燈，${RARITY_NAMES[r.rarity]}的光`);
    lamp.append(el('i'));
    lamps.append(lamp);
    const item = { r, label: labels[i], lamp, opened: false };
    return item;
  });

  const allBtn = button('show-btn', '全部打開', () => items.forEach(it => open(it, true)));
  const skipBtn = button('show-btn ghost', '略過', () => items.forEach(it => open(it, false)));
  const doneBtn = button('show-btn', '完成', close);
  doneBtn.hidden = true;
  const actions = el('div', 'show-actions');
  actions.append(allBtn, skipBtn, doneBtn);
  back.append(lamps, actions);

  function open(it, withCard) {
    if (it.opened) return;
    it.opened = true;
    const def = charById(it.r.id);
    it.lamp.classList.add('open');
    it.lamp.replaceChildren(artImg(it.r.id), el('span', 'who', def.name), el('span', 'what', it.label));
    it.lamp.setAttribute('aria-label', `${def.name}，${it.label}`);
    if (it.r.rarity === 'SSR' && withCard && !still) {
      const flash = el('div', 'flash');
      flash.addEventListener('animationend', () => flash.remove());
      back.append(flash);
    }
    if (it.r.isNew && withCard) {
      cards.push(it.r.id);
      if (!card) nextCard();
    }
    if (items.every(x => x.opened)) {
      allBtn.hidden = true;
      skipBtn.hidden = true;
      doneBtn.hidden = false;
      if (!card) doneBtn.focus();
    }
  }

  // 新角色：滑出立繪卡和她的台詞，一張一張看
  function nextCard() {
    card?.remove();
    card = null;
    const id = cards.shift();
    if (!id) {
      (doneBtn.hidden ? allBtn : doneBtn).focus();
      return;
    }
    const def = charById(id);
    card = el('div', 'card');
    const ok = button('show-btn', '繼續', nextCard);
    card.append(
      el('p', `card-new rarity rarity-${def.rarity}`, `新角色 ${def.rarity}`),
      portrait(id),
      el('h2', 'char-title', def.name),
      el('p', 'quote', `「${def.text.quote}」`),
      ok,
    );
    back.append(card);
    ok.focus();
  }

  function onKey(e) {
    if (e.key !== 'Escape') return;
    if (card) nextCard();
    else if (!doneBtn.hidden) close();
    else skipBtn.click();
  }

  function close() {
    back.remove();
    document.removeEventListener('keydown', onKey);
    showing = false;
    update(game.state);
    opener?.focus?.();
  }

  document.addEventListener('keydown', onKey);
  document.body.append(back);
  allBtn.focus();
}

export const recruitPanel = { mount, update };
