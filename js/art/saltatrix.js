// 莎塔翠：小麥色皮膚、紅金色長捲髮、額飾、層層紗裙、腳踝的鈴鐺。跳舞時眼睛會發光
import { BOX, FOOT, NECK, SKINS, GOLD, lin, linU, star, tube, mirror, at, wisp, faceDefs, face, fringe, fringeDefs, eyes, palm } from './kit.js';

const HAIR = '#7c1f22';
const RED = '#7a1a34';
const COIN = '#8a4f22';
const skin = SKINS.wheat;
const e = eyes({ iris: ['#5e0f36', '#d02d5e', '#ff8a5c', '#ffeb9a'], lash: '#4a1520', line: '#8a4434', star: true });
const coin = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gold)" stroke="${COIN}" stroke-width="2.8"/>`;

const head = eye => `${face(skin, '<use href="#bangs"/><use href="#lock"/><use href="#lockR"/>')}${eye}
<path d="M187 257C198 263 222 263 233 257C234 280 223 291 210 291C197 291 186 280 187 257Z" fill="#a8354a" stroke="#7c2a36" stroke-width="3.6"/><path d="M196 280C202 272 218 272 224 280C221 286 216 289 210 289C204 289 199 286 196 280Z" fill="#ff8f94"/><path d="M191 260.5C202 264.5 218 264.5 229 260.5L227 268C216 271 204 271 193 268Z" fill="#fff"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lock" fill="url(#hair)"/><use href="#lockR" fill="url(#hair)"/></g>
<path d="M98 178C84 200 86 216 94 230C100 244 90 262 90 282M322 178C336 200 334 216 326 230C320 244 330 262 330 282" stroke="#ffc274" stroke-width="5" fill="none" opacity=".9"/>
${fringe({
    line: HAIR, dark: '#c23b2c', light: '#ffe3a0', gloss: 'M110 146C122 120 144 106 172 100L170 111L188 98C206 95 226 96 244 99L245 111L262 104C284 112 302 126 310 146C298 134 284 127 266 121L258 132L252 117C236 112 214 112 198 114L188 127L180 116C154 119 128 130 110 146Z',
    strands: wisp(100, 196, 172, 72, 8, -14) + wisp(120, 184, 184, 74, 7, -12) + wisp(144, 184, 190, 76, 6, -8) + wisp(170, 144, 196, 74, 5, -4) + wisp(230, 164, 202, 74, 7, 10) + wisp(262, 180, 210, 72, 7, 14) + wisp(290, 190, 224, 70, 7, 16) + wisp(320, 196, 246, 72, 7, 16),
  })}
<path d="M141 166C151 156 167 154 180 160M279 166C269 156 253 154 240 160" stroke="#a5402e" stroke-width="4.6" fill="none"/>
<path d="M106 136C134 158 166 164 194 152C228 164 280 162 314 138" stroke="${COIN}" stroke-width="7" fill="none"/><path d="M106 136C134 158 166 164 194 152C228 164 280 162 314 138" stroke="#ffd45c" stroke-width="3" fill="none"/>${coin(128, 154, 5)}${coin(148, 162, 5)}${coin(170, 164, 5)}${coin(222, 164, 5)}${coin(246, 166, 5)}${coin(270, 162, 5)}${coin(292, 154, 5)}
<path d="M194 142C204 150 207 160 206 166C205 174 200 179 194 179C188 179 183 174 182 166C181 160 184 150 194 142Z" fill="url(#gold)" stroke="${COIN}" stroke-width="3.6"/><path d="M194 151C200 157 201 162 200 166C199 171 197 173 194 173C191 173 189 171 188 166C187 162 188 157 194 151Z" fill="#ff3f66"/><path d="M191 160L193 156" stroke="#ffd6de" stroke-width="2.6"/>
<g transform="translate(310 116)"><path d="${star(0, 0, 25, 15, 8)}" fill="url(#gold)" stroke="${COIN}" stroke-width="3.6"/><circle r="9.5" fill="#3fc9c0" stroke="${COIN}" stroke-width="3.4"/><circle cx="-3" cy="-3" r="2.8" fill="#e4fffb"/><path d="M8 22L12 42M-2 24L-2 46" stroke="${COIN}" stroke-width="3"/>${coin(13, 46, 5)}${coin(-2, 51, 5)}</g>`;

// 往外捲的髮尾
const ringlet = `<g stroke="${HAIR}" stroke-width="5" fill="url(#hairBack)"><path d="M66 236C34 246 10 262 0 288C-10 316 8 338 30 332C48 326 50 304 36 298C28 296 22 302 24 310C34 286 52 280 76 280Z"/><path d="M54 320C26 330 4 346 -4 372C-10 400 12 420 34 412C52 404 52 382 38 377C29 375 24 381 26 389C34 366 52 362 74 364Z"/></g><path d="M50 256C28 266 14 280 12 298M38 340C20 350 8 364 8 382" stroke="#ffd08a" stroke-width="5" fill="none" opacity=".85"/>`;

const foot = `<path d="M178 440V456C168 460 162 466 163 471C166 475 180 474 192 474C202 474 205 469 203 461L202 440Z" fill="${skin.fill[1]}" stroke="${skin.line}" stroke-width="4"/>${[0, 1, 2, 3].map(i => coin(179 + i * 7.6, 452 + (i % 3 ? 2 : 0), 4.6)).join('')}`;

export const saltatrix = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [84, 60, 252],
  defs: faceDefs(skin, '#ff6d5e') + e.defs + GOLD
    + linU('hair', [[0, '#ffb45c'], [0.4, '#f47a3c'], [1, '#d8472f']], [180, 60, 230, 300])
    + linU('hairBack', [[0, '#c8402c'], [0.55, '#d9502f'], [1, '#ffae56']], [0, 90, 0, 420])
    + linU('skirt', [[0, '#d42a50'], [0.6, '#ea4a4a'], [1, '#ff8a4f']], [0, 342, 0, 456]) + linU('sheer', [[0, '#ff5f7e', 0.95], [1, '#ffd0a4', 0.92]], [0, 342, 0, 430])
    + lin('top', [[0, '#e63a5c'], [1, '#b01e46']]) + lin('teal', [[0, '#5fe0d2'], [1, '#249a9c']])
    + lin('veil', [[0, '#ff9ab4', 0.9], [0.6, '#ffb68c', 0.82], [1, '#ffe08a', 0.9]], 0.4, 1)
    + fringeDefs('M206 58C148 58 104 92 96 146C92 172 84 192 82 212C98 210 112 198 119 180C122 194 130 204 142 210C146 190 156 170 174 152C180 144 186 132 188 118C198 144 220 164 246 176C264 184 278 194 288 211C298 202 302 190 302 178C310 192 322 204 338 210C338 190 330 172 324 146C316 92 268 58 206 58Z')
    + '<path id="lock" d="M99 156C76 184 72 208 83 230C92 248 74 262 70 284C66 312 90 328 108 316C120 306 116 290 104 290C97 291 95 298 99 303C92 294 102 282 111 273C125 256 117 241 119 223C123 201 125 187 119 168Z"/><use id="lockR" href="#lock" transform="translate(420 0) scale(-1 1)"/>',
  parts: [
    {
      group: 'head',
      pivot: [210, 150],
      sway: [2.6, 2.9],
      svg: `${ringlet}${mirror(ringlet)}<path d="M210 58C130 54 82 104 78 180C76 206 62 220 50 240C36 264 48 282 40 304C32 326 16 338 20 362C26 382 46 386 62 376C56 394 62 410 80 416C98 420 112 408 114 392C122 402 134 402 142 396H278C286 402 298 402 306 392C308 408 322 420 340 416C358 410 364 394 358 376C374 386 394 382 400 362C404 338 388 326 380 304C372 282 384 264 370 240C358 220 344 206 342 180C338 104 290 54 210 58Z" fill="url(#hairBack)" stroke="${HAIR}" stroke-width="5"/>
<path d="M84 214C64 236 58 256 66 278C74 300 52 320 44 346M96 244C80 264 82 284 88 304C94 330 74 350 78 384M336 214C356 236 362 256 354 278C346 300 368 320 376 346M324 244C340 264 338 284 332 304C326 330 346 350 342 384" stroke="#8f2526" stroke-width="5" fill="none" opacity=".6"/><path d="M66 246C54 262 58 280 56 296M354 246C366 262 362 280 364 296" stroke="#ffd08a" stroke-width="5" fill="none" opacity=".8"/>`,
    },
    { svg: foot + mirror(foot) },
    {
      group: 'body',
      pivot: [210, 340],
      sway: [2.2, 1.9],
      svg: `<path d="M180 340C150 370 108 406 84 438C104 452 122 440 142 450C164 462 188 446 210 456C232 446 256 462 278 450C298 440 316 452 336 438C312 406 270 370 240 340Z" fill="url(#skirt)" stroke="${RED}" stroke-width="4.5"/>
<path d="M91 434C108 444 124 434 143 443C164 454 188 439 210 449C232 439 256 454 277 443C296 434 312 444 329 434" stroke="#ffd45c" stroke-width="5" fill="none"/><path d="M168 372C150 396 136 416 128 436M196 370C190 396 186 420 184 442M224 370C230 396 234 420 236 442M252 372C270 396 284 416 292 436" stroke="#a81c40" stroke-width="3.4" fill="none" opacity=".7"/>
<path d="M180 340C156 362 128 388 112 412C130 424 148 412 166 420C182 428 198 418 212 426C230 418 246 428 260 418C278 424 294 420 308 412C292 388 264 362 240 340Z" fill="url(#sheer)" stroke="${RED}" stroke-width="3.8"/><path d="M172 368C160 384 150 398 144 412M210 366V420M248 368C260 384 270 398 276 412" stroke="#fff0d0" stroke-width="3.4" fill="none" opacity=".75"/>`,
    },
    {
      group: 'body',
      svg: `<path d="M180 290C175 310 175 330 178 348H242C245 330 245 310 240 290Z" fill="url(#top)" stroke="${RED}" stroke-width="4.5"/><path d="M182 304C200 314 220 314 238 304M210 312V346" stroke="#ffd45c" stroke-width="4" fill="none"/>
<path d="M172 338C194 350 226 350 248 338L256 360C228 374 192 374 164 360Z" fill="url(#teal)" stroke="#0f5a62" stroke-width="4"/><path d="M178 350C198 359 222 359 242 350" stroke="#d6fff8" stroke-width="3.4" fill="none" opacity=".8"/>${[172, 187, 202, 218, 233, 248].map((x, i) => coin(x, [364, 369, 372, 372, 369, 364][i], 5.6)).join('')}
<path d="M252 350C268 360 276 378 274 398C262 390 254 376 246 362Z" fill="url(#teal)" stroke="#0f5a62" stroke-width="3.8"/>
<path d="M182 288C192 300 228 300 238 288L242 300C226 314 194 314 178 300Z" fill="url(#gold)" stroke="${COIN}" stroke-width="3.8"/>`,
    },
    {
      group: 'body',
      pivot: [176, 316],
      sway: [5, 1.9, 1.2],
      svg: `<path d="M98 340C62 336 30 354 20 388C14 412 22 428 2 450C30 454 54 440 60 414C64 392 58 378 78 366C88 360 98 358 106 358Z" fill="url(#veil)" stroke="#d85a78" stroke-width="3.8"/><path d="M88 350C58 354 40 374 38 398C37 414 34 426 24 438" stroke="#fff4e0" stroke-width="4" fill="none" opacity=".8"/>
${tube('M178 314C152 322 128 336 108 350', 16, skin.fill[1], skin.line, 4)}<path d="M184 298C164 298 148 310 146 328C158 340 174 338 186 328Z" fill="url(#sheer)" stroke="${RED}" stroke-width="4"/><path d="M118 336L128 352" stroke="${COIN}" stroke-width="11"/><path d="M118 336L128 352" stroke="#ffd45c" stroke-width="5"/>${at(96, 356, palm(skin.fill[1], skin.line), -108, 0.8)}`,
    },
    {
      group: 'body',
      pivot: [246, 316],
      sway: [-5, 1.9, 0.3],
      act: [-22, 6, -14],
      svg: `<path d="M352 252C390 256 420 284 422 324C424 362 400 382 408 416C386 408 372 392 372 368C372 340 384 322 370 300C362 288 352 282 342 280Z" fill="url(#veil)" stroke="#d85a78" stroke-width="3.8"/><path d="M362 268C388 276 402 298 402 324C402 346 392 362 392 384" stroke="#fff4e0" stroke-width="4" fill="none" opacity=".8"/>
${tube('M242 316C276 326 316 306 342 268', 16, skin.fill[1], skin.line, 4)}<path d="M236 298C256 296 274 306 278 324C268 340 250 342 236 332Z" fill="url(#sheer)" stroke="${RED}" stroke-width="4"/><path d="M322 282L340 294" stroke="${COIN}" stroke-width="11"/><path d="M322 282L340 294" stroke="#ffd45c" stroke-width="5"/>${at(350, 250, palm(skin.fill[1], skin.line), 28, 0.92)}`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
  ],
};
