// 骨頭狐：戴著撿來的頭骨當帽子，覺得自己帥翻了
import { MON_DEFS, linU, rad, lin, mirror, monsterFace } from './kit.js';

const LINE = '#6e2f22';
const BONE = '#6a5346';
const f = monsterFace({ x: [110, 190], y: 172, r: 13.5, mouth: [150, 212, 30], line: '#5a2a22' });
const ear = `<path d="M74 132C54 96 46 60 54 26C86 36 112 62 124 98Z" fill="url(#fur)" stroke="${LINE}" stroke-width="5"/><path d="M76 112C66 88 62 68 66 50C84 60 98 76 106 96Z" fill="#4a2a30"/>`;
const HEAD = 'M150 92C104 92 74 118 66 152C56 162 44 170 30 174C40 186 54 192 68 192C82 222 116 240 150 240C184 240 218 222 232 192C246 192 260 186 270 174C256 170 244 162 234 152C226 118 196 92 150 92Z';
const horn = `<path d="M92 72C66 68 48 48 48 22C62 36 82 38 104 46Z" fill="url(#bone)" stroke="${BONE}" stroke-width="4.5"/>`;
const head = face => `${ear}${mirror(ear, 150)}<path d="${HEAD}" fill="url(#fur)" stroke="${LINE}" stroke-width="5"/><g clip-path="url(#inHead)"><path d="M20 170C70 166 100 178 120 204C132 194 168 194 180 204C200 178 230 166 280 170V250H20Z" fill="#fff4e2"/><path d="M78 160C82 146 90 134 100 126" stroke="#ffe3b0" stroke-width="7" fill="none" opacity=".8"/></g>
${face}<path d="M139 192C139 185 161 185 161 192C161 199 154 203 150 203C146 203 139 199 139 192Z" fill="#3a2028"/><circle cx="146" cy="191" r="2.4" fill="#fff"/>
${horn}${mirror(horn, 150)}<path d="M82 128C70 74 102 32 150 32C198 32 230 74 218 128C212 146 196 144 190 130C182 146 166 146 160 130C156 138 144 138 140 130C134 146 118 146 110 130C104 144 88 146 82 128Z" fill="url(#bone)" stroke="${BONE}" stroke-width="5"/>
<path d="M100 84C104 66 122 62 134 72C140 86 132 102 118 102C106 102 100 96 100 84ZM200 84C196 66 178 62 166 72C160 86 168 102 182 102C194 102 200 96 200 84Z" fill="#4a3638"/><path d="M150 96L160 114H140Z" fill="#4a3638"/><path d="M104 56C114 44 128 40 142 40" stroke="#fff" stroke-width="7" fill="none"/><path d="M160 34L166 46L158 54L168 62" stroke="${BONE}" stroke-width="3.4" fill="none"/>`;

export const bonefox = {
  box: [0, 0, 300, 300],
  foot: 288,
  top: [150, 30],
  defs: MON_DEFS + rad('fur', [[0, '#ffd08a'], [0.5, '#ffa455'], [1, '#d96b38']], 'gradientUnits="userSpaceOnUse" cx="120" cy="110" r="190"') + lin('bone', [[0, '#fffdf4'], [0.6, '#f4e8d2'], [1, '#d3bd9c']])
    + linU('tail', [[0, '#ffb866'], [1, '#d96b38']], [260, 130, 210, 280]) + `<clipPath id="inHead"><path d="${HEAD}"/></clipPath>`,
  parts: [
    {
      pivot: [196, 266],
      sway: [7, 1.8],
      svg: `<path d="M184 276C220 284 266 270 282 232C294 200 284 164 254 146C258 166 250 178 238 184C246 196 240 208 226 212C214 226 196 236 188 250Z" fill="url(#tail)" stroke="${LINE}" stroke-width="5"/><path d="M254 146C284 164 294 200 282 232C280 222 272 216 264 218C268 206 262 198 254 198C260 184 262 166 254 146Z" fill="#fff4e2" stroke="${LINE}" stroke-width="4"/>`,
    },
    {
      svg: `<path d="M110 214C96 240 92 262 96 284H204C208 262 204 240 190 214Z" fill="url(#fur)" stroke="${LINE}" stroke-width="5"/><path d="M150 226C128 226 122 246 126 270C132 280 168 280 174 270C178 246 172 226 150 226Z" fill="#fff4e2"/><g fill="#5a2f34" stroke="${LINE}" stroke-width="4.5"><path d="M96 286C92 270 102 260 114 260C126 260 134 270 130 286Z"/><path d="M170 286C166 270 174 260 186 260C198 260 208 270 204 286Z"/></g><path d="M108 276V284M118 276V284M182 276V284M192 276V284" stroke="#c98a78" stroke-width="3"/>`,
    },
    { svg: { dark: head(f.dark), calm: head(f.calm), hurt: head(f.hurt) } },
  ],
};
