// technical indicators used by the screener and the chart
export function sma(a, n) {
  const out = new Array(a.length).fill(null); let s = 0;
  for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= n) s -= a[i - n]; if (i >= n - 1) out[i] = s / n; }
  return out;
}

export function ema(a, n) {
  const k = 2 / (n + 1), out = []; let e = a[0];
  for (let i = 0; i < a.length; i++) { e = i ? a[i] * k + e * (1 - k) : a[0]; out.push(e); }
  return out;
}

// Wilder's RSI
export function rsi(c, n = 14) {
  const out = new Array(c.length).fill(null); let g = 0, l = 0;
  for (let i = 1; i < c.length; i++) {
    const d = c[i] - c[i - 1], up = Math.max(d, 0), dn = Math.max(-d, 0);
    if (i <= n) { g += up; l += dn; if (i === n) { g /= n; l /= n; out[i] = l ? 100 - 100 / (1 + g / l) : 100; } }
    else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; out[i] = l ? 100 - 100 / (1 + g / l) : 100; }
  }
  return out;
}

export function macd(c) {
  const a = ema(c, 12), b = ema(c, 26), m = a.map((v, i) => v - b[i]), s = ema(m, 9);
  return { macd: m, signal: s, hist: m.map((v, i) => v - s[i]) };
}

// swing highs/lows (a bar higher/lower than w bars on each side), clustered into levels.
// Returns up to 3 supports below and 3 resistances above the last close, strongest (most touches) first within distance order.
export function levels(bars, w = 5, look = 180) {
  const b = bars.slice(-look), last = b[b.length - 1].c, pts = [];
  for (let i = w; i < b.length - w; i++) {
    let hi = true, lo = true;
    for (let j = i - w; j <= i + w; j++) { if (b[j].h > b[i].h) hi = false; if (b[j].l < b[i].l) lo = false; }
    if (hi) pts.push(b[i].h); if (lo) pts.push(b[i].l);
  }
  pts.sort((x, y) => x - y);
  const cl = [];
  for (const p of pts) {
    const c = cl[cl.length - 1];
    if (c && (p - c.p) / c.p < 0.015) { c.p = (c.p * c.n + p) / (c.n + 1); c.n++; } else cl.push({ p, n: 1 });
  }
  const sup = cl.filter(c => c.p < last * 0.995).sort((x, y) => y.p - x.p).slice(0, 3);
  const res = cl.filter(c => c.p > last * 1.005).sort((x, y) => x.p - y.p).slice(0, 3);
  return { sup, res, last };
}
