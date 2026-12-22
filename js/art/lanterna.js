// 蘭特娜：提著燈的巨大鮟鱇。最大的煩惱是燈太亮，看不清楚前面
import { MON_DEFS, GOLD, lin, linU, rad, tube, mirror, monsterFace } from './kit.js';

const LINE = '#171b4c';
const f = monsterFace({ x: [148, 292], y: 236, r: 22, mouth: [220, 600, 0], line: '#12153c' });
const noMouth = s => s.replace(/<path d="M220 600[^>]*>/, '').replace(/<ellipse cx="220" cy="600"[^>]*>/, '');
const BODY = 'M220 128C122 128 54 190 54 278C54 362 122 414 220 414C318 414 386 362 386 278C386 190 318 128 220 128Z';
const zig = (y0, len, n, up) => Array.from({ length: n }, (_, i) => {
  const w = 208 / n;
  const at = k => { const x = 116 + k * w; return [x, y0 + 30 * (1 - ((x - 220) / 104) ** 2) * (up ? 1 : 2.1)]; };
  const [xa, ya] = at(i + 0.08);
  const [xb, yb] = at(i + 0.92);
  const [xm, ym] = at(i + 0.5);
  return `M${xa.toFixed(1)} ${ya.toFixed(1)}L${xm.toFixed(1)} ${(ym + len).toFixed(1)}L${xb.toFixed(1)} ${yb.toFixed(1)}Z`;
}).join('');
const MOUTH = 'M108 294C150 334 290 334 332 294C330 352 284 382 220 382C156 382 110 352 108 294Z';
const mouth = `<path d="${MOUTH}" fill="#4a1740"/><g clip-path="url(#inMouth)"><ellipse cx="220" cy="384" rx="62" ry="30" fill="#e8607f"/><path d="${zig(296, 27, 8, true)}${zig(312, -24, 7, false)}" fill="#fffbe8" stroke="#8a86b4" stroke-width="3"/></g><path d="${MOUTH}" fill="none" stroke="${LINE}" stroke-width="5.5"/>`;
const small = '<path d="M176 332C190 318 250 318 264 332C268 362 250 380 220 380C190 380 172 362 176 332Z" fill="#4a1740" stroke="#171b4c" stroke-width="5.5"/><path d="M190 326L198 342L206 324ZM234 324L242 342L250 326Z" fill="#fffbe8" stroke="#8a86b4" stroke-width="3"/><path d="M194 366C204 354 236 354 246 366C238 376 202 376 194 366Z" fill="#e8607f"/>';
const spot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="url(#neon)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#c9fff6"/>`;
const fin = `<path d="M78 262C44 226 12 224 0 246C16 256 20 268 16 280C4 288 2 302 8 314C26 312 38 318 44 328C62 336 82 324 94 304Z" fill="url(#fin)" stroke="${LINE}" stroke-width="5"/><path d="M72 268C52 252 32 244 14 246M72 284C54 278 36 278 20 282M76 300C62 302 48 308 40 318" stroke="#1f7f96" stroke-width="4.5" fill="none"/>`;
const body = (face, m) => `<path d="M112 174L84 122L150 144ZM154 146L144 88L200 132ZM328 174L356 122L290 144Z" fill="url(#fin)" stroke="${LINE}" stroke-width="5"/><path d="${BODY}" fill="url(#skin)"/>
<g clip-path="url(#inBody)"><path d="M50 330C110 300 330 300 390 330V430H50Z" fill="url(#belly)"/><path d="M386 250C392 340 330 400 220 414H400Z" fill="#12153c" opacity=".3"/><path d="M80 262C86 212 122 176 172 160" stroke="#b9c8ff" stroke-width="13" fill="none" opacity=".75"/></g><path d="${BODY}" fill="none" stroke="${LINE}" stroke-width="5.5"/>
${spot(82, 300, 6)}${spot(94, 334, 5)}${spot(118, 366, 5)}${spot(358, 300, 6)}${spot(346, 334, 5)}${spot(322, 366, 5)}${spot(196, 178, 5)}${spot(244, 178, 5)}${spot(220, 164, 4)}${m}<g clip-path="url(#inBody)">${face}</g>`;

export const lanterna = {
  box: [0, 0, 440, 440],
  foot: 428,
  fly: 10,
  top: [220, 52],
  defs: MON_DEFS + GOLD + rad('skin', [[0, '#93a8ff'], [0.45, '#5364cc'], [1, '#2b307e']], 'gradientUnits="userSpaceOnUse" cx="164" cy="200" r="250"') + linU('belly', [[0, '#8f9cf0', 0.9], [1, '#c4c4f4', 0.95]], [0, 310, 0, 414])
    + lin('fin', [[0, '#8ff5ea'], [1, '#2f9fb8']]) + rad('neon', [[0, '#7dfff0', 0.8], [1, '#7dfff0', 0]], '') + rad('glass', [[0, '#ffffff'], [0.4, '#fff6a8'], [1, '#ffc23c']], '') + rad('halo', [[0, '#fff3a0', 0.85], [0.45, '#ffe680', 0.32], [1, '#ffe680', 0]], '')
    + `<clipPath id="inBody"><path d="${BODY}"/></clipPath><clipPath id="inMouth"><path d="${MOUTH}"/></clipPath>`,
  parts: [
    { pivot: [84, 284], sway: [10, 1.4], svg: fin },
    { pivot: [356, 284], sway: [-10, 1.4], svg: mirror(fin, 220) },
    { svg: { dark: body(noMouth(f.dark), mouth), calm: body(noMouth(f.calm), mouth), hurt: body(noMouth(f.hurt), small) } },
    { svg: `${tube('M220 140C214 78 252 30 302 34C328 36 342 52 342 72', 11, '#5f73d8', LINE, 5)}<path d="M226 120C226 80 256 44 298 41" stroke="#b9c8ff" stroke-width="4" fill="none"/><path d="M198 136C206 124 234 124 242 136C238 148 202 148 198 136Z" fill="#5f73d8" stroke="${LINE}" stroke-width="5"/>` },
    {
      pivot: [342, 74],
      sway: [9, 2.2],
      svg: '<circle cx="342" cy="128" r="88" fill="url(#halo)"/><path d="M342 70V88" stroke="#5a3a24" stroke-width="8"/><path d="M318 104H366L372 150H312Z" fill="url(#glass)" stroke="#8a4f22" stroke-width="5"/><path d="M330 104L326 150M354 104L358 150" stroke="#c98a34" stroke-width="4"/><path d="M310 106C312 92 326 84 342 84C358 84 372 92 374 106Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="5"/><path d="M308 150H376V162C376 166 372 168 368 168H316C312 168 308 166 308 162Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="5"/><path d="M322 98C326 92 332 90 340 90" stroke="#fffbe0" stroke-width="4" fill="none"/>',
    },
  ],
};
