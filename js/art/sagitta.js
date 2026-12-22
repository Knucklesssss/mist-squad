// 薩吉塔：尖耳、深綠高馬尾、樹皮色獵裝、比人還高的枝條長弓。弓上停了一隻瓢蟲，她在忍耐
import { BOX, FOOT, NECK, SKINS, GOLD, SHOE, lin, linU, tube, mirror, at, wisp, faceDefs, face, fringe, fringeDefs, eyes, fist } from './kit.js';

const HAIR = '#0c352f';
const BARK = '#40261f';
const LEAF = '#1f5f4b';
const skin = SKINS.fair;
const e = eyes({ kind: 'sharp', iris: ['#54260a', '#b0621a', '#f2a83a', '#ffeaa6'], lash: '#1c2b27' });

const ear = `<path d="M120 184C96 168 64 156 26 158C38 192 68 226 116 244Z" fill="url(#skin)" stroke="${skin.line}" stroke-width="4"/><path d="M108 200C90 186 72 178 50 175C62 196 82 214 108 224Z" fill="#f7a08e"/><path d="M104 214C94 206 84 198 76 190" stroke="${skin.line}" stroke-width="2.6" fill="none" opacity=".6"/>`;
const leaf = (x, y, rot, s, fill = 'leaf') => `<use href="#oneLeaf" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="url(#${fill})"/>`;

const head = eye => `${ear}${mirror(ear)}
${face(skin, '<use href="#bangs"/><use href="#lock"/><use href="#lockR"/>')}${eye}
<path d="M199 268C206 265.5 214 265.5 221 268" stroke="#99474a" stroke-width="4" fill="none"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lock" fill="url(#hair)"/><use href="#lockR" fill="url(#hair)"/></g>
<path d="${wisp(100, 186, 100, 306, 6, -3)}${wisp(111, 196, 109, 280, 4, -3)}${wisp(320, 186, 320, 306, 6, 3)}${wisp(309, 196, 311, 280, 4, 3)}" fill="#0f5143" opacity=".75"/>
${fringe({
    line: HAIR, dark: '#0f5143', light: '#a9ecb8',
    strands: wisp(118, 174, 176, 76, 6, -8) + wisp(142, 206, 192, 78, 6, -8) + wisp(164, 164, 204, 76, 5, -6) + wisp(186, 196, 216, 78, 6, -5) + wisp(212, 150, 226, 74, 5, -4)
      + wisp(250, 126, 232, 72, 5, 4) + wisp(276, 160, 240, 74, 6, 8) + wisp(300, 180, 252, 76, 6, 11) + wisp(318, 190, 266, 82, 5, 12),
  })}
<path d="M139 172C151 165 166 166 181 173M281 172C269 165 254 166 239 173" stroke="#12463c" stroke-width="4.6" fill="none"/>
<g stroke="${LEAF}" stroke-width="3">${leaf(120, 128, 60, 0.42)}${leaf(120, 128, 118, 0.36, 'leafDk')}</g>`;

const boot = `<path d="M182 380L180 420H206L207 380Z" fill="#4a3a3c" stroke="${BARK}" stroke-width="4"/><path d="${SHOE}" fill="url(#boot)" stroke="${BARK}" stroke-width="4.5"/><path d="M172 410C184 416 198 416 210 410L209 430C198 434 186 434 174 430Z" fill="#c79a68" stroke="${BARK}" stroke-width="4"/><path d="M177 444L206 440M174 454L207 451" stroke="#d9b184" stroke-width="3.4" fill="none"/>`;

export const sagitta = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [88, 62, 244],
  defs: faceDefs(skin) + e.defs + GOLD
    + linU('hair', [[0, '#5fb886'], [0.4, '#2f8f6b'], [1, '#17594a']], [180, 60, 230, 310])
    + linU('tail', [[0, '#48a67a'], [0.5, '#23785c'], [1, '#6cc48e']], [150, 20, 40, 330])
    + linU('hairBack', [[0, '#1c6351'], [1, '#124338']], [0, 90, 0, 290])
    + lin('leaf', [[0, '#3fa468'], [0.6, '#69cc78'], [1, '#b2ea84']]) + lin('leafDk', [[0, '#2b7d5b'], [1, '#58b871']])
    + lin('bark', [[0, '#b07f55'], [1, '#7c5138']]) + lin('boot', [[0, '#9a6a47'], [1, '#6b4431']])
    + linU('cloak', [[0, '#3f7a4c'], [1, '#234f3c']], [0, 290, 0, 420]) + lin('cape', [[0, '#5b9c58'], [1, '#38734a']])
    + linU('wood', [[0, '#c08a58'], [0.5, '#8f5d3c'], [1, '#c08a58']], [0, 80, 0, 470])
    + fringeDefs('M214 62C152 58 106 92 97 144C92 170 92 192 95 216C108 206 118 190 122 168C123 188 129 204 142 217C145 194 153 176 165 160C165 176 171 192 185 206C188 184 197 164 211 148C211 162 216 176 227 188C231 162 238 138 249 118C254 144 270 172 298 192C297 180 298 170 300 160C305 184 313 204 326 217C329 192 328 168 323 144C312 92 270 62 214 62Z')
    + '<path id="lock" d="M99 152C90 190 87 226 93 262C95 288 94 308 84 332C104 324 117 304 120 278C125 250 123 210 119 170Z"/><use id="lockR" href="#lock" transform="translate(420 0) scale(-1 1)"/>'
    + '<path id="oneLeaf" d="M0 0C-26 10 -34 44 0 84C34 44 26 10 0 0Z"/>',
  parts: [
    {
      group: 'head',
      pivot: [166, 72],
      sway: [4.5, 3.1, 0.4],
      svg: `<path d="M190 66C172 26 122 0 76 20C28 42 10 108 18 176C24 226 18 266 -4 300C26 298 46 284 57 264C58 292 68 316 88 334C90 302 101 282 105 250C110 212 104 176 114 140C122 112 146 96 178 94Z" fill="url(#tail)" stroke="${HAIR}" stroke-width="5"/>
<path d="${wisp(158, 40, 34, 150, 9, 26)}${wisp(34, 150, 30, 272, 7, 6)}${wisp(160, 58, 62, 160, 9, 24)}${wisp(62, 160, 72, 300, 8, 4)}${wisp(164, 78, 92, 176, 7, 20)}" fill="#0f5143" opacity=".6"/>
<path d="M136 26C96 16 56 40 42 92M34 178C38 206 36 232 28 258" stroke="#c0f2c4" stroke-width="7" fill="none" opacity=".75"/>
<path d="M154 40C166 40 180 50 186 66L166 98C152 92 146 82 144 70Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="4"/><path d="M158 52C168 56 174 66 174 80" stroke="#fff6c8" stroke-width="4" fill="none"/>`,
    },
    {
      group: 'body',
      svg: `<g transform="translate(120 372) rotate(-28)"><path d="M-13 -44L-9 -78M0 -46V-84M13 -44L11 -76" stroke="#8a5a3c" stroke-width="5"/><g stroke="${BARK}" stroke-width="3.4"><path d="M-10 -58L-20 -66V-88L-9 -78L0 -90L-1 -68Z" fill="#e85d5d"/><path d="M12 -56L3 -64L4 -84L12 -76L23 -86L21 -66Z" fill="#fff3d6"/><path d="M1 -64L-9 -72L-8 -94L0 -86L10 -96L10 -74Z" fill="#7fd08a"/></g><path d="M-20 -48H20L15 40C6 45 -6 45 -15 40Z" fill="url(#bark)" stroke="${BARK}" stroke-width="4.5"/><path d="M-19 -36H19M-16 26H16" stroke="#e0b57e" stroke-width="5"/></g>
<path d="M168 296C138 332 118 380 114 426C126 420 136 422 146 432C156 422 168 424 178 434C190 424 230 424 242 434C252 424 264 422 274 432C284 422 294 420 306 426C302 380 282 332 252 296Z" fill="url(#cloak)" stroke="#163a30" stroke-width="4.5"/>`,
    },
    { svg: boot + mirror(boot) },
    { group: 'head', svg: `<path d="M210 64C134 62 90 108 88 180C86 216 92 250 106 276C140 306 280 306 314 276C328 250 334 216 332 180C330 108 286 62 210 64Z" fill="url(#hairBack)" stroke="${HAIR}" stroke-width="5"/>` },
    {
      group: 'body',
      svg: `<path d="M178 292C174 322 166 350 156 380C164 392 178 388 186 394C196 400 224 400 234 394C242 388 256 392 264 380C254 350 246 322 242 292Z" fill="url(#bark)" stroke="${BARK}" stroke-width="4.5"/>
<path d="M194 300L210 356L226 300Z" fill="#fff3dc" stroke="${BARK}" stroke-width="3.5"/><path d="M199 316L221 324M221 314L200 330M205 338L215 342" stroke="#a87650" stroke-width="3" fill="none"/>
<path d="M166 352C190 360 230 360 254 352L257 366C230 374 190 374 163 366Z" fill="#5a382c" stroke="${BARK}" stroke-width="3.5"/><rect x="199" y="353" width="22" height="19" rx="4" fill="url(#gold)" stroke="#8a4f22" stroke-width="3"/><path d="M180 374L176 388M240 374L244 388" stroke="#5e3b2a" stroke-width="3" fill="none"/>
${tube('M174 318C152 330 140 344 136 360', 19, '#3f7a4c', '#163a30')}<path d="M126 354L148 362L144 380L120 372Z" fill="url(#bark)" stroke="${BARK}" stroke-width="4"/>${at(130, 384, fist('#ffe3d2', skin.line), 24, 0.78)}
<path d="M210 292C178 288 150 302 134 336C146 334 152 340 158 348C166 338 176 338 184 348C190 338 202 338 210 350C218 338 230 338 236 348C244 338 254 338 262 348C268 340 274 334 286 336C270 302 242 288 210 292Z" fill="url(#cape)" stroke="#163a30" stroke-width="4.5"/>
<path d="M186 304C172 310 162 320 156 332M234 304C248 310 258 320 264 332M210 312V336" stroke="#2c6344" stroke-width="3" fill="none"/>
<g stroke="${LEAF}" stroke-width="3.4">${leaf(210, 306, 72, 0.42)}${leaf(210, 306, -72, 0.42)}</g><circle cx="210" cy="308" r="9" fill="url(#gold)" stroke="#8a4f22" stroke-width="3.4"/>`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
    {
      group: 'body',
      pivot: [250, 322],
      act: [-9, 20, -4],
      svg: `<path d="M322 84L314 474" stroke="#fdf6e4" stroke-width="3.4" fill="none"/>
${tube('M248 322C280 336 316 332 350 312', 19, '#3f7a4c', '#163a30')}<path d="M306 320L334 308L340 326L312 338Z" fill="url(#bark)" stroke="${BARK}" stroke-width="4"/>
${tube('M322 84C346 116 374 196 374 290C374 366 344 440 314 474', 13, 'url(#wood)', BARK)}
<path d="M344 122C362 166 370 220 371 262M370 336C364 380 346 426 326 454" stroke="#e2b884" stroke-width="3.4" fill="none"/><path d="M365 176L386 166M366 402L384 412" stroke="${BARK}" stroke-width="12" fill="none"/><path d="M365 176L385 167M366 402L383 411" stroke="#a87048" stroke-width="5" fill="none"/>
<g stroke="${LEAF}" stroke-width="3.2">${leaf(386, 166, -120, 0.46)}${leaf(386, 166, -52, 0.4, 'leafDk')}${leaf(384, 412, -62, 0.44)}${leaf(322, 86, 150, 0.46)}${leaf(322, 86, 210, 0.4, 'leafDk')}${leaf(314, 472, -40, 0.36)}</g>
<path d="M365 276L383 278M365 288L383 290M365 300L383 302M365 312L383 314M365 324L382 326" stroke="#69cc78" stroke-width="6.5"/>
${at(371, 304, fist('#ffe3d2', skin.line), -8, 0.95)}
<g transform="translate(366 124) rotate(64) scale(1.5)"><path d="M-9 4C-9 -8 9 -8 9 4Z" fill="#ff5a4d" stroke="#4a1a22" stroke-width="3"/><path d="M0 -5V4" stroke="#4a1a22" stroke-width="2.4"/><circle cx="-4.4" cy="0" r="1.6" fill="#4a1a22"/><circle cx="4.4" cy="0" r="1.6" fill="#4a1a22"/><circle cx="11" cy="1" r="4" fill="#4a1a22"/></g>`,
    },
  ],
};
