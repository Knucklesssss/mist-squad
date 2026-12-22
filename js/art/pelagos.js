// 佩菈歌：人魚歌姬。淡藍漸層長髮、珍珠和貝殼髮飾、會發光的鱗片。一唱歌就引來魚群
import { BOX, FOOT, NECK, SKINS, lin, linU, rad, tube, mirror, at, wisp, faceDefs, face, fringe, fringeDefs, eyes, palm } from './kit.js';

const HAIR = '#2c5a93';
const SEA = '#17607c';
const skin = SKINS.pale;
const e = eyes({ kind: 'droopy', iris: ['#0f2d66', '#2a68bd', '#5cc4ef', '#dcfbff'], lash: '#26406e' });
const pearl = (x, y, r = 6.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pearl)" stroke="#8a7fb4" stroke-width="2.6"/>`;

const fin = `<path d="M118 192C92 172 60 166 26 172C42 182 48 192 48 203C36 206 28 216 25 230C42 228 56 232 67 241C64 250 64 258 67 267C88 262 106 250 120 236Z" fill="url(#fin)" stroke="${SEA}" stroke-width="4.5"/><path d="M110 202C90 188 70 180 48 178M108 214C88 208 66 208 44 216M110 228C96 232 84 242 76 254" stroke="#3a9fb4" stroke-width="3.4" fill="none"/>`;
// 音符，中心在符頭
const note = `<path d="M9 0V-38C16 -28 28 -26 28 -12" fill="none" stroke="#2f5f9a" stroke-width="10"/><ellipse rx="11" ry="8.5" transform="rotate(-18)" fill="#2f5f9a" stroke="#2f5f9a" stroke-width="5"/><path d="M9 0V-38C16 -28 28 -26 28 -12" fill="none" stroke="#fff3a8" stroke-width="4.5"/><ellipse rx="10" ry="7.5" transform="rotate(-18)" fill="#fff3a8"/>`;

const head = eye => `${fin}${mirror(fin)}${face(skin, '<use href="#bangs"/><use href="#lock"/><use href="#lockR"/>')}${eye}
<path d="M195 262C196 255 224 255 225 262C227 279 219 289 210 289C201 289 193 279 195 262Z" fill="#a8354a" stroke="#8c3b41" stroke-width="3.6"/><path d="M200 280C204 273 216 273 220 280C217 285 214 287 210 287C206 287 203 285 200 280Z" fill="#ff8f94"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lock" fill="url(#hairLong)"/><use href="#lockR" fill="url(#hairLong)"/></g>
<path d="M100 178C90 206 92 232 98 254C102 276 94 296 92 318M320 178C330 206 328 232 322 254C318 276 326 296 328 318" stroke="#ffffff" stroke-width="5" fill="none" opacity=".7"/><path d="M112 186C106 214 114 238 112 262C110 284 102 300 104 326M308 186C314 214 306 238 308 262C310 284 318 300 316 326" stroke="#5a93cc" stroke-width="3.6" fill="none" opacity=".7"/>
${fringe({
    line: HAIR, dark: '#6aa6da', light: '#ffffff',
    strands: wisp(104, 200, 184, 74, 8, -16) + wisp(122, 176, 190, 76, 6, -12) + wisp(142, 192, 198, 76, 7, -12) + wisp(166, 164, 204, 78, 5, -7) + wisp(192, 144, 208, 80, 4, -3)
      + wisp(316, 200, 236, 74, 8, 16) + wisp(298, 176, 230, 76, 6, 12) + wisp(278, 192, 222, 76, 7, 12) + wisp(254, 164, 216, 78, 5, 7) + wisp(228, 144, 212, 80, 4, 3),
  })}
<path d="M141 170C151 160 166 158 179 163M279 170C269 160 254 158 241 163" stroke="#4a7fb8" stroke-width="4.2" fill="none"/>
${[[122, 116], [138, 102], [156, 92], [175, 85], [195, 81], [215, 80], [235, 82], [254, 87], [272, 94], [288, 104], [302, 117]].map(([x, y]) => pearl(x, y)).join('')}
<g transform="translate(112 138) rotate(-34)"><path d="M0 22C-14 18 -30 4 -28 -10C-26 -22 -14 -22 -10 -18C-6 -28 6 -28 10 -18C14 -22 26 -22 28 -10C30 4 14 18 0 22Z" fill="url(#shell)" stroke="#a8466e" stroke-width="4"/><path d="M0 18V-18M-4 17L-17 -12M4 17L17 -12" stroke="#d9729a" stroke-width="3" fill="none"/>${pearl(0, 20, 8)}</g>`;

// 尾巴上一排一排的鱗片
const scales = Array.from({ length: 9 }, (_, r) => Array.from({ length: 13 }, (_, i) => {
  const x = 140 + i * 18 + (r % 2 ? 9 : 0);
  const y = 368 + r * 13;
  return `M${x} ${y}a9 9 0 0 0 18 0`;
}).join('')).join('');
const TAIL = 'M168 346C150 386 156 432 190 458C228 486 294 482 326 450C338 438 346 422 350 406L328 396C320 414 306 426 288 426C264 426 252 406 254 382C255 370 254 358 250 346Z';

export const pelagos = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [82, 58, 256],
  defs: faceDefs(skin) + e.defs
    + linU('hair', [[0, '#eefaff'], [0.5, '#b4e2fa'], [1, '#7dc1ee']], [190, 60, 225, 240])
    + linU('hairLong', [[0, '#c9ecfd'], [0.5, '#8ecdf3'], [1, '#a99df0']], [0, 150, 0, 370])
    + linU('hairBack', [[0, '#7dbbe6'], [0.5, '#6aa6e0'], [1, '#9d8ce8']], [0, 90, 0, 430])
    + lin('fin', [[0, '#d9fffa'], [0.6, '#86e6e0'], [1, '#4bbccc']]) + linU('tail', [[0, '#4bd0d0'], [0.5, '#2a93c4'], [1, '#5a62cc']], [170, 346, 320, 470])
    + lin('top', [[0, '#ffffff'], [1, '#c5e4f8']]) + lin('shell', [[0, '#ffd9e6'], [1, '#ff94b8']]) + rad('pearl', [[0, '#ffffff'], [0.55, '#ffeef6'], [1, '#cdb4e2']])
    + rad('spark', [[0, '#ffffff'], [0.35, '#c8fff6', 0.9], [1, '#7ffff0', 0]], '') + `<clipPath id="inTail"><path d="${TAIL}"/></clipPath>`
    + fringeDefs('M210 60C150 58 108 90 97 144C89 178 86 204 90 232C106 219 117 200 121 178C125 190 131 200 141 208C151 189 167 172 185 158C197 148 205 136 209 119C213 136 223 148 235 158C253 172 269 189 279 208C289 200 295 190 299 178C303 200 314 219 330 232C334 204 331 178 323 144C312 90 270 58 210 60Z')
    + '<path id="lock" d="M99 156C84 192 80 224 88 252C94 274 82 292 80 314C78 336 90 350 84 370C108 362 120 340 116 314C113 293 123 275 125 252C127 222 125 196 119 170Z"/><use id="lockR" href="#lock" transform="translate(420 0) scale(-1 1)"/>',
  parts: [
    {
      group: 'head',
      pivot: [210, 150],
      sway: [2.4, 3.6],
      svg: `<path d="M210 58C128 56 80 108 78 186C76 226 56 250 44 284C32 320 42 346 28 376C20 392 6 402 -8 408C20 418 50 412 68 396C66 414 56 428 42 438C76 444 108 430 122 404C132 410 144 410 154 404H280C292 410 304 408 314 400C330 410 354 412 372 402C360 396 352 386 350 374C364 378 380 376 392 368C374 358 368 338 368 318C368 286 344 244 342 186C340 108 292 56 210 58Z" fill="url(#hairBack)" stroke="${HAIR}" stroke-width="5"/><path d="M80 240C62 272 54 302 60 332C62 356 50 378 34 394M100 270C84 304 84 336 90 362C94 384 84 404 72 418M342 244C356 276 360 302 354 328C352 344 356 356 364 364" stroke="#4a78c0" stroke-width="5" fill="none" opacity=".6"/><path d="M62 276C50 306 54 330 48 352" stroke="#d9f2ff" stroke-width="6" fill="none" opacity=".75"/>`,
    },
    {
      pivot: [338, 404],
      sway: [9, 2.4],
      svg: `<path d="M326 410C314 378 326 344 356 318C370 344 372 366 364 388C384 372 410 368 438 378C426 406 398 424 368 426C352 427 336 422 326 410Z" fill="url(#fin)" stroke="${SEA}" stroke-width="4.5"/><path d="M340 402C338 380 344 358 354 342M350 408C372 402 396 396 416 390M344 404C356 392 362 384 366 376" stroke="#3a9fb4" stroke-width="3.4" fill="none"/>`,
    },
    {
      svg: `<path d="${TAIL}" fill="url(#tail)"/><g clip-path="url(#inTail)"><path d="${scales}" fill="none" stroke="#c4fff4" stroke-width="2.6" opacity=".55"/><path d="M168 346C150 386 156 432 190 458C228 486 294 482 326 450L330 480H140V346Z" fill="none" stroke="#24307e" stroke-width="22" opacity=".28"/><path d="M186 362C176 392 184 422 208 440C232 456 268 458 292 446" stroke="#ddfff8" stroke-width="7" fill="none" opacity=".55"/></g><path d="${TAIL}" fill="none" stroke="${SEA}" stroke-width="5"/>
<g fill="url(#spark)">${[[196, 394, 12], [222, 372, 10], [214, 424, 13], [250, 446, 12], [288, 450, 11], [322, 430, 10], [180, 420, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
    },
    {
      group: 'body',
      svg: `<path d="M180 290C172 314 168 336 168 352C178 364 190 354 200 362C208 354 218 354 224 362C234 354 246 364 254 352C254 336 248 314 240 290Z" fill="url(#top)" stroke="#5b86bd" stroke-width="4.5"/>
<path d="M172 340C186 350 198 342 210 350C222 342 236 350 250 340" stroke="#8fd3f0" stroke-width="5" fill="none"/><path d="M188 316L184 338M232 316L238 338" stroke="#a9c8e6" stroke-width="3" fill="none"/>
<path d="M170 350C148 350 130 362 122 382C140 386 160 380 176 366Z" fill="url(#fin)" stroke="${SEA}" stroke-width="4"/><path d="M250 350C268 350 284 358 294 374C278 380 260 376 248 364Z" fill="url(#fin)" stroke="${SEA}" stroke-width="4"/>
${tube('M174 314C146 330 144 352 178 344', 15, skin.fill[1], skin.line, 4)}${at(190, 338, palm(skin.fill[1], skin.line), 78, 0.76)}
<path d="M210 290C186 286 164 294 152 312C158 324 166 318 172 328C180 320 188 322 194 332C200 324 206 324 210 330C214 324 220 324 226 332C232 322 240 320 248 328C254 318 262 324 268 312C256 294 234 286 210 290Z" fill="url(#top)" stroke="#5b86bd" stroke-width="4.5"/>
${[[186, 304], [198, 309], [222, 309], [234, 304]].map(([x, y]) => pearl(x, y, 5)).join('')}${pearl(210, 314, 9)}`,
    },
    {
      group: 'body',
      pivot: [250, 318],
      act: [-16, 8, -16],
      svg: `${tube('M250 318C280 330 310 324 334 304', 15, skin.fill[1], skin.line, 4)}<path d="M316 306L330 322" stroke="#8a7fb4" stroke-width="11"/><path d="M316 306L330 322" stroke="#fff4fa" stroke-width="5"/>${at(346, 292, palm(skin.fill[1], skin.line), 30, 0.95)}`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
    { pivot: [330, 330], sway: [5, 1.7], svg: `${at(384, 250, note, 8, 0.92)}${at(420, 206, note, -10, 0.66)}` },
  ],
};
