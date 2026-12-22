// 炫耀卡（§17）：畫一張圖，先試著複製到剪貼簿，不行就下載 PNG
import { charById } from './data/characters.js';
import { formatNumber } from './format.js';
import { artOf, sceneSvg, toUrl, wholeSvg } from './art/index.js';

const RANK = { R: 0, SR: 1, SSR: 2 };
const score = (chars, id) => RANK[charById(id).rarity] * 10 + chars[id].stars;

// 最稀有的角色：先比稀有度，再比星級；一樣就取先拿到的
export const rarest = chars =>
  Object.keys(chars).sort((a, b) => score(chars, b) - score(chars, a))[0] ?? null;

const W = 640;
const H = 360;
const RES = 2; // 存成 2 倍大，貼到 Discord 放大看也清楚

// 載入失敗回傳 null，那一張就不畫
function load(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const chibi = (id, size) => load(toUrl(wholeSvg(artOf(id), { w: size * RES, h: size * RES })));

async function drawCard(state) {
  const c = document.createElement('canvas');
  c.width = W * RES;
  c.height = H * RES;
  const g = c.getContext('2d');
  g.scale(RES, RES);
  const font = getComputedStyle(document.body).fontFamily;

  g.fillStyle = '#2a2238';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffd34d';
  g.lineWidth = 4;
  g.strokeRect(6, 6, W - 12, H - 12);

  g.fillStyle = '#ffe08a';
  g.font = `700 28px ${font}`;
  g.fillText(document.title, 28, 52);

  // 左邊：最稀有的角色站在她的地區前面（立繪載入失敗就用 Q 版）
  const best = rarest(state.chars);
  g.fillStyle = '#1d1728';
  g.fillRect(24, 72, 168, 264);
  if (best) {
    const def = charById(best);
    const [scene, art] = await Promise.all([
      load(toUrl(sceneSvg(def.region, 168 * RES, 264 * RES))),
      load(`assets/portraits/${best}.svg`),
    ]);
    g.save();
    g.beginPath();
    g.rect(24, 72, 168, 264);
    g.clip();
    if (scene) g.drawImage(scene, 24, 72, 168, 264);
    if (art) {
      g.drawImage(art, 14, 74, 188, 282);
    } else {
      const small = await chibi(best, 160);
      if (small) g.drawImage(small, 28, 104, 160, 160);
    }
    const dim = g.createLinearGradient(0, 262, 0, 306);
    dim.addColorStop(0, 'rgba(20, 12, 28, 0)');
    dim.addColorStop(1, 'rgba(20, 12, 28, 0.85)');
    g.fillStyle = dim;
    g.fillRect(24, 262, 168, 74);
    g.restore();
    g.textAlign = 'center';
    g.fillStyle = '#fff';
    g.font = `700 18px ${font}`;
    g.fillText(`${def.rarity} ${def.name}`, 108, 304);
    g.fillStyle = '#ffd34d';
    g.font = `16px ${font}`;
    g.fillText('★'.repeat(state.chars[best].stars), 108, 326);
    g.textAlign = 'start';
  }

  // 右邊：隊伍的 Q 版和成績
  g.fillStyle = '#cfc4ec';
  g.font = `15px ${font}`;
  g.fillText('上場隊伍', 212, 92);
  if (state.team.length === 0) g.fillText('（還沒有隊員）', 212, 150);
  const team = await Promise.all(state.team.map(id => chibi(id, 104)));
  team.forEach((img, i) => img && g.drawImage(img, 206 + i * 102, 102, 104, 104));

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
