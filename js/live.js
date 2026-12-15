// simulated "live" quotes for the mockup: each watched symbol drifts a little every 2 s around its demo close.
// Every screen that shows these says so. One timer for the whole site, skipped while the tab is hidden.
import { INDICES, bySym, history } from './data.js';
import { rng, gauss, roundTick } from './util.js';

// yearly volatility (%) used for the ±SD bands of the indices (demo, close to their usual levels)
const VOL = { SET: 14, SET50: 15, S50: 16, MAI: 18, SPX: 16, NDX: 21, XAU: 17, USDTHB: 7 };
export const DESK_SYMS = ['SET', 'S50', 'XAU', 'USDTHB', 'SPX', 'NDX'];

const META = new Map(), PX = new Map(), subs = new Set();
const r = rng('LIVE' + new Date().toISOString().slice(0, 13));

function stockVol(sym) {
  const c = history(sym).map(b => b.c).slice(-61), rets = [];
  for (let i = 1; i < c.length; i++) rets.push(Math.log(c[i] / c[i - 1]));
  const m = rets.reduce((a, b) => a + b, 0) / rets.length;
  const sd = Math.sqrt(rets.reduce((a, b) => a + (b - m) ** 2, 0) / (rets.length - 1));
  return Math.max(8, Math.min(90, sd * Math.sqrt(252) * 100));
}

/* static facts about a symbol: name, previous close, demo close, decimals, yearly vol */
export function meta(sym) {
  sym = String(sym || '').toUpperCase();
  if (META.has(sym)) return META.get(sym);
  let m = null;
  const i = INDICES.find(x => x.id === sym);
  if (i) m = { sym, name: i.name, th: i.th, prev: i.last / (1 + i.chg / 100), last: i.last, d: i.d, vol: VOL[sym] || 18, kind: 'idx' };
  else {
    const s = bySym(sym);
    if (s) m = { sym: s.sym, name: s.sym, th: s.name, prev: s.prior, last: s.last, d: 2, vol: stockVol(s.sym), kind: 'stk', mk: s.mk, cur: s.cur, hi52: s.hi52, lo52: s.lo52 };
  }
  if (m) { m.sd = m.prev * m.vol / 100 / Math.sqrt(252); META.set(sym, m); }
  return m;
}

/* current simulated price */
export function quote(sym) {
  const m = meta(sym); if (!m) return null;
  if (!PX.has(m.sym)) PX.set(m.sym, m.last);
  const px = PX.get(m.sym);
  return { ...m, px, chg: (px / m.prev - 1) * 100, z: (px - m.prev) / m.sd };
}

const round = (m, v) => m.kind === 'stk' && m.mk === 'TH' ? roundTick(v, 'TH') : +v.toFixed(m.d);
function step() {
  if (document.hidden || !PX.size) return;
  PX.forEach((px, sym) => {
    const m = META.get(sym);
    // a small random step (about 0.06 SD) that leans back toward the demo close, so prices stay believable
    const nx = px + gauss(r) * m.sd * 0.06 + (m.last - px) * 0.01;
    PX.set(sym, round(m, nx));
  });
  subs.forEach(f => { try { f(); } catch (e) {} });
}
setInterval(step, 2000);

export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
