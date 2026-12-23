// 大招的樣子：每個夥伴一招，一眼就看得出是誰放的。只管畫面；打到誰、多痛寫在 sim.js 的 ULTS
// 座標都是戰場的格子。at 是被打到的怪（身體中間），pals 是場上的夥伴（腳下）
import { relicIcon } from './relics.js?v=22061f2c';

const pics = new Map();
const pic = id => { if (!pics.has(id)) pics.set(id, relicIcon(id)); return pics.get(id); };

export function makeUlts(k) {
  const { ctx, add, oval, stroke, fill, ball, bits, cloud, jaws, lightning, vine, flame, play, flare, view } = k;
  const icon = (id, x, y, size = 32, turn = 0) => {
    const i = pic(id);
    if (!i.complete) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    if (turn) ctx.rotate(turn);
    ctx.drawImage(i, -size / 2, -size / 2, size, size);
    ctx.restore();
  };
  // 共用的動作 --------------------------------------------------------------
  const around = (c, n, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; return [c.x + Math.cos(a) * r, c.y - 8 + Math.sin(a) * r * c.flat, i]; });
  const drop = (c, id, { size = 34, spin = 0, gap = 45 } = {}) => c.at.slice(0, 12).forEach(([a, b], i) => { // 東西從天上掉在每一隻怪頭上
    add(260, t => icon(id, a + (1 - t) * 26, b - 190 * (1 - t * t), size, spin * (1 - t)), i * gap);
    add(360, t => { ctx.globalAlpha = 1 - t; bits(a, b, 46, 12, t, i % 2 ? '#ffffff' : c.color, 8); stroke(oval(a, b + 12, 38 * Math.sqrt(t), 0.45), c.color, 6 * (1 - t) + 1); }, 260 + i * gap);
  });
  const lift = (c, id, { size = 28, wait = 60 } = {}) => c.pals.forEach(([a, b], i) => add(1100, t => { // 每個夥伴頭上冒出一個
    ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3);
    stroke(oval(a, b, 30, 0.34), c.color, 4);
    icon(id, a, b - 74 - 26 * Math.sqrt(t), size);
  }, i * wait));
  const dome = (c, r = 34) => c.pals.forEach(([a, b], i) => add(1000, t => { // 罩住夥伴的圓頂
    const g = Math.min(1, t * 6);
    ctx.globalAlpha = Math.min(1, (1 - t) * 3) * 0.4;
    fill(oval(a, b - 34, r * g, 1.25), c.color);
    ctx.globalAlpha = Math.min(1, (1 - t) * 3);
    stroke(oval(a, b - 34, r * g, 1.25), '#ffffff', 3);
  }, i * 40));
  const sky = (n, dur, draw) => { for (let i = 0; i < n; i++) add(dur, t => { ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 4); draw(((i * 137) % 100) / 100 * view().w, 130 + ((i * 53) % 100) / 100 * 320, t, i); }, (i % 7) * 45); }; // 整個畫面
  const fires = (c, big = 0) => { for (const [a, b, i] of [...around(c, 6, c.R * 0.45), ...around(c, 12, c.R * 0.86)]) add(620, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 2.5); flame(t * 9 + i, i % 2 === 0, a, b + 8); }, big + i * 22); };
  const blasts = (c, hot = i => i % 2 === 0) => c.at.forEach(([a, b]) => add(480, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 2); for (let i = 0; i < 6; i++) flame(t * 9 + i, hot(i), a + Math.cos(i * 1.05) * 34 * t, b + 16 + Math.sin(i * 1.05) * 26 * t); }, 160));
  const waves = c => { play('splash', { rate: 0.65, big: 1.3 }); for (const wait of [0, 130, 260]) add(620, t => { // 一圈一圈往外推的浪
    ctx.globalAlpha = 1 - t * t;
    const r = c.R * (0.25 + 0.75 * Math.sqrt(t));
    stroke(oval(c.x, c.y - 8, r, c.flat), '#2f78c4', 13);
    stroke(oval(c.x, c.y - 10, r, c.flat), '#8fdcff', 6);
    for (const [a, b, i] of around(c, 16, r)) ball(a, b - 6 - Math.sin(t * 9 + i) * 4, 5.5 * (1 - t * 0.5), '#ffffff');
  }, wait); };
  const clawAt = (a, b, wait, s = 1) => add(420, t => {
    ctx.globalAlpha = 1 - t * t;
    for (const d of [-12, 0, 12]) {
      const p = new Path2D(`M${a - 20 * s} ${b + d - 20 * s}Q${a + 16 * s} ${b + d} ${a - 14 * s + 12 * t} ${b + d + 22 * s}`);
      stroke(p, '#e2873b', 7);
      stroke(p, '#fff6c4', 3.5);
    }
  }, wait);
  const sweep = (c, color, edge) => add(900, t => { // 一道從營地往外推的牆
    const X = view().w * (0.05 + t * 1.05);
    ctx.globalAlpha = 1 - t * t;
    for (let i = 0; i < 12; i++) {
      const Y = 150 + i * 27, d = Math.sin(i * 1.3 + t * 9) * 12;
      stroke(new Path2D(`M${X - 60 + d} ${Y}Q${X + d} ${Y - 18} ${X + 14 + d} ${Y + 12}`), color, 15);
      stroke(new Path2D(`M${X - 40 + d} ${Y - 3}Q${X + d} ${Y - 18} ${X + 12 + d} ${Y + 6}`), edge, 5);
    }
  });
  const howl = (c, color) => { for (const wait of [0, 140, 280]) add(520, t => { ctx.globalAlpha = 1 - t; for (const d of [-1, 1]) stroke(new Path2D(`M${c.x + d * (24 + 100 * t)} ${c.y - 66 - 30 * t}Q${c.x + d * (44 + 130 * t)} ${c.y - 40} ${c.x + d * (24 + 100 * t)} ${c.y - 14 + 30 * t}`), color, 9 * (1 - t) + 2); }, wait); };

  // 每個人的 ------------------------------------------------------------------
  const SHOW = {
    felis(c) { // 一隻一隻跳過去抓
      play('slash', { rate: 0.8, big: 1.2 });
      c.at.forEach(([a, b], i) => {
        add(200, t => { ctx.globalAlpha = 0.8 * (1 - t); stroke(new Path2D(`M${c.x} ${c.y - 40}Q${(c.x + a) / 2} ${Math.min(c.y, b) - 90} ${a} ${b}`), '#fff6c4', 4); }, i * 90);
        clawAt(a, b, 60 + i * 90);
      });
    },
    mycena(c) { play('sprout', { rate: 0.7, big: 1.2 }); for (const [a, b, i] of around(c, 10, c.R * 0.7)) add(700, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); ball(a, b - Math.sin(t * Math.PI) * 30, 6, i % 2 ? '#9be06a' : '#fff6dc'); }, i * 20); },
    picus(c) { play('clash', { rate: 0.8, big: 1.2 }); c.at.forEach(([a, b], i) => { add(240, t => { const r = -1.5 + 2 * t; stroke(new Path2D(`M${a + 34} ${b + 6}L${a + 34 - Math.cos(r) * 44} ${b + 6 + Math.sin(r) * 44}`), '#8a5a34', 6); ball(a + 34 - Math.cos(r) * 44, b + 6 + Math.sin(r) * 44, 12, '#d9a066'); }, i * 50); add(480, t => { ctx.globalAlpha = 1 - t; bits(a, b, 58, 14, t, i % 2 ? '#dfe6ff' : '#8a90a8', 10); }, 240 + i * 50); }); },
    liana(c) { play('vine', { rate: 0.7, big: 1.2 }); c.at.forEach(([a, b], i) => add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); for (const d of [-20, -7, 7, 20]) vine(a + d, b + 26, 50 * Math.min(1, t * 4), d > 0 ? 1 : -1); }, i * 60)); },
    cochlea(c) { play('place', { rate: 0.6, big: 1.2 }); dome({ ...c, color: '#d9a066' }, 40); lift(c, 'spare'); },
    luciola(c) { play('shine', { rate: 1.2, big: 1.2 }); flare('20, 40, 40', 0.5, 900); sky(34, 1500, (x, y, t, i) => { ball(x + Math.sin(t * 5 + i) * 14, y - t * 40, 7, 'rgba(200, 255, 120, .45)'); ball(x + Math.sin(t * 5 + i) * 14, y - t * 40, 3.5, '#f8ffc0'); }); },
    melissa(c) { play('shine', { rate: 1.5, big: 1.2 }); for (const [a, b, i] of around(c, 14, 34)) add(800, t => { const r = t * 6 + i; ball(a + Math.cos(r) * 60 * t, b - 46 - 70 * t + Math.sin(r) * 24, 6, '#8a4312'); ball(a + Math.cos(r) * 60 * t, b - 46 - 70 * t + Math.sin(r) * 24, 4.5, '#ffd34d'); }, i * 18); },
    sagitta(c) { play('slash', { rate: 0.6, big: 1.3 }); if (!c.at.length) return; const list = [[c.x, c.y - 50], ...[...c.at].sort((a, b) => a[0] - b[0])]; add(560, t => { ctx.globalAlpha = 1 - t * t; const p = new Path2D(); for (const [a, b] of list) p.lineTo(a, b); stroke(p, '#4a8a2a', 16 * (1 - t) + 2); stroke(p, '#f4ffd0', 6 * (1 - t) + 1); }); c.at.forEach(([a, b], i) => add(400, t => { ctx.globalAlpha = 1 - t; bits(a, b, 44, 10, t, '#c8f04a', 8); }, i * 30)); },
    turris(c) { play('clash', { rate: 0.6, big: 1.4 }); add(1000, t => { ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 3); for (const d of [-46, 0, 46]) { const h = 62 * Math.min(1, t * 6); ctx.fillStyle = '#3c4a3a'; ctx.fillRect(c.x + 26, c.y + d * 0.5 - h, 24, h + 4); ctx.fillStyle = '#a8c49a'; ctx.fillRect(c.x + 29, c.y + d * 0.5 - h + 3, 18, h - 2); ctx.fillStyle = '#dcecc8'; ctx.fillRect(c.x + 29, c.y + d * 0.5 - h + 3, 18, 5); } }); c.at.forEach(([a, b], i) => clawAt(a, b, 260 + i * 60, 1.5)); },
    opuntia(c) { play('sprout', { rate: 1.2, big: 1.2 }); lift(c, 'call'); for (const [a, b, i] of around(c, 12, 60)) add(700, t => { ctx.globalAlpha = 1 - t; const d = Math.sqrt(t) * 60; stroke(new Path2D(`M${a} ${b - 20}l${Math.cos(i * 0.52) * d} ${Math.sin(i * 0.52) * d * 0.6}`), i % 2 ? '#7cbc4a' : '#ff9fbe', 4); }); },
    lacerta(c) { play('pay', { rate: 0.8, big: 1.2 }); c.at.forEach(([a, b], i) => { for (const d of [-14, 0, 14]) add(560, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 4); const [p, q] = [c.x + (a + d - c.x) * t, c.y - 40 + (b + 18 - c.y + 40) * t - Math.sin(t * Math.PI) * 60]; ball(p, q, 6, '#b06a12'); ball(p, q, 4.5, '#ffd34d'); }, i * 40); }); },
    vulpina(c) { play('bump', { rate: 0.6, big: 1.2 }); const [a, b] = c.home; for (const i of [0, 1, 2]) add(1300, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); const X = a + 62 + i * 46, r = 19 * Math.min(1, t * 6); fill(oval(X, b, r + 4, 0.42), '#d9a868'); fill(oval(X, b, r, 0.42), '#2a1a28'); if (t < 0.3) bits(X, b - 8, 40, 8, t / 0.3, '#c08a54', 9); }, i * 130); },
    vipera(c) { play('spell', { rate: 0.5, big: 1.2 }); for (const [a, b, i] of [...around(c, 6, c.R * 0.35), ...around(c, 12, c.R * 0.8)]) add(1100, t => { ctx.globalAlpha = Math.min(1, t * 5, (1 - t) * 2) * 0.6; ball(a + Math.sin(t * 4 + i) * 10, b - 20 - t * 20, 22 + (i % 3) * 5, i % 2 ? '#6a9a2c' : '#a4d84a'); }, i * 20); },
    saltatrix(c) { play('spell', { rate: 0.6, big: 1.2 }); fires(c); blasts(c); }, // 一圈火，然後每一隻身上炸開
    fennec(c) { play('die', { rate: 0.9, big: 1.3 }); c.at.forEach(([a, b], i) => { add(300, t => { ball(c.x + (a - c.x) * t, c.y - 50 + (b - c.y + 50) * t - Math.sin(t * Math.PI) * 90, 10, '#2a2038'); }, i * 40); add(460, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 2); for (let n = 0; n < 9; n++) ball(a + Math.cos(n * 0.7) * 58 * Math.sqrt(t), b + Math.sin(n * 0.7) * 40 * Math.sqrt(t), 17 * (1 - t * 0.6), ['#ff8a3c', '#ffd34d', '#fff6c4'][n % 3]); }, 300 + i * 40); }); },
    aster(c) { play('pullSSR', { big: 1.4 }); flare('20, 16, 60', 0.55, 900); drop(c, 'star5', { size: 40, spin: 5, gap: 90 }); },
    scorpia(c) { play('bite', { rate: 0.7, big: 1.4 }); c.at.forEach(([a, b]) => { add(300, t => { const q = Math.min(1, t * 2); stroke(new Path2D(`M${c.x} ${c.y - 60}Q${(c.x + a) / 2} ${b - 170} ${c.x + (a - c.x) * q} ${c.y - 60 + (b - c.y + 60) * q}`), '#6a2743', 13); stroke(new Path2D(`M${c.x} ${c.y - 60}Q${(c.x + a) / 2} ${b - 170} ${c.x + (a - c.x) * q} ${c.y - 60 + (b - c.y + 60) * q}`), '#ffb347', 6); }); add(520, t => { ctx.globalAlpha = 1 - t; for (let i = 0; i < 8; i++) stroke(new Path2D(`M${a} ${b}l${Math.cos(i * 0.785) * 74 * Math.sqrt(t)} ${Math.sin(i * 0.785) * 74 * Math.sqrt(t)}`), i % 2 ? '#ffffff' : '#c23a55', 6 * (1 - t) + 1); }, 160); }); },
    signa(c) { play('levelUp', { big: 1.2 }); lift(c, 'aid', { size: 34 }); for (const [a, b, i] of around(c, 14, c.R * 0.8)) add(800, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); ball(a, b - 20 - t * 50, 5, i % 2 ? '#ff9fbe' : '#ffe27a'); }, i * 24); },
    sepia(c) { play('splash', { rate: 0.5, big: 1.2 }); for (const [a, b, i] of [...around(c, 5, c.R * 0.35), ...around(c, 10, c.R * 0.8)]) add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 2) * 0.85; ball(a, b - 16, 24 * Math.min(1, t * 5) + (i % 3) * 4, i % 2 ? '#2a1a48' : '#46307a'); }, i * 16); },
    pagura(c) { waves(c); c.at.forEach(([a, b], i) => add(500, t => { ctx.globalAlpha = 1 - t; for (let n = 0; n < 7; n++) ball(a + (n - 3) * 9, b - 50 + t * 70 + (n % 3) * 8, 5, n % 2 ? '#8fdcff' : '#ffffff'); }, 200 + i * 40)); },
    tetra(c) { play('splash', { rate: 1.3, big: 1.2 }); c.at.forEach(([a, b], i) => add(1100, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 4); const r = 34 * Math.min(1, t * 5); ctx.save(); ctx.globalAlpha *= 0.3; ball(a, b, r, '#8fdcff'); ctx.restore(); stroke(oval(a, b, r), '#dff6ff', 3); ball(a - r * 0.4, b - r * 0.45, r * 0.18, '#ffffff'); }, i * 40)); },
    cyanea(c) { play('heal', { rate: 0.8, big: 1.2 }); lift({ ...c, color: '#8df09a' }, 'mend', { size: 34 }); },
    lamna(c) { waves(c); add(520, t => jaws(c.x, c.y - 40, 70, t)); },
    pelagos(c) { play('pelagos', { big: 1.4 }); for (const [a, b, i] of [...around(c, 5, c.R * 0.4), ...around(c, 9, c.R * 0.85)]) add(1200, t => { ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3); const X = a + Math.sin(t * 5 + i) * 10, Y = b - 14 - t * 46; ball(X, Y, 5.5, '#1b3a78'); ball(X, Y, 4, '#c8f0ff'); stroke(new Path2D(`M${X + 4} ${Y}v-18l9 5`), '#c8f0ff', 3); }, i * 40); },
    chelonia(c) { play('clash', { rate: 0.7, big: 1.2 }); dome({ ...c, color: '#5cc8a0' }, 38); },
    marea(c) { play('splash', { rate: 0.5, big: 1.5 }); sweep(c, '#3f8fd0', '#dff6ff'); },
    agna(c) { play('shine', { rate: 0.7, big: 1.2 }); flare('24, 22, 70', 0.6, 900); lift({ ...c, color: '#cfe0ff' }, 'nightlight', { size: 34, wait: 0 }); }, // 天黑下來，每個夥伴頭上一盞燈
    tintinna(c) { play('gem', { rate: 1.4, big: 1.2 }); howl(c, '#ffe27a'); c.pals.forEach(([a, b], i) => add(1000, t => { ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3); for (const d of [-1, 1]) { const X = a + d * 20 + Math.sin(t * 8 + d) * 4, Y = b - 60 - t * 34; ball(X, Y, 5, '#6a4408'); ball(X, Y, 3.6, '#ffe27a'); stroke(new Path2D(`M${X + 3.5} ${Y}v-15`), '#ffe27a', 2.5); } }, i * 50)); },
    nebula(c) { play('rain', { rate: 0.8, big: 1.4 }); flare('50, 60, 100', 0.4, 900); sky(70, 700, (x, y, t) => stroke(new Path2D(`M${x - t * 20} ${y - 90 + t * 150}l-4 17`), '#9fd8ff', 2.6)); },
    grus(c) { play('flip', { rate: 1.2, big: 1.2 }); c.pals.forEach(([a, b], i) => add(520, t => { const [X, Y] = [c.x + (a - c.x) * t, c.y - 60 + (b - 46 - c.y + 60) * t - Math.sin(t * Math.PI) * 60], d = a < c.x ? -1 : 1; const p = new Path2D(`M${X + 15 * d} ${Y}l${-28 * d} -9l${8 * d} 9l${-8 * d} 8Z`); stroke(p, '#5f69ac', 3); fill(p, '#ffffff'); }, i * 60)); },
    volta(c) { play('kanaf', { rate: 0.7, big: 1.2 }); flare('14, 10, 40', 0.7, 700); c.at.slice(0, 12).forEach(([a, b], i) => k.later(() => lightning(a, b), 120 + i * 45)); }, // 燈全滅，每一隻劈一下
    ursa(c) { play('bump', { rate: 0.5, big: 1.4 }); for (const wait of [0, 160, 320]) add(480, t => { ctx.globalAlpha = 1 - t; stroke(oval(c.x, c.y - 8, c.R * Math.sqrt(t), c.flat), '#ffe27a', 13 * (1 - t) + 2); }, wait); lift(c, 'drum', { size: 32 }); },
    kanaf(c) { play('kanaf', { rate: 0.6, big: 1.5 }); flare('255, 255, 230', 0.4, 400); c.at.slice(0, 14).forEach(([a, b], i) => { k.later(() => lightning(a, b), 60 + i * 60); add(420, t => { ctx.globalAlpha = 1 - t; stroke(oval(a, b + 18, 44 * Math.sqrt(t), 0.4), '#fff27a', 6); }, 60 + i * 60); }); },
    ovis(c) { play('soft', { rate: 0.7, big: 1.2 }); c.pals.forEach(([a, b], i) => add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 4); const Y = b - 130 + 86 * Math.min(1, t * 2.4); cloud(a - 11, Y, 1.1); cloud(a + 11, Y + 3, 1.1); }, i * 60)); },
    endana(c) { play('spell', { rate: 1.3, big: 1.3 }); add(1100, t => { ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3); for (const [r, d] of [[58, 1], [38, -1]]) { stroke(oval(c.x, c.y - 4, r, 0.42), '#c8d8ff', 3); for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 3 * d; ctx.fillStyle = i % 2 ? '#fff6dc' : '#8fb4ff'; ctx.fillRect(Math.round(c.x + Math.cos(a) * r) - 4, Math.round(c.y - 4 + Math.sin(a) * r * 0.42) - 9, 8, 13); } } ball(c.x, c.y - 96, 15 * Math.min(1, t * 4), '#e8f0ff'); }); },
    orthra(c) { play('roar', { rate: 1.5, big: 1.2 }); howl(c, '#ff8a5c'); },
    lychnis(c) { play('shine', { rate: 0.8, big: 1.2 }); flare('40, 10, 40', 0.5, 900); c.at.forEach(([a, b], i) => add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 4); const Y = b - 150 + 120 * Math.min(1, t * 1.6); ctx.fillStyle = '#5a1c14'; ctx.fillRect(a - 9, Y - 11, 18, 23); ctx.fillStyle = '#ff9a4a'; ctx.fillRect(a - 7, Y - 9, 14, 19); ctx.fillStyle = '#fff0b0'; ctx.fillRect(a - 3, Y - 5, 6, 11); }, i * 60)); blasts(c); },
    cerbera(c) { play('clash', { rate: 0.5, big: 1.4 }); add(1000, t => { ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 3); const h = 84 * Math.min(1, t * 5); for (const d of [-40, 26]) { ctx.fillStyle = '#2c1a34'; ctx.fillRect(c.x + d, c.y - h, 16, h + 4); ctx.fillStyle = '#a07c94'; ctx.fillRect(c.x + d + 3, c.y - h + 3, 10, h - 2); } for (let i = 0; i < 4; i++) stroke(new Path2D(`M${c.x - 18 + i * 12} ${c.y - h + 8}v${h - 6}`), '#6a4a6a', 4); flame(t * 9, true, c.x - 32, c.y - h); flame(t * 9 + 1, true, c.x + 34, c.y - h); }); },
    asphodel(c) { play('heal', { rate: 0.6, big: 1.3 }); for (const [a, b, i] of [...around(c, 7, c.R * 0.4), ...around(c, 13, c.R * 0.85)]) add(1100, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); const g = Math.min(1, t * 4); for (let n = 0; n < 5; n++) ball(a + Math.cos(n * 1.257) * 6 * g, b - 12 + Math.sin(n * 1.257) * 6 * g, 4 * g, '#f4ecff'); ball(a, b - 12, 3 * g, '#ffd86a'); }, i * 30); },
    barona(c) { play('slash', { rate: 0.6, big: 1.4 }); c.at.forEach(([a, b]) => { add(560, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); icon('duel', a, b - 60 + 50 * Math.min(1, t * 3), 60); }); add(500, t => { ctx.globalAlpha = 1 - t; for (const d of [-1, 1]) stroke(new Path2D(`M${a - 60 * d} ${b - 46}L${a + 60 * d} ${b + 46}`), d > 0 ? '#ff6a8a' : '#ffffff', 12 * (1 - t) + 1); }, 190); }); },
    cindra(c) { play('spell', { rate: 0.7, big: 1.2 }); c.pals.forEach(([a, b], i) => add(1000, t => { ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3); for (let n = 0; n < 6; n++) flame(t * 9 + n, n % 2 === 0, a + Math.cos(n * 1.05 + t * 4) * 27, b + 5 + Math.sin(n * 1.05 + t * 4) * 9); }, i * 50)); },
    domina(c) { play('roar', { rate: 0.7, big: 1.5 }); flare('80, 6, 40', 0.55, 900); add(1100, t => { ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3); const h = 96 * Math.min(1, t * 4); fill(oval(c.x + 58, c.y - h * 0.5, 34 * Math.min(1, t * 4), 1.5), '#3a0a24'); stroke(oval(c.x + 58, c.y - h * 0.5, 34 * Math.min(1, t * 4), 1.5), '#ff5a8c', 6); }); blasts(c, () => true); },
    charon(c) { play('splash', { rate: 0.4, big: 1.4 }); c.at.forEach(([a, b], i) => add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); const X = a + 260 * t * t, Y = b + 20; const p = new Path2D(`M${X - 34} ${Y - 8}Q${X} ${Y + 20} ${X + 36} ${Y - 12}L${X + 26} ${Y + 8}Q${X} ${Y + 16} ${X - 24} ${Y + 8}Z`); stroke(p, '#22123a', 5); fill(p, '#8a5a6a'); ball(X + 34, Y - 24, 7, '#9af0d4'); }, i * 70)); },
    // 旁通（天賦）換成地區的大招
    nemora(c) { play('sprout', { rate: 0.7, big: 1.2 }); for (const [a, b, i] of [...around(c, 7, c.R * 0.5), ...around(c, 11, c.R * 0.88)]) add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); vine(a, b + 6, 52 * Math.min(1, t * 4), i % 2 ? 1 : -1); }, i * 18); },
    serusha(c) { // 頭上升起一顆太陽
      play('spell', { rate: 0.6, big: 1.2 });
      add(900, t => {
        const r = 26 * Math.min(1, t * 5);
        ctx.globalAlpha = Math.min(1, (1 - t) * 3);
        for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t * 1.4; stroke(new Path2D(`M${c.x + Math.cos(a) * (r + 6)} ${c.y - 118 + Math.sin(a) * (r + 6)}L${c.x + Math.cos(a) * (r + 20)} ${c.y - 118 + Math.sin(a) * (r + 20)}`), '#ffb347', 5); }
        ball(c.x, c.y - 118, r + 3, '#c2541c');
        ball(c.x, c.y - 118, r, '#ffd34d');
        ball(c.x - 6, c.y - 124, r * 0.45, '#fff6c4');
      });
      fires(c, 90);
    },
    bythos: waves,
    shamayim(c) { play('kanaf', { rate: 0.8, big: 1.2 }); for (const [a, b, i] of [...around(c, 3, c.R * 0.3), ...around(c, 6, c.R * 0.8)]) { add(800, t => { ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 3) * 0.95; ball(a - 15, b - 86, 13, '#4a4f86'); ball(a + 15, b - 86, 13, '#4a4f86'); ball(a, b - 92, 17, '#6a72b4'); }); if (i % 2) k.later(() => lightning(a, b), 140 + i * 60); } },
    tartaro(c) { play('spell', { rate: 0.5, big: 1.3 }); flare('80, 6, 40', 0.4, 700); fires(c); blasts(c, () => true); },
  };
  return { show: (id, c) => SHOW[id](c), icon, ids: Object.keys(SHOW) };
}
