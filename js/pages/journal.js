// บันทึกเทรด (Trade Journal): every trade in R (risk units), honest stats, and a test of
// "full checklist vs not" so members see whether discipline actually pays in their own trades. Kept in this browser.
import { $, esc, nf, pct, num, tone, hashQuery } from '../util.js';
import { ic } from '../icons.js';
import { toast } from '../ui.js';
import { universe, INDICES } from '../data.js';

export const title = 'บันทึกเทรด';
const K = 'sptr-tools-journal';
const SETUPS = ['Breakout', 'ย่อในขาขึ้น', 'กลับตัว', 'แนวรับ/แนวต้าน', 'ตามข่าว', 'อื่นๆ'];
const MIN_N = 30;   // fewer closed trades than this: show the numbers but say they can't be trusted yet

let J = [];
const load = () => { try { J = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) { J = []; } };
const save = () => { try { localStorage.setItem(K, JSON.stringify(J)); } catch (e) {} };
const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

/* R multiple: how many "risks" the trade made or lost */
export function rOf(t) {
  if (!Number.isFinite(t.exit)) return null;
  const risk = t.side === 'L' ? t.entry - t.sl : t.sl - t.entry;
  if (!(risk > 0)) return null;
  return (t.side === 'L' ? t.exit - t.entry : t.entry - t.exit) / risk;
}
function group(rs) {
  const n = rs.length, w = rs.filter(r => r > 0), l = rs.filter(r => r <= 0);
  const gw = w.reduce((a, b) => a + b, 0), gl = -l.reduce((a, b) => a + b, 0);
  return { n, win: n ? w.length / n * 100 : null, avgW: w.length ? gw / w.length : null, avgL: l.length ? -gl / l.length : null,
    exp: n ? rs.reduce((a, b) => a + b, 0) / n : null, pf: gl > 0 ? gw / gl : w.length ? Infinity : null, tot: rs.reduce((a, b) => a + b, 0) };
}
export function stats(list) {
  const closed = list.filter(t => rOf(t) != null).sort((a, b) => a.d.localeCompare(b.d) || a.at - b.at), rs = closed.map(rOf);
  let eq = 0, peak = 0, dd = 0; const curve = [0];
  rs.forEach(r => { eq += r; curve.push(eq); peak = Math.max(peak, eq); dd = Math.min(dd, eq - peak); });
  const bySetup = SETUPS.map(s => [s, group(closed.filter(t => t.setup === s).map(rOf))]).filter(([, g]) => g.n);
  const full = group(closed.filter(t => t.chk >= 6).map(rOf)), part = group(closed.filter(t => !(t.chk >= 6)).map(rOf));
  return { all: group(rs), closed, open: list.filter(t => rOf(t) == null), curve, dd, bySetup, full, part };
}

const fR = v => v == null || !Number.isFinite(v) ? (v === Infinity ? '∞' : '–') : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), 2) + 'R';
function curveSvg(c) {
  if (c.length < 2) return '<div class="jr-empty">กราฟจะขึ้นเมื่อมีไม้ที่ปิดแล้ว</div>';
  const w = 600, h = 140, lo = Math.min(0, ...c), hi = Math.max(0, ...c), sp = hi - lo || 1;
  const x = i => i / (c.length - 1) * w, y = v => h - 8 - (v - lo) / sp * (h - 16);
  const pts = c.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="jr-curve" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="กราฟผลสะสมเป็น R">
    <line x1="0" x2="${w}" y1="${y(0)}" y2="${y(0)}" class="z"/><polygon points="0,${y(0)} ${pts} ${w},${y(0)}" class="a"/><polyline points="${pts}" class="l"/></svg>`;
}

function demoSeed() {
  const syms = ['PTT', 'AOT', 'CPALL', 'S50', 'XAU', 'KBANK', 'DELTA', 'ADVANC', 'SET50', 'GULF', 'BDMS', 'SCB'];
  const out = []; let s = 7;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 14; i++) {
    const side = r() < .7 ? 'L' : 'S', entry = +(20 + r() * 80).toFixed(2), risk = +(entry * (.015 + r() * .02)).toFixed(2), chk = r() < .55 ? 6 : 3 + Math.floor(r() * 3);
    const rr = chk >= 6 ? (r() < .55 ? 1.2 + r() * 1.6 : -1) : (r() < .4 ? 0.8 + r() * 1.4 : -1 - r() * .3);
    const exit = +(side === 'L' ? entry + rr * risk : entry - rr * risk).toFixed(2);
    const d = new Date(Date.now() - (30 - i * 2) * 864e5).toISOString().slice(0, 10);
    out.push({ id: 'demo' + i, at: i, d, sym: syms[i % syms.length], side, entry, sl: +(side === 'L' ? entry - risk : entry + risk).toFixed(2), tp: +(side === 'L' ? entry + risk * 2 : entry - risk * 2).toFixed(2), exit, qty: 1000, setup: SETUPS[i % 5], chk, note: 'ตัวอย่าง', demo: true });
  }
  return out;
}

export function render(el) {
  load();
  const q = hashQuery();
  const f = { d: today(), sym: (q.sym || '').toUpperCase(), side: q.side === 'S' ? 'S' : 'L', entry: q.p ? nf(num(q.p), 2).replace(/,/g, '') : '', sl: '', tp: '', exit: '', qty: '', setup: SETUPS[0], chk: q.chk ? +q.chk : 6, note: '' };

  el.innerHTML = `<div class="wrap page journal">
    <div class="page-h"><div><div class="eyebrow">Trade Journal</div><h1>บันทึกเทรด</h1>
      <p>จดทุกไม้เป็นหน่วย R (1R = เงินที่ยอมเสี่ยงต่อไม้) แล้วดูว่าวิธีไหนได้ผลจริงในมือคุณ ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น</p></div></div>
    <div id="kpis" class="jr-kpi"></div>
    <div class="side jr-grid">
      <div class="stack">
        <section class="pnl"><div class="pnl-h"><h2>ผลสะสม (R)</h2><span class="src" id="ddTxt"></span></div><div id="curve"></div></section>
        <section class="pnl"><div class="pnl-h"><h2>วินัยคุ้มไหม? ไม้ที่เช็กลิสต์ครบ vs ไม่ครบ</h2></div><div id="disc"></div></section>
        <section class="pnl"><div class="pnl-h"><h2>รายการเทรด</h2><div class="jr-io"><button class="chip" id="jrExp" type="button">${ic('dl', 14)} สำรอง JSON</button><label class="chip">${ic('plus', 14)} นำเข้า<input type="file" accept="application/json" id="jrImp" hidden></label><button class="chip" id="jrClr" type="button">${ic('trash', 14)} ล้าง</button></div></div><div id="list"></div></section>
      </div>
      <div class="stack">
        <section class="pnl"><div class="pnl-h"><h2>เพิ่มไม้ใหม่</h2></div>
          <form class="jr-f" id="jrF">
            <label class="fld"><span>วันที่</span><span class="in"><input type="date" name="d" value="${f.d}" required></span></label>
            <label class="fld"><span>สินทรัพย์</span><span class="in"><input name="sym" list="jrSyms" value="${esc(f.sym)}" placeholder="PTT, S50, XAU" required autocomplete="off"></span></label>
            <datalist id="jrSyms">${[...INDICES.map(i => i.id), ...universe().map(s => s.sym)].map(s => `<option value="${esc(s)}">`).join('')}</datalist>
            <div class="fld"><span>ฝั่ง</span><div class="seg" id="jrSide"><button type="button" data-v="L" class="${f.side === 'L' ? 'on long' : ''}">Long</button><button type="button" data-v="S" class="${f.side === 'S' ? 'on short' : ''}">Short</button></div></div>
            <label class="fld"><span>จุดเข้า</span><span class="in"><input name="entry" inputmode="decimal" value="${esc(f.entry)}" required></span></label>
            <label class="fld"><span>Stop Loss</span><span class="in"><input name="sl" inputmode="decimal" required></span></label>
            <label class="fld"><span>เป้าหมาย <small>ไม่บังคับ</small></span><span class="in"><input name="tp" inputmode="decimal"></span></label>
            <label class="fld"><span>ราคาออก <small>เว้นไว้ถ้ายังถือ</small></span><span class="in"><input name="exit" inputmode="decimal"></span></label>
            <label class="fld"><span>จำนวน <small>ไม่บังคับ</small></span><span class="in"><input name="qty" inputmode="decimal"></span></label>
            <label class="fld"><span>รูปแบบ</span><span class="in"><select name="setup">${SETUPS.map(s => `<option>${esc(s)}</option>`).join('')}</select></span></label>
            <label class="fld"><span>เช็กลิสต์ผ่าน <small>จากห้องเทรด</small></span><span class="in"><select name="chk">${[6, 5, 4, 3, 2, 1, 0].map(n => `<option value="${n}" ${n === f.chk ? 'selected' : ''}>${n}/6${n === 6 ? ' ครบ' : ''}</option>`).join('')}</select></span></label>
            <label class="fld wide"><span>บันทึก <small>ทำไมเข้า รู้สึกอย่างไร</small></span><span class="in"><input name="note" maxlength="140"></span></label>
            <p class="jr-r wide" id="jrR"></p>
            <button class="btn btn-g wide" type="submit">${ic('plus', 16)} บันทึกไม้นี้</button>
          </form>
        </section>
        <section class="pnl"><div class="pnl-h"><h2>แยกตามรูปแบบ</h2></div><div id="bySetup"></div></section>
        <a class="btn" href="#/desk">${ic('gauge', 16)} กลับห้องเทรดวันนี้</a>
      </div>
    </div>
  </div>`;

  let side = f.side;
  const F = $('#jrF');
  const rd = () => { const v = k => num(F.elements[k].value); const t = { side, entry: v('entry'), sl: v('sl'), exit: v('exit') };
    const risk = side === 'L' ? t.entry - t.sl : t.sl - t.entry, tp = v('tp');
    $('#jrR').innerHTML = !(risk > 0) ? (Number.isFinite(t.sl) && Number.isFinite(t.entry) ? `<span class="dn">Stop Loss ต้องอยู่${side === 'L' ? 'ต่ำกว่า' : 'สูงกว่า'}จุดเข้า</span>` : 'ใส่จุดเข้าและ Stop Loss แล้วจะเห็น 1R')
      : `1R = ${nf(risk, 2)} ต่อหน่วย${Number.isFinite(tp) ? ` · เป้าหมาย = ${fR((side === 'L' ? tp - t.entry : t.entry - tp) / risk)}` : ''}${Number.isFinite(t.exit) ? ` · ผลไม้นี้ <b class="${tone(rOf({ ...t }))}">${fR(rOf(t))}</b>` : ''}`; };
  F.addEventListener('input', rd);
  $('#jrSide').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; side = b.dataset.v; [...$('#jrSide').children].forEach(x => x.className = x.dataset.v === side ? 'on ' + (side === 'L' ? 'long' : 'short') : ''); rd(); });
  F.addEventListener('submit', e => {
    e.preventDefault();
    const v = k => num(F.elements[k].value);
    const t = { id: Math.random().toString(36).slice(2, 9), at: Date.now(), d: F.elements.d.value, sym: F.elements.sym.value.trim().toUpperCase(), side, entry: v('entry'), sl: v('sl'), tp: v('tp'), exit: v('exit'), qty: v('qty'), setup: F.elements.setup.value, chk: +F.elements.chk.value, note: F.elements.note.value.trim() };
    const risk = side === 'L' ? t.entry - t.sl : t.sl - t.entry;
    if (!t.sym || !(t.entry > 0) || !(risk > 0)) { toast('ตรวจจุดเข้าและ Stop Loss อีกครั้ง', 'bad'); return; }
    Object.keys(t).forEach(k => { if (typeof t[k] === 'number' && !Number.isFinite(t[k])) t[k] = null; });
    J.unshift(t); save(); toast(`${ic('check', 16)} บันทึก ${esc(t.sym)} แล้ว`, 'ok');
    ['entry', 'sl', 'tp', 'exit', 'qty', 'note'].forEach(k => F.elements[k].value = ''); rd(); draw();
  });
  $('#list').addEventListener('click', e => {
    const del = e.target.closest('[data-del]'); if (del) { J = J.filter(t => t.id !== del.dataset.del); save(); draw(); return; }
    const cl = e.target.closest('[data-close]'); if (!cl) return;
    const inp = cl.previousElementSibling, x = num(inp.value), t = J.find(t => t.id === cl.dataset.close);
    if (!t || !(x > 0)) { inp.focus(); return; }
    t.exit = x; save(); draw(); toast(`ปิดไม้ ${esc(t.sym)} ${fR(rOf(t))}`, rOf(t) > 0 ? 'ok' : '');
  });
  $('#list').addEventListener('click', e => { if (e.target.closest('#jrDemo')) { J = demoSeed(); save(); draw(); } });
  $('#jrExp').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(J, null, 1)], { type: 'application/json' }));
    a.download = `trade-journal-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#jrImp').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try { const v = JSON.parse(await file.text()); if (!Array.isArray(v)) throw 0; const ids = new Set(J.map(t => t.id)); const add = v.filter(t => t && t.id && t.sym && !ids.has(t.id)); J = [...add, ...J]; save(); draw(); toast(`นำเข้า ${add.length} ไม้`, 'ok'); }
    catch (err) { toast('ไฟล์นี้ไม่ใช่สำรองของบันทึกเทรด', 'bad'); }
    e.target.value = '';
  });
  $('#jrClr').addEventListener('click', () => { if (J.length && confirm(`ลบบันทึกทั้งหมด ${J.length} ไม้ในเบราว์เซอร์นี้? (สำรอง JSON ไว้ก่อนได้)`)) { J = []; save(); draw(); } });

  function draw() {
    const S = stats(J), a = S.all, thin = a.n < MIN_N;
    $('#kpis').innerHTML = [
      ['ไม้ที่ปิดแล้ว', a.n + (S.open.length ? ` <small>+ถือ ${S.open.length}</small>` : ''), ''],
      ['Win rate', a.win == null ? '–' : nf(a.win, 0) + '%', ''],
      ['Expectancy', fR(a.exp), tone(a.exp), 'ได้เฉลี่ยต่อไม้'],
      ['Profit factor', a.pf == null ? '–' : a.pf === Infinity ? '∞' : nf(a.pf, 2), a.pf >= 1 ? 'up' : a.pf != null ? 'dn' : ''],
      ['ชนะเฉลี่ย / แพ้เฉลี่ย', `${fR(a.avgW).replace('R', '')} / ${fR(a.avgL)}`, ''],
      ['รวม', fR(a.tot), tone(a.tot)],
    ].map(([k, v, c, s]) => `<div class="kpi"><small>${k}</small><b class="${c}">${v}</b>${s ? `<span class="src">${s}</span>` : ''}</div>`).join('')
      + (a.n ? `<p class="jr-warn ${thin ? '' : 'ok'}">${thin ? `ยังมีแค่ ${a.n} ไม้ · ต้องมีอย่างน้อย ${MIN_N} ไม้ก่อนเชื่อตัวเลขเหล่านี้ (น้อยกว่านี้ดวงยังมีผลมาก)` : `${a.n} ไม้ · เริ่มพอเชื่อได้ ยิ่งมากยิ่งแม่น`}</p>` : '');
    $('#curve').innerHTML = curveSvg(S.curve);
    $('#ddTxt').textContent = S.closed.length ? `ย่อตัวลึกสุด ${fR(S.dd)}` : '';
    const cmp = (n, g) => `<div class="jr-c"><small>${n}</small><b>${g.n ? fR(g.exp) : '–'}</b><span>${g.n} ไม้ · ชนะ ${g.win == null ? '–' : nf(g.win, 0) + '%'}</span></div>`;
    $('#disc').innerHTML = `<div class="jr-cmp">${cmp('เช็กลิสต์ครบ 6/6', S.full)}${cmp('ไม่ครบ', S.part)}</div>
      <p class="src">${S.full.n >= 10 && S.part.n >= 10 ? (S.full.exp > S.part.exp ? `ไม้ที่ทำเช็กลิสต์ครบได้มากกว่า ${fR(S.full.exp - S.part.exp)} ต่อไม้ · ยังต้องดูต่อเมื่อไม้มากขึ้น` : 'ตอนนี้ไม้ที่ทำเช็กลิสต์ครบยังไม่ได้ดีกว่า · ทบทวนว่าเช็กลิสต์ข้อไหนไม่ช่วย') : 'ต้องมีอย่างน้อยฝั่งละ 10 ไม้ก่อนเทียบ'}</p>`;
    $('#bySetup').innerHTML = S.bySetup.length ? `<table class="tbl sm"><thead><tr><th>รูปแบบ</th><th class="n">ไม้</th><th class="n">ชนะ</th><th class="n">เฉลี่ย</th></tr></thead><tbody>${S.bySetup.map(([s, g]) => `<tr><td>${esc(s)}</td><td class="n">${g.n}</td><td class="n">${nf(g.win, 0)}%</td><td class="n ${tone(g.exp)}">${fR(g.exp)}</td></tr>`).join('')}</tbody></table>` : '<p class="src">ยังไม่มีไม้ที่ปิดแล้ว</p>';
    $('#list').innerHTML = J.length ? `<div class="tbl-w"><table class="tbl jr-t"><thead><tr><th>วันที่</th><th>สินทรัพย์</th><th>ฝั่ง</th><th class="n">เข้า</th><th class="n">SL</th><th class="n">ออก</th><th class="n">ผล</th><th>รูปแบบ</th><th class="n">เช็กลิสต์</th><th></th></tr></thead><tbody>
      ${J.map(t => { const r = rOf(t); return `<tr><td>${esc(t.d)}</td><td><b>${esc(t.sym)}</b>${t.note ? `<small class="jr-n">${esc(t.note)}</small>` : ''}</td><td class="${t.side === 'L' ? 'up' : 'dn'}">${t.side === 'L' ? 'Long' : 'Short'}</td>
        <td class="n num">${nf(t.entry, 2)}</td><td class="n num">${nf(t.sl, 2)}</td>
        <td class="n">${r == null ? `<span class="jr-x"><input inputmode="decimal" placeholder="ราคาออก" aria-label="ราคาออก ${esc(t.sym)}"><button class="chip" data-close="${t.id}" type="button">ปิดไม้</button></span>` : `<span class="num">${nf(t.exit, 2)}</span>`}</td>
        <td class="n num ${tone(r)}"><b>${r == null ? 'ถืออยู่' : fR(r)}</b></td><td>${esc(t.setup)}</td><td class="n ${t.chk >= 6 ? 'up' : ''}">${t.chk ?? '–'}/6</td>
        <td><button class="ibtn sm" data-del="${t.id}" aria-label="ลบ">${ic('x', 14)}</button></td></tr>`; }).join('')}</tbody></table></div>
      ${J.some(t => t.demo) ? '<p class="src" style="margin-top:10px">มีไม้ตัวอย่างอยู่ในรายการ · กด "ล้าง" เพื่อเริ่มจดของจริง</p>' : ''}`
      : `<div class="jr-empty">ยังไม่มีบันทึก · เริ่มจดไม้แรกทางขวา หรือ <button class="chip" id="jrDemo" type="button">ลองใส่ไม้ตัวอย่าง 14 ไม้</button></div>`;
  }
  rd(); draw();
}
