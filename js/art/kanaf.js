// 卡娜芙：金色雙馬尾、歪掉的光環、一對小翅膀、比自己還高的長矛。很認真，但站不太穩
import { BOX, FOOT, NECK, SKINS, GOLD, SHOE, lin, linU, rad, star, tube, mirror, at, wisp, faceDefs, face, fringe, fringeDefs, eyes, fist } from './kit.js';

const HAIR = '#8f5a24';
const BLUE = '#2b5f9e';
const WING = '#7f93c4';
const skin = SKINS.fair;
const e = eyes({ iris: ['#0d3777', '#2a7bd2', '#66c6fb', '#e2faff'], lash: '#4a2c1e' });

const bow = `<path d="M0 0C-14 -20 -36 -22 -40 -10C-42 4 -32 16 -18 14C-10 12 -4 6 0 0ZM0 0C14 -20 36 -22 40 -10C42 4 32 16 18 14C10 12 4 6 0 0Z" fill="#6cc3f7" stroke="${BLUE}" stroke-width="4"/><path d="M-32 -8C-24 -8 -14 -4 -6 0M32 -8C24 -8 14 -4 6 0" stroke="#d6f3ff" stroke-width="3.4" fill="none"/><circle r="8" fill="url(#gold)" stroke="#8a4f22" stroke-width="3.6"/>`;
const tail = `<path d="M118 92C84 66 44 78 28 116C6 162 22 206 8 252C2 272 -8 284 -20 292C2 298 22 292 36 280C36 296 32 308 22 320C48 314 68 298 78 274C92 240 84 204 98 172C106 150 118 136 132 126Z" fill="url(#hair)" stroke="${HAIR}" stroke-width="5"/>
<path d="${wisp(104, 92, 32, 190, 9, 22)}${wisp(32, 190, 14, 274, 8, -5)}${wisp(116, 108, 60, 200, 9, 18)}${wisp(60, 200, 46, 292, 8, -4)}" fill="#c57f2c" opacity=".6"/><path d="M88 88C62 86 44 104 36 132" stroke="#fffbe0" stroke-width="8" fill="none" opacity=".85"/>`;
const wing = `<path d="M182 326C158 292 112 274 62 280C52 292 56 304 68 310C50 310 40 320 48 332C54 340 64 342 72 340C58 344 54 356 64 364C72 370 84 368 92 364C86 374 92 384 104 382C136 382 166 366 184 346Z" fill="url(#wing)" stroke="${WING}" stroke-width="4.5"/><path d="M76 296C104 296 130 304 152 318M82 326C106 324 130 326 152 332M100 352C120 350 140 346 158 340" stroke="#b9c8ea" stroke-width="4" fill="none"/>`;

const head = eye => `${face(skin, '<use href="#bangs"/><use href="#lock"/><use href="#lockR"/>')}${eye}
<path d="M196 266C203 259 217 259 224 266C226 277 219 285 210 285C201 285 194 277 196 266Z" fill="#a8354a" stroke="#8c3b41" stroke-width="3.6"/><path d="M200 279C205 273 215 273 220 279C217 283 214 285 210 285C206 285 203 283 200 279Z" fill="#ff8f94"/><path d="M200 264.5H220L217 269H203Z" fill="#fff"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lock" fill="url(#hair)"/><use href="#lockR" fill="url(#hair)"/></g>
${fringe({
    line: HAIR, dark: '#cf8a34', light: '#fffbe2',
    strands: wisp(114, 178, 172, 78, 6, -8) + wisp(136, 206, 184, 76, 6, -8) + wisp(160, 164, 198, 74, 5, -6) + wisp(180, 192, 206, 74, 5, -4) + wisp(210, 210, 210, 74, 7, 0)
      + wisp(306, 178, 248, 78, 6, 8) + wisp(284, 206, 236, 76, 6, 8) + wisp(260, 164, 222, 74, 5, 6) + wisp(240, 192, 214, 74, 5, 4),
  })}
<path d="M140 165L183 176M280 165L237 176" stroke="#a8652a" stroke-width="5" fill="none"/>
<path d="M304 146C296 158 294 166 299 171C304 175 311 172 312 165C312 159 309 153 304 146Z" fill="#a9e6ff" stroke="#4a90c8" stroke-width="3"/>
${at(112, 104, bow, -38, 0.92)}${at(308, 104, bow, 38, 0.92)}`;

const boot = `<path d="M184 384L182 426H206L207 384Z" fill="#ffe3d2" stroke="${skin.line}" stroke-width="3.5"/><path d="${SHOE}" fill="url(#white)" stroke="${WING}" stroke-width="4.5"/><path d="M172 416C184 422 198 422 210 416L209 432C198 437 186 437 174 432Z" fill="#6cc3f7" stroke="${BLUE}" stroke-width="3.6"/><path d="M172 430C160 418 146 416 140 422C142 430 150 434 156 434C150 438 152 446 160 446C166 446 172 442 175 438Z" fill="url(#wing)" stroke="${WING}" stroke-width="3.6"/>`;

export const kanaf = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [88, 62, 244],
  defs: faceDefs(skin) + e.defs + GOLD
    + linU('hair', [[0, '#fff0a0'], [0.45, '#ffd45a'], [1, '#efa23c']], [180, 60, 230, 300])
    + linU('hairBack', [[0, '#e0a03e'], [1, '#bd7a2c']], [0, 90, 0, 290])
    + lin('wing', [[0, '#ffffff'], [0.6, '#f3f7ff'], [1, '#c8d8f6']]) + lin('white', [[0, '#ffffff'], [1, '#d5e2f8']])
    + linU('dress', [[0, '#ffffff'], [0.6, '#f6faff'], [1, '#cfe0fa']], [0, 290, 0, 400]) + lin('blue', [[0, '#8bd6ff'], [1, '#4a9fe4']])
    + linU('shaft', [[0, '#fff0b0'], [0.5, '#f0b84a'], [1, '#c98a34']], [0, 0, 0, 480]) + lin('blade', [[0, '#ffffff'], [1, '#a9cdf6']], 1, 1)
    + rad('halo', [[0, '#fff7b0', 0.9], [0.55, '#ffe768', 0.35], [1, '#ffe768', 0]], '')
    + fringeDefs('M210 60C152 58 108 90 97 144C92 168 90 190 92 212C106 204 115 188 120 166C121 184 126 200 138 212C141 192 148 174 160 160C161 174 167 186 180 196C182 180 187 168 194 158C196 178 201 198 210 216C219 198 224 178 226 158C233 168 238 180 240 196C253 186 259 174 260 160C272 174 279 192 282 212C294 200 299 184 300 166C305 188 314 204 328 212C330 190 328 168 323 144C312 90 268 58 210 60Z')
    + '<path id="lock" d="M98 156C90 182 88 208 93 232C95 246 92 258 84 268C102 266 116 252 120 234C125 212 123 190 119 168Z"/><use id="lockR" href="#lock" transform="translate(420 0) scale(-1 1)"/>',
  parts: [
    { group: 'body', pivot: [182, 334], sway: [9, 0.9], svg: wing },
    { group: 'body', pivot: [238, 334], sway: [-9, 0.9], svg: mirror(wing) },
    { group: 'head', pivot: [116, 106], sway: [3.4, 2.4], svg: tail },
    { group: 'head', pivot: [304, 106], sway: [-3.4, 2.4, 0.5], svg: mirror(tail) },
    { svg: boot + mirror(boot) },
    { group: 'head', svg: `<path d="M210 62C132 60 88 108 86 180C84 218 92 250 108 274C142 304 278 304 312 274C328 250 336 218 334 180C332 108 288 60 210 62Z" fill="url(#hairBack)" stroke="${HAIR}" stroke-width="5"/>` },
    {
      group: 'body',
      svg: `<path d="M180 290C174 318 158 352 140 384C146 396 158 392 166 400C176 394 188 398 196 404C206 398 216 398 226 404C234 398 246 394 256 400C264 392 276 396 280 384C262 352 246 318 240 290Z" fill="url(#dress)" stroke="${WING}" stroke-width="4.5"/>
<path d="M150 372C176 384 244 384 270 372" stroke="#ffc94d" stroke-width="6" fill="none"/><path d="M186 352L176 376M210 356V380M234 352L244 376" stroke="#b9c8ea" stroke-width="3.4" fill="none"/>
<path d="M168 336C194 346 226 346 252 336L255 350C226 360 194 360 165 350Z" fill="url(#blue)" stroke="${BLUE}" stroke-width="3.8"/>
${tube('M176 316C156 330 146 346 146 362', 18, '#ffe3d2', skin.line, 4)}<path d="M184 300C162 300 148 314 146 334C158 344 174 342 184 332Z" fill="url(#white)" stroke="${WING}" stroke-width="4.5"/>${at(145, 370, fist('#ffe3d2', skin.line), 10, 0.82)}
<path d="M210 294C190 288 168 294 156 312C168 330 190 336 210 326C230 336 252 330 264 312C252 294 230 288 210 294Z" fill="url(#blue)" stroke="${BLUE}" stroke-width="4.5"/><path d="M168 312C182 322 198 324 210 317C222 324 238 322 252 312" stroke="#fff" stroke-width="4" fill="none"/>
<path d="${star(210, 312, 13)}" fill="url(#gold)" stroke="#8a4f22" stroke-width="3.6"/>`,
    },
    {
      group: 'head',
      pivot: [240, 30],
      sway: [5, 3.4, 1],
      svg: `<g transform="translate(244 16) rotate(17)"><ellipse rx="92" ry="40" fill="url(#halo)"/><ellipse rx="60" ry="17" fill="none" stroke="#b5722a" stroke-width="19"/><ellipse rx="60" ry="17" fill="none" stroke="#ffd95a" stroke-width="11"/><path d="M-56 -4C-46 -14 -20 -19 6 -18" stroke="#fffde0" stroke-width="5" fill="none"/></g>`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
    {
      group: 'body',
      pivot: [246, 322],
      act: [9, 12, -30],
      svg: `${tube('M244 316C280 336 322 332 352 316', 18, '#ffe3d2', skin.line, 4)}<path d="M236 300C258 298 276 308 282 328C272 342 252 344 238 334Z" fill="url(#white)" stroke="${WING}" stroke-width="4.5"/>
${tube('M362 34L350 482', 10, 'url(#shaft)', '#7a4a20', 4)}<path d="M365 58L354 450" stroke="#fff8d8" stroke-width="2.6"/>
<path d="M363 -56C386 -26 390 6 376 36H350C336 6 340 -26 363 -56Z" fill="url(#blade)" stroke="#4a6cae" stroke-width="4.5"/><path d="M363 -44L362 32" stroke="#7fa4e0" stroke-width="4"/><path d="M352 -10C350 6 352 18 356 28" stroke="#fff" stroke-width="4.5" fill="none"/>
<path d="M362 50C346 34 322 28 308 34C308 44 316 50 324 52C316 56 318 66 328 68C342 70 354 64 362 56ZM362 50C378 34 402 28 416 36C416 46 408 52 400 53C408 58 404 68 394 69C380 70 370 64 362 56Z" fill="url(#wing)" stroke="${WING}" stroke-width="4"/><circle cx="362" cy="50" r="10" fill="#6cc3f7" stroke="${BLUE}" stroke-width="4"/><circle cx="359" cy="47" r="3" fill="#fff"/>
<circle cx="350" cy="484" r="8" fill="url(#gold)" stroke="#7a4a20" stroke-width="4"/>${at(354, 312, fist('#ffe3d2', skin.line), 4, 0.95)}`,
    },
  ],
};
