// HUD（§14）：上面是地區、關卡、kills/10、霧晶、流明石、Boss 剩餘時間條；
// 下面是暴走條、4 個技能頭像（外圈顯示充能；滿了會發光，充滿但不能放時變灰）、「挑戰 Boss」按鈕
import { regionAt } from '../data/regions.js';
import { charById } from '../data/characters.js';
import { K, stageKind } from '../formulas.js';
import { computeMods } from '../mods.js';
import { canCast } from '../battle.js';
import { formatNumber } from '../format.js';
import { getFrame } from '../render/sprites.js';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// 只有內容變了才寫，避免每幀都動到 DOM
const put = (e, text) => {
  if (e.textContent !== text) e.textContent = text;
};

function bar() {
  const outer = el('div', 'bar');
  const fill = el('i');
  outer.append(fill);
  return { outer, fill };
}

export function createHud(root, actions) {
  const top = root.querySelector('#hud-top');
  const bottom = root.querySelector('#hud-bottom');
  const motionQuery = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

  const place = el('span', 'place');
  const kills = el('span', 'kills');
  const farm = el('span', 'badge', '刷怪中');
  const gold = el('span', 'gold');
  const lumen = el('span', 'lumen');
  const where = el('div', 'where');
  where.append(place, kills, farm);
  const money = el('div', 'money');
  money.append(gold, lumen);
  const row = el('div', 'hud-row');
  row.append(where, money);

  const timer = el('div', 'timer');
  const timerText = el('span');
  const timerBar = bar();
  timer.append(timerText, timerBar.outer);
  top.append(row, timer);

  const fever = el('div', 'fever');
  const feverText = el('span');
  const feverBar = bar();
  fever.append(feverText, feverBar.outer);

  const skills = el('div', 'skills');
  skills.setAttribute('role', 'group');
  skills.setAttribute('aria-label', '技能');
  const slots = [0, 1, 2, 3].map(() => {
    const btn = el('button', 'skill');
    btn.type = 'button';
    const ring = el('span', 'ring');
    const avatar = el('canvas');
    avatar.width = 32;
    avatar.height = 32;
    ring.append(avatar);
    const name = el('span', 'name');
    btn.append(ring, name);
    const slot = { btn, avatar, name, id: null }; // null：第一次 update 一定會寫標籤
    btn.addEventListener('click', () => {
      if (slot.id) actions.castSkill(slot.id);
    });
    skills.append(btn);
    return slot;
  });

  const challenge = el('button', 'challenge', '挑戰 Boss');
  challenge.type = 'button';
  challenge.addEventListener('click', () => actions.challengeBoss());
  bottom.append(fever, skills, challenge);

  function updateSlot(state, slot, id = '') {
    if (slot.id !== id) {
      slot.id = id;
      const c = slot.avatar.getContext('2d');
      c.clearRect(0, 0, 32, 32);
      if (id) c.drawImage(getFrame(id), 0, 0);
      const label = id ? charById(id).text.skillName : '空位';
      put(slot.name, label);
      slot.btn.setAttribute('aria-label', id ? `施放技能：${label}` : '空位');
    }
    const p = id ? Math.min(1, (state.charge[id] ?? 0) / charById(id).skill.charge) : 0;
    const ok = id !== '' && canCast(state, id);
    const cls = !id ? 'skill empty' : ok ? 'skill ready' : p >= 1 ? 'skill blocked' : 'skill';
    if (slot.btn.className !== cls) slot.btn.className = cls;
    slot.btn.disabled = !ok;
    slot.btn.style.setProperty('--p', p.toFixed(3));
  }

  function update(state) {
    const { rt } = state;
    const { region, depth } = regionAt(state.stage);
    put(place, `${region.name}${depth > 0 ? '（深層）' : ''} 第 ${state.stage} 關`);
    put(kills, stageKind(state.stage) === 'normal' ? `${state.kills}/${K.killsPerStage}` : 'Boss 戰');
    farm.hidden = !state.farming;
    put(gold, `霧晶 ${formatNumber(state.gold)}`);
    put(lumen, `流明石 ${formatNumber(state.lumen)}`);

    const m = rt.monster;
    const bossFight = m !== null && m.kind !== 'normal';
    timer.style.visibility = bossFight ? '' : 'hidden'; // 位置先留著，Boss 出現時畫面才不會往下跳
    if (bossFight) {
      put(timerText, `Boss 剩 ${Math.ceil(rt.bossLeft)} 秒`);
      timerBar.fill.style.width = `${Math.min(1, rt.bossLeft / computeMods(state).bossTime) * 100}%`;
    }

    const on = rt.feverLeft > 0;
    put(feverText, on ? `暴走中 ${Math.ceil(rt.feverLeft)} 秒` : `暴走 ${Math.floor(state.fever * 100)}%`);
    feverBar.fill.style.width = `${(on ? Math.min(1, rt.feverLeft / computeMods(state).feverTime) : state.fever) * 100}%`;
    fever.classList.toggle('on', on);

    slots.forEach((slot, i) => updateSlot(state, slot, state.team[i]));
    challenge.hidden = !state.farming;
    root.classList.toggle('still', state.settings.reducedMotion ?? motionQuery?.matches ?? false);
  }

  return { update };
}
