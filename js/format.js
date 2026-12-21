// 數字與時間的顯示格式（§13「數字顯示」）
const UNITS = ['萬', '億', '兆', '京', '垓', '秭', '穰', '溝', '澗', '正', '載'];

// 用 toExponential(10) 取出有效數字再截字串，避免浮點誤差把 1.15 捨成 1.14
export function formatNumber(n) {
  if (n === Infinity) return '∞';
  if (!(n >= 1)) return '0';
  const [mant, expStr] = n.toExponential(10).split('e');
  const e = Number(expStr);
  const digits = mant.replace('.', '');
  if (e < 4) return digits.slice(0, e + 1);
  const unit = Math.floor(e / 4);
  if (unit > UNITS.length) return `${digits[0]}.${digits.slice(1, 3)}e${e}`;
  const int = (e % 4) + 1;
  const decimals = Math.max(0, 3 - int);
  const frac = decimals ? `.${digits.slice(int, int + decimals)}` : '';
  return `${digits.slice(0, int)}${frac} ${UNITS[unit - 1]}`;
}

export function formatDuration(ms) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  if (s < 60) return `${s} 秒`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} 分`;
  return `${Math.floor(m / 60)} 小時 ${m % 60} 分`;
}
