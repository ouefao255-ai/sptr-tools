// พอร์ตจำลอง (Paper Trade): practise with 1,000,000 virtual baht on Thai stocks at simulated live prices.
import { $, $$, esc, nf, nf0, pct, tone, num, hashQuery, roundTick, thDate, thTime } from '../util.js';
import { ic } from '../icons.js';
import { toast } from '../ui.js';
import { universe } from '../data.js';
import { quote, subscribe } from '../live.js';
import { acct, value, trade, placeLimit, cancel, reset, tradable, feeOf, START, LOT, FEE } from '../paper.js';

export const title = 'พอร์ตจำลอง';

function curve(pts) {
  if (pts.length < 2) return '<div class="jr-empty">กราฟมูลค่าพอร์ตจะขึ้นหลังเทรดไม้แรก</div>';
  // at least ±1% of the starting money on the scale, so a fee of a few baht doesn't look like a crash
  const w = 600, h = 150, vs = pts.map(p => p.v), pad = START * 0.01;
  const lo = Math.min(START - pad, ...vs), hi = Math.max(START + pad, ...vs), sp = hi - lo;
  const x = i => i / (pts.length - 1) * w, y = v => h - 8 - (v - lo) / sp * (h - 16);
  const line = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  return `<svg class="jr-curve" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="มูลค่าพอร์ตจำลอง"><line x1="0" x2="${w}" y1="${y(START)}" y2="${y(START)}" class="z"/>
    <polygon points="0,${y(START)} ${line} ${w},${y(START)}" class="a"/><polyline points="${line}" class="l"/></svg>`;
}

export function render(el) {
  const q0 = hashQuery();
  const T = { sym: tradable(q0.sym || '') ? q0.sym.toUpperCase() : 'PTT', side: q0.side === 'S' ? 'S' : 'B', type: 'M', qty: 1000, lim: '' };
  const thai = universe().filter(s => s.mk === 'TH');

  el.innerHTML = `<div class="wrap page paper">
    <div class="page-h"><div><div class="eyebrow">Paper Trade</div><h1>พอร์ตจำลอง</h1>
      <p>ฝึกเทรดด้วยเงินสมมติ 1,000,000 บาท ราคาขยับสด คิดค่าคอมจริง (${FEE}% + VAT) ซื้อขายหลักละ ${LOT} หุ้น ฝึกระบบให้มั่นใจก่อนใช้เงินจริง</p></div></div>
    <div class="jr-kpi" id="ppK"></div>
    <div class="side pp-grid">
      <div class="stack">
        <section class="pnl"><div class="pnl-h"><h2>มูลค่าพอร์ต</h2><span class="src">เส้นประ = เงินตั้งต้น</span></div><div id="ppCurve"></div></section>
        <section class="pnl"><div class="pnl-h"><h2>หุ้นที่ถืออยู่</h2></div><div id="ppPos"></div></section>
        <section class="pnl"><div class="pnl-h"><h2>คำสั่งที่รอจับคู่</h2></div><div id="ppOrd"></div></section>
        <section class="pnl"><div class="pnl-h"><h2>ประวัติการซื้อขาย</h2><button class="chip" id="ppReset" type="button">${ic('trash', 14)} เริ่มพอร์ตใหม่</button></div><div id="ppHist"></div></section>
      </div>
      <section class="pnl pp-tk" id="tk"></section>
    </div>
    <p class="src" style="margin-top:14px">เงินและราคาเป็นของจำลองทั้งหมด ไม่ได้ส่งคำสั่งไปที่ใด · เก็บในเบราว์เซอร์นี้ · คำสั่งราคาที่ตั้งไว้จะจับคู่ได้ขณะเปิดเว็บอยู่</p>
  </div>`;

  /* ---------- order ticket ---------- */
  function ticket() {
    $('#tk').innerHTML = `<div class="pnl-h"><h2>ส่งคำสั่ง</h2><span class="live">LIVE · จำลอง</span></div>
      <label class="fld"><span>หุ้น</span><span class="in"><input id="tkSym" list="tkSyms" value="${esc(T.sym)}" autocomplete="off"></span></label>
      <datalist id="tkSyms">${thai.map(s => `<option value="${esc(s.sym)}">${esc(s.name)}</option>`).join('')}</datalist>
      <div class="tk-q" id="tkQ"></div>
      <div class="seg tk-side" id="tkSide"><button type="button" data-v="B" class="${T.side === 'B' ? 'on long' : ''}">ซื้อ</button><button type="button" data-v="S" class="${T.side === 'S' ? 'on short' : ''}">ขาย</button></div>
      <div class="seg sm tk-type" id="tkType"><button type="button" data-v="M" class="${T.type === 'M' ? 'on' : ''}">ราคาตลาด</button><button type="button" data-v="L" class="${T.type === 'L' ? 'on' : ''}">ตั้งราคา</button></div>
      <label class="fld"><span>จำนวน <small>หลักละ ${LOT} หุ้น</small></span><span class="in"><input id="tkQty" inputmode="numeric" value="${T.qty}"><em>หุ้น</em></span></label>
      <div class="tk-pct" id="tkPct">${[10, 25, 50, 100].map(p => `<button type="button" class="chip" data-p="${p}">${p === 100 ? 'ทั้งหมด' : p + '%'}</button>`).join('')}</div>
      <label class="fld" id="tkLimW" ${T.type === 'L' ? '' : 'hidden'}><span>ราคาที่ต้องการ</span><span class="in"><input id="tkLim" inputmode="decimal" value="${esc(T.lim)}"><em>บาท</em></span></label>
      <div class="tk-sum" id="tkSum"></div>
      <button class="btn btn-g tk-go" id="tkGo" type="button"></button>
      <a class="tk-help" href="#/calc/size?sym=${esc(T.sym)}">${ic('scale', 14)} ไม่แน่ใจว่าควรซื้อกี่หุ้น? คำนวณจากความเสี่ยง ›</a>`;
    drawTk();
  }
  function drawTk() {
    const ok = tradable(T.sym), q = ok ? quote(T.sym) : null, a = acct(), held = a.pos[T.sym]?.qty || 0;
    $('#tkQ').innerHTML = ok ? `<b>${nf(q.px)}</b><span class="${tone(q.chg)}">${pct(q.chg)}</span><small>${esc(q.th)} · ถืออยู่ ${nf0(held)} หุ้น</small>` : '<small class="dn">เลือกหุ้นไทยจากรายการ</small>';
    const qty = Math.floor(num(T.qty) / LOT) * LOT, px = T.type === 'L' ? num(T.lim) : q?.px, val = qty * (px || 0), fee = feeOf(val);
    const after = T.side === 'B' ? a.cash - val - fee : a.cash + val - fee;
    $('#tkSum').innerHTML = ok && qty ? `<div><span>มูลค่า</span><b>${nf(val)}</b></div><div><span>ค่าคอม + VAT</span><b>${nf(fee)}</b></div>
      <div><span>เงินสดหลังคำสั่ง</span><b class="${after < 0 ? 'dn' : ''}">${nf(after)}</b></div>` : '';
    const go = $('#tkGo'); go.className = 'btn tk-go ' + (T.side === 'B' ? 'btn-g' : 'btn-sell');
    go.textContent = `${T.type === 'L' ? 'ตั้งคำสั่ง' : ''}${T.side === 'B' ? 'ซื้อ' : 'ขาย'} ${ok ? T.sym : ''} ${qty ? nf0(qty) + ' หุ้น' : ''}`;
    go.disabled = !ok || !qty;
  }
  ticket();
  $('#tk').addEventListener('input', e => {
    if (e.target.id === 'tkSym') { const v = e.target.value.trim().toUpperCase(); if (tradable(v)) { T.sym = v; T.lim = ''; if ($('#tkLim')) $('#tkLim').value = ''; } else T.sym = v; }
    if (e.target.id === 'tkQty') T.qty = e.target.value;
    if (e.target.id === 'tkLim') T.lim = e.target.value;
    drawTk();
  });
  $('#tk').addEventListener('click', e => {
    const sd = e.target.closest('#tkSide [data-v]'); if (sd) { T.side = sd.dataset.v; $$('#tkSide button').forEach(b => b.className = b === sd ? 'on ' + (T.side === 'B' ? 'long' : 'short') : ''); drawTk(); return; }
    const ty = e.target.closest('#tkType [data-v]'); if (ty) { T.type = ty.dataset.v; $$('#tkType button').forEach(b => b.classList.toggle('on', b === ty)); $('#tkLimW').hidden = T.type !== 'L';
      if (T.type === 'L' && !T.lim && tradable(T.sym)) { T.lim = String(quote(T.sym).px); $('#tkLim').value = T.lim; } drawTk(); return; }
    const p = e.target.closest('[data-p]'); if (p && tradable(T.sym)) {
      const a = acct(), px = T.type === 'L' && num(T.lim) > 0 ? num(T.lim) : quote(T.sym).px;
      T.qty = T.side === 'B' ? Math.floor(a.cash * p.dataset.p / 100 / (px * (1 + FEE / 100 * 1.07)) / LOT) * LOT : Math.floor((a.pos[T.sym]?.qty || 0) * p.dataset.p / 100 / LOT) * LOT;
      $('#tkQty').value = T.qty; drawTk(); return; }
    if (e.target.closest('#tkGo')) {
      const qty = num(T.qty);
      const err = T.type === 'L' ? placeLimit(T.sym, T.side, qty, roundTick(num(T.lim), 'TH')) : trade(T.sym, T.side, qty);
      if (err) toast(esc(err), 'bad'); else draw();
    }
  });

  /* ---------- account ---------- */
  function draw() {
    const a = acct(), v = value(), sells = a.hist.filter(h => h.side === 'S'), wins = sells.filter(h => h.pnl > 0).length;
    const real = sells.reduce((s, h) => s + h.pnl, 0);
    $('#ppK').innerHTML = [
      ['มูลค่าพอร์ต', nf(v.eq), ''], ['กำไร/ขาดทุนรวม', `${v.eq - START >= 0 ? '+' : '−'}${nf(Math.abs(v.eq - START))}`, tone(v.eq - START)],
      ['ผลตอบแทน', pct(v.ret), tone(v.ret)], ['เงินสด', nf(v.cash), ''],
      ['กำไรที่ขายแล้ว', `${real >= 0 ? '+' : '−'}${nf(Math.abs(real))}`, tone(real)], ['ไม้ที่ขายแล้ว', sells.length ? `${sells.length} <small>ชนะ ${nf0(wins / sells.length * 100)}%</small>` : '0', ''],
    ].map(([k, b, c]) => `<div class="kpi"><small>${k}</small><b class="${c}">${b}</b></div>`).join('');
    $('#ppCurve').innerHTML = curve([...a.eq, { t: Date.now(), v: v.eq }]);
    const pos = Object.entries(a.pos);
    $('#ppPos').innerHTML = pos.length ? `<div class="tbl-w"><table class="tbl pp-t"><thead><tr><th>หุ้น</th><th class="n">จำนวน</th><th class="n">ต้นทุนเฉลี่ย</th><th class="n">ราคา</th><th class="n">มูลค่า</th><th class="n">กำไร/ขาดทุน</th><th class="n">สัดส่วน</th><th></th></tr></thead><tbody>
      ${pos.map(([s, p]) => { const q = quote(s), mv = q.px * p.qty, u = mv - p.cost;
        return `<tr data-s="${s}"><td><a href="#/stock/${s}"><b>${s}</b></a></td><td class="n num">${nf0(p.qty)}</td><td class="n num">${nf(p.cost / p.qty, 3)}</td><td class="n num">${nf(q.px)}</td>
          <td class="n num">${nf(mv)}</td><td class="n num ${tone(u)}"><b>${u >= 0 ? '+' : '−'}${nf(Math.abs(u))}</b><small> ${pct(u / p.cost * 100)}</small></td><td class="n num">${nf(mv / v.eq * 100, 1)}%</td>
          <td class="n"><button class="chip" data-sellall="${s}" type="button">ขายทั้งหมด</button></td></tr>`; }).join('')}</tbody></table></div>`
      : `<div class="jr-empty">ยังไม่มีหุ้นในพอร์ต · ส่งคำสั่งซื้อทางขวา</div>`;
    $('#ppOrd').innerHTML = a.orders.length ? `<ul class="pp-ord">${a.orders.map(o => { const q = quote(o.sym);
      return `<li><span class="${o.side === 'B' ? 'up' : 'dn'}"><b>${o.side === 'B' ? 'ซื้อ' : 'ขาย'}</b></span><b>${o.sym}</b><span class="num">${nf0(o.qty)} หุ้น @ ${nf(o.lim)}</span><small>ตอนนี้ ${nf(q.px)} · ห่าง ${pct((o.lim / q.px - 1) * 100)}</small><button class="ibtn sm" data-cx="${o.id}" aria-label="ยกเลิก">${ic('x', 14)}</button></li>`; }).join('')}</ul>`
      : '<p class="src">ไม่มีคำสั่งค้าง · เลือก "ตั้งราคา" เพื่อรอซื้อถูกหรือขายแพงกว่าตอนนี้</p>';
    $('#ppHist').innerHTML = a.hist.length ? `<div class="tbl-w"><table class="tbl sm pp-t"><thead><tr><th>เวลา</th><th>หุ้น</th><th>ฝั่ง</th><th class="n">จำนวน</th><th class="n">ราคา</th><th class="n">ค่าคอม</th><th class="n">กำไร (ขาย)</th></tr></thead><tbody>
      ${a.hist.slice(0, 40).map(h => `<tr><td>${thDate(h.t)} ${thTime(h.t)}</td><td><b>${h.sym}</b></td><td class="${h.side === 'B' ? 'up' : 'dn'}">${h.side === 'B' ? 'ซื้อ' : 'ขาย'}</td><td class="n num">${nf0(h.qty)}</td><td class="n num">${nf(h.px)}</td><td class="n num">${nf(h.fee)}</td>
        <td class="n num ${h.pnl == null ? '' : tone(h.pnl)}">${h.pnl == null ? '–' : (h.pnl >= 0 ? '+' : '−') + nf(Math.abs(h.pnl))}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="src">ยังไม่มีการซื้อขาย</p>';
  }
  draw();
  el.querySelector('.paper').addEventListener('click', e => {   // the page's own box: #main is reused by every route
    const sa = e.target.closest('[data-sellall]'); if (sa) { const s = sa.dataset.sellall, err = trade(s, 'S', acct().pos[s]?.qty || 0); if (err) toast(esc(err), 'bad'); draw(); drawTk(); }
    const cx = e.target.closest('[data-cx]'); if (cx) { cancel(cx.dataset.cx); draw(); }
    if (e.target.closest('#ppReset') && confirm('ล้างพอร์ตจำลองและเริ่มใหม่ที่ 1,000,000 บาท?')) { reset(); draw(); drawTk(); }
  });
  const onChange = () => { draw(); drawTk(); };
  window.addEventListener('paper-change', onChange);
  let n = 0;
  const off = subscribe(() => { drawTk(); if (++n % 2 === 0 && !el.querySelector('.pp-t:hover')) draw(); });
  return () => { off(); window.removeEventListener('paper-change', onChange); };
}
