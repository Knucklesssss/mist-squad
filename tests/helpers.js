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
