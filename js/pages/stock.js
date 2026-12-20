// one stock: candlestick chart with SMA + auto support/resistance, key numbers, signals, an example plan
import { $, $$, esc, nf, pct, tone, big, floorTick, roundTick, isoLabel } from '../util.js';
import { bySym, history, stat, TH_AS_OF } from '../data.js';
import { levels, macd } from '../ta.js';
import { candleChart } from '../chart.js';
import { logo, copyToAI } from '../ui.js';
import { ic } from '../icons.js';
import { watch } from '../watch.js';
import { trendBadge } from './screener.js';

export const member = true;
export const title = a => (a[0] || '').toUpperCase() || 'หุ้น';
export const lockName = a => 'กราฟ ' + ((a[0] || '').toUpperCase() || 'หุ้น');

const view = { n: 126, s20: true, s50: true, lv: true };

export function render(el, args, opt = {}) {
  const s = bySym(args[0] || 'PTT');
  if (!s) {
    el.innerHTML = `<div class="wrap page"><div class="pnl"><h2>ไม่พบหุ้น "${esc(args[0])}"</h2><p class="muted">ในตัวอย่างนี้มีหุ้นไทย 31 ตัวและหุ้นสหรัฐ 15 ตัว</p><a class="btn" href="#/screener">กลับไปคัดกรองหุ้น</a></div></div>`;
    return;
  }
  const bars = history(s.sym), t = stat(s.sym), lv = levels(bars), dg = 2;
  [...lv.sup, ...lv.res].forEach(l => { l.p = roundTick(l.p, s.mk); });     // levels sit on real price steps
  const m = macd(bars.map(b => b.c)), mh = m.hist[m.hist.length - 1], mh1 = m.hist[m.hist.length - 2];
  const sup = lv.sup[0]?.p, res = lv.res[0]?.p;
  const entry = s.last;
  const sl = s.mk === 'TH' ? floorTick((sup || entry * 0.95) * 0.99) : +((sup || entry * 0.95) * 0.99).toFixed(2);
  const tp = res ? roundTick(res, s.mk) : roundTick(entry * 1.08, s.mk);
  const rr = (tp - entry) / (entry - sl);
  const cur = s.cur === '$' ? '$' : '';

  el.innerHTML = `<div class="wrap page">
    <div class="crumb"><a href="#/screener">คัดกรองหุ้น</a> › ${esc(s.sym)}</div>
    <div class="sthead" style="margin-bottom:20px">
      ${logo(s, 58)}
      <div><h1>${esc(s.sym)} <span class="bdg bdg-d">${s.mk === 'TH' ? 'SET' : 'US'}</span></h1><div class="sub">${esc(s.nameEn)} · ${esc(s.sector)}</div></div>
      <div class="px"><b>${cur}${nf(s.last, dg)}</b><span class="${tone(s.chg)}">${s.last - s.prior >= 0 ? '+' : '−'}${nf(Math.abs(s.last - s.prior), dg)} (${pct(s.chg)})</span></div>
      <div class="st-act"><button class="chip ${watch.has(s.sym) ? 'on' : ''}" id="stWatch" type="button" aria-pressed="${watch.has(s.sym)}">${ic('star', 14)} <span>${watch.has(s.sym) ? 'ติดตามอยู่' : 'ติดตาม'}</span></button>
        ${s.mk === 'TH' ? `<a class="chip" href="#/paper?sym=${s.sym}">${ic('coin', 14)} เทรดจำลอง</a>` : ''}</div>
    </div>
    <div class="side">
      <div class="stack">
        <section class="pnl">
          <div class="pnl-h">
            <div class="seg" id="rng">${[[63, '3 เดือน'], [126, '6 เดือน'], [250, '1 ปี']].map(([n, t]) => `<button data-n="${n}" class="${n === view.n ? 'on' : ''}">${t}</button>`).join('')}</div>
            <div class="chips" id="tg">
              <button class="chip ${view.s20 ? 'on' : ''}" data-k="s20">SMA 20</button><button class="chip ${view.s50 ? 'on' : ''}" data-k="s50">SMA 50</button>
              <button class="chip ${view.lv ? 'on' : ''}" data-k="lv">แนวรับ/แนวต้าน</button></div>
          </div>
          <div class="chart-w"><canvas id="cv" aria-label="กราฟแท่งเทียน ${esc(s.sym)}"></canvas></div>
          <div class="legend" style="margin-top:10px"><span><i style="background:var(--gold)"></i>SMA 20</span><span><i style="background:var(--info)"></i>SMA 50</span>
            <span><i style="background:var(--up)"></i>แนวรับ</span><span><i style="background:var(--dn)"></i>แนวต้าน</span>
            <span class="src" style="margin-left:auto">กราฟเป็นราคาจำลองที่ผ่านจุดสูงสุด/ต่ำสุด 52 สัปดาห์และราคาปิดจริง${s.mk === 'TH' ? ' (' + isoLabel(TH_AS_OF) + ')' : ''}</span></div>
        </section>
        <section class="pnl">
          <div class="pnl-h"><h2>แผนตัวอย่างจากแนวรับแนวต้าน</h2><span class="bdg bdg-d">ตัวอย่างการวางแผน ไม่ใช่คำแนะนำ</span></div>
          <div class="g3">
            <div class="plan"><h4>เข้า (Entry)</h4><div class="row"><span>ราคาปัจจุบัน</span><b>${cur}${nf(entry)}</b></div></div>
            <div class="plan" style="border-color:rgba(255,91,107,.4);background:var(--dn-bg)"><h4 class="dn">Stop Loss</h4><div class="row"><span>ใต้แนวรับ 1%</span><b>${cur}${nf(sl)}</b></div><div class="row"><span>เสี่ยง</span><b class="dn">${pct((sl / entry - 1) * 100)}</b></div></div>
            <div class="plan" style="border-color:rgba(31,194,138,.4);background:var(--up-bg)"><h4 class="up">เป้าหมาย (TP)</h4><div class="row"><span>${res ? 'แนวต้านแรก' : '+8%'}</span><b>${cur}${nf(tp)}</b></div><div class="row"><span>Risk : Reward</span><b class="${rr >= 2 ? 'up' : rr >= 1 ? 'gold' : 'dn'}">1 : ${nf(rr, 2)}</b></div></div>
          </div>
          <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
            <a class="btn btn-g" href="#/calc/size?sym=${s.sym}&p=${entry}&sl=${sl}&tp=${tp}">คำนวณ Position Size จากแผนนี้ ›</a>
            <a class="btn" href="#/desk/${s.sym}">${ic('gauge', 16)} เปิดในห้องเทรด</a>
            <button class="btn" type="button" id="stAI">${ic('copy', 16)} คัดลอกแผนไปถาม AI</button></div>
          ${rr < 1.5 ? `<div class="warn" style="margin-top:12px">Risk : Reward ต่ำกว่า 1 : 1.5 — ราคาอยู่ใกล้แนวต้านเกินไป รอให้ย่อลงใกล้แนวรับก่อนน่าจะคุ้มกว่า</div>` : ''}
        </section>
      </div>
      <div class="stack">
        <section class="pnl"><div class="pnl-h"><h3>ข้อมูลสำคัญ</h3></div>
          <div class="kv">
            <div><span>P/E</span><b>${s.pe ? nf(s.pe) + ' เท่า' : '–'}</b></div><div><span>อัตราปันผล</span><b>${nf(s.dy)}%</b></div>
            <div><span>สูงสุด 52 สัปดาห์</span><b>${nf(s.hi52)}</b></div><div><span>ต่ำสุด 52 สัปดาห์</span><b>${nf(s.lo52)}</b></div>
            <div><span>มูลค่าตลาด</span><b>${big(s.mcap)}</b></div><div><span>อยู่ในช่วง 52 สัปดาห์</span><b>${nf(s.pos52 * 100, 0)}%</b></div>
          </div>
          ${s.demo ? '<div class="src" style="margin-top:8px">หุ้นสหรัฐ: ตัวเลขตัวอย่าง</div>' : `<div class="src" style="margin-top:8px">set.or.th ณ ${isoLabel(TH_AS_OF)}</div>`}
        </section>
        <section class="pnl"><div class="pnl-h"><h3>แนวรับ / แนวต้าน</h3><span class="src">จากจุดกลับตัว 9 เดือน</span></div>
          <div class="lvl">
            ${lv.res.slice().reverse().map((l, i, a) => `<div class="r"><span class="dn">แนวต้าน ${a.length - i}</span><b>${nf(l.p)}</b><small>${pct((l.p / s.last - 1) * 100, 1)} · ${l.n} ครั้ง</small></div>`).join('')}
            <div class="p"><span class="gold">ราคาล่าสุด</span><b>${nf(s.last)}</b><small></small></div>
            ${lv.sup.map((l, i) => `<div class="s"><span class="up">แนวรับ ${i + 1}</span><b>${nf(l.p)}</b><small>${pct((l.p / s.last - 1) * 100, 1)} · ${l.n} ครั้ง</small></div>`).join('')}
          </div></section>
        <section class="pnl"><div class="pnl-h"><h3>สัญญาณเทคนิค</h3><span class="bdg bdg-d">จากราคาจำลอง</span></div>
          <div class="sig">
            <div><span>แนวโน้ม (SMA20 / SMA50)</span>${trendBadge(t.trend)}</div>
            <div><span>RSI 14</span><b class="rsi ${t.rsi < 30 ? 'lo' : t.rsi > 70 ? 'hi' : ''}">${nf(t.rsi, 1)} ${t.rsi < 30 ? '· ขายมากเกินไป' : t.rsi > 70 ? '· ซื้อมากเกินไป' : ''}</b></div>
            <div><span>MACD Histogram</span><b class="${mh > 0 ? 'up' : 'dn'}">${mh > mh1 ? '▲ แรงซื้อเพิ่ม' : '▼ แรงซื้อลด'}</b></div>
            <div><span>ราคาเทียบ SMA 50</span><b class="${s.last >= t.sma50 ? 'up' : 'dn'}">${pct((s.last / t.sma50 - 1) * 100, 1)}</b></div>
          </div></section>
      </div>
    </div>
  </div>`;

  const cv = $('#cv', el);
  const chart = candleChart(cv, { get bars() { return bars.slice(-view.n); }, allCloses: bars.map(b => b.c), levels: lv, show: view, digits: dg });
  $('#stWatch', el)?.addEventListener('click', e => { const on = watch.toggle(s.sym), b = e.currentTarget;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'ติดตามอยู่' : 'ติดตาม'; });
  $('#stAI', el)?.addEventListener('click', () => copyToAI([`ช่วยตรวจแผนเทรดหุ้น ${s.sym} (${s.nameEn}) ให้หน่อย (ตัวเลขเป็นข้อมูลตัวอย่างจาก Super Trader Private)`,
    `ราคา ${nf(entry)} (${pct(s.chg)}) · แนวรับ ${lv.sup.slice(0, 3).map(l => nf(l.p)).join(', ') || '–'} · แนวต้าน ${lv.res.slice(0, 3).map(l => nf(l.p)).join(', ') || '–'}`,
    `RSI 14 = ${nf(t.rsi, 0)} · เทรนด์ ${t.trend === 'up' ? 'ขาขึ้น' : t.trend === 'dn' ? 'ขาลง' : 'ไซด์เวย์'} (SMA20 ${nf(t.sma20)}, SMA50 ${nf(t.sma50)})`,
    `แผน: เข้า ${nf(entry)} · Stop Loss ${nf(sl)} · เป้าหมาย ${nf(tp)} · Risk:Reward 1:${nf(rr, 2)}`,
    `คำถาม: แผนนี้สมเหตุสมผลไหม ควรรอจุดเข้าที่ดีกว่าหรือเปล่า และมีความเสี่ยงอะไรที่ควรระวัง ตอบเป็นข้อสั้นๆ`].join('\n')));
  $('#rng', el).addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; view.n = +b.dataset.n; $$('#rng button', el).forEach(x => x.classList.toggle('on', x === b)); chart.draw(); });
  $('#tg', el).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; view[b.dataset.k] = !view[b.dataset.k]; b.classList.toggle('on', view[b.dataset.k]); chart.draw(); });
  const th = () => chart.draw(); window.addEventListener('theme-change', th);
  return () => { chart.destroy(); window.removeEventListener('theme-change', th); };
}
