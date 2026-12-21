// 研究分頁（§12）：最上面「回據點」，下面是用觀測錄買的永久加成
import { el, put, button, ask } from './dom.js';
import { canPrestige, prestige, researchQuote, buyResearch } from '../actions.js';
import { K, prestigeReward } from '../formulas.js';
import { RESEARCH } from '../data/research.js';
import { formatNumber } from '../format.js';

const pct = v => `+${Math.round(v * 100)}%`;
const EFFECT = {
  tap: v => `點擊傷害 ${pct(v)}`,
  team: v => `全隊傷害 ${pct(v)}`,
  gold: v => `霧晶 ${pct(v)}`,
  bossTime: v => `Boss 限時 +${v} 秒`,
  offlineCapH: v => `離線上限 +${v} 小時`,
  feverTime: v => `暴走時間 +${v} 秒`,
  autoCast: v => (v ? '已開啟' : '還沒開啟'),
};

export const researchEffect = (def, level) => EFFECT[def.stat](def.per * level);

let game = null;
let obsEl, goBtn, goSub, why;
const rows = [];

async function goHome() {
  const state = game.state;
  if (!canPrestige(state)) return;
  const ok = await ask('回據點？', [
    `可以拿到：觀測錄 ${formatNumber(prestigeReward(state.maxStage))}、流明石 ${K.prestigeLumen}`,
    '會歸零：關卡、霧晶、點擊等級、角色等級',
    '會保留：角色和星級、流明石、保底計數、研究、圖鑑、Boss 首次打贏的紀錄',
  ], '確定回據點');
  if (!ok || !canPrestige(game.state)) return;
  prestige(game.state);
  game.save();
  game.changed();
}

function mount(root, g) {
  game = g;
  goSub = el('small');
  goBtn = button('home', '', goHome);
  goBtn.append(el('span', '', '回據點'), goSub);
  why = el('p', 'note');
  obsEl = el('p', 'obs-count');
  const list = el('div', 'up-list');
  for (const def of RESEARCH) {
    const level = el('span', 'up-level');
    const title = el('div', 'up-title');
    title.append(el('b', '', def.name), level);
    const now = el('div', 'up-sub');
    const info = el('div', 'up-info');
    info.append(title, el('div', 'up-sub', def.desc), now);
    const cost = el('span', 'buy-cost');
    const buy = button('buy', '', () => {
      if (buyResearch(game.state, def.id)) {
        game.save();
        game.changed();
        update(game.state);
      }
    });
    buy.append(el('span', '', '研究'), cost);
    const row = el('div', 'up-row no-icon');
    row.append(info, buy);
    list.append(row);
    rows.push({ def, level, now, cost, buy });
  }
  root.append(goBtn, why, el('h2', 'panel-title', '研究'), obsEl, list);
}

function update(state) {
  const ready = canPrestige(state);
  goBtn.disabled = !ready;
  put(goSub, `可得 ${formatNumber(prestigeReward(state.maxStage))} 觀測錄`);
  why.hidden = ready;
  put(why, `這一輪最高關卡到 ${K.prestigeStage} 才能回據點（目前 ${state.maxStage}）`);
  put(obsEl, `觀測錄 ${formatNumber(state.obs)}`);
  for (const r of rows) {
    const lv = state.research[r.def.id] ?? 0;
    const q = researchQuote(state, r.def.id);
    put(r.level, `Lv ${lv} / ${r.def.max === Infinity ? '∞' : r.def.max}`);
    put(r.now, `目前：${researchEffect(r.def, lv)}`);
    put(r.cost, q.maxed ? '已滿級' : `${formatNumber(q.cost)} 觀測錄`);
    r.buy.disabled = q.maxed || q.cost > state.obs;
  }
}

export const researchPanel = { mount, update };
