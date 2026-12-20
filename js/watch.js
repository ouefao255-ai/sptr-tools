// watchlist kept in this browser: symbols (indices or stocks) the member follows. Shared by the watchlist page, stock page, desk and My Space.
const K = 'sptr-tools-watch';
const DEF = ['SET', 'XAU', 'PTT', 'AOT', 'CPALL', 'KBANK', 'DELTA', 'NVDA'];
let list = null;
const load = () => { if (list) return list; try { list = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {} if (!Array.isArray(list)) list = DEF.slice(); return list; };
const save = () => { try { localStorage.setItem(K, JSON.stringify(list)); } catch (e) {} window.dispatchEvent(new Event('watch-change')); };

export const watch = {
  get: () => load().slice(),
  has: sym => load().includes(String(sym).toUpperCase()),
  add(sym) { sym = String(sym).toUpperCase(); if (!load().includes(sym)) { list.unshift(sym); list = list.slice(0, 30); save(); } },
  remove(sym) { sym = String(sym).toUpperCase(); list = load().filter(s => s !== sym); save(); },
  toggle(sym) { this.has(sym) ? this.remove(sym) : this.add(sym); return this.has(sym); },
  move(sym, d) { const l = load(), i = l.indexOf(sym), j = i + d; if (i < 0 || j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; save(); },
};
