// 菲莉絲：貓耳貓尾、蓬鬆的淺褐短髮、葉子披風、肉球手套
import { BOX, FOOT, NECK, SKINS, GOLD, lin, linU, rad, tube, mirror, at, faceDefs, face, eyes } from './kit.js';

const HAIR = '#7a3d33';
const LEAF = '#1f5f4b';
const e = eyes({ iris: ['#0c3a33', '#17795c', '#53cc7c', '#dcf98f'] });

const mitt = `<use href="#mittShape" fill="#8d5a4b" stroke="#8d5a4b" stroke-width="8.5"/><use href="#mittShape" fill="url(#mitt)"/>`;
const pads = `<path d="M0 -3C8 -3 16 5 16 13C16 21 8 21 0 18C-8 21 -16 21 -16 13C-16 5 -8 -3 0 -3Z" fill="#ff93a4"/>
<g fill="#ff93a4"><ellipse cx="-20" cy="-13" rx="5.4" ry="7" transform="rotate(-26 -20 -13)"/><ellipse cx="-7.5" cy="-21" rx="5.4" ry="7.2" transform="rotate(-8 -7.5 -21)"/><ellipse cx="8" cy="-21" rx="5.4" ry="7.2" transform="rotate(8 8 -21)"/><ellipse cx="21" cy="-12" rx="5.4" ry="7" transform="rotate(26 21 -12)"/></g>
<path d="M-9 5C-6 1 -2 0 1 1M-22 -16L-20 -17M-9 -24L-7 -25M6 -24L8 -25" stroke="#ffd3d8" stroke-width="3" fill="none"/>`;
const leaf = (x, y, rot, s, fill) => `<use href="#oneLeaf" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="url(#${fill})"/>`;

const ear = `<path d="M104 132C90 94 88 54 98 22C130 32 158 54 180 88Z" fill="url(#hair)" stroke="${HAIR}" stroke-width="5"/><path d="M114 116C106 88 105 64 110 46C130 55 148 70 160 90Z" fill="url(#earIn)"/><path d="M110 124C116 106 118 98 116 82C128 92 134 100 137 112C142 102 147 96 154 90C154 106 150 116 140 126Z" fill="#fff4e4"/>`;

const head = eye => `${ear}${mirror(ear)}<path d="M204 68C198 46 210 28 234 26C222 36 218 48 226 66Z" fill="url(#hair)" stroke="${HAIR}" stroke-width="4.5"/>
${face(SKINS.fair, '<use href="#bangs"/><use href="#lockL"/><use href="#lockR"/>')}${eye}
<path d="M194 259C192 276 200 285 210 285C220 285 228 276 226 259C220 264 214 263 210 258C206 263 200 264 194 259Z" fill="#a8354a"/><path d="M199 277C203 271 217 271 221 277C218 283 214 285 210 285C206 285 202 283 199 277Z" fill="#ff8f94"/><path d="M197 261L201 269L205 262Z" fill="#fff"/>
<path d="M187 256C193 264 205 264 210 257C215 264 227 264 233 256" stroke="#8c3b41" stroke-width="3.6" fill="none"/>
<g stroke="${HAIR}" stroke-width="4.5"><use href="#lockL" fill="url(#hair)"/><use href="#lockR" fill="url(#hair)"/></g>
<use href="#bangs" fill="url(#hair)"/>
<g clip-path="url(#inBangs)"><path d="M332 90C338 140 336 190 326 220L296 214C312 180 312 130 288 84Z" fill="#b9694f" opacity=".45"/>
<g fill="#b96a4c" opacity=".85"><path d="M157 164C150 146 149 128 154 108C155 128 157 146 161 160Z"/><path d="M192 158C186 136 187 116 194 98C193 120 193 140 196 156Z"/><path d="M228 156C230 134 228 114 220 96C224 118 224 138 224 154Z"/><path d="M266 160C268 142 264 122 254 104C260 126 261 144 262 160Z"/><path d="M121 168C120 152 123 138 131 124C127 142 125 154 125 168Z"/><path d="M300 166C302 150 298 134 288 120C294 138 296 152 296 166Z"/></g>
<path d="M108 152C116 126 142 108 178 101L174 113L194 99C212 97 230 98 246 101L246 113L262 105C284 113 302 128 311 150C298 136 284 128 266 122L258 134L252 118C236 114 216 113 202 115L192 129L184 117C156 121 130 132 108 152Z" fill="#fff0cf" opacity=".88"/></g>
<use href="#bangs" fill="none" stroke="${HAIR}" stroke-width="4.5"/>
<path d="M143 171C152 164 166 163 176 167M277 171C268 164 254 163 244 167" stroke="#8a4a3c" stroke-width="4" fill="none" opacity=".75"/>
<g transform="translate(292 138)" stroke="${LEAF}" stroke-width="3"><use href="#oneLeaf" transform="rotate(-112) scale(.44)" fill="url(#leaf)"/><use href="#oneLeaf" transform="rotate(-46) scale(.38)" fill="url(#leafDk)"/><circle r="8.5" fill="#fff6e2" stroke="#b5763c"/><circle r="3" fill="#ffc94d" stroke="none"/></g>
<g stroke="#8a2740" stroke-width="4"><path d="M210 308C196 293 176 290 168 298C164 308 168 320 176 324C190 324 202 318 210 308ZM210 308C224 293 244 290 252 298C256 308 252 320 244 324C230 324 218 318 210 308Z" fill="#f0606c"/><path d="M178 301C186 302 194 304 200 307M242 301C234 302 226 304 220 307" stroke="#ffb0ae" stroke-width="3" fill="none"/><circle cx="210" cy="314" r="12.5" fill="url(#gold)" stroke="#8a4f22"/><path d="M200 314H220M210 317V324" stroke="#8a4f22" stroke-width="2.6" fill="none"/></g>`;

const boot = `<path d="M184 386L182 430H204L206 386Z" fill="#ffd9c6" stroke="#a85a50" stroke-width="3.5"/><path d="M174 424C176 446 168 450 165 458C163 470 176 473 190 473C205 473 209 468 209 456L208 424Z" fill="url(#boot)" stroke="${HAIR}" stroke-width="4.5"/><rect x="168" y="416" width="44" height="15" rx="7.5" fill="#fff6e2" stroke="${HAIR}" stroke-width="4"/>`;

export const felis = {
  box: BOX,
  foot: FOOT,
  neck: NECK,
  face: [88, 62, 244],
  defs: faceDefs() + e.defs + GOLD
    + linU('hair', [[0, '#f6c68c'], [0.45, '#e9a86f'], [1, '#cf7f5f']], [180, 60, 230, 290])
    + linU('hairBack', [[0, '#c98059'], [1, '#ad614e']], [0, 120, 0, 306])
    + lin('earIn', [[0, '#f58c9c'], [1, '#ffc6c4']])
    + lin('leaf', [[0, '#3fa468'], [0.6, '#69cc78'], [1, '#b2ea84']]) + lin('leafDk', [[0, '#2b7d5b'], [1, '#58b871']])
    + lin('dress', [[0, '#f3dcc0'], [0.5, '#fff6e2'], [1, '#fdeccf']]) + lin('boot', [[0, '#b87655'], [1, '#8a4c40']])
    + rad('mitt', [[0, '#fffdf4'], [0.7, '#fff0d6'], [1, '#efcfae']])
    + `<path id="bangs" d="M210 60C152 58 110 86 95 130C89 139 81 145 71 147C77 153 83 156 89 156C87 166 87 176 88 184C88 196 89 206 91 215C105 208 115 190 121 164C121 182 125 197 136 209C139 192 146 175 157 160C158 173 164 186 177 198C178 181 183 167 192 154C193 175 201 194 217 211C223 192 227 172 228 152C234 169 244 184 259 195C262 181 265 169 266 156C271 177 281 195 297 208C301 192 302 177 300 162C307 187 317 206 329 215C331 206 332 196 332 184C333 176 333 166 331 156C337 156 343 153 349 147C339 145 331 139 325 130C310 86 268 58 210 60Z"/>`
    + `<path id="lockL" d="M97 160C83 186 78 212 83 234C79 244 72 252 62 257C80 261 96 256 106 245C106 254 104 262 99 270C114 262 123 246 124 228C125 208 123 188 119 170Z"/><path id="lockR" d="M323 160C337 186 342 212 337 234C341 244 348 252 358 257C340 261 324 256 314 245C314 254 316 262 321 270C306 262 297 246 296 228C295 208 297 188 301 170Z"/>`
    + '<path id="oneLeaf" d="M0 0C-26 10 -34 44 0 84C34 44 26 10 0 0Z"/><clipPath id="inBangs"><use href="#bangs"/></clipPath>'
    + '<g id="mittShape"><ellipse cx="0" cy="5" rx="31" ry="28"/><circle cx="-20" cy="-14" r="12"/><circle cx="-7" cy="-23" r="12"/><circle cx="8" cy="-23" r="12"/><circle cx="21" cy="-13" r="12"/></g>',
  parts: [
    {
      pivot: [172, 404],
      sway: [5.5, 2.6],
      svg: `${tube('M172 404C116 434 44 424 34 376C26 342 46 330 26 298', 22, '#e6a46c', HAIR)}<g fill="none"><path d="M174 410C120 440 52 430 41 384" stroke="#c97a57" stroke-width="8"/><path d="M34.9 332.9C35.9 322.8 35 312.4 26 298" stroke="#9a5243" stroke-width="22"/><path d="M26 368C22 346 33 334 28 310" stroke="#ffdcab" stroke-width="4" opacity=".8"/></g>`,
    },
    { svg: boot + mirror(boot) },
    {
      group: 'head',
      svg: '<path d="M210 62C128 60 80 114 78 188C68 204 64 222 69 240C62 248 55 256 47 261C60 266 74 265 84 260C82 274 77 286 68 296C88 298 104 291 115 279C117 290 115 300 111 308C126 304 138 296 146 286L274 286C282 296 294 304 309 308C305 300 303 290 305 279C316 291 332 298 352 296C343 286 338 274 336 260C346 265 360 266 373 261C365 256 358 248 351 240C356 222 352 204 342 188C340 114 292 60 210 62Z" fill="url(#hairBack)" stroke="#6b322c" stroke-width="5"/>',
    },
    {
      group: 'body',
      svg: `<path d="M180 290C172 320 162 352 148 384C152 396 170 392 180 398C192 404 200 396 210 398C220 396 228 404 240 398C250 392 268 396 272 384C258 352 248 320 240 290Z" fill="url(#dress)" stroke="#8d5a4b" stroke-width="4.5"/>
<path d="M151 377C170 386 250 386 269 377" stroke="#69bd74" stroke-width="7" fill="none"/><path d="M184 366L180 390M212 370V392M238 366L242 390" stroke="#dcb894" stroke-width="3" fill="none"/>
${tube('M172 316C152 326 136 340 124 356', 20, '#fbe9cf', '#8d5a4b')}${at(110, 368, `${mitt}<path d="M-12 -22V-12M3 -25V-14M17 -20L15 -11" stroke="#d3a689" stroke-width="3" fill="none"/>`, 214)}
<g stroke="${LEAF}" stroke-width="4">${leaf(196, 296, 66, 1.02, 'leafDk')}${leaf(224, 296, -66, 1.02, 'leafDk')}${leaf(202, 296, 34, 1.06, 'leaf')}${leaf(218, 296, -34, 1.06, 'leaf')}${leaf(210, 298, 0, 0.98, 'leaf')}</g>
<path d="M210 312V366M210 334L200 326M210 334L220 326M210 350L201 342M210 350L219 342M196 312L166 358M184 330L182 318M176 343L164 338M224 312L254 358M236 330L238 318M244 343L256 338" stroke="#2b7d5b" stroke-width="2.4" fill="none" opacity=".75"/>`,
    },
    {
      group: 'body',
      pivot: [256, 322],
      act: [-26, 10, -26],
      svg: `${tube('M252 320C278 330 306 328 326 318', 20, '#fbe9cf', '#8d5a4b')}<path d="M256 326C280 336 304 334 322 325" stroke="#e8c6a4" stroke-width="6" fill="none"/>${at(346, 300, mitt + pads, 16, 1.16)}`,
    },
    { group: 'head', svg: { open: head(e.open), shut: head(e.shut), fever: head(e.fever) } },
  ],
};
