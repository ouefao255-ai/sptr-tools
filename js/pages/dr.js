// DR center: screener, fair value & premium, DR rating, new DRs, dividend calendar, fair-price calculator
import { $, $$, esc, nf, nf0, pct, tone, num, isoLabel, hashQuery } from '../util.js';
import { ic } from '../icons.js';
import { drs, DR_MK, perf, ret } from '../demo.js';
import { lineSVG, hbars } from '../chart.js';
import { pageHead, seg, onSeg, demo, stars } from '../ui.js';

export const title = 'DR Center';
export const member = true;
export const lockName = 'DR Center';
const st = { mk: 'all', view: 'all', q: '', sort: 'val', sel: 'NVDA80' };
const HOURS = { US: '20:30–03:00 (ช่วงเวลาออมแสง) / 21:30–04:00', HK: '08:30–15:00', JP: '07:00–13:30', VN: '09:00–14:45', SG: '08:00–16:00', EU: '14:00–22:30' };

export function render(el, args, opt = {}) {
  const hq = hashQuery(); if (hq.q) { st.q = hq.q; if (drs().some(d => d.code === hq.q)) st.sel = hq.q; }
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Depositary Receipts', title: 'DR Center', desc: 'ลงทุนหุ้นต่างประเทศด้วยเงินบาทผ่าน DR: ดูราคายุติธรรม ส่วนเกิน/ส่วนลด สภาพคล่อง และวันขึ้นเครื่องหมายปันผล' })}
    <div class="toolbar"><div class="chips" id="mk">${[['all', 'ทุกตลาด'], ...Object.entries(DR_MK)].map(([k, t]) => `<button class="chip ${k === st.mk ? 'on' : ''}" data-m="${k}">${t}</button>`).join('')}</div>
      <span class="grow"></span>${seg('dv', [['all', 'ทั้งหมด'], ['rating', 'DR Rating'], ['new', 'DR ใหม่'], ['div', 'มีปันผล']], st.view)}
      <label class="in"><input id="q" type="search" placeholder="รหัส DR หรือชื่อบริษัท" value="${esc(st.q)}" aria-label="ค้นหา DR"></label></div>
    <div class="side"><section class="pnl"><div class="pnl-h"><h2 id="cnt"></h2>${demo('รหัสและราคาเป็นตัวอย่าง')}</div>
        <div class="tbl-w"><table class="tbl"><thead><tr><th data-sort="code">DR</th><th>ตลาด</th><th class="n" data-sort="price">ราคา (บาท)</th><th class="n" data-sort="chg">%</th><th class="n" data-sort="prem">Premium</th><th class="n" data-sort="val">มูลค่าซื้อขาย</th><th class="n" data-sort="spread">Spread</th><th data-sort="rating">DR Rating</th></tr></thead><tbody id="rows"></tbody></table></div>
        <div class="src" style="margin-top:10px">ราคายุติธรรม = ราคาหุ้นแม่ × อัตราแลกเปลี่ยน ÷ อัตราแปลงสภาพ · Premium บวก = DR แพงกว่ามูลค่ายุติธรรม · มูลค่าซื้อขายหน่วยล้านบาท</div></section>
      <div class="stack" id="side"></div></div>
    <div class="g2" style="margin-top:18px">
      <section class="pnl"><div class="pnl-h"><h2>สรุปรายสัปดาห์</h2><span class="src">ผลตอบแทน 1 สัปดาห์ของ DR</span></div><div id="wk"></div></section>
      <section class="pnl"><div class="pnl-h"><h2>ปฏิทินปันผล DR</h2></div><div class="tbl-w"><table class="tbl"><thead><tr><th>วันขึ้น XD</th><th>DR</th><th class="n">ปันผล/DR (ประมาณ)</th></tr></thead><tbody>
        ${drs().filter(d => d.xd).sort((a, b) => a.xd.localeCompare(b.xd)).slice(0, 10).map(d => `<tr data-sel="${d.code}"><td>${isoLabel(d.xd, false)}</td><td><b>${d.code}</b> <small class="muted">${esc(d.name)}</small></td><td class="n">${nf(d.dps, 3)} บาท</td></tr>`).join('')}
      </tbody></table></div></section></div></div>`;
  const draw = () => {
    const q = st.q.trim().toLowerCase();
    let L = drs().filter(d => (st.mk === 'all' || d.mk === st.mk) && (!q || (d.code + d.name + d.und).toLowerCase().includes(q))
      && (st.view === 'all' || (st.view === 'rating' && d.rating >= 4) || (st.view === 'new' && d.isNew) || (st.view === 'div' && d.div)));
    L = [...L].sort((a, b) => st.sort === 'code' ? a.code.localeCompare(b.code) : b[st.sort] - a[st.sort]);
    $('#cnt', el).textContent = `${L.length} DR`;
    $$('th[data-sort]', el).forEach(th => th.classList.toggle('sorted', th.dataset.sort === st.sort));
    $('#rows', el).innerHTML = L.map(d => `<tr data-sel="${d.code}" style="${d.code === st.sel ? 'background:var(--gold-bg)' : ''}"><td><b class="num">${d.code}</b>${d.isNew ? ' <span class="bdg bdg-up">ใหม่</span>' : ''}<small class="muted" style="display:block;font-size:12px">${esc(d.name)}</small></td>
      <td><span class="reg">${d.mk}</span></td><td class="n">${nf(d.price)}</td><td class="n ${tone(d.chg)}">${pct(d.chg)}</td><td class="n ${Math.abs(d.prem) > 0.6 ? (d.prem > 0 ? 'dn' : 'up') : ''}">${pct(d.prem)}</td>
      <td class="n">${nf(d.val, 1)}</td><td class="n">${nf(d.spread)}%</td><td>${stars(d.rating)}</td></tr>`).join('') || '<tr><td colspan="8" class="empty-s">ไม่พบ DR</td></tr>';
    side();
  };
  const side = () => {
    const d = drs().find(x => x.code === st.sel) || drs()[0];
    $('#side', el).innerHTML = `<section class="pnl"><div class="pnl-h"><h3>${d.code}</h3><span class="reg">${DR_MK[d.mk]}</span></div>
        <p class="muted" style="margin:-6px 0 10px;font-size:13.5px">${esc(d.name)} (${d.und}) · ${esc(d.sector)}</p>
        ${lineSVG([{ name: d.code, vals: d.c.slice(-120), color: d.c.at(-1) >= d.c.at(-120) ? 'var(--up)' : 'var(--dn)' }], { h: 200, fmt: v => v.toFixed(2), area: true })}
        <div class="kv" style="margin-top:12px"><div><span>ราคา DR</span><b>${nf(d.price)} บาท</b></div><div><span>มูลค่ายุติธรรม</span><b>${nf(d.fair)} บาท</b></div>
          <div><span>Premium/Discount</span><b class="${d.prem > 0 ? 'dn' : 'up'}">${pct(d.prem)}</b></div><div><span>อัตราแปลง</span><b>${d.ratio} DR : 1 หุ้น</b></div>
          <div><span>1 เดือน</span><b class="${tone(ret(d.c, 21))}">${pct(ret(d.c, 21))}</b></div><div><span>ตั้งแต่ต้นปี</span><b class="${tone(perf(d.c, 'YTD'))}">${pct(perf(d.c, 'YTD'), 1)}</b></div></div>
        <div class="spec" style="margin-top:12px">ตลาดหุ้นแม่เปิด ${HOURS[d.mk]} น. (เวลาไทย) · ช่วงที่ตลาดแม่ปิด ราคา DR อาจห่างจากมูลค่ายุติธรรมมากขึ้น</div></section>
      <section class="pnl"><div class="pnl-h"><h3>คำนวณราคายุติธรรม</h3></div>
        <div class="form"><label class="fld"><span>ราคาหุ้นแม่</span><span class="in"><input id="fp" inputmode="decimal" value="${d.px}"></span></label>
          <label class="fld"><span>อัตราแลกเปลี่ยน (บาท)</span><span class="in"><input id="ff" inputmode="decimal" value="${nf(d.fair * d.ratio / d.px, 4)}"></span></label>
          <label class="fld"><span>อัตราแปลง (DR ต่อหุ้น)</span><span class="in"><input id="fr" inputmode="decimal" value="${d.ratio}"></span></label>
          <div class="fld"><span>ราคายุติธรรม</span><b class="chrome" style="font-size:26px" id="fo"></b></div></div></section>`;
    const calc = () => { const v = num($('#fp', el).value) * num($('#ff', el).value) / num($('#fr', el).value); $('#fo', el).textContent = Number.isFinite(v) ? nf(v) + ' บาท' : '–'; };
    calc(); ['fp', 'ff', 'fr'].forEach(id => $('#' + id, el).addEventListener('input', calc));
  };
  draw();
  $('#wk', el).innerHTML = hbars([...drs()].map(d => ({ label: d.code, v: ret(d.c, 5) })).sort((a, b) => b.v - a.v).filter((_, i, a) => i < 5 || i >= a.length - 5));
  $('#mk', el).addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.mk = b.dataset.m; $$('#mk .chip', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  onSeg(el, 'dv', v => { st.view = v; draw(); });
  $('#q', el).addEventListener('input', e => { st.q = e.target.value; draw(); });
  $('thead', el).addEventListener('click', e => { const th = e.target.closest('[data-sort]'); if (th) { st.sort = th.dataset.sort; draw(); } });
  el.addEventListener('click', e => { const r = e.target.closest('tr[data-sel]'); if (r) { st.sel = r.dataset.sel; draw(); if (innerWidth < 1120) $('#side', el).scrollIntoView({ behavior: 'smooth' }); } });
}
