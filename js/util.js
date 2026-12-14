// shared helpers: escaping, number/date formats, seeded random, SET tick sizes, member + theme state
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);

export const nf = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';
export const nf0 = v => nf(v, 0);
export const pct = (v, d = 2) => Number.isFinite(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d) + '%' : '–';
export const signed = (v, d = 2) => Number.isFinite(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d) : '–';
export const tone = v => v > 0 ? 'up' : v < 0 ? 'dn' : 'flat';
export const big = v => !Number.isFinite(v) ? '–' : v >= 1e6 ? nf(v / 1e6, 2) + ' ล้านล้าน' : v >= 1e3 ? nf(v / 1e3, 1) + ' พันล้าน' : nf(v, 0) + ' ล้าน';
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const num = v => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : NaN; };

/* ---------- dates: always shown in Thai time (UTC+7), whatever the device's zone ---------- */
export const TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const TH_D = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
export const TH_DAY = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const pad = n => String(n).padStart(2, '0');
const th = ms => new Date(ms + 7 * 3600e3);
export const thDate = (ms, year = false) => { const d = th(ms); return d.getUTCDate() + ' ' + TH_M[d.getUTCMonth()] + (year ? ' ' + (d.getUTCFullYear() + 543) : ''); };
export const thTime = ms => { const d = th(ms); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
export const thDow = ms => th(ms).getUTCDay();
export const thIso = ms => th(ms).toISOString().slice(0, 10);
export const isoDate = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) - 7 * 3600e3; }; // Thai midnight
export const isoLabel = (iso, year = true) => thDate(isoDate(iso), year);

export function untilTxt(ms) {
  if (ms <= 0) return 'กำลังประกาศ';
  const m = Math.floor(ms / 60e3), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
  return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${mm} นาที` : `${mm} นาที`;
}

/* ---------- seeded random (same symbol -> same demo chart every time) ---------- */
export function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  let a = h >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

/* ---------- SET price steps (tick size by price band) ---------- */
export function setTick(p) {
  return p < 2 ? 0.01 : p < 5 ? 0.02 : p < 10 ? 0.05 : p < 25 ? 0.1 : p < 100 ? 0.25 : p < 200 ? 0.5 : p < 400 ? 1 : 2;
}
export const roundTick = (p, mk = 'TH') => {
  if (mk !== 'TH') return Math.round(p * 100) / 100;
  const t = setTick(p); return +(Math.round(p / t) * t).toFixed(2);
};
export const floorTick = p => { const t = setTick(p); return +(Math.floor(p / t + 1e-9) * t).toFixed(2); };
export const ceilTick = p => { const t = setTick(p); return +(Math.ceil(p / t - 1e-9) * t).toFixed(2); };

/* ---------- member (mock sign-in kept in this browser only) ---------- */
const MK = 'sptr-tools-member';
export const member = {
  get() { try { return JSON.parse(localStorage.getItem(MK) || 'null'); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(MK, JSON.stringify(v)); } catch (e) {} },
  clear() { try { localStorage.removeItem(MK); } catch (e) {} },
};

export const theme = {
  get: () => document.documentElement.dataset.theme || 'dark',
  set(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('sptr-tools-theme', t); } catch (e) {} },
};

export const cssVar = (el, k) => getComputedStyle(el).getPropertyValue(k).trim();

/* query string of the current hash: #/calc/size?p=40&sl=38 -> {p:'40', sl:'38'} */
export function hashQuery() {
  const q = location.hash.split('?')[1] || '';
  return Object.fromEntries(new URLSearchParams(q));
}
