// 巴什姆：在沙海裡游泳的有角大蛇，打個哈欠就是一場沙塵暴
import { MON_DEFS, linU, lin, rad, tube, mirror, monsterFace } from './kit.js';

const LINE = '#6b2a1c';
const f = monsterFace({ x: [182, 258], y: 170, r: 19, mouth: [220, 216, 52], line: '#5a2218', fang: true });
const HOOD = 'M220 98C144 92 86 142 84 214C82 270 122 306 168 326H272C318 306 358 270 356 214C354 142 296 92 220 98Z';
const HEAD = 'M220 88C164 88 134 122 134 168C134 216 170 246 220 246C270 246 306 216 306 168C306 122 276 88 220 88Z';
const NECK = 'M178 226C152 296 154 372 168 422H272C286 372 288 296 262 226Z';
const horn = `<path d="M164 112C128 104 102 72 106 24C126 56 156 60 190 84Z" fill="url(#horn)" stroke="${LINE}" stroke-width="5"/><path d="M118 58C122 66 128 72 136 76M130 80L142 66M146 94L158 72" stroke="#b5803c" stroke-width="4" fill="none"/>`;
const eyeSpot = `<g transform="translate(116 238) rotate(24)"><ellipse rx="20" ry="28" fill="#ffd77a" stroke="${LINE}" stroke-width="4"/><ellipse rx="10" ry="16" fill="#2f9f98"/></g>`;
// 一排一排的小鱗片
const scales = (x0, x1, y0, y1) => {
  let d = '';
  for (let y = y0, r = 0; y < y1; y += 17, r++) for (let x = x0 + (r % 2 ? 11 : 0); x < x1; x += 22) d += `M${x} ${y}a11 11 0 0 0 22 0`;
  return d;
};
const loop = 'M308 402C300 344 344 312 376 328C402 342 408 370 406 404';

const head = face => `${horn}${mirror(horn, 220)}<path d="${HEAD}" fill="url(#skin)"/><g clip-path="url(#inHead)"><path d="M120 214C150 196 184 214 220 214C256 214 290 196 320 214V260H120Z" fill="#fff0cc" opacity=".95"/><path d="${scales(140, 300, 92, 122)}" stroke="#b5502c" stroke-width="3" fill="none" opacity=".55"/><path d="M148 168C150 136 168 114 196 104" stroke="#fff3c4" stroke-width="10" fill="none" opacity=".8"/><path d="M304 160C304 210 270 240 220 246H310Z" fill="#a03c22" opacity=".25"/></g><path d="${HEAD}" fill="none" stroke="${LINE}" stroke-width="5.5"/>
<path d="M208 194L212 200M232 194L228 200" stroke="${LINE}" stroke-width="5"/><g clip-path="url(#inHead)">${face}</g>
<path d="M220 104L238 126L220 150L202 126Z" fill="url(#gem)" stroke="#0f5a62" stroke-width="4.5"/><path d="M212 126L220 114" stroke="#eafffb" stroke-width="4"/>`;

export const bashmu = {
  box: [0, 0, 440, 440],
  foot: 428,
  top: [220, 74],
  defs: MON_DEFS + rad('skin', [[0, '#ffe08a'], [0.5, '#f7a94e'], [1, '#d5653a']], 'gradientUnits="userSpaceOnUse" cx="184" cy="126" r="180"') + rad('hood', [[0, '#f0934a'], [0.6, '#d5653a'], [1, '#a8432e']], '')
    + lin('horn', [[0, '#fff6dc'], [1, '#dba864']]) + lin('gem', [[0, '#8ff5e4'], [1, '#22989a']]) + linU('sand', [[0, '#fff0bf'], [0.45, '#f2cf86'], [1, '#d09a50']], [0, 384, 0, 436])
    + linU('coil', [[0, '#ffc468'], [1, '#d5653a']], [0, 320, 0, 430]) + `<clipPath id="inHead"><path d="${HEAD}"/></clipPath><clipPath id="inHood"><path d="${HOOD}"/></clipPath><clipPath id="inNeck"><path d="${NECK}"/></clipPath>`,
  parts: [
    { svg: `${tube(loop, 46, 'url(#coil)', LINE, 5)}<path d="${loop}" stroke="#fff0cc" stroke-width="9" fill="none" stroke-dasharray="2 21" opacity=".9"/><path d="M320 378C324 350 344 338 362 342" stroke="#fff3c4" stroke-width="7" fill="none" opacity=".7"/>` },
    {
      pivot: [70, 420],
      sway: [9, 1.5],
      svg: `<path d="M42 424C28 390 32 354 60 334C70 326 82 330 80 340C68 356 72 376 84 392C94 408 96 416 94 424Z" fill="url(#coil)" stroke="${LINE}" stroke-width="5"/><path d="M46 362L72 368M42 384L82 390M46 406L92 410" stroke="#fff0cc" stroke-width="6" opacity=".9"/><path d="M60 334C48 322 46 308 54 298C62 304 68 306 74 304C74 316 78 322 82 328Z" fill="url(#gem)" stroke="#0f5a62" stroke-width="4"/>`,
    },
    {
      pivot: [220, 400],
      sway: [1.8, 2.8],
      svg: `<path d="${HOOD}" fill="url(#hood)"/><g clip-path="url(#inHood)"><path d="${scales(78, 370, 118, 330)}" stroke="#8a3020" stroke-width="3" fill="none" opacity=".5"/><path d="M104 206C108 160 140 126 184 116" stroke="#ffd9a0" stroke-width="8" fill="none" opacity=".6"/></g><path d="${HOOD}" fill="none" stroke="${LINE}" stroke-width="5.5"/>${eyeSpot}${mirror(eyeSpot, 220)}`,
    },
    {
      svg: `<path d="${NECK}" fill="url(#skin)"/><g clip-path="url(#inNeck)"><path d="M192 226C178 300 178 380 188 426H252C262 380 262 300 248 226Z" fill="#fff0cc"/><path d="M180 266H260M178 288H262M178 310H262M178 332H262M178 354H262M180 376H260M182 398H258" stroke="#d9a566" stroke-width="4"/></g><path d="${NECK}" fill="none" stroke="${LINE}" stroke-width="5.5"/>`,
    },
    { pivot: [220, 330], sway: [1.8, 2.8], svg: { dark: head(f.dark), calm: head(f.calm), hurt: head(f.hurt) } },
    {
      svg: `<path d="M10 434C30 404 78 396 118 404C150 392 192 398 220 406C254 394 300 396 330 406C368 396 414 408 430 434Z" fill="url(#sand)" stroke="#9c6a34" stroke-width="5"/><path d="M52 420C68 412 88 412 104 418M200 422C220 414 240 414 258 420M326 422C344 414 366 414 382 420" stroke="#b9843f" stroke-width="4" fill="none" opacity=".75"/><path d="M36 416C52 408 72 406 92 408" stroke="#fffbe4" stroke-width="6" fill="none" opacity=".9"/><g fill="url(#sand)" stroke="#9c6a34" stroke-width="3.6"><circle cx="146" cy="386" r="7"/><circle cx="292" cy="382" r="8"/><circle cx="306" cy="364" r="5"/><circle cx="130" cy="372" r="4"/></g>`,
    },
  ],
};
