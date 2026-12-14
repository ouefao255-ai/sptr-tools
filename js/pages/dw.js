// DW search: filter by underlying / call-put / issuer / expiry, key metrics, compare up to 3 with a price scenario
import { $, $$, esc, nf, nf0, pct, tone, isoLabel, isoDate } from '../util.js';
import { dws, bs, MKT_AS_OF } from '../demo.js';
import { pageHead, seg, onSeg, demo } from '../ui.js';

export const title = 'DW Search';
export const member = true;
export const lockName = 'DW Search';
const st = { und: 'SET50', cp: 'all', iss: '', exp: '', mny: 'all', sort: 'eg', pick: [] };
const mnyTag = m => Math.abs(m) <= 3 ? '<span class="mny atm">ATM</span>' : m > 0 ? `<span class="mny itm">ITM ${nf(m, 0)}%</span>` : `<span class="mny otm">OTM ${nf(-m, 0)}%</span>`;

export function render(el) {
  const all = dws(), unds = [...new Set(all.map(d => d.und))], iss = [...new Set(all.map(d => d.iss))].sort(), exps = [...new Set(all.map(d => d.exp.slice(0, 7)))].sort();
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Derivative Warrants', title: 'DW Search', desc: 'ค้นหา DW ตามหุ้นแม่ ดู Effective Gearing ความไกลจากราคาใช้สิทธิ์ วันหมดอายุ และเทียบหลายรุ่นก่อนเลือก' })}
    <section class="pnl" style="margin-bottom:16px"><div class="chips" id="und">${unds.map(u => `<button class="chip ${u === st.und ? 'on' : ''}" data-u="${u}">${u}</button>`).join('')}</div>
      <div class="g4" style="margin-top:14px"><div class="fld"><span>ประเภท</span>${seg('cp', [['all', 'ทั้งหมด'], ['C', 'Call'], ['P', 'Put']], st.cp)}</div>
        <label class="fld"><span>ผู้ออก</span><span class="in"><select id="iss"><option value="">ทุกผู้ออก</option>${iss.map(i => `<option>${i}</option>`).join('')}</select></span></label>
        <label class="fld"><span>เดือนหมดอายุ</span><span class="in"><select id="exp"><option value="">ทุกเดือน</option>${exps.map(x => `<option value="${x}">${isoLabel(x + '-01').split(' ').slice(1).join(' ')}</option>`).join('')}</select></span></label>
        <div class="fld"><span>Moneyness</span>${seg('mn', [['all', 'ทั้งหมด'], ['itm', 'ITM'], ['atm', 'ATM'], ['otm', 'OTM']], st.mny)}</div></div></section>
    <section class="pnl"><div class="pnl-h"><h2 id="cnt"></h2><span style="display:flex;gap:8px;align-items:center">${demo('ราคาคำนวณด้วย Black–Scholes จากราคาตัวอย่าง')}</span></div>
      <div class="tbl-w"><table class="tbl"><thead><tr><th></th><th data-sort="code">DW</th><th>ประเภท</th><th>ผู้ออก</th><th class="n" data-sort="K">ราคาใช้สิทธิ์</th><th class="n">อัตราแปลง</th><th class="n" data-sort="days">เหลือ (วัน)</th>
        <th class="n" data-sort="px">ราคา DW</th><th class="n" data-sort="iv">IV</th><th class="n" data-sort="delta">Delta</th><th class="n" data-sort="eg">Eff. Gearing</th><th data-sort="mny">Moneyness</th><th class="n">จุดคุ้มทุน</th></tr></thead><tbody id="rows"></tbody></table></div>
      <div class="src" style="margin-top:10px">ติ๊กเลือกได้สูงสุด 3 รุ่นเพื่อเปรียบเทียบด้านล่าง · Effective Gearing = หุ้นแม่ขยับ 1% DW ขยับประมาณกี่ %</div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>เปรียบเทียบ DW</h2><span class="src">ประมาณราคา DW อีก 7 วัน ถ้าหุ้นแม่ขยับตามช่อง (IV คงที่)</span></div><div id="cmp"></div></section>
    <div class="g3" style="margin-top:18px">
      <section class="pnl"><div class="pnl-h"><h3>Effective Gearing</h3></div><p class="muted" style="margin:0;font-size:14px">ยิ่งสูงยิ่งเหวี่ยงแรง ทั้งกำไรและขาดทุน เหมาะกับการถือสั้น</p></section>
      <section class="pnl"><div class="pnl-h"><h3>Time Decay</h3></div><p class="muted" style="margin:0;font-size:14px">DW เสื่อมค่าเร็วขึ้นเมื่อเหลือไม่ถึง 30 วัน ควรเลือกรุ่นที่อายุเหลือพอกับแผนถือ</p></section>
      <section class="pnl"><div class="pnl-h"><h3>Moneyness</h3></div><p class="muted" style="margin:0;font-size:14px">ATM–ITM เล็กน้อยมักสมดุลที่สุด OTM มากราคาถูกแต่โอกาสหมดค่าสูง</p></section></div></div>`;
  const draw = () => {
    let L = dws().filter(d => d.und === st.und && (st.cp === 'all' || (st.cp === 'C') === d.call) && (!st.iss || d.iss === st.iss) && (!st.exp || d.exp.startsWith(st.exp))
      && (st.mny === 'all' || (st.mny === 'atm' ? Math.abs(d.mny) <= 3 : st.mny === 'itm' ? d.mny > 3 : d.mny < -3)));
    L = [...L].sort((a, b) => st.sort === 'code' ? a.code.localeCompare(b.code) : st.sort === 'days' || st.sort === 'K' ? a[st.sort] - b[st.sort] : b[st.sort] - a[st.sort]);
    $('#cnt', el).textContent = `${st.und} · ${L.length} รุ่น · หุ้นแม่ ${nf(L[0]?.S ?? dws().find(d => d.und === st.und).S)}`;
    $$('th[data-sort]', el).forEach(th => th.classList.toggle('sorted', th.dataset.sort === st.sort));
    $('#rows', el).innerHTML = L.map(d => `<tr><td><input type="checkbox" data-pick="${d.code}" ${st.pick.includes(d.code) ? 'checked' : ''} aria-label="เลือก ${d.code}"></td><td><b class="num">${d.code}</b></td>
      <td><span class="cp ${d.call ? 'c' : 'p'}">${d.call ? 'CALL' : 'PUT'}</span></td><td class="muted">${d.iss}</td><td class="n">${nf(d.K, d.K > 100 ? 0 : 2)}</td><td class="n">${d.ratio}</td>
      <td class="n ${d.days < 30 ? 'dn' : ''}">${d.days}</td><td class="n"><b>${nf(d.px)}</b></td><td class="n">${nf(d.iv * 100, 0)}%</td><td class="n">${nf(d.delta, 2)}</td><td class="n"><b>${nf(d.eg, 1)}×</b></td>
      <td>${mnyTag(d.mny)}</td><td class="n">${nf(d.be, d.be > 100 ? 1 : 2)}</td></tr>`).join('') || '<tr><td colspan="13" class="empty-s">ไม่พบ DW ตามเงื่อนไข</td></tr>';
    cmp();
  };
  const cmp = () => {
    const P = st.pick.map(c => dws().find(d => d.code === c)).filter(Boolean);
    if (!P.length) { $('#cmp', el).innerHTML = '<div class="empty-s">ติ๊กเลือก DW ในตารางด้านบน (สูงสุด 3 รุ่น)</div>'; return; }
    const moves = [-10, -5, -2, 0, 2, 5, 10];
    $('#cmp', el).innerHTML = `<div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้นแม่ขยับ</th>${P.map(d => `<th class="n">${d.code}<br><small class="muted">${d.call ? 'Call' : 'Put'} · ${d.days} วัน</small></th>`).join('')}</tr></thead><tbody>
      ${moves.map(m => `<tr><td><b class="${tone(m)}">${m > 0 ? '+' : ''}${m}%</b></td>${P.map(d => { const T = Math.max(0, (d.days - 7) / 365), np = bs(d.S * (1 + m / 100), d.K, T, d.iv, d.call).px / d.ratio, ch = (np / d.px - 1) * 100;
        return `<td class="n">${nf(Math.max(0.01, np))} <small class="${tone(ch)}">${pct(ch, 0)}</small></td>`; }).join('')}</tr>`).join('')}
      <tr><td class="muted">Eff. Gearing</td>${P.map(d => `<td class="n">${nf(d.eg, 1)}×</td>`).join('')}</tr><tr><td class="muted">จุดคุ้มทุน</td>${P.map(d => `<td class="n">${nf(d.be, 2)}</td>`).join('')}</tr></tbody></table></div>`;
  };
  draw();
  $('#und', el).addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; st.und = b.dataset.u; $$('#und .chip', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  onSeg(el, 'cp', v => { st.cp = v; draw(); }); onSeg(el, 'mn', v => { st.mny = v; draw(); });
  $('#iss', el).addEventListener('change', e => { st.iss = e.target.value; draw(); });
  $('#exp', el).addEventListener('change', e => { st.exp = e.target.value; draw(); });
  $('thead', el).addEventListener('click', e => { const th = e.target.closest('[data-sort]'); if (th) { st.sort = th.dataset.sort; draw(); } });
  $('#rows', el).addEventListener('change', e => {
    const c = e.target.closest('[data-pick]'); if (!c) return; const k = c.dataset.pick;
    st.pick = c.checked ? [...st.pick.filter(x => x !== k), k].slice(-3) : st.pick.filter(x => x !== k); draw();
  });
}
