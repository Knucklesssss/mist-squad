// 沙丘蜥：把自己埋進沙裡就以為沒人看得到，尾巴還露在外面
import { MON_DEFS, lin, linU, rad, monsterFace, wisp } from './kit.js';

const LINE = '#7a3420';
const f = monsterFace({ x: [104, 186], y: 158, r: 14.5, mouth: [145, 200, 34], line: '#6b2f20' });
const SAND = 'M12 288C14 252 40 226 78 226C104 226 122 240 148 240C176 240 192 224 222 226C262 230 286 256 288 288Z';
const HEAD = 'M145 92C120 92 112 104 96 112C66 124 48 156 50 196C52 226 70 250 100 260H190C222 250 240 226 242 196C242 156 224 124 194 112C178 104 170 92 145 92Z';
const head = face => `<g fill="url(#spike)" stroke="${LINE}" stroke-width="4.5"><path d="M118 104L106 68L136 90Z"/><path d="M132 94L146 48L160 94Z"/><path d="M156 90L186 68L174 104Z"/></g>
<path d="${HEAD}" fill="url(#lizard)"/><g clip-path="url(#inHead)"><path d="M52 204C74 188 98 212 145 212C192 212 216 188 240 204V270H52Z" fill="#fff0cc" opacity=".92"/><path d="${wisp(145, 100, 145, 150, 14)}${wisp(118, 112, 126, 142, 11)}${wisp(172, 112, 164, 142, 11)}${wisp(60, 160, 84, 178, 10)}${wisp(232, 160, 208, 178, 10)}" fill="#c4562f" opacity=".75"/><path d="M62 170C68 142 84 126 104 118" stroke="#fff3c4" stroke-width="9" fill="none" opacity=".85"/><path d="M240 150C236 210 200 250 140 254H250Z" fill="#a8482a" opacity=".25"/></g><path d="${HEAD}" fill="none" stroke="${LINE}" stroke-width="5"/>
<path d="M134 184L138 188M156 184L152 188" stroke="${LINE}" stroke-width="4.5"/>${face}`;

export const dunelizard = {
  box: [0, 0, 300, 300],
  foot: 288,
  top: [146, 58],
  defs: MON_DEFS + rad('lizard', [[0, '#ffe08a'], [0.5, '#ffb457'], [1, '#e07c3c']], 'gradientUnits="userSpaceOnUse" cx="112" cy="126" r="160"') + lin('spike', [[0, '#7fe3cf'], [1, '#2f9f98']])
    + linU('sand', [[0, '#fff0bf'], [0.45, '#f2cf86'], [1, '#d09a50']], [0, 224, 0, 288]) + linU('tail', [[0, '#ffd070'], [1, '#e8873f']], [270, 120, 230, 260])
    + `<clipPath id="inHead"><path d="${HEAD}"/></clipPath>`,
  parts: [
    {
      pivot: [238, 252],
      sway: [8, 1.3],
      svg: `<path d="M216 262C240 250 252 224 246 196C240 170 248 142 276 132C288 130 292 142 284 148C270 158 272 176 280 200C288 232 278 258 262 270Z" fill="url(#tail)" stroke="${LINE}" stroke-width="5"/><path d="M247 194L278 188M247 216L284 218M240 238L280 246M252 164L274 168" stroke="#c4562f" stroke-width="7" opacity=".8"/>`,
    },
    { svg: { dark: head(f.dark), calm: head(f.calm), hurt: head(f.hurt) } },
    {
      svg: `<path d="${SAND}" fill="url(#sand)" stroke="#9c6a34" stroke-width="5"/><path d="M42 262C60 248 82 246 100 252M170 262C192 250 222 248 246 262M112 274C126 268 140 268 152 274" stroke="#b9843f" stroke-width="4" fill="none" opacity=".75"/><path d="M34 250C44 240 58 234 74 234" stroke="#fffbe4" stroke-width="6" fill="none" opacity=".9"/>
<g fill="url(#lizard)" stroke="${LINE}" stroke-width="4.5"><path d="M74 244C68 228 78 220 86 226C88 216 100 216 102 226C110 220 120 228 114 244C104 252 84 252 74 244Z"/><path d="M176 244C170 228 180 220 188 226C190 216 202 216 204 226C212 220 222 228 216 244C206 252 186 252 176 244Z"/></g><g fill="#d9a65c"><circle cx="58" cy="274" r="3.5"/><circle cx="196" cy="278" r="3"/><circle cx="256" cy="276" r="3.5"/><circle cx="134" cy="256" r="2.6"/></g>`,
    },
  ],
};
