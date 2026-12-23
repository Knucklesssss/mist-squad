// 8 位角色和動作。每個動作是一串姿勢，照 fps 播；角色的 moves 只寫跟共用動作不一樣的地方
import { REST } from './body.js';
import { aster } from './aster.js';
import { felis } from './felis.js';
import { kanaf } from './kanaf.js';
import { lamna } from './lamna.js';
import { nebula } from './nebula.js';
import { pelagos } from './pelagos.js';
import { sagitta } from './sagitta.js';
import { saltatrix } from './saltatrix.js';

export const WHO = { felis, sagitta, saltatrix, aster, pelagos, lamna, kanaf, nebula };

const FPS = { idle: 5, walk: 11, attack: 15, skill: 14, hurt: 8, dizzy: 4, win: 8 };
const made = {};
export function poses(id) {
  if (made[id]) return made[id];
  const { rest, moves = {} } = WHO[id], R = { ...REST, ...rest };
  const shift = (key, dx, dy) => [Math.round(R[key][0] + dx), Math.round(R[key][1] + dy), ...R[key].slice(2)];
  const punch = { eye: 'angry', mouth: 'open', legB: shift('legB', 3, 0), legF: shift('legF', -2, 0) };
  const cheer = { eye: 'happy', mouth: 'open', palm: true };
  const base = {
    idle: [[0, 0, 0], [0, 1, 0], [1, 2, 0], [1, 2, 1], [1, 1, 1], [0, 0, 1], [0, -1, 0], [0, 0, 0]].map(([by, tail, hair], i) => {
      const d = i > 1 && i < 5 ? 1 : 0;
      return { by, tail, hair, armB: shift('armB', d, by), armF: shift('armF', -d, by) };
    }),
    walk: [0, 1, 2, 3, 4, 5].map(i => {
      const a = (i / 6) * Math.PI * 2, up = i % 3 === 1 ? 1 : 0;
      const foot = (o, key, dx) => { const s = Math.sin(a + o); return [...shift(key, dx + 5 * Math.cos(a + o), -Math.max(0, s) * 4).slice(0, 2), s > 0.5 ? 1 : 0]; };
      return { by: -up, lean: 1, tail: i % 3, hair: i % 3 === 2 ? 1 : 0, ear: up ? 0 : 1, legF: foot(0, 'legF', 2), legB: foot(Math.PI, 'legB', -2), armF: shift('armF', 3 - 5 * Math.cos(a), -up), armB: shift('armB', -2 + 4 * Math.cos(a), -up) };
    }),
    attack: [
      { lean: -1, armB: [45, 58], armF: [23, 59], tail: -1 },
      { lean: 2, big: 'B', armB: [60, 53], armF: [23, 58], tail: 3, hair: 1, ear: 1 },
      { lean: 2, big: 'B', armB: [59, 54], armF: [23, 59], tail: 3, hair: 2, ear: 1 },
      { lean: 1, armB: [51, 58], armF: [23, 60], tail: 1 }],
    skill: [
      { lean: 2, big: 'B', armB: [60, 50], armF: [26, 61], tail: 3, hair: 1 },
      { lean: 2, by: 1, big: 'F', armB: [49, 61], armF: [58, 60], tail: 2, hair: 2 },
      { lean: 2, big: 'B', armB: [59, 59], armF: [26, 60], tail: 0, hair: 1 },
      { lean: 2, by: 1, big: 'F', armB: [49, 60], armF: [59, 53], tail: 1, hair: 2 }],
    hurt: [{ lean: -2, eye: 'hurt', mouth: 'sad', armB: [51, 53], armF: [19, 54], legB: shift('legB', 3, -2).slice(0, 2).concat(1), tail: -1, hair: -1, ear: 2 }],
    dizzy: [0, 1].map(i => ({ by: 2, hx: i, eye: 'hurt', mouth: 'small', armB: [46, 65], armF: [26, 65], ear: 2, tail: i })),
    win: [
      { by: 2, armB: [47, 58], armF: [23, 60] },
      { by: -3, armB: [54, 39], armF: [17, 40], legF: shift('legF', 0, -4), legB: shift('legB', 0, -4), hair: -1, tail: 2 },
      { by: -5, armB: [55, 35], armF: [16, 36], legF: shift('legF', 0, -7), legB: shift('legB', 0, -7), tail: 3 },
      { by: -3, armB: [54, 39], armF: [17, 40], legF: shift('legF', 0, -4), legB: shift('legB', 0, -4), hair: 1, tail: 1 }].map(f => ({ ...cheer, ...f })),
  };
  return (made[id] = Object.fromEntries(Object.entries(base).map(([name, frames]) => {
    const m = moves[name];
    const own = typeof m === 'function' ? frames.map((f, i) => ({ ...f, ...m(i) })) : Array.isArray(m) ? m : m ? frames.map(f => ({ ...f, ...m })) : frames;
    return [name, { fps: FPS[name], once: name === 'attack', frames: name === 'attack' || name === 'skill' ? own.map(f => ({ ...punch, ...f })) : own }];
  })));
}
