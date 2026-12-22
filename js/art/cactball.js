// 仙人掌球：很想被抱抱，可惜全身都是刺
import { MON_DEFS, GOLD, lin, rad, mirror, monsterFace } from './kit.js';

const LINE = '#1d5a45';
const f = monsterFace({ x: [114, 186], y: 186, r: 14, mouth: [150, 218, 26], line: '#2c4a38' });
const BODY = 'M150 66C88 66 44 112 44 176C44 240 88 282 150 282C212 282 256 240 256 176C256 112 212 66 150 66Z';
const arm = `<path d="M64 206C34 204 14 180 16 148C17 128 44 124 48 146C49 160 58 168 74 168Z" fill="url(#arm)" stroke="${LINE}" stroke-width="5"/><path d="M28 146C28 166 38 182 54 188" stroke="#d6f7a4" stroke-width="5" fill="none" opacity=".8"/><path d="M20 168L8 172M26 190L16 198M44 134L54 126M26 132L20 122" stroke="#fff6d0" stroke-width="4.5"/>`;
// 一叢刺
const thorn = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0L-10 -8M0 0L0 -12M0 0L10 -8M0 0L-8 7M0 0L8 7" stroke="#2f7a52" stroke-width="6.5" opacity=".55"/><path d="M0 0L-10 -8M0 0L0 -12M0 0L10 -8M0 0L-8 7M0 0L8 7" stroke="#fffbe0" stroke-width="3.2"/></g>`;
const body = face => `<g fill="#58ad62" stroke="${LINE}" stroke-width="5"><ellipse cx="110" cy="278" rx="26" ry="13"/><ellipse cx="190" cy="278" rx="26" ry="13"/></g>
<path d="${BODY}" fill="url(#cactus)"/><g clip-path="url(#inBody)"><path d="M150 60C96 100 96 250 150 290M150 60C204 100 204 250 150 290M150 60C40 110 30 230 96 290M150 60C260 110 270 230 204 290" stroke="#3c8f58" stroke-width="7" fill="none" opacity=".55"/><path d="M256 150C250 230 200 270 110 274C160 292 240 290 270 220Z" fill="#1f6a4c" opacity=".35"/><path d="M66 158C72 122 96 96 128 86" stroke="#edffc8" stroke-width="10" fill="none" opacity=".8"/></g><path d="${BODY}" fill="none" stroke="${LINE}" stroke-width="5"/>
${thorn(76, 146, -20)}${thorn(108, 116, -8)}${thorn(192, 116, 8)}${thorn(224, 146, 20)}${thorn(150, 140)}${thorn(66, 218, -30)}${thorn(234, 218, 30)}${thorn(104, 256, -10)}${thorn(196, 256, 10)}${thorn(150, 260)}
${face}`;

export const cactball = {
  box: [0, 0, 300, 300],
  foot: 289,
  top: [150, 26],
  defs: MON_DEFS + GOLD + rad('cactus', [[0, '#d2f28c'], [0.45, '#86cf6e'], [1, '#3f9a5c']], 'gradientUnits="userSpaceOnUse" cx="112" cy="110" r="200"') + lin('arm', [[0, '#a9e07c'], [1, '#4fa862']])
    + rad('petal', [[0, '#ffe1ee'], [0.6, '#ff8fbc'], [1, '#e8568f']], '') + `<clipPath id="inBody"><path d="${BODY}"/></clipPath>`,
  parts: [
    { pivot: [66, 188], sway: [9, 1.5], svg: arm },
    { pivot: [234, 188], sway: [-9, 1.5], svg: mirror(arm, 150) },
    { svg: { dark: body(f.dark), calm: body(f.calm), hurt: body(f.hurt) } },
    {
      pivot: [150, 74],
      sway: [5, 2.4],
      svg: `<g fill="url(#petal)" stroke="#97305e" stroke-width="4">${[-84, -42, 42, 84, 0].map(a => `<path d="M0 0C-20 -16 -18 -40 0 -50C18 -40 20 -16 0 0Z" transform="translate(150 78) rotate(${a})"/>`).join('')}</g><path d="M134 76C136 62 164 62 166 76C164 86 136 86 134 76Z" fill="url(#gold)" stroke="#97305e" stroke-width="4"/>`,
    },
  ],
};
