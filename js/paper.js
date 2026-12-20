// paper-trading engine: a 1,000,000-baht practice account on Thai stocks (board lot 100, commission + VAT),
// filled at the simulated live price. Limit orders wait and fill on any page while the site is open.
import { esc, nf } from './util.js';
import { ic } from './icons.js';
import { toast } from './ui.js';
import { quote, meta, subscribe } from './live.js';

const K = 'sptr-tools-paper';
export const START = 1000000, LOT = 100, FEE = 0.157;       // % per side, VAT 7% added on top
export const feeOf = v => Math.round(v * FEE / 100 * 1.07 * 100) / 100;

const fresh = () => ({ cash: START, pos: {}, hist: [], orders: [], eq: [{ t: Date.now(), v: START }], born: Date.now() });
let A = null;
export function acct() {
  if (A) return A;
  try { A = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  if (!A || typeof A.cash !== 'number') A = fresh();
  Object.keys(A.pos).forEach(s => quote(s));                // start live prices for held stocks
  A.orders.forEach(o => quote(o.sym));
  return A;
}
const save = () => { try { localStorage.setItem(K, JSON.stringify(A)); } catch (e) {} window.dispatchEvent(new Event('paper-change')); };
export const tradable = sym => { const m = meta(sym); return !!m && m.kind === 'stk' && m.mk === 'TH'; };

/* valuation */
export function value() {
  const a = acct(); let mv = 0, cost = 0;
  Object.entries(a.pos).forEach(([s, p]) => { mv += quote(s).px * p.qty; cost += p.cost; });
  return { cash: a.cash, mv, cost, eq: a.cash + mv, upl: mv - cost, ret: ((a.cash + mv) / START - 1) * 100 };
}
const snap = () => { const a = acct(); a.eq.push({ t: Date.now(), v: +value().eq.toFixed(2) }); a.eq = a.eq.slice(-300); };

/* market order at the live price; returns an error text or null */
export function trade(sym, side, qty, px = null, quiet = false) {
  const a = acct(); sym = String(sym).toUpperCase(); qty = Math.floor(qty / LOT) * LOT;
  if (!tradable(sym)) return 'เทรดจำลองได้เฉพาะหุ้นไทยในรายการ';
  if (!(qty >= LOT)) return 'จำนวนต้องเป็นหลัก 100 หุ้นขึ้นไป';
  px = px ?? quote(sym).px;
  const val = px * qty, fee = feeOf(val);
  if (side === 'B') {
    if (val + fee > a.cash + 1e-6) return `เงินสดไม่พอ (ต้องใช้ ${nf(val + fee)} บาท)`;
    const p = a.pos[sym] || { qty: 0, cost: 0 };
    p.qty += qty; p.cost += val + fee; a.pos[sym] = p; a.cash -= val + fee;
    a.hist.unshift({ t: Date.now(), sym, side, qty, px, fee });
  } else {
    const p = a.pos[sym]; if (!p || p.qty < qty) return `ถือ ${sym} ไม่พอ (มี ${p ? nf(p.qty, 0) : 0} หุ้น) · บัญชีจำลองไม่เปิดขายชอร์ต`;
    const costPart = p.cost * qty / p.qty, pnl = val - fee - costPart;
    p.qty -= qty; p.cost -= costPart; if (p.qty === 0) delete a.pos[sym];
    a.cash += val - fee;
    a.hist.unshift({ t: Date.now(), sym, side, qty, px, fee, pnl });
  }
  a.hist = a.hist.slice(0, 200); snap(); save();
  if (!quiet) toast(`${ic('check', 16)} ${side === 'B' ? 'ซื้อ' : 'ขาย'} <b>${esc(sym)}</b> ${nf(qty, 0)} หุ้น @ ${nf(px)}`, 'ok');
  return null;
}

/* limit orders */
export function placeLimit(sym, side, qty, lim) {
  const a = acct(); sym = String(sym).toUpperCase(); qty = Math.floor(qty / LOT) * LOT;
  if (!tradable(sym)) return 'เทรดจำลองได้เฉพาะหุ้นไทยในรายการ';
  if (!(qty >= LOT)) return 'จำนวนต้องเป็นหลัก 100 หุ้นขึ้นไป';
  if (!(lim > 0)) return 'ใส่ราคาที่ต้องการ';
  const q = quote(sym);
  if (side === 'B' ? lim >= q.px : lim <= q.px) return trade(sym, side, qty);   // marketable: fill now
  a.orders.unshift({ id: Math.random().toString(36).slice(2, 9), t: Date.now(), sym, side, qty, lim }); save();
  toast(`${ic('clock', 16)} ตั้งคำสั่ง${side === 'B' ? 'ซื้อ' : 'ขาย'} ${esc(sym)} ${nf(qty, 0)} หุ้น ที่ ${nf(lim)} แล้ว`, 'ok');
  return null;
}
export const cancel = id => { const a = acct(); a.orders = a.orders.filter(o => o.id !== id); save(); };
export function reset() { A = fresh(); save(); }

acct();   // load at start so held stocks and waiting orders get live prices on every page
subscribe(() => {
  const a = acct(); if (!a.orders.length) return;
  a.orders.slice().forEach(o => {
    const px = quote(o.sym).px;
    if (o.side === 'B' ? px <= o.lim : px >= o.lim) {
      a.orders = a.orders.filter(x => x.id !== o.id);
      const fill = o.side === 'B' ? Math.min(px, o.lim) : Math.max(px, o.lim);   // a limit fills at its price or better
      const err = trade(o.sym, o.side, o.qty, fill, true);
      toast(err ? `คำสั่ง ${esc(o.sym)} ไม่ผ่าน: ${esc(err)}` : `${ic('bell', 16)} คำสั่ง${o.side === 'B' ? 'ซื้อ' : 'ขาย'} <b>${esc(o.sym)}</b> ${nf(o.qty, 0)} หุ้น @ ${nf(fill)} จับคู่แล้ว`, err ? 'bad' : 'hot');
      if (err) save();
    }
  });
});
