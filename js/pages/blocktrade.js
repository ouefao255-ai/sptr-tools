// Block Trade / Single Stock Futures center: OI ranking & heatmap, cost calculator vs cash/margin, saved plans, how-to
import { $, $$, esc, nf, nf0, pct, tone, num, isoLabel } from '../util.js';
import { ic } from '../icons.js';
import { ssfs, MKT_AS_OF } from '../demo.js';
import { spark, hbars } from '../chart.js';
import { pageHead, subnav, seg, onSeg, demo, heatColor } from '../ui.js';

const VIEWS = [['', 'ข้อมูลตลาด', 'blocks', true], ['calc', 'คำนวณต้นทุน', 'scale', true], ['plans', 'จัดการแผน', 'doc', true], ['learn', 'วิธีใช้บริการ', 'book', false]];
const cur = a => VIEWS.find(v => v[0] === (a[0] || '')) ? (a[0] || '') : '';
export const title = a => 'Block Trade · ' + VIEWS.find(v => v[0] === cur(a))[1];
export const member = a => VIEWS.find(v => v[0] === cur(a))[3];
export const lockName = () => 'Block Trade Center';
const MULT = 1000;   // shares per SSF contract

export function render(el, args, opt = {}) {
  const v = cur(args);
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Block Trade · Single Stock Futures', title: 'Block Trade Center', desc: 'ดู Open Interest และเงินที่ไหลเข้าแต่ละหุ้น คำนวณต้นทุนเทียบกับซื้อหุ้นตรง แล้วบันทึกแผนไว้ติดตาม',
      right: `<a class="btn" href="#/calc/tfex">${ic('lever', 16)} เครื่องคำนวณ TFEX</a>` })}
    ${subnav('#/blocktrade', VIEWS, v)}<div id="v"></div></div>`;
  return ({ '': data, calc, plans, learn })[v]($('#v', el), opt);
}

const build = s => s.chg >= 0 ? (s.doi >= 0 ? ['Long build-up', 'up', 'ราคาขึ้น + OI เพิ่ม: ฝั่งซื้อเปิดสถานะใหม่'] : ['Short covering', 'up', 'ราคาขึ้น + OI ลด: ฝั่งขายปิดสถานะ'])
  : (s.doi >= 0 ? ['Short build-up', 'dn', 'ราคาลง + OI เพิ่ม: ฝั่งขายเปิดสถานะใหม่'] : ['Long unwinding', 'dn', 'ราคาลง + OI ลด: ฝั่งซื้อปิดสถานะ']);

/* ---------- market data ---------- */
let dsort = 'oi';
function data(box) {
  const L = ssfs();
  box.innerHTML = `<div class="kpis"><div class="kpi"><span>OI รวม (สัญญา)</span><b>${nf0(L.reduce((a, s) => a + s.oi, 0))}</b><small>${L.length} หุ้นอ้างอิง</small></div>
      <div class="kpi"><span>OI เปลี่ยนแปลง</span><b class="${tone(L.reduce((a, s) => a + s.doi, 0))}">${(L.reduce((a, s) => a + s.doi, 0) > 0 ? '+' : '') + nf0(L.reduce((a, s) => a + s.doi, 0))}</b><small>เทียบวันก่อน</small></div>
      <div class="kpi"><span>ปริมาณซื้อขาย</span><b>${nf0(L.reduce((a, s) => a + s.vol, 0))}</b><small>สัญญา</small></div>
      <div class="kpi"><span>สัญญาใกล้หมดอายุ</span><b>${isoLabel(L[0].exp, false)}</b><small>อีก ${L[0].days} วัน</small></div></div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>OI Heatmap</h2><span class="src">สี = % เปลี่ยนแปลงของ OI · กดเพื่อคำนวณต้นทุน</span></div>
      <div class="oiheat">${[...L].sort((a, b) => b.oi - a.oi).map(s => `<a href="#/blocktrade/calc?sym=${s.sym}" style="background:${heatColor(s.doiPct, 12)}"><b>${s.sym}</b><span>OI ${pct(s.doiPct, 1)}</span><span>${nf0(s.oi)} สัญญา</span></a>`).join('')}</div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>OI Ranking</h2>${seg('ds', [['oi', 'OI สูงสุด'], ['doi', 'OI เพิ่มมาก'], ['ndoi', 'OI ลดมาก'], ['ratio', 'Volume/OI']], dsort)}</div>
      <div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้นอ้างอิง</th><th class="n">ราคาหุ้น</th><th class="n">ราคาฟิวเจอร์ส</th><th class="n">Basis</th><th class="n">OI</th><th class="n">เปลี่ยนแปลง</th><th class="n">Volume</th><th class="n">Vol/OI</th><th>สถานะเงิน</th><th>OI 20 วัน</th></tr></thead><tbody id="dr"></tbody></table></div>
      <div class="src" style="margin-top:10px">ราคาหุ้นจาก set.or.th (ตัวอย่างวันที่ข้อมูล) · OI, Volume และราคาฟิวเจอร์สเป็นข้อมูลตัวอย่าง · 1 สัญญา = ${nf0(MULT)} หุ้น</div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>Price × OI: อ่านทิศทางเงิน</h2></div><div class="qlist">
      <div class="q-lead"><b>Long build-up</b>ราคาขึ้น + OI เพิ่ม — แรงซื้อใหม่เข้า</div><div class="q-imp"><b>Short covering</b>ราคาขึ้น + OI ลด — ฝั่งขายปิดสถานะ</div>
      <div class="q-lag"><b>Short build-up</b>ราคาลง + OI เพิ่ม — แรงขายใหม่เข้า</div><div class="q-weak"><b>Long unwinding</b>ราคาลง + OI ลด — ฝั่งซื้อทยอยออก</div></div></section>`;
  const draw = () => {
    const k = { oi: s => s.oi, doi: s => s.doiPct, ndoi: s => -s.doiPct, ratio: s => s.ratio }[dsort];
    $('#dr', box).innerHTML = [...L].sort((a, b) => k(b) - k(a)).map(s => { const [t, c, d] = build(s);
      return `<tr data-href="#/blocktrade/calc?sym=${s.sym}" style="cursor:pointer"><td><b>${s.sym}</b><small class="muted" style="display:block;font-size:12px">${esc(s.name)}</small></td><td class="n">${nf(s.last)} <small class="${tone(s.chg)}">${pct(s.chg)}</small></td>
        <td class="n">${nf(s.fut)}</td><td class="n ${tone(s.basis)}">${s.basis > 0 ? '+' : ''}${nf(s.basis)}</td><td class="n"><b>${nf0(s.oi)}</b></td><td class="n ${tone(s.doi)}">${s.doi > 0 ? '+' : ''}${nf0(s.doi)} <small>(${pct(s.doiPct, 1)})</small></td>
        <td class="n">${nf0(s.vol)}</td><td class="n">${nf(s.ratio, 2)}</td><td><span class="bdg bdg-${c}" title="${d}">${t}</span></td><td>${spark(s.series, { w: 84, h: 26, fill: false })}</td></tr>`; }).join('');
  };
  draw(); onSeg(box, 'ds', k => { dsort = k; draw(); });
  box.addEventListener('click', e => { const r = e.target.closest('tr[data-href]'); if (r) location.hash = r.dataset.href; });
}

/* ---------- cost calculator: SSF vs cash vs margin ---------- */
const cst = { sym: 'PTT', side: 'long', n: 5, days: 30, rate: 1.75, tp: 5, fee: 50 };
function calc(box) {
  const q = new URLSearchParams(location.hash.split('?')[1] || ''); if (q.get('sym') && ssfs().some(s => s.sym === q.get('sym'))) cst.sym = q.get('sym');
  box.innerHTML = `<div class="side"><section class="pnl"><div class="pnl-h"><h2>ข้อมูลแผน</h2>${demo()}</div><div class="form">
      <label class="fld"><span>หุ้นอ้างอิง</span><span class="in"><select id="cs">${ssfs().map(s => `<option ${s.sym === cst.sym ? 'selected' : ''}>${s.sym}</option>`).join('')}</select></span></label>
      <div class="fld"><span>ทิศทาง</span>${seg('cd', [['long', 'Long (ซื้อ)'], ['short', 'Short (ขาย)']], cst.side)}</div>
      <label class="fld"><span>จำนวนสัญญา</span><span class="in"><input id="cn" inputmode="numeric" value="${cst.n}"><em>สัญญา</em></span></label>
      <label class="fld"><span>ถือประมาณ</span><span class="in"><input id="cy" inputmode="numeric" value="${cst.days}"><em>วัน</em></span></label>
      <label class="fld"><span>ต้นทุนการเงินในราคา <small>ต่อปี</small></span><span class="in"><input id="cr" inputmode="decimal" value="${cst.rate}"><em>%</em></span></label>
      <label class="fld"><span>เป้าหมายราคาหุ้น</span><span class="in"><input id="ct" inputmode="decimal" value="${cst.tp}"><em>% จากราคาปัจจุบัน</em></span></label>
      <label class="fld"><span>ค่าธรรมเนียม <small>ต่อสัญญา ต่อเที่ยว</small></span><span class="in"><input id="cf" inputmode="decimal" value="${cst.fee}"><em>บาท</em></span></label></div>
      <div class="spec" style="margin-top:14px" id="cspec"></div></section>
    <div class="stack"><section class="pnl res" id="cres"></section></div></div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>เปรียบเทียบ 3 วิธีลงทุนเท่ากัน</h2><span class="src" id="chold"></span></div><div id="ccmp"></div></section>`;
  const draw = () => {
    const s = ssfs().find(x => x.sym === cst.sym), sign = cst.side === 'long' ? 1 : -1, sh = cst.n * MULT, notional = s.fut * sh, im = notional * s.imPct / 100;
    const fair = s.last * (1 + cst.rate / 100 * s.days / 365), tgt = s.last * (1 + cst.tp / 100), futAtT = tgt * (1 + cst.rate / 100 * Math.max(0, s.days - cst.days) / 365);
    const fees = cst.fee * cst.n * 2 * 1.07, pl = sign * (futAtT - s.fut) * sh - fees;
    $('#cspec', box).innerHTML = `ราคาหุ้น <b>${nf(s.last)}</b> · ฟิวเจอร์ส <b>${nf(s.fut)}</b> · ราคาทฤษฎี <b>${nf(fair)}</b> (${s.fut > fair ? 'แพงกว่า' : 'ถูกกว่า'}ทฤษฎี ${nf(Math.abs(s.fut - fair))} บาท) · หมดอายุ ${isoLabel(s.exp, false)} · IM ${s.imPct}%`;
    $('#cres', box).innerHTML = `<div class="res-big"><span>กำไร/ขาดทุนถ้าหุ้น${cst.tp >= 0 ? 'ขึ้น' : 'ลง'} ${nf(Math.abs(cst.tp), 1)}%</span><b class="${tone(pl)}" style="color:${pl >= 0 ? 'var(--up)' : 'var(--dn)'}">${pl >= 0 ? '+' : '−'}${nf0(Math.abs(pl))} บาท</b>
        <small>${pct(pl / im * 100, 1)} ของเงินวางประกัน · หลังค่าธรรมเนียม ${nf0(fees)} บาท</small></div>
      <div class="res-g"><div><span>มูลค่าสัญญา</span><b>${nf0(notional)}</b></div><div><span>เงินวางประกันขั้นต้น (IM)</span><b>${nf0(im)}</b></div>
        <div><span>เลเวอเรจ</span><b>${nf(notional / im, 1)} เท่า</b></div><div><span>เท่ากับหุ้น</span><b>${nf0(sh)} หุ้น</b></div>
        <div><span>หุ้นขยับ 1 บาท</span><b>${nf0(sh)} บาท</b></div><div><span>ขาดทุนเท่า IM เมื่อหุ้น${cst.side === 'long' ? 'ลง' : 'ขึ้น'}</span><b class="dn">${nf(s.imPct, 0)}%</b></div></div>
      ${s.dy > 0 && cst.side === 'long' ? `<div class="warn">ถ้าหุ้นขึ้น XD ระหว่างถือ ราคาฟิวเจอร์สสะท้อนปันผลไว้แล้ว ผู้ถือ Long ไม่ได้รับปันผลแยก</div>` : ''}
      <div class="ok">ตั้ง Stop Loss ก่อนเข้า: ขาดทุนไม่ควรเกิน 1–2% ของพอร์ตต่อแผน</div>`;
    const cashPl = (tgt - s.last) * sh * sign - notional * 0.00168 * 2, cashCap = s.last * sh;
    const marPl = cashPl - s.last * sh * 0.5 * 0.065 * cst.days / 365, marCap = cashCap * 0.5;
    const rows = [['ซื้อหุ้นด้วยเงินสด', cashCap, cashPl, 'ได้ปันผล ไม่มีวันหมดอายุ'], ['บัญชีมาร์จิ้น 50%', marCap, marPl, 'ดอกเบี้ยมาร์จิ้นประมาณ 6.5% ต่อปี'], ['Single Stock Futures', im, pl, 'ใช้เงินน้อยสุด แต่ต้องเติมเงินถ้าขาดทุน']];
    $('#ccmp', box).innerHTML = `<div class="tbl-w"><table class="tbl"><thead><tr><th>วิธี</th><th class="n">เงินที่ใช้</th><th class="n">กำไร/ขาดทุน</th><th class="n">ผลตอบแทนต่อเงินที่ใช้</th><th>หมายเหตุ</th></tr></thead><tbody>
      ${rows.map(([t, c, p, n]) => `<tr><td><b>${t}</b></td><td class="n">${nf0(c)}</td><td class="n ${tone(p)}">${p >= 0 ? '+' : '−'}${nf0(Math.abs(p))}</td><td class="n ${tone(p)}">${pct(p / c * 100, 1)}</td><td class="muted">${n}</td></tr>`).join('')}</tbody></table></div>
      <div class="src" style="margin-top:8px">ค่าธรรมเนียมหุ้นสมมติ 0.157% + VAT ต่อเที่ยว · ${cst.side === 'short' ? 'Short หุ้นด้วยเงินสดทำไม่ได้จริง แสดงเพื่อเทียบตัวเลข · ' : ''}ตัวเลขประมาณการ</div>`;
    $('#chold', box).textContent = `ถือ ${cst.days} วัน · หุ้นไปถึงเป้าหมาย ${pct(cst.tp, 1)}`;
  };
  draw();
  $('#cs', box).addEventListener('change', e => { cst.sym = e.target.value; draw(); });
  onSeg(box, 'cd', v => { cst.side = v; draw(); });
  [['cn', 'n'], ['cy', 'days'], ['cr', 'rate'], ['ct', 'tp'], ['cf', 'fee']].forEach(([id, k]) => $('#' + id, box).addEventListener('input', e => { const v = num(e.target.value); if (Number.isFinite(v)) { cst[k] = k === 'n' ? Math.max(1, Math.round(v)) : v; draw(); } }));
}

/* ---------- saved plans (this browser only) ---------- */
const PK = 'sptr-tools-bt-plans';
const load = () => { try { return JSON.parse(localStorage.getItem(PK)) || []; } catch (e) { return []; } };
const save = p => { try { localStorage.setItem(PK, JSON.stringify(p)); } catch (e) {} };
function plans(box) {
  box.innerHTML = `<div class="side"><section class="pnl"><div class="pnl-h"><h2>แผนของฉัน</h2><span class="src">บันทึกในเบราว์เซอร์นี้เท่านั้น</span></div><div class="plans" id="pl"></div></section>
    <section class="pnl"><div class="pnl-h"><h3>เพิ่มแผนใหม่</h3></div><form id="pf" class="form">
      <label class="fld"><span>หุ้นอ้างอิง</span><span class="in"><select name="sym">${ssfs().map(s => `<option>${s.sym}</option>`).join('')}</select></span></label>
      <label class="fld"><span>ทิศทาง</span><span class="in"><select name="side"><option value="long">Long</option><option value="short">Short</option></select></span></label>
      <label class="fld"><span>สัญญา</span><span class="in"><input name="n" inputmode="numeric" value="3"></span></label>
      <label class="fld"><span>ราคาเข้า (ฟิวเจอร์ส)</span><span class="in"><input name="entry" inputmode="decimal" placeholder="ว่าง = ราคาล่าสุด"></span></label>
      <label class="fld"><span>Stop Loss</span><span class="in"><input name="sl" inputmode="decimal" placeholder="เช่น 39.5"></span></label>
      <label class="fld"><span>Take Profit</span><span class="in"><input name="tp" inputmode="decimal" placeholder="เช่น 43"></span></label>
      <button class="btn btn-g full" type="submit">${ic('plus', 16)} บันทึกแผน</button></form></section></div>`;
  const draw = () => {
    const P = load();
    $('#pl', box).innerHTML = P.length ? P.map((p, i) => { const s = ssfs().find(x => x.sym === p.sym), sg = p.side === 'long' ? 1 : -1, pl = sg * (s.fut - p.entry) * p.n * MULT;
      const risk = p.sl ? sg * (p.entry - p.sl) * p.n * MULT : null, rr = p.sl && p.tp ? Math.abs(p.tp - p.entry) / Math.abs(p.entry - p.sl) : null;
      return `<div class="plan-i"><div><b>${p.side === 'long' ? 'Long' : 'Short'} ${p.sym} × ${p.n}</b> <small>เข้า ${nf(p.entry)} · SL ${p.sl ? nf(p.sl) : '–'} · TP ${p.tp ? nf(p.tp) : '–'}${rr ? ` · R:R 1:${nf(rr, 1)}` : ''}${risk ? ` · เสี่ยง ${nf0(risk)} บาท` : ''}</small>
        <small>ราคาล่าสุด ${nf(s.fut)} → <span class="${tone(pl)}">${pl >= 0 ? '+' : '−'}${nf0(Math.abs(pl))} บาท</span></small></div><button class="ibtn" data-del="${i}" aria-label="ลบแผน">${ic('trash', 16)}</button></div>`; }).join('')
      : '<div class="empty-s">ยังไม่มีแผน เพิ่มแผนแรกจากฟอร์มด้านขวา</div>';
  };
  draw();
  $('#pf', box).addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), s = ssfs().find(x => x.sym === f.get('sym'));
    const p = { sym: s.sym, side: f.get('side'), n: Math.max(1, Math.round(num(f.get('n')) || 1)), entry: num(f.get('entry')) || s.fut, sl: num(f.get('sl')) || null, tp: num(f.get('tp')) || null };
    save([p, ...load()].slice(0, 20)); e.target.reset(); draw();
  });
  $('#pl', box).addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const P = load(); P.splice(+b.dataset.del, 1); save(P); draw(); });
}

/* ---------- how to use the service ---------- */
function learn(box) {
  box.innerHTML = `<div class="g2"><section class="pnl gsec"><div class="pnl-h"><h2>ขั้นตอนใช้บริการ Block Trade</h2></div><ol>
      <li><span><b>เปิดบัญชีอนุพันธ์</b> กับบริษัทหลักทรัพย์ที่ให้บริการ Block Trade และทำแบบประเมินความเหมาะสม</span></li>
      <li><span><b>วางหลักประกัน</b> ตามจำนวนสัญญาที่ต้องการ (ดู IM ในเครื่องคำนวณ)</span></li>
      <li><span><b>ส่งคำสั่งผ่านเจ้าหน้าที่หรือระบบ</b> ระบุหุ้น ทิศทาง จำนวนสัญญา และราคา</span></li>
      <li><span><b>ติดตามสถานะ</b> เงินประกันต้องไม่ต่ำกว่า MM ถ้าต่ำกว่าต้องเติมเงิน (Call Margin)</span></li>
      <li><span><b>ปิดสถานะหรือ Roll</b> ก่อนวันหมดอายุ หากต้องการถือต่อ</span></li></ol></section>
    <section class="pnl"><div class="pnl-h"><h2>คำถามที่พบบ่อย</h2></div><div class="summary">
      <p><b>Block Trade ต่างจากซื้อหุ้นอย่างไร?</b><br>ใช้เงินวางประกันเพียงบางส่วน มีต้นทุนการเงินแฝงในราคา และมีวันหมดอายุ</p>
      <p><b>Short ได้ไหม?</b><br>ได้ เปิดสถานะขายได้เหมือนซื้อ เหมาะกับการป้องกันความเสี่ยงพอร์ตหุ้น</p>
      <p><b>ได้ปันผลไหม?</b><br>ไม่ได้รับปันผลโดยตรง ราคาฟิวเจอร์สสะท้อนปันผลที่คาดว่าจะจ่ายไว้แล้ว</p>
      <p><b>ขาดทุนได้มากแค่ไหน?</b><br>ขาดทุนได้มากกว่าเงินวางประกัน จึงต้องกำหนด Stop Loss และขนาดสัญญาให้เหมาะกับพอร์ต</p></div>
      <div class="note" style="margin-top:12px">ขั้นตอนนี้เป็นตัวอย่าง รายละเอียดบริการจริงให้สถาบันหรือโบรกเกอร์พาร์ตเนอร์ยืนยัน</div></section></div>`;
}
