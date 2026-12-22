// 小圖：菁英怪的王冠、四個地區的寶物、「點擊」的圖示。框都是 100×100
import { GOLD, lin, rad, star } from './kit.js';

const item = (defs, svg, foot = 94) => ({ box: [0, 0, 100, 100], foot, defs, parts: [{ svg }] });
const glow = (id, color) => rad(id, [[0, color, 0.8], [0.6, color, 0.28], [1, color, 0]], '');

export const ITEM_ART = {
  crown: item(GOLD, `<path d="M13 80L7 34L30 54L50 18L70 54L93 34L87 80C64 88 36 88 13 80Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="5"/>
<path d="M15 68C38 76 62 76 85 68" stroke="#b86a24" stroke-width="3.5" fill="none"/><path d="M19 56L16 46M50 34L44 46" stroke="#fffbe0" stroke-width="4.5" fill="none"/>
<g stroke="#8a4f22" stroke-width="4" fill="#fff0a8"><circle cx="7" cy="30" r="6"/><circle cx="50" cy="13" r="7"/><circle cx="93" cy="30" r="6"/></g>
<path d="M50 48L59 59L50 70L41 59Z" fill="#ff5f7e" stroke="#8a2740" stroke-width="3.5"/><path d="M46 58L50 53" stroke="#ffd0d6" stroke-width="3"/>
<g fill="#5fcdf5" stroke="#2a6a92" stroke-width="3"><circle cx="28" cy="67" r="4.5"/><circle cx="72" cy="67" r="4.5"/></g>`, 84),

  fruit: item(glow('halo', '#fff27a') + rad('body', [[0, '#fffbc4'], [0.4, '#ffd95a'], [0.8, '#ff9a4a'], [1, '#e8663f']], 'cx=".36" cy=".3" r=".8"') + lin('leaf', [[0, '#3fa468'], [1, '#b2ea84']]),
    `<circle cx="50" cy="56" r="48" fill="url(#halo)"/>
<path d="M50 30C62 22 84 30 84 54C84 76 66 90 50 90C34 90 16 76 16 54C16 30 38 22 50 30Z" fill="url(#body)" stroke="#a04a2e" stroke-width="5"/>
<path d="M28 50C28 42 34 36 41 36" stroke="#fffde0" stroke-width="6" fill="none"/><circle cx="29" cy="61" r="3.4" fill="#fffde0"/>
<path d="M50 32C49 24 50 16 56 10" stroke="#6b4638" stroke-width="5.5" fill="none"/>
<path d="M52 24C58 8 76 4 90 10C86 26 68 34 52 24Z" fill="url(#leaf)" stroke="#1f5f4b" stroke-width="4"/><path d="M58 22C66 18 74 14 82 13" stroke="#1f7553" stroke-width="2.6" fill="none"/>
<path d="${star(76, 78, 9, 3, 4)}${star(16, 24, 7, 2.4, 4)}" fill="#fffbe0"/>`),

  chest: item(GOLD + glow('halo', '#ffe27a') + lin('wood', [[0, '#c9824f'], [1, '#8a4c36']]) + lin('lid', [[0, '#dc9a60'], [1, '#a9623f']]),
    `<ellipse cx="50" cy="46" rx="48" ry="40" fill="url(#halo)"/>
<path d="M14 46C14 24 26 16 50 16C74 16 86 24 86 46Z" fill="url(#lid)" stroke="#5c2f26" stroke-width="5"/>
<path d="M14 50H86V82C86 88 82 90 78 90H22C18 90 14 88 14 82Z" fill="url(#wood)" stroke="#5c2f26" stroke-width="5"/>
<path d="M18 47H82" stroke="#fff7b8" stroke-width="6"/><path d="M26 18V44M74 18V44M26 54V88M74 54V88" stroke="url(#gold)" stroke-width="8"/>
<path d="M40 24C44 22 56 22 60 24" stroke="#ffd9a8" stroke-width="4" fill="none"/>
<path d="M40 42H60V58C60 66 54 70 50 70C46 70 40 66 40 58Z" fill="url(#gold)" stroke="#8a4f22" stroke-width="4"/><circle cx="50" cy="54" r="4" fill="#5c2f26"/><path d="M50 56V62" stroke="#5c2f26" stroke-width="3.5"/>
<path d="${star(90, 22, 9, 3, 4)}${star(10, 34, 7, 2.4, 4)}" fill="#fffbe0"/>`),

  bubble: item(rad('film', [[0, '#d8fbff', 0.25], [0.7, '#8fe6ff', 0.35], [0.92, '#6fc8ff', 0.75], [1, '#c9f4ff', 0.95]], '') + rad('pearl', [[0, '#ffffff'], [0.55, '#ffe9f4'], [1, '#d9a8d8']]) + glow('halo', '#a8f6ff'),
    `<circle cx="50" cy="50" r="50" fill="url(#halo)"/><circle cx="50" cy="50" r="40" fill="url(#film)" stroke="#3f93c9" stroke-width="4"/>
<circle cx="50" cy="54" r="17" fill="url(#pearl)" stroke="#a06aa8" stroke-width="3.5"/><ellipse cx="44" cy="48" rx="5" ry="4" fill="#fff"/>
<path d="M20 44C22 30 31 21 43 18" stroke="#fff" stroke-width="6.5" fill="none"/><circle cx="21" cy="56" r="3.6" fill="#fff"/><path d="M78 64C74 74 66 80 58 82" stroke="#e8fbff" stroke-width="4" fill="none" opacity=".8"/>`),

  meteor: item(rad('body', [[0, '#fffde0'], [0.5, '#ffe06a'], [1, '#ffab3d']]) + lin('tail', [[0, '#8fd8ff', 0], [1, '#fff3a8', 0.95]], 1, -0.8) + glow('halo', '#fff3a8'),
    `<path d="M2 98C14 72 28 54 42 42L66 66C52 78 32 90 2 98Z" fill="url(#tail)"/><path d="M8 82C16 68 22 60 30 52M34 92C46 86 54 80 60 74" stroke="#c9ecff" stroke-width="4.5" fill="none"/>
<circle cx="62" cy="40" r="38" fill="url(#halo)"/><path d="${star(62, 40, 32, 16.5, 5, -76)}" fill="url(#body)" stroke="#b5702a" stroke-width="5"/>
<path d="M54 26L58 20" stroke="#fff" stroke-width="5"/><g fill="#6b3f2a"><ellipse cx="55" cy="40" rx="3" ry="4.4"/><ellipse cx="70" cy="37" rx="3" ry="4.4"/></g><path d="M59 47C61 50 66 49 67 46" stroke="#6b3f2a" stroke-width="2.8" fill="none"/>`),

  spark: item(rad('body', [[0, '#ffffff'], [0.45, '#fff3a0'], [1, '#ffb52e']], ''),
    `<path d="${star(50, 50, 44, 20, 8, -80)}" fill="url(#body)" stroke="#b5702a" stroke-width="5"/><path d="${star(50, 50, 20, 8, 4)}" fill="#fff"/>
<path d="${star(88, 14, 9, 3, 4)}${star(12, 86, 8, 3, 4)}" fill="#fff6c4"/>`),
};
