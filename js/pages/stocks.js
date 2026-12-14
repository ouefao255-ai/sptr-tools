// stock intelligence hub: overview, news radar, top picks, screener, indicator lab, dividend center, whale watch, portfolio ideas, stock calendar
import { $, $$, esc, nf, nf0, pct, tone, big, num, isoLabel, roundTick } from '../util.js';
import { ic } from '../icons.js';
import { universe, history, stat, bySym, SET_HOLIDAYS, TH_AS_OF } from '../data.js';
import { asset, perf, NEWS, stockEvents, divHistory } from '../demo.js';
import { spark, lineSVG, legend, hbars, palette } from '../chart.js';
import { pageHead, subnav, seg, onSeg, demo, heatColor, logo, rowLinks, stars } from '../ui.js';
import { signals, series, rs3m, thUniverse, STAGE, sma, rsi, macd } from '../signals.js';
import * as screener from './screener.js';
import { newsItem } from './markethub.js';
import { trendBadge } from './screener.js';

const VIEWS = [['', 'ภาพรวม', 'candle', false], ['news', 'News Radar', 'radar', true], ['picks', 'Top Picks', 'target', true], ['screener', 'คัดกรอง', 'filter', true],
  ['lab', 'Indicator Lab', 'flask', true], ['dividend', 'ปันผล', 'coin', true], ['whale', 'Whale Watch', 'whale', true], ['ideas', 'Portfolio Ideas', 'bulb', true], ['calendar', 'ปฏิทินหุ้น', 'cal', false]];
const cur = a => VIEWS.find(v => v[0] === (a[0] || '')) ? (a[0] || '') : '';
export const title = a => VIEWS.find(v => v[0] === cur(a))[1] + ' · หุ้น';
export const member = a => VIEWS.find(v => v[0] === cur(a))[3];
export const lockName = a => VIEWS.find(v => v[0] === cur(a))[1];

export function render(el, args, opt = {}) {
  const v = cur(args);
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Stock Intelligence', title: 'ศูนย์ข้อมูลหุ้น', desc: 'ภาพรวมหุ้นไทยและสหรัฐ ข่าวรายตัว สัญญาณเด่น ทดสอบอินดิเคเตอร์ ปันผล และกลยุทธ์จัดพอร์ต',
      right: `<a class="btn" href="#/stock/PTT">${ic('chart', 16)} เปิดกราฟหุ้น</a>` })}
    ${subnav('#/stocks', VIEWS, v)}<div id="v"></div></div>`;
  const box = $('#v', el);
  const fn = { '': overview, news, picks, screener: (b, o) => screener.render(b, [], o), lab, dividend, whale, ideas, calendar: scal }[v];
  return fn(box, opt);
}

const SRC_TH = `ราคา P/E ปันผลของหุ้นไทยจาก set.or.th (${isoLabel(TH_AS_OF)}) · สัญญาณและกราฟคำนวณจากราคาจำลองที่ผ่านจุดสูง/ต่ำ 52 สัปดาห์จริง`;
const symCell = s => `<span class="symc">${logo(s)}<span><b>${s.sym}</b><small>${esc(s.name)}</small></span></span>`;
const valueToday = s => { const b = history(s.sym).at(-1); return b.v * b.c / 1e6; };  // ล้านบาท/ล้านดอลลาร์

/* ---------- overview: movers / board / explorer ---------- */
const ost = { mk: 'TH', tab: 'movers', rank: 'mcap' };
function overview(box, opt) {
  const idx = ['SET', 'SET50', 'MAI', 'SPX', 'NDX'].map(asset);
  box.innerHTML = `<div class="idx i5">${idx.map(a => `<div class="t"><div class="nm"><b>${esc(a.name)}</b><small>${esc(a.th)}</small></div>
      <div class="px">${nf(a.last, a.d)}</div><div class="ch ${tone(a.chg)}">${pct(a.chg)}</div>${spark(a.c.slice(-40))}</div>`).join('')}</div>
    <div class="toolbar" style="margin-top:18px">${seg('omk', [['TH', 'หุ้นไทย'], ['US', 'หุ้นสหรัฐ']], ost.mk)}${seg('otab', [['movers', 'Movers'], ['board', 'Board'], ['explorer', 'Explorer']], ost.tab)}<span class="grow"></span><span id="obr"></span></div>
    <div id="obody"></div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>จัดอันดับ</h2>${seg('ork', [['mcap', 'มูลค่าตลาด'], ['dy', 'ปันผลสูง'], ['pe', 'P/E ต่ำ'], ['rsiH', 'RSI สูง'], ['rsiL', 'RSI ต่ำ'], ['hi52', 'ใกล้ 52W High']], ost.rank)}</div>
      <div class="tbl-w"><table class="tbl"><thead><tr><th>#</th><th>หุ้น</th><th class="n">ราคา</th><th class="n">%</th><th class="n">ค่าที่จัดอันดับ</th><th>แนวโน้ม</th><th>40 วัน</th></tr></thead><tbody id="orows"></tbody></table></div>
      <div class="src" style="margin-top:10px">${SRC_TH} · หุ้นสหรัฐเป็นข้อมูลตัวอย่าง</div></section>`;
  const list = () => universe().filter(s => s.mk === ost.mk);
  const draw = () => {
    const L = list(), adv = L.filter(s => s.chg > 0).length;
    $('#obr', box).innerHTML = `<span class="pill"><span class="dot up"></span>ขึ้น ${adv}</span> <span class="pill"><span class="dot dn"></span>ลง ${L.filter(s => s.chg < 0).length}</span>`;
    const b = $('#obody', box);
    if (ost.tab === 'movers') {
      const col = (t, arr, f) => `<section class="pnl"><div class="pnl-h"><h3>${t}</h3></div><div class="tbl-w"><table class="tbl"><tbody>${arr.slice(0, 6).map(s =>
        `<tr data-href="#/stock/${s.sym}"><td>${symCell(s)}</td><td class="n">${nf(s.last)}</td><td class="n ${f ? '' : tone(s.chg)}">${f ? f(s) : pct(s.chg)}</td></tr>`).join('')}</tbody></table></div></section>`;
      b.innerHTML = `<div class="g3">${col('บวกแรง', [...L].sort((x, y) => y.chg - x.chg))}${col('ลบแรง', [...L].sort((x, y) => x.chg - y.chg))}${col('มูลค่าซื้อขายสูง', [...L].sort((x, y) => valueToday(y) - valueToday(x)), s => nf(valueToday(s), 0) + (s.mk === 'TH' ? ' ลบ.' : ' M$'))}</div>`;
    } else if (ost.tab === 'board') {
      const secs = [...new Set(L.map(s => s.sector))];
      b.innerHTML = `<div class="board">${secs.map(sec => { const ss = L.filter(s => s.sector === sec), cap = ss.reduce((a, s) => a + s.mcap, 0), ch = ss.reduce((a, s) => a + s.chg * s.mcap, 0) / cap;
        return `<section><h4><span>${esc(sec)}</span><span class="${tone(ch)}">${pct(ch)}</span></h4><div class="cells">${ss.sort((a, b) => b.mcap - a.mcap).map(s => `<a href="#/stock/${s.sym}" style="background:${heatColor(s.chg)}">${s.sym}<small>${pct(s.chg)}</small></a>`).join('')}</div></section>`; }).join('')}</div>`;
    } else b.innerHTML = `<section class="pnl"><div class="pnl-h"><h2>Explorer: P/E เทียบปันผล</h2><span class="src">ขนาดวง = มูลค่าตลาด · สี = % วันนี้ · กดวงเพื่อเปิดกราฟ</span></div>${explorer(L)}</section>`;
    const val = { mcap: s => s.mcap, dy: s => s.dy || 0, pe: s => s.pe > 0 ? -s.pe : -1e9, rsiH: s => stat(s.sym).rsi, rsiL: s => -stat(s.sym).rsi, hi52: s => s.pos52 }[ost.rank];
    const fmt = { mcap: s => big(s.mcap), dy: s => nf(s.dy) + '%', pe: s => s.pe > 0 ? nf(s.pe, 1) + ' เท่า' : '–', rsiH: s => nf(stat(s.sym).rsi, 0), rsiL: s => nf(stat(s.sym).rsi, 0), hi52: s => nf(s.pos52 * 100, 0) + '% ของช่วง' }[ost.rank];
    $('#orows', box).innerHTML = [...L].sort((a, b) => val(b) - val(a)).slice(0, 10).map((s, i) => `<tr data-href="#/stock/${s.sym}"><td class="muted">${i + 1}</td><td>${symCell(s)}</td><td class="n">${nf(s.last)}</td>
      <td class="n ${tone(s.chg)}">${pct(s.chg)}</td><td class="n"><b>${fmt(s)}</b></td><td>${trendBadge(stat(s.sym).trend)}</td><td>${spark(stat(s.sym).spark, { w: 84, h: 26, fill: false })}</td></tr>`).join('');
  };
  draw();
  onSeg(box, 'omk', m => { ost.mk = m; draw(); }); onSeg(box, 'otab', t => { ost.tab = t; draw(); }); onSeg(box, 'ork', r => { ost.rank = r; draw(); });
  rowLinks(box, 'tr[data-href]', opt);
  box.addEventListener('click', e => { const c = e.target.closest('circle[data-sym]'); if (c && !opt.preview) location.hash = '#/stock/' + c.dataset.sym; });
}
function explorer(L) {
  const W = 760, H = 380, P = 48, pts = L.filter(s => s.pe > 0 && s.pe < 80);
  const xMax = Math.min(80, Math.max(...pts.map(s => s.pe)) * 1.1), yMax = Math.max(4, ...pts.map(s => s.dy || 0)) * 1.15, cap = Math.max(...pts.map(s => s.mcap));
  const X = v => P + v / xMax * (W - P - 20), Y = v => H - P - v / yMax * (H - P - 16);
  let g = `<svg class="explorer" viewBox="0 0 ${W} ${H}" role="img" aria-label="P/E เทียบปันผล">`;
  for (let v = 0; v <= xMax; v += xMax > 40 ? 10 : 5) g += `<line x1="${X(v)}" x2="${X(v)}" y1="16" y2="${H - P}" stroke="var(--grid)"/><text class="tl" x="${X(v)}" y="${H - P + 16}" text-anchor="middle">${v}</text>`;
  for (let v = 0; v <= yMax; v += yMax > 8 ? 2 : 1) g += `<line x1="${P}" x2="${W - 20}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text class="tl" x="${P - 8}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`;
  pts.sort((a, b) => b.mcap - a.mcap).forEach(s => { const r = 6 + 22 * Math.sqrt(s.mcap / cap);
    g += `<circle data-sym="${s.sym}" cx="${X(s.pe).toFixed(1)}" cy="${Y(s.dy || 0).toFixed(1)}" r="${r.toFixed(1)}" fill="${heatColor(s.chg)}" opacity=".85" stroke="#fff" stroke-width="1"><title>${s.sym} P/E ${nf(s.pe, 1)} ปันผล ${nf(s.dy)}%</title></circle>`;
    g += `<text x="${X(s.pe).toFixed(1)}" y="${(Y(s.dy || 0) + 3.5).toFixed(1)}" text-anchor="middle">${r > 13 ? s.sym : ''}</text>`; });
  g += `<text class="tl" x="${W / 2}" y="${H - 8}" text-anchor="middle">P/E (เท่า) →</text><text class="tl" x="12" y="${H / 2}" transform="rotate(-90 12 ${H / 2})" text-anchor="middle">อัตราปันผล →</text></svg>`;
  return g + `<div class="mini-note">มุมซ้ายบน = P/E ต่ำ ปันผลสูง (ถูกและจ่ายดี) · ควรดูความสม่ำเสมอของปันผลประกอบ</div>`;
}

/* ---------- news radar ---------- */
const nst = { mk: 'all', sent: 'all' };
function news(box, opt) {
  const U = universe(), isStock = t => U.some(s => s.sym === t);
  const tagged = NEWS.filter(n => n.tags.some(isStock));
  const count = {}; tagged.forEach(n => n.tags.filter(isStock).forEach(t => { count[t] = count[t] || { n: 0, s: 0 }; count[t].n++; count[t].s += n.sent; }));
  const hot = Object.entries(count).sort((a, b) => b[1].n - a[1].n || b[1].s - a[1].s).slice(0, 10);
  const secS = {}; Object.entries(count).forEach(([t, c]) => { const sec = bySym(t).sector; secS[sec] = secS[sec] || { n: 0, s: 0 }; secS[sec].n += c.n; secS[sec].s += c.s; });
  box.innerHTML = `<div class="side"><section class="pnl"><div class="pnl-h"><h2>ข่าวที่เกี่ยวกับหุ้น</h2><div class="toolbar" style="margin:0">${seg('nmk', [['all', 'ทั้งหมด'], ['TH', 'ไทย'], ['US', 'สหรัฐ']], nst.mk)}${seg('ns', [['all', 'ทุกโทน'], ['pos', 'บวก'], ['neg', 'ลบ']], nst.sent)}</div></div>
      <div class="news" id="nl"></div><div class="src" style="margin-top:8px">ข่าวตัวอย่าง (สมมติ) · เวอร์ชันจริงเชื่อมแหล่งข่าวที่สถาบันมีสิทธิ์ใช้ แล้วจับคู่กับหุ้นอัตโนมัติ</div></section>
    <div class="stack"><section class="pnl"><div class="pnl-h"><h3>หุ้นที่ถูกพูดถึงมาก</h3></div><div class="tbl-w"><table class="tbl"><tbody>${hot.map(([t, c]) => { const s = bySym(t);
        return `<tr data-href="#/stock/${t}"><td>${symCell(s)}</td><td class="n">${c.n} ข่าว</td><td class="n"><span class="dot ${c.s > 0 ? 'up' : c.s < 0 ? 'dn' : 'flat'}"></span></td></tr>`; }).join('')}</tbody></table></div></section>
      <section class="pnl"><div class="pnl-h"><h3>โทนข่าวรายกลุ่ม</h3></div>${hbars(Object.entries(secS).map(([k, v]) => ({ label: k, v: v.s / v.n * 100 })).sort((a, b) => b.v - a.v), { fmt: v => (v > 0 ? '+' : '') + nf(v, 0), max: 100 })}
        <div class="mini-note">+100 = ข่าวบวกทั้งหมด · −100 = ข่าวลบทั้งหมด</div></section></div></div>`;
  const draw = () => {
    const list = tagged.filter(n => (nst.mk === 'all' || n.tags.some(t => bySym(t)?.mk === nst.mk)) && (nst.sent === 'all' || (nst.sent === 'pos' ? n.sent > 0 : n.sent < 0)));
    $('#nl', box).innerHTML = list.map(newsItem).join('') || '<div class="empty-s">ไม่มีข่าวตามตัวกรอง</div>';
  };
  draw(); onSeg(box, 'nmk', m => { nst.mk = m; draw(); }); onSeg(box, 'ns', s => { nst.sent = s; draw(); });
  rowLinks(box, 'tr[data-href]', opt);
}

/* ---------- top picks: 5 signals + price cycle ---------- */
const SIGS = [['breakout', 'Breakout', 'ทะลุจุดสูงสุด 20 วัน', g => g.breakout],
  ['pullback', 'ย่อในขาขึ้น', 'เหนือ SMA50 แต่ย่อต่ำกว่า SMA20', g => g.pullback],
  ['reversal', 'กลับตัว', 'RSI เคยต่ำกว่า 35 แล้วหันขึ้น', g => g.reversal || (g.rsi < 40 && g.macdUp)],
  ['golden', 'Golden Cross', 'SMA20 ตัดขึ้น SMA50 ใน 10 วัน', g => g.goldenRecent],
  ['volume', 'วอลุ่มพุ่ง', 'วอลุ่มมากกว่าค่าเฉลี่ย 20 วัน 1.5 เท่า', g => g.volRatio >= 1.5]];
let pk = 'breakout';
function picks(box, opt) {
  const U = universe();
  box.innerHTML = `<div class="sigcards" id="sc">${SIGS.map(([k, t, d, f]) => `<button class="sigcard ${k === pk ? 'on' : ''}" data-k="${k}"><b>${t}</b><span>${d}</span><em>${U.filter(s => f(signals(s.sym))).length}</em></button>`).join('')}</div>
    <section class="pnl"><div class="pnl-h"><h2 id="ph"></h2><span class="legend">${[1, 2, 3, 4].map(s => `<span><span class="stage s${s}" style="margin-right:6px"><i></i><i></i><i></i><i></i></span>${STAGE[s]}</span>`).join('')}</span></div>
      <div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้น</th><th class="n">ราคา</th><th class="n">%</th><th>Price Cycle</th><th class="n">RSI</th><th class="n">วอลุ่ม/เฉลี่ย</th><th class="n">แนวรับ</th><th class="n">แนวต้าน</th><th>60 วัน</th><th></th></tr></thead><tbody id="pr"></tbody></table></div>
      <div class="src" style="margin-top:10px">${SRC_TH} · ไม่ใช่คำแนะนำซื้อขาย ใช้คัดหุ้นเข้ารายการเฝ้าดูแล้ววางแผนเอง</div></section>`;
  const draw = () => {
    const [, t, , f] = SIGS.find(s => s[0] === pk), L = U.filter(s => f(signals(s.sym)));
    $('#ph', box).textContent = `${t} · ${L.length} หุ้น`;
    $('#pr', box).innerHTML = L.map(s => { const g = signals(s.sym), sh = series(s.sym);
      return `<tr data-href="#/stock/${s.sym}"><td>${symCell(s)}</td><td class="n">${nf(s.last)}</td><td class="n ${tone(s.chg)}">${pct(s.chg)}</td>
        <td><span class="stage s${g.stage}"><i></i><i></i><i></i><i></i></span> <small class="muted">${STAGE[g.stage]}</small></td><td class="n">${nf(g.rsi, 0)}</td><td class="n ${g.volRatio >= 1.5 ? 'up' : ''}">${nf(g.volRatio, 1)}×</td>
        <td class="n">${g.sup ? nf(roundTick(g.sup, s.mk)) : '–'}</td><td class="n">${g.res ? nf(roundTick(g.res, s.mk)) : '–'}</td><td>${spark(sh.c.slice(-60), { w: 90, h: 26, fill: false })}</td>
        <td><a class="btn btn-s" href="#/calc/size?sym=${s.sym}&p=${s.last}${g.sup ? '&sl=' + roundTick(g.sup * 0.99, s.mk) : ''}">คำนวณไม้</a></td></tr>`; }).join('')
      || '<tr><td colspan="10" class="empty-s">วันนี้ไม่มีหุ้นเข้าเงื่อนไขนี้</td></tr>';
  };
  draw();
  $('#sc', box).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; pk = b.dataset.k; $$('#sc .sigcard', box).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  rowLinks(box, 'tr[data-href]', opt);
}

/* ---------- indicator lab: backtest a rule on 1 year of daily bars ---------- */
const RULES = [['rsi30', 'RSI ตัดขึ้น 30'], ['rsi50', 'RSI ตัดขึ้น 50 + เหนือ SMA50'], ['macd', 'MACD ตัดขึ้น Signal'], ['golden', 'SMA20 ตัดขึ้น SMA50'], ['brk20', 'Breakout สูงสุด 20 วัน'], ['sma50', 'ราคาตัดขึ้น SMA50']];
const lst = { sym: 'ALL', rule: 'rsi30', hold: 10, sl: 0 };
function entries(sym, rule) {
  const S = series(sym), c = S.c, n = c.length, out = [], m = macd(c);
  for (let i = 60; i < n; i++) {
    const r = S.rsi[i], rp = S.rsi[i - 1];
    const ok = rule === 'rsi30' ? rp < 30 && r >= 30 : rule === 'rsi50' ? rp < 50 && r >= 50 && c[i] > S.s50[i] : rule === 'macd' ? m.macd[i - 1] <= m.signal[i - 1] && m.macd[i] > m.signal[i]
      : rule === 'golden' ? S.s20[i - 1] <= S.s50[i - 1] && S.s20[i] > S.s50[i] : rule === 'brk20' ? c[i] > Math.max(...S.h.slice(i - 20, i)) && c[i - 1] <= Math.max(...S.h.slice(i - 21, i - 1)) : c[i - 1] <= S.s50[i - 1] && c[i] > S.s50[i];
    if (ok) out.push(i);
  }
  return out;
}
function backtest(syms, rule, hold, slPct) {
  const trades = [], base = [];
  syms.forEach(sym => {
    const S = series(sym), c = S.c, n = c.length;
    for (let i = 60; i + hold < n; i++) base.push((c[i + hold] / c[i] - 1) * 100);
    entries(sym, rule).forEach(i => {
      if (i + hold >= n) return;
      let exit = i + hold, px = c[exit], why = 'ครบ ' + hold + ' วัน';
      if (slPct) for (let k = i + 1; k <= i + hold; k++) if (S.l[k] <= c[i] * (1 - slPct / 100)) { exit = k; px = c[i] * (1 - slPct / 100); why = 'โดน Stop'; break; }
      trades.push({ sym, i, t: S.b[i].t, entry: c[i], exit: px, r: (px / c[i] - 1) * 100, why });
    });
  });
  const w = trades.filter(t => t.r > 0), l = trades.filter(t => t.r <= 0);
  const avg = a => a.length ? a.reduce((x, t) => x + (t.r ?? t), 0) / a.length : 0;
  const gw = w.reduce((x, t) => x + t.r, 0), gl = -l.reduce((x, t) => x + t.r, 0);
  const res = { trades, n: trades.length, win: trades.length ? w.length / trades.length * 100 : 0, avg: avg(trades), avgW: avg(w), avgL: avg(l), pf: gl ? gw / gl : gw ? 99 : 0, base: avg(base), baseWin: base.length ? base.filter(x => x > 0).length / base.length * 100 : 0 };
  res.edge = res.avg - res.base;
  res.score = Math.round(Math.max(0, Math.min(100, 50 + res.edge * 8 + (res.win - res.baseWin) * 0.6 - (res.n < 8 ? 15 : 0))));
  return res;
}
function lab(box, opt) {
  const TH = thUniverse();
  box.innerHTML = `<section class="pnl"><div class="g4">
      <label class="fld"><span>หุ้น</span><span class="in"><select id="ls"><option value="ALL">หุ้นไทยทั้งรายการ (${TH.length} ตัว)</option>${TH.map(s => `<option value="${s.sym}">${s.sym} · ${esc(s.name)}</option>`).join('')}</select></span></label>
      <label class="fld"><span>กฎเข้าซื้อ</span><span class="in"><select id="lr">${RULES.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></span></label>
      <label class="fld"><span>ถือ</span><span class="in"><select id="lh">${[5, 10, 20].map(d => `<option value="${d}">${d} วันทำการ</option>`).join('')}</select></span></label>
      <label class="fld"><span>Stop Loss</span><span class="in"><select id="lsl"><option value="0">ไม่ใช้</option><option value="5">−5%</option><option value="8">−8%</option></select></span></label></div>
      <div class="seg" style="margin-top:14px" id="lp"><button class="on">1 ปี</button><button disabled title="เวอร์ชันจริง">3 ปี</button><button disabled title="เวอร์ชันจริง">5 ปี</button><button disabled title="เวอร์ชันจริง">10 ปี</button></div>
      <span class="src" style="margin-left:10px">ตัวอย่างนี้ใช้ราคาจำลอง 1 ปี · เวอร์ชันจริงย้อนหลังได้ถึง 10 ปี</span></section>
    <div class="side lab-res" style="margin-top:18px"><div class="stack"><div class="kpis" id="lk"></div>
      <section class="pnl"><div class="pnl-h"><h3 id="lch">จุดเข้าบนกราฟ</h3></div><div id="lc"></div></section>
      <section class="pnl"><div class="pnl-h"><h3>รายการเทรด</h3><span class="src" id="ln"></span></div><div class="tbl-w trades"><table class="tbl"><thead><tr><th>วันที่เข้า</th><th>หุ้น</th><th class="n">ราคาเข้า</th><th class="n">ราคาออก</th><th class="n">ผล</th><th>ออกเพราะ</th></tr></thead><tbody id="lt"></tbody></table></div></section></div>
      <div class="stack"><section class="pnl" style="text-align:center"><div class="pnl-h"><h3>Indi Score</h3></div><div class="score" id="lsc"></div><p class="muted" id="lsv" style="font-size:13px;margin:0"></p></section>
        <section class="pnl summary"><div class="pnl-h"><h3>อ่านผลอย่างไร</h3></div><p><b>Win rate</b> ไม่สำคัญเท่า <b>Expectancy</b> (ผลเฉลี่ยต่อไม้)</p><p>เทียบกับ <b>การเข้าซื้อทุกวัน</b> (ถือเท่ากัน) ถ้าไม่ดีกว่า แปลว่ากฎนี้ไม่ได้ช่วยอะไร</p><p>จำนวนเทรดน้อยกว่า 8 ครั้ง ผลยังเชื่อถือไม่ได้</p></section></div></div>`;
  $('#ls', box).value = lst.sym; $('#lr', box).value = lst.rule; $('#lh', box).value = lst.hold; $('#lsl', box).value = lst.sl;
  const draw = () => {
    const syms = lst.sym === 'ALL' ? TH.map(s => s.sym) : [lst.sym], R = backtest(syms, lst.rule, lst.hold, lst.sl);
    $('#lk', box).innerHTML = `<div class="kpi"><span>จำนวนเทรด</span><b>${R.n}</b><small>${syms.length} หุ้น</small></div>
      <div class="kpi"><span>Win rate</span><b class="${R.win >= R.baseWin ? 'up' : 'dn'}">${nf(R.win, 0)}%</b><small>ซื้อทุกวัน ${nf(R.baseWin, 0)}%</small></div>
      <div class="kpi"><span>Expectancy / ไม้</span><b class="big ${tone(R.avg)}">${pct(R.avg)}</b><small>ซื้อทุกวัน ${pct(R.base)}</small></div>
      <div class="kpi"><span>Profit Factor</span><b>${R.pf >= 99 ? '∞' : nf(R.pf, 2)}</b><small>กำไรเฉลี่ย ${pct(R.avgW)} · ขาดทุนเฉลี่ย ${pct(R.avgL)}</small></div>`;
    const col = R.score >= 65 ? 'var(--up)' : R.score >= 45 ? 'var(--warn)' : 'var(--dn)';
    $('#lsc', box).style.background = `conic-gradient(${col} ${R.score * 3.6}deg, var(--line2) 0)`;
    $('#lsc', box).innerHTML = `<span style="position:absolute;inset:10px;border-radius:50%;background:var(--panel)"></span><b style="position:relative;color:${col}">${R.score}</b><small>/ 100</small>`;
    $('#lsv', box).innerHTML = R.n < 8 ? 'ตัวอย่างน้อย ผลยังไม่น่าเชื่อถือ' : R.edge > 0.3 ? `ได้เปรียบกว่าซื้อทุกวัน ${pct(R.edge)} ต่อไม้` : R.edge < -0.3 ? `แย่กว่าซื้อทุกวัน ${pct(R.edge)} ต่อไม้` : 'ใกล้เคียงการซื้อทุกวัน ไม่มีความได้เปรียบชัดเจน';
    $('#ln', box).textContent = R.n + ' รายการ';
    $('#lt', box).innerHTML = [...R.trades].reverse().slice(0, 60).map(t => `<tr><td>${isoLabel(new Date(t.t + 7 * 3600e3).toISOString().slice(0, 10), false)}</td><td><b>${t.sym}</b></td><td class="n">${nf(t.entry)}</td><td class="n">${nf(t.exit)}</td><td class="n ${tone(t.r)}">${pct(t.r)}</td><td class="muted">${t.why}</td></tr>`).join('')
      || '<tr><td colspan="6" class="empty-s">กฎนี้ไม่มีจุดเข้าในช่วงข้อมูล</td></tr>';
    const one = lst.sym === 'ALL' ? (R.trades.length ? R.trades[0].sym : TH[0].sym) : lst.sym, S = series(one);
    $('#lch', box).textContent = 'จุดเข้าบนกราฟ · ' + one + (lst.sym === 'ALL' ? ' (ตัวอย่าง)' : '');
    const W = 760, H = 240, c = S.c, lo = Math.min(...c), hi = Math.max(...c), X = i => 6 + i / (c.length - 1) * (W - 60), Y = v => 10 + (hi - v) / (hi - lo || 1) * (H - 30);
    const ents = R.trades.filter(t => t.sym === one);
    $('#lc', box).innerHTML = `<svg class="lc" viewBox="0 0 ${W} ${H}"><path d="${c.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('')}" fill="none" stroke="var(--blue)" stroke-width="1.8"/>
      ${ents.map(t => `<path d="M${X(t.i).toFixed(1)} ${(Y(t.entry) + 16).toFixed(1)}l-6 9h12z" fill="${t.r > 0 ? 'var(--up)' : 'var(--dn)'}"/>`).join('')}
      <text class="lc-t" x="${W - 52}" y="${Y(hi) + 4}">${nf(hi)}</text><text class="lc-t" x="${W - 52}" y="${Y(lo)}">${nf(lo)}</text></svg>
      <div class="legend"><span><i style="background:var(--up)"></i>เข้าแล้วกำไร</span><span><i style="background:var(--dn)"></i>เข้าแล้วขาดทุน</span></div>`;
  };
  draw();
  [['ls', 'sym'], ['lr', 'rule'], ['lh', 'hold'], ['lsl', 'sl']].forEach(([id, k]) => $('#' + id, box).addEventListener('change', e => { lst[k] = k === 'hold' || k === 'sl' ? +e.target.value : e.target.value; draw(); }));
}

/* ---------- dividend center ---------- */
const dst = { pick: ['PTT', 'KBANK', 'ADVANC'], amt: 1000000, yrs: 10, drip: true };
function dividend(box) {
  const TH = thUniverse().filter(s => s.dy > 0);
  const cagr = sym => { const h = divHistory(sym); return h.length > 1 ? (Math.pow(h.at(-1).dps / h[0].dps, 1 / (h.length - 1)) - 1) * 100 : 0; };
  const cons = sym => { const h = divHistory(sym); let up = 0; for (let i = 1; i < h.length; i++) if (h[i].dps >= h[i - 1].dps * 0.97) up++; return Math.max(1, Math.min(5, up + 1)); };
  const payout = s => s.pe > 0 ? s.dy * s.pe : null;
  const nextXd = sym => stockEvents().find(e => e.sym === sym && e.kind === 'xd');
  box.innerHTML = `<section class="pnl"><div class="pnl-h"><h2>หุ้นปันผลในรายการ</h2><span class="src">เรียงตามอัตราปันผล</span></div>
      <div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้น</th><th class="n">ราคา</th><th class="n">ปันผล</th><th class="n">P/E</th><th class="n">Payout</th><th class="n">โต 5 ปี/ปี</th><th>ความสม่ำเสมอ</th><th>XD ถัดไป</th><th></th></tr></thead><tbody id="dr"></tbody></table></div>
      <div class="src" style="margin-top:10px">อัตราปันผล P/E จาก set.or.th (${isoLabel(TH_AS_OF)}) · ประวัติปันผล 5 ปีและวัน XD เป็นข้อมูลตัวอย่าง</div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>เปรียบเทียบ (2–4 ตัว)</h2><span class="src">กด + ในตารางด้านบนเพื่อเพิ่ม/ลบ</span></div><div class="cmp" id="dc"></div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>จำลองรายได้ปันผล</h2><span class="src">แบ่งเงินเท่ากันในหุ้นที่เลือกเปรียบเทียบ · หักภาษี ณ ที่จ่าย 10%</span></div>
      <div class="g4"><label class="fld"><span>เงินลงทุน</span><span class="in"><input id="da" inputmode="decimal" value="${nf0(dst.amt)}"><em>บาท</em></span></label>
        <label class="fld"><span>ระยะเวลา</span><span class="in"><select id="dy">${[5, 10, 15, 20].map(y => `<option ${y === dst.yrs ? 'selected' : ''} value="${y}">${y} ปี</option>`).join('')}</select></span></label>
        <div class="fld"><span>นำปันผลไปซื้อเพิ่ม (DRIP)</span><span class="seg" id="dd"><button data-v="1" class="${dst.drip ? 'on' : ''}">ซื้อเพิ่ม</button><button data-v="0" class="${dst.drip ? '' : 'on'}">รับเป็นเงินสด</button></span></div>
        <div class="fld"><span>สมมติฐาน</span><small class="muted" style="font-size:12.5px">ราคาหุ้นคงที่ · ปันผลโตตามค่าเฉลี่ย 5 ปี (จำกัด −5% ถึง +8% ต่อปี)</small></div></div>
      <div class="kpis" id="dk" style="margin-top:16px"></div><div class="dca-bars" id="db" style="margin-top:16px"></div><div class="legend" style="margin-top:8px"><span><i style="background:#3d7dff"></i>เงินต้น</span><span><i style="background:#ffad1f"></i>ปันผลสะสม (หลังภาษี)</span></div></section>`;
  const draw = () => {
    $('#dr', box).innerHTML = [...TH].sort((a, b) => b.dy - a.dy).map(s => { const x = nextXd(s.sym), on = dst.pick.includes(s.sym), po = payout(s);
      return `<tr><td>${symCell(s)}</td><td class="n">${nf(s.last)}</td><td class="n"><b class="gold">${nf(s.dy)}%</b></td><td class="n">${s.pe ? nf(s.pe, 1) : '–'}</td>
        <td class="n ${po > 100 ? 'dn' : ''}">${po ? nf(po, 0) + '%' : '–'}</td><td class="n ${tone(cagr(s.sym))}">${pct(cagr(s.sym), 1)}</td><td>${stars(cons(s.sym))}</td><td class="muted">${x ? isoLabel(x.iso, false) : '–'}</td>
        <td><button class="chip ${on ? 'on' : ''}" data-add="${s.sym}" style="height:30px">${on ? '✓ เทียบอยู่' : '+ เทียบ'}</button></td></tr>`; }).join('');
    $('#dc', box).innerHTML = dst.pick.map(sym => { const s = bySym(sym), h = divHistory(sym), mx = Math.max(...h.map(x => x.dps));
      return `<div><h4>${logo(s, 26)} ${sym}</h4><div class="dps">${h.map(x => `<div><span>${nf(x.dps)}</span><i style="height:${(x.dps / mx * 80).toFixed(0)}%"></i>${x.y}</div>`).join('')}</div>
        <div class="row"><span>ปันผล</span><b class="gold">${nf(s.dy)}%</b></div><div class="row"><span>Payout</span><b>${payout(s) ? nf(payout(s), 0) + '%' : '–'}</b></div><div class="row"><span>โต 5 ปี/ปี</span><b class="${tone(cagr(sym))}">${pct(cagr(sym), 1)}</b></div><div class="row"><span>ความสม่ำเสมอ</span>${stars(cons(sym))}</div></div>`; }).join('');
    // income simulator
    const per = dst.amt / dst.pick.length; let cash = 0, val = 0; const bars = [];
    const st = dst.pick.map(sym => { const s = bySym(sym); return { sh: per / s.last, px: s.last, dps: s.last * s.dy / 100, g: Math.max(-5, Math.min(8, cagr(sym))) / 100 }; });
    let firstYr = 0;
    for (let y = 1; y <= dst.yrs; y++) {
      let inc = 0; st.forEach(x => { const d = x.sh * x.dps * 0.9; inc += d; if (dst.drip) x.sh += d / x.px; x.dps *= 1 + x.g; });
      if (y === 1) firstYr = inc; if (!dst.drip) cash += inc;
      val = st.reduce((a, x) => a + x.sh * x.px, 0); bars.push({ y, p: dst.amt, g: val - dst.amt + cash });
    }
    $('#dk', box).innerHTML = `<div class="kpi"><span>ปันผลปีแรก (หลังภาษี)</span><b>${nf0(firstYr)}</b><small>≈ ${nf0(firstYr / 12)} บาท/เดือน</small></div>
      <div class="kpi"><span>ปันผลปีที่ ${dst.yrs}</span><b>${nf0(st.reduce((a, x) => a + x.sh * x.dps / (1 + x.g) * 0.9, 0))}</b><small>ต่อปี</small></div>
      <div class="kpi"><span>${dst.drip ? 'มูลค่าพอร์ตปลายทาง' : 'ปันผลสะสม'}</span><b>${nf0(dst.drip ? val : cash)}</b><small>บาท</small></div>
      <div class="kpi"><span>Yield on Cost ปีสุดท้าย</span><b>${nf(st.reduce((a, x) => a + x.sh * x.dps / (1 + x.g), 0) / dst.amt * 100, 1)}%</b><small>ก่อนหักภาษี</small></div>`;
    const mx = Math.max(...bars.map(b => b.p + b.g));
    $('#db', box).innerHTML = bars.map(b => `<div title="ปีที่ ${b.y}: ${nf0(b.p + b.g)} บาท"><i class="g" style="height:${(b.g / mx * 100).toFixed(1)}%"></i><i class="p" style="height:${(b.p / mx * 100).toFixed(1)}%;border-radius:0"></i></div>`).join('');
  };
  draw();
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return; const sym = b.dataset.add;
    dst.pick = dst.pick.includes(sym) ? (dst.pick.length > 1 ? dst.pick.filter(x => x !== sym) : dst.pick) : [...dst.pick, sym].slice(-4); draw();
  });
  $('#da', box).addEventListener('change', e => { const v = num(e.target.value); if (v > 0) dst.amt = v; e.target.value = nf0(dst.amt); draw(); });
  $('#dy', box).addEventListener('change', e => { dst.yrs = +e.target.value; draw(); });
  onSeg(box, 'dd', v => { dst.drip = v === '1'; draw(); });
}

/* ---------- whale watch ---------- */
function whale(box, opt) {
  const TH = thUniverse(), row = s => { const h = history(s.sym), v20 = h.slice(-21, -1).reduce((a, b) => a + b.v * b.c, 0) / 20, vt = h.at(-1).v * h.at(-1).c; return { s, vt: vt / 1e6, v20: v20 / 1e6, ratio: vt / v20, flow: vt / 1e6 * Math.sign(s.chg) }; };
  const R = TH.map(row), big3 = [...R].sort((a, b) => b.v20 - a.v20).slice(0, 10), odd = R.filter(r => r.ratio >= 1.4).sort((a, b) => b.ratio - a.ratio);
  const secs = [...new Set(TH.map(s => s.sector))].map(sec => { const g = R.filter(r => r.s.sector === sec); return { label: sec, v: g.reduce((a, r) => a + r.flow, 0) }; }).sort((a, b) => b.v - a.v);
  const tr = (r, extra) => `<tr data-href="#/stock/${r.s.sym}"><td>${symCell(r.s)}</td><td class="n">${nf(r.s.last)}</td><td class="n ${tone(r.s.chg)}">${pct(r.s.chg)}</td><td class="n">${nf0(r.vt)}</td><td class="n muted">${nf0(r.v20)}</td><td class="n ${r.ratio >= 1.4 ? 'up' : ''}">${nf(r.ratio, 2)}×</td>${extra || ''}</tr>`;
  box.innerHTML = `<div class="side"><div class="stack">
      <section class="pnl"><div class="pnl-h"><h2>Large & Liquid</h2><span class="src">มูลค่าซื้อขายเฉลี่ย 20 วันสูงสุด (ล้านบาท)</span></div>
        <div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้น</th><th class="n">ราคา</th><th class="n">%</th><th class="n">มูลค่าวันนี้</th><th class="n">เฉลี่ย 20 วัน</th><th class="n">เท่าของปกติ</th><th>สัญญาณ</th></tr></thead>
        <tbody>${big3.map(r => tr(r, `<td>${r.ratio >= 1.2 && r.s.chg > 0 ? '<span class="bdg bdg-up">เงินไหลเข้า</span>' : r.ratio >= 1.2 && r.s.chg < 0 ? '<span class="bdg bdg-dn">แรงขาย</span>' : '<span class="bdg bdg-d">ปกติ</span>'}</td>`)).join('')}</tbody></table></div></section>
      <section class="pnl"><div class="pnl-h"><h2>วอลุ่มผิดปกติ</h2><span class="src">มูลค่าวันนี้ ≥ 1.4 เท่าของค่าเฉลี่ย</span></div>
        <div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้น</th><th class="n">ราคา</th><th class="n">%</th><th class="n">มูลค่าวันนี้</th><th class="n">เฉลี่ย 20 วัน</th><th class="n">เท่าของปกติ</th></tr></thead>
        <tbody>${odd.map(r => tr(r)).join('') || '<tr><td colspan="6" class="empty-s">วันนี้ไม่มีหุ้นวอลุ่มผิดปกติ</td></tr>'}</tbody></table></div></section></div>
    <div class="stack"><section class="pnl"><div class="pnl-h"><h3>Sector Flow</h3></div>${hbars(secs, { fmt: v => (v > 0 ? '+' : '') + nf0(v) })}
      <div class="mini-note">มูลค่าซื้อขายวันนี้ (ล้านบาท) คูณทิศทางราคา บวก = เงินไหลเข้ากลุ่ม</div></section>
      <section class="pnl"><div class="note">วอลุ่มในตัวอย่างนี้จำลองขึ้น เวอร์ชันจริงใช้ข้อมูลการซื้อขายรายวันและสัดส่วนนักลงทุนต่างชาติ/สถาบันจากตลาดหลักทรัพย์</div></section></div></div>`;
  rowLinks(box, 'tr[data-href]', opt);
}

/* ---------- portfolio ideas: rule-based baskets rebalanced monthly over the last 6 months ---------- */
const IDEAS = [
  ['stage2', 'Stage 2 Leaders', 'หุ้นช่วงขาขึ้น (Price Cycle ระยะ 2) ที่แข็งกว่าตลาดมากที่สุด', (g, rs) => g.stage === 2 ? rs : null],
  ['mom', 'Momentum 5–1', 'ผลตอบแทน 5 เดือนล่าสุด (ไม่นับเดือนล่าสุด) สูงสุด', g => g.mom51],
  ['brk', 'ใกล้จุดสูงสุด 100 วัน', 'ราคาอยู่ใกล้จุดสูงสุดรอบ 100 วันที่สุด', g => g.hi100 >= 0.93 ? g.hi100 : null],
  ['pull', 'Pullback in Uptrend', 'อยู่เหนือ SMA50 แต่ย่อลงมาใต้ SMA20', (g, rs) => g.above50 && g.c < g.s20 ? rs : null],
  ['lowvol', 'Low Vol Trend', 'ความผันผวนต่ำที่สุดในกลุ่มที่อยู่เหนือ SMA50', g => g.above50 ? -g.vol60 : null],
  ['smooth', 'Smooth Trend', 'แนวโน้มขึ้นเรียบที่สุด (R² ของเส้นแนวโน้มสูง)', g => g.slope > 0 ? g.r2 : null],
  ['contra', 'Contrarian Recovery', 'ร่วงแรงใน 3 เดือนแต่ RSI เริ่มฟื้นเกิน 45', g => g.rsi > 45 && g.ret3m < 0 ? -g.ret3m : null],
  ['divtrend', 'ปันผลสูง + ขาขึ้น', 'ปันผล ≥ 4% และราคายืนเหนือ SMA50', (g, rs, s) => s.dy >= 4 && g.above50 ? s.dy : null],
];
let idea = 'stage2';
function ideaRun(key) {
  const TH = thUniverse(), n = series(TH[0].sym).c.length, f = IDEAS.find(x => x[0] === key)[3], start = n - 127, eq = [100], bench = [100], picksAt = [];
  for (let t0 = start; t0 < n - 1; t0 += 21) {
    const sc = TH.map(s => ({ s, v: f(signals(s.sym, t0), rs3m(s.sym, t0), s) })).filter(x => x.v != null).sort((a, b) => b.v - a.v).slice(0, 5);
    picksAt.push(sc.map(x => x.s.sym));
    const t1 = Math.min(n - 1, t0 + 21);
    for (let t = t0 + 1; t <= t1; t++) {
      const r = sc.length ? sc.reduce((a, x) => a + series(x.s.sym).c[t] / series(x.s.sym).c[t - 1] - 1, 0) / sc.length : 0;
      const rb = TH.reduce((a, s) => a + series(s.sym).c[t] / series(s.sym).c[t - 1] - 1, 0) / TH.length;
      eq.push(eq.at(-1) * (1 + r)); bench.push(bench.at(-1) * (1 + rb));
    }
  }
  const now = TH.map(s => ({ s, v: f(signals(s.sym), rs3m(s.sym), s) })).filter(x => x.v != null).sort((a, b) => b.v - a.v).slice(0, 5);
  let pk = 100, mdd = 0; eq.forEach(v => { pk = Math.max(pk, v); mdd = Math.min(mdd, v / pk - 1); });
  return { eq, bench, now, mdd: mdd * 100, ret: eq.at(-1) - 100, bret: bench.at(-1) - 100, turns: picksAt.length };
}
function ideas(box, opt) {
  box.innerHTML = `<div class="side sl" style="--sl:300px"><section class="pnl"><div class="pnl-h"><h3>กลยุทธ์</h3></div><div class="sugg" id="il">${IDEAS.map(([k, t, d]) => {
      const r = ideaRun(k); return `<button data-k="${k}" class="${k === idea ? 'on' : ''}" style="${k === idea ? 'border-color:var(--gold);color:var(--ink)' : ''}"><b>${t}</b> <span class="${tone(r.ret - r.bret)}" style="float:right;font-family:var(--font-num)">${pct(r.ret, 1)}</span><br><small class="muted">${d}</small></button>`; }).join('')}</div></section>
    <div class="stack" id="ib"></div></div>`;
  const draw = () => {
    const [, t, d] = IDEAS.find(x => x[0] === idea), R = ideaRun(idea);
    const ser = [{ name: t, vals: R.eq, color: '#ffad1f', w: 2.5 }, { name: 'ถือทุกตัวเท่ากัน', vals: R.bench, color: '#7f93b3', dash: true }];
    $('#ib', box).innerHTML = `<section class="pnl"><div class="pnl-h"><h2>${esc(t)}</h2>${demo('ทดสอบย้อนหลัง 6 เดือน')}</div><p class="muted" style="margin:0 0 14px">${esc(d)} · เลือก 5 ตัว ปรับพอร์ตทุก 21 วันทำการ</p>
        <div class="kpis"><div class="kpi"><span>ผลตอบแทน 6 เดือน</span><b class="${tone(R.ret)}">${pct(R.ret, 1)}</b></div><div class="kpi"><span>ถือทุกตัวเท่ากัน</span><b class="${tone(R.bret)}">${pct(R.bret, 1)}</b></div>
          <div class="kpi"><span>ส่วนต่าง</span><b class="${tone(R.ret - R.bret)}">${pct(R.ret - R.bret, 1)}</b></div><div class="kpi"><span>Max Drawdown</span><b class="dn">${pct(R.mdd, 1)}</b></div></div>
        <div style="margin-top:14px">${lineSVG(ser, { base: 100 })}</div>${legend(ser)}</section>
      <section class="pnl"><div class="pnl-h"><h3>หุ้นที่เข้าเกณฑ์วันนี้</h3></div><div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้น</th><th class="n">ราคา</th><th class="n">%</th><th>Price Cycle</th><th class="n">3 เดือน</th><th>60 วัน</th></tr></thead><tbody>
        ${R.now.map(({ s }) => { const g = signals(s.sym); return `<tr data-href="#/stock/${s.sym}"><td>${symCell(s)}</td><td class="n">${nf(s.last)}</td><td class="n ${tone(s.chg)}">${pct(s.chg)}</td><td><span class="stage s${g.stage}"><i></i><i></i><i></i><i></i></span> <small class="muted">${STAGE[g.stage]}</small></td><td class="n ${tone(g.ret3m)}">${pct(g.ret3m, 1)}</td><td>${spark(series(s.sym).c.slice(-60), { w: 90, h: 26, fill: false })}</td></tr>`; }).join('')
        || '<tr><td colspan="6" class="empty-s">วันนี้ไม่มีหุ้นเข้าเกณฑ์</td></tr>'}</tbody></table></div>
        <div class="src" style="margin-top:10px">คำนวณจากราคาจำลองของหุ้นไทย ${thUniverse().length} ตัวในรายการ · ไม่รวมค่าธรรมเนียม · ผลในอดีตไม่ได้รับประกันอนาคต</div></section>`;
  };
  draw();
  $('#il', box).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; idea = b.dataset.k; $$('#il button', box).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.style.borderColor = on ? 'var(--gold)' : ''; x.style.color = on ? 'var(--ink)' : ''; }); draw(); });
  rowLinks(box, 'tr[data-href]', opt);
}

/* ---------- stock calendar: XD, earnings, market holidays ---------- */
let ck = 'all';
function scal(box) {
  const ev = stockEvents(), hol = SET_HOLIDAYS.filter(d => d >= '2026-12-14').slice(0, 8);
  box.innerHTML = `<div class="side"><section class="pnl"><div class="pnl-h"><h2>ปฏิทินหุ้นในรายการ</h2>${seg('ck', [['all', 'ทั้งหมด'], ['xd', 'ขึ้น XD'], ['earn', 'ประกาศงบ']], ck)}</div><div id="cl"></div>
      <div class="src" style="margin-top:10px">วัน XD และวันประกาศงบเป็นข้อมูลตัวอย่าง เวอร์ชันจริงดึงจากประกาศของตลาดหลักทรัพย์</div></section>
    <div class="stack"><section class="pnl"><div class="pnl-h"><h3>วันหยุดตลาดหุ้นไทย</h3></div><div class="lvl">${hol.map(d => `<div class="p"><b>${isoLabel(d, false)}</b><span>${{ '2026-12-31': 'วันสิ้นปี', '2027-01-01': 'วันขึ้นปีใหม่' }[d] || 'วันหยุดตลาด'}</span><small></small></div>`).join('')}</div>
      <div class="src" style="margin-top:10px">ตามประกาศตลาดหลักทรัพย์แห่งประเทศไทย</div></section>
      <section class="pnl"><div class="pnl-h"><h3>ข่าวเศรษฐกิจ</h3></div><p class="muted" style="margin:0 0 12px;font-size:14px">NFP, CPI, FOMC และข่าวอื่นที่ทำให้ตลาดแกว่ง</p><a class="btn btn-b" href="#/calendar">${ic('cal', 16)} เปิดปฏิทินข่าวเศรษฐกิจ</a></section></div></div>`;
  const draw = () => {
    const L = ev.filter(e => ck === 'all' || e.kind === ck), months = [...new Set(L.map(e => e.iso.slice(0, 7)))];
    $('#cl', box).innerHTML = months.map(m => `<div class="day"><div class="day-h"><b>${isoLabel(m + '-01').split(' ').slice(1).join(' ')}</b><span>${L.filter(e => e.iso.startsWith(m)).length} รายการ</span></div>
      ${L.filter(e => e.iso.startsWith(m)).map(e => { const s = bySym(e.sym); return `<div class="ev ev3"><span class="tm">${isoLabel(e.iso, false)}</span><a href="#/stock/${e.sym}">${symCell(s)}</a><span class="nm"><b>${esc(e.txt)}</b><small>${e.kind === 'xd' ? 'ต้องถือก่อนวันนี้จึงได้ปันผล' : 'ราคามักผันผวนช่วงประกาศงบ'}</small></span></div>`; }).join('')}</div>`).join('');
  };
  draw(); onSeg(box, 'ck', k => { ck = k; draw(); });
}
