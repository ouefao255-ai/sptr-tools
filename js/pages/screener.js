// stock screener (a view of the stocks hub): market switch, 16 presets, filters, sortable table
import { $, $$, esc, nf, pct, tone, hashQuery } from '../util.js';
import { universe, stat, TH_AS_OF } from '../data.js';
import { spark } from '../chart.js';
import { logo } from '../ui.js';
import { signals, rs3m } from '../signals.js';

export const title = 'คัดกรองหุ้น';
export const member = true;
export const lockName = 'คัดกรองหุ้น';

const G = s => signals(s.sym);
export const PRESETS = [
  ['all', 'ทั้งหมด', () => true],
  ['nearsup', 'ใกล้แนวรับ', s => G(s).nearSup],
  ['breakout', 'Breakout 20 วัน', s => G(s).breakout],
  ['reversal', 'Reversal กลับตัว', s => G(s).reversal],
  ['volup', 'Volume Up', s => G(s).volRatio >= 1.5],
  ['leader', 'Market Leader', s => s.mk === 'TH' ? rs3m(s.sym) > 5 && G(s).above50 : G(s).ret3m > 10 && G(s).above50],
  ['squeeze', 'บีบตัวรอเลือกทาง', s => G(s).squeeze],
  ['breakdown', 'หลุดแนวรับ', s => G(s).breakdown || (!G(s).above50 && G(s).ret1m < -5)],
  ['pullback', 'ย่อในขาขึ้น', s => G(s).pullback],
  ['gap', 'Gap Up + Volume', s => G(s).gapUp],
  ['div', 'ปันผลสูง ≥ 4%', s => s.dy >= 4],
  ['pe', 'P/E ต่ำ ≤ 12', s => s.pe > 0 && s.pe <= 12],
  ['high', 'ใกล้จุดสูงสุด 52 สัปดาห์', s => s.pos52 >= 0.85],
  ['low', 'ใกล้จุดต่ำสุด 52 สัปดาห์', s => s.pos52 <= 0.2],
  ['up', 'ขาขึ้น (เหนือ SMA50)', s => stat(s.sym).trend === 'up'],
  ['rsi', 'RSI ต่ำกว่า 35', s => stat(s.sym).rsi < 35],
];
const st = { mk: 'TH', preset: 'all', sector: '', peMax: 100, dyMin: 0, q: '', sort: 'mcap', asc: false };

export function render(el, args, opt = {}) {
  const hq = hashQuery(); if (hq.preset && PRESETS.some(p => p[0] === hq.preset)) st.preset = hq.preset;
  el.innerHTML = `
    <section class="pnl" style="margin-bottom:16px">
      <div class="pnl-h"><h2>สูตรสำเร็จ</h2><div class="seg" id="mk"><button data-m="TH">หุ้นไทย</button><button data-m="US">หุ้นสหรัฐ</button></div></div>
      <div class="chips" id="pre">${PRESETS.map(([k, t]) => `<button class="chip" data-p="${k}">${t}</button>`).join('')}</div>
      <div class="g4" style="margin-top:16px">
        <label class="fld"><span>ค้นหา</span><span class="in"><input id="q" type="search" placeholder="ชื่อหรือตัวย่อ" value="${esc(st.q)}"></span></label>
        <label class="fld"><span>กลุ่มอุตสาหกรรม</span><span class="in"><select id="sec"></select></span></label>
        <label class="fld"><span>P/E ไม่เกิน <small id="peV"></small></span><input type="range" id="pe" min="5" max="100" step="1" value="${st.peMax}"></label>
        <label class="fld"><span>ปันผลอย่างน้อย <small id="dyV"></small></span><input type="range" id="dy" min="0" max="8" step="0.5" value="${st.dyMin}"></label>
      </div>
    </section>
    <section class="pnl">
      <div class="pnl-h"><h2 id="cnt"></h2><button class="chip" id="reset">ล้างตัวกรอง</button></div>
      <div class="tbl-w"><table class="tbl"><thead><tr>
        <th data-sort="sym">หุ้น</th><th>กลุ่ม</th><th class="n" data-sort="last">ราคา</th><th class="n" data-sort="chg">%</th><th class="n" data-sort="pe">P/E</th><th class="n" data-sort="dy">ปันผล</th>
        <th data-sort="pos52">ช่วง 52 สัปดาห์</th><th data-sort="trend">แนวโน้ม</th><th class="n" data-sort="rsi">RSI</th><th>40 วัน</th></tr></thead><tbody id="rows"></tbody></table></div>
      <div class="src" id="src" style="margin-top:10px"></div>
    </section>`;

  const sectors = () => [...new Set(universe().filter(s => s.mk === st.mk).map(s => s.sector))].sort((a, b) => a.localeCompare(b, 'th'));
  const sync = () => {
    $$('#mk button', el).forEach(b => b.classList.toggle('on', b.dataset.m === st.mk));
    $$('#pre .chip', el).forEach(b => b.classList.toggle('on', b.dataset.p === st.preset));
    $('#sec', el).innerHTML = `<option value="">ทุกกลุ่ม</option>` + sectors().map(s => `<option ${s === st.sector ? 'selected' : ''}>${esc(s)}</option>`).join('');
    $('#peV', el).textContent = st.peMax >= 100 ? 'ไม่จำกัด' : st.peMax + ' เท่า';
    $('#dyV', el).textContent = st.dyMin ? st.dyMin + '%' : 'ไม่กำหนด';
  };
  const val = (s, k) => k === 'rsi' ? stat(s.sym).rsi : k === 'trend' ? { up: 2, side: 1, dn: 0 }[stat(s.sym).trend] : k === 'mcap' ? s.mcap : s[k];
  const draw = () => {
    const pf = PRESETS.find(p => p[0] === st.preset)[2], q = st.q.trim().toLowerCase();
    let list = universe().filter(s => s.mk === st.mk && pf(s) && (!st.sector || s.sector === st.sector) && (st.peMax >= 100 || (s.pe > 0 && s.pe <= st.peMax)) && s.dy >= st.dyMin
      && (!q || s.sym.toLowerCase().includes(q) || s.name.toLowerCase().includes(q) || s.nameEn.toLowerCase().includes(q)));
    list.sort((a, b) => { const x = val(a, st.sort), y = val(b, st.sort); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * (st.asc ? 1 : -1); });
    $('#cnt', el).textContent = `พบ ${list.length} หุ้น`;
    $$('th[data-sort]', el).forEach(th => { th.classList.toggle('sorted', th.dataset.sort === st.sort); th.classList.toggle('asc', st.asc); });
    $('#rows', el).innerHTML = list.map(s => {
      const t = stat(s.sym), r = t.rsi;
      return `<tr data-sym="${s.sym}"><td><span class="symc">${logo(s)}<span><b>${s.sym}</b><small>${esc(s.name)}</small></span></span></td>
        <td class="muted">${esc(s.sector)}</td><td class="n">${s.cur === '$' ? '$' : ''}${nf(s.last)}</td><td class="n ${tone(s.chg)}">${pct(s.chg)}</td>
        <td class="n">${s.pe ? nf(s.pe, 1) : '–'}</td><td class="n">${nf(s.dy)}%</td>
        <td><span class="rng" title="ต่ำสุด ${nf(s.lo52)} · สูงสุด ${nf(s.hi52)}"><i style="left:${(s.pos52 * 100).toFixed(0)}%"></i></span></td>
        <td>${trendBadge(t.trend)}</td><td class="n rsi ${r < 30 ? 'lo' : r > 70 ? 'hi' : ''}">${nf(r, 0)}</td><td>${spark(t.spark, { w: 84, h: 26, fill: false })}</td></tr>`;
    }).join('') || `<tr><td colspan="10" class="muted" style="padding:24px">ไม่มีหุ้นที่ผ่านเงื่อนไข ลองผ่อนตัวกรองลง</td></tr>`;
    $('#src', el).textContent = st.mk === 'TH'
      ? `ราคา P/E ปันผล และช่วง 52 สัปดาห์จาก set.or.th (${TH_AS_OF}) · แนวโน้ม RSI และกราฟ 40 วันคำนวณจากราคาจำลอง`
      : 'หุ้นสหรัฐทั้งหมดเป็นตัวเลขตัวอย่าง';
  };
  sync(); draw();

  $('#mk', el).addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; st.mk = b.dataset.m; st.sector = ''; sync(); draw(); });
  $('#pre', el).addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.preset = b.dataset.p; sync(); draw(); });
  $('#sec', el).addEventListener('change', e => { st.sector = e.target.value; draw(); });
  $('#q', el).addEventListener('input', e => { st.q = e.target.value; draw(); });
  $('#pe', el).addEventListener('input', e => { st.peMax = +e.target.value; sync(); draw(); });
  $('#dy', el).addEventListener('input', e => { st.dyMin = +e.target.value; sync(); draw(); });
  $('#reset', el).addEventListener('click', () => { Object.assign(st, { preset: 'all', sector: '', peMax: 100, dyMin: 0, q: '' }); $('#q', el).value = ''; $('#pe', el).value = 100; $('#dy', el).value = 0; sync(); draw(); });
  $('thead', el).addEventListener('click', e => { const th = e.target.closest('[data-sort]'); if (!th) return; const k = th.dataset.sort; st.asc = st.sort === k ? !st.asc : k === 'sym'; st.sort = k; draw(); });
  $('#rows', el).addEventListener('click', e => { const r = e.target.closest('[data-sym]'); if (r && !opt.preview) location.hash = '#/stock/' + r.dataset.sym; });
}

export const trendBadge = t => t === 'up' ? '<span class="bdg bdg-up">▲ ขาขึ้น</span>' : t === 'dn' ? '<span class="bdg bdg-dn">▼ ขาลง</span>' : '<span class="bdg bdg-side">◆ ไซด์เวย์</span>';
