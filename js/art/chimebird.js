// 風鈴鳥：叫聲像風鈴，沒人分得出牠是開心還是生氣
import { MON_DEFS, GOLD, lin, rad, mirror, monsterFace } from './kit.js';

const LINE = '#2c6a8e';
const BODY = 'M150 58C94 58 60 100 58 156C58 178 62 196 70 208C94 222 206 222 230 208C238 196 242 178 242 156C240 100 206 58 150 58Z';
const f = monsterFace({ x: [112, 188], y: 140, r: 14, mouth: [150, 300, 0], line: '#1f4c6a' });
const noMouth = s => s.replace(/<path d="M150 300[^>]*>/, '').replace(/<ellipse cx="150" cy="300"[^>]*>/, '');
const beak = open => (open
  ? '<path d="M132 158C140 150 160 150 168 158L150 172Z" fill="#ffc34d" stroke="#8a4f22" stroke-width="4"/><path d="M137 166L150 192L163 166L150 174Z" fill="#e8893a" stroke="#8a4f22" stroke-width="4"/>'
  : '<path d="M130 160C138 150 162 150 170 160C166 172 156 182 150 184C144 182 134 172 130 160Z" fill="#ffc34d" stroke="#8a4f22" stroke-width="4"/><path d="M134 164C144 168 156 168 166 164" stroke="#8a4f22" stroke-width="3" fill="none"/>');
const wing = `<path d="M66 132C38 120 14 134 6 160C14 162 18 166 18 172C14 180 14 188 18 194C26 194 32 198 34 204C48 210 66 204 78 190Z" fill="url(#wing)" stroke="${LINE}" stroke-width="5"/><path d="M58 148C44 146 32 150 24 158M62 166C50 168 40 174 34 182" stroke="#fff" stroke-width="4.5" fill="none" opacity=".85"/>`;
const body = (face, open) => `<path d="M136 66C120 40 128 22 146 12C144 26 150 32 156 36C158 26 168 20 178 20C172 34 174 50 164 66Z" fill="url(#wing)" stroke="${LINE}" stroke-width="4.5"/>
<path d="${BODY}" fill="url(#glass)"/><g clip-path="url(#inBody)"><path d="M50 184C80 170 100 196 124 184C146 172 160 196 184 184C206 174 224 190 250 180V230H50Z" fill="#ff8f9e" opacity=".9"/><path d="M50 196C80 184 100 208 124 196C146 186 160 208 184 196C206 188 224 202 250 194" stroke="#fff" stroke-width="5" fill="none" opacity=".9"/><g fill="#ff8f9e"><circle cx="92" cy="96" r="6"/><circle cx="214" cy="106" r="7"/><circle cx="184" cy="82" r="5"/></g><path d="M76 146C80 110 100 86 128 76" stroke="#fff" stroke-width="11" fill="none" opacity=".92"/><path d="M226 120C234 150 230 180 220 206" stroke="#fff" stroke-width="6" fill="none" opacity=".5"/></g><path d="${BODY}" fill="none" stroke="${LINE}" stroke-width="5"/><path d="M68 206C94 220 206 220 232 206" stroke="#e8fbff" stroke-width="5" fill="none"/>${noMouth(face)}${beak(open)}`;

export const chimebird = {
  box: [0, 0, 300, 300],
  foot: 290,
  fly: 14,
  top: [150, 22],
  defs: MON_DEFS + GOLD + rad('glass', [[0, '#f4ffff'], [0.5, '#b8ecfb'], [1, '#74c0ea']], 'gradientUnits="userSpaceOnUse" cx="118" cy="98" r="160"') + lin('wing', [[0, '#8fe0f4'], [1, '#4a9fd8']]) + lin('paper', [[0, '#fffdf4'], [1, '#ffe9c8']])
    + `<clipPath id="inBody"><path d="${BODY}"/></clipPath>`,
  parts: [
    { pivot: [74, 168], sway: [12, 0.6], svg: wing },
    { pivot: [226, 168], sway: [-12, 0.6], svg: mirror(wing, 150) },
    {
      pivot: [150, 210],
      sway: [11, 1.7],
      svg: '<path d="M150 206V240" stroke="#d9536a" stroke-width="4.5"/><circle cx="150" cy="226" r="9" fill="url(#gold)" stroke="#8a4f22" stroke-width="4"/><path d="M130 240H170V288C160 282 150 292 130 286Z" fill="url(#paper)" stroke="#a5644a" stroke-width="4.5"/><path d="M140 262C140 252 158 252 158 262C158 270 146 270 147 263C148 259 153 260 153 263" stroke="#d9536a" stroke-width="3.6" fill="none"/>',
    },
    { svg: { dark: body(f.dark), calm: body(f.calm), hurt: body(f.hurt, true) } },
  ],
};
