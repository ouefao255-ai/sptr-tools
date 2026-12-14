// Portfolio X-Ray (funds or Thai stocks: backtest, risk, correlation, stress test) and Wealth Planner (risk quiz, Monte Carlo retirement, goals, Investment City)
import { $, $$, esc, nf, nf0, pct, tone, num, rng, gauss, hashQuery } from '../util.js';
import { ic } from '../icons.js';
import { funds, fundBy, FCATS, factors } from '../demo.js';
import { history, universe, bySym } from '../data.js';
import { lineSVG, legend, hbars, palette } from '../chart.js';
import { pageHead, subnav, seg, onSeg, demo, heatColor } from '../ui.js';

const VIEWS = [['', 'Portfolio X-Ray', 'xray', true], ['plan', 'Wealth Planner', 'city', true]];
const cur = a => a[0] === 'plan' ? 'plan' : '';
export const title = a => VIEWS.find(v => v[0] === cur(a))[1];
export const member = true;
export const lockName = a => VIEWS.find(v => v[0] === cur(a))[1];

export function render(el, args) {
  const v = cur(args);
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: v ? 'Wealth Planner · Investment City' : 'Portfolio X-Ray · Backtest · Stress Test', title: v ? 'วางแผนความมั่งคั่ง' : 'Portfolio X-Ray',
      desc: v ? 'ประเมินความเสี่ยงที่รับได้ จำลองเส้นทางพอร์ต 500 แบบจนถึงวันเกษียณ ตั้งเป้าหมาย และดูพอร์ตเป็นเมืองการลงทุน' : 'จัดพอร์ตจากกองทุนหรือหุ้น แล้วดูผลย้อนหลัง ความผันผวน Drawdown ความสัมพันธ์ระหว่างสินทรัพย์ และผลกระทบถ้าเกิดเหตุการณ์แรง' })}
    ${subnav('#/portfolio', VIEWS, v)}<div id="v"></div></div>`;
  return (v ? planner : xray)($('#v', el));
}

/* ---------- X-Ray ---------- */
const firstOf = cat => funds().find(f => f.cat === cat)?.code;
const xst = { src: 'fund', rows: null, srows: [['PTT', 20], ['KBANK', 20], ['ADVANC', 20], ['CPALL', 20], ['DELTA', 20]] };
const SCEN = [
  ['ตลาดหุ้นโลกร่วงแรง', 'คล้ายช่วงโควิด ปี 2563', { thEq: -28, glEq: -30, tech: -28, china: -20, bond: 3, gold: 4, cash: 0 }],
  ['ดอกเบี้ยโลกขึ้นแรง', 'คล้ายปี 2565', { thEq: -8, glEq: -18, tech: -30, china: -15, bond: -10, gold: -2, cash: 0.5 }],
  ['เงินเฟ้อพุ่ง น้ำมันแพง', 'ต้นทุนบริษัทสูงขึ้น', { thEq: -6, glEq: -10, tech: -14, china: -8, bond: -6, gold: 12, cash: 0.5 }],
  ['เศรษฐกิจจีนชะลอแรง', 'กระทบการส่งออกและท่องเที่ยว', { thEq: -12, glEq: -8, tech: -10, china: -35, bond: 2, gold: 6, cash: 0 }],
  ['ตลาดกระทิงฟื้นแรง', 'ความเสี่ยงลดลงพร้อมกัน', { thEq: 18, glEq: 22, tech: 35, china: 25, bond: 1, gold: -5, cash: 0 }],
];
function xray(box) {
  if (!xst.rows) xst.rows = [[firstOf('thEq'), 25], [firstOf('glEq'), 25], [firstOf('tech'), 10], [firstOf('bond'), 30], [firstOf('gold'), 10]];
  const hq = hashQuery(); if (hq.add && fundBy(hq.add) && !xst.rows.some(r => r[0] === hq.add)) { xst.src = 'fund'; xst.rows.push([hq.add, 10]); history_replace(); }
  box.innerHTML = `<div class="side sl" style="--sl:380px">
    <section class="pnl"><div class="pnl-h"><h2>พอร์ตของคุณ</h2>${seg('xs', [['fund', 'กองทุน'], ['stock', 'หุ้นไทย']], xst.src)}</div>
      <div class="pf-rows" id="xr"></div><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-s" id="xadd">${ic('plus', 14)} เพิ่มรายการ</button><button class="btn btn-s" id="xeq">แบ่งเท่ากัน</button><span class="grow"></span><span class="pill" id="xsum"></span></div>
      <div class="mini-note" id="xnote"></div></section>
    <div class="stack" id="xo"></div></div>`;
  const opts = () => xst.src === 'fund' ? funds().map(f => [f.code, `${f.code} · ${f.catName}`]) : universe().filter(s => s.mk === 'TH').map(s => [s.sym, `${s.sym} · ${s.name}`]);
  const rows = () => xst.src === 'fund' ? xst.rows : xst.srows;
  const drawRows = () => {
    $('#xr', box).innerHTML = rows().map(([k, w], i) => `<div class="pf-row"><span class="in"><select data-i="${i}" data-f="k">${opts().map(([v, t]) => `<option value="${v}" ${v === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></span>
      <span class="in"><input data-i="${i}" data-f="w" inputmode="decimal" value="${w}"><em>%</em></span><button class="ibtn" data-del="${i}" aria-label="ลบ">${ic('x', 16)}</button></div>`).join('');
    const sum = rows().reduce((a, r) => a + r[1], 0);
    $('#xsum', box).innerHTML = `รวม <b class="${Math.abs(sum - 100) < 0.01 ? 'up' : 'dn'}" style="margin-left:4px">${nf(sum, 0)}%</b>`;
    $('#xnote', box).textContent = Math.abs(sum - 100) < 0.01 ? '' : 'น้ำหนักรวมไม่ถึง 100% ระบบจะปรับสัดส่วนให้อัตโนมัติตอนคำนวณ';
  };
  const out = () => {
    const R = rows().filter(r => r[1] > 0), sum = R.reduce((a, r) => a + r[1], 0) || 1, W = R.map(r => r[1] / sum);
    let rets, per, lab, names, bench, betas;
    if (xst.src === 'fund') {
      const F = R.map(r => fundBy(r[0])); names = F.map(f => f.code); rets = F.map(f => f.rets); per = 12; lab = 'รายเดือน 5 ปี';
      bench = fundBy(firstOf('thEq')).rets; betas = F.map(f => f.w);
    } else {
      names = R.map(r => r[0]); per = 252; lab = 'รายวัน 1 ปี';
      rets = names.map(s => { const c = history(s).map(b => b.c); return c.slice(1).map((v, i) => v / c[i] - 1); });
      const all = universe().filter(s => s.mk === 'TH').map(s => { const c = history(s.sym).map(b => b.c); return c.slice(1).map((v, i) => v / c[i] - 1); });
      bench = all[0].map((_, t) => all.reduce((a, r) => a + r[t], 0) / all.length);
      betas = rets.map(r => { const mb = mean(bench), mr = mean(r); let cv = 0, vb = 0; r.forEach((x, t) => { cv += (x - mr) * (bench[t] - mb); vb += (bench[t] - mb) ** 2; }); return { thEq: cv / vb }; });
    }
    const n = Math.min(...rets.map(r => r.length)), pr = Array.from({ length: n }, (_, t) => W.reduce((a, w, i) => a + w * rets[i][rets[i].length - n + t], 0));
    const b = bench.slice(-n), eq = [100], be = [100]; pr.forEach((r, t) => { eq.push(eq.at(-1) * (1 + r)); be.push(be.at(-1) * (1 + b[t])); });
    const annR = (Math.pow(eq.at(-1) / 100, per / n) - 1) * 100, vol = sdev(pr) * Math.sqrt(per) * 100, sharpe = (annR - 1.6) / (vol || 1);
    let pk = 100, mdd = 0; eq.forEach(v => { pk = Math.max(pk, v); mdd = Math.min(mdd, v / pk - 1); });
    const worst = Math.min(...pr) * 100;
    // correlation + risk contribution
    const cor = rets.map(a => rets.map(c => corr(a.slice(-n), c.slice(-n))));
    const sds = rets.map(r => sdev(r.slice(-n))), pv = sdev(pr) ** 2;
    const rc = W.map((w, i) => w * W.reduce((a, wj, j) => a + wj * cor[i][j] * sds[i] * sds[j], 0) / pv * 100);
    const stress = SCEN.map(([t, d, sh]) => ({ t, d, v: W.reduce((a, w, i) => a + w * Object.entries(betas[i]).reduce((x, [f, bb]) => x + bb * (sh[f] || 0), 0), 0) }));
    const ser = [{ name: 'พอร์ตของคุณ', vals: eq, color: '#ffad1f', w: 2.5 }, { name: xst.src === 'fund' ? 'กองทุนหุ้นไทย 100%' : 'หุ้นไทยทุกตัวเท่ากัน', vals: be, color: '#7f93b3', dash: true }];
    $('#xo', box).innerHTML = `<div class="kpis"><div class="kpi"><span>ผลตอบแทนต่อปี</span><b class="${tone(annR)}">${pct(annR, 1)}</b><small>${lab}</small></div>
        <div class="kpi"><span>ความผันผวนต่อปี</span><b>${nf(vol, 1)}%</b><small>Sharpe ${nf(sharpe, 2)}</small></div>
        <div class="kpi"><span>Max Drawdown</span><b class="dn">${pct(mdd * 100, 1)}</b><small>ต้องกำไร ${nf(-mdd / (1 + mdd) * 100, 0)}% เพื่อกลับทุน</small></div>
        <div class="kpi"><span>${xst.src === 'fund' ? 'เดือน' : 'วัน'}ที่แย่ที่สุด</span><b class="dn">${pct(worst, 1)}</b><small>${R.length} รายการ</small></div></div>
      <section class="pnl"><div class="pnl-h"><h2>ผลย้อนหลัง (เริ่ม 100)</h2>${demo('ข้อมูลจำลอง')}</div>${lineSVG(ser, { base: 100 })}${legend(ser)}</section>
      <div class="g2"><section class="pnl"><div class="pnl-h"><h3>Correlation</h3><span class="src">ใกล้ 1 = ขึ้นลงพร้อมกัน</span></div><div class="tbl-w"><table class="corr"><thead><tr><th></th>${names.map(x => `<th>${esc(x.slice(0, 9))}</th>`).join('')}</tr></thead><tbody>
          ${cor.map((row, i) => `<tr><th style="text-align:left">${esc(names[i].slice(0, 9))}</th>${row.map(v => `<td style="background:${v >= 0 ? `rgba(255,93,108,${(0.15 + v * 0.75).toFixed(2)})` : `rgba(34,201,143,${(0.15 - v * 0.75).toFixed(2)})`}">${nf(v, 2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
        <section class="pnl"><div class="pnl-h"><h3>ที่มาของความเสี่ยง</h3><span class="src">% ของความผันผวนพอร์ต</span></div>${hbars(names.map((x, i) => ({ label: `${x} (${nf(W[i] * 100, 0)}%)`, v: rc[i] })), { fmt: v => nf(v, 0) + '%' })}
          <div class="mini-note">รายการที่ความเสี่ยงสูงกว่าน้ำหนักมาก คือตัวที่ทำให้พอร์ตเหวี่ยง</div></section></div>
      <section class="pnl"><div class="pnl-h"><h2>Stress Test</h2><span class="src">สมมติฐานแรงกระแทกต่อสินทรัพย์ ไม่ใช่ตัวเลขในอดีตจริง</span></div><div class="scen">${stress.map(s => `<div class="scen-i"><span><b>${s.t}</b><small>${s.d}</small></span><b class="${tone(s.v)}">${pct(s.v, 1)}</b></div>`).join('')}</div>
        <div class="mini-note">${xst.src === 'stock' ? 'หุ้นแต่ละตัวใช้ค่า Beta เทียบตลาดคูณกับแรงกระแทกของหุ้นไทย' : 'กองทุนใช้สัดส่วนสินทรัพย์ที่ลงทุนคูณกับแรงกระแทกของแต่ละสินทรัพย์'}</div></section>`;
  };
  const all = () => { drawRows(); out(); };
  all();
  onSeg(box, 'xs', v => { xst.src = v; all(); });
  $('#xr', box).addEventListener('change', e => { const t = e.target, i = +t.dataset.i; if (Number.isNaN(i)) return; const r = rows()[i]; if (t.dataset.f === 'k') r[0] = t.value; else { const v = num(t.value); r[1] = Number.isFinite(v) ? Math.max(0, v) : 0; } all(); });
  $('#xr', box).addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b || rows().length < 2) return; rows().splice(+b.dataset.del, 1); all(); });
  $('#xadd', box).addEventListener('click', () => { const used = rows().map(r => r[0]), nx = opts().find(([v]) => !used.includes(v)); if (nx && rows().length < 10) { rows().push([nx[0], 10]); all(); } });
  $('#xeq', box).addEventListener('click', () => { const w = +(100 / rows().length).toFixed(2); rows().forEach(r => r[1] = w); all(); });
}
function history_replace() { try { window.history.replaceState(null, '', location.href.split('?')[0]); } catch (e) {} }
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
function corr(a, b) { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; a.forEach((x, i) => { s += (x - ma) * (b[i] - mb); sa += (x - ma) ** 2; sb += (b[i] - mb) ** 2; }); return s / Math.sqrt(sa * sb || 1); }

/* ---------- Wealth Planner ---------- */
const QUIZ = [
  ['ระยะเวลาที่ตั้งใจลงทุน', [['น้อยกว่า 2 ปี', 1], ['2–5 ปี', 2], ['5–10 ปี', 3], ['มากกว่า 10 ปี', 4]]],
  ['ถ้าพอร์ตลดลง 20% ภายใน 3 เดือน คุณจะ', [['ขายทั้งหมด', 1], ['ขายบางส่วน', 2], ['ถือรอ', 3], ['ซื้อเพิ่ม', 4]]],
  ['ประสบการณ์ลงทุน', [['ไม่เคย', 1], ['เงินฝาก/กองทุนตราสารหนี้', 2], ['หุ้นหรือกองทุนหุ้น', 3], ['อนุพันธ์/หุ้นต่างประเทศ', 4]]],
  ['เงินลงทุนนี้คิดเป็นสัดส่วนของทรัพย์สิน', [['มากกว่า 75%', 1], ['50–75%', 2], ['25–50%', 3], ['น้อยกว่า 25%', 4]]],
  ['เป้าหมายหลัก', [['รักษาเงินต้น', 1], ['รายได้สม่ำเสมอ', 2], ['เติบโตปานกลาง', 3], ['เติบโตสูงสุด', 4]]],
];
const PROFILES = [
  [8, 'รับความเสี่ยงต่ำ', { cash: 20, bond: 60, thEq: 8, glEq: 7, gold: 5 }],
  [12, 'ค่อนข้างต่ำ', { cash: 10, bond: 50, thEq: 15, glEq: 17, gold: 8 }],
  [15, 'ปานกลาง', { cash: 5, bond: 35, thEq: 22, glEq: 28, gold: 10 }],
  [18, 'ค่อนข้างสูง', { cash: 5, bond: 20, thEq: 27, glEq: 38, gold: 10 }],
  [99, 'รับความเสี่ยงสูง', { cash: 0, bond: 10, thEq: 30, glEq: 50, gold: 10 }],
];
const ACL = { cash: ['เงินฝาก/ตลาดเงิน', '#9aa8bf'], bond: ['ตราสารหนี้', '#22c98f'], thEq: ['หุ้นไทย', '#3d7dff'], glEq: ['หุ้นโลก', '#5ad1e6'], gold: ['ทองคำ', '#ffad1f'] };
const wst = { ans: [3, 3, 3, 3, 3], age: 35, ret: 60, life: 85, save: 500000, monthly: 15000, exp: 40000, infl: 2.5 };
const GK = 'sptr-tools-goals';
const loadGoals = () => { try { return JSON.parse(localStorage.getItem(GK)) || [{ n: 'ดาวน์บ้าน', a: 1500000, y: 5 }, { n: 'การศึกษาลูก', a: 2000000, y: 15 }]; } catch (e) { return []; } };
const saveGoals = g => { try { localStorage.setItem(GK, JSON.stringify(g)); } catch (e) {} };
function profile() { const s = wst.ans.reduce((a, b) => a + b, 0); return PROFILES.find(p => s <= p[0]); }
function expected(al) {
  const F = factors(), m = k => mean(F[k === 'cash' ? 'cash' : k]) , v = k => sdev(F[k === 'cash' ? 'cash' : k]);
  const mu = Object.entries(al).reduce((a, [k, w]) => a + w / 100 * (Math.pow(1 + m(k), 12) - 1), 0);
  const vol = Math.sqrt(Object.entries(al).reduce((a, [k, w]) => a + (w / 100 * v(k) * Math.sqrt(12)) ** 2, 0) + 0.25 * (al.thEq / 100 * v('thEq') * Math.sqrt(12)) * (al.glEq / 100 * v('glEq') * Math.sqrt(12)) * 2);
  return { mu: Math.max(0.01, mu), vol };
}
function planner(box) {
  box.innerHTML = `<div class="g2"><section class="pnl"><div class="pnl-h"><h2>1. ประเมินความเสี่ยงที่รับได้</h2></div><form class="quiz" id="wq">${QUIZ.map(([q, opts], i) => `<fieldset><legend>${q}</legend>${opts.map(([t, s]) =>
      `<label><input type="radio" name="q${i}" value="${s}" ${wst.ans[i] === s ? 'checked' : ''}> ${t}</label>`).join('')}</fieldset>`).join('')}</form></section>
    <section class="pnl"><div class="pnl-h"><h2>2. Investment City</h2><span class="src">ตึกสูงตามสัดส่วนที่แนะนำ</span></div><div id="wcity"></div><div id="wprof" style="margin-top:12px"></div></section></div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>3. แผนเกษียณ</h2>${demo('จำลอง 500 เส้นทาง')}</div>
      <div class="g4">${[['age', 'อายุปัจจุบัน', 'ปี'], ['ret', 'อายุเกษียณ', 'ปี'], ['life', 'วางแผนถึงอายุ', 'ปี'], ['save', 'เงินลงทุนตอนนี้', 'บาท'], ['monthly', 'ลงทุนเพิ่มต่อเดือน', 'บาท'], ['exp', 'ค่าใช้จ่ายหลังเกษียณ/เดือน', 'บาท (ค่าเงินวันนี้)'], ['infl', 'เงินเฟ้อ', '% ต่อปี']]
        .map(([k, t, u]) => `<label class="fld"><span>${t}</span><span class="in"><input data-k="${k}" inputmode="decimal" value="${k === 'save' || k === 'monthly' || k === 'exp' ? nf0(wst[k]) : wst[k]}"><em>${u}</em></span></label>`).join('')}
        <div class="fld"><span>ผลตอบแทนที่ใช้</span><b id="wmu" style="font:700 18px var(--font-num);padding-top:10px"></b></div></div>
      <div class="kpis" id="wk" style="margin-top:16px"></div><div style="margin-top:14px" id="wc"></div><div id="wl"></div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>4. เป้าหมายอื่น</h2><span class="src">บันทึกในเบราว์เซอร์นี้</span></div><div class="stack" id="wg" style="gap:10px"></div>
      <form id="wgf" class="g4" style="margin-top:14px"><label class="fld"><span>ชื่อเป้าหมาย</span><span class="in"><input name="n" placeholder="เช่น เที่ยวญี่ปุ่น" required></span></label>
        <label class="fld"><span>จำนวนเงิน</span><span class="in"><input name="a" inputmode="decimal" placeholder="300,000" required><em>บาท</em></span></label>
        <label class="fld"><span>อีกกี่ปี</span><span class="in"><input name="y" inputmode="numeric" placeholder="3" required><em>ปี</em></span></label>
        <div class="fld"><span>&nbsp;</span><button class="btn btn-g" type="submit">${ic('plus', 16)} เพิ่มเป้าหมาย</button></div></form></section>`;
  const draw = () => {
    const [, name, al] = profile(), E = expected(al);
    $('#wcity', box).innerHTML = city(al);
    $('#wprof', box).innerHTML = `<div class="res-big"><span>ระดับความเสี่ยงของคุณ</span><b>${name}</b><small>ผลตอบแทนคาดหวังประมาณ ${pct(E.mu * 100, 1)} ต่อปี · ผันผวนประมาณ ${nf(E.vol * 100, 1)}%</small></div>
      <div class="alloc">${Object.entries(al).filter(([, w]) => w).map(([k, w]) => `<i style="flex:${w};background:${ACL[k][1]}"></i>`).join('')}</div>
      <div class="legend">${Object.entries(al).filter(([, w]) => w).map(([k, w]) => `<span><i style="background:${ACL[k][1]}"></i>${ACL[k][0]} ${w}%</span>`).join('')}</div>`;
    $('#wmu', box).textContent = pct(E.mu * 100, 1) + ' ต่อปี';
    // Monte Carlo, yearly steps
    const yrsA = Math.max(1, wst.ret - wst.age), yrsB = Math.max(1, wst.life - wst.ret), r = rng('wealth' + wst.age + wst.ret), paths = [];
    let ok = 0;
    for (let p = 0; p < 500; p++) {
      let w = wst.save; const path = [w];
      for (let y = 0; y < yrsA; y++) { w = w * (1 + E.mu + E.vol * gauss(r)) + wst.monthly * 12; path.push(Math.max(0, w)); }
      let ww = w, expY = wst.exp * 12 * Math.pow(1 + wst.infl / 100, yrsA), alive = true;
      for (let y = 0; y < yrsB; y++) { ww = ww * (1 + Math.min(E.mu, 0.045) + E.vol * 0.6 * gauss(r)) - expY; expY *= 1 + wst.infl / 100; if (ww < 0) { alive = false; break; } }
      if (alive) ok++; paths.push(path);
    }
    const pctl = q => paths[0].map((_, i) => { const a = paths.map(p => p[i]).sort((x, y) => x - y); return a[Math.floor(q * (a.length - 1))]; });
    const p10 = pctl(0.1), p50 = pctl(0.5), p90 = pctl(0.9);
    // money needed at retirement: present value of inflating expenses with a conservative real return
    const real = (1 + Math.min(E.mu, 0.045)) / (1 + wst.infl / 100) - 1, exp0 = wst.exp * 12 * Math.pow(1 + wst.infl / 100, yrsA);
    const need = real > 0.0001 ? exp0 * (1 - Math.pow(1 + real, -yrsB)) / real : exp0 * yrsB;
    const succ = ok / 5;
    $('#wk', box).innerHTML = `<div class="kpi"><span>เงินที่ต้องมีวันเกษียณ</span><b>${nf(need / 1e6, 2)} ล้าน</b><small>ใช้ได้ ${yrsB} ปี</small></div>
      <div class="kpi"><span>คาดว่าจะมี (กลาง)</span><b>${nf(p50.at(-1) / 1e6, 2)} ล้าน</b><small>แย่ ${nf(p10.at(-1) / 1e6, 1)} · ดี ${nf(p90.at(-1) / 1e6, 1)} ล้าน</small></div>
      <div class="kpi"><span>โอกาสเงินพอใช้ถึงอายุ ${wst.life}</span><b style="color:${succ >= 80 ? 'var(--up)' : succ >= 60 ? 'var(--warn)' : 'var(--dn)'}">${nf(succ, 0)}%</b><small>จาก 500 เส้นทาง</small></div>
      <div class="kpi"><span>${p50.at(-1) >= need ? 'เกินเป้า (กลาง)' : 'ควรลงทุนเพิ่ม/เดือน'}</span><b>${p50.at(-1) >= need ? nf(p50.at(-1) / need * 100 - 100, 0) + '%' : nf0(extra(need, E.mu, yrsA, p50.at(-1)))}</b><small>${p50.at(-1) >= need ? 'ของเงินที่ต้องมี' : 'บาท เพื่อให้กรณีกลางถึงเป้า'}</small></div>`;
    const ser = [{ name: 'กรณีดี (P90)', vals: p90, color: '#22c98f' }, { name: 'กรณีกลาง (P50)', vals: p50, color: '#ffad1f', w: 2.5 }, { name: 'กรณีแย่ (P10)', vals: p10, color: '#ff5d6c' }, { name: 'เงินที่ต้องมี', vals: p50.map(() => need), color: '#7f93b3', dash: true }];
    $('#wc', box).innerHTML = lineSVG(ser, { fmt: v => nf(v / 1e6, 1) + 'M', xLabels: [[0, 'อายุ ' + wst.age], [yrsA, 'อายุ ' + wst.ret]] });
    $('#wl', box).innerHTML = legend(ser);
    goals(E.mu);
  };
  const goals = mu => {
    const G = loadGoals(), i = mu / 12;
    $('#wg', box).innerHTML = G.map((g, k) => { const n = g.y * 12, pm = i > 0 ? g.a * i / (Math.pow(1 + i, n) - 1) : g.a / n;
      return `<div class="goal-i"><span><b>${esc(g.n)}</b> <small class="muted">${nf0(g.a)} บาท ใน ${g.y} ปี</small></span><span style="display:flex;gap:8px;align-items:center"><b class="num">${nf0(pm)} บาท/เดือน</b><button class="ibtn" data-gdel="${k}" aria-label="ลบเป้าหมาย">${ic('trash', 15)}</button></span>
        <div class="bar"><i style="width:${Math.min(100, (pm * n) / g.a * 100).toFixed(0)}%"></i></div><small class="muted" style="grid-column:1/-1">เงินต้น ${nf0(pm * n)} + ผลตอบแทนคาด ${nf0(g.a - pm * n)} บาท</small></div>`; }).join('') || '<div class="empty-s">ยังไม่มีเป้าหมาย</div>';
  };
  draw();
  $('#wq', box).addEventListener('change', e => { const m = e.target.name?.match(/^q(\d)$/); if (m) { wst.ans[+m[1]] = +e.target.value; draw(); } });
  box.addEventListener('change', e => { const k = e.target.dataset?.k; if (!k) return; const v = num(e.target.value); if (Number.isFinite(v) && v >= 0) wst[k] = v; if (wst.ret <= wst.age) wst.ret = wst.age + 1; if (wst.life <= wst.ret) wst.life = wst.ret + 1; draw(); });
  $('#wgf', box).addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target), a = num(f.get('a')), y = num(f.get('y'));
    if (!(a > 0 && y > 0)) return; saveGoals([...loadGoals(), { n: String(f.get('n')).slice(0, 40), a, y: Math.round(y) }].slice(-8)); e.target.reset(); draw(); });
  box.addEventListener('click', e => { const b = e.target.closest('[data-gdel]'); if (!b) return; const G = loadGoals(); G.splice(+b.dataset.gdel, 1); saveGoals(G); draw(); });
}
const extra = (need, mu, yrs, have) => { const i = mu / 12, n = yrs * 12, gap = need - have; return gap <= 0 ? 0 : gap * i / (Math.pow(1 + i, n) - 1); };

// isometric "Investment City": one tower per asset class, height by weight
function city(al) {
  const W = 640, H = 300, items = Object.entries(al).filter(([, w]) => w > 0), base = H - 40;
  let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="เมืองการลงทุน"><defs>${items.map(([k]) => `<linearGradient id="t_${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ACL[k][1]}"/><stop offset="1" stop-color="${ACL[k][1]}" stop-opacity=".55"/></linearGradient>`).join('')}</defs>`;
  g += `<path d="M20 ${base + 14} L${W / 2} ${base - 40} L${W - 20} ${base + 14} L${W / 2} ${base + 68}Z" fill="rgba(140,170,220,.08)" stroke="rgba(140,170,220,.2)"/>`;
  items.forEach(([k, w], i) => {
    const x = 90 + i * ((W - 180) / Math.max(1, items.length - 1)), y = base + (i % 2 ? 8 : -6), h = 30 + w * 3.4, bw = 34;
    g += `<path d="M${x - bw} ${y} L${x} ${y + 16} L${x} ${y + 16 - h} L${x - bw} ${y - h}Z" fill="url(#t_${k})" opacity=".85"/>`;
    g += `<path d="M${x} ${y + 16} L${x + bw} ${y} L${x + bw} ${y - h} L${x} ${y + 16 - h}Z" fill="${ACL[k][1]}" opacity=".5"/>`;
    g += `<path d="M${x - bw} ${y - h} L${x} ${y - h - 16 + 16} L${x + bw} ${y - h} L${x} ${y - h - 16}Z" fill="${ACL[k][1]}"/>`;
    for (let f = 14; f < h - 8; f += 12) g += `<path d="M${x - bw + 6} ${y - f} L${x - 6} ${y - f + 13}" stroke="rgba(255,240,200,.55)" stroke-width="2"/>`;
    g += `<text x="${x}" y="${y - h - 26}" text-anchor="middle">${ACL[k][0]} ${w}%</text>`;
  });
  return `<div class="city-w">${g}</svg></div>`;
}
