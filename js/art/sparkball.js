// 雷電球：靜電太強，靠近的東西都會黏在牠身上
import { MON_DEFS, rad, lin, at, star, monsterFace } from './kit.js';

const LINE = '#94530f';
const f = monsterFace({ x: [114, 186], y: 146, r: 14.5, mouth: [150, 182, 26], line: '#6a3a12' });
const BOLT = 'M10 -34L-14 4H0L-8 34L16 -6H2Z';
const bolt = (x, y, rot, s = 1) => `<path d="${BOLT}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="#fff27a" stroke="#9a5a12" stroke-width="${(4.5 / s).toFixed(1)}"/>`;
const body = face => `<path d="${star(150, 156, 130, 88, 11, -90)}" fill="url(#aura)" stroke="#34308e" stroke-width="5"/><path d="${star(150, 156, 112, 90, 11, -72)}" fill="#d8f2ff" opacity=".55"/><circle cx="150" cy="156" r="90" fill="url(#ball)" stroke="${LINE}" stroke-width="4.5"/><path d="M78 140C84 108 104 86 132 78" stroke="#fff" stroke-width="10" fill="none" opacity=".9"/><path d="M232 176C222 216 190 240 150 242" stroke="#d97a1e" stroke-width="9" fill="none" opacity=".45"/>${face}`;

export const sparkball = {
  box: [0, 0, 300, 300],
  foot: 288,
  fly: 10,
  top: [150, 34],
  defs: MON_DEFS + rad('ball', [[0, '#fffde0'], [0.5, '#ffec7a'], [1, '#ffbe3e']], 'cx=".4" cy=".32" r=".75"') + rad('aura', [[0, '#bfe4ff'], [0.75, '#8aa6ff'], [1, '#6a5ae6']], '') + lin('sock', [[0, '#ffffff'], [1, '#d5def2']]) + lin('leaf', [[0, '#69cc78'], [1, '#2f8a5a']]),
  parts: [
    { pivot: [150, 156], sway: [5, 0.9], svg: `${bolt(34, 74, -34, 1.05)}${bolt(268, 92, 40, 1)}${bolt(44, 236, -130, 0.9)}${bolt(262, 232, 128, 0.95)}` },
    { svg: { dark: body(f.dark), calm: body(f.calm), hurt: body(f.hurt) } },
    {
      pivot: [150, 156],
      sway: [2.4, 1.2],
      // 黏在身上的東西：襪子、葉子、鈕扣、羽毛
      svg: `${at(82, 230, '<path d="M-12 -30H14V-2C22 2 34 6 34 16C34 26 20 28 6 26C-8 24 -14 16 -13 4Z" fill="url(#sock)" stroke="#4a5a86" stroke-width="4.5"/><path d="M-12 -20H14M-13 -10H14" stroke="#ff6b7a" stroke-width="5"/>', 24, 0.95)}
${at(224, 74, '<path d="M0 26C-20 12 -22 -14 0 -34C22 -14 20 12 0 26Z" fill="url(#leaf)" stroke="#1f5f4b" stroke-width="4.5"/><path d="M0 30V-22M0 4L-9 -6M0 4L9 -6" stroke="#1f5f4b" stroke-width="3" fill="none"/>', 36, 0.95)}
${at(226, 214, '<circle r="17" fill="#7fb8ff" stroke="#2f5a9e" stroke-width="4.5"/><circle r="10" fill="none" stroke="#2f5a9e" stroke-width="2.6" opacity=".6"/><g fill="#2f5a9e"><circle cx="-4" cy="-4" r="2.4"/><circle cx="4" cy="-4" r="2.4"/><circle cx="-4" cy="4" r="2.4"/><circle cx="4" cy="4" r="2.4"/></g>')}
${at(78, 74, '<path d="M4 34C-16 12 -14 -18 10 -36C22 -14 20 12 4 34Z" fill="#fff" stroke="#6a78a8" stroke-width="4.5"/><path d="M6 40C2 14 4 -8 9 -26" stroke="#6a78a8" stroke-width="3" fill="none"/>', -40, 0.95)}`,
    },
  ],
};
