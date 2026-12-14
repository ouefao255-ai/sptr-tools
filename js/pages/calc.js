// calculators: stock position size, P/L with fees, TFEX / Block Trade, gold converter
import { $, $$, esc, nf, nf0, pct, num, hashQuery, roundTick, member as mem } from '../util.js';
import { ic } from '../icons.js';
import { openLogin } from '../ui.js';
import { bySym } from '../data.js';

const TABS = [
  ['size', 'Position Size หุ้น', 'scale', false], ['pl', 'กำไรขาดทุน + ค่าคอม', 'receipt', false], ['dca', 'DCA & ทบต้น', 'grow', false],
  ['tfex', 'TFEX / Block Trade', 'lever', true], ['gold', 'แปลงราคาทองคำ', 'gold', true],
];
export const title = 'เครื่องคำนวณ';
export const member = a => TABS.find(t => t[0] === (a[0] || 'size'))?.[3] || false;
export const lockName = a => TABS.find(t => t[0] === a[0])?.[1] || 'เครื่องคำนวณ';

const V = {
  size: { cap: 1000000, risk: 1, p: 40.5, sl: 38.5, tp: 45, lot: 100, fee: 0.157, sym: '' },
  pl: { buy: 40.5, sell: 43, qty: 2000, fee: 0.157 },
  tfex: { prod: 'S50', side: 'L', p: 860.4, sl: 852.4, tp: 878.4, cap: 500000, risk: 1, im: 9000, imp: 20, fx: 32.46 },
  gold: { spot: 4218.6, fx: 32.46, prem: 0, thai: 0 },
  dca: { start: 100000, monthly: 5000, years: 15, r: 7, goal: 3000000, step: 0 },
};
// short contract notes (check tfex.co.th for the current specs and margins before real use)
const PRODS = {
  S50: { name: 'SET50 Index Futures', mult: 200, unit: 'จุด', spec: '1 จุด = 200 บาท · ราคาเป็นจุดดัชนี', p: 860.4, sl: 852.4, tp: 878.4, im: 9000 },
  SSF: { name: 'Single Stock Futures (Block Trade)', mult: 1000, unit: 'บาท', spec: '1 สัญญา = 1,000 หุ้น · มาร์จิ้นเป็น % ของมูลค่า', p: 40.5, sl: 39.25, tp: 43, imPct: true },
  GF10: { name: 'Gold Futures 10 บาท', mult: 10, unit: 'บาท', spec: '1 สัญญา = ทองคำ 10 บาท (96.5%) · ราคาบาทต่อบาททองคำ', p: 64850, sl: 64350, tp: 65850, im: 21000 },
  GO: { name: 'Gold Online Futures', mult: 10, unit: 'USD', usd: true, spec: '1 สัญญา = 10 ทรอยออนซ์ · ราคา USD ต่อออนซ์ · กำไรขาดทุนเป็น USD แปลงเป็นบาท', p: 4218.6, sl: 4198.6, tp: 4258.6, im: 14000 },
  USD: { name: 'USD Futures', mult: 1000, unit: 'บาท', spec: '1 สัญญา = 1,000 ดอลลาร์ · ราคาบาทต่อดอลลาร์', p: 32.46, sl: 32.36, tp: 32.66, im: 1400 },
};

export function render(el, args, opt = {}) {
  const tab = TABS.some(t => t[0] === args[0]) ? args[0] : 'size';
  if (tab === 'size') { const q = hashQuery(); if (q.p) Object.assign(V.size, { p: num(q.p), sl: num(q.sl) || V.size.sl, tp: num(q.tp) || '', sym: q.sym || '' }); }
  const m = mem.get();
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Trade Planner</div><h1>เครื่องคำนวณก่อนเทรด</h1>
      <p>รู้ขนาดไม้ จุดตัดขาดทุน และกำไรที่คาดไว้ ก่อนส่งคำสั่งในแอปซื้อขาย หรือวางแผนลงทุนสม่ำเสมอแบบ DCA</p></div></div>
    <nav class="tabs">${TABS.map(([k, t, i, mo]) => `<a href="#/calc/${k}" class="${k === tab ? 'on' : ''}">${ic(i, 16)} ${t}${mo && !m ? ' ' + ic('lock', 13) : ''}</a>`).join('')}</nav>
    <div id="body"></div>
  </div>`;
  ({ size, pl, dca, tfex, gold })[tab]($('#body', el));
}

/* ---------- form helpers ---------- */
const field = (k, label, v, unit = '', hint = '', step = '') => `<label class="fld"><span>${label}${hint ? ` <small>${hint}</small>` : ''}</span>
  <span class="in"><input data-k="${k}" inputmode="decimal" value="${v === '' || v == null ? '' : esc(v)}" ${step ? `data-step="${step}"` : ''}>${unit ? `<em>${unit}</em>` : ''}</span></label>`;
function bind(box, state, redraw) {
  box.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; state[k] = e.target.tagName === 'SELECT' ? e.target.value : e.target.value; redraw(); });
}
const n = v => num(v);

/* ---------- 1. stock position size ---------- */
function size(box) {
  const S = V.size, s = S.sym ? bySym(S.sym) : null;
  box.innerHTML = `<div class="side">
    <section class="pnl"><div class="pnl-h"><h2>ข้อมูลไม้นี้${s ? ' · ' + esc(s.sym) : ''}</h2>${s ? `<a class="chip" href="#/stock/${s.sym}">‹ กลับไปกราฟ ${esc(s.sym)}</a>` : ''}</div>
      <div class="form">
        ${field('cap', 'เงินทุนทั้งพอร์ต', S.cap, 'บาท')}
        ${field('risk', 'ยอมเสี่ยงต่อไม้', S.risk, '% ของทุน', 'โค้ชแนะนำ 0.5–2%')}
        ${field('p', 'ราคาเข้า (Entry)', S.p, 'บาท')}
        ${field('sl', 'จุดตัดขาดทุน (Stop Loss)', S.sl, 'บาท')}
        ${field('tp', 'เป้าหมาย (TP)', S.tp, 'บาท', 'ไม่ใส่ก็ได้')}
        ${field('lot', 'หน่วยการซื้อขาย', S.lot, 'หุ้น', 'SET = 100')}
        ${field('fee', 'ค่าคอมมิชชั่น', S.fee, '% + VAT 7%', 'ตามโบรกเกอร์ของคุณ')}
      </div>
      <div class="note tip" style="margin-top:16px">สูตร: จำนวนหุ้น = (ทุน × % เสี่ยง) ÷ (ราคาเข้า − Stop Loss + ค่าคอม) แล้วปัดลงตามหน่วยการซื้อขาย ราคาจะถูกปัดตามช่วงราคา (tick) ของ SET</div>
    </section>
    <section class="pnl res" id="out" aria-live="polite"></section></div>`;
  const draw = () => {
    const cap = n(S.cap), r = n(S.risk) / 100, p = n(S.p), sl = n(S.sl), tp = n(S.tp), lot = Math.max(1, Math.round(n(S.lot)) || 100), f = (n(S.fee) || 0) / 100 * 1.07;
    const out = $('#out', box);
    if (!(cap > 0 && r > 0 && p > 0 && sl > 0)) { out.innerHTML = '<div class="warn">ใส่เงินทุน % ความเสี่ยง ราคาเข้า และ Stop Loss ให้ครบ</div>'; return; }
    if (sl >= p) { out.innerHTML = '<div class="warn">Stop Loss ต้องต่ำกว่าราคาเข้า (เครื่องมือนี้คิดฝั่งซื้อ)</div>'; return; }
    const riskB = cap * r, perSh = (p - sl) + (p + sl) * f;
    let q = Math.floor(riskB / perSh / lot + 1e-9) * lot;      // + 1e-9: 0.1 − 0.0… float noise must not drop a whole lot
    const qCap = Math.floor(cap / (p * (1 + f)) / lot + 1e-9) * lot, capped = q > qCap; if (capped) q = qCap;
    const cost = q * p, loss = q * perSh, gain = tp > p ? q * ((tp - p) - (p + tp) * f) : NaN, rr = tp > p ? (tp - p) / (p - sl) : NaN;
    const R = p - sl, lo = Math.min(sl, p), hi = Math.max(tp > p ? tp : p + 3 * R, p + 3 * R), sp = hi - lo;
    const at = v => ((v - lo) / sp * 100).toFixed(1) + '%';
    out.innerHTML = `
      <div class="res-big"><span>ซื้อได้</span><b>${nf0(q)} หุ้น</b><small>ใช้เงิน ${nf0(cost)} บาท · ${nf(cost / cap * 100, 1)}% ของพอร์ต</small></div>
      ${q <= 0 ? '<div class="warn">ความเสี่ยงที่ตั้งไว้น้อยกว่า 1 หน่วยการซื้อขาย ลองเพิ่ม % เสี่ยงหรือขยับ Stop Loss ให้ใกล้ขึ้น</div>' : ''}
      ${capped ? `<div class="warn">ทุนไม่พอซื้อตามความเสี่ยงที่ตั้งไว้ จึงจำกัดที่ ${nf0(q)} หุ้น (เสี่ยงจริง ${nf(loss / cap * 100, 2)}%)</div>` : ''}
      ${cost / cap > 0.3 && !capped ? `<div class="warn">ไม้นี้ใช้เงินเกิน 30% ของพอร์ต ระวังการกระจุกตัว</div>` : ''}
      <div class="res-g">
        <div><span>ความเสี่ยงที่ตั้งไว้</span><b>${nf0(riskB)} ฿</b></div>
        <div><span>ขาดทุนถ้าโดน Stop Loss</span><b class="dn">−${nf0(loss)} ฿</b></div>
        <div><span>กำไรถ้าถึง TP (หลังค่าคอม)</span><b class="up">${Number.isFinite(gain) ? '+' + nf0(gain) + ' ฿' : '–'}</b></div>
        <div><span>Risk : Reward</span><b class="${rr >= 2 ? 'up' : rr >= 1.5 ? 'gold' : rr ? 'dn' : ''}">${Number.isFinite(rr) ? '1 : ' + nf(rr, 2) : '–'}</b></div>
      </div>
      <div class="ladder" aria-hidden="true">
        <div class="bar"><i style="width:${at(p)};background:var(--dn-bg);border-right:2px solid var(--dn)"></i><i style="flex:1;background:var(--up-bg)"></i></div>
        <span class="mk dn" style="left:${at(sl)}">SL ${nf(sl)}</span><span class="mk gold" style="left:${at(p)}">เข้า ${nf(p)}</span>
        ${tp > p ? `<span class="mk up" style="left:${at(tp)}">TP ${nf(tp)}</span>` : ''}
      </div>
      <div><div class="src" style="margin-bottom:6px">เป้าหมายตามจำนวน R (1R = ${nf(R)} บาท/หุ้น · กำไรก่อนค่าคอม)</div>
        <div class="rr">${[1, 2, 3].map(k => `<div>${k}R<b>${nf(roundTick(p + k * R))}</b>+${nf0(q * k * R)} ฿</div>`).join('')}</div></div>`;
  };
  bind(box, S, draw); draw();
}

/* ---------- 2. P/L with fees ---------- */
function pl(box) {
  const S = V.pl;
  box.innerHTML = `<div class="side">
    <section class="pnl"><div class="pnl-h"><h2>รายการซื้อขาย</h2></div>
      <div class="form">${field('buy', 'ราคาซื้อ', S.buy, 'บาท')}${field('sell', 'ราคาขาย', S.sell, 'บาท')}${field('qty', 'จำนวน', S.qty, 'หุ้น')}${field('fee', 'ค่าคอมมิชชั่น', S.fee, '% + VAT 7%')}</div>
      <div class="note tip" style="margin-top:16px">บางโบรกเกอร์มีค่าคอมขั้นต่ำต่อวัน (เช่น 50 บาท) ถ้าซื้อขายจำนวนน้อย ค่าคอมจริงอาจสูงกว่าที่คำนวณ</div></section>
    <section class="pnl res" id="out" aria-live="polite"></section></div>`;
  const draw = () => {
    const b = n(S.buy), s = n(S.sell), q = n(S.qty), fr = (n(S.fee) || 0) / 100, out = $('#out', box);
    if (!(b > 0 && s > 0 && q > 0)) { out.innerHTML = '<div class="warn">ใส่ราคาซื้อ ราคาขาย และจำนวนให้ครบ</div>'; return; }
    const bv = b * q, sv = s * q, cb = bv * fr, cs = sv * fr, vat = (cb + cs) * 0.07, net = sv - bv - cb - cs - vat, f = fr * 1.07;
    const be = b * (1 + f) / (1 - f);
    out.innerHTML = `<div class="res-big"><span>กำไร/ขาดทุนสุทธิ</span><b class="${net >= 0 ? 'up' : 'dn'}">${net >= 0 ? '+' : '−'}${nf(Math.abs(net))} ฿</b><small>${pct(net / (bv + cb * 1.07) * 100)} ของเงินที่ใช้ซื้อ</small></div>
      <div class="res-g"><div><span>มูลค่าซื้อ</span><b>${nf(bv)}</b></div><div><span>มูลค่าขาย</span><b>${nf(sv)}</b></div>
        <div><span>ค่าคอมซื้อ + ขาย</span><b>${nf(cb + cs)}</b></div><div><span>VAT 7%</span><b>${nf(vat)}</b></div></div>
      <div class="ok">ราคาขายที่เท่าทุน (รวมค่าคอม): <b class="num">${nf(be, 3)}</b> บาท → ขายได้ไม่ขาดทุนที่ <b class="num">${nf(roundTick(be + 0.004))}</b> ขึ้นไป</div>`;
  };
  bind(box, S, draw); draw();
}

/* ---------- 3. TFEX / Block Trade ---------- */
function tfex(box) {
  const S = V.tfex;
  const shell = () => {
    const P = PRODS[S.prod];
    box.innerHTML = `<div class="side">
      <section class="pnl"><div class="pnl-h"><h2>สัญญาและแผน</h2><div class="seg" id="side"><button data-s="L" class="${S.side === 'L' ? 'on long' : ''}">Long</button><button data-s="S" class="${S.side === 'S' ? 'on short' : ''}">Short</button></div></div>
        <div class="form">
          <label class="fld full"><span>สัญญา</span><span class="in"><select id="prod">${Object.entries(PRODS).map(([k, p]) => `<option value="${k}" ${k === S.prod ? 'selected' : ''}>${k} · ${p.name}</option>`).join('')}</select></span></label>
          <div class="spec full">${esc(P.spec)}</div>
          ${field('p', 'ราคาเข้า', S.p, P.usd ? 'USD' : P.unit === 'จุด' ? 'จุด' : 'บาท')}
          ${field('sl', 'Stop Loss', S.sl, P.usd ? 'USD' : P.unit === 'จุด' ? 'จุด' : 'บาท')}
          ${field('tp', 'เป้าหมาย (TP)', S.tp, P.usd ? 'USD' : P.unit === 'จุด' ? 'จุด' : 'บาท')}
          ${P.imPct ? field('imp', 'Initial Margin', S.imp, '% ของมูลค่า', 'ตามซีรีส์') : field('im', 'Initial Margin ต่อสัญญา', S.im, 'บาท', 'ค่าตัวอย่าง')}
          ${field('cap', 'เงินในบัญชี TFEX', S.cap, 'บาท')}
          ${field('risk', 'ยอมเสี่ยงต่อไม้', S.risk, '% ของเงิน')}
          ${P.usd ? field('fx', 'อัตราแลกเปลี่ยน', S.fx, 'บาท/USD') : ''}
        </div>
        <div class="note" style="margin-top:16px">ค่า Initial Margin และสเปคสัญญาในหน้านี้เป็นค่าตัวอย่าง ใช้จริงให้ใส่ค่าล่าสุดจาก TFEX หรือโบรกเกอร์</div></section>
      <section class="pnl res" id="out" aria-live="polite"></section></div>`;
    $('#side', box).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; S.side = b.dataset.s; const t = S.sl; S.sl = S.tp; S.tp = t; shell(); });
    $('#prod', box).addEventListener('change', e => { const p = PRODS[e.target.value]; Object.assign(S, { prod: e.target.value, p: p.p, sl: S.side === 'L' ? p.sl : 2 * p.p - p.sl, tp: S.side === 'L' ? p.tp : 2 * p.p - p.tp, im: p.im || S.im }); shell(); });
    draw();
  };
  const draw = () => {
    const P = PRODS[S.prod], L = S.side === 'L', p = n(S.p), sl = n(S.sl), tp = n(S.tp), cap = n(S.cap), r = n(S.risk) / 100, fx = P.usd ? n(S.fx) : 1, out = $('#out', box);
    if (!(p > 0 && sl > 0 && cap > 0 && r > 0 && fx > 0)) { out.innerHTML = '<div class="warn">ใส่ราคาเข้า Stop Loss เงินในบัญชี และ % เสี่ยงให้ครบ</div>'; return; }
    if (L ? sl >= p : sl <= p) { out.innerHTML = `<div class="warn">${L ? 'Long: Stop Loss ต้องต่ำกว่าราคาเข้า' : 'Short: Stop Loss ต้องสูงกว่าราคาเข้า'}</div>`; return; }
    const pt = P.mult * fx, riskC = Math.abs(p - sl) * pt, im = P.imPct ? p * P.mult * n(S.imp) / 100 : n(S.im);
    let c = Math.floor(cap * r / riskC + 1e-9); const cMax = im > 0 ? Math.floor(cap / im + 1e-9) : c, capped = c > cMax; if (capped) c = cMax;
    const margin = c * im, notional = c * p * pt, lev = margin ? notional / margin : 0, rr = tp ? Math.abs(tp - p) / Math.abs(p - sl) : NaN;
    const gain = tp && (L ? tp > p : tp < p) ? c * Math.abs(tp - p) * pt : NaN;
    out.innerHTML = `<div class="res-big"><span>เปิดได้</span><b>${nf0(c)} สัญญา</b><small>${L ? 'Long' : 'Short'} ${esc(S.prod)} · มาร์จิ้นที่ใช้ ${nf0(margin)} บาท (${nf(margin / cap * 100, 1)}% ของเงิน)</small></div>
      ${c <= 0 ? '<div class="warn">ความเสี่ยงต่อ 1 สัญญาเกินกว่าที่ตั้งไว้ ลองขยับ Stop Loss ให้ใกล้ขึ้นหรือเพิ่ม % เสี่ยง</div>' : ''}
      ${capped ? `<div class="warn">มาร์จิ้นไม่พอเปิดตามความเสี่ยงที่ตั้งไว้ จึงจำกัดที่ ${nf0(c)} สัญญา</div>` : ''}
      ${margin / cap > 0.5 ? '<div class="warn">ใช้มาร์จิ้นเกิน 50% ของเงินในบัญชี เสี่ยงโดนเรียกหลักประกันเพิ่ม (Margin Call)</div>' : ''}
      <div class="res-g">
        <div><span>ราคาขยับ 1 ${P.usd ? 'USD' : P.unit} ต่อสัญญา</span><b>${nf(pt, 0)} ฿</b></div>
        <div><span>เสี่ยงต่อ 1 สัญญา</span><b>${nf0(riskC)} ฿</b></div>
        <div><span>ขาดทุนถ้าโดน Stop Loss</span><b class="dn">−${nf0(c * riskC)} ฿</b></div>
        <div><span>กำไรถ้าถึง TP</span><b class="up">${Number.isFinite(gain) ? '+' + nf0(gain) + ' ฿' : '–'}</b></div>
        <div><span>มูลค่าสัญญารวม</span><b>${nf0(notional)} ฿</b></div>
        <div><span>เลเวอเรจ</span><b class="${lev > 10 ? 'dn' : ''}">${nf(lev, 1)} เท่า</b></div>
      </div>
      <div class="res-g"><div><span>Risk : Reward</span><b class="${rr >= 2 ? 'up' : rr >= 1.5 ? 'gold' : 'dn'}">${Number.isFinite(rr) ? '1 : ' + nf(rr, 2) : '–'}</b></div>
        <div><span>มาร์จิ้นต่อสัญญา</span><b>${nf0(im)} ฿</b></div></div>`;
  };
  bind(box, S, draw);
  shell();
}

/* ---------- 4. gold converter ---------- */
// Thai gold bar 96.5%: 1 baht-weight = 15.244 g; 1 troy oz = 31.1035 g
const K = 15.244 * 0.965 / 31.1035;
function gold(box) {
  const S = V.gold;
  box.innerHTML = `<div class="side">
    <section class="pnl"><div class="pnl-h"><h2>Spot → ราคาทองไทย</h2></div>
      <div class="form">${field('spot', 'ราคาทองคำ Spot', S.spot, 'USD/oz')}${field('fx', 'อัตราแลกเปลี่ยน', S.fx, 'บาท/USD')}
        ${field('prem', 'ส่วนต่าง (Premium)', S.prem, 'USD/oz', 'ไม่ใส่ก็ได้')}${field('thai', 'หรือใส่ราคาทองแท่งไทย', S.thai, 'บาท', 'เพื่อหา Spot ที่สอดคล้อง')}</div>
      <div class="note tip" style="margin-top:16px">สูตร: ราคาทองแท่ง 96.5% ต่อบาททองคำ ≈ (Spot + Premium) × ค่าเงินบาท × 15.244 × 0.965 ÷ 31.1035 (≈ × ${nf(K, 4)}) ราคาประกาศจริงของสมาคมค้าทองคำปัดทีละ 50 บาทและมีส่วนต่างซื้อ-ขาย</div></section>
    <section class="pnl res" id="out" aria-live="polite"></section></div>`;
  const draw = () => {
    const sp = n(S.spot), fx = n(S.fx), pr = n(S.prem) || 0, th = n(S.thai), out = $('#out', box);
    if (!(sp > 0 && fx > 0)) { out.innerHTML = '<div class="warn">ใส่ราคา Spot และอัตราแลกเปลี่ยน</div>'; return; }
    const bar = (sp + pr) * fx * K, per1 = fx * K;
    out.innerHTML = `<div class="res-big"><span>ทองคำแท่ง 96.5% ประมาณ</span><b>${nf0(Math.round(bar / 50) * 50)} ฿</b><small>ต่อบาททองคำ (ก่อนปัด ${nf(bar, 0)} บาท) · กรัมละ ${nf(bar / 15.244, 0)} บาท</small></div>
      <div class="res-g"><div><span>Spot ขยับ $1</span><b>${nf(per1, 1)} ฿</b></div><div><span>ค่าเงินบาทขยับ 0.10</span><b>${nf((sp + pr) * 0.1 * K, 0)} ฿</b></div></div>
      ${th > 0 ? `<div class="ok">ราคาทองแท่ง ${nf0(th)} บาท สอดคล้องกับ Spot ประมาณ <b class="num">$${nf(th / (fx * K) - pr, 2)}</b> ต่อออนซ์</div>` : ''}
      <div><div class="src" style="margin-bottom:6px">ถ้า Spot ขยับ (ค่าเงินเท่าเดิม)</div>
        <div class="rr" style="grid-template-columns:repeat(4,1fr)">${[-50, -20, 20, 50].map(d => `<div>${d > 0 ? '+' : '−'}$${Math.abs(d)}<b class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${nf0(Math.abs(d) * per1)} ฿</b>${nf0(Math.round((sp + pr + d) * fx * K / 50) * 50)}</div>`).join('')}</div></div>`;
  };
  bind(box, S, draw); draw();
}

/* ---------- DCA & compound growth ---------- */
function dca(box) {
  const S = V.dca;
  box.innerHTML = `<div class="side">
    <section class="pnl"><div class="pnl-h"><h2>แผนลงทุนสม่ำเสมอ</h2></div><div class="form">
      ${field('start', 'เงินก้อนแรก', S.start, 'บาท')}${field('monthly', 'ลงทุนเพิ่มทุกเดือน', S.monthly, 'บาท')}
      ${field('years', 'ระยะเวลา', S.years, 'ปี')}${field('r', 'ผลตอบแทนคาดหวัง', S.r, '% ต่อปี', 'หุ้นระยะยาว 6–8% · ตราสารหนี้ 2–3%')}
      ${field('step', 'เพิ่มเงินลงทุนทุกปี', S.step, '% ต่อปี', 'เช่น ตามเงินเดือนที่ขึ้น')}${field('goal', 'เป้าหมาย', S.goal, 'บาท')}</div>
      <div class="note tip" style="margin-top:14px">ผลตอบแทนจริงไม่คงที่ทุกปี ตัวเลขนี้ใช้ดูภาพรวมของพลังดอกเบี้ยทบต้น</div></section>
    <div class="stack"><section class="pnl res" id="dres"></section></div></div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>มูลค่าพอร์ตรายปี</h2></div><div class="dca-bars" id="dbars"></div>
      <div class="legend" style="margin-top:8px"><span><i style="background:#3d7dff"></i>เงินที่ลงไป</span><span><i style="background:#ffad1f"></i>ผลตอบแทนทบต้น</span></div></section>`;
  const draw = () => {
    const start = n(S.start) || 0, mo = n(S.monthly) || 0, yrs = Math.min(60, Math.max(1, Math.round(n(S.years) || 1))), r = (n(S.r) || 0) / 100 / 12, stp = (n(S.step) || 0) / 100, goal = n(S.goal) || 0;
    let v = start, paid = start, m = mo, hit = null; const rows = [];
    for (let y = 1; y <= yrs; y++) { for (let k = 0; k < 12; k++) { v = v * (1 + r) + m; paid += m; } rows.push({ y, v, paid }); if (!hit && goal && v >= goal) hit = y; m *= 1 + stp; }
    const last = rows.at(-1), mx = Math.max(...rows.map(x => x.v));
    $('#dres', box).innerHTML = `<div class="res-big"><span>มูลค่าเมื่อครบ ${yrs} ปี</span><b>${nf0(last.v)} บาท</b><small>ลงเงินรวม ${nf0(last.paid)} · ผลตอบแทน ${nf0(last.v - last.paid)} บาท</small></div>
      <div class="res-g"><div><span>เงินงอกเงย</span><b>${nf(last.v / last.paid, 2)} เท่า</b></div><div><span>สัดส่วนจากผลตอบแทน</span><b>${nf((1 - last.paid / last.v) * 100, 0)}%</b></div>
        <div><span>ถึงเป้าหมายในปีที่</span><b>${hit ? hit : 'ยังไม่ถึง'}</b></div><div><span>${hit ? 'เป้าหมาย' : 'ต้องลงเพิ่ม/เดือน'}</span><b>${hit ? nf0(goal) : nf0(Math.max(0, (goal - last.v) * r / (Math.pow(1 + r, yrs * 12) - 1 || 1)))}</b></div></div>
      ${hit ? `<div class="ok">ถึงเป้าหมาย ${nf0(goal)} บาท ในปีที่ ${hit}</div>` : goal ? `<div class="warn">ยังขาดอีก ${nf0(goal - last.v)} บาท เมื่อครบ ${yrs} ปี</div>` : ''}`;
    $('#dbars', box).innerHTML = rows.map(x => `<div title="ปีที่ ${x.y}: ${nf0(x.v)} บาท"><i class="g" style="height:${((x.v - x.paid) / mx * 100).toFixed(1)}%"></i><i class="p" style="height:${(x.paid / mx * 100).toFixed(1)}%;border-radius:0"></i></div>`).join('');
  };
  draw(); bind(box, S, draw);
}
