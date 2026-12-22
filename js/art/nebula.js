// 妮布菈：坐在雲上的魔女。棉花糖一樣的白色捲髮、小魔女帽、雨滴耳環。講話很慢，生氣就下雨
import { BOX, NECK, SKINS, GOLD, lin, linU, tube, mirror, at, puffs, faceDefs, face, eyes, fist } from './kit.js';

const HAIR = '#7d6ba6';
const NIGHT = '#43347c';
const skin = SKINS.pale;
const e = eyes({ kind: 'droopy', iris: ['#5b2568', '#a64fa8', '#ee9fd6', '#ffe9f6'], lash: '#4d3d72' });

const FRONT = [[108, 168, 28], [138, 140, 33], [178, 122, 36], [224, 120, 37], [270, 134, 35], [306, 162, 29]];
const SIDE = [[98, 206, 25], [92, 244, 26], [100, 280, 24], [122, 304, 18]];
const flip = balls => balls.map(([x, y, r]) => [420 - x, y, r]);
const balls = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
// 捲髮的漩渦
const curl = (x, y, s, f = 1) => `<path d="M0 -16C12 -16 17 -6 14 4C11 13 -2 14 -7 6C-10 0 -4 -6 2 -3" transform="translate(${x} ${y}) scale(${s * f} ${s})"/>`;
const drop = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -16C8 -3 12 3 12 9C12 16 7 21 0 21C-7 21 -12 16 -12 9C-12 3 -8 -3 0 -16Z" fill="url(#rain)" stroke="#3f74b0" stroke-width="3.6"/><path d="M-6 9C-6 13 -4 15 -1 16" stroke="#fff" stroke-width="3" fill="none"/></g>`;

const head = eye => `${face(skin, balls(FRONT) + balls(SIDE) + balls(flip(SIDE)))}${eye}
<path d="M196 266C202 275 218 275 224 266C217 268 203 268 196 266Z" fill="#a8354a" stroke="#99474a" stroke-width="3.8"/>
${puffs([...SIDE], 'url(#hair)', HAIR, 4.5)}${puffs(flip(SIDE), 'url(#hair)', HAIR, 4.5)}${puffs(FRONT, 'url(#hair)', HAIR, 4.5)}
<g stroke="#c3a9dc" stroke-width="4.4" fill="none">${curl(112, 166, 0.95)}${curl(142, 138, 1.15)}${curl(184, 122, 1.2)}${curl(228, 120, 1.2, -1)}${curl(270, 136, 1.15, -1)}${curl(306, 164, 0.95, -1)}${curl(94, 212, 0.85)}${curl(92, 250, 0.9)}${curl(104, 284, 0.8)}${curl(326, 212, 0.85, -1)}${curl(328, 250, 0.9, -1)}${curl(316, 284, 0.8, -1)}</g>
<path d="M118 126C140 104 172 92 206 90" stroke="#fff" stroke-width="9" fill="none" opacity=".9"/>
<path d="M142 176C152 168 166 167 178 172M278 176C268 168 254 167 242 172" stroke="#a08cc4" stroke-width="4" fill="none"/>
${drop(134, 308, 0.86)}${drop(286, 308, 0.86)}
<g transform="translate(276 82) rotate(20)"><path d="M-44 -6C-32 -44 -12 -76 18 -96C24 -84 40 -76 58 -78C46 -62 42 -36 46 -6Z" fill="url(#hat)" stroke="${NIGHT}" stroke-width="4.5"/><path d="M-28 -14C-18 -42 -4 -62 14 -78" stroke="#d2c0ff" stroke-width="6" fill="none" opacity=".8"/><path d="M18 -96C20 -84 28 -74 42 -70" stroke="${NIGHT}" stroke-width="3.4" fill="none" opacity=".6"/><path d="M-46 -22C-20 -12 24 -12 47 -22L48 -4C24 8 -20 8 -48 -4Z" fill="#ffd9ec" stroke="${NIGHT}" stroke-width="4"/><path d="M-74 2C-74 -8 -50 -10 -46 -6C-20 6 24 6 47 -6C54 -10 76 -8 76 2C76 16 40 24 0 24C-40 24 -74 16 -74 2Z" fill="url(#hat)" stroke="${NIGHT}" stroke-width="4.5"/><path d="M-60 6C-40 14 -20 16 4 16" stroke="#d2c0ff" stroke-width="5" fill="none" opacity=".8"/><path d="M8 -34C-4 -36 -14 -28 -14 -17C-14 -6 -4 2 8 0C0 -4 -4 -10 -4 -17C-4 -24 0 -30 8 -34Z" fill="url(#gold)" stroke="#8a5a22" stroke-width="3"/></g>`;

export const nebula = {
  box: BOX,
  foot: 486,
  fly: 1,
  neck: NECK,
  face: [80, 56, 260],
  defs: faceDefs(skin, '#ff9ab8') + e.defs + GOLD
    + linU('hair', [[0, '#ffffff'], [0.5, '#fbf3ff'], [1, '#e6d2f4']], [0, 90, 0, 310]) + linU('hairBack', [[0, '#ede0fa'], [1, '#cdb7e6']], [0, 60, 0, 330])
    + lin('hat', [[0, '#a78cf0'], [1, '#6c52bc']]) + linU('dress', [[0, '#cdb6ff'], [1, '#8f78dc']], [0, 290, 0, 420]) + lin('shawl', [[0, '#ffffff'], [1, '#e4d8f8']])
    + linU('cloud', [[0, '#ffffff'], [0.55, '#eef0ff'], [1, '#b9bfe8']], [0, 380, 0, 486]) + lin('rain', [[0, '#d8f5ff'], [1, '#6cb8f0']]),
  parts: [
    {
      group: 'head',
      svg: puffs([[210, 236, 84], [210, 108, 60], [146, 116, 50], [276, 116, 50], [96, 164, 46], [324, 164, 46], [70, 220, 44], [350, 220, 44], [78, 276, 42], [342, 276, 42], [118, 312, 34], [302, 312, 34]], 'url(#hairBack)', HAIR)
        + `<g stroke="#b79ad6" stroke-width="4.6" fill="none">${curl(66, 220, 1.3)}${curl(74, 282, 1.2)}${curl(354, 220, 1.3, -1)}${curl(346, 282, 1.2, -1)}${curl(112, 322, 1)}${curl(308, 322, 1, -1)}</g>`,
    },
    {
      pivot: [210, 440],
      sway: [1.6, 3.4],
      svg: puffs([[66, 446, 28], [104, 424, 36], [150, 436, 44], [212, 440, 46], [272, 434, 44], [320, 424, 36], [356, 446, 28], [186, 404, 34], [240, 404, 34]], 'url(#cloud)', '#7c83bc')
        + '<path d="M72 430C80 412 96 402 112 402M126 452C134 462 146 466 158 464M248 464C262 468 276 464 284 454M338 460C346 464 354 464 362 460" stroke="#a9afde" stroke-width="4.6" fill="none"/><path d="M172 450C176 456 184 456 188 450M232 450C236 456 244 456 248 450" stroke="#5a5f98" stroke-width="4.4" fill="none"/><path d="M204 460C207 464 213 464 216 460" stroke="#5a5f98" stroke-width="3.6" fill="none"/><g fill="#ff9ab8" opacity=".55"><ellipse cx="166" cy="462" rx="10" ry="5.5"/><ellipse cx="254" cy="462" rx="10" ry="5.5"/></g>',
    },
    {
      group: 'body',
      svg: `<g stroke="${NIGHT}" stroke-width="4"><path d="M168 404C158 404 150 412 152 422C156 430 176 430 186 424L190 408Z" fill="url(#hat)"/><path d="M252 404C262 404 270 412 268 422C264 430 244 430 234 424L230 408Z" fill="url(#hat)"/></g>
<path d="M180 290C168 324 142 362 114 392C124 406 140 402 152 412C166 420 184 408 210 414C236 408 254 420 268 412C280 402 296 406 306 392C278 362 252 324 240 290Z" fill="url(#dress)" stroke="${NIGHT}" stroke-width="4.5"/><path d="M122 388C134 398 146 392 158 402C174 408 190 398 210 404C230 398 246 408 262 402C274 392 286 398 298 388" stroke="#fff" stroke-width="5.5" fill="none" opacity=".9"/><path d="M186 344C176 364 166 380 158 392M210 340V396M234 344C244 364 254 380 262 392" stroke="#7a62c8" stroke-width="3.4" fill="none" opacity=".7"/>
${tube('M174 318C150 332 134 350 128 368', 20, '#b7a0f4', NIGHT)}<path d="M112 356C122 352 140 358 146 368C146 382 132 392 118 388C104 384 102 366 112 356Z" fill="url(#shawl)" stroke="${NIGHT}" stroke-width="4"/>
<path d="M210 292C182 286 154 298 142 324C150 334 160 328 168 338C178 330 188 332 196 342C202 336 206 334 210 338C214 334 218 336 224 342C232 332 242 330 252 338C260 328 270 334 278 324C266 298 238 286 210 292Z" fill="url(#shawl)" stroke="${HAIR}" stroke-width="4.5"/><path d="M160 318C174 308 190 306 202 310M260 318C246 308 230 306 218 310" stroke="#cbb8ec" stroke-width="3.6" fill="none"/>${drop(210, 312, 0.72)}`,
    },
    {
      group: 'body',
      pivot: [248, 320],
      act: [-20, 8, -14],
      svg: `${tube('M248 320C278 338 310 336 330 322', 20, '#b7a0f4', NIGHT)}<path d="M316 308C328 304 344 314 348 328C344 342 330 346 320 340C312 330 310 318 316 308Z" fill="url(#shawl)" stroke="${NIGHT}" stroke-width="4"/>${tube('M338 334L378 240', 6, '#f4c56a', '#8a5a22', 3.6)}${at(346, 316, fist(skin.fill[1], skin.line), 20, 0.84)}<path d="M384 210C400 208 412 220 410 236C402 230 394 230 388 236C390 228 390 218 384 210Z" fill="url(#gold)" stroke="#8a5a22" stroke-width="3.4"/>${drop(382, 222, 1.3)}`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
  ],
};
