// 墨小章：噴墨汁時常常把自己也染黑
import { MON_DEFS, lin, rad, monsterFace } from './kit.js';

const LINE = '#8a2550';
const INK = '#2f2452';
const f = monsterFace({ x: [112, 188], y: 156, r: 14.5, mouth: [150, 192, 24], line: '#5e1c3e' });
const HEAD = 'M150 36C92 36 58 78 58 130C58 168 70 190 74 208H226C230 190 242 168 242 130C242 78 208 36 150 36Z';
const sucker = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffdbe8" stroke="#d9608f" stroke-width="2.4"/>`;
const head = face => `<path d="${HEAD}" fill="url(#skin)"/><g clip-path="url(#inHead)"><path d="M242 120C240 176 206 204 150 208H250Z" fill="#a8305e" opacity=".3"/>
<path d="M150 30H262V122C250 132 242 118 234 108C226 100 220 116 210 112C198 106 206 88 194 80C184 74 176 86 166 78C156 68 168 50 150 30Z" fill="${INK}"/><path d="M196 52C212 58 224 72 230 88" stroke="#7d6cb8" stroke-width="7" fill="none" opacity=".9"/><circle cx="84" cy="186" r="13" fill="${INK}"/><circle cx="102" cy="200" r="8" fill="${INK}"/><circle cx="218" cy="140" r="6" fill="${INK}"/>
<path d="M78 118C82 88 100 66 126 58" stroke="#fff" stroke-width="9" fill="none" opacity=".8"/></g><path d="M75 212C70 190 58 168 58 130C58 78 92 36 150 36C208 36 242 78 242 130C242 168 230 190 225 212" fill="none" stroke="${LINE}" stroke-width="5"/>${face}`;

export const inkling = {
  box: [0, 0, 300, 300],
  foot: 288,
  top: [150, 36],
  defs: MON_DEFS + rad('skin', [[0, '#ffd0e0'], [0.5, '#ff94b8'], [1, '#e2598c']], 'gradientUnits="userSpaceOnUse" cx="116" cy="80" r="190"') + lin('leg', [[0, '#f0709e'], [0.5, '#ff94b8'], [1, '#e2598c']]) + lin('inkLeg', [[0, '#5a4a92'], [1, '#2f2452']])
    + `<clipPath id="inHead"><path d="${HEAD}"/></clipPath>`,
  parts: [
    {
      pivot: [90, 200],
      sway: [4, 1.6],
      svg: `<path d="M78 192C60 212 32 210 20 194C14 182 28 174 34 182C40 188 34 194 30 192C36 236 74 246 106 224Z" fill="url(#leg)" stroke="${LINE}" stroke-width="5"/>`,
    },
    {
      pivot: [210, 200],
      sway: [-4, 1.6, 0.6],
      svg: `<path d="M222 192C240 212 268 210 280 194C286 182 272 174 266 182C260 188 266 194 270 192C264 236 226 246 194 224Z" fill="url(#inkLeg)" stroke="#191236" stroke-width="5"/><path d="M236 214C250 216 262 212 270 206" stroke="#8f7fd0" stroke-width="4" fill="none"/>`,
    },
    {
      svg: `<path d="M76 200C64 230 48 246 34 254C24 262 32 280 50 280C74 280 94 262 104 240C106 262 98 272 92 278C90 290 112 292 124 282C136 270 138 254 138 240H162C162 254 164 270 176 282C188 292 210 290 208 278C202 272 194 262 196 240C206 262 226 280 250 280C268 280 276 262 266 254C252 246 236 230 224 200Z" fill="url(#leg)" stroke="${LINE}" stroke-width="5"/><path d="M196 240C206 262 226 280 250 280C268 280 276 262 266 254C258 250 250 244 243 235C230 246 214 250 196 240Z" fill="${INK}"/><path d="M104 240C104 230 108 222 114 214M138 240V222M162 240V222M196 240C196 230 192 222 186 214" stroke="${LINE}" stroke-width="4" fill="none"/>
${sucker(62, 266)}${sucker(78, 254, 4)}${sucker(112, 276, 4)}${sucker(120, 262, 4)}${sucker(188, 276, 4)}${sucker(180, 262, 4)}`,
    },
    { svg: { dark: head(f.dark), calm: head(f.calm), hurt: head(f.hurt) } },
    { pivot: [250, 120], sway: [7, 1.3], svg: `<g fill="${INK}"><circle cx="264" cy="64" r="10"/><circle cx="284" cy="92" r="6.5"/><circle cx="256" cy="30" r="5.5"/></g><g fill="#8f7fd0"><circle cx="261" cy="60" r="2.6"/><circle cx="282" cy="90" r="1.8"/></g>` },
  ],
};
