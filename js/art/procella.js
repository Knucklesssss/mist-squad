// 普洛塞菈：風暴巨鳥，拍一下翅膀就是一場颱風。翅膀上勾到了別人家曬的衣服
import { MON_DEFS, GOLD, lin, linU, rad, mirror, puffs, at, monsterFace } from './kit.js';

const LINE = '#232c6b';
const f = monsterFace({ x: [172, 268], y: 196, r: 21, mouth: [220, 600, 0], line: '#1c2458' });
const noMouth = s => s.replace(/<path d="M220 600[^>]*>/, '').replace(/<ellipse cx="220" cy="600"[^>]*>/, '');
const BODY = 'M220 104C152 104 122 156 120 232C118 318 156 380 220 384C284 380 322 318 320 232C318 156 288 104 220 104Z';
const wing = `<path d="M150 196C112 138 58 112 8 120C-2 136 6 152 20 160C4 166 0 184 12 196C2 206 6 224 22 230C18 246 32 260 52 256C58 278 84 288 108 276C128 284 146 274 154 254Z" fill="url(#wing)" stroke="${LINE}" stroke-width="5.5"/><path d="M20 160C52 156 82 164 106 182M12 196C46 190 78 196 104 210M22 230C54 220 82 222 108 232M52 256C74 246 94 244 116 250" stroke="#4a5cc0" stroke-width="5" fill="none"/><path d="M28 130C66 130 104 152 134 192" stroke="#cfe0ff" stroke-width="8" fill="none" opacity=".8"/>`;
const shirt = `<path d="M-16 -16L-34 -4L-25 11L-17 6V32H17V6L25 11L34 -4L16 -16C10 -9 -10 -9 -16 -16Z" fill="#fff" stroke="#5a5f98" stroke-width="4.5"/><path d="M-16 11H16M-16 22H16" stroke="#ff6b7a" stroke-width="5"/><path d="M-4 -30H4V-8H-4Z" fill="#ffcf4d" stroke="#8a5a22" stroke-width="3"/>`;
const beak = open => (open
  ? '<path d="M190 222C200 210 240 210 250 222L220 244Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="5"/><path d="M198 234L220 276L242 234L220 246Z" fill="#a8354a" stroke="#8a4f22" stroke-width="5"/>'
  : '<path d="M190 224C200 210 240 210 250 224C248 246 234 262 220 270C206 262 192 246 190 224Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="5"/><path d="M196 230C210 236 230 236 244 230" stroke="#8a4f22" stroke-width="4" fill="none"/><path d="M206 220C212 217 220 216 228 217" stroke="#fffbe0" stroke-width="4" fill="none"/>');
const body = (face, open) => `<path d="${BODY}" fill="url(#skin)"/><g clip-path="url(#inBody)"><path d="M220 168C196 132 136 140 126 200C124 236 148 254 176 250C160 280 160 340 184 390H256C280 340 280 280 264 250C292 254 316 236 314 200C304 140 244 132 220 168Z" fill="url(#chest)"/><path d="M136 220C138 164 158 128 198 116" stroke="#dbe6ff" stroke-width="10" fill="none" opacity=".8"/><path d="M320 240C318 320 284 370 220 384H330Z" fill="#1c2458" opacity=".25"/><path d="M178 296C186 304 194 304 200 296C206 304 214 304 220 296C226 304 234 304 240 296C246 304 254 304 262 296M184 362C190 368 198 368 204 362M236 362C242 368 250 368 256 362" stroke="#b4c4f0" stroke-width="4.5" fill="none"/></g><path d="${BODY}" fill="none" stroke="${LINE}" stroke-width="5.5"/>
<path d="M228 300L200 338H216L208 372L244 328H226L236 300Z" fill="#ffe45c" stroke="#b5702a" stroke-width="4.5"/><g clip-path="url(#inBody)">${face}</g>${beak(open)}`;

export const procella = {
  box: [0, 0, 440, 440],
  foot: 432,
  fly: 6,
  top: [220, 48],
  defs: MON_DEFS + GOLD + rad('skin', [[0, '#a9c0ff'], [0.5, '#6c86e6'], [1, '#3c4cae']], 'gradientUnits="userSpaceOnUse" cx="180" cy="160" r="230"') + lin('wing', [[0, '#8fa8f8'], [1, '#4356c0']]) + lin('chest', [[0, '#ffffff'], [1, '#dce6fc']])
    + linU('storm', [[0, '#b8b4e8'], [0.5, '#7f7cc4'], [1, '#514e96']], [0, 356, 0, 432]) + `<clipPath id="inBody"><path d="${BODY}"/></clipPath>`,
  parts: [
    { pivot: [146, 224], sway: [9, 1.5], svg: wing },
    { pivot: [294, 224], sway: [-9, 1.5], svg: `${mirror(wing, 220)}${at(394, 280, shirt, -8, 0.96)}` },
    {
      pivot: [220, 124],
      sway: [3, 1.9],
      svg: `<g fill="url(#wing)" stroke="${LINE}" stroke-width="5"><path d="M178 122C140 104 122 72 128 38C150 58 176 70 196 104Z"/><path d="M262 122C300 104 318 72 312 38C290 58 264 70 244 104Z"/><path d="M192 116C176 78 188 40 216 14C222 48 238 74 236 116Z"/></g><path d="M206 98C200 74 204 52 212 38M150 84C142 74 138 64 136 56M290 84C298 74 302 64 304 56" stroke="#cfe0ff" stroke-width="5" fill="none" opacity=".85"/>`,
    },
    { svg: { dark: body(noMouth(f.dark), false), calm: body(noMouth(f.calm), false), hurt: body(noMouth(f.hurt), true) } },
    {
      svg: `${puffs([[112, 402, 26], [156, 402, 30], [204, 406, 32], [252, 406, 32], [300, 400, 28], [338, 408, 20], [78, 410, 18]], 'url(#storm)', '#38356f')}<path d="M136 396C146 388 160 386 170 390M232 398C244 390 258 390 266 396M94 404C100 398 108 396 116 398" stroke="#e6e4ff" stroke-width="5" fill="none" opacity=".8"/>${[190, 250].map(x => `<path d="M-18 8C-20 -6 -9 -10 -7 0C-7 -14 7 -14 7 0C9 -10 20 -6 18 8C12 15 -12 15 -18 8Z" transform="translate(${x} 388)" fill="url(#gold)" stroke="#8a4f22" stroke-width="4.5"/>`).join('')}
<g fill="#ffe45c" stroke="#b5702a" stroke-width="4"><path d="M122 414L104 436H116L110 456L132 428H120L128 414Z" transform="translate(0 -20)"/><path d="M318 412L300 434H312L306 454L328 426H316L324 412Z" transform="translate(0 -20)"/></g>`,
    },
  ],
};
