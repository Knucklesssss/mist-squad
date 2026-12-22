// 隊伍分頁和角色頁（§11、§14）。角色頁圖鑑也會用。
import { el, put, button, artImg, reducedMotion, SHADOW } from './dom.js';
import { shareCard } from '../share.js';
import { toggleTeam } from '../actions.js';
import { K, levelCost } from '../formulas.js';
import { CHARACTERS, charById, ROLE_NAMES } from '../data/characters.js';
import { REGIONS } from '../data/regions.js';
import { formatNumber } from '../format.js';
import { sceneSvg, toUrl } from '../art/index.js';

const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

// 升到下一星需要的重複數 = 目前星數（見 gacha.js）
export const starLine = c =>
  c.stars >= 5 ? '★5 已滿星' : `★${c.stars}（再 ${c.stars - c.copies} 隻升到 ★${c.stars + 1}）`;

let game = null;
let key = '';
let slotsEl = null;
let gridEl = null;

// 角色格：有的顯示 Q 版，點了打開角色頁；沒有的顯示剪影和「？？？」（圖鑑也用）
export function charCell(g, state, def) {
  const c = state.chars[def.id];
  if (!c) {
    const cell = el('div', 'char-cell locked');
    cell.append(artImg(def.id, SHADOW), el('span', 'char-name', '？？？'));
    return cell;
  }
  const b = button('char-cell', '', () => openCharPage(g, def.id));
  b.append(artImg(def.id), el('span', 'char-name', def.name), el('span', 'stars', stars(c.stars)));
  if (state.team.includes(def.id)) b.append(el('span', 'tag', '上場中'));
  return b;
}

function teamSlot(id) {
  if (!id) {
    const s = el('div', 'team-slot empty');
    s.append(el('span', 'char-name', '空位'));
    return s;
  }
  const b = button('team-slot', '', () => openCharPage(game, id));
  b.append(artImg(id), el('span', 'char-name', charById(id).name));
  return b;
}

function mount(root, g) {
  game = g;
  const head = el('div', 'panel-head');
  const msg = el('p', 'share-msg');
  msg.setAttribute('role', 'status');
  const share = button('small-btn', '炫耀卡', () => {
    put(msg, '產生圖片中…');
    shareCard(game.state).then(
      r => put(msg, r === 'copied' ? '已複製圖片，可以直接貼到 Discord' : '已下載圖片'),
      () => put(msg, '圖片產生失敗，請再試一次'),
    );
  });
  const slot = el('div', 'share-slot');
  slot.append(share);
  head.append(el('h2', 'panel-title', '上場隊伍'), slot);
  slotsEl = el('div', 'team-slots');
  gridEl = el('div', 'char-grid');
  root.append(head, msg, slotsEl, el('h2', 'panel-title', '角色'), gridEl);
}

function update(state) {
  const k = JSON.stringify([state.team, Object.entries(state.chars).map(([id, c]) => [id, c.stars])]);
  if (k === key) return;
  key = k;
  slotsEl.replaceChildren(...Array.from({ length: K.teamSize }, (_, i) => teamSlot(state.team[i])));
  gridEl.replaceChildren(...CHARACTERS.map(def => charCell(game, state, def)));
}

export const teamPanel = { mount, update };

// 角色頁 ------------------------------------------------------------

const noPortrait = new Set(); // 立繪載入失敗過的角色，這次遊戲不再重試
let sheet = null;

function closeCharPage() {
  if (!sheet) return;
  sheet.back.remove();
  document.removeEventListener('keydown', sheet.onKey);
  sheet.opener?.focus?.();
  sheet = null;
}

// 立繪：站在所屬地區的背景前面。打開時才設定 src；載入失敗就換成放大的剪影（招募的立繪卡也用）
export function portrait(id) {
  const box = el('div', 'portrait');
  box.style.backgroundImage = `url("${toUrl(sceneSvg(charById(id).region))}")`;
  const silhouette = () => {
    const img = artImg(id, SHADOW, 'silhouette');
    img.alt = '立繪準備中';
    box.replaceChildren(img);
  };
  if (noPortrait.has(id)) {
    silhouette();
    return box;
  }
  const img = el('img');
  img.alt = `${charById(id).name}的立繪`;
  img.addEventListener('error', () => {
    noPortrait.add(id);
    silhouette();
  }, { once: true });
  img.src = `assets/portraits/${id}.svg`; // 打開角色頁才載入
  box.append(img);
  return box;
}

function line(label, text, cls = 'char-line') {
  const p = el('p', cls);
  if (label) p.append(el('b', '', label));
  p.append(text);
  return p;
}

export function openCharPage(g, id) {
  if (!g.state.chars[id]) return;
  closeCharPage();
  const def = charById(id);
  const back = el('div', `sheet${reducedMotion(g.state) ? ' still' : ''}`);
  const page = el('div', 'char-page');
  page.setAttribute('role', 'dialog');
  page.setAttribute('aria-modal', 'true');
  page.setAttribute('aria-label', `${def.name}的角色頁`);
  const close = button('close', '關閉', closeCharPage);
  const body = el('div', 'char-body');
  page.append(close, portrait(id), body);
  back.append(page);
  back.addEventListener('click', e => {
    if (e.target === back) closeCharPage();
  });
  const onKey = e => {
    if (e.key === 'Escape') closeCharPage();
  };
  document.addEventListener('keydown', onKey);
  sheet = { back, onKey, opener: document.activeElement };

  function render() {
    const state = g.state;
    const c = state.chars[id];
    const onTeam = state.team.includes(id);
    const full = !onTeam && state.team.length >= K.teamSize;

    const meta = el('p', 'char-meta');
    meta.append(
      el('span', 'stars', stars(c.stars)),
      el('span', `rarity rarity-${def.rarity}`, def.rarity),
      el('span', '', REGIONS.find(r => r.id === def.region).name),
      el('span', '', ROLE_NAMES[def.role]),
    );
    const t2 = line('天賦 II：', def.text.talent2, c.stars >= 3 ? 'char-line' : 'char-line locked');
    if (c.stars < 3) t2.append(el('span', 'unlock', '★3 解鎖'));
    const join = button('join', onTeam ? '下場' : '上場', () => {
      if (toggleTeam(g.state, id)) {
        g.changed();
        render();
      }
    });
    join.disabled = full;

    body.replaceChildren(
      el('h2', 'char-title', def.name),
      meta,
      line('', `Lv ${c.level}（升下一級要 ${formatNumber(levelCost('char', c.level))} 霧晶）`),
      line('', starLine(c)),
      line('天賦 I：', def.text.talent1),
      t2,
      line(`技能「${def.text.skillName}」`, `（${def.skill.charge} 秒）：${def.text.skill}`),
      el('p', 'quote', `「${def.text.quote}」`),
      join,
    );
    if (full) body.append(el('p', 'reason', `隊伍已經滿 ${K.teamSize} 人了，先讓一位下場`));
  }

  render();
  document.body.append(back);
  close.focus();
}

