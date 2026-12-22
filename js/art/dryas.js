// 德律雅：千年古樹的守護者。鹿角一樣的樹枝、青苔鬍子，額頭上的年輪長成了漩渦
import { MON_DEFS, SPIRAL, lin, linU, rad, tube, mirror, puffs, wisp, at, monsterFace } from './kit.js';

const BARK = '#46291f';
const LEAF = '#1c5a45';
const f = monsterFace({ x: [174, 266], y: 262, r: 20, mouth: [220, 312, 54], line: '#3a1f1a' });
const TRUNK = 'M146 392C158 352 126 318 124 262C122 194 160 158 220 156C280 158 318 194 316 262C314 318 282 352 294 392C314 398 338 402 360 420C338 426 318 422 304 414C300 422 290 427 280 428C274 419 266 415 258 415C250 425 236 430 220 430C204 430 190 425 182 415C174 415 166 419 160 428C150 427 140 422 136 414C122 422 102 426 80 420C102 402 126 398 146 392Z';
const leaf = (x, y, rot, s, fill = 'leaf') => `<use href="#oneLeaf" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="url(#${fill})" stroke="${LEAF}" stroke-width="${(3.8 / s).toFixed(1)}"/>`;
const tufts = pts => `<path d="${pts.map(([x, y]) => `M${x - 14} ${y}C${x - 10} ${y - 10} ${x - 2} ${y - 10} ${x} ${y}C${x + 3} ${y - 9} ${x + 11} ${y - 8} ${x + 14} ${y + 2}`).join('')}" stroke="#d3f59a" stroke-width="4.4" fill="none" opacity=".85"/>`;
const flower = (x, y, s = 1) => at(x, y, `<g fill="#ffb3cf" stroke="#a8466e" stroke-width="2.6">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-8" r="6" transform="rotate(${a})"/>`).join('')}</g><circle r="4.6" fill="#ffe27a" stroke="#a8466e" stroke-width="2"/>`, 0, s);

const antler = `${tube('M162 176C122 152 92 116 86 62', 17, 'url(#wood)', BARK, 5)}${tube('M116 138C92 132 70 114 58 86', 12, 'url(#wood)', BARK, 5)}${tube('M94 98C108 84 114 64 110 38', 11, 'url(#wood)', BARK, 5)}<path d="M150 164C122 146 100 116 93 76" stroke="#e3b58a" stroke-width="4.5" fill="none" opacity=".7"/>
${puffs([[84, 54, 22], [64, 66, 17], [104, 62, 16]], 'url(#crown)', LEAF, 4.5)}${puffs([[54, 88, 17], [40, 102, 13], [66, 104, 12]], 'url(#crown)', LEAF, 4.5)}${puffs([[112, 34, 17], [128, 44, 12], [98, 26, 11]], 'url(#crown)', LEAF, 4.5)}${tufts([[82, 52], [54, 88], [112, 32]])}`;
const arm = `${tube('M138 276C98 262 66 282 56 322', 22, 'url(#wood)', BARK, 5)}<path d="M126 268C98 262 76 274 66 296" stroke="#e3b58a" stroke-width="5" fill="none" opacity=".7"/>${tube('M84 278C72 262 58 256 42 256', 10, 'url(#wood)', BARK, 5)}${puffs([[54, 336, 24], [32, 324, 18], [78, 344, 19], [52, 358, 17]], 'url(#crown)', LEAF, 4.5)}${leaf(42, 256, 110, 0.34)}${leaf(42, 256, 60, 0.3, 'leafDk')}${tufts([[50, 334], [76, 344], [30, 322]])}`;

const trunk = face => `<path d="${TRUNK}" fill="url(#bark)"/><g clip-path="url(#inTrunk)"><path d="${wisp(140, 236, 150, 372, 11, -8)}${wisp(158, 300, 170, 412, 9, -5)}${wisp(300, 236, 290, 372, 11, 8)}${wisp(282, 300, 270, 412, 9, 5)}${wisp(196, 372, 194, 424, 8)}${wisp(244, 372, 246, 424, 8)}${wisp(116, 410, 160, 396, 7)}${wisp(324, 410, 280, 396, 7)}" fill="#6a4030" opacity=".75"/><path d="M316 210C322 300 280 350 296 420H380V200Z" fill="#5a3226" opacity=".35"/><path d="M140 250C142 216 156 194 178 180" stroke="#f0c79a" stroke-width="9" fill="none" opacity=".75"/></g><path d="${TRUNK}" fill="none" stroke="${BARK}" stroke-width="5.5"/>
<g transform="translate(220 212) scale(1.36)" stroke="#5c3527" stroke-width="3.2" fill="none"><path d="${SPIRAL}"/></g>
<g clip-path="url(#inTrunk)">${face}</g><path d="M206 286C210 280 230 280 234 286C234 294 228 298 220 298C212 298 206 294 206 286Z" fill="#8a5a42" stroke="${BARK}" stroke-width="3.6"/>`;

export const dryas = {
  box: [0, 0, 440, 440],
  foot: 428,
  top: [220, 74],
  defs: MON_DEFS + rad('bark', [[0, '#e0ae80'], [0.5, '#b57f58'], [1, '#7f5039']], 'gradientUnits="userSpaceOnUse" cx="180" cy="220" r="230"') + lin('wood', [[0, '#c89468'], [1, '#8c5a40']], 1, 1)
    + lin('crown', [[0, '#b9ec72'], [0.6, '#62bd62'], [1, '#2f8a58']]) + lin('leaf', [[0, '#3fa468'], [0.6, '#69cc78'], [1, '#b2ea84']]) + lin('leafDk', [[0, '#2b7d5b'], [1, '#58b871']])
    + linU('moss', [[0, '#a5dc6e'], [1, '#3f9a58']], [0, 326, 0, 404]) + '<path id="oneLeaf" d="M0 0C-26 10 -34 44 0 84C34 44 26 10 0 0Z"/>' + `<clipPath id="inTrunk"><path d="${TRUNK}"/></clipPath>`,
  parts: [
    { pivot: [180, 190], sway: [1.6, 3], svg: antler },
    { pivot: [260, 190], sway: [-1.6, 3], svg: mirror(antler, 220) },
    { pivot: [138, 276], sway: [4, 2.6], svg: arm },
    { pivot: [302, 276], sway: [-4, 2.6, 0.4], svg: mirror(arm, 220) },
    { svg: { dark: trunk(f.dark), calm: trunk(f.calm), hurt: trunk(f.hurt) } },
    {
      pivot: [220, 330],
      sway: [2, 2.2],
      svg: `<path d="M160 326C168 356 178 376 190 386C196 378 200 374 206 374C210 390 214 400 221 406C228 400 232 390 236 374C242 374 246 378 250 386C262 376 272 356 280 326C262 340 244 344 220 344C196 344 178 340 160 326Z" fill="url(#moss)" stroke="${LEAF}" stroke-width="4.5"/><path d="M182 346C186 356 190 364 194 368M208 350C210 360 212 370 216 378M232 350C230 360 230 368 228 376M258 346C254 356 252 362 248 368" stroke="#d8f59c" stroke-width="4" fill="none" opacity=".8"/>`,
    },
    {
      pivot: [220, 170],
      sway: [1.2, 2.2],
      svg: `${puffs([[146, 168, 30], [180, 146, 36], [222, 136, 40], [262, 146, 36], [294, 168, 30], [220, 162, 34]], 'url(#crown)', LEAF)}${tufts([[150, 164], [184, 142], [226, 128], [264, 144], [292, 168], [206, 168], [242, 166]])}${flower(168, 170, 1.1)}${flower(248, 118, 0.95)}${flower(286, 146, 0.9)}${leaf(224, 104, 200, 0.46)}${leaf(224, 104, 150, 0.4, 'leafDk')}`,
    },
    {
      // 肩膀上的蘑菇，角上的小鳥
      svg: `${at(128, 246, '<path d="M-7 4C-6 -8 -6 -10 -6 -16H6C6 -10 6 -8 8 4Z" fill="#f6ead0" stroke="#46291f" stroke-width="3.6"/><path d="M-22 -13C-22 -32 -9 -40 0 -40C9 -40 22 -32 22 -13C13 -8 -13 -8 -22 -13Z" fill="#f0705f" stroke="#7c2a2a" stroke-width="4"/><circle cx="-8" cy="-25" r="4.4" fill="#fff6d8"/><circle cx="7" cy="-21" r="3.4" fill="#fff6d8"/>', -30, 0.95)}
${at(346, 40, '<path d="M-22 6C-22 -14 -6 -24 8 -20C18 -17 22 -8 20 2C18 16 4 22 -8 20L-32 24L-24 12Z" fill="#ffd95a" stroke="#8a5a1e" stroke-width="4"/><path d="M-12 4C-4 12 6 10 10 0" fill="#f0a93c" stroke="#8a5a1e" stroke-width="3"/><circle cx="8" cy="-8" r="3" fill="#3a2418"/><path d="M19 -8L30 -4L19 1Z" fill="#f08a3c" stroke="#8a5a1e" stroke-width="3"/>', 0, 0.95)}`,
    },
  ],
};
