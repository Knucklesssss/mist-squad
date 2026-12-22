// 藤蔓鼠：尾巴是一條藤蔓，常常跟自己的尾巴打結
import { MON_DEFS, lin, rad, tube, mirror, monsterFace } from './kit.js';

const FUR = '#5e3c2c';
const VINE = '#1f5f4b';
const BODY = 'M150 88C94 88 60 134 56 190C52 248 92 284 150 284C208 284 248 248 244 190C240 134 206 88 150 88Z';
const f = monsterFace({ x: [112, 188], y: 176, r: 13, mouth: [150, 212, 24] });
const leaf = (x, y, rot, s) => `<use href="#oneLeaf" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="url(#leaf)" stroke="${VINE}" stroke-width="${(3.6 / s).toFixed(1)}"/>`;
const ear = `<circle cx="84" cy="88" r="42" fill="url(#fur)" stroke="${FUR}" stroke-width="5"/><circle cx="86" cy="92" r="26" fill="url(#earIn)"/>`;

const body = face => `${ear}${mirror(ear, 150)}
<g fill="#f3b9a4" stroke="${FUR}" stroke-width="4.5"><ellipse cx="112" cy="280" rx="25" ry="12"/><ellipse cx="188" cy="280" rx="25" ry="12"/></g><path d="M100 278V284M110 278V285M190 278V285M200 278V284" stroke="${FUR}" stroke-width="3"/>
<path d="${BODY}" fill="url(#fur)" stroke="${FUR}" stroke-width="5"/>
<path d="M150 186C116 186 96 208 96 234C96 262 118 278 150 278C182 278 204 262 204 234C204 208 184 186 150 186Z" fill="url(#belly)"/>
<path d="M76 154C84 126 104 106 130 100" stroke="#fff0cc" stroke-width="8" fill="none" opacity=".75"/><path d="M226 150C236 178 236 212 222 238" stroke="#9a6a48" stroke-width="8" fill="none" opacity=".5"/>
<path d="M150 96C146 84 148 74 154 66" stroke="${VINE}" stroke-width="6" fill="none"/>${leaf(153, 70, 218, 0.5)}${leaf(153, 70, 142, 0.44)}
${face}<path d="M141 194C141 188 159 188 159 194C159 200 153 203 150 203C147 203 141 200 141 194Z" fill="#ff8b9a" stroke="${FUR}" stroke-width="3"/>
<path d="M86 200L58 194M86 210L56 214M214 200L242 194M214 210L244 214" stroke="${FUR}" stroke-width="3.2" opacity=".75"/>
<g fill="#f3b9a4" stroke="${FUR}" stroke-width="4"><ellipse cx="116" cy="240" rx="13" ry="11" transform="rotate(20 116 240)"/><ellipse cx="184" cy="240" rx="13" ry="11" transform="rotate(-20 184 240)"/></g>`;
const teeth = `<path d="M143 216H157V227C157 231 143 231 143 227Z" fill="#fffdf4" stroke="${FUR}" stroke-width="2.8"/><path d="M150 217V228" stroke="${FUR}" stroke-width="2.2"/>`;

export const vinemouse = {
  box: [0, 0, 300, 300],
  foot: 290,
  top: [150, 72],
  defs: MON_DEFS + lin('leaf', [[0, '#3fa468'], [0.6, '#69cc78'], [1, '#b2ea84']]) + lin('earIn', [[0, '#ff9fa8'], [1, '#ffd0c4']])
    + rad('fur', [[0, '#f7dcae'], [0.5, '#dfb583'], [1, '#b58157']], 'gradientUnits="userSpaceOnUse" cx="118" cy="120" r="190"') + rad('belly', [[0, '#fffaf0'], [1, '#f5dfbd']])
    + '<path id="oneLeaf" d="M0 0C-26 10 -34 44 0 84C34 44 26 10 0 0Z"/>',
  parts: [
    {
      pivot: [222, 262],
      sway: [5, 2.1],
      svg: `${tube('M214 262C258 272 288 246 280 214C274 190 244 192 246 214C248 238 284 236 288 196C291 166 272 150 276 122', 9, '#5cbf6c', VINE, 4)}${tube('M252 232C262 236 274 230 280 218', 9, '#5cbf6c', VINE, 4)}<path d="M220 261C254 268 280 246 276 218" stroke="#bdf09a" stroke-width="3" fill="none"/>${leaf(284, 176, 62, 0.42)}${leaf(276, 122, 196, 0.5)}${leaf(276, 122, 138, 0.42)}${leaf(262, 256, -30, 0.38)}`,
    },
    { svg: { dark: body(f.dark), calm: body(teeth + f.calm), hurt: body(f.hurt) } },
  ],
};
