// 設定分頁（§14、§16）：音效、背景音樂、減少動態效果、匯出／匯入存檔、重置、關於與授權
import { el, button, ask } from './dom.js';
import { exportSave, importSave, newState, SaveError, BROKEN_KEY } from '../state.js';
import { setAudio, unlockAudio } from '../audio.js';

const MOTION = [['跟著系統', null], ['開', true], ['關', false]];
const RESET_MS = 5000;
const AUDIO = [['sound', '音效'], ['music', '背景音樂']];

let game = null;
let exportBox, exportMsg, importBox, importMsg, resetBtn;
let resetTimer = 0;
let shownState = null;
let showingBroken = false;
const audioInputs = [];
const motionInputs = [];

function saveSetting(apply) {
  apply(game.state.settings);
  game.save();
  game.changed();
}

async function copyExport() {
  if (!showingBroken) exportBox.value = exportSave(game.state);
  try {
    await navigator.clipboard.writeText(exportBox.value);
    exportMsg.textContent = '已複製';
  } catch {
    exportBox.focus();
    exportBox.select();
    exportMsg.textContent = '沒辦法自動複製，文字已經選好了，請自己複製';
  }
}

// 先檢查存檔碼，讀得出來才問要不要覆蓋；讀不出來時目前的存檔完全不動
async function doImport() {
  let next;
  try {
    next = importSave(importBox.value);
  } catch (e) {
    importMsg.textContent = e instanceof SaveError ? e.message : '存檔碼讀不出來';
    return;
  }
  if (!(await ask('匯入存檔？', ['會覆蓋目前的進度，而且不能復原。'], '確定匯入'))) return;
  game.replace(next);
  importBox.value = '';
  importMsg.textContent = '匯入完成';
}

function disarm() {
  clearTimeout(resetTimer);
  resetTimer = 0;
  resetBtn.textContent = '重置存檔';
  resetBtn.classList.remove('armed');
}

// 第一次按只是準備，5 秒內再按一次才真的重置
function doReset() {
  if (!resetTimer) {
    resetBtn.textContent = '再按一次確定重置';
    resetBtn.classList.add('armed');
    resetTimer = setTimeout(disarm, RESET_MS);
    return;
  }
  disarm();
  game.replace(newState());
}

function section(title, ...children) {
  const s = el('section', 'setting');
  s.append(el('h2', 'panel-title', title), ...children);
  return s;
}

function mount(root, g) {
  game = g;

  const audio = AUDIO.map(([key, label]) => {
    const input = el('input');
    input.type = 'checkbox';
    input.addEventListener('change', () => {
      saveSetting(s => (s[key] = input.checked));
      setAudio(game.state.settings);
      unlockAudio(); // 打開的這一下就是使用者操作，可以直接啟動
    });
    const row = el('label', 'switch');
    row.append(input, el('span', '', label));
    audioInputs.push([key, input]);
    return row;
  });

  const motion = el('fieldset', 'choices');
  motion.append(el('legend', '', '減少動態效果'));
  for (const [label, value] of MOTION) {
    const input = el('input');
    input.type = 'radio';
    input.name = 'motion';
    input.addEventListener('change', () => saveSetting(s => (s.reducedMotion = value)));
    const choice = el('label', 'choice');
    choice.append(input, el('span', '', label));
    motion.append(choice);
    motionInputs.push([value, input]);
  }

  exportBox = el('textarea', 'code');
  exportBox.readOnly = true;
  exportBox.rows = 3;
  exportBox.setAttribute('aria-label', '存檔碼');
  exportMsg = el('p', 'note');
  exportMsg.setAttribute('role', 'status');
  const exportBtns = el('div', 'btn-row');
  exportBtns.append(button('small-btn', '複製', copyExport));
  let broken = null;
  try {
    broken = localStorage.getItem(BROKEN_KEY);
  } catch {
    // 瀏覽器不給讀就當作沒有備份
  }
  if (broken !== null) {
    exportBtns.append(button('small-btn ghost', '匯出壞掉的存檔備份', () => {
      showingBroken = true;
      exportBox.value = broken;
      exportMsg.textContent = '這是讀取失敗的原始存檔，可以複製起來保存';
    }));
  }

  importBox = el('textarea', 'code');
  importBox.rows = 3;
  importBox.placeholder = '把存檔碼貼在這裡';
  importBox.setAttribute('aria-label', '要匯入的存檔碼');
  importMsg = el('p', 'note');
  importMsg.setAttribute('role', 'status');
  const importBtns = el('div', 'btn-row');
  importBtns.append(button('small-btn', '匯入', doImport));

  resetBtn = button('danger', '重置存檔', doReset);

  const about = el('div', 'about');
  about.append(
    el('p', '', '驅霧小隊（暫名）：正式名稱還沒決定。'),
    el('p', '', '程式碼：MIT 授權。'),
    el('p', '', '角色立繪：由作者另外說明。'),
    el('p', '', '角色、怪物、地名、文字、圖和音樂都是這個遊戲原創的。'),
  );

  root.append(
    section('一般', ...audio, motion),
    section('匯出存檔', exportBox, exportBtns, exportMsg),
    section('匯入存檔', importBox, importBtns, importMsg),
    section('重置', resetBtn),
    section('關於與授權', about),
  );
}

function update(state) {
  for (const [key, input] of audioInputs) input.checked = state.settings[key];
  for (const [value, input] of motionInputs) input.checked = value === state.settings.reducedMotion;
  if (state !== shownState) {
    shownState = state;
    showingBroken = false;
    exportBox.value = exportSave(state);
  }
}

export const settingsPanel = { mount, update };
