// 霧螢蟲：屁股會發光，但電量只夠亮到晚上九點
import { MON_DEFS, lin, rad, mirror, monsterFace } from './kit.js';

const SHELL = '#262c5e';
const f = monsterFace({ x: [122, 178], y: 132, r: 13.5, mouth: [150, 164, 24], line: '#2a2850' });
const wing = `<path d="M118 172C84 130 40 112 14 130C0 150 18 180 52 188C30 192 18 208 28 224C46 240 88 226 122 196Z" fill="url(#wing)" stroke="#6f86c4" stroke-width="4"/><path d="M110 172C82 152 54 144 34 146M112 188C90 194 66 204 48 212" stroke="#a9bfee" stroke-width="3.4" fill="none"/>`;
const feeler = `<path d="M124 78C116 50 100 34 78 34" stroke="${SHELL}" stroke-width="12" fill="none"/><path d="M124 78C116 50 100 34 78 34" stroke="#7f8fe0" stroke-width="4" fill="none"/><circle cx="74" cy="36" r="12" fill="url(#lamp)" stroke="${SHELL}" stroke-width="4.5"/>`;
const head = face => `${feeler}${mirror(feeler, 150)}<path d="M150 66C104 66 78 98 78 138C78 178 108 200 150 200C192 200 222 178 222 138C222 98 196 66 150 66Z" fill="url(#shell)" stroke="${SHELL}" stroke-width="5"/>
<path d="M150 104C110 100 92 122 92 146C94 176 118 190 150 190C182 190 206 176 208 146C208 122 190 100 150 104Z" fill="url(#skin)"/><path d="M96 104C106 88 122 80 140 78" stroke="#d7ddff" stroke-width="7" fill="none" opacity=".85"/>${face}`;

export const fogfly = {
  box: [0, 0, 300, 300],
  foot: 286,
  fly: 16,
  top: [150, 56],
  defs: MON_DEFS
    + rad('shell', [[0, '#a4b1ff'], [0.5, '#6b7ad6'], [1, '#404a9c']], 'gradientUnits="userSpaceOnUse" cx="124" cy="96" r="130"') + rad('skin', [[0, '#fff6e6'], [1, '#f4d9c4']])
    + rad('lamp', [[0, '#ffffff'], [0.4, '#fbffa0'], [1, '#c4ec4a']], 'cx=".42" cy=".4" r=".7"') + rad('halo', [[0, '#f4ff8a', 0.85], [0.5, '#e6ff70', 0.35], [1, '#e6ff70', 0]], '')
    + lin('wing', [[0, '#ffffff', 0.92], [1, '#b9d8ff', 0.75]]),
  parts: [
    { pivot: [120, 186], sway: [8, 0.5], svg: wing },
    { pivot: [180, 186], sway: [-8, 0.5], svg: mirror(wing, 150) },
    {
      pivot: [150, 196],
      sway: [4, 1.9],
      svg: `<circle cx="150" cy="232" r="66" fill="url(#halo)"/><path d="M118 186C100 210 98 244 118 266C134 284 166 284 182 266C202 244 200 210 182 186Z" fill="url(#lamp)" stroke="${SHELL}" stroke-width="5"/><path d="M112 196C134 208 166 208 188 196L182 184H118Z" fill="#4a559f"/><path d="M106 216C132 230 168 230 194 216M106 240C132 254 168 254 194 240" stroke="#8fb82e" stroke-width="5" fill="none" opacity=".75"/><path d="M118 220C114 236 118 250 126 260" stroke="#fff" stroke-width="7" fill="none"/>
<path d="M118 206C104 212 98 222 98 232M182 206C196 212 202 222 202 232" stroke="${SHELL}" stroke-width="6" fill="none"/>`,
    },
    { svg: { dark: head(f.dark), calm: head(f.calm), hurt: head(f.hurt) } },
  ],
};
