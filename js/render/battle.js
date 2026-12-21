// 戰鬥區（§7、§8、§14）：先畫進 180×150 的低解析度 canvas，再用 pickScale 的整數倍、關掉平滑放大；
// 傷害數字和文字放大以後才畫，用系統字型才不會有鋸齒。import 時不碰 DOM（測試會 import）。
import { getFrame, spritePixels } from './sprites.js';
import { MONSTER_ART } from './art-monsters.js';
import { regionAt, monsterInfo } from '../data/regions.js';
import { charById } from '../data/characters.js';
import { formatNumber } from '../format.js';

export const W = 180;
export const H = 150;
const MID = W / 2;
const GROUND = 104; // 地面從這一列開始
const FLOOR = 102; // 怪物腳底
const TEAM_Y = 110; // 隊伍的上緣
const FONT = 'system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif';

export const pickScale = (cssWidth, dpr, baseW = W) => Math.max(1, Math.floor((cssWidth * dpr) / baseW));

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;

// 像素風的實心橢圓：一列一列填，放大後邊緣不會糊
function disc(g, cx, cy, rx, ry = rx) {
  const r = Math.max(1, Math.round(ry));
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(rx * Math.sqrt(1 - (dy / r) ** 2));
    g.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
  }
}

// 地區背景（§6、§7）：配色都從 REGIONS 的三個顏色算出來；色帶、遠景剪影、重複的地面小圖塊
const SCENES = {
  nemora: ([a, b, c]) => ({ sky: [mix(a, '#000000', 0.5), mix(a, b, 0.45)], far: mix(a, '#000000', 0.3), shape: 'trees', ground: a, tile: mix(a, b, 0.4), dot: c }),
  serusha: ([a, b, c]) => ({ sky: [mix(a, c, 0.45), mix(b, a, 0.3)], far: mix(a, c, 0.25), shape: 'dunes', ground: b, tile: mix(b, c, 0.25), dot: mix(b, '#ffffff', 0.6) }),
  bythos: ([a, b, c]) => ({ sky: [mix(a, '#000000', 0.45), b], far: mix(a, '#000000', 0.25), shape: 'weeds', ground: mix(a, b, 0.4), tile: mix(b, c, 0.15), dot: c }),
  shamayim: ([a, b, c]) => ({ sky: [mix(a, '#000000', 0.2), mix(a, b, 0.5)], far: b, shape: 'clouds', ground: mix(b, a, 0.12), tile: mix(b, a, 0.35), dot: c }),
};

function paintScene(g, region, deep) {
  const sc = SCENES[region.id](region.colors);
  const bh = GROUND / 8;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = mix(sc.sky[0], sc.sky[1], i / 7);
    g.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh));
  }
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = sc.dot;
  for (let i = 0; i < 26; i++) g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * (GROUND - 24)), 1, 1);
  g.fillStyle = sc.far;
  if (sc.shape === 'trees') {
    for (let x = 0; x < W + 16; x += 18) {
      const h = 14 + ((x * 7) % 13);
      g.fillRect(x - 1, GROUND - h, 3, h);
      disc(g, x, GROUND - h - 4, 9, 7);
    }
  } else if (sc.shape === 'dunes') {
    for (let x = 0; x < W; x++) {
      const y = Math.round(84 + 6 * Math.sin(x / 19) + 3 * Math.sin(x / 7 + 1));
      g.fillRect(x, y, 1, GROUND - y);
    }
  } else if (sc.shape === 'weeds') {
    for (let x = 4; x < W; x += 15) {
      for (let y = GROUND; y > 58 + ((x * 5) % 24); y--) g.fillRect(x + Math.round(2 * Math.sin(y / 5 + x)), y, 3, 1);
    }
  } else {
    for (let x = 0; x < W + 20; x += 24) {
      disc(g, x, 92, 12, 7);
      disc(g, x + 12, 96, 10, 6);
    }
  }
  g.fillStyle = sc.ground;
  g.fillRect(0, GROUND, W, H - GROUND);
  g.fillStyle = sc.tile;
  for (let y = GROUND + 2; y < H; y += 8) {
    for (let x = (y >> 3) % 2 ? 4 : 0; x < W; x += 8) {
      g.fillRect(x + 1, y + 1, 2, 1);
      g.fillRect(x + 5, y + 4, 1, 1);
    }
  }
  g.fillStyle = mix(sc.ground, '#000000', 0.4);
  g.fillRect(0, GROUND, W, 1);
  if (deep) {
    g.fillStyle = 'rgba(12, 4, 28, 0.42)';
    g.fillRect(0, 0, W, H);
  }
}

// 每隻怪的上下緣，和眼睛反光的位置（四周有 2 格以上描邊的白點），用來放王冠、血條和發光的眼睛
const infoCache = new Map();
function info(id) {
  if (!infoCache.has(id)) {
    const rows = spritePixels(MONSTER_ART[id]);
    let top = rows.length;
    let bottom = 0;
    const eyes = [];
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      const dark = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => rows[y + dy]?.[x + dx] === 'k').length;
      if (ch === 'w' && dark >= 2) eyes.push([x, y]);
    }));
    infoCache.set(id, { top, bottom, eyes });
  }
  return infoCache.get(id);
}

// 受擊閃白用的全白版本
const whiteCache = new Map();
function whiteOf(id, frame) {
  const key = `${id}:${frame}`;
  if (!whiteCache.has(key)) {
    const src = getFrame(id, frame);
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, c.width, c.height);
    whiteCache.set(key, c);
  }
  return whiteCache.get(key);
}

// 一般怪原尺寸、菁英放大兩倍、Boss 本來就是 64×64；腳底對齊 FLOOR
function place(id, kind) {
  const def = MONSTER_ART[id];
  const s = kind === 'elite' ? 2 : 1;
  const { top, bottom } = info(id);
  const x = Math.round(MID - (def.w * s) / 2);
  const y = FLOOR - (bottom + 1) * s;
  return { s, x, y, w: def.w * s, h: def.h * s, top: y + top * s };
}

// 黑霧：後面一層深的、前面一層淡的，慢慢繞著轉
function mist(g, p, t, front) {
  const k = p.w / 32;
  const n = front ? 3 : 6;
  const body = FLOOR - p.top;
  g.fillStyle = front ? 'rgba(96, 52, 150, 0.3)' : 'rgba(40, 16, 72, 0.5)';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + t * (front ? -0.8 : 0.5);
    const cx = p.x + p.w / 2 + Math.cos(a) * p.w * 0.36;
    const cy = p.top + body * (front ? 0.75 : 0.5) + Math.sin(a) * body * 0.3;
    disc(g, cx, cy, (front ? 5 : 8) * k, (front ? 2.5 : 5) * k);
  }
}

function glowEyes(g, id, p, t) {
  g.fillStyle = `rgba(255, 60, 190, ${0.45 + 0.2 * Math.sin(t * 5)})`;
  for (const [ex, ey] of info(id).eyes) g.fillRect(p.x + (ex - 1) * p.s, p.y + (ey - 1) * p.s, 3 * p.s, 3 * p.s);
  g.fillStyle = '#ffb0f0';
  for (const [ex, ey] of info(id).eyes) g.fillRect(p.x + ex * p.s, p.y + ey * p.s, p.s, p.s);
}

const LOOT_TEXT = {
  gold: e => `霧晶 +${formatNumber(e.amount)}`,
  fever: () => '暴走條 +50%',
  charge: () => '技能充滿！',
  lumen: () => '流明石 +1',
};

export function createBattleView(canvas) {
  const low = document.createElement('canvas');
  low.width = W;
  low.height = H;
  const g = low.getContext('2d');
  const ctx = canvas.getContext('2d');
  const motionQuery = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const scenes = new Map();
  const texts = [];
  const leaving = [];
  const anim = {};
  let s = 1;
  let fitted = '';
  let spawnAt = 0;
  let flashUntil = 0;
  let shakeUntil = 0;
  let regionKey = '';
  let lastTreasure = null;

  function fit() {
    // 矮的螢幕（例如 375×667）戰鬥區最多佔 40% 高度，留位置給分頁
    const width = Math.min(canvas.parentElement.clientWidth, Math.floor(innerHeight * 0.4 * (W / H)));
    const dpr = globalThis.devicePixelRatio || 1;
    if (`${width}:${dpr}` === fitted) return;
    fitted = `${width}:${dpr}`;
    s = pickScale(width, dpr);
    canvas.width = W * s;
    canvas.height = H * s;
    canvas.style.width = `${(W * s) / dpr}px`;
    canvas.style.height = `${(H * s) / dpr}px`;
  }

  function scene(region, deep) {
    const key = `${region.id}:${deep}`;
    if (!scenes.has(key)) {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      paintScene(c.getContext('2d'), region, deep);
      scenes.set(key, c);
    }
    return scenes.get(key);
  }

  function pop(now, text, x, y, color, size = 7, dur = 700, rise = 12) {
    texts.push({ text, x, y, color, size, dur, rise, t0: now });
    if (texts.length > 40) texts.shift();
  }

  const teamX = (state, i) => Math.round(MID - (state.team.length * 40 - 8) / 2 + i * 40);

  function handle(state, events, now, still) {
    const m = state.rt.monster;
    const top = m ? place(m.id, m.kind).top : 60;
    for (const e of events) {
      if (e.t === 'spawn') {
        spawnAt = now;
        if (e.kind === 'boss') pop(now, `地區大 Boss：${monsterInfo(e.id).name}`, MID, 30, '#ffd34d', 10, 1600, 0);
        else if (e.kind === 'elite') pop(now, '菁英出現！', MID, 30, '#ffd34d', 10, 1200, 0);
      } else if (e.t === 'hit') {
        const x = MID + (Math.random() - 0.5) * 30;
        const y = top + 2 + Math.random() * 8;
        if (e.src === 'tap') {
          if (e.crit) pop(now, `暴擊 ${formatNumber(e.amount)}!`, x, y, '#ffb02e', 10, 800);
          else pop(now, formatNumber(e.amount), x, y, '#ffffff', 7);
        } else if (e.src === 'skill') {
          pop(now, formatNumber(e.amount), x, y, '#7af0ff', 10, 900);
        } else {
          pop(now, formatNumber(e.amount), x, y + 6, '#d8d0ff', 5.5);
          anim[e.src] = { ...anim[e.src], lunge: now + 150 };
        }
        flashUntil = now + 70;
        if (e.crit || e.src === 'skill') shakeUntil = now + 160;
      } else if (e.t === 'kill') {
        leaving.push({ id: e.id, kind: e.kind, t0: now, dir: Math.random() < 0.5 ? -1 : 1 });
        pop(now, `+${formatNumber(e.gold)}`, MID, FLOOR - 10, '#ffe066', 6.5, 900);
        if (e.kind !== 'normal') shakeUntil = now + 300;
      } else if (e.t === 'bossFail') {
        pop(now, '時間到！退回上一關', MID, 40, '#ff8a9a', 9, 1800, 0);
      } else if (e.t === 'firstClear') {
        pop(now, `首次擊破！流明石 +${e.lumen}`, MID, 46, '#9ae8ff', 8, 1800, 6);
      } else if (e.t === 'loot' && lastTreasure) {
        pop(now, LOOT_TEXT[e.kind](e), lastTreasure.x * W, lastTreasure.y * H, '#ffe066', 7, 1200);
      } else if (e.t === 'skill') {
        const i = state.team.indexOf(e.id);
        anim[e.id] = { ...anim[e.id], hop: now };
        if (i >= 0) pop(now, `${charById(e.id).text.skillName}！`, teamX(state, i) + 16, TEAM_Y - 4, '#ffffff', 6.5, 1000);
      } else if (e.t === 'fever' && e.on) {
        pop(now, '暴走！', MID, 56, '#ff6ab0', 12, 1000, 0);
      }
    }
    if (still) shakeUntil = 0;
  }

  function drawMonster(state, now, t, still) {
    const m = state.rt.monster;
    if (!m) return;
    const p = place(m.id, m.kind);
    const frame = Math.floor(now / 500) % 2 ? 'idle2' : 'idle1';
    g.globalAlpha = Math.min(1, (now - spawnAt) / 150);
    mist(g, p, t, false);
    const img = !still && now < flashUntil ? whiteOf(m.id, frame) : getFrame(m.id, frame);
    g.drawImage(img, p.x, p.y, p.w, p.h);
    glowEyes(g, m.id, p, still ? 0 : t);
    mist(g, p, t, true);
    let barY = p.top - 6;
    if (m.kind === 'elite') {
      g.drawImage(getFrame('crown'), MID - 16, p.top - 22, 32, 32);
      barY = p.top - 24;
    }
    g.globalAlpha = 1;
    const w = Math.min(48, p.w);
    const x = Math.round(MID - w / 2);
    const y = Math.max(2, barY);
    g.fillStyle = '#140c1c';
    g.fillRect(x - 1, y - 1, w + 2, 5);
    g.fillStyle = '#4a2030';
    g.fillRect(x, y, w, 3);
    g.fillStyle = '#ff5a7a';
    g.fillRect(x, y, Math.ceil(w * Math.max(0, m.hp / m.maxHp)), 3);
  }

  // 擊倒：霧散開，怪物變回原本的樣子往旁邊跳走
  function drawLeaving(now) {
    for (let i = leaving.length - 1; i >= 0; i--) {
      const L = leaving[i];
      const p = place(L.id, L.kind);
      const k = (now - L.t0) / 600;
      if (k >= 1) {
        leaving.splice(i, 1);
        continue;
      }
      g.fillStyle = `rgba(70, 36, 110, ${0.5 * (1 - k)})`;
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        disc(g, p.x + p.w / 2 + Math.cos(a) * p.w * (0.2 + k * 0.6), (p.top + FLOOR) / 2 + Math.sin(a) * p.w * (0.15 + k * 0.4), 3 + 4 * k);
      }
      g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      g.drawImage(getFrame(L.id), Math.round(p.x + L.dir * 70 * k), Math.round(p.y - Math.sin(k * Math.PI) * 18), p.w, p.h);
      g.globalAlpha = 1;
    }
  }

  function drawTeam(state, now, still) {
    const fever = state.rt.feverLeft > 0;
    state.team.forEach((id, i) => {
      const a = anim[id] ?? {};
      let frame = fever ? 'fever' : Math.floor((now + i * 170) / 500) % 2 ? 'idle2' : 'idle1';
      let dy = 0;
      if (a.lunge > now) {
        if (!fever) frame = 'attack';
        dy = -5;
      }
      if (a.hop && now - a.hop < 300) dy = -Math.round(8 * Math.sin(((now - a.hop) / 300) * Math.PI));
      g.drawImage(getFrame(id, frame), teamX(state, i), TEAM_Y + dy);
    });
  }

  function drawTexts(now) {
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
      ctx.font = `bold ${Math.round(t.size * s)}px ${FONT}`;
      const x = Math.min(W - 4, Math.max(4, t.x)) * s;
      const y = (t.y - t.rise * k) * s;
      ctx.lineWidth = Math.max(2, s * 1.2);
      ctx.strokeStyle = '#140c1c';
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
      pop(now, depth > 0 ? `${region.name}（深層）` : region.name, MID, 22, '#ffffff', 12, 1800, 0);
    }

    g.imageSmoothingEnabled = false;
    g.drawImage(scene(region, depth > 0), 0, 0);
    g.fillStyle = depth > 0 ? 'rgba(80, 44, 120, 0.3)' : 'rgba(80, 44, 120, 0.16)';
    for (let i = 0; i < 5; i++) disc(g, ((i * 47 + t * (5 + i * 2)) % (W + 60)) - 30, 64 + i * 9, 26, 3);

    drawLeaving(now);
    drawMonster(state, now, t, still);
    drawTeam(state, now, still);

    const tr = state.rt.treasure;
    if (tr) {
      lastTreasure = tr;
      const blink = !still && tr.left < 2 && Math.floor(now / 120) % 2;
      if (!blink) g.drawImage(getFrame(tr.kind), Math.round(tr.x * W - 8), Math.round(tr.y * H - 8 + (still ? 0 : Math.sin(now / 250) * 2)));
    }
    if (state.rt.feverLeft > 0) {
      g.fillStyle = 'rgba(255, 70, 150, 0.16)';
      g.fillRect(0, 0, W, H);
    }

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#140c1c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const shake = now < shakeUntil ? s : 0;
    ctx.drawImage(low, shake * (Math.random() < 0.5 ? -1 : 1), shake * (Math.random() < 0.5 ? -1 : 1), W * s, H * s);
    drawTexts(now);
  }

  // 點到寶物了嗎？範圍比圖大一點，手指比較好點
  function hitTreasure(state, clientX, clientY) {
    const tr = state.rt.treasure;
    if (!tr) return false;
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * W;
    const y = ((clientY - r.top) / r.height) * H;
    return Math.abs(x - tr.x * W) <= 14 && Math.abs(y - tr.y * H) <= 14;
  }

  return { draw, hitTreasure };
}
