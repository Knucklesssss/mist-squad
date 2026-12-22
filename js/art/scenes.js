// 地區背景：900×600，畫面比較窄時切掉左右。怪物站在 y ≈ 385，隊伍站在最下面。
import { lin, rad, puffs } from './kit.js';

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
<path d="M146 214C176 204 198 184 208 158M766 236C736 226 714 204 704 178" stroke="#1a4636" stroke-width="13" fill="none" stroke-linecap="round"/><g fill="#23614a"><circle cx="210" cy="150" r="26"/><circle cx="234" cy="164" r="19"/><circle cx="188" cy="160" r="18"/><circle cx="702" cy="170" r="26"/><circle cx="678" cy="184" r="19"/><circle cx="724" cy="180" r="18"/></g><g fill="#3a8a60"><circle cx="206" cy="142" r="15"/><circle cx="230" cy="158" r="10"/><circle cx="698" cy="162" r="15"/><circle cx="676" cy="178" r="10"/></g>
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

function serusha() {
  const rnd = seeded(23);
  const mesa = (x, w, top, fill) => `<path d="M${x} 330L${x + w * 0.1} ${top + 40}L${x + w * 0.16} ${top + 8}L${x + w * 0.4} ${top}L${x + w * 0.62} ${top + 5}L${x + w * 0.84} ${top - 2}L${x + w * 0.9} ${top + 44}L${x + w} 330Z" fill="${fill}"/>`;
  const pillar = (x, y, h, w = 34) => `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="url(#stone)"/><path d="M${x + w * 0.62} ${y}V${y - h}H${x + w}V${y}Z" fill="#8a4630" opacity=".45"/><path d="M${x + 8} ${y - 4}V${y - h + 6}M${x + 17} ${y - 4}V${y - h + 6}" stroke="#a35a3c" stroke-width="2.5" opacity=".7"/><rect x="${x - 7}" y="${y - h - 14}" width="${w + 14}" height="16" rx="4" fill="#f0c288"/><path d="M${x - 7} ${y - h - 2}H${x + w + 7}" stroke="#a35a3c" stroke-width="3"/>`;
  const cactus = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round"><path d="M0 0V-74M0 -28C-22 -28 -24 -34 -24 -52M0 -40C20 -40 22 -46 22 -62" stroke="#2f6b4c" stroke-width="20"/><path d="M-4 -4V-72M-28 -40V-52M18 -52V-62" stroke="#6fb36a" stroke-width="5"/></g>`;
  const palm = (x, y, s, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})"><path d="M0 0C10 -50 8 -96 -8 -140" stroke="#7a4630" stroke-width="13" fill="none"/><path d="M4 -22L-6 -26M8 -50L-3 -53M8 -78L-3 -80M3 -106L-8 -107" stroke="#a86a44" stroke-width="4"/><g fill="#3f8a54">${[-160, -125, -85, -45, -10, 25].map(a => `<path d="M0 0C24 -26 66 -26 94 6C66 -4 30 0 0 0Z" transform="translate(-8 -140) rotate(${a + 20})"/>`).join('')}</g><g fill="#7cc06a">${[-125, -45, 25].map(a => `<path d="M0 0C24 -20 56 -22 78 -4C54 -8 26 -4 0 0Z" transform="translate(-8 -140) rotate(${a + 14})"/>`).join('')}</g></g>`;
  return `<defs>${lin('sky', [[0, '#5d2b58'], [0.2, '#a8456a'], [0.36, '#f07a52'], [0.5, '#ffc06a'], [0.58, '#ffe9ae'], [1, '#ffe9ae']])}
${rad('sun', [[0, '#fffbe0', 1], [0.26, '#fff2b8', 0.9], [0.5, '#ffd880', 0.45], [1, '#ffc060', 0]], '')}${lin('stone', [[0, '#efb27a'], [1, '#c07a52']])}
${lin('far', [[0, '#f3b66e'], [1, '#e09a5a']])}${lin('ground', [[0, '#ffe0a0'], [0.16, '#f6c67c'], [0.55, '#d99652'], [1, '#8e4e34']])}${lin('near', [[0, '#a9613c'], [1, '#6a3528']])}</defs>
<rect width="900" height="600" fill="url(#sky)"/><g fill="#fff6d0">${times(16, () => `<circle cx="${r1(rnd() * 900)}" cy="${r1(rnd() * 90)}" r="${r1(1 + rnd() * 1.6)}"/>`)}</g>
<ellipse cx="560" cy="226" rx="230" ry="230" fill="url(#sun)"/><circle cx="560" cy="226" r="62" fill="#fffbe6"/>
<g fill="#ffd9a0" opacity=".55"><path d="M60 150C130 132 220 134 290 148C220 156 130 160 60 150ZM600 118C680 104 760 108 830 120C760 128 680 130 600 118ZM180 206C250 194 330 196 400 206C330 214 250 216 180 206Z"/></g>
${mesa(40, 230, 208, '#b8583f')}${mesa(210, 150, 246, '#cf6f48')}${mesa(690, 230, 190, '#b8583f')}${mesa(620, 130, 254, '#cf6f48')}
<path d="M0 330C120 286 260 296 380 318C520 342 640 288 900 316V400H0Z" fill="url(#far)"/><path d="M380 318C440 330 470 330 520 322C470 346 420 352 330 350C350 340 366 330 380 318Z" fill="#c9784a" opacity=".5"/>
${pillar(150, 356, 122)}${pillar(218, 352, 74)}<path d="M140 218L262 262L256 278L134 236Z" fill="#f0c288"/><path d="M134 236L256 278" stroke="#a35a3c" stroke-width="3"/>${pillar(706, 356, 96, 38)}
${palm(652, 352, 0.86)}${palm(684, 356, 0.62, -1)}
<path d="M0 352C160 324 300 336 450 338C600 340 760 322 900 346V600H0Z" fill="url(#ground)"/><ellipse cx="450" cy="392" rx="220" ry="38" fill="#fff0c0" opacity=".6"/>
<g stroke="#c5834a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"><path d="M70 420C120 408 180 410 226 422M640 432C700 418 770 420 820 432M330 470C390 458 470 458 530 470M130 498C190 486 250 488 300 500M600 508C660 496 730 498 790 510"/></g>
${cactus(104, 414, 0.95)}${cactus(800, 404, 1.08)}${cactus(262, 372, 0.44)}
<g transform="translate(640 392)"><path d="M-22 0C-30 -18 -22 -34 -10 -38V-46H12V-38C24 -34 32 -18 24 0Z" fill="#c9683f"/><path d="M-24 -16C-8 -10 10 -10 27 -16" stroke="#ffd88a" stroke-width="5" fill="none"/><path d="M-14 -46H16" stroke="#8a3f2a" stroke-width="6" stroke-linecap="round"/></g>
<g fill="#fff3dc"><path d="M214 452C208 444 214 436 222 440L262 454C266 446 278 450 274 458C282 460 278 472 270 468L228 454C226 462 214 460 214 452Z"/></g>
<path d="M0 560C120 528 220 556 300 584C340 598 380 600 420 600H0ZM900 552C790 526 690 552 612 582C580 594 548 600 516 600H900Z" fill="url(#near)"/><path d="M0 560C120 528 220 556 300 584M900 552C790 526 690 552 612 582" stroke="#d58a54" stroke-width="5" fill="none"/>`;
}

function bythos() {
  const rnd = seeded(41);
  const kelp = (x, y, h, c, w = 13) => `<path d="M${x} ${y}C${x - 26} ${y - h * 0.3} ${x + 26} ${y - h * 0.6} ${x} ${y - h}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>${times(5, i => `<path d="M0 0C10 -14 26 -16 38 -8C28 2 12 6 0 0Z" transform="translate(${r1(x + Math.sin(i * 1.7) * 7)} ${r1(y - h * (0.18 + i * 0.17))}) rotate(${i % 2 ? -24 : 200})" fill="${c}"/>`)}`;
  const coral = (x, y, s, c, hi) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0V-40M0 -18C-20 -22 -26 -36 -26 -56M-26 -40C-38 -42 -42 -50 -42 -60M0 -30C18 -34 24 -46 24 -70M24 -52C36 -54 42 -62 42 -74M0 -40C-4 -54 2 -68 0 -86" stroke="${c}" stroke-width="13"/><path d="M-2 -6V-40M-28 -42V-56M22 -52V-68M-2 -58V-84" stroke="${hi}" stroke-width="4"/></g>`;
  const tubeSponge = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-22, 44, 15], [0, 66, 17], [24, 36, 14]].map(([dx, h, r]) => `<path d="M${dx - r} 0V${-h}H${dx + r}V0Z" fill="#c25fd0"/><ellipse cx="${dx}" cy="${-h}" rx="${r}" ry="7" fill="#f0a0f0"/><ellipse cx="${dx}" cy="${-h}" rx="${r - 6}" ry="4" fill="#6a2f8a"/>`).join('')}</g>`;
  const jelly = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".75"><circle r="58" fill="url(#neon)"/><path d="M-26 6C-28 -22 -14 -36 0 -36C14 -36 28 -22 26 6C18 0 10 0 6 6C2 0 -4 0 -8 6C-14 0 -20 0 -26 6Z" fill="#9ff5ff"/><path d="M-16 8C-22 22 -10 28 -16 44M0 8C-6 24 6 30 0 50M15 8C10 22 22 28 16 44" stroke="#9ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  return `<defs>${lin('sky', [[0, '#2b6fc4'], [0.22, '#2a4fae'], [0.55, '#33348c'], [1, '#33348c']])}${lin('ray', [[0, '#d8fbff', 0.55], [1, '#9fe8ff', 0]])}
${rad('glow', [[0, '#5fe8ea', 0.6], [0.6, '#4a9ae0', 0.25], [1, '#4a6ad0', 0]], '')}${rad('neon', [[0, '#7dfff0', 0.5], [1, '#7dfff0', 0]], '')}
${lin('ground', [[0, '#8fa9ee'], [0.18, '#6682d6'], [0.55, '#3f4fa6'], [1, '#1c2160']])}${lin('far', [[0, '#3a4aa8'], [1, '#4a62c0']])}${lin('near', [[0, '#1f2566'], [1, '#141848']])}</defs>
<rect width="900" height="600" fill="url(#sky)"/><path d="M0 0H900V16C800 34 720 10 630 24C540 38 470 12 380 26C290 40 200 10 110 26C70 32 30 26 0 18Z" fill="#a8e8ff" opacity=".45"/>
<path d="M170 0H250L120 360H-40ZM360 0H410L390 360H270ZM500 0H560L640 360H510ZM680 0H740L900 330H790Z" fill="url(#ray)" opacity=".55"/><ellipse cx="450" cy="290" rx="380" ry="190" fill="url(#glow)"/>
<path d="M0 330C40 250 90 270 130 226C170 190 210 250 250 262C290 274 310 318 340 336L0 360ZM900 330C870 236 820 262 780 214C740 184 700 246 660 256C620 268 590 316 560 336L900 360Z" fill="url(#far)" opacity=".85"/>
<g fill="#5a78d0" opacity=".8"><path d="M300 338V252H326V338ZM346 338V276H370V338ZM292 252H334V240H292ZM340 276H376V265H340Z"/><path d="M560 338V262C560 236 616 236 616 262V338H600V270C600 256 576 256 576 270V338Z"/></g>
${kelp(100, 356, 230, '#1f7a86', 15)}${kelp(140, 362, 150, '#2a9a94')}${kelp(796, 356, 250, '#1f7a86', 15)}${kelp(752, 362, 160, '#2a9a94')}
${jelly(236, 130, 0.8)}${jelly(690, 96, 0.62)}${jelly(604, 190, 0.42)}
<g fill="#8fb4ff" opacity=".7">${[[330, 150, 1], [362, 168, 0.8], [386, 146, 0.9], [420, 164, 0.7]].map(([x, y, k]) => `<path d="M0 0C8 -8 20 -8 28 0L38 -7V7L28 0C20 8 8 8 0 0Z" transform="translate(${x} ${y}) scale(${k})"/>`).join('')}</g>
<path d="M0 346C150 318 310 334 450 336C590 338 750 316 900 342V600H0Z" fill="url(#ground)"/><ellipse cx="450" cy="392" rx="215" ry="38" fill="#c4dcff" opacity=".5"/>
<g stroke="#a8c0f8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"><path d="M90 430C140 420 200 422 240 432M650 428C710 416 770 418 816 430M340 474C400 464 470 464 530 474M150 506C200 496 260 498 300 508M590 512C650 500 720 502 770 514"/></g>
${coral(182, 392, 1.02, '#ff7a9c', '#ffc4d0')}${coral(738, 386, 0.94, '#ff9a5c', '#ffd6a8')}${coral(246, 376, 0.5, '#5fe0d8', '#d0fff8')}${tubeSponge(676, 384, 0.72)}${coral(118, 446, 0.8, '#5fe0d8', '#d0fff8')}
<g transform="translate(262 446) rotate(-14)"><path d="M0 14C-20 12 -30 -4 -24 -16C-12 -30 12 -30 24 -16C30 -4 20 12 0 14Z" fill="#ffd9e6"/><path d="M0 12V-22M-3 12L-15 -18M3 12L15 -18" stroke="#e08ab0" stroke-width="3"/></g><path d="M664 456l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1Z" fill="#ffb84a"/>
<g fill="#e4fbff" fill-opacity=".22" stroke="#e4fbff" stroke-width="2.4" stroke-opacity=".7">${times(15, () => `<circle cx="${r1(60 + rnd() * 780)}" cy="${r1(60 + rnd() * 300)}" r="${r1(3 + rnd() * 7)}"/>`)}</g>
<path d="M0 548C80 520 150 548 220 578C256 594 290 600 320 600H0ZM900 540C820 516 740 546 674 578C644 592 612 600 580 600H900Z" fill="url(#near)"/>${kelp(36, 590, 130, '#1b4f7a', 14)}${kelp(866, 590, 140, '#1b4f7a', 14)}${coral(110, 586, 0.8, '#7a3f8e', '#b06ac0')}${coral(790, 586, 0.86, '#7a3f8e', '#b06ac0')}`;
}

function shamayim() {
  const rnd = seeded(59);
  const cloud = (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-90 20C-116 20 -122 -8 -98 -16C-100 -44 -62 -54 -46 -34C-34 -62 14 -64 26 -34C46 -50 80 -38 76 -14C104 -14 110 18 84 20Z" fill="url(#puff)"/></g>`;
  const island = (x, y, s, top) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-92 0C-70 34 -46 40 -30 74C-20 92 -6 108 4 116C10 98 24 88 34 62C50 44 78 34 92 0Z" fill="url(#rock)"/><path d="M-40 14C-30 34 -20 42 -14 62M30 12C24 32 14 44 12 66" stroke="#6a5aa0" stroke-width="5" fill="none" opacity=".5"/><path d="M-98 2C-98 -16 -40 -24 0 -24C40 -24 98 -16 98 2C84 14 70 6 58 14C44 22 32 8 16 14C2 20 -12 8 -28 14C-44 20 -56 6 -70 12C-84 16 -94 12 -98 2Z" fill="url(#grass)"/>${top}</g>`;
  const temple = '<g fill="#fff"><path d="M-44 -18V-66H-34V-18ZM-20 -18V-66H-10V-18ZM8 -18V-66H18V-18ZM32 -18V-66H42V-18Z"/><path d="M-54 -18H52V-10H-54Z"/></g><path d="M-54 -66H52L-1 -100Z" fill="#ffd97a"/><path d="M-54 -66H52" stroke="#e0a84a" stroke-width="5"/><path d="M-38 -18V-64M-14 -18V-64M14 -18V-64M38 -18V-64" stroke="#b9c8ea" stroke-width="3"/>';
  const tree = '<path d="M-4 -18V-46H5V-18Z" fill="#a87650"/><circle cx="0" cy="-62" r="25" fill="#7ccf8c"/><circle cx="-18" cy="-50" r="16" fill="#69be80"/><circle cx="19" cy="-52" r="15" fill="#69be80"/><circle cx="-6" cy="-70" r="9" fill="#b4ecac"/>';
  const floor = [[-10, 372, 60], [80, 350, 58], [170, 356, 52], [250, 342, 50], [330, 352, 46], [405, 344, 48], [480, 350, 48], [560, 342, 50], [640, 354, 48], [720, 344, 54], [810, 354, 58], [900, 364, 60]];
  return `<defs>${lin('sky', [[0, '#3f8fe8'], [0.3, '#76bdf6'], [0.52, '#c6e8fd'], [0.6, '#fff4dc'], [1, '#fff4dc']])}${rad('sun', [[0, '#ffffff', 1], [0.3, '#fffbe0', 0.85], [1, '#fff3c0', 0]], '')}
${lin('puff', [[0, '#ffffff'], [1, '#d8eafd']])}${lin('rock', [[0, '#b3a2dc'], [1, '#7a6ab4']])}${lin('grass', [[0, '#b8ec8c'], [1, '#5fb878']])}
${lin('ground', [[0, '#ffffff'], [0.25, '#f1f6ff'], [0.6, '#c2d3f6'], [1, '#8296d8']])}${lin('fall', [[0, '#ffffff', 0.95], [1, '#c6ecff', 0]])}${lin('near', [[0, '#a9bcee'], [1, '#7689cc']])}</defs>
<rect width="900" height="600" fill="url(#sky)"/><ellipse cx="640" cy="112" rx="180" ry="180" fill="url(#sun)"/>
<g fill="none" stroke-width="9" opacity=".5"><path d="M70 372C130 60 560 40 700 350" stroke="#ff9aa8"/><path d="M80 374C142 74 552 54 690 352" stroke="#ffd98a"/><path d="M90 376C154 88 544 68 680 354" stroke="#a8ecb0"/><path d="M100 378C166 102 536 82 670 356" stroke="#a8c4ff"/></g>
${cloud(110, 92, 0.72, 0.9)}${cloud(420, 66, 0.56, 0.85)}${cloud(804, 208, 0.66, 0.9)}${cloud(330, 176, 0.42, 0.75)}
${island(206, 186, 0.92, temple)}<path d="M268 196C274 240 270 290 278 340H254C262 290 256 240 252 198Z" fill="url(#fall)"/>${island(716, 158, 0.72, tree)}${island(520, 118, 0.34, tree)}
${cloud(196, 302, 0.94, 0.95)}${cloud(724, 276, 0.8, 0.95)}${cloud(486, 250, 0.44, 0.8)}
<g fill="none" stroke="#5a78c0" stroke-width="4" stroke-linecap="round"><path d="M560 70C566 62 574 62 578 70C582 62 590 62 596 70M602 92C607 85 613 85 617 92C621 85 627 85 632 92M366 116C371 109 377 109 381 116C385 109 391 109 396 116"/></g>
<g fill="#dbe8fd">${floor.map(([x, y, r]) => `<circle cx="${x}" cy="${y - 6}" r="${r}"/>`).join('')}</g><g fill="#ffffff">${floor.map(([x, y, r]) => `<circle cx="${x + 6}" cy="${y + 6}" r="${r}"/>`).join('')}</g><path d="M0 356H900V600H0Z" fill="url(#ground)"/>
<ellipse cx="450" cy="394" rx="215" ry="36" fill="#a9c0f0" opacity=".4"/>
<g fill="none" stroke="#a9bdec" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M90 424C96 406 124 402 134 420C146 410 164 416 164 430M690 420C698 402 726 400 734 416C748 408 764 416 762 430M330 478C338 462 362 460 370 474C382 466 398 472 398 484M160 516C168 500 194 498 202 514C214 506 230 512 230 524M600 520C608 504 634 502 642 518C654 510 670 516 670 528"/></g>
<g fill="#ffe27a">${times(9, () => `<path d="M0 -9L2.6 -2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6 -2.6Z" transform="translate(${r1(80 + rnd() * 740)} ${r1(410 + rnd() * 110)}) scale(${r1(0.6 + rnd() * 0.7)})"/>`)}</g>
${puffs([[-6, 596, 52], [56, 606, 46], [118, 616, 42], [176, 626, 34], [906, 592, 54], [842, 606, 46], [780, 616, 42], [722, 628, 34]], 'url(#near)', '#6f82c6', 3)}`;
}

export const SCENES = { nemora: nemora(), serusha: serusha(), bythos: bythos(), shamayim: shamayim() };

// w、h 是要轉成的大小；畫面比例不同時，保留下面、切掉多的部分
export const sceneSvg = (id, w = 900, h = 600) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="${w}" height="${h}" preserveAspectRatio="xMidYMax slice">${SCENES[id]}</svg>`;
