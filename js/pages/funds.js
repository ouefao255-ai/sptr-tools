// funds: screener + compare + Fund One Page (modal), tax-saving funds & tax planner
import { $, $$, esc, nf, nf0, pct, tone, num, hashQuery } from '../util.js';
import { ic } from '../icons.js';
import { funds, fundBy, FCATS } from '../demo.js';
import { lineSVG, legend, palette } from '../chart.js';
import { pageHead, subnav, seg, onSeg, demo, stars, openModal } from '../ui.js';

const VIEWS = [['', 'คัดกรองกองทุน', 'pie', false], ['tax', 'ลดหย่อนภาษี', 'receipt', false]];
export const title = a => a[0] === 'tax' ? 'กองทุนลดหย่อนภาษี' : 'คัดกรองกองทุน';
const st = { cat: '', risk: 8, tax: 'all', div: 'all', sort: 'r1', q: '', pick: [] };
const FC = { thEq: '#3d7dff', glEq: '#5ad1e6', tech: '#a78bfa', china: '#ff5d6c', bond: '#22c98f', gold: '#ffad1f', cash: '#9aa8bf' };
const FN = { thEq: 'หุ้นไทย', glEq: 'หุ้นโลก', tech: 'หุ้นเทค', china: 'หุ้นจีน', bond: 'ตราสารหนี้', gold: 'ทองคำ', cash: 'เงินฝาก/ตลาดเงิน' };
export const riskBar = r => `<span class="risk" title="ระดับความเสี่ยง ${r}">${Array.from({ length: 8 }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span>`;

export function render(el, args) {
  const v = args[0] === 'tax' ? 'tax' : '';
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Mutual Funds', title: v ? 'กองทุนลดหย่อนภาษี' : 'คัดกรองกองทุนรวม', desc: v ? 'คำนวณเพดานซื้อ RMF และ ThaiESG จากรายได้ และดูว่าประหยัดภาษีได้เท่าไร' : 'กรองตามประเภท ความเสี่ยง ผลตอบแทนย้อนหลัง และค่าธรรมเนียม เปิด Fund One Page หรือเลือก 2–4 กองเพื่อเปรียบเทียบ',
      right: `<a class="btn" href="#/portfolio">${ic('xray', 16)} Portfolio X-Ray</a>` })}
    ${subnav('#/funds', VIEWS, v)}<div id="v"></div></div>`;
  const box = $('#v', el);
  if (v === 'tax') return tax(box);
  screener(box);
  const hq = hashQuery(); if (hq.f && fundBy(hq.f)) onePage(hq.f);
}

function screener(box) {
  const cats = [...new Set(funds().map(f => f.catName))];
  box.innerHTML = `<section class="pnl" style="margin-bottom:16px"><div class="chips" id="fc"><button class="chip" data-c="">ทุกประเภท</button>${cats.map(c => `<button class="chip" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="g4" style="margin-top:14px"><label class="fld"><span>ค้นหา</span><span class="in"><input id="fq" type="search" placeholder="ชื่อหรือรหัสกองทุน" value="${esc(st.q)}"></span></label>
        <label class="fld"><span>ความเสี่ยงไม่เกิน <small id="frv"></small></span><input type="range" id="fr" min="1" max="8" value="${st.risk}"></label>
        <div class="fld"><span>สิทธิภาษี</span>${seg('ft', [['all', 'ทั้งหมด'], ['RMF', 'RMF'], ['ThaiESG', 'ThaiESG']], st.tax)}</div>
        <div class="fld"><span>นโยบายปันผล</span>${seg('fd', [['all', 'ทั้งหมด'], ['y', 'จ่าย'], ['n', 'ไม่จ่าย']], st.div)}</div></div></section>
    <section class="pnl"><div class="pnl-h"><h2 id="fcnt"></h2>${demo('บลจ. และตัวเลขเป็นตัวอย่าง')}</div>
      <div class="tbl-w"><table class="tbl"><thead><tr><th></th><th data-sort="code">กองทุน</th><th>ประเภท</th><th data-sort="risk">ความเสี่ยง</th><th class="n" data-sort="r1">1 ปี</th><th class="n" data-sort="r3">3 ปี*</th><th class="n" data-sort="r5">5 ปี*</th>
        <th class="n" data-sort="sd">ผันผวน</th><th class="n" data-sort="mdd">Max DD</th><th class="n" data-sort="sharpe">Sharpe</th><th class="n" data-sort="ter">ค่าธรรมเนียม</th><th data-sort="stars">เรตติ้ง</th></tr></thead><tbody id="fr2"></tbody></table></div>
      <div class="src" style="margin-top:10px">* ผลตอบแทนเฉลี่ยต่อปี · เรตติ้งเทียบ Sharpe 3 ปีภายในประเภทเดียวกัน · กดชื่อกองทุนเพื่อเปิด Fund One Page · ติ๊กเพื่อเปรียบเทียบ</div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>เปรียบเทียบกองทุน</h2><span class="src">มูลค่า 10,000 บาทเมื่อ 5 ปีก่อน</span></div><div id="fcmp"></div></section>`;
  const draw = () => {
    $$('#fc .chip', box).forEach(b => b.classList.toggle('on', b.dataset.c === st.cat));
    $('#frv', box).textContent = 'ระดับ ' + st.risk;
    const q = st.q.trim().toLowerCase();
    let L = funds().filter(f => (!st.cat || f.catName === st.cat) && f.risk <= st.risk && (st.tax === 'all' || f.tax === st.tax) && (st.div === 'all' || (st.div === 'y') === f.div) && (!q || (f.code + f.name).toLowerCase().includes(q)));
    const asc = ['code', 'ter', 'sd', 'risk'].includes(st.sort);
    L = [...L].sort((a, b) => st.sort === 'code' ? a.code.localeCompare(b.code) : st.sort === 'mdd' ? b.mdd - a.mdd : (asc ? a[st.sort] - b[st.sort] : b[st.sort] - a[st.sort]));
    $('#fcnt', box).textContent = `พบ ${L.length} กองทุน`;
    $$('th[data-sort]', box).forEach(th => th.classList.toggle('sorted', th.dataset.sort === st.sort));
    $('#fr2', box).innerHTML = L.map(f => `<tr><td><input type="checkbox" data-pick="${f.code}" ${st.pick.includes(f.code) ? 'checked' : ''} aria-label="เทียบ ${f.code}"></td>
      <td><a href="#" data-open="${f.code}"><b class="num">${f.code}</b></a>${f.tax ? ` <span class="tax">${f.tax}</span>` : ''}<small class="muted" style="display:block;font-size:12px">${esc(f.amc)}</small></td>
      <td class="muted">${esc(f.catName)}</td><td>${riskBar(f.risk)}</td><td class="n ${tone(f.r1)}">${pct(f.r1, 1)}</td><td class="n ${tone(f.r3)}">${pct(f.r3, 1)}</td><td class="n ${tone(f.r5)}">${pct(f.r5, 1)}</td>
      <td class="n">${nf(f.sd, 1)}%</td><td class="n dn">${pct(f.mdd, 1)}</td><td class="n">${nf(f.sharpe, 2)}</td><td class="n">${nf(f.ter, 2)}%</td><td>${stars(f.stars)}</td></tr>`).join('') || '<tr><td colspan="12" class="empty-s">ไม่พบกองทุนตามเงื่อนไข</td></tr>';
    cmp();
  };
  const cmp = () => {
    const P = st.pick.map(fundBy).filter(Boolean);
    if (P.length < 1) { $('#fcmp', box).innerHTML = '<div class="empty-s">ติ๊กเลือก 2–4 กองทุนในตาราง</div>'; return; }
    const ser = P.map((f, i) => ({ name: f.code, vals: f.nav.map(v => v / f.nav[0] * 10000), color: palette(i) }));
    $('#fcmp', box).innerHTML = lineSVG(ser, { fmt: v => nf0(v), base: 10000 }) + legend(ser) + `<div class="tbl-w" style="margin-top:12px"><table class="tbl"><thead><tr><th></th>${P.map(f => `<th class="n">${f.code}</th>`).join('')}</tr></thead><tbody>
      ${[['ประเภท', f => esc(f.catName)], ['ความเสี่ยง', f => f.risk], ['1 ปี', f => pct(f.r1, 1)], ['3 ปี/ปี', f => pct(f.r3, 1)], ['5 ปี/ปี', f => pct(f.r5, 1)], ['ผันผวน', f => nf(f.sd, 1) + '%'], ['Max DD', f => pct(f.mdd, 1)], ['ค่าธรรมเนียม', f => nf(f.ter, 2) + '%'], ['ขนาดกอง', f => nf0(f.aum) + ' ลบ.']]
        .map(([t, g]) => `<tr><td class="muted">${t}</td>${P.map(f => `<td class="n">${g(f)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  draw();
  $('#fc', box).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { st.cat = b.dataset.c; draw(); } });
  $('#fq', box).addEventListener('input', e => { st.q = e.target.value; draw(); });
  $('#fr', box).addEventListener('input', e => { st.risk = +e.target.value; draw(); });
  onSeg(box, 'ft', v => { st.tax = v; draw(); }); onSeg(box, 'fd', v => { st.div = v; draw(); });
  $('thead', box).addEventListener('click', e => { const th = e.target.closest('[data-sort]'); if (th) { st.sort = th.dataset.sort; draw(); } });
  $('#fr2', box).addEventListener('change', e => { const c = e.target.closest('[data-pick]'); if (!c) return; const k = c.dataset.pick; st.pick = c.checked ? [...st.pick.filter(x => x !== k), k].slice(-4) : st.pick.filter(x => x !== k); draw(); });
  $('#fr2', box).addEventListener('click', e => { const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); onePage(a.dataset.open); } });
}

export function onePage(code) {
  const f = fundBy(code); if (!f) return;
  const R = k => (f.rets.slice(-k).reduce((x, y) => x * (1 + y), 1) - 1) * 100;
  const yrs = [0, 1, 2, 3, 4].map(i => ({ y: 2569 - i, r: (f.rets.slice(f.rets.length - 12 * (i + 1), f.rets.length - 12 * i).reduce((x, y) => x * (1 + y), 1) - 1) * 100 })).reverse();
  const tot = Object.values(f.w).reduce((a, b) => a + b, 0);
  openModal(`<div class="fop"><div class="eyebrow">Fund One Page</div><h2>${esc(f.code)} ${f.tax ? `<span class="tax">${f.tax}</span>` : ''}</h2><p>${esc(f.name)} · ${esc(f.amc)}</p>
    <div class="kv"><div><span>NAV ล่าสุด</span><b>${nf(f.lastNav, 4)}</b></div><div><span>ขนาดกองทุน</span><b>${nf0(f.aum)} ลบ.</b></div><div><span>ค่าธรรมเนียมรวม</span><b>${nf(f.ter, 2)}%</b></div><div><span>ซื้อขั้นต่ำ</span><b>${nf0(f.minBuy)} บาท</b></div>
      <div><span>ความเสี่ยง</span><b>${riskBar(f.risk)} ${f.risk}</b></div><div><span>ปันผล</span><b>${f.div ? 'จ่าย' : 'ไม่จ่าย'}</b></div><div><span>Sharpe 3 ปี</span><b>${nf(f.sharpe, 2)}</b></div><div><span>เรตติ้ง</span><b>${stars(f.stars)}</b></div></div>
    <div style="margin:14px 0 4px">${lineSVG([{ name: f.code, vals: f.nav, color: 'var(--blue)' }], { h: 200, fmt: v => v.toFixed(1), area: true })}</div>
    <div class="g2"><div><h4 style="margin:6px 0">ผลตอบแทนย้อนหลัง</h4><div class="kv">${[['1 เดือน', R(1)], ['3 เดือน', R(3)], ['6 เดือน', R(6)], ['1 ปี', f.r1], ['3 ปี/ปี', f.r3], ['5 ปี/ปี', f.r5]].map(([t, v]) => `<div><span>${t}</span><b class="${tone(v)}">${pct(v, 1)}</b></div>`).join('')}</div></div>
      <div><h4 style="margin:6px 0">สัดส่วนการลงทุน (ประมาณ)</h4><div class="alloc">${Object.entries(f.w).map(([k, w]) => `<i style="flex:${w};background:${FC[k]}"></i>`).join('')}</div>
        <div class="legend">${Object.entries(f.w).map(([k, w]) => `<span><i style="background:${FC[k]}"></i>${FN[k]} ${nf(w / tot * 100, 0)}%</span>`).join('')}</div>
        <h4 style="margin:14px 0 6px">ผลตอบแทนรายปี</h4><div class="dps" style="height:90px">${yrs.map(y => `<div><span class="${tone(y.r)}">${pct(y.r, 0)}</span><i style="height:${Math.min(100, Math.abs(y.r) * 3 + 4)}%;background:${y.r >= 0 ? 'var(--up)' : 'var(--dn)'}"></i>${y.y}</div>`).join('')}</div></div></div>
    <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><a class="btn btn-g" href="#/portfolio?add=${encodeURIComponent(f.code)}" data-x>${ic('xray', 16)} ใส่ใน Portfolio X-Ray</a><button class="btn" data-x>ปิด</button></div>
    <p class="src" style="margin-top:12px">กองทุนสมมติเพื่อแสดงรูปแบบหน้า Fund One Page · ผลการดำเนินงานในอดีตไม่ได้เป็นสิ่งยืนยันผลในอนาคต</p></div>`, 'wide');
}

/* ---------- tax planner (illustration; check current rules with the Revenue Department) ---------- */
const BR = [[150000, 0], [300000, 0.05], [500000, 0.10], [750000, 0.15], [1000000, 0.20], [2000000, 0.25], [5000000, 0.30], [Infinity, 0.35]];
const pit = net => { let t = 0, lo = 0; for (const [hi, r] of BR) { if (net > lo) t += (Math.min(net, hi) - lo) * r; lo = hi; } return t; };
const tst = { inc: 1200000, other: 100000, rmf: 0, esg: 0 };
function tax(box) {
  box.innerHTML = `<div class="side"><section class="pnl"><div class="pnl-h"><h2>คำนวณภาษีที่ประหยัดได้</h2>${demo('ตัวอย่างการคำนวณ')}</div><div class="form">
      <label class="fld"><span>รายได้เงินเดือนทั้งปี</span><span class="in"><input id="ti" inputmode="decimal" value="${nf0(tst.inc)}"><em>บาท</em></span></label>
      <label class="fld"><span>ลดหย่อนอื่นๆ <small>ประกันสังคม ประกันชีวิต ฯลฯ</small></span><span class="in"><input id="to" inputmode="decimal" value="${nf0(tst.other)}"><em>บาท</em></span></label>
      <label class="fld"><span>ซื้อ RMF</span><span class="in"><input id="tr" inputmode="decimal" value="${nf0(tst.rmf)}"><em>บาท</em></span></label>
      <label class="fld"><span>ซื้อ ThaiESG</span><span class="in"><input id="te" inputmode="decimal" value="${nf0(tst.esg)}"><em>บาท</em></span></label></div>
      <div class="g2" style="margin-top:14px"><button class="btn" id="tmax">ใส่เต็มเพดานทั้งสองกอง</button><button class="btn" id="tclr">ล้าง</button></div></section>
    <div class="stack"><section class="pnl res" id="tres"></section></div></div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>กองทุนที่ใช้สิทธิลดหย่อนได้</h2></div><div class="tbl-w"><table class="tbl"><thead><tr><th>กองทุน</th><th>สิทธิ</th><th>ประเภท</th><th>ความเสี่ยง</th><th class="n">1 ปี</th><th class="n">3 ปี/ปี</th><th class="n">ค่าธรรมเนียม</th></tr></thead><tbody>
      ${funds().filter(f => f.tax).map(f => `<tr><td><a href="#" data-open="${f.code}"><b class="num">${f.code}</b></a></td><td><span class="tax">${f.tax}</span></td><td class="muted">${esc(f.catName)}</td><td>${riskBar(f.risk)}</td><td class="n ${tone(f.r1)}">${pct(f.r1, 1)}</td><td class="n ${tone(f.r3)}">${pct(f.r3, 1)}</td><td class="n">${nf(f.ter, 2)}%</td></tr>`).join('')}
    </tbody></table></div><div class="note" style="margin-top:12px">เพดานในเครื่องคำนวณ: RMF ไม่เกิน 30% ของรายได้ และรวมกลุ่มเกษียณไม่เกิน 500,000 บาท · ThaiESG ไม่เกิน 30% ของรายได้ และไม่เกิน 300,000 บาท · เงื่อนไขจริง (ระยะถือครอง สิทธิแต่ละปี) ให้ตรวจสอบกับกรมสรรพากรและหนังสือชี้ชวนก่อนซื้อ</div></section>`;
  const caps = () => ({ rmf: Math.min(tst.inc * 0.3, 500000), esg: Math.min(tst.inc * 0.3, 300000) });
  const draw = () => {
    const c = caps(), rmf = Math.min(tst.rmf, c.rmf), esg = Math.min(tst.esg, c.esg);
    const base = Math.max(0, tst.inc - Math.min(tst.inc * 0.5, 100000) - 60000 - tst.other);
    const t0 = pit(base), t1 = pit(Math.max(0, base - rmf - esg)), save = t0 - t1;
    const marg = BR.find(([hi]) => base <= hi)[1] * 100;
    $('#tres', box).innerHTML = `<div class="res-big"><span>ภาษีที่ประหยัดได้</span><b>${nf0(save)} บาท</b><small>ภาษีลดจาก ${nf0(t0)} เหลือ ${nf0(t1)} บาท · อัตราภาษีขั้นสูงสุด ${marg}%</small></div>
      <div class="pnl-h" style="margin:4px 0 0"><h3>เพดานของคุณ</h3></div>
      <div><div class="brd-l"><span>RMF</span><span>${nf0(rmf)} / ${nf0(c.rmf)}</span></div><div class="taxbar"><i style="width:${(rmf / c.rmf * 100 || 0).toFixed(1)}%"></i></div></div>
      <div><div class="brd-l"><span>ThaiESG</span><span>${nf0(esg)} / ${nf0(c.esg)}</span></div><div class="taxbar"><i style="width:${(esg / c.esg * 100 || 0).toFixed(1)}%"></i></div></div>
      ${tst.rmf > c.rmf || tst.esg > c.esg ? '<div class="warn">ยอดซื้อเกินเพดาน ส่วนที่เกินไม่ได้สิทธิลดหย่อน</div>' : ''}
      <div class="ok">ทุก 10,000 บาทที่ซื้อเพิ่ม (ภายในเพดาน) ประหยัดภาษีได้ประมาณ ${nf0(marg * 100)} บาท</div>`;
  };
  draw();
  [['ti', 'inc'], ['to', 'other'], ['tr', 'rmf'], ['te', 'esg']].forEach(([id, k]) => $('#' + id, box).addEventListener('input', e => { const v = num(e.target.value); tst[k] = Number.isFinite(v) ? Math.max(0, v) : 0; draw(); }));
  $('#tmax', box).addEventListener('click', () => { const c = caps(); tst.rmf = Math.round(c.rmf); tst.esg = Math.round(c.esg); $('#tr', box).value = nf0(tst.rmf); $('#te', box).value = nf0(tst.esg); draw(); });
  $('#tclr', box).addEventListener('click', () => { tst.rmf = tst.esg = 0; $('#tr', box).value = $('#te', box).value = '0'; draw(); });
  box.addEventListener('click', e => { const a = e.target.closest('[data-open]'); if (a) { e.preventDefault(); onePage(a.dataset.open); } });
}
