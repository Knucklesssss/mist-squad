// 共用畫法：每個函式都回傳 SVG 字串。角色的頭都用同一張臉、同一種眼睛結構，畫風才會一致。
// 角色的座標：頭的中心在 (210, 198)，下巴 296，腳底 474，框是 BOX。
export const BOX = [-30, -60, 480, 560];
export const FOOT = 474;
export const NECK = [210, 292];

const stopsOf = stops => stops.map(([at, color, alpha]) => `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? '' : ` stop-opacity="${alpha}"`}/>`).join('');

// 漸層：lin 跟著圖形大小（預設由上到下），linU 用畫布座標，rad 是放射狀
export const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stopsOf(stops)}</linearGradient>`;
export const linU = (id, stops, [x1, y1, x2, y2]) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopsOf(stops)}</linearGradient>`;
export const rad = (id, stops, attrs = 'cx=".4" cy=".3" r=".8"') => `<radialGradient id="${id}" ${attrs}>${stopsOf(stops)}</radialGradient>`;

// 有輪廓線的管子：手臂、尾巴、繩子
export const tube = (d, width, fill, line, lw = 4.5) =>
  `<path d="${d}" fill="none" stroke="${line}" stroke-width="${width + lw * 2}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${width}"/>`;

export const mirror = (svg, cx = 210) => `<g transform="translate(${cx * 2} 0) scale(-1 1)">${svg}</g>`;
export const at = (x, y, svg, rot = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${svg}</g>`;

// 兩頭尖的細長形：髮絲、布的皺褶。w 是中間的寬度，bend 是往側邊彎多少
export function wisp(x1, y1, x2, y2, w = 5, bend = 0) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const mid = d => `${((x1 + x2) / 2 - ((y2 - y1) / len) * d).toFixed(1)} ${((y1 + y2) / 2 + ((x2 - x1) / len) * d).toFixed(1)}`;
  return `M${x1} ${y1}Q${mid(bend * 2 + w)} ${x2} ${y2}Q${mid(bend * 2 - w)} ${x1} ${y1}Z`;
}

// 一團圓球連在一起，只有最外圈有輪廓線：雲、捲髮、羊毛。balls 是 [x, y, 半徑]
export function puffs(balls, fill, line, lw = 5) {
  const all = balls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="${line}" stroke="${line}" stroke-width="${lw * 2}">${all}</g><g fill="${fill}">${all}</g>`;
}

export const GOLD = rad('gold', [[0, '#fff3b0'], [0.5, '#ffcf4d'], [1, '#d98a2b']]);

// 臉 ------------------------------------------------------------------

export const SKINS = {
  fair: { fill: ['#ffe9da', '#ffe3d2', '#ffcdb9'], line: '#a85a50', shade: '#f2a892' },
  pale: { fill: ['#fff2ea', '#ffeadf', '#fbd3c8'], line: '#a0605a', shade: '#e8a9a2' },
  wheat: { fill: ['#f6c59c', '#efb68a', '#dc9670'], line: '#8a4434', shade: '#cb7a55' },
};

export const faceDefs = (skin = SKINS.fair, blush = '#ff8b8f') =>
  linU('skin', [[0, skin.fill[0]], [0.7, skin.fill[1]], [1, skin.fill[2]]], [0, 150, 0, 296])
  + rad('blush', [[0, blush, 0.75], [1, blush, 0]], '')
  + '<path id="face" d="M112 184C112 232 126 262 158 280C178 291 196 296 210 296C224 296 242 291 262 280C294 262 308 232 308 184C308 128 262 100 210 100C158 100 112 128 112 184Z"/>'
  + '<clipPath id="inFace"><use href="#face"/></clipPath>';

// hair：蓋在臉上的瀏海，用來畫影子
export const face = (skin, hair) =>
  `<use href="#face" fill="url(#skin)" stroke="${skin.line}" stroke-width="4"/><g clip-path="url(#inFace)"><g transform="translate(3 13)" fill="${skin.shade}" opacity=".62">${hair}</g>`
  + '<ellipse cx="142" cy="255" rx="24" ry="14" fill="url(#blush)"/><ellipse cx="278" cy="255" rx="24" ry="14" fill="url(#blush)"/></g>'
  + `<path d="M207 246C209 248 211 248 213 246" stroke="${skin.line}" stroke-width="2.6" fill="none" opacity=".6"/>`;

// 頭頂的光澤，每個人的頭一樣大，所以共用
export const GLOSS = 'M108 152C116 126 142 108 178 101L174 113L194 99C212 97 230 98 246 101L246 113L262 105C284 113 302 128 311 150C298 136 284 128 266 122L258 134L252 118C236 114 216 113 202 115L192 129L184 117C156 121 130 132 108 152Z';

// 瀏海（#bangs）：底色、髮絲、光澤、輪廓線。strands 是髮絲的路徑
export const fringe = ({ line, strands, dark, light, gloss = GLOSS }) =>
  `<use href="#bangs" fill="url(#hair)"/><g clip-path="url(#inBangs)"><path d="${strands}" fill="${dark}" opacity=".7"/><path d="${gloss}" fill="${light}" opacity=".88"/></g><use href="#bangs" fill="none" stroke="${line}" stroke-width="4.5"/>`;
export const fringeDefs = d => `<path id="bangs" d="${d}"/><clipPath id="inBangs"><use href="#bangs"/></clipPath>`;

// 眼睛：畫面左邊那隻，中心在 (0, 0)，外側在左；右邊用鏡射。反光不鏡射。
const EYES = {
  // 又圓又大
  round: {
    white: 'M-24 2C-24 -14 -12 -25 3 -25C16 -25 25 -14 25 0C25 16 16 27 3 27C-12 27 -23 18 -24 2Z',
    lash: 'M-31 9C-32 -14 -17 -32 4 -32C17 -32 26 -25 30 -13C22 -21 14 -24 4 -24C-11 -24 -21 -13 -24 4C-25 10 -30 13 -31 9ZM-28 -7C-35 -8 -40 -12 -43 -18C-37 -15 -31 -16 -25 -20Z',
    crease: 'M-23 -35C-11 -42 12 -42 25 -32',
    shut: 'M-28 -3C-20 13 14 15 25 -1',
  },
  // 眼尾上揚
  sharp: {
    white: 'M-26 -7C-18 -18 -4 -22 8 -19C18 -16 25 -8 25 3C24 17 15 26 2 26C-12 26 -22 13 -26 -7Z',
    lash: 'M-39 -20C-26 -26 -8 -31 9 -27C21 -24 28 -15 30 -3C22 -12 14 -17 4 -18C-8 -20 -18 -14 -24 -2C-29 -6 -34 -12 -39 -20Z',
    crease: 'M-26 -31C-12 -38 12 -38 25 -26',
    shut: 'M-32 -8C-20 10 14 14 26 2',
  },
  // 眼尾下垂，溫柔
  droopy: {
    white: 'M-25 8C-24 -10 -12 -22 3 -23C15 -23 24 -14 25 0C25 15 16 26 3 26C-10 26 -21 20 -25 8Z',
    lash: 'M-37 21C-34 -6 -19 -29 4 -30C17 -30 26 -23 29 -11C21 -19 13 -22 4 -22C-10 -21 -20 -10 -24 7C-27 15 -33 20 -37 21Z',
    crease: 'M-25 -31C-12 -40 10 -40 24 -31',
    shut: 'M-30 6C-18 15 12 13 25 -2',
  },
  // 半閉著，想睡
  sleepy: {
    white: 'M-25 5C-20 1 -6 -2 6 -2C15 -2 22 0 25 4C25 18 16 27 3 27C-11 27 -23 19 -25 5Z',
    lash: 'M-35 13C-28 -4 -10 -11 8 -10C20 -9 28 -4 31 5C22 0 14 -2 5 -2C-8 -2 -20 3 -25 11C-29 16 -34 17 -35 13Z',
    crease: 'M-27 -17C-12 -26 12 -25 26 -15',
    shut: 'M-29 7C-18 16 12 16 26 6',
  },
};
export const SPIRAL = 'M0 3a4 4 0 0 1 8 0a8 8 0 0 1 -16 0a12 12 0 0 1 24 0a16 16 0 0 1 -32 0a20 20 0 0 1 40 0';
const STAR = 'M0 -9L2.6 -2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6 -2.6Z';

// iris：由上到下 4 個顏色；star：眼睛裡有星星反光。defs 要一起放進那隻角色的 defs
export function eyes({ kind = 'round', iris, lash = '#42202a', line = '#9c5650', star = false }) {
  const e = EYES[kind];
  const pair = svg => `<g transform="translate(165.5 217) scale(.98 1.1)">${svg}</g><g transform="translate(254.5 217) scale(-.98 1.1)">${svg}</g>`;
  const lights = x => `<ellipse cx="${x - 6}" cy="${kind === 'sleepy' ? 5 : -10}" rx="7.4" ry="${kind === 'sleepy' ? 5.5 : 8.6}"/>`
    + (star ? `<path d="${STAR}" transform="translate(${x + 9} 13) scale(.8)"/>` : `<circle cx="${x + 10}" cy="15" r="3.8"/>`)
    + `<circle cx="${x - 9}" cy="8" r="${kind === 'sleepy' ? 0 : 1.9}"/>`;
  const top = `<path d="${e.lash}" fill="${lash}"/><path d="${e.crease}" fill="none" stroke="${line}" stroke-width="2" opacity=".6"/>`;
  return {
    defs: lin('iris', [[0, iris[0]], [0.38, iris[1]], [0.72, iris[2]], [1, iris[3]]]) + `<clipPath id="inEye"><path d="${e.white}"/></clipPath>`,
    open: pair(
      `<path d="${e.white}" fill="#fffdfb"/><g clip-path="url(#inEye)"><path d="M-30 -30H30V-8C14 -17 -10 -17 -28 -2Z" fill="#c5aec4" opacity=".7"/>`
      + `<ellipse cx="2" cy="2" rx="20" ry="25.5" fill="url(#iris)"/><ellipse cx="2" cy="2" rx="18.6" ry="24" fill="none" stroke="${iris[0]}" stroke-width="2.6" opacity=".7"/>`
      + `<ellipse cx="2" cy="-1" rx="7" ry="13" fill="${iris[0]}"/><path d="M-13 13C-8 26 12 26 17 13C11 19 -7 19 -13 13Z" fill="#fff" opacity=".6"/></g>`
      + `${top}<path d="M-19 27C-12 31 7 31 16 26" fill="none" stroke="${line}" stroke-width="2.2"/>`,
    ) + `<g fill="#fff" transform="translate(165.5 217) scale(.98 1.1)">${lights(0)}</g><g fill="#fff" transform="translate(254.5 217) scale(.98 1.1)">${lights(-4)}</g>`,
    shut: pair(`<path d="${e.shut}" fill="none" stroke="${lash}" stroke-width="6.6"/>`),
    fever: pair(`<path d="${EYES.round.white}" fill="#fffdfb"/><path d="${SPIRAL}" fill="none" stroke="${iris[1]}" stroke-width="4.4" clip-path="url(#inSpin)"/><path d="${EYES.round.lash}" fill="${lash}"/>`)
      .replace('<g ', `<clipPath id="inSpin"><path d="${EYES.round.white}"/></clipPath><g `),
  };
}

// 手和腳 --------------------------------------------------------------

export const SHOE = 'M174 424C176 446 168 450 165 458C163 470 176 473 190 473C205 473 209 468 209 456L208 424Z'; // 畫面左邊那隻，右邊用 mirror

// 握著東西的手、張開的手，中心在 (0, 0)
export const fist = (fill, line) => `<path d="M-14 1C-15 -10 -8 -16 1 -16C11 -16 16 -9 15 1C14 12 7 16 -1 16C-10 16 -13 11 -14 1Z" fill="${fill}" stroke="${line}" stroke-width="4"/><path d="M-13 -5H-3M-14 2H-3M-12 9H-4" stroke="${line}" stroke-width="2.6" fill="none" opacity=".7"/>`;
export const palm = (fill, line) => `<path d="M-9 14C-14 8 -20 4 -20 -4C-19 -9 -14 -8 -11 -3C-13 -11 -12 -20 -8 -21C-4 -22 -3 -17 -2 -13C-2 -20 1 -25 5 -24C9 -23 8 -17 8 -13C10 -18 14 -21 17 -18C20 -14 16 -8 15 -2C15 6 12 12 8 15Z" fill="${fill}" stroke="${line}" stroke-width="4"/>`;

// 怪物的表情 ------------------------------------------------------------

export const MON_DEFS = rad('evil', [[0, '#ff6ad5', 0.75], [1, '#c43cff', 0]], '') + rad('blush', [[0, '#ff8b8f', 0.7], [1, '#ff8b8f', 0]], '');

// x：左右眼的中心，y：高度，r：眼睛大小，mouth：[中心 x, y, 寬]
// dark 被黑霧纏住（眼睛發光、生氣），calm 恢復原樣，hurt 被打
export function monsterFace({ x: [x1, x2], y, r = 13, mouth, line = '#4a3034', cheek = true, fang = false }) {
  const each = f => f(x1, 1) + f(x2, -1);
  const [mx, my, mw] = mouth ?? [0, 0, 0]; // 沒給 mouth＝嘴巴很特別，自己畫
  const h = mw / 2;
  const lips = svg => (mouth ? svg : '');
  const blush = cheek ? each((x, s) => `<ellipse cx="${x - s * r * 1.7}" cy="${y + r * 1.35}" rx="${r * 1.5}" ry="${r}" fill="url(#blush)"/>`) : '';
  return {
    dark: blush + each((x, s) => `<circle cx="${x}" cy="${y}" r="${r * 2.3}" fill="url(#evil)"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="#2b1038"/>`
        + `<ellipse cx="${x}" cy="${y + r * 0.2}" rx="${r * 0.66}" ry="${r * 0.86}" fill="#ff4fc3"/><ellipse cx="${x}" cy="${y + r * 0.35}" rx="${r * 0.34}" ry="${r * 0.5}" fill="#ffe0f8"/>`
        + `<path d="M${x - s * r * 1.5} ${y - r * 1.75}L${x + s * r * 1.1} ${y - r * 0.95}" stroke="${line}" stroke-width="${r * 0.46}" fill="none"/>`)
      + lips(`<path d="M${mx - h} ${my + h * 0.5}C${mx - h * 0.5} ${my - h * 0.4} ${mx + h * 0.5} ${my - h * 0.4} ${mx + h} ${my + h * 0.5}" stroke="${line}" stroke-width="4" fill="none"/>`)
      + (fang ? `<path d="M${mx - h * 0.6} ${my + 1}l${h * 0.22} ${h * 0.6}l${h * 0.24} ${-h * 0.7}Z" fill="#fff" stroke="${line}" stroke-width="2"/>` : ''),
    calm: blush + each(x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.28}" fill="#2a2430"/><ellipse cx="${x}" cy="${y + r * 0.72}" rx="${r * 0.6}" ry="${r * 0.4}" fill="#8a6fa8"/>`
        + `<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.5}" rx="${r * 0.42}" ry="${r * 0.5}" fill="#fff"/><circle cx="${x + r * 0.4}" cy="${y + r * 0.45}" r="${r * 0.2}" fill="#fff"/>`)
      + lips(`<path d="M${mx - h} ${my}C${mx - h * 0.7} ${my + h * 0.8} ${mx - h * 0.15} ${my + h * 0.8} ${mx} ${my + h * 0.1}C${mx + h * 0.15} ${my + h * 0.8} ${mx + h * 0.7} ${my + h * 0.8} ${mx + h} ${my}" stroke="${line}" stroke-width="4" fill="none"/>`),
    hurt: blush + each((x, s) => `<path d="M${x - s * r} ${y - r * 0.8}L${x + s * r * 0.8} ${y}L${x - s * r} ${y + r * 0.8}" stroke="${line}" stroke-width="${r * 0.42}" fill="none"/>`)
      + lips(`<ellipse cx="${mx}" cy="${my + h * 0.3}" rx="${h * 0.55}" ry="${h * 0.7}" fill="#a8354a" stroke="${line}" stroke-width="3.5"/>`),
  };
}

// 星形路徑：R 是尖端、r 是凹處的半徑
export const star = (cx, cy, R, r = R * 0.48, n = 5, rot = -90) => `M${Array.from({ length: n * 2 }, (_, i) => {
  const a = ((rot + (i * 180) / n) * Math.PI) / 180;
  const d = i % 2 ? r : R;
  return `${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d).toFixed(1)}`;
}).join('L')}Z`;
