// 背景音樂的譜：四個地區各一首，菁英和 Boss 共用一首。這裡只有資料和「第幾格要放哪些音」，不碰聲音。
//
//   steps    一小節幾格（一格是十六分音符）      bpm    每分鐘幾拍      swing  單數格晚多少格，聽起來比較跳
//   scale    主音、音階（離主音幾個半音）、連點時往上爬的五個音級；音效也照這個調
//   chords   每小節一個和弦；voicings 是和弦的六個音：根音、低音的另一個音、上面四個音
//   lead     每小節的旋律，寫成「第幾格＋音名：幾格長」
//   parts    段落。lead 是哪些樂器一起奏旋律：[樂器, 音量, 頻率倍數, 晚幾格]
//            tracks 是伴奏 [樂器, 節奏, 音量, 左右]：數字是和弦的第幾個音、# 是上面四個音一起
//            drums 是打擊樂 [樂器, 節奏, 音量, 左右]：數字是輕重 1–9
//            節奏一格一個字：. 休息、- 延長前一個音；可以寫好幾小節長

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function hz(name) {
  const [, note, sign, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
  const semi = SEMI[note] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0) + 12 * (Number(octave) + 1);
  return 440 * 2 ** ((semi - 69) / 12);
}

const song = ({ scale: [root, mode, ladder], chords, voicings, lead, ...rest }) => ({
  ...rest,
  scale: { root: hz(root), mode, ladder },
  chords: chords.split(' '),
  voicings: Object.fromEntries(Object.entries(voicings).map(([name, notes]) => [name, notes.split(' ').map(hz)])),
  lead: lead.map(bar => bar.split(' ').map(n => {
    const [, at, note, len] = /^(\d+)([A-G][#b]?\d):(\d+)$/.exec(n);
    return { at: Number(at), f: hz(note), len: Number(len) };
  })),
});

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const FIVE = [0, 1, 2, 4, 5]; // 大調五聲：怎麼連點都好聽

// 涅莫拉（叢林）：馬林巴、笛子、沙鈴、手鼓
function nemora() {
  const tracks = [
    ['marimba', '2..4..5.3..4..5.', 0.16, -0.25],
    ['marimba', '..3..3....2..3..', 0.07, -0.25],
    ['bass', '0--...0-1--...0-', 0.17],
  ];
  const drums = [
    ['shaker', '9363936393639363', 0.13, 0.3],
    ['click', '....9.......9...', 0.06, -0.4],
  ];
  const congas = [
    ['kick', '9.......9.......9.......9.9.....', 0.34],
    ['congaHi', '...9..9....9....', 0.09, 0.45],
    ['congaLo', `${'..............9.'.repeat(3)}..............99`, 0.11, 0.2],
  ];
  return song({
    bpm: 112, steps: 16, swing: 0.14,
    scale: ['G4', MAJOR, FIVE],
    chords: 'C D Bm Em C D G G C D Bm Em C D7 G G Am Bm C D Am B7 Em D',
    voicings: {
      C: 'C3 G2 C4 E4 G4 B4', D: 'D3 A2 D4 F#4 A4 D5', D7: 'D3 A2 C4 F#4 A4 D5', Bm: 'B2 F#2 B3 D4 F#4 A4',
      Em: 'E3 B2 B3 E4 G4 D5', G: 'G2 D3 B3 D4 G4 B4', Am: 'A2 E3 C4 E4 G4 A4', B7: 'B2 F#2 B3 D#4 F#4 A4',
    },
    lead: [
      '0E5:3 3G5:3 6B5:2 8A5:4 12G5:2 14E5:2',
      '0F#5:3 3A5:3 6D6:6 12B5:2 14A5:2',
      '0B5:3 3A5:3 6F#5:2 8D5:4 12E5:2 14F#5:2',
      '0G5:3 3E5:3 6B4:6 12B4:2 14D5:2',
      '0E5:3 3G5:3 6B5:2 8C6:4 12B5:2 14G5:2',
      '0A5:3 3F#5:3 6A5:2 8D6:6 14C6:2',
      '0B5:2 2A5:2 4G5:4 8D5:4 12E5:2 14F#5:2',
      '0G5:10 12B4:2 14D5:2',
      '0E5:3 3G5:3 6B5:2 8A5:4 12G5:2 14E5:2',
      '0F#5:3 3A5:3 6D6:4 10E6:2 12D6:2 14B5:2',
      '0B5:3 3A5:3 6F#5:2 8D5:2 10E5:2 12F#5:2 14A5:2',
      '0G5:3 3E5:3 6B4:5 12D5:2 14D#5:2',
      '0E5:3 3G5:3 6C6:2 8B5:4 12A5:2 14B5:2',
      '0C6:3 3A5:3 6F#5:2 8A5:4 12C6:2 14D6:2',
      '0B5:3 3G5:3 6D5:2 8G5:8',
      '4D5:1 5E5:1 6G5:1 7A5:1 8B5:4 12A5:2 14B5:2',
      '0C6:6 6B5:2 8A5:4 12E5:4',
      '0D6:6 6C6:2 8B5:4 12F#5:4',
      '0E6:6 6D6:2 8B5:4 12G5:4',
      '0A5:4 4B5:4 8D6:8',
      '0C6:6 6B5:2 8A5:4 12C6:4',
      '0B5:6 6A5:2 8F#5:4 12D#5:4',
      '0E5:4 4G5:4 8B5:8',
      '0A5:8 12B4:2 14D5:2',
    ],
    parts: [
      { bars: 8, lead: [['flute', 0.23]], tracks, drums },
      { bars: 8, lead: [['flute', 0.23], ['bell', 0.022, 2, 2]], tracks, drums: [...drums, ...congas] },
      {
        bars: 8, lead: [['pulse', 0.14]],
        tracks: [...tracks, ['pad', '#---------------', 0.009]],
        drums: [...drums, ...congas, ['clap', '....9.......9...', 0.15]],
      },
    ],
  });
}

// 瑟魯沙（沙漠）：撥弦、簧管、中東手鼓。音階的第二和第三個音隔得特別開，就是沙漠的味道
function serusha() {
  const riff = [
    ['oud', '3..34.3.2..34.5.', 0.3, -0.3],
    ['oud', '.2....2..2....2.', 0.11, -0.3],
    ['bass', '0-.0..1-0-..1-..', 0.17],
  ];
  const drums = [
    ['dum', '9.......9.......', 0.36],
    ['tek', '..7...9.....9...', 0.42, 0.3],
    ['tek', '...3....3.33..33', 0.36, 0.4],
  ];
  const market = [
    ['shaker', '5273527352735273', 0.17, -0.4],
    ['zill', `9...............${'................'.repeat(3)}`, 0.05, 0.5],
    ['clap', '............7...', 0.26, -0.2],
  ];
  return song({
    bpm: 104, steps: 16, swing: 0.06,
    scale: ['E4', [0, 1, 4, 5, 7, 8, 10], FIVE],
    chords: 'E F E E Am Dm F E E F E E Am Dm F E Am G F E Am Dm F E',
    voicings: {
      E: 'E2 B2 B3 E4 G#4 B4', F: 'F2 C3 C4 F4 A4 C5', Am: 'A2 E2 C4 E4 A4 C5',
      Dm: 'D3 A2 A3 D4 F4 A4', G: 'G2 D3 B3 D4 G4 B4',
    },
    lead: [
      '0B4:2 2E5:4 6F5:1 7E5:1 8G#5:4 12F5:2 14E5:2',
      '0A5:6 6G#5:1 7A5:1 8C6:4 12A5:2 14F5:2',
      '0B5:6 6A5:1 7B5:1 8G#5:4 12F5:2 14G#5:2',
      '0E5:6 6D5:1 7E5:1 8F5:2 10E5:2 12B4:4',
      '0C5:2 2E5:4 6F5:1 7E5:1 8A5:4 12B5:2 14C6:2',
      '0D6:6 6C6:1 7D6:1 8A5:4 12F5:2 14A5:2',
      '0C6:4 4B5:2 6A5:2 8A5:2 10G#5:2 12F5:4',
      '0E5:8 8F5:1 9E5:1 10D5:2 12E5:4',
      '0B4:2 2E5:4 6F5:1 7E5:1 8G#5:4 12F5:2 14E5:2',
      '0A5:6 6G#5:1 7A5:1 8C6:2 10D6:2 12C6:2 14A5:2',
      '0B5:4 4C6:1 5B5:1 6A5:2 8G#5:4 12F5:2 14G#5:2',
      '0E5:4 4F5:2 6G#5:2 8B5:8',
      '0C6:3 3B5:1 4A5:2 6C6:2 8E6:4 12D6:2 14C6:2',
      '0D6:3 3E6:1 4F6:4 8D6:4 12A5:4',
      '0C6:3 3B5:1 4A5:4 8A5:2 10G#5:2 12F5:4',
      '0E5:12',
      '0E6:6 6D6:1 7E6:1 8C6:4 12A5:4',
      '0D6:6 6C6:1 7D6:1 8B5:4 12G5:4',
      '0C6:6 6B5:1 7C6:1 8A5:4 12F5:4',
      '0B5:4 4A5:2 6G#5:2 8E5:8',
      '0A5:2 2C6:4 6B5:1 7C6:1 8E6:4 12D6:2 14C6:2',
      '0D6:2 2F6:4 6E6:1 7F6:1 8D6:4 12C6:2 14A5:2',
      '0C6:4 4B5:2 6A5:2 8F5:4 12A5:2 14G#5:2',
      '0G#5:4 4F5:2 6E5:6',
    ],
    parts: [
      { bars: 8, lead: [['oud', 0.66], ['oud', 0.34, 0.5]], tracks: riff, drums },
      { bars: 8, lead: [['reed', 0.2], ['oud', 0.3]], tracks: riff, drums: [...drums, ...market] },
      {
        bars: 8, lead: [['flute', 0.21], ['oud', 0.34, 0.5]],
        tracks: [...riff, ['pad', '#---------------', 0.01]],
        drums: [...drums, ...market],
      },
    ],
  });
}

// 布托斯（海底）：慢慢搖的三拍子。豎琴像水流，玻璃一樣的主奏，偶爾有水滴
function bythos() {
  const flow = [
    ['harp', '2.3.4.5.4.3.', 0.32, -0.25],
    ['bass', '0-------1---', 0.14],
    ['pad', '#-----------', 0.015],
  ];
  const drops = [['drop', ['......5.....', '............', '..3.........', '.........4..'].join(''), 0.17, 0.45]];
  const sway = [['shaker', '....6...4...', 0.18, 0.3]];
  return song({
    bpm: 92, steps: 12, swing: 0,
    scale: ['F4', MAJOR, FIVE],
    chords: 'F Gm/F F Gm/F Dm Am Bb C F Gm/F F Gm/F Dm Bb C F6 Bb C/Bb Am Dm Gm Am Bb C',
    voicings: {
      F: 'F2 C3 A3 C4 E4 A4', 'Gm/F': 'F2 D3 Bb3 D4 G4 Bb4', Dm: 'D3 A2 A3 C4 F4 A4', Am: 'A2 E3 G3 C4 E4 G4',
      Bb: 'Bb2 F3 A3 D4 F4 A4', C: 'C3 G2 Bb3 E4 G4 Bb4', F6: 'F2 C3 A3 C4 D4 A4', 'C/Bb': 'Bb2 G3 C4 E4 G4 C5', Gm: 'G2 D3 Bb3 D4 F4 Bb4',
    },
    lead: [
      '0C5:4 4E5:4 8A5:4',
      '0G5:8 8D5:4',
      '0E5:4 4A5:4 8C6:4',
      '0Bb5:8 8G5:4',
      '0A5:6 6G5:2 8F5:4',
      '0E5:6 6F5:2 8G5:4',
      '0A5:6 6G5:2 8F5:2 10D5:2',
      '0G5:8 8E5:2 10G5:2',
      '0C5:4 4E5:4 8A5:4',
      '0G5:6 6A5:2 8Bb5:4',
      '0A5:4 4C6:4 8E6:4',
      '0D6:8 8Bb5:4',
      '0C6:6 6Bb5:2 8A5:4',
      '0F5:6 6G5:2 8A5:4',
      '0Bb5:4 4G5:4 8E5:4',
      '0F5:10',
      '0D6:6 6C6:2 8Bb5:2 10A5:2',
      '0C6:6 6Bb5:2 8G5:4',
      '0G5:4 4A5:2 6C6:2 8E6:4',
      '0D6:8 8A5:4',
      '0Bb5:6 6A5:2 8G5:2 10F5:2',
      '0E5:4 4G5:4 8C6:4',
      '0A5:6 6G5:2 8F5:4',
      '0E5:6 6G5:2 8Bb5:2 10G5:2',
    ],
    parts: [
      { bars: 8, lead: [['glass', 0.14]], tracks: flow, drums: [] },
      { bars: 8, lead: [['glass', 0.14], ['bell', 0.035, 2, 2]], tracks: [...flow, ...drops], drums: sway },
      {
        bars: 8, lead: [['flute', 0.14], ['glass', 0.07]],
        tracks: [['harp', '234543234543', 0.24, -0.25], ...flow.slice(1), ...drops],
        drums: [...sway, ['kick', '9...........', 0.24]],
      },
    ],
  });
}

// 夏瑪因（天空）：輕快、一直往上飛。豎琴、笛子、弦樂，和弦裡升高的第四個音讓它聽起來飄飄的
function shamayim() {
  const wind = [
    ['harp', '2.3.4.5.4.3.4.5.', 0.32, 0.25],
    ['bass', '0--.0-1-0--.1-0-', 0.15],
  ];
  const drums = [
    ['shaker', '6.4.7.4.6.4.7.4.', 0.18, 0.3],
    ['kick', '9.....5.9.......', 0.32],
  ];
  const lift = [['clap', '....9.......9...', 0.22]];
  return song({
    bpm: 126, steps: 16, swing: 0,
    scale: ['A4', MAJOR, FIVE],
    chords: 'A B/A A B/A F#m D Bm E A B/A A B/A F#m D E A D E C#m F#m Bm C#m D E',
    voicings: {
      A: 'A2 E3 B3 C#4 E4 A4', 'B/A': 'A2 F#3 B3 D#4 F#4 B4', 'F#m': 'F#2 C#3 A3 C#4 E4 A4', D: 'D3 A2 A3 C#4 F#4 A4',
      Bm: 'B2 F#3 A3 D4 F#4 A4', E: 'E3 B2 G#3 B3 E4 G#4', 'C#m': 'C#3 G#2 G#3 B3 E4 G#4',
    },
    lead: [
      '0A5:3 3G#5:3 6E5:2 8C#6:6 14A5:2',
      '0B5:3 3A5:3 6F#5:2 8D#6:6 14B5:2',
      '0C#6:3 3B5:3 6A5:2 8E6:6 14C#6:2',
      '0D#6:3 3C#6:3 6B5:2 8F#5:8',
      '0A5:3 3B5:3 6C#6:2 8E6:4 12C#6:2 14B5:2',
      '0A5:3 3B5:3 6C#6:2 8F#5:6 14A5:2',
      '0B5:3 3C#6:3 6D6:2 8F#6:4 12E6:2 14D6:2',
      '0E6:6 6D6:2 8B5:4 12G#5:2 14B5:2',
      '0A5:3 3G#5:3 6E5:2 8C#6:6 14A5:2',
      '0B5:3 3A5:3 6F#5:2 8D#6:6 14B5:2',
      '0C#6:3 3E6:3 6F#6:2 8E6:6 14C#6:2',
      '0D#6:3 3C#6:3 6D#6:2 8B5:8',
      '0C#6:3 3B5:3 6A5:2 8C#6:4 12E6:4',
      '0F#6:6 6E6:2 8D6:4 12A5:4',
      '0B5:3 3C#6:3 6B5:2 8G#5:4 12B5:4',
      '0A5:10 12C#6:2 14E6:2',
      '0F#6:8 8E6:2 10D6:2 12C#6:4',
      '0B5:6 6C#6:2 8E6:8',
      '0E6:6 6B5:2 8G#5:4 12B5:4',
      '0C#6:6 6B5:2 8A5:8',
      '0D6:6 6C#6:2 8B5:2 10C#6:2 12D6:4',
      '0E6:6 6D6:2 8C#6:2 10B5:2 12G#5:4',
      '0A5:3 3C#6:3 6D6:2 8F#6:8',
      '0E6:4 4B5:4 8G#5:4 12B5:4',
    ],
    parts: [
      { bars: 8, lead: [['flute', 0.18]], tracks: wind, drums },
      { bars: 8, lead: [['flute', 0.18], ['bell', 0.025, 2, 2]], tracks: [...wind, ['pad', '#---------------', 0.01]], drums: [...drums, ...lift] },
      {
        bars: 8, lead: [['flute', 0.165], ['strings', 0.045, 0.5], ['bell', 0.035]],
        tracks: [['harp', '2345434523454345', 0.24, 0.25], wind[1], ['pad', '#---------------', 0.012]],
        drums: [...drums, ...lift, ['crash', `9...............${'................'.repeat(7)}`, 0.08, 0.2]],
      },
    ],
  });
}

// Boss 戰：低音連打、弦樂短音、太鼓。跟涅莫拉是關係大小調，點擊聲用同一組音
function boss() {
  const tracks = [
    ['growl', '0.00..0.0.00..1.', 0.2],
    ['stab', '#..#..#...#..#..', 0.04],
  ];
  const drums = [
    ['kick', '9...9...9...9...', 0.36],
    ['snare', '....9.......9..3', 0.3],
    ['shaker', '7353735373537353', 0.14, 0.3],
    ['taiko', `${'................'.repeat(3)}........5.5.7799`, 0.4, -0.2],
    ['crash', `9...............${'................'.repeat(7)}`, 0.1, 0.2],
  ];
  return song({
    bpm: 148, steps: 16, swing: 0,
    scale: ['G4', MAJOR, FIVE],
    chords: 'Em Em C D Em Em F B7 Am B7 Em C Am F B7 B7',
    voicings: {
      Em: 'E2 B2 E3 G3 B3 E4', C: 'C3 G2 E3 G3 C4 E4', D: 'D3 A2 F#3 A3 D4 F#4', F: 'F2 C3 F3 A3 C4 F4',
      B7: 'B2 F#2 D#3 F#3 A3 D#4', Am: 'A2 E3 E3 A3 C4 E4',
    },
    lead: [
      '0E5:3 3G5:3 6B5:2 8A#5:3 11B5:5',
      '0E6:4 4D6:2 6B5:2 8G5:3 11F#5:3 14E5:2',
      '0E5:3 3G5:3 6C6:2 8B5:3 11G5:5',
      '0A5:3 3F#5:3 6D5:2 8F#5:4 12A5:4',
      '0E5:3 3G5:3 6B5:2 8A#5:3 11B5:5',
      '0E6:4 4F#6:2 6G6:2 8E6:4 12B5:4',
      '0C6:3 3A5:3 6F5:2 8A5:4 12C6:4',
      '0B5:6 6A5:2 8F#5:2 10A5:2 12D#5:4',
      '0C6:6 6B5:2 8A5:4 12E5:4',
      '0D#6:6 6C6:2 8B5:4 12F#5:4',
      '0E6:6 6D6:2 8B5:4 12G5:4',
      '0G5:3 3C6:3 6E6:2 8D6:3 11C6:5',
      '0A5:3 3C6:3 6E6:2 8A5:3 11B5:3 14C6:2',
      '0A5:3 3C6:3 6F6:2 8E6:3 11C6:5',
      '0D#6:3 3F#6:3 6D#6:2 8B5:4 12A5:4',
      '0B5:2 2B5:2 4D#6:2 6D#6:2 8F#6:8',
    ],
    parts: [
      { bars: 8, lead: [['pulse', 0.2], ['brass', 0.06, 0.5]], tracks, drums },
      { bars: 8, lead: [['brass', 0.11], ['pulse', 0.13], ['bell', 0.035, 2]], tracks: [...tracks, ['pad', '#---------------', 0.012]], drums },
    ],
  });
}

export const SONGS = { nemora: nemora(), serusha: serusha(), bythos: bythos(), shamayim: shamayim(), boss: boss() };

export const stepSec = s => 15 / s.bpm; // 一格幾秒
export const songSteps = s => s.chords.length * s.steps;

// 音階的第 n 個音（0 是主音，7 是高八度）
export const degree = ({ root, mode }, n) => root * 2 ** ((mode[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7)) / 12);

// 第 step 格要放的音。len 是幾格長、late 是晚幾格
export function notesAt(s, step) {
  const bar = Math.floor(step / s.steps);
  let left = bar;
  const part = s.parts.find(p => (left -= p.bars) < 0);
  const chord = s.voicings[s.chords[bar]];
  const late = step % 2 ? s.swing : 0;
  const out = [];
  for (const n of s.lead[bar]) {
    if (n.at !== step % s.steps) continue;
    for (const [inst, vol, times = 1, wait = 0] of part.lead) {
      if (n.len > wait) out.push({ inst, f: n.f * times, len: n.len, vol, pan: 0, late: late + wait });
    }
  }
  const each = (list, fn) => {
    for (const [inst, pattern, vol, pan = 0] of list) {
      const i = step % pattern.length;
      if ('.-'.includes(pattern[i])) continue;
      let len = 1;
      while (pattern[i + len] === '-') len++;
      fn(pattern[i], { inst, len, vol, pan, late });
    }
  };
  each(part.tracks, (c, n) => out.push({ ...n, f: c === '#' ? chord.slice(2) : chord[c] }));
  each(part.drums, (c, n) => out.push({ ...n, vol: (n.vol * c) / 9 }));
  return out;
}
