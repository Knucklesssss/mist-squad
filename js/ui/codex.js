// 圖鑑分頁（§14）：角色 8 格；怪物依地區分組，遇過才顯示圖、名字和介紹
import { el, put, pixelCanvas } from './dom.js';
import { charCell } from './team.js';
import { CHARACTERS } from '../data/characters.js';
import { REGIONS } from '../data/regions.js';
import { getFrame, getSilhouette } from '../render/sprites.js';

const TOTAL = REGIONS.reduce((n, r) => n + r.monsters.length + 1, 0);

let game = null;
let key = '';
let countEl, charsEl, monstersEl;

function monsterRow(m, seen, isBoss) {
  const title = el('div', 'up-title');
  title.append(el('b', '', seen ? m.name : '？？？'));
  if (isBoss) title.append(el('span', 'badge', 'Boss'));
  const info = el('div', 'up-info');
  info.append(title);
  if (seen) info.append(el('div', 'up-sub', m.blurb));
  const row = el('div', seen ? 'mon-row' : 'mon-row locked');
  row.append(pixelCanvas(seen ? getFrame(m.id) : getSilhouette(m.id), 'pixel mon-art'), info);
  return row;
}

function mount(root, g) {
  game = g;
  countEl = el('p', 'codex-count');
  charsEl = el('div', 'char-grid');
  monstersEl = el('div');
  root.append(countEl, el('h2', 'panel-title', '角色'), charsEl, el('h2', 'panel-title', '怪物'), monstersEl);
}

function update(state) {
  const k = JSON.stringify([state.seen, state.team, Object.entries(state.chars).map(([id, c]) => [id, c.stars])]);
  if (k === key) return;
  key = k;
  put(countEl, `已記錄 ${state.seen.length} / ${TOTAL}`);
  charsEl.replaceChildren(...CHARACTERS.map(def => charCell(game, state, def)));
  monstersEl.replaceChildren(...REGIONS.flatMap(r => [
    el('h3', 'region-title', `${r.name}（${r.biome}）`),
    ...r.monsters.map(m => monsterRow(m, state.seen.includes(m.id), false)),
    monsterRow(r.boss, state.seen.includes(r.boss.id), true),
  ]));
}

export const codexPanel = { mount, update };
