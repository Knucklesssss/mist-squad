// 戰鬥區（§7、§8、§14）：高度固定當成 150 格，寬度跟著畫面比例走；canvas 是 CSS 大小的 2 倍。
// 角色和怪物由 figure.js 畫；這裡管位置、霧、血條、數字和特效。import 時不碰 DOM（測試會 import）。
import { blinking, drawFigure, figure, raster } from './figure.js';
import { artOf, sceneSvg } from '../art/index.js';
import { star } from '../art/kit.js';
import { REGIONS, regionAt, monsterInfo } from '../data/regions.js';
import { charById } from '../data/characters.js';
import { formatNumber } from '../format.js';

const H = 150;
const RES = 2;
const FLOOR = 96; // 怪物腳底
const TEAM_Y = 147; // 隊伍腳底
const TEAM_H = 54; // 角色的框高
const MONSTER_H = { normal: 56, elite: 72, boss: 82 };
const ATTACK_MS = 260;
const HIT_MS = 340;
const HOP_MS = 420;
const FONT = 'system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif';

// 填滿寬度；矮的螢幕（例如 375×667）最多佔 40% 高度，留位置給分頁。w 是換算成格子的寬度
export function layout(cssWidth, viewHeight) {
  const height = Math.round(Math.min(cssWidth / 1.2, viewHeight * 0.4));
  return { width: cssWidth, height, w: (cssWidth / height) * H };
}

// 怪物的位置：腳底中央 (x, y)、框高 h、頭頂 (headX, top)、寬 w
export function place(id, kind, mid) {
  const art = artOf(id);
  const [bx, , bw, bh] = art.box;
  const h = MONSTER_H[kind];
  const k = h / bh;
  const y = FLOOR - (art.fly ?? 0) * k;
  return { x: mid, y, h, w: bw * k, headX: mid + (art.top[0] - bx - bw / 2) * k, top: y - (art.foot - art.top[1]) * k };
}

// 每個地區飄在空中的小東西：[顏色, 每秒橫移, 每秒直移, 大小]（格）
const MOTES = {
  nemora: ['#eaff9a', -3, -2, 0.9],
  serusha: ['#ffe9b8', 16, -1, 0.7],
  bythos: ['#c4f6ff', 1, -9, 1.2],
  shamayim: ['#ffffff', -8, 3, 1],
};

const LOOT_TEXT = {
  gold: e => `霧晶 +${formatNumber(e.amount)}`,
  fever: () => '暴走條 +50%',
  charge: () => '技能充滿！',
  lumen: () => '流明石 +1',
};

export function createBattleView(canvas) {
  const ctx = canvas.getContext('2d');
  const motionQuery = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const burst = new Path2D(star(0, 0, 1, 0.5, 8, -80));
  const scenes = new Map();
  const puffs = new Map();
  const texts = [];
  const bursts = [];
  const leaving = [];
  const anim = {};
  let w = 180; // 畫面寬幾格
  let mid = w / 2;
  let s = 1; // 一格是 canvas 的幾個像素
  let fitted = '';
  let spawnAt = 0;
  let hitAt = -1e9;
  let hurtUntil = 0;
  let flashUntil = 0;
  let shakeUntil = 0;
  let regionKey = '';
  let lastTreasure = null;

  function fit() {
    const l = layout(canvas.parentElement.clientWidth, innerHeight);
    if (!l.width || `${l.width}:${l.height}` === fitted) return;
    fitted = `${l.width}:${l.height}`;
    w = l.w;
    mid = w / 2;
    canvas.width = Math.round(l.width * RES);
    canvas.height = l.height * RES;
    canvas.style.width = `${l.width}px`;
    canvas.style.height = `${l.height}px`;
    s = canvas.height / H;
  }

  // 背景：轉好以前先用上一張（或底色）
  function scene(id) {
    const size = `${canvas.width}x${canvas.height}`;
    const have = scenes.get(id);
    if (have?.size !== size) {
      scenes.set(id, { size, bitmap: have?.bitmap });
      raster(sceneSvg(id, canvas.width, canvas.height), canvas.width, canvas.height).then(
        bitmap => scenes.get(id).size === size && scenes.set(id, { size, bitmap }),
        () => {},
      );
    }
    return scenes.get(id).bitmap;
  }

  // 柔邊的一團霧，中心在 (x, y)
  function puff(color, x, y, rx, ry, alpha) {
    if (!puffs.has(color)) {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, color);
      grad.addColorStop(0.45, `${color}b0`);
      grad.addColorStop(1, `${color}00`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      puffs.set(color, c);
    }
    const before = ctx.globalAlpha;
    ctx.globalAlpha = before * alpha;
    ctx.drawImage(puffs.get(color), x - rx, y - ry, rx * 2, ry * 2);
    ctx.globalAlpha = before;
  }

  const shadow = (x, y, r) => puff('#0a0614', x, y, r, r * 0.24, 0.55);

  function pop(now, text, x, y, color, size = 7, dur = 700, rise = 12) {
    texts.push({ text, x, y, color, size, dur, rise, t0: now });
    if (texts.length > 40) texts.shift();
  }

  const teamX = (state, i) => mid + (i - (state.team.length - 1) / 2) * Math.min(46, (w - 8) / state.team.length);

  function handle(state, events, now, still) {
    const m = state.rt.monster;
    const p = m && place(m.id, m.kind, mid);
    for (const e of events) {
      if (e.t === 'spawn') {
        spawnAt = now;
        hitAt = -1e9;
        if (e.kind === 'boss') pop(now, `地區大 Boss：${monsterInfo(e.id).name}`, mid, 37, '#ffd34d', 10, 1600, 0); // 在地區名下面，才不會疊在一起
        else if (e.kind === 'elite') pop(now, '菁英出現！', mid, 37, '#ffd34d', 10, 1200, 0);
      } else if (e.t === 'hit') {
        const x = mid + (Math.random() - 0.5) * 30;
        const y = (p ? p.top : 60) + 2 + Math.random() * 8;
        const strong = e.src === 'tap' || e.src === 'skill';
        if (e.src === 'tap') {
          if (e.crit) pop(now, `暴擊 ${formatNumber(e.amount)}!`, x, y, '#ffb02e', 10, 800);
          else pop(now, formatNumber(e.amount), x, y, '#ffffff', 7);
        } else if (e.src === 'skill') {
          pop(now, formatNumber(e.amount), x, y, '#7af0ff', 10, 900);
        } else {
          pop(now, formatNumber(e.amount), x, y + 6, '#d8d0ff', 5.5);
          anim[e.src] = { ...anim[e.src], attack: now };
        }
        if (strong) {
          if (now - hitAt > HIT_MS * 0.4) hitAt = now;
          hurtUntil = now + 220;
          const reach = p ? p.w * 0.22 : 12;
          bursts.push({ x: mid + (Math.random() - 0.5) * 2 * reach, y: FLOOR - 24 + (Math.random() - 0.5) * 22, r: e.crit || e.src === 'skill' ? 15 : 9, t0: now });
          if (bursts.length > 6) bursts.shift();
          flashUntil = now + 70; // 隊員的自動攻擊不閃：四個人輪流打，怪物會一直是白的
        }
        if (e.crit || e.src === 'skill') shakeUntil = now + 160;
      } else if (e.t === 'kill') {
        leaving.push({ id: e.id, kind: e.kind, t0: now, dir: Math.random() < 0.5 ? -1 : 1 });
        pop(now, `+${formatNumber(e.gold)}`, mid, FLOOR - 10, '#ffe066', 6.5, 900);
        if (e.kind !== 'normal') shakeUntil = now + 300;
      } else if (e.t === 'bossFail') {
        pop(now, '時間到！退回上一關', mid, 40, '#ff8a9a', 9, 1800, 0);
      } else if (e.t === 'firstClear') {
        pop(now, `首次擊破！流明石 +${e.lumen}`, mid, 46, '#9ae8ff', 8, 1800, 6);
      } else if (e.t === 'loot' && lastTreasure) {
        pop(now, LOOT_TEXT[e.kind](e), lastTreasure.x * w, lastTreasure.y * H, '#ffe066', 7, 1200);
      } else if (e.t === 'skill') {
        const i = state.team.indexOf(e.id);
        anim[e.id] = { ...anim[e.id], hop: now };
        if (i >= 0) pop(now, `${charById(e.id).text.skillName}！`, teamX(state, i), TEAM_Y - 48, '#ffffff', 6.5, 1000);
      } else if (e.t === 'fever' && e.on) {
        pop(now, '暴走！', mid, 56, '#ff6ab0', 12, 1000, 0);
      }
    }
    if (still) shakeUntil = 0;
  }

  // 黑霧：後面一圈深的、前面一圈淡的，慢慢繞著轉
  function mist(p, t, front) {
    const n = front ? 4 : 7;
    const body = p.y - p.top;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * (front ? -0.8 : 0.5);
      const x = p.x + Math.cos(a) * p.w * (front ? 0.36 : 0.4);
      const y = p.top + body * (front ? 0.86 : 0.5) + Math.sin(a) * body * (front ? 0.12 : 0.36);
      puff(front ? '#7d4ac0' : '#2c1250', x, y, p.w * (front ? 0.24 : 0.34), p.w * (front ? 0.12 : 0.26), front ? 0.5 : 0.62);
    }
  }

  const sizeOf = kind => (kind === 'boss' ? MONSTER_H.boss : MONSTER_H.elite) * s; // 一般怪和菁英共用大的那張

  function drawMonster(state, now, t, still) {
    const m = state.rt.monster;
    if (!m) return;
    const p = place(m.id, m.kind, mid);
    ctx.globalAlpha = Math.min(1, Math.max(0, (now - spawnAt) / 150));
    mist(p, t, false);
    shadow(mid, FLOOR, p.w * 0.36);
    drawFigure(ctx, m.id, {
      x: p.x, y: p.y, h: p.h, px: sizeOf(m.kind), t,
      state: now < hurtUntil ? 'hurt' : 'dark',
      hit: still ? 0 : (now - hitAt) / HIT_MS,
      flash: !still && now < flashUntil ? 0.45 : 0,
    });
    mist(p, t, true);
    let barY = p.top - 7;
    if (m.kind === 'elite') {
      drawFigure(ctx, 'crown', { x: p.headX, y: p.top + 3, h: 18, px: 18 * s });
      barY = p.top - 18;
    }
    const bw = Math.min(56, p.w);
    const x = mid - bw / 2;
    const y = Math.max(4, barY);
    const bar = (color, dx, width, height) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x - dx, y - dx, width + dx * 2, height + dx * 2, height / 2 + dx);
      ctx.fill();
    };
    bar('#140c1c', 1.2, bw, 3.2);
    bar('#4a2030', 0, bw, 3.2);
    const hp = Math.min(1, Math.max(0, m.hp / m.maxHp));
    if (hp > 0) bar('#ff5a7a', 0, Math.max(3.2, bw * hp), 3.2);
    ctx.globalAlpha = 1;
  }

  // 擊倒：霧散開，怪物變回原本的樣子往旁邊跳走
  function drawLeaving(now) {
    for (let i = leaving.length - 1; i >= 0; i--) {
      const L = leaving[i];
      const p = place(L.id, L.kind, mid);
      const k = (now - L.t0) / 600;
      if (k >= 1) {
        leaving.splice(i, 1);
        continue;
      }
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        const r = p.w * (0.14 + 0.1 * k);
        puff('#5a2f96', p.x + Math.cos(a) * p.w * (0.2 + k * 0.6), (p.top + FLOOR) / 2 + Math.sin(a) * p.w * (0.15 + k * 0.4), r, r, 0.6 * (1 - k));
      }
      ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      drawFigure(ctx, L.id, { x: p.x + L.dir * 74 * k, y: p.y - Math.abs(Math.sin(k * Math.PI * 2)) * 14, h: p.h, px: sizeOf(L.kind), state: 'calm', flip: L.dir < 0 });
      ctx.globalAlpha = 1;
    }
  }

  function drawTeam(state, now, t, still) {
    const fever = state.rt.feverLeft > 0;
    state.team.forEach((id, i) => {
      const a = anim[id] ?? {};
      const x = teamX(state, i);
      const act = (now - (a.attack ?? -1e9)) / ATTACK_MS;
      const hop = (now - (a.hop ?? -1e9)) / HOP_MS;
      const lift = still ? 0 : (act < 1 ? Math.sin(act * Math.PI) * 5 : 0) + (hop < 1 ? Math.sin(hop * Math.PI) * 12 : 0);
      const mine = still ? 0 : t + i * 1.3 + 0.01; // 每個人的呼吸、眨眼錯開
      shadow(x, TEAM_Y, 15 - lift * 0.4);
      if (fever) puff('#ff4fa0', x, TEAM_Y - 24, 25, 28, 0.5);
      drawFigure(ctx, id, {
        x, y: TEAM_Y - lift, h: TEAM_H, px: TEAM_H * s, t: mine, act,
        state: fever ? 'fever' : blinking(mine) ? 'shut' : 'open',
      });
    });
  }

  function drawBursts(now) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      const k = (now - b.t0) / 200;
      if (k >= 1) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.r * (0.5 + 0.6 * Math.sqrt(k)), b.r * (0.5 + 0.6 * Math.sqrt(k)));
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = '#fffbe0';
      ctx.fill(burst);
      ctx.lineWidth = 0.14;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffc94a';
      ctx.stroke(burst);
      ctx.restore();
    }
  }

  function drawMotes(region, t, deep) {
    const [color, vx, vy, r] = MOTES[region.id];
    const wrap = (n, size) => ((n % size) + size) % size;
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 47 + t * (4 + i * 1.6), w + 100) - 50;
      puff('#5b3a8c', x, 62 + (i % 3) * 13, 44, 9, deep ? 0.5 : 0.24);
    }
    ctx.fillStyle = color;
    for (let i = 0; i < 16; i++) {
      ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
      ctx.beginPath();
      ctx.arc(wrap(i * 61.8 + vx * t * (0.7 + (i % 4) * 0.2), w), wrap(i * 37.1 + vy * t * (0.7 + (i % 3) * 0.25), 104), r * (0.6 + (i % 5) * 0.18), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 文字用 canvas 的像素座標畫，字才會清楚
  function drawTexts(now) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i];
      const k = (now - t.t0) / t.dur;
      if (k >= 1) {
        texts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      ctx.font = `800 ${Math.round(t.size * s)}px ${FONT}`;
      const half = ctx.measureText(t.text).width / 2 + s * 2;
      const x = Math.min(canvas.width - half, Math.max(half, t.x * s));
      const y = (t.y - t.rise * k) * s;
      ctx.lineWidth = s * 1.6;
      ctx.strokeStyle = '#2a1636';
      ctx.strokeText(t.text, x, y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, x, y);
    }
    ctx.globalAlpha = 1;
  }

  function draw(state, events, now) {
    fit();
    const still = state.settings.reducedMotion ?? motionQuery?.matches ?? false;
    const t = still ? 0 : now / 1000;
    handle(state, events, now, still);

    const { region, depth } = regionAt(state.stage);
    const key = `${region.id}:${depth}`;
    if (key !== regionKey) {
      regionKey = key;
      pop(now, depth > 0 ? `${region.name}（深層）` : region.name, mid, 22, '#ffffff', 12, 1800, 0);
      // 這個地區的圖先轉好，怪物出現時才不會慢半拍
      const r = REGIONS.find(x => x.id === region.id);
      for (const m of r.monsters) figure(m.id, sizeOf('normal'));
      figure(r.boss.id, sizeOf('boss'));
    }

    const shake = now < shakeUntil ? s : 0;
    const jolt = () => shake * (Math.random() < 0.5 ? -1 : 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = region.colors[0];
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s, 0, 0, s, jolt(), jolt());

    const back = scene(region.id);
    if (back) ctx.drawImage(back, -1, -1, w + 2, H + 2); // 多畫一圈，震動時邊緣才不會露出底色
    if (depth > 0) {
      ctx.fillStyle = 'rgba(24, 8, 52, 0.5)';
      ctx.fillRect(-2, -2, w + 4, H + 4);
    }
    drawMotes(region, t, depth > 0);
    drawLeaving(now);
    drawMonster(state, now, t, still);
    drawBursts(now);
    drawTeam(state, now, t, still);

    const tr = state.rt.treasure;
    if (tr) {
      lastTreasure = tr;
      const blink = !still && tr.left < 2 && Math.floor(now / 120) % 2;
      if (!blink) drawFigure(ctx, tr.kind, { x: tr.x * w, y: tr.y * H + 10 + (still ? 0 : Math.sin(now / 250) * 2), h: 22, px: 22 * s });
    }
    if (state.rt.feverLeft > 0) {
      const glow = ctx.createRadialGradient(mid, H / 2, H * 0.38, mid, H / 2, H * 0.85); // 只有四周發亮，中間的顏色不變
      glow.addColorStop(0, 'rgba(255, 60, 150, 0)');
      glow.addColorStop(1, 'rgba(255, 60, 150, 0.75)');
      ctx.fillStyle = glow;
      ctx.fillRect(-2, -2, w + 4, H + 4);
    }
    drawTexts(now);
  }

  // 點到寶物了嗎？範圍比圖大一點，手指比較好點
  function hitTreasure(state, clientX, clientY) {
    const tr = state.rt.treasure;
    if (!tr) return false;
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * w;
    const y = ((clientY - r.top) / r.height) * H;
    return Math.abs(x - tr.x * w) <= 14 && Math.abs(y - tr.y * H) <= 14;
  }

  return { draw, hitTreasure };
}
