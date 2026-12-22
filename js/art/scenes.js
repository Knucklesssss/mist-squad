// 地區背景：900×600，畫面比較窄時切掉左右。怪物站在 y ≈ 385，隊伍站在最下面。
import { lin, rad } from './kit.js';

// 固定的亂數，每次畫出來都一樣
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const r1 = n => Math.round(n * 10) / 10;

// 一叢草：n 根，長在 (x, y)
function tuft(x, y, n, h, rnd) {
  return `<path d="${times(n, i => {
    const w = 7 + rnd() * 5;
    const bx = x + (i - n / 2) * w * 0.8;
    const tip = bx + (i - n / 2) * 7 + (rnd() - 0.5) * 10;
    const top = y - h * (0.6 + rnd() * 0.5);
    return `M${r1(bx - w / 2)} ${y}C${r1(bx - w / 3)} ${r1(y - h * 0.4)} ${r1(tip - 3)} ${r1(top + h * 0.3)} ${r1(tip)} ${r1(top)}C${r1(tip + 1)} ${r1(top + h * 0.35)} ${r1(bx + w / 2)} ${r1(y - h * 0.3)} ${r1(bx + w / 2)} ${y}Z`;
  })}"/>`;
}

function nemora() {
  const rnd = seeded(7);
  const canopy = (y, r, n) => times(n, i => `<circle cx="${r1((i + 0.5) * (900 / n) + (rnd() - 0.5) * 30)}" cy="${r1(y + (rnd() - 0.5) * 26)}" r="${r1(r * (0.8 + rnd() * 0.5))}"/>`);
  const trunk = (x, w, s) => `<path d="M${x - w * 1.5} 345C${x - w * 0.7} 320 ${x - w * 0.55} 210 ${x - w * 0.6} 60H${x + w * 0.5}C${x + w * 0.5} 210 ${x + w * 0.7} 318 ${x + w * 1.6} 345Z" fill="url(#${s})"/>`;
  const vine = (x, len) => `<path d="M${x} 0C${x + 14} ${len * 0.35} ${x - 12} ${len * 0.7} ${x + 4} ${len}" fill="none" stroke="#1d5440" stroke-width="5"/>${times(4, i => `<ellipse cx="${x + (i % 2 ? 9 : -7)}" cy="${r1(len * (0.3 + i * 0.2))}" rx="9" ry="5" transform="rotate(${i % 2 ? 30 : -30} ${x + (i % 2 ? 9 : -7)} ${r1(len * (0.3 + i * 0.2))})"/>`)}`;
  const shroom = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0C-5 -12 -5 -16 -5 -20H5C5 -16 5 -12 6 0Z" fill="#f6ead0"/><path d="M-20 -17C-20 -36 -8 -42 0 -42C8 -42 20 -36 20 -17C12 -12 -12 -12 -20 -17Z" fill="${c}"/><circle cx="-7" cy="-28" r="4" fill="#fff6d8"/><circle cx="7" cy="-24" r="3" fill="#fff6d8"/></g>`;
  return `<defs>${lin('sky', [[0, '#123b31'], [0.3, '#2f7a55'], [0.5, '#9fcf72'], [0.58, '#e4f2a0'], [1, '#e4f2a0']])}
${rad('sun', [[0, '#fdffd8', 0.95], [0.5, '#f0fab4', 0.5], [1, '#e9f7a8', 0]], '')}
${lin('ground', [[0, '#a9d463'], [0.18, '#76b553'], [0.55, '#3f8349'], [1, '#1c4a36']])}
${lin('near', [[0, '#1c4a3a'], [1, '#143a30']])}${lin('mid', [[0, '#2c6d4e'], [1, '#4d9559']])}${lin('ray', [[0, '#fbffd2', 0.5], [1, '#fbffd2', 0]])}
</defs>
<rect width="900" height="600" fill="url(#sky)"/>
<ellipse cx="450" cy="270" rx="380" ry="230" fill="url(#sun)"/>
<g opacity=".5">${trunk(255, 26, 'mid')}${trunk(362, 15, 'mid')}${trunk(560, 18, 'mid')}${trunk(668, 28, 'mid')}</g>
<g fill="#4c9a5c" opacity=".6">${canopy(74, 66, 11)}</g>
<path d="M330 -10L420 -10L300 360L120 360ZM520 -10L570 -10L640 360L520 360Z" fill="url(#ray)" opacity=".5"/>
${trunk(120, 46, 'near')}${trunk(792, 50, 'near')}
<path d="M150 200C176 190 196 170 204 148M764 226C736 214 716 190 708 162" stroke="#1a4636" stroke-width="13" fill="none"/>
<g fill="#2a7050">${canopy(34, 58, 13)}</g><g fill="#174437">${canopy(-6, 52, 14)}</g>
<g fill="#2f7d55">${vine(214, 170)}${vine(330, 104)}${vine(612, 122)}${vine(700, 190)}</g>
<path d="M0 326C170 300 320 316 450 318C590 320 740 298 900 324V600H0Z" fill="url(#ground)"/>
<ellipse cx="450" cy="392" rx="210" ry="38" fill="#c9e87a" opacity=".5"/>
<g fill="#5da04f">${times(9, i => tuft(60 + i * 98 + rnd() * 30, 336 + rnd() * 10, 5, 26, rnd))}</g>
${shroom(176, 372, 1.05, '#f07a68')}${shroom(208, 384, 0.7, '#f3a65a')}${shroom(716, 366, 0.9, '#e9708c')}
<g fill="#2f6d42">${tuft(120, 440, 7, 40, rnd)}${tuft(786, 432, 7, 42, rnd)}${tuft(262, 416, 4, 22, rnd)}${tuft(648, 420, 4, 24, rnd)}</g>
<g fill="#ffffff" opacity=".85">${times(12, () => `<circle cx="${r1(80 + rnd() * 740)}" cy="${r1(420 + rnd() * 90)}" r="${r1(2 + rnd() * 2)}"/>`)}</g>
<g fill="#123629">${times(8, i => tuft(i < 4 ? i * 62 : 660 + (i - 3) * 60, 604, 7, 70 - (i % 4) * 9, rnd))}</g>`;
}

export const SCENES = { nemora: nemora() };

// w、h 是要轉成的大小；畫面比例不同時，保留下面、切掉多的部分
export const sceneSvg = (id, w = 900, h = 600) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="${w}" height="${h}" preserveAspectRatio="xMidYMax slice">${SCENES[id]}</svg>`;
