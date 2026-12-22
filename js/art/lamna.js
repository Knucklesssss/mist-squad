// 拉姆娜：鯊魚連帽外套、灰藍短髮、尖牙，嘴裡叼著魚骨。兇巴巴的，其實很怕寂寞
import { BOX, FOOT, NECK, SKINS, SHOE, lin, linU, tube, mirror, at, wisp, faceDefs, face, fringe, fringeDefs, eyes, fist } from './kit.js';

const HAIR = '#2c3757';
const SHARK = '#24365c';
const skin = SKINS.fair;
const e = eyes({ kind: 'sharp', iris: ['#5c0d26', '#cc3350', '#ff7f78', '#ffe0c4'], lash: '#232b45' });

const HOOD = 'M210 32C112 30 54 96 54 192C54 252 74 294 106 316C150 334 270 334 314 316C346 294 366 252 366 192C366 96 308 30 210 32Z';
const HOLE = 'M210 114C146 114 107 150 105 210C105 252 124 286 156 304C190 315 230 315 264 304C296 286 315 252 315 210C313 150 274 114 210 114Z';
const RIM = 'M210 96C134 96 88 140 87 210C87 262 110 300 150 319C190 330 230 330 270 319C310 300 333 262 333 210C332 140 286 96 210 96Z';
// 帽緣的牙齒：沿著開口的上半圈排
const teeth = (() => {
  const n = 9;
  const p = (i, k) => {
    const a = ((196 + (148 * i) / n) * Math.PI) / 180;
    return `${(210 + 105 * k * Math.cos(a)).toFixed(1)} ${(210 + 96 * k * Math.sin(a)).toFixed(1)}`;
  };
  return Array.from({ length: n }, (_, i) => `M${p(i, 1.06)}L${p(i + 0.5, 0.79)}L${p(i + 1, 1.06)}Z`).join('');
})();

const hoodEye = `<ellipse cx="122" cy="88" rx="11" ry="13" fill="#141c36"/><circle cx="118" cy="82" r="4.4" fill="#fff"/><path d="M102 70L142 84" stroke="${SHARK}" stroke-width="7" fill="none"/><path d="M66 216C74 224 74 236 68 246M78 222C86 230 86 242 80 252M68 184C76 192 77 204 72 214" stroke="${SHARK}" stroke-width="4" fill="none" opacity=".8"/>`;

const head = eye => `<path d="${HOLE}" fill="#83304f"/>${face(skin, '<use href="#bangs"/><use href="#lock"/><use href="#lockR"/>')}${eye}
<path d="M193 274C199 264 213 262 224 268" stroke="#99474a" stroke-width="4.2" fill="none"/><path d="M198 268L203 279L210 265.5Z" fill="#fff" stroke="#99474a" stroke-width="2.4"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lock" fill="url(#hair)"/><use href="#lockR" fill="url(#hair)"/></g>
${fringe({
    line: HAIR, dark: '#53678f', light: '#e6f0fb', gloss: 'M104 176C130 152 168 144 210 144C252 144 290 152 316 176L308 182C284 166 250 158 210 158C170 158 136 166 112 182Z',
    strands: wisp(122, 196, 160, 100, 7, -8) + wisp(144, 208, 178, 100, 6, -8) + wisp(164, 178, 192, 100, 5, -5) + wisp(184, 200, 204, 100, 6, -4) + wisp(224, 192, 218, 100, 6, 3) + wisp(240, 166, 228, 100, 5, 3) + wisp(268, 192, 238, 100, 6, 7) + wisp(300, 204, 254, 100, 7, 9),
  })}
<path d="M138 168L185 182M282 168L235 182" stroke="#3a4a70" stroke-width="5.4" fill="none"/>
<path d="${teeth}" fill="#ffffff" stroke="#7387ac" stroke-width="3.4"/>
<path d="${HOOD}${HOLE}" fill="url(#shark)" fill-rule="evenodd" stroke="${SHARK}" stroke-width="5"/><path d="${RIM}${HOLE}" fill="url(#belly)" fill-rule="evenodd"/><path d="${HOLE}" fill="none" stroke="${SHARK}" stroke-width="4.5"/>
<path d="M80 150C94 96 142 58 200 52" stroke="#c9dcf2" stroke-width="10" fill="none" opacity=".75"/><path d="M352 160C360 230 344 290 312 310C290 320 260 324 236 326C300 316 338 270 352 160Z" fill="${SHARK}" opacity=".3"/>
${hoodEye}${mirror(hoodEye)}<path d="M194 72L200 78M226 72L220 78" stroke="${SHARK}" stroke-width="5"/>
<g transform="translate(222 268) rotate(-13)"><path d="M0 0H48M12 -10L15 10M24 -11L27 11M36 -10L39 10" stroke="#4d5a80" stroke-width="11"/><path d="M46 -14C62 -16 76 -8 80 0C76 8 62 16 46 14Z" fill="#fff" stroke="#4d5a80" stroke-width="4"/><path d="M0 0H48M12 -10L15 10M24 -11L27 11M36 -10L39 10" stroke="#fff" stroke-width="4.5"/><circle cx="62" cy="-3" r="3.6" fill="#4d5a80"/><path d="M80 0L72 3" stroke="#4d5a80" stroke-width="3"/></g>`;

const leg = high => `<path d="M182 392L183 428H206L208 392Z" fill="#ffe3d2" stroke="${skin.line}" stroke-width="3.5"/><path d="M181 ${high}L182 432H207L208 ${high}Z" fill="#fff" stroke="${SHARK}" stroke-width="3.6"/><path d="M182 ${high + 8}H208" stroke="#ff6b7a" stroke-width="5"/>
<path d="${SHOE}" fill="url(#shoe)" stroke="${SHARK}" stroke-width="4.5"/><path d="M164 460C166 474 176 474 190 474C206 474 210 470 209 459C196 464 178 464 164 460Z" fill="#fff" stroke="${SHARK}" stroke-width="4"/><path d="M186 432L200 428M184 441L200 437" stroke="#fff" stroke-width="4"/>`;

export const lamna = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [80, 50, 260],
  defs: faceDefs(skin) + e.defs
    + linU('hair', [[0, '#8fa6c8'], [0.5, '#a9bedb'], [1, '#6f86ad']], [200, 100, 220, 280])
    + linU('shark', [[0, '#86a6cf'], [0.5, '#5f80b0'], [1, '#456294']], [150, 30, 260, 330]) + lin('belly', [[0, '#ffffff'], [1, '#d3e0f0']])
    + linU('jacket', [[0, '#7296c4'], [1, '#456294']], [0, 300, 0, 400]) + linU('tail', [[0, '#7c9eca'], [0.6, '#5678a8'], [1, '#c4d6ea']], [90, 330, 110, 430])
    + lin('shoe', [[0, '#ff7a86'], [1, '#d8405a']])
    + fringeDefs('M210 96C148 96 104 130 98 190C96 210 98 226 102 238C114 224 121 208 125 190C129 204 136 213 147 219C148 202 154 187 164 174C166 189 172 200 185 209C187 190 192 175 202 162C206 179 213 192 226 201C227 184 231 171 239 160C245 177 255 192 270 201C272 188 276 179 282 170C286 189 293 204 304 215C306 204 306 195 305 186C310 204 316 222 321 236C324 218 324 204 322 190C316 130 272 96 210 96Z')
    + '<path id="lock" d="M103 176C92 208 90 236 99 262C103 274 110 282 120 286C117 276 119 267 124 258C130 240 128 210 123 184Z"/><use id="lockR" href="#lock" transform="translate(420 0) scale(-1 1)"/>',
  parts: [
    {
      pivot: [176, 372],
      sway: [6, 2.1],
      svg: `<path d="M184 350C152 374 114 382 80 366C60 356 42 334 12 326C14 352 24 370 40 382C26 396 20 416 26 438C50 432 70 416 84 400C120 412 160 404 190 388Z" fill="url(#tail)" stroke="${SHARK}" stroke-width="5"/><path d="M176 362C146 382 112 388 84 378M30 342C40 350 50 358 58 368" stroke="#c9dcf2" stroke-width="5" fill="none" opacity=".7"/>`,
    },
    { svg: leg(414) + mirror(leg(402)) },
    { group: 'head', svg: `<path d="M172 60C178 18 206 -20 262 -40C252 -6 258 26 284 62Z" fill="url(#shark)" stroke="${SHARK}" stroke-width="5"/><path d="M190 46C196 20 214 -4 240 -18" stroke="#c9dcf2" stroke-width="7" fill="none" opacity=".75"/><path d="${HOOD}" fill="#83304f" stroke="${SHARK}" stroke-width="5"/>` },
    {
      group: 'body',
      svg: `<path d="M152 376C154 394 158 402 162 408H206L210 398L214 408H258C262 402 266 394 268 376Z" fill="#3b4574" stroke="${SHARK}" stroke-width="4.5"/>
<path d="M168 298C148 326 138 356 142 386C152 398 180 396 210 396C240 396 268 398 278 386C282 356 272 326 252 298Z" fill="url(#jacket)" stroke="${SHARK}" stroke-width="4.5"/>
<path d="M190 304C182 334 182 366 186 395H234C238 366 238 334 230 304Z" fill="url(#belly)" stroke="${SHARK}" stroke-width="3.4"/><path d="M210 312V394" stroke="#7387ac" stroke-width="4"/><path d="M205 346H215V362H205Z" fill="#ffd257" stroke="#8a5a22" stroke-width="3"/>
<path d="M194 322C190 334 190 344 192 352M226 322C230 334 230 340 228 348" stroke="#ff6b7a" stroke-width="5" fill="none"/><path d="M146 380C180 390 240 390 274 380" stroke="${SHARK}" stroke-width="3" fill="none" opacity=".6"/>
${tube('M170 324C142 334 128 356 154 376', 24, 'url(#jacket)', SHARK)}<path d="M148 366C158 372 168 374 180 372L178 388C164 390 152 388 144 382Z" fill="#6488b8" stroke="${SHARK}" stroke-width="4"/>`,
    },
    {
      group: 'body',
      pivot: [250, 324],
      act: [-12, 26, -10],
      svg: `${tube('M250 324C276 342 304 342 326 330', 25, 'url(#jacket)', SHARK)}<path d="M260 326C282 338 304 338 322 328" stroke="#a9c4e6" stroke-width="5" fill="none"/><path d="M314 316L334 306C342 316 344 330 340 342L322 346C322 336 320 326 314 316Z" fill="url(#belly)" stroke="${SHARK}" stroke-width="4.5"/>${at(350, 320, fist('#ffe3d2', skin.line), -8, 1.02)}`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
  ],
};
