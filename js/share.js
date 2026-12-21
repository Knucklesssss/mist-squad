// 炫耀卡（§17）：畫一張圖，先試著複製到剪貼簿，不行就下載 PNG
import { charById } from './data/characters.js';
import { formatNumber } from './format.js';
import { getFrame } from './render/sprites.js';

const RANK = { R: 0, SR: 1, SSR: 2 };
const score = (chars, id) => RANK[charById(id).rarity] * 10 + chars[id].stars;

// 最稀有的角色：先比稀有度，再比星級；一樣就取先拿到的
export const rarest = chars =>
  Object.keys(chars).sort((a, b) => score(chars, b) - score(chars, a))[0] ?? null;

const W = 640;
const H = 360;

function loadPortrait(id) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `assets/portraits/${id}.png`;
  });
}

// 像素圖一律整數倍放大、不平滑
function pixel(g, src, x, y, scale) {
  g.imageSmoothingEnabled = false;
  g.drawImage(src, x, y, src.width * scale, src.height * scale);
}

async function drawCard(state) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily;

  g.fillStyle = '#2a2238';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffd34d';
  g.lineWidth = 4;
  g.strokeRect(6, 6, W - 12, H - 12);

  g.fillStyle = '#ffe08a';
  g.font = `700 28px ${font}`;
  g.fillText(document.title, 28, 52);

  // 左邊：最稀有的角色（有立繪用立繪，沒有就用 Q 版）
  const best = rarest(state.chars);
  g.fillStyle = '#1d1728';
  g.fillRect(24, 72, 168, 264);
  if (best) {
    const def = charById(best);
    const art = await loadPortrait(best);
    if (art) {
      const k = Math.min(152 / art.width, 200 / art.height);
      g.imageSmoothingEnabled = true;
      g.drawImage(art, 108 - (art.width * k) / 2, 80, art.width * k, art.height * k);
    } else {
      const f = getFrame(best);
      const k = Math.floor(152 / f.width);
      pixel(g, f, 108 - (f.width * k) / 2, 96, k);
    }
    g.textAlign = 'center';
    g.fillStyle = '#fff';
    g.font = `700 18px ${font}`;
    g.fillText(`${def.rarity} ${def.name}`, 108, 300);
    g.fillStyle = '#ffd34d';
    g.font = `16px ${font}`;
    g.fillText('★'.repeat(state.chars[best].stars), 108, 324);
    g.textAlign = 'start';
  }

  // 右邊：隊伍的 Q 版（3 倍）和成績
  g.fillStyle = '#cfc4ec';
  g.font = `15px ${font}`;
  g.fillText('上場隊伍', 212, 92);
  if (state.team.length === 0) g.fillText('（還沒有隊員）', 212, 150);
  state.team.forEach((id, i) => pixel(g, getFrame(id), 212 + i * 102, 104, 3));

  const stat = (label, value, x) => {
    g.fillStyle = '#cfc4ec';
    g.font = `15px ${font}`;
    g.fillText(label, x, 250);
    g.fillStyle = '#fff';
    g.font = `700 32px ${font}`;
    g.fillText(value, x, 290);
  };
  stat('歷來最高關卡', `第 ${formatNumber(state.bestStage)} 關`, 212);
  stat('轉生次數', `${formatNumber(state.prestiges)} 次`, 430);
  return c;
}

function download(blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'pixel-idle.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  return 'downloaded';
}

// 一定要在按鈕的點擊事件裡同步呼叫：clipboard.write 要在使用者操作當下開始，
// 而且 iOS Safari 只接受把 Promise 直接交給 ClipboardItem
export function shareCard(state) {
  const png = drawCard(state).then(c => new Promise(resolve => c.toBlob(resolve, 'image/png')));
  let copy;
  try {
    copy = navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
  } catch {
    copy = Promise.reject(new Error('不支援剪貼簿'));
  }
  return copy.then(() => 'copied', () => png.then(download));
}
