// 大招的樣子：每個夥伴一招，一眼就看得出是誰放的。只管畫面；打到誰、多痛寫在 sim.js 的 ULTS
// 座標都是戰場的格子。at 是被打到的怪（身體中間），pals 是場上的夥伴（腳下）
import { relicIcon } from './relics.js?v=ec33bfd1';

const pics = new Map();
const pic = id => { if (!pics.has(id)) pics.set(id, relicIcon(id)); return pics.get(id); };

export function makeUlts(k) {
  const { ctx, add, oval, stroke, fill, ball, bits, cloud, jaws, lightning, vine, flame, play, flare, view, label, drawHero, over, calm } = k;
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
    resona(c) { // 橘色一圈把火引爆，藍色一圈把濕的怪圈住
      play('shine', { rate: 0.7, big: 1.3 });
      [['#ff8a3c', 0], ['#5ab4f4', 130]].forEach(([color, wait]) => add(560, t => { ctx.globalAlpha = 1 - t; stroke(oval(c.x, c.y - 8, c.R * Math.sqrt(t), c.flat), color, 13 * (1 - t) + 3); }, wait));
      const on = key => ({ ...c, at: c.at.filter((_, i) => c.foes[i][key]) });
      if (on('burn').at.length) { blasts(on('burn')); k.later(() => play('die', { rate: 1.3 }), 160); }
      on('wet').at.forEach(([a, b], i) => add(1000, t => {
        ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3);
        for (const [y, r, color] of [[20, 30, '#2f78c4'], [2, 27, '#5ab4f4'], [-16, 21, '#e4f8ff']]) stroke(oval(a, b + y, r + Math.sin(t * 9 + y) * 2, 0.34), color, 5);
        for (let n = 0; n < 5; n++) ball(a + Math.cos(t * 7 + n * 1.257) * 32, b + Math.sin(t * 7 + n * 1.257) * 12, 4, n % 2 ? '#ffffff' : '#8fdcff');
      }, 220 + i * 30));
    },
    charon(c) { play('splash', { rate: 0.4, big: 1.4 }); c.at.forEach(([a, b], i) => add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); const X = a + 260 * t * t, Y = b + 20; const p = new Path2D(`M${X - 34} ${Y - 8}Q${X} ${Y + 20} ${X + 36} ${Y - 12}L${X + 26} ${Y + 8}Q${X} ${Y + 16} ${X - 24} ${Y + 8}Z`); stroke(p, '#22123a', 5); fill(p, '#8a5a6a'); ball(X + 34, Y - 24, 7, '#9af0d4'); }, i * 70)); },
    dulcia(c) { // 一整棟糖果屋掉在怪頭上，旁邊下起糖果
      play('pop', { rate: 0.6, vol: 1.6 });
      flare('255, 176, 212', 0.45, 800);
      sky(52, 1200, (x, y, t, i) => { ctx.save(); ctx.translate(x + Math.sin(t * 6 + i) * 9, y - 80 + t * 130); ctx.rotate(t * 5 + i); ctx.fillStyle = ['#ff8cba', '#8ee6c8', '#ffe27a', '#ffffff'][i % 4]; ctx.fillRect(-3, -7, 6, 14); ctx.restore(); });
      const n = Math.max(1, c.at.length), [X, Y] = [c.at.reduce((m, p) => m + p[0], 0) / n || c.x, c.at.reduce((m, p) => m + p[1], 0) / n + 30 || c.y];
      add(1350, t => {
        const land = Math.min(1, t * 5), k = t < 0.2 ? 0 : Math.sin(Math.min(1, (t - 0.2) * 5) * Math.PI) * 0.16; // 落地時壓扁一下
        ctx.globalAlpha = Math.min(1, (1 - t) * 4);
        fill(oval(X, Y, 86 * land, 0.24), 'rgba(16, 10, 34, .35)');
        ctx.save();
        ctx.translate(X, Y - 230 * (1 - land * land));
        ctx.scale(1 + k, 1 - k);
        const wall = new Path2D('M-54 0V-62H54V0Z'), roof = new Path2D('M-74 -56L0 -128L74 -56Z'), door = new Path2D('M-15 0V-26Q0 -46 15 -26V0Z');
        stroke(wall, '#6e3418', 7);
        fill(wall, '#e09a58');
        stroke(roof, '#7c2450', 8);
        fill(roof, '#ff8cba');
        stroke(new Path2D('M-70 -56Q-60 -38 -48 -56Q-38 -34 -24 -56Q-12 -38 0 -56Q12 -34 24 -56Q36 -38 48 -56Q60 -36 70 -56'), '#fff4fa', 8); // 糖霜
        stroke(door, '#6e3418', 6);
        fill(door, '#7c4a24');
        for (const [a, b, color] of [[-34, -70, '#8ee6c8'], [0, -76, '#ffe27a'], [34, -70, '#8ed0ff'], [-16, -96, '#fff4fa'], [16, -96, '#8ee6c8']]) { ball(a, b, 8, '#7c2450'); ball(a, b, 5.5, color); }
        for (const d of [-1, 1]) {
          stroke(new Path2D(`M${d * 62} 2V-52`), '#7c2450', 15); // 拐杖糖柱子
          stroke(new Path2D(`M${d * 62} 0V-50`), '#ffffff', 10);
          for (const b of [-6, -24, -42]) stroke(new Path2D(`M${d * 62 - 5} ${b}l10 -8`), '#ff4f7c', 5);
          ball(d * 34, -30, 9, '#6e3418');
          ball(d * 34, -30, 6.5, '#fff2a8');
        }
        ball(0, -132, 12, '#7c2450');
        ball(0, -132, 9, '#ff4f7c');
        ctx.restore();
      });
      add(420, t => { ctx.globalAlpha = 1 - t; bits(X, Y - 8, 130, 22, t, '#ffd8ec', 11); stroke(oval(X, Y, 130 * Math.sqrt(t), 0.36), '#ff8cba', 9 * (1 - t) + 1); }, 270);
    },
    moira(c) { // 一把大剪刀合起來，喀嚓
      play('slash', { rate: 0.5, big: 1.5 });
      const [X, Y] = [view().w * 0.3, 300], L = view().w * 0.52;
      add(1050, t => {
        const gap = 0.42 * (1 - Math.min(1, t * 2.4) ** 2) + 0.015;
        ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 3);
        for (const d of [-1, 1]) {
          ctx.save();
          ctx.translate(X, Y);
          ctx.rotate(d * gap);
          const blade = new Path2D(`M-18 ${-13 * d}L${L * 0.7} ${-9 * d}L${L} 0L-18 ${7 * d}Z`), arm = new Path2D(`M-12 0L-96 ${-24 * d}`);
          stroke(blade, '#3a2038', 7);
          fill(blade, d > 0 ? '#eef2fa' : '#b8c0d8');
          stroke(arm, '#4a0c22', 18);
          stroke(arm, '#d0405c', 11);
          for (const [color, w] of [['#4a0c22', 19], ['#d0405c', 12]]) stroke(oval(-132, -34 * d, 34, 0.72), color, w);
          ctx.restore();
        }
        ball(X, Y, 10, '#3a2038');
        ball(X, Y, 6, '#ffd34d');
      });
      c.at.forEach(([a, b]) => add(560, t => { ctx.globalAlpha = 1 - t; for (const d of [-1, 1]) stroke(new Path2D(`M${a} ${b}q${d * 22} ${-34 * (1 - t)} ${d * (30 + 34 * t)} ${50 * t}`), d > 0 ? '#ff5a78' : '#ffb8c8', 5); }, 420));
    },
    aquila(c) { // 一隻大鷹飛過整個戰場
      play('flip', { rate: 0.5, big: 1.6 });
      lift(c, 'aim', { size: 36 });
      add(1500, t => {
        const X = -170 + (view().w + 340) * t, Y = 290 - Math.sin(t * Math.PI) * 60, w = 1 - Math.max(0, Math.sin(t * 19)) * 0.22; // w：拍翅膀時翅膀看起來變短
        ctx.globalAlpha = 0.28;
        fill(oval(X - 20, Y + 96, 150, 0.5), '#10081c');
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(X, Y);
        const put = (d, color, line = 7) => { const p = new Path2D(d); if (line) stroke(p, '#2e1a10', line); fill(p, color); };
        put('M-56 -12Q-92 -34 -122 -30L-112 -14L-126 -8L-114 0L-126 8L-112 14L-122 30Q-92 34 -56 12Z', '#fff6e4'); // 尾巴
        for (const d of [-1, 1]) {
          ctx.save();
          ctx.scale(1, d * w);
          // 前緣往前彎，翅膀尖五根羽毛分開，後緣一片一片
          put('M46 6Q64 58 44 104Q38 138 8 178Q16 146 8 134Q-2 166 -22 180Q-10 148 -14 132Q-30 158 -46 164Q-30 136 -32 118Q-50 138 -62 138Q-46 112 -46 96Q-60 104 -68 98Q-56 78 -58 60Q-64 36 -44 8Z', '#6e4222');
          put('M42 8Q56 54 38 96Q30 118 10 122Q-4 96 -26 88Q-38 60 -44 10Z', '#a8703c', 0);
          put('M40 8Q50 44 36 74Q10 60 -10 62Q-30 40 -36 8Z', '#d8a464', 0);
          ctx.restore();
        }
        put('M62 -15Q80 0 62 15Q0 26 -62 10Q-70 0 -62 -10Q0 -26 62 -15Z', '#8a5430');
        put('M58 -15Q72 -22 88 -13Q100 0 88 13Q72 22 58 15L48 8L54 0L48 -8Z', '#ffffff'); // 白頭
        put('M94 -8Q116 -4 112 7Q104 5 94 8Z', '#ffc23c', 6);
        for (const d of [-1, 1]) ball(82, d * 9, 3, '#2a1420');
        ctx.restore();
      });
    },
    umbra(c) { // 每隻怪腳下的影子站起來，反過來咬牠
      play('ink', { rate: 0.5, big: 1.5 });
      flare('30, 12, 60', 0.6, 1000);
      c.at.slice(0, 16).forEach(([a, b], i) => {
        const o = c.foes[i], y = b + (o.boss ? 62 : 24);
        add(1000, t => { // 影子先攤開，再一口氣站起來，往前撲一下
          const up = Math.max(0, Math.min(1, t * 5 - 0.4)), bite = t > 0.36 && t < 0.62 ? Math.sin((t - 0.36) / 0.26 * Math.PI) : 0;
          ctx.globalAlpha = Math.min(1, (1 - t) * 3) * 0.88;
          fill(oval(a, y, (o.boss ? 90 : 42) * Math.min(1, t * 6), 0.3), '#1a0f30');
          if (up > 0) k.shade(o, a + 22 * (1 - bite * 1.4), y, up);
        }, i * 40);
        add(440, t => jaws(a, b, o.boss ? 62 : 32, t), 340 + i * 40);
      });
    },
    sirocco(c) { // 一道龍捲風，全場的沙子往她那邊吹
      play('rain', { rate: 0.5, big: 1.4 });
      flare('190, 140, 70', 0.45, 900);
      add(1500, t => {
        ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 3) * 0.92;
        for (let i = 0; i < 10; i++) for (const [color, w] of [['#8a5a2c', 13], [i % 2 ? '#ffe6b0' : '#e8b864', 7]]) stroke(oval(c.x + 40 + Math.sin(t * 14 + i * 0.8) * (5 + i), c.y - i * 16, 14 + i * 8, 0.3), color, w);
      });
      sky(60, 800, (x, y, t, i) => stroke(new Path2D(`M${x + (c.x - x) * t * t} ${y + (c.y - 40 - y) * t * t}h${22 + (i % 3) * 8}`), i % 2 ? '#ffe6b0' : '#e8b864', 3.4));
    },
    ultima(c) { // 天上一口大鐘，敲三下
      play('clash', { rate: 0.3, big: 1.8 });
      flare('8, 44, 54', 0.6, 1100);
      const X = view().w / 2;
      add(1500, t => {
        ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 3);
        ctx.save();
        ctx.translate(X, 96);
        ctx.rotate(Math.sin(t * 12) * 0.3 * (1 - t));
        const tongue = Math.sin(t * 12 - 0.9) * 26, p = new Path2D('M-20 0Q-24 -18 0 -20Q24 -18 20 0Q56 26 60 110L82 142H-82L-60 110Q-56 26 -20 0Z');
        ball(tongue, 152, 19, '#5a3a14');
        ball(tongue, 152, 15, '#d09c4c');
        stroke(p, '#123c3c', 10);
        fill(p, '#5aa894');
        stroke(new Path2D('M-60 114H60'), '#d09c4c', 10);
        stroke(new Path2D('M-32 26Q-44 56 -46 96'), '#c0f0dc', 8);
        ctx.restore();
      });
      for (const wait of [0, 260, 520]) add(900, t => { ctx.globalAlpha = 1 - t; stroke(oval(X, 230, view().w * 0.75 * Math.sqrt(t), 0.5), wait === 260 ? '#ffe27a' : '#9af0d4', 14 * (1 - t) + 2); }, wait);
    },
    mimis(c) { // 先亮一面鏡子、碎開，接著才是照出來的那一招
      play('gem', { rate: 0.6, big: 1.4 });
      add(760, t => {
        const r = 46 * Math.min(1, t * 6), at = oval(c.x, c.y - 46, r, 1.35);
        ctx.globalAlpha = Math.min(1, (1 - t) * 3) * 0.55;
        fill(at, '#dff4ff');
        ctx.globalAlpha = Math.min(1, (1 - t) * 3);
        stroke(at, '#7a4c1c', 11);
        stroke(at, '#ffd98a', 6);
        for (const d of [0, 14]) stroke(new Path2D(`M${c.x - 20 + d} ${c.y - 28 + d}L${c.x + 2 + d} ${c.y - 74 + d}`), '#ffffff', 5);
      });
      for (const [, , i] of around(c, 14, 1)) add(700, t => {
        const n = i * 0.449, [a, b] = [c.x + Math.cos(n) * (40 + 80 * t), c.y - 46 + Math.sin(n) * (54 + 60 * t) + 40 * t * t], p = new Path2D(`M${a} ${b - 9}l6 9l-6 9l-6 -9Z`);
        ctx.globalAlpha = Math.min(1, (1 - t) * 2);
        stroke(p, '#5a6a9a', 3);
        fill(p, ['#ffd8ec', '#fff4b8', '#c8f4d8', '#c8e8ff'][i % 4]);
      }, 260);
    },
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
  // 盟約絕技 ----------------------------------------------------------------
  // 亮相：全場變暗停住，一條斜的色帶掃過去，出力的人一個一個滑進來，右邊是絕技的名字。wait 毫秒之後才輪到大場面
  function meet(id, c) {
    const { w } = view(), Y = 250, high = 74;
    play('pullSSR', { rate: 1.1 });
    add(c.wait + 180, t => {
      const p = calm ? 0.9 : (t * (c.wait + 180)) / c.wait, open = Math.min(1, p * 7), end = Math.max(0, (p - 0.96) * 6), edge = -90 + (w + 200) * open;
      const slab = (top, foot) => new Path2D(`M-90 ${top}L${edge + 44} ${top}L${edge} ${foot}L-90 ${foot}Z`);
      ctx.globalAlpha = 0.62 * Math.min(1, p * 9) * (1 - Math.min(1, end));
      ctx.fillStyle = '#120820';
      ctx.fillRect(0, -20, w, 600);
      ctx.globalAlpha = 1 - Math.min(1, end);
      fill(slab(Y - high - 9, Y + high + 9), '#fff6dc');
      fill(slab(Y - high, Y + high), '#1c1030');
      ctx.globalAlpha *= 0.62;
      fill(slab(Y - high, Y + high), c.color);
      ctx.globalAlpha = (1 - Math.min(1, end)) * 0.5;
      for (let i = 0; i < 16; i++) { // 往後飛的線
        const x = w - ((p * 1900 + i * 173) % (w + 260)), y = Y - high + 8 + ((i * 47) % (high * 2 - 16));
        if (x < edge - 60) stroke(new Path2D(`M${x} ${y}h${70 + (i % 4) * 34}`), i % 3 ? '#ffffff' : '#ffe27a', i % 3 ? 2 : 4);
      }
      ctx.globalAlpha = 1 - Math.min(1, end);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, Y + high);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      c.who.forEach((who, i) => {
        const come = 1 - Math.max(0, 1 - Math.max(0, p * 6 - 0.5 - i * 0.55)) ** 3;
        ctx.save();
        ctx.translate(Math.round(w * (0.6 / (c.who.length + 0.2)) * (i + 0.72) - (1 - come) * w * 0.8), Y + high + 52);
        ctx.scale(2, 2);
        drawHero(ctx, { id: who, name: 'skill', t: 0.2 + p * 0.5, x: 0, y: 0, flash: 0 });
        ctx.restore();
      });
      ctx.restore();
      if (p > 0.12) icon(id, w * 0.79, Y - 40, 56);
      if (p > 0.12) over(() => {
        const big = p < 0.24 ? 1 + (0.24 - p) * 7 : 1;
        label(c.name, w * 0.79, Y + 40, '#ffffff', 54 * big, '#22123a');
        label(`${c.home}・全隊絕技`, w * 0.79, Y + 64, '#ffe9b8', 15);
      });
    });
  }
  const dim = (color, a, dur, wait) => add(dur, t => { ctx.globalAlpha = a * Math.min(1, t * 8, (1 - t) * 4); ctx.fillStyle = color; ctx.fillRect(0, -20, view().w, 600); }, wait, true); // 地板和背景染色，人和怪不變
  const ART = {
    nemora(c, go) { // 大樹海：巨大的藤從地上整片長出來，每一隻怪都被捲住，血變成綠光飛回夥伴身上
      k.later(() => play('sprout', { rate: 0.55, big: 1.8 }), go);
      dim('#0c3a1c', 0.6, 1500, go);
      c.road.forEach(([x, y], i) => add(1250, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 4); const h = 92 * Math.min(1, t * 5) * (0.8 + (i % 3) * 0.2); vine(x - 14, y + 16, h, i % 2 ? 1 : -1); vine(x + 16, y + 22, h * 0.8, i % 2 ? -1 : 1); }, go + (i % 9) * 34));
      c.at.forEach(([a, b], i) => {
        add(1300, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 4); const g = Math.min(1, t * 6); for (const d of [-1, 1]) { ctx.save(); ctx.translate(a + d * 17, b + 40); ctx.scale(1.7, 1.7); vine(0, 0, 58 * g, -d); ctx.restore(); } }, go + 60 + i * 18);
        const [x, y] = c.pals[i % Math.max(1, c.pals.length)] ?? [a, b];
        for (let j = 0; j < 4; j++) add(620, t => { const e = t * t * (3 - 2 * t); ctx.globalAlpha = Math.min(1, (1 - t) * 5); const [px, py] = [a + (x - a) * e, b + (y - 40 - b) * e - Math.sin(t * Math.PI) * (50 + j * 16)]; ball(px, py, 8, '#2f7a35'); ball(px, py, 5.5, '#c9ff9a'); }, go + 380 + i * 24 + j * 70);
      });
      k.later(() => sky(26, 1300, (x, y, t, i) => fill(oval(x + Math.sin(t * 7 + i) * 26, y - 90 + t * 260, 8, 0.45), i % 2 ? '#8fe06a' : '#4fae48')), go);
    },
    serusha(c, go) { // 大烈日：太陽整顆壓下來，之後幾秒縮小掛在天上烤
      k.later(() => play('spell', { rate: 0.42, big: 1.8 }), go);
      dim('#ff7a1a', 0.4, 1400, go);
      add(go + c.sec, t => {
        const s = (t * (go + c.sec) - go) / 1000; // 停完之後過了幾秒
        if (s < 0) return;
        const e = Math.max(0, Math.min(1, (s - 0.9) * 2)) ** 2, x = view().w * (0.56 + 0.18 * e), y = 130 - 76 * e, r = (84 - 52 * e) * (1 + Math.max(0, 0.5 - s) * 1.1) * Math.min(1, s * 2.4);
        ctx.globalAlpha = Math.min(1, (1 - t) * 9);
        for (let i = 0; i < 18; i++) { const a = i * 0.349 + s * 0.5, R = r * (1.16 + (i % 2) * 0.18 + Math.sin(s * 6 + i) * 0.06); stroke(new Path2D(`M${x + Math.cos(a) * r * 1.08} ${y + Math.sin(a) * r * 1.08}L${x + Math.cos(a) * R} ${y + Math.sin(a) * R}`), i % 2 ? '#ffd34d' : '#ff8a2a', r * 0.1); }
        ball(x, y, r + 5, '#b2421a');
        ball(x, y, r, '#ffb02e');
        ball(x - r * 0.08, y - r * 0.08, r * 0.8, '#ffdc5c');
        ball(x - r * 0.24, y - r * 0.26, r * 0.42, '#fffbe0');
      });
      c.road.forEach(([x, y], i) => add(900, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 2.4); for (const d of [-16, 14]) flame(t * 9 + i, i % 2 === 0, x + d, y + 8 - Math.abs(d) * 0.3); }, go + 200 + (i % 11) * 30));
      k.later(() => blasts(c, () => false), go);
    },
    bythos(c, go) { // 大漲潮：一整面海嘯從營地推過整個戰場
      const { w } = view();
      k.later(() => play('splash', { rate: 0.45, big: 2 }), go - 120);
      dim('#0c3a7a', 0.5, 1500, go);
      for (const d of [2, 1, 0]) add(1250, t => {
        const X = -190 + (w + 420) * t ** 0.72 - d * 96, top = 96 + d * 26, bob = Math.sin(t * 16 + d) * 7;
        ctx.globalAlpha = Math.min(1, (1 - t) * 5) * (d ? 0.8 : 1);
        const body = new Path2D(`M${X - 900} 560V${top + 70}Q${X - 210} ${top + 26 + bob} ${X - 66} ${top + bob}Q${X + 58} ${top - 26 + bob} ${X + 84} ${top + 66}Q${X + 34} ${top + 26} ${X + 4} ${top + 96}Q${X - 26} ${top + 250} ${X + 52} 560Z`);
        fill(body, ['#3f8fd8', '#2f74c4', '#1f559c'][d]);
        stroke(body, ['#bfeaff', '#7cc4f4', '#4a90d8'][d], 6);
        if (d) return;
        for (let i = 0; i < 7; i++) stroke(new Path2D(`M${X - 30 - i * 74} ${top + 60 + (i % 3) * 22}Q${X - 90 - i * 74} ${top + 210} ${X - 26 - i * 74} 540`), i % 2 ? '#5fb0ee' : '#8fdcff', 5);
        for (let i = 0; i < 22; i++) ball(X + 74 - i * 17 + Math.sin(t * 22 + i * 2) * 7, top + 34 + bob - Math.min(40, (i - 2) * 9) + (i % 3) * 9, 13 - (i % 4) * 2.4, '#ffffff');
        for (let i = 0; i < 12; i++) ball(X + 46 + (i % 4) * 11, 190 + i * 31, 9 - (i % 3) * 2, '#eafaff');
      }, go + d * 40);
      c.at.forEach(([a, b], i) => add(520, t => { ctx.globalAlpha = 1 - t; for (let j = 0; j < 9; j++) ball(a + Math.cos(j * 0.7) * 58 * t, b + Math.sin(j * 0.7) * 34 * t - 40 * t, 8 * (1 - t), '#d8f4ff'); }, go + 140 + i * 26));
    },
    shamayim(c, go) { // 大雷雲：烏雲從兩邊合起來，一隻一隻劈
      const { w } = view();
      dim('#0a1034', 0.72, 1700, go - 240);
      add(1900, t => {
        const close = Math.min(1, t * 5), g = Math.min(1, (1 - t) * 5);
        ctx.globalAlpha = g;
        for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = w / 2 + side * (w * 0.62 * (1 - close) + (i / 26) * w * 0.54), y = 66 + ((i * 37) % 44), r = 40 + ((i * 29) % 26); ball(x, y + 5, r + 3, '#181c44'); ball(x, y, r, i % 3 ? '#3a4280' : '#525ca6'); ball(x - r * 0.2, y - r * 0.3, r * 0.5, '#6f7ac8'); }
      }, go - 240);
      const n = c.at.length, gap = Math.min(62, 900 / n);
      c.at.forEach(([a, b], i) => k.later(() => {
        lightning(a, b);
        lightning(a + 5, b);
        if (i < 10) play('kanaf', { rate: 0.7 + (i % 4) * 0.1, big: 1.2 }, 60);
        if (i === n >> 1) flare('190, 214, 255', 0.3, 200); // 一秒最多閃兩次，不要一隻閃一下
        add(420, t => { ctx.globalAlpha = 1 - t; stroke(oval(a, b + 14, 52 * Math.sqrt(t), 0.42), '#bfe0ff', 8 * (1 - t) + 1); bits(a, b, 54, 11, t, '#fffbe0', 8); });
      }, go + 40 + i * gap));
    },
    tartaro(c, go) { // 大煉獄：整條路裂開噴火，怪嚇得掉頭
      k.later(() => play('roar', { rate: 0.6, big: 1.4 }), go);
      dim('#4a0428', 0.66, 1700, go);
      c.road.forEach(([x, y], i) => {
        const j = n => ((i * 37 + n * 23) % 19) - 9; // 每一格的裂縫不一樣歪
        add(1500, t => { ctx.globalAlpha = Math.min(1, t * 9, (1 - t) * 4); const p = new Path2D(`M${x - 44} ${y + j(1)}L${x - 25} ${y + j(2)}L${x - 8} ${y + j(3)}L${x + 13} ${y + j(4)}L${x + 30} ${y + j(5)}L${x + 46} ${y + j(6)}M${x - 8} ${y + j(3)}l${j(7) + 4} 22M${x + 13} ${y + j(4)}l${j(8) - 4} -19`); stroke(p, '#3a0a1c', 9); stroke(p, '#ff5a2c', 4.5); stroke(p, '#ffe27a', 1.6); }, go + (i % 7) * 22, true);
        for (const d of [-22, 4, 26]) add(1000, t => { ctx.globalAlpha = Math.min(1, (1 - t) * 3); const up = Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5); ctx.save(); ctx.translate(x + d + j(d + 30) * 0.5, y + 10 - Math.abs(d) * 0.2); ctx.scale(1.35, 0.9 + up * (d === 4 ? 1.8 : 1)); flame(t * 11 + i + d, d === 4, 0, 0); ctx.restore(); }, go + 90 + (i % 10) * 46);
      });
      k.later(() => howl({ ...c, x: view().w / 2, y: 300 }, '#ff8a6a'), go);
    },
  };
  const art = (id, c) => { meet(id, c); if (!calm) ART[id](c, c.wait - 60); }; // 系統設定要少一點動畫的人：只看亮相，色帶不滑動
  return { show: (id, c) => SHOW[id](c), art, icon, ids: Object.keys(SHOW) };
}
