// 測試共用的小工具

// 浮點數比較：相對誤差 1e-9（接近 0 時用絕對誤差）
export const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

// 依序吐出指定的值，用完後一直重複最後一個
export const seq = (...values) => {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)];
};

// 假的 localStorage
export function memoryStorage(init = {}) {
  const data = new Map(Object.entries(init));
  return {
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => void data.set(k, String(v)),
    removeItem: k => void data.delete(k),
  };
}

// SVG 字串的檢查：圖檔寫錯時瀏覽器只會默默不畫，所以在這裡先抓。回傳錯誤訊息，空陣列代表沒問題
const PATH_ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

function pathErrors(d) {
  if (!/^\s*[Mm][^A-Za-z]/.test(d)) return [`路徑要從 M 開始：${d.slice(0, 30)}`];
  return [...d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)].flatMap(([seg, cmd, rest]) => {
    const n = (rest.match(/[+-]?(?:\d+\.?\d*|\.\d+)/g) ?? []).length;
    const need = PATH_ARGS[cmd.toLowerCase()];
    const ok = need === 0 ? n === 0 : need && n > 0 && n % need === 0;
    return ok && !/[^\d\s,.+-]/.test(rest) ? [] : [`路徑指令「${seg}」的數字不對（${n} 個）`];
  });
}

export function svgErrors(svg) {
  const errors = [];
  const bad = svg.replace('xmlns="http://www.w3.org/2000/svg"', '').match(/NaN|undefined|null|<script|<image|<foreignObject|\son\w+=|javascript:|https?:/g);
  if (bad) errors.push(`不該出現：${[...new Set(bad)].join('、')}`);
  const open = [];
  const ids = new Set();
  const refs = new Set();
  const rest = svg.replace(/<!--.*?-->/gs, '').replace(/<(\/?)([A-Za-z]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g, (all, close, tag, attrs, self) => {
    if (close) {
      if (open.pop() !== tag) errors.push(`</${tag}> 對不上`);
      return '';
    }
    if (!self) open.push(tag);
    const seen = new Set();
    for (const [, name, value] of attrs.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (seen.has(name)) errors.push(`<${tag}> 的 ${name} 重複`);
      seen.add(name);
      if (name === 'id') {
        if (ids.has(value)) errors.push(`id 重複：${value}`);
        ids.add(value);
      }
      if (name === 'd') errors.push(...pathErrors(value));
      if (name === 'href') refs.add(value.replace(/^#/, ''));
      for (const [, ref] of value.matchAll(/url\(#([^)]+)\)/g)) refs.add(ref);
    }
    return '';
  });
  if (/[<>"]/.test(rest)) errors.push(`看不懂的標籤：${rest.trim().slice(0, 60)}`);
  if (open.length) errors.push(`沒有關閉：${open.join('、')}`);
  for (const ref of refs) if (!ids.has(ref)) errors.push(`找不到 #${ref}`);
  return errors;
}

// 假的 document：只有 js/ui 的小元件會用到的那幾樣
export function fakeDocument() {
  const createElement = tag => {
    const on = {};
    return {
      tag, children: [], style: {}, attrs: {},
      append(...kids) { this.children.push(...kids); },
      replaceChildren(...kids) { this.children = kids; },
      setAttribute(k, v) { this.attrs[k] = v; },
      addEventListener(type, fn) { on[type] = fn; },
      fire(type) { on[type]?.({}); },
    };
  };
  return { createElement };
}

// 假的 AudioContext：不會出聲，只檢查排進去的數字，記下每個聲源什麼時候開始和停止。
// 真的瀏覽器收到 NaN 會丟錯誤，指數變化到 0 也會，這裡一樣會丟。
export function fakeAudio() {
  const nodes = [];
  const sources = [];
  const num = (...list) => {
    for (const x of list) if (!Number.isFinite(x)) throw new TypeError(`不是數字：${x}`);
  };
  const param = () => {
    let value = 0;
    return {
      get value() { return value; },
      set value(v) { num(v); value = v; },
      setValueAtTime: num,
      linearRampToValueAtTime: num,
      exponentialRampToValueAtTime(v, t) {
        num(v, t);
        if (v <= 0) throw new RangeError('指數變化的終點要大於 0');
      },
      setTargetAtTime: num,
      cancelScheduledValues: num,
    };
  };
  const node = (...params) => {
    const out = new Set(); // 接到哪裡去
    const n = {
      out,
      connect(to) { out.add(to); return to; },
      disconnect() { out.clear(); },
      ...Object.fromEntries(params.map(p => [p, param()])),
    };
    nodes.push(n);
    return n;
  };
  const source = (...params) => {
    const s = Object.assign(node(...params), {
      setPeriodicWave() {},
      start(t, offset = 0) { num(t, offset); s.from = t; },
      stop(t) { num(t); s.to = t; },
    });
    sources.push(s);
    return s;
  };
  return {
    nodes,
    sources,
    currentTime: 0,
    sampleRate: 8000,
    destination: node(),
    createGain: () => node('gain'),
    createDynamicsCompressor: () => node('threshold', 'ratio', 'attack', 'release', 'knee'),
    createConvolver: () => node(),
    createDelay: () => node('delayTime'),
    createBiquadFilter: () => node('frequency', 'Q', 'gain'),
    createStereoPanner: () => node('pan'),
    createOscillator: () => source('frequency', 'detune'),
    createBufferSource: () => source('playbackRate', 'detune'),
    createPeriodicWave: () => ({}),
    createBuffer(channels, length) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return { length, getChannelData: ch => data[ch] };
    },
  };
}
