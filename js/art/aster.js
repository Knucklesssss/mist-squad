// 雅絲黛：過大的星星帽、銀白短髮、半閉的眼睛、抱著星圖書。站著也能睡著
import { BOX, FOOT, NECK, SKINS, GOLD, lin, linU, star, mirror, at, wisp, faceDefs, face, fringe, fringeDefs, eyes } from './kit.js';

const HAIR = '#5c568c';
const NIGHT = '#1b1948';
const skin = SKINS.pale;
const e = eyes({ kind: 'sleepy', iris: ['#2a1a60', '#5a3cb0', '#a78bf2', '#eedcff'], lash: '#3c335e', star: true });
const gold = (d, w = 3.4) => `<path d="${d}" fill="url(#gold)" stroke="#8a5a22" stroke-width="${w}"/>`;

const head = eye => `${face(skin, '<use href="#bangs"/><use href="#lock"/><use href="#lockR"/>')}${eye}
<path d="M198 267C201 274 209 274 210 267C211 274 219 274 222 267" stroke="#a0524f" stroke-width="3.8" fill="none"/><path d="M224 270C229 277 229 286 224 287C219 286 219 277 224 270Z" fill="#c9f0ff" stroke="#6aa6cf" stroke-width="2.4"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lock" fill="url(#hair)"/><use href="#lockR" fill="url(#hair)"/></g>
<path d="${wisp(100, 190, 100, 282, 7, 8)}${wisp(112, 196, 118, 286, 5, 4)}${wisp(320, 190, 320, 282, 7, -8)}${wisp(308, 196, 302, 286, 5, -4)}" fill="#a29ccf" opacity=".7"/>
${fringe({
    line: HAIR, dark: '#a29ccf', light: '#ffffff', gloss: 'M106 178C140 164 178 160 212 162C246 160 282 166 314 178L308 184C284 176 250 172 212 173C174 172 136 176 112 184Z',
    strands: wisp(122, 190, 160, 118, 7, -8) + wisp(144, 204, 176, 118, 6, -6) + wisp(170, 184, 190, 118, 5, -4) + wisp(190, 200, 202, 118, 6, -3) + wisp(226, 196, 216, 118, 6, 2) + wisp(250, 184, 230, 118, 5, 4) + wisp(270, 200, 242, 118, 6, 6) + wisp(300, 196, 258, 118, 7, 8),
  })}
<path d="M144 178C154 173 166 173 176 177M276 178C266 173 254 173 244 177" stroke="#7d77ab" stroke-width="3.8" fill="none"/>
<path d="M56 176C96 146 152 136 210 136C268 136 324 146 364 176C330 176 270 164 210 164C150 164 90 176 56 176Z" fill="${NIGHT}" opacity=".32" clip-path="url(#inBangs)"/>
<path d="M102 132C106 76 136 20 190 -14C238 -44 298 -52 340 -22C366 -4 380 24 382 58C366 40 346 30 326 34C314 38 310 46 312 58C317 82 319 106 318 132Z" fill="url(#hat)" stroke="${NIGHT}" stroke-width="5"/>
<g clip-path="url(#inHat)"><path d="M326 34C300 40 276 30 262 8M312 58C296 56 282 50 272 40" stroke="${NIGHT}" stroke-width="4" fill="none" opacity=".7"/><path d="M382 58C340 0 280 30 300 140H330Z" fill="${NIGHT}" opacity=".3"/><path d="M122 104C130 62 158 22 202 -4C236 -24 276 -32 306 -26" stroke="#8d8bea" stroke-width="9" fill="none" opacity=".8"/>
${gold(star(176, 58, 19))}${gold(star(236, 78, 10), 3)}${gold(star(238, 4, 13), 3)}${gold(star(292, -14, 8), 2.6)}<path d="M288 66C276 66 268 76 270 88C272 98 282 104 292 101C284 97 281 90 283 82C284 76 286 71 288 66Z" fill="url(#gold)" stroke="#8a5a22" stroke-width="3"/><g fill="#fff6c8"><circle cx="146" cy="84" r="3.4"/><circle cx="206" cy="36" r="3"/><circle cx="212" cy="90" r="2.6"/><circle cx="266" cy="-4" r="2.8"/><circle cx="258" cy="48" r="3"/></g></g>
<path d="M104 128C160 110 260 110 316 128L315 104C262 88 158 88 106 104Z" fill="url(#band)" stroke="${NIGHT}" stroke-width="4"/><path d="M107 122C160 104 260 104 314 122" stroke="#ffd76a" stroke-width="3.4" fill="none"/>
<path d="M28 172C28 124 108 102 210 102C312 102 392 124 392 172C392 188 378 190 366 180C326 150 270 138 210 138C150 138 94 150 54 180C42 190 28 188 28 172Z" fill="url(#hat)" stroke="${NIGHT}" stroke-width="5"/><path d="M40 166C48 134 122 114 206 113" stroke="#8d8bea" stroke-width="7" fill="none" opacity=".8"/><path d="M48 180C92 146 150 132 210 132C270 132 328 146 372 180" stroke="#ffd76a" stroke-width="4" fill="none"/>`;

const slipper = `<path d="M178 428C176 444 166 450 160 458C154 466 158 474 172 474H194C204 474 208 468 207 456L206 428Z" fill="url(#band)" stroke="${NIGHT}" stroke-width="4.5"/>${gold(star(172, 462, 7), 2.4)}`;
const sleeve = `<path d="M178 312C152 318 130 344 114 376C106 394 114 408 132 408C152 408 172 394 182 374C186 354 186 332 184 316Z" fill="url(#robe)" stroke="${NIGHT}" stroke-width="4.5"/><path d="M118 384C112 398 120 406 134 405C152 403 170 392 180 376" stroke="#ffd76a" stroke-width="6" fill="none"/><path d="M168 328C152 338 140 352 132 368" stroke="#8d8bea" stroke-width="5" fill="none" opacity=".7"/>`;

export const aster = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [80, 60, 260],
  defs: faceDefs(skin, '#ff9db0') + e.defs + GOLD
    + linU('hair', [[0, '#d5d3f0'], [0.45, '#f7f6ff'], [1, '#c3c0e6']], [200, 110, 220, 300])
    + linU('hairBack', [[0, '#8f8abf'], [1, '#aaa5d6']], [0, 110, 0, 310])
    + linU('hat', [[0, '#5654bd'], [0.55, '#35337f'], [1, '#262560']], [160, -40, 260, 180]) + lin('band', [[0, '#b18cf0'], [1, '#7a55c4']])
    + linU('robe', [[0, '#5b59c0'], [0.6, '#393784'], [1, '#272562']], [0, 296, 0, 440]) + lin('cape', [[0, '#cbbcff'], [1, '#9680dc']]) + lin('book', [[0, '#9b4fc4'], [1, '#5d2b8c']], 1, 1)
    + '<clipPath id="inHat"><path d="M102 132C106 76 136 20 190 -14C238 -44 298 -52 340 -22C366 -4 380 24 382 58C366 40 346 30 326 34C314 38 310 46 312 58C317 82 319 106 318 132Z"/></clipPath>'
    + fringeDefs('M210 112C148 112 102 138 93 184C90 200 90 212 93 224C106 212 115 198 119 182C123 198 131 208 144 214C147 201 153 190 161 181C165 194 173 203 186 208C189 196 195 187 202 179C207 192 216 201 229 205C231 194 235 185 241 177C247 192 257 203 270 208C273 197 277 188 281 180C287 195 295 206 307 212C309 201 309 191 307 181C313 196 320 210 328 222C331 208 330 196 327 182C317 138 270 112 210 112Z')
    + '<path id="lock" d="M98 166C80 194 72 226 78 258C82 276 92 288 106 294C98 300 88 302 76 300C92 316 120 316 132 300C141 286 138 262 131 240C124 216 120 192 118 170Z"/><use id="lockR" href="#lock" transform="translate(420 0) scale(-1 1)"/>',
  parts: [
    { group: 'head', svg: `<path d="M210 88C128 88 78 130 76 200C74 248 86 288 116 310C150 322 270 322 304 310C334 288 346 248 344 200C342 130 292 88 210 88Z" fill="url(#hairBack)" stroke="${HAIR}" stroke-width="5"/>` },
    { svg: slipper + mirror(slipper) },
    {
      group: 'body',
      svg: `<path d="M176 290C168 330 152 382 134 424C144 438 158 432 170 442C182 434 196 436 210 444C224 436 238 434 250 442C262 432 276 438 286 424C268 382 252 330 244 290Z" fill="url(#robe)" stroke="${NIGHT}" stroke-width="4.5"/>
<path d="M196 300C192 346 184 396 176 436C186 434 198 436 210 443C222 436 234 434 244 436C236 396 228 346 224 300Z" fill="url(#cape)" stroke="${NIGHT}" stroke-width="3.6"/><path d="M142 412C152 422 162 420 172 428M248 428C258 420 268 422 278 412" stroke="#ffd76a" stroke-width="6" fill="none"/>${gold(star(152, 396, 8), 2.6)}${gold(star(268, 396, 8), 2.6)}${gold(star(210, 418, 10), 2.8)}`,
    },
    {
      group: 'body',
      pivot: [210, 380],
      act: [-7, 0, -24],
      svg: `${at(210, 366, `<path d="M-46 -34C-46 -40 -42 -43 -36 -43H38C44 -43 48 -40 48 -34V36C48 42 44 45 38 45H-36C-42 45 -46 42 -46 36Z" fill="#fff6e0" stroke="#3a1a5c" stroke-width="4.5"/><path d="M-50 -38C-50 -44 -46 -47 -40 -47H38C44 -47 48 -44 48 -38V30C48 36 44 39 38 39H-40C-46 39 -50 36 -50 30Z" fill="url(#book)" stroke="#3a1a5c" stroke-width="4.5"/><path d="M-34 -46V38" stroke="#3a1a5c" stroke-width="3.4" opacity=".6"/><path d="M-42 42C-14 46 16 46 44 42" stroke="#e0cfa4" stroke-width="2.6" fill="none"/>
<path d="M-18 14L-4 -18L14 -6L32 -26M14 -6L20 20" stroke="#ffe9a0" stroke-width="2.6" fill="none"/>${gold(star(-18, 14, 8), 2.4)}${gold(star(-4, -20, 8), 2.4)}${gold(star(14, -6, 10), 2.6)}${gold(star(33, -27, 7), 2.2)}${gold(star(20, 21, 7), 2.2)}`, -6, 1.02)}
${sleeve}${mirror(sleeve)}<g fill="${skin.fill[1]}" stroke="${skin.line}" stroke-width="3.4"><ellipse cx="180" cy="378" rx="11" ry="7" transform="rotate(-24 180 378)"/><ellipse cx="184" cy="390" rx="10" ry="6.5" transform="rotate(-18 184 390)"/><ellipse cx="240" cy="378" rx="11" ry="7" transform="rotate(24 240 378)"/><ellipse cx="236" cy="390" rx="10" ry="6.5" transform="rotate(18 236 390)"/></g>`,
    },
    {
      group: 'body',
      svg: `<path d="M210 296C182 288 154 300 138 326C150 332 158 328 166 338C176 330 186 332 194 342C200 334 206 332 210 336C214 332 220 334 226 342C234 332 244 330 254 338C262 328 270 332 282 326C266 300 238 288 210 296Z" fill="url(#cape)" stroke="${NIGHT}" stroke-width="4.5"/><path d="M156 318C172 308 188 306 200 310M264 318C248 308 232 306 220 310" stroke="#f0e9ff" stroke-width="4" fill="none"/>${gold(star(210, 316, 15), 3.6)}`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
    { group: 'head', pivot: [381, 52], sway: [13, 2.3], svg: `<path d="M381 52V76" stroke="#c98a34" stroke-width="4"/>${gold(star(381, 92, 20), 4)}<path d="M374 84L379 80" stroke="#fffbe0" stroke-width="4"/>` },
  ],
};
