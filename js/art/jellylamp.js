// 水母燈：深海的路燈，偶爾會跟著洋流下班
import { MON_DEFS, GOLD, lin, rad, monsterFace } from './kit.js';

const LINE = '#3563a8';
const f = monsterFace({ x: [116, 184], y: 126, r: 13.5, mouth: [150, 158, 24], line: '#2a4a86' });
const BELL = 'M150 48C82 48 40 96 38 160C38 174 48 180 58 174C66 190 84 190 94 178C104 194 126 194 136 180C142 190 158 190 164 180C174 194 196 194 206 178C216 190 234 190 242 174C252 180 262 174 262 160C260 96 218 48 150 48Z';
const arm = (d, w = 11) => `<path d="${d}" stroke="${LINE}" stroke-width="${w + 8}" fill="none"/><path d="${d}" stroke="url(#arm)" stroke-width="${w}" fill="none"/>`;
const bell = face => `<path d="${BELL}" fill="url(#bell)"/><g clip-path="url(#inBell)"><ellipse cx="150" cy="180" rx="112" ry="62" fill="url(#light)"/><path d="M150 40C104 70 92 130 96 190M150 40C196 70 208 130 204 190" stroke="#fff" stroke-width="5" fill="none" opacity=".32"/><path d="M58 146C64 106 88 78 122 68" stroke="#fff" stroke-width="10" fill="none" opacity=".85"/><path d="M262 150C250 110 232 84 206 68C236 120 236 160 230 190H270Z" fill="#4a7fd0" opacity=".28"/></g><path d="${BELL}" fill="none" stroke="${LINE}" stroke-width="5"/>${face}`;

export const jellylamp = {
  box: [0, 0, 300, 300],
  foot: 290,
  fly: 14,
  top: [150, 14],
  defs: MON_DEFS + GOLD + rad('bell', [[0, '#eafcff'], [0.5, '#a9e4fb'], [1, '#79b0f0']], 'gradientUnits="userSpaceOnUse" cx="118" cy="86" r="170"') + rad('light', [[0, '#fffbd0', 0.95], [0.6, '#fff0a0', 0.5], [1, '#fff0a0', 0]], '')
    + rad('halo', [[0, '#fff6b8', 0.7], [0.55, '#ffeea0', 0.25], [1, '#ffeea0', 0]], '') + lin('arm', [[0, '#c9ecff'], [1, '#8fa8f4']]) + `<clipPath id="inBell"><path d="${BELL}"/></clipPath>`,
  parts: [
    { svg: '<ellipse cx="150" cy="196" rx="140" ry="92" fill="url(#halo)"/>' },
    { pivot: [92, 180], sway: [6, 2.2], svg: arm('M84 180C70 204 98 220 82 244C74 256 80 268 72 280') },
    { pivot: [208, 180], sway: [-6, 2.2, 0.8], svg: arm('M216 180C230 204 202 220 218 244C226 256 220 268 228 280') },
    { pivot: [150, 180], sway: [4, 1.8], svg: `${arm('M122 184C108 208 136 222 120 248C114 258 120 268 114 276')}${arm('M178 184C192 208 164 222 180 248C186 258 180 268 186 276')}` },
    { svg: `<circle cx="150" cy="194" r="19" fill="url(#gold)" stroke="#8a4f22" stroke-width="4"/><circle cx="144" cy="188" r="5.5" fill="#fffde8"/>` },
    { svg: { dark: bell(f.dark), calm: bell(f.calm), hurt: bell(f.hurt) } },
    { svg: `<path d="M150 22C142 22 138 14 144 8C150 2 162 6 160 16C158 22 152 24 150 30" stroke="#5a3a24" stroke-width="10" fill="none"/><path d="M150 22C142 22 138 14 144 8C150 2 162 6 160 16C158 22 152 24 150 30" stroke="#ffcf4d" stroke-width="4" fill="none"/><path d="M112 58C114 38 130 28 150 28C170 28 186 38 188 58C166 66 134 66 112 58Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="4.5"/><path d="M124 48C130 40 138 36 148 36" stroke="#fffbe0" stroke-width="4.5" fill="none"/>` },
  ],
};
