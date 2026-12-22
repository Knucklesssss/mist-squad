// 泡泡魨：一緊張就鼓起來，所以一直都很緊張
import { MON_DEFS, lin, rad, mirror, monsterFace } from './kit.js';

const LINE = '#8a4418';
const BODY = 'M150 58C84 58 42 104 42 164C42 226 88 266 150 266C212 266 258 226 258 164C258 104 216 58 150 58Z';
const f = monsterFace({ x: [100, 200], y: 146, r: 15, mouth: [150, 182, 26], line: '#6e3614' });
// 沿著身體一圈的刺
const spikes = Array.from({ length: 18 }, (_, i) => {
  const a = ((i * 20 + 10) * Math.PI) / 180;
  const p = (d, r) => `${(150 + (106 + r) * Math.cos(a + d)).toFixed(1)} ${(162 + (102 + r) * Math.sin(a + d)).toFixed(1)}`;
  return `M${p(-0.1, -6)}L${p(0, 24)}L${p(0.1, -6)}Z`;
}).join('');
const fin = `<path d="M54 172C30 152 6 156 0 176C10 180 14 188 12 196C24 212 46 208 62 196Z" fill="url(#fin)" stroke="${LINE}" stroke-width="4.5"/><path d="M50 178C38 172 24 170 12 174M52 190C42 192 32 194 24 196" stroke="#c9702a" stroke-width="3.4" fill="none"/>`;
const body = face => `<path d="${spikes}" fill="#fff3c8" stroke="${LINE}" stroke-width="4"/><path d="${BODY}" fill="url(#skin)"/>
<g clip-path="url(#inBody)"><path d="M30 178C70 158 104 176 150 176C196 176 230 158 270 178V280H30Z" fill="url(#belly)"/><g fill="#d97b2a" opacity=".6"><ellipse cx="118" cy="88" rx="15" ry="10" transform="rotate(-14 118 88)"/><ellipse cx="172" cy="82" rx="12" ry="8"/><ellipse cx="206" cy="102" rx="11" ry="8" transform="rotate(24 206 102)"/><ellipse cx="78" cy="112" rx="10" ry="8" transform="rotate(-30 78 112)"/><ellipse cx="148" cy="106" rx="8" ry="6"/></g>
<g fill="#e7c9a0"><circle cx="104" cy="226" r="4"/><circle cx="128" cy="240" r="4"/><circle cx="172" cy="240" r="4"/><circle cx="196" cy="226" r="4"/><circle cx="150" cy="222" r="4"/></g><path d="M60 140C68 104 92 82 126 74" stroke="#fffbe0" stroke-width="10" fill="none" opacity=".85"/><path d="M256 170C250 226 210 258 150 262H270Z" fill="#c98a4a" opacity=".28"/></g><path d="${BODY}" fill="none" stroke="${LINE}" stroke-width="5"/>${face}
<path d="M76 116C82 124 82 130 78 134C73 136 69 131 70 126C71 122 73 119 76 116Z" fill="#c4f1ff" stroke="#4a9ac8" stroke-width="2.8"/>`;

export const puffer = {
  box: [0, 0, 300, 300],
  foot: 288,
  fly: 10,
  top: [150, 44],
  defs: MON_DEFS + rad('skin', [[0, '#fff0a0'], [0.5, '#ffd05a'], [1, '#ef9a3a']], 'gradientUnits="userSpaceOnUse" cx="114" cy="96" r="170"') + lin('belly', [[0, '#fffdf4'], [1, '#f4dcbc']]) + lin('fin', [[0, '#ffe08a'], [1, '#f29a3e']])
    + `<clipPath id="inBody"><path d="${BODY}"/></clipPath>`,
  parts: [
    { pivot: [58, 184], sway: [13, 0.7], svg: fin },
    { pivot: [242, 184], sway: [-13, 0.7], svg: mirror(fin, 150) },
    { svg: { dark: body(f.dark), calm: body(f.calm), hurt: body(f.hurt) } },
    { pivot: [230, 60], sway: [6, 2.7], svg: '<g fill="#d8f6ff" fill-opacity=".35" stroke="#e6fbff" stroke-width="3.6"><circle cx="262" cy="52" r="13"/><circle cx="282" cy="24" r="8"/><circle cx="246" cy="22" r="6"/></g><path d="M255 48C256 45 258 43 261 42" stroke="#fff" stroke-width="3" fill="none"/>' },
  ],
};
