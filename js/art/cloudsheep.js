// 雲朵羊：毛是一朵雲，下雨天會縮水
import { MON_DEFS, lin, linU, rad, mirror, puffs, monsterFace } from './kit.js';

const WOOL = '#6f86bd';
const LINE = '#6b4a52';
const f = monsterFace({ x: [118, 182], y: 172, r: 13, mouth: [150, 206, 24], line: '#54384a' });
const curl = (x, y, s = 1) => `<path d="M0 -14C11 -14 15 -5 12 4C9 11 -2 12 -6 5C-9 0 -3 -5 2 -2" transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"/>`;
const ear = `<path d="M84 168C62 156 38 162 30 180C42 196 68 198 88 188Z" fill="url(#skin)" stroke="${LINE}" stroke-width="4.5"/><path d="M78 176C64 172 52 174 44 181" stroke="#ff9f9f" stroke-width="7" fill="none" opacity=".8"/>`;
const horn = `<path d="M102 128C80 122 60 134 62 154C64 168 82 170 84 158C85 152 78 150 76 154C78 142 92 142 104 148Z" fill="url(#horn)" stroke="#7a5226" stroke-width="4.5"/><path d="M90 126L88 142M74 132L78 144M64 146L72 150" stroke="#b5803c" stroke-width="3"/>`;
const head = face => `${ear}${mirror(ear, 150)}<path d="M150 130C108 130 88 152 90 184C92 216 118 234 150 234C182 234 208 216 210 184C212 152 192 130 150 130Z" fill="url(#skin)" stroke="${LINE}" stroke-width="5"/>${face}<path d="M144 194C146 198 154 198 156 194" stroke="${LINE}" stroke-width="3.4" fill="none"/>
${puffs([[112, 128, 22], [136, 118, 25], [166, 118, 25], [190, 128, 22]], 'url(#wool)', WOOL, 4.5)}<g stroke="#b4c6ea" stroke-width="4" fill="none">${curl(114, 128, 0.8)}${curl(140, 116, 0.9)}${curl(170, 116, -0.9)}${curl(190, 128, -0.8)}</g>${horn}${mirror(horn, 150)}`;

export const cloudsheep = {
  box: [0, 0, 300, 300],
  foot: 290,
  fly: 6,
  top: [150, 58],
  defs: MON_DEFS + linU('wool', [[0, '#ffffff'], [0.55, '#f2f7ff'], [1, '#bccdf2']], [0, 70, 0, 270]) + rad('skin', [[0, '#fff0de'], [1, '#f2c9ac']]) + lin('horn', [[0, '#ffe9ae'], [1, '#dba455']]) + lin('rain', [[0, '#d8f5ff'], [1, '#6cb8f0']]),
  parts: [
    { svg: `<g fill="#8a5f62" stroke="${LINE}" stroke-width="4.5"><path d="M92 240V278C92 288 116 288 116 278V240Z"/><path d="M184 240V278C184 288 208 288 208 278V240Z"/></g>` },
    {
      svg: puffs([[150, 112, 46], [104, 124, 42], [196, 124, 42], [66, 160, 40], [234, 160, 40], [64, 206, 38], [236, 206, 38], [102, 236, 36], [198, 236, 36], [150, 240, 40], [150, 180, 70]], 'url(#wool)', WOOL)
        + `<g stroke="#a9bee8" stroke-width="4.6" fill="none">${curl(58, 158, 1.2)}${curl(56, 208, 1.1)}${curl(100, 246, 1.1)}${curl(242, 158, -1.2)}${curl(244, 208, -1.1)}${curl(200, 246, -1.1)}${curl(150, 254, 1)}${curl(94, 98, 1)}${curl(206, 98, -1)}</g>`,
    },
    { svg: { dark: head(f.dark), calm: head(f.calm), hurt: head(f.hurt) } },
  ],
};
