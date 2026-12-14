// technical signals from a stock's (demo) daily history — shared by screener, Top Picks, Indicator Lab, Portfolio Ideas
import { history, universe } from './data.js';
import { sma, ema, rsi, macd, levels } from './ta.js';

const CACHE = new Map();
const avg = (a, i, n) => { let s = 0; for (let k = i - n + 1; k <= i; k++) s += a[k]; return s / n; };
const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };

// indicator arrays for a symbol (computed once)
export function series(sym) {
  if (CACHE.has(sym)) return CACHE.get(sym);
  const b = history(sym), c = b.map(x => x.c), m = macd(c);
  const out = { b, c, h: b.map(x => x.h), l: b.map(x => x.l), v: b.map(x => x.v), o: b.map(x => x.o),
    s5: sma(c, 5), s20: sma(c, 20), s50: sma(c, 50), s150: sma(c, 150), rsi: rsi(c, 14), macd: m.macd ?? m.line ?? m[0], sig: m.signal ?? m.sig ?? m[1] };
  CACHE.set(sym, out);
  return out;
}

// value of an SMA/RSI array at bar i (ta.js arrays are aligned to the close array, with leading nulls/NaN)
const val = (arr, i, len) => { const off = len - arr.length; const v = arr[i - off]; return v == null || Number.isNaN(v) ? null : v; };

// Weinstein-style price cycle stage at bar i: 1 base, 2 advance, 3 top, 4 decline
export function stageAt(sym, i) {
  const S = series(sym), n = S.c.length, ma = val(S.s150, i, n), ma20 = val(S.s150, i - 20, n);
  if (ma == null || ma20 == null) {   // not enough history: fall back to SMA50
    const m5 = val(S.s50, i, n), m5p = val(S.s50, i - 20, n); if (m5 == null || m5p == null) return 1;
    const sl = m5 / m5p - 1; return sl > 0.01 ? (S.c[i] > m5 ? 2 : 3) : sl < -0.01 ? (S.c[i] < m5 ? 4 : 1) : (S.c[i] / S.c[Math.max(0, i - 60)] > 1 ? 3 : 1);
  }
  const sl = ma / ma20 - 1;
  return sl > 0.01 ? (S.c[i] > ma ? 2 : 3) : sl < -0.01 ? (S.c[i] < ma ? 4 : 1) : (S.c[i] / S.c[Math.max(0, i - 60)] > 1 ? 3 : 1);
}
export const STAGE = { 1: 'สะสมฐาน', 2: 'ขาขึ้น', 3: 'แจกจ่าย', 4: 'ขาลง' };

// snapshot of signals at the last bar (or at bar i)
const SIG = new Map();
export function signals(sym, i = null) {
  const S = series(sym), n = S.c.length; i = i ?? n - 1;
  const key = sym + '|' + i; if (SIG.has(key)) return SIG.get(key);
  const out = calc(S, sym, n, i); SIG.set(key, out); return out;
}
function calc(S, sym, n, i) {
  const c = S.c[i], p = S.c[i - 1], r = val(S.rsi, i, n), r1 = val(S.rsi, i - 1, n);
  const s20 = val(S.s20, i, n), s50 = val(S.s50, i, n), s20p = val(S.s20, i - 1, n), s50p = val(S.s50, i - 1, n);
  const hi20 = Math.max(...S.h.slice(i - 20, i)), lo20 = Math.min(...S.l.slice(i - 20, i));
  const v20 = avg(S.v, i - 1, 20), vr = S.v[i] / v20;
  const rng20 = (Math.max(...S.h.slice(i - 19, i + 1)) - Math.min(...S.l.slice(i - 19, i + 1))) / c * 100;
  const minR5 = Math.min(...[0, 1, 2, 3, 4, 5].map(k => val(S.rsi, i - k, n) ?? 50));
  const lv = levels(S.b.slice(0, i + 1)), sup = lv.sup?.[0]?.p, res = lv.res?.[0]?.p;
  const rets = []; for (let k = i - 59; k <= i; k++) rets.push(S.c[k] / S.c[k - 1] - 1);
  // smoothness: R² of a straight line through log prices (last 60 bars)
  const ys = S.c.slice(i - 59, i + 1).map(Math.log), xs = ys.map((_, k) => k), mx = 29.5, my = ys.reduce((a, b) => a + b, 0) / 60;
  let sxy = 0, sxx = 0, syy = 0; ys.forEach((y, k) => { sxy += (k - mx) * (y - my); sxx += (k - mx) ** 2; syy += (y - my) ** 2; });
  const slope = sxy / sxx, r2 = syy ? sxy * sxy / (sxx * syy) : 0;
  const m1 = val(S.macd, i, n), g1 = val(S.sig, i, n), m0 = val(S.macd, i - 1, n), g0 = val(S.sig, i - 1, n);
  return {
    c, chg: (c / p - 1) * 100, rsi: r, s20, s50, volRatio: vr, range20: rng20, sup, res,
    breakout: c > hi20, breakdown: c < lo20, volUp: vr >= 1.8, gapUp: S.o[i] > S.h[i - 1] && vr >= 1.3,
    squeeze: rng20 < 7, pullback: s50 && s20 && c > s50 && c < s20 && s20 > s50, reversal: minR5 < 35 && r > r1 && r > minR5 + 5,
    nearSup: sup ? c >= sup && (c / sup - 1) * 100 <= 3 : false, golden: s20 && s50 && s20p && s50p && s20 > s50 && s20p <= s50p,
    goldenRecent: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].some(k => { const a = val(S.s20, i - k, n), b2 = val(S.s50, i - k, n), a0 = val(S.s20, i - k - 1, n), b0 = val(S.s50, i - k - 1, n); return a && b2 && a0 && b0 && a > b2 && a0 <= b0; }),
    macdUp: m1 != null && g1 != null && m1 > g1 && m0 <= g0, above50: s50 ? c > s50 : false,
    ret1m: (c / S.c[i - 21] - 1) * 100, ret3m: (c / S.c[i - 63] - 1) * 100, ret6m: i >= 126 ? (c / S.c[i - 126] - 1) * 100 : null,
    mom51: i >= 105 ? (S.c[i - 21] / S.c[i - 105] - 1) * 100 : null, vol60: sd(rets) * Math.sqrt(252) * 100, slope, r2,
    hi100: c / Math.max(...S.h.slice(Math.max(0, i - 99), i + 1)), stage: stageAt(sym, i),
  };
}

// Thai demo stocks with an RS (3-month return minus the equal-weight average)
export function thUniverse() { return universe().filter(s => s.mk === 'TH'); }
const AVG3 = new Map();
export function rs3m(sym, i = null) {
  const k = i ?? 'last';
  if (!AVG3.has(k)) { const all = thUniverse(); AVG3.set(k, all.reduce((a, s) => a + signals(s.sym, i ?? series(s.sym).c.length - 1).ret3m, 0) / all.length); }
  return signals(sym, i).ret3m - AVG3.get(k);
}
export { sma, ema, rsi, macd };
