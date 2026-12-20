// หุ้นที่ติดตาม (Watchlist): the member's own list with simulated live prices, where each one sits in today's ±SD range,
// a 40-day sparkline, and one-tap links to chart, trading desk, alert and paper trade.
import { $, $$, esc, nf, pct, tone } from '../util.js';
import { ic } from '../icons.js';
import { toast } from '../ui.js';
import { INDICES, universe, stat, indexSpark } from '../data.js';
import { spark } from '../chart.js';
import { quote, meta, subscribe } from '../live.js';
import { watch } from '../watch.js';
import { addAlert } from '../alerts.js';

export const title = 'หุ้นที่ติดตาม';

const isIdx = s => INDICES.some(i => i.id === s);
const sparkOf = s => { const i = INDICES.find(x => x.id === s); return i ? indexSpark(i.id, i.chg) : stat(s).spark; };
const canTrade = s => meta(s)?.kind === 'stk' && meta(s).mk === 'TH';

export function render(el) {
  let sort = 'list';
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Watchlist</div><h1>หุ้นที่ติดตาม</h1>
      <p>รายการของคุณเอง ราคาขยับสด บอกว่าอยู่ตรงไหนของกรอบวันนี้ และกดไปกราฟ ห้องเทรด ตั้งแจ้งเตือน หรือเทรดจำลองได้ในคลิกเดียว</p></div></div>
    <div class="wl-bar">
      <form class="dk-go" id="wlAdd"><input list="wlSyms" placeholder="เพิ่ม: PTT, SET, XAU, NVDA" aria-label="เพิ่มหุ้นหรือดัชนี" autocomplete="off"><datalist id="wlSyms">${[...INDICES.map(i => `<option value="${i.id}">${esc(i.name)}</option>`), ...universe().map(s => `<option value="${esc(s.sym)}">${esc(s.name)}</option>`)].join('')}</datalist>
        <button class="btn btn-g btn-s" type="submit">${ic('plus', 15)} เพิ่ม</button></form>
      <div class="seg sm" id="wlSort" role="group" aria-label="เรียง"><button data-s="list" class="on">ตามลำดับ</button><button data-s="up">บวกมากสุด</button><button data-s="dn">ลบมากสุด</button><button data-s="z">นอกกรอบ</button></div>
    </div>
    <div id="wlSum" class="wl-sum"></div>
    <section class="pnl"><div class="tbl-w"><table class="tbl wl"><thead><tr><th>ชื่อ</th><th class="n">ราคา</th><th class="n">เปลี่ยน</th><th>ในกรอบวันนี้ (±2SD)</th><th class="hide-s">40 วัน</th><th class="n">ทางลัด</th></tr></thead><tbody id="wlBody"></tbody></table></div>
      <p class="src" style="margin-top:12px">ราคาเป็นข้อมูลตัวอย่างและขยับแบบจำลองทุก 2 วินาที · รายการเก็บในเบราว์เซอร์นี้</p></section>
  </div>`;

  function order() {
    const l = watch.get().filter(s => meta(s));
    if (sort === 'list') return l;
    const q = s => quote(s);
    return l.sort((a, b) => sort === 'up' ? q(b).chg - q(a).chg : sort === 'dn' ? q(a).chg - q(b).chg : Math.abs(q(b).z) - Math.abs(q(a).z));
  }
  function rows() {
    const l = order();
    $('#wlBody').innerHTML = l.length ? l.map((s, i) => { const q = quote(s);
      return `<tr data-s="${esc(s)}"><td><a class="wl-n" href="${isIdx(s) ? '#/desk/' + s : '#/stock/' + s}"><b>${esc(q.name)}</b><small>${esc(q.th)}</small></a></td>
        <td class="n num px"></td><td class="n num ch"></td><td><div class="wl-rg"><i></i><b></b></div></td>
        <td class="hide-s">${spark(sparkOf(s), { w: 110, h: 30 })}</td>
        <td class="n"><span class="wl-act">
          <a class="ibtn sm" href="#/desk/${s}" title="ห้องเทรด" aria-label="ห้องเทรด ${esc(s)}">${ic('gauge', 14)}</a>
          <button class="ibtn sm" data-al="${esc(s)}" title="แจ้งเตือนที่ขอบ +1SD" aria-label="แจ้งเตือน ${esc(s)}">${ic('bell', 14)}</button>
          ${canTrade(s) ? `<a class="ibtn sm" href="#/paper?sym=${s}" title="เทรดจำลอง" aria-label="เทรดจำลอง ${esc(s)}">${ic('coin', 14)}</a>` : ''}
          ${sort === 'list' ? `<button class="ibtn sm" data-mv="-1" ${i ? '' : 'disabled'} aria-label="เลื่อนขึ้น">▲</button>` : ''}
          <button class="ibtn sm" data-rm="${esc(s)}" title="เอาออก" aria-label="เอา ${esc(s)} ออก">${ic('x', 14)}</button></span></td></tr>`; }).join('')
      : `<tr><td colspan="6"><div class="jr-empty">ยังไม่มีรายการ · พิมพ์ชื่อหุ้นหรือดัชนีด้านบนเพื่อเพิ่ม</div></td></tr>`;
    tick(true);
  }
  const last = new Map();
  function tick(first) {
    const l = watch.get().filter(s => meta(s)); let up = 0, dn = 0, out = 0;
    $$('#wlBody tr[data-s]').forEach(tr => {
      const s = tr.dataset.s, q = quote(s), p = last.get(s);
      const px = tr.querySelector('.px'); px.textContent = nf(q.px, q.d);
      if (!first && p != null && p !== q.px) { px.classList.remove('fl-up', 'fl-dn'); void px.offsetWidth; px.classList.add(q.px > p ? 'fl-up' : 'fl-dn'); }
      last.set(s, q.px);
      const ch = tr.querySelector('.ch'); ch.className = 'n num ch ' + tone(q.chg); ch.textContent = pct(q.chg);
      const pos = Math.max(0, Math.min(100, (q.z + 2) / 4 * 100)), rg = tr.querySelector('.wl-rg');
      rg.querySelector('b').style.left = pos + '%'; rg.classList.toggle('out', Math.abs(q.z) > 1);
      rg.title = `${q.z >= 0 ? '+' : '−'}${nf(Math.abs(q.z), 2)} SD จากราคาปิด`;
    });
    l.forEach(s => { const q = quote(s); if (q.chg > 0) up++; else if (q.chg < 0) dn++; if (Math.abs(q.z) > 1) out++; });
    const best = l.map(quote).sort((a, b) => b.chg - a.chg)[0];
    $('#wlSum').innerHTML = l.length ? `<div class="kpi"><small>ติดตาม</small><b>${l.length}</b></div><div class="kpi"><small>บวก / ลบ</small><b><span class="up">${up}</span> / <span class="dn">${dn}</span></b></div>
      <div class="kpi"><small>หลุดกรอบ ±1SD</small><b class="${out ? 'gold' : ''}">${out}</b></div><div class="kpi"><small>เด่นสุดตอนนี้</small><b>${esc(best.name)} <span class="${tone(best.chg)}">${pct(best.chg)}</span></b></div>` : '';
    if (sort !== 'list' && !first && order().join() !== $$('#wlBody tr[data-s]').map(t => t.dataset.s).join()) rows();
  }

  rows();
  $('#wlAdd').addEventListener('submit', e => {
    e.preventDefault(); const inp = e.target.querySelector('input'), v = inp.value.trim().toUpperCase();
    if (!meta(v)) { toast(`ไม่พบ ${esc(v)} · ลองชื่อย่อหุ้นหรือ SET, S50, XAU`, 'bad'); return; }
    if (watch.has(v)) { toast(`${esc(v)} อยู่ในรายการแล้ว`); return; }
    watch.add(v); inp.value = ''; rows(); toast(`${ic('check', 16)} เพิ่ม ${esc(v)} แล้ว`, 'ok');
  });
  $('#wlSort').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; sort = b.dataset.s; $$('#wlSort button').forEach(x => x.classList.toggle('on', x === b)); rows(); });
  $('#wlBody').addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]'); if (rm) { watch.remove(rm.dataset.rm); rows(); return; }
    const mv = e.target.closest('[data-mv]'); if (mv) { watch.move(mv.closest('tr').dataset.s, -1); rows(); return; }
    const al = e.target.closest('[data-al]'); if (al) { const q = quote(al.dataset.al); addAlert(q.sym, q.prev + q.sd, 'ขอบบน +1SD'); }
  });
  const off = subscribe(() => tick(false));
  return () => off();
}
