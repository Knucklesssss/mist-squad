// 升級分頁（§8.3、§14）：上面切換 ×1、×10、最大；點擊一列，加上每位上場角色各一列
import { el, put, button, pixelCanvas } from './dom.js';
import { upgradeQuote, buyUpgrade } from '../actions.js';
import { sfx } from '../audio.js';
import { computeMods, tapDamage, charDamage } from '../mods.js';
import { K } from '../formulas.js';
import { charById } from '../data/characters.js';
import { formatNumber } from '../format.js';
import { getFrame } from '../render/sprites.js';

const MODES = [[1, '×1'], [10, '×10'], ['max', '最大']];

// 再幾級傷害 ×2（每 K.milestone 級一次）
export const milestoneIn = level => K.milestone - (level % K.milestone);

// 點擊那一列的圖示：小小的像素火花
const SPARK = ['...k...', '..kyk..', '.kyyyk.', 'kyywyyk', '.kyyyk.', '..kyk..', '...k...'];
const SPARK_COLORS = { k: '#5a3410', y: '#ffd34d', w: '#ffffff' };
function sparkIcon() {
  const c = el('canvas', 'pixel');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  SPARK.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = SPARK_COLORS[ch];
    g.fillRect(2 + x * 4, 2 + y * 4, 4, 4);
  }));
  return c;
}

let game = null;
let mode = 1;
let list = null;
let rowsKey = '';
let rows = [];
const modeButtons = [];

function makeRow(target) {
  const tap = target === 'tap';
  const level = el('span', 'up-level');
  const title = el('div', 'up-title');
  title.append(el('b', '', tap ? '點擊' : charById(target).name), level);
  const dmg = el('div', 'up-sub');
  const next = el('div', 'up-sub');
  const info = el('div', 'up-info');
  info.append(title, dmg, next);
  const count = el('span');
  const cost = el('span', 'buy-cost');
  const buy = button('buy', '', () => {
    if (buyUpgrade(game.state, target, mode)) {
      sfx('levelUp');
      game.changed();
      update(game.state);
    }
  });
  buy.append(count, cost);
  const row = el('div', 'up-row');
  row.append(tap ? sparkIcon() : pixelCanvas(getFrame(target)), info, buy);
  return { target, row, level, dmg, next, buy, count, cost };
}

function mount(root, g) {
  game = g;
  const modes = el('div', 'modes');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', '一次買幾級');
  for (const [m, label] of MODES) {
    const b = button('mode', label, () => {
      mode = m;
      update(game.state);
    });
    modeButtons.push([m, b]);
    modes.append(b);
  }
  list = el('div', 'up-list');
  root.append(modes, list);
}

function update(state) {
  for (const [m, b] of modeButtons) b.setAttribute('aria-pressed', String(m === mode));
  const key = ['tap', ...state.team].join();
  if (key !== rowsKey) {
    rowsKey = key;
    rows = key.split(',').map(makeRow);
    list.replaceChildren(...rows.map(r => r.row));
  }
  const mods = computeMods(state, { temporary: false });
  for (const r of rows) {
    const tap = r.target === 'tap';
    const lv = tap ? state.tapLevel : state.chars[r.target].level;
    put(r.level, `Lv ${lv}`);
    put(r.dmg, tap ? `每下 ${formatNumber(tapDamage(state, mods))}` : `每秒 ${formatNumber(charDamage(state, mods, r.target))}`);
    put(r.next, `再 ${milestoneIn(lv)} 級 ×2`);
    const q = upgradeQuote(state, r.target, mode);
    const shown = q.count === 0 ? upgradeQuote(state, r.target, 1) : q; // 「最大」一級都買不起時，顯示下一級的價格
    put(r.count, `+${shown.count} 級`);
    put(r.cost, `${formatNumber(shown.cost)} 霧晶`);
    r.buy.disabled = q.count === 0 || q.cost > state.gold;
  }
}

export const upgradePanel = { mount, update };
