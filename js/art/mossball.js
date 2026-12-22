// 苔球菇：圓滾滾的蘑菇，被踩到會「噗」一聲，而且很記仇
import { MON_DEFS, lin, rad, monsterFace } from './kit.js';

const CAP = 'M40 186C34 100 86 44 150 44C214 44 266 100 260 186C250 204 236 204 226 192C216 208 198 208 188 194C178 210 160 210 150 195C140 210 122 210 112 194C102 208 84 208 74 192C64 204 50 204 40 186Z';
const face = monsterFace({ x: [119, 181], y: 231, r: 12.5, mouth: [150, 254, 24] });
const body = f => `<g fill="#c99b6e" stroke="#6b4638" stroke-width="4.5"><ellipse cx="114" cy="276" rx="22" ry="12"/><ellipse cx="186" cy="276" rx="22" ry="12"/></g>
<path d="M70 190C64 252 100 281 150 281C200 281 236 252 230 190C222 160 78 160 70 190Z" fill="url(#stem)" stroke="#6b4638" stroke-width="4.5"/>
<path d="M74 196C100 216 200 216 226 196L228 186H72Z" fill="#c49a70" opacity=".55"/>${f}`;

export const mossball = {
  box: [0, 0, 300, 300],
  foot: 286,
  top: [150, 34],
  defs: MON_DEFS
    + rad('cap', [[0, '#d9f573'], [0.35, '#93cb55'], [0.75, '#4f9450'], [1, '#2e6a48']], 'gradientUnits="userSpaceOnUse" cx="112" cy="78" r="190"')
    + rad('stem', [[0, '#fffaea'], [0.65, '#fbe8c6'], [1, '#dcb588']], 'gradientUnits="userSpaceOnUse" cx="130" cy="210" r="110"')
    + lin('leaf', [[0, '#3fa468'], [0.6, '#69cc78'], [1, '#b2ea84']])
    + `<clipPath id="inCap"><path d="${CAP}"/></clipPath>`,
  parts: [
    { svg: { dark: body(face.dark), calm: body(face.calm), hurt: body(face.hurt) } },
    {
      pivot: [150, 200],
      sway: [1.6, 2.2],
      svg: `<path d="M150 46C146 30 132 20 114 22C118 38 132 48 150 46ZM150 46C152 26 168 14 190 18C186 36 170 48 150 46Z" fill="url(#leaf)" stroke="#2c5d40" stroke-width="4"/>
<path d="${CAP}" fill="url(#cap)"/>
<g clip-path="url(#inCap)">
<path d="M270 60C262 150 220 186 120 188C160 196 230 214 280 200Z" fill="#245a44" opacity=".38"/>
<g fill="#f4fbc0"><ellipse cx="104" cy="106" rx="24" ry="19" transform="rotate(-24 104 106)"/><ellipse cx="172" cy="80" rx="17" ry="12" transform="rotate(10 172 80)"/><ellipse cx="206" cy="136" rx="21" ry="18" transform="rotate(28 206 136)"/><ellipse cx="62" cy="160" rx="12" ry="15"/><ellipse cx="146" cy="150" rx="14" ry="11"/><ellipse cx="248" cy="172" rx="8" ry="13"/></g>
<g fill="#c4dd86" opacity=".9"><path d="M84 116C92 124 112 122 126 100C128 112 118 124 104 126C94 127 86 122 84 116Z"/><path d="M188 146C198 154 216 152 226 136C230 148 220 156 208 156C198 156 190 152 188 146Z"/></g>
<path d="M66 124C72 96 92 74 118 62" stroke="#f6ffcf" stroke-width="7" fill="none" opacity=".8"/>
</g>
<path d="${CAP}" fill="none" stroke="#2c5d40" stroke-width="5"/>`,
    },
  ],
};
