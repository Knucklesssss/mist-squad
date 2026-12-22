// 音樂的進度和換曲：每一幀叫一次 pump()，把接下來半秒的音符先排好。不碰聲音，所以可以測試。
import { SONGS, songSteps, stepSec } from './songs.js';

const AHEAD = 0.5; // 先排好幾秒：一幀畫得慢一點也不會斷
const QUIET = 1.2; // 換曲前先靜幾秒：剛好讓 Boss 出現的聲音響完；一下就倒的菁英也不會換來換去
const RESUME_BARS = 4; // 回到原本的曲子時，從這幾小節一段的開頭接下去

// now() 現在幾秒；note(曲子, 第幾格, 幾秒時) 放一格；fade(true／false) 讓音樂出來或靜下來
export function createPlayer({ now, note, fade }) {
  const left = {}; // 每首曲子上次停在第幾格
  let want = null;
  let playing = null;
  let since = 0;
  let step = 0;
  let next = 0;

  return {
    // 想放哪一首；null 是不放。每一幀都可以叫，一樣的就不做事
    set(id) {
      if (id === want) return;
      want = id;
      since = now();
      fade(id !== null && id === playing);
    },
    pump() {
      const t = now();
      if (want !== playing && (!playing || t - since >= QUIET)) {
        if (playing) left[playing] = step;
        playing = want;
        if (playing) {
          const phrase = SONGS[playing].steps * RESUME_BARS;
          step = playing === 'boss' ? 0 : Math.floor((left[playing] ?? 0) / phrase) * phrase;
          next = t;
          fade(true);
        }
      }
      if (!playing) return;
      const song = SONGS[playing];
      if (next < t) next = t + 0.05; // 剛開始，或卡住過：從現在接著放，不補中間的
      for (; next < t + AHEAD; next += stepSec(song)) {
        note(song, step, next);
        step = (step + 1) % songSteps(song);
      }
    },
  };
}
