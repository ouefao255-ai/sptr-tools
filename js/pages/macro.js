// macro dashboard: policy rates, inflation, growth, forward valuation vs 10-year average, earnings momentum
import { $, esc, nf, pct, tone } from '../util.js';
import { MACRO } from '../demo.js';
import { hbars } from '../chart.js';
import { pageHead, seg, onSeg, demo } from '../ui.js';

export const title = 'Macro Dashboard';
export const member = true;
export const lockName = 'Macro Dashboard';
const FLAG = { US: '🇺🇸', EU: '🇪🇺', JP: '🇯🇵', CN: '🇨🇳', IN: '🇮🇳', VN: '🇻🇳', TH: '🇹🇭' };
let tab = 'pe';

export function render(el) {
  const g = id => MACRO.find(m => m.id === id);
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Macro · Forward Valuation · Earnings Momentum', title: 'Macro Dashboard', desc: 'ภาพเศรษฐกิจ 7 ประเทศหลักในตารางเดียว ตลาดไหนแพงหรือถูกเทียบอดีต และกำไรบริษัทกำลังถูกปรับขึ้นหรือลง' })}
    <div class="kpis">
      <div class="kpi"><span>ดอกเบี้ยเฟด</span><b>${g('US').rateTxt}%</b><small>ทิศทางถัดไป: ${g('US').next}</small></div>
      <div class="kpi"><span>ดอกเบี้ยนโยบายไทย</span><b>${g('TH').rateTxt}%</b><small>ทิศทางถัดไป: ${g('TH').next}</small></div>
      <div class="kpi"><span>เงินเฟ้อสหรัฐ (CPI)</span><b>${nf(g('US').cpi, 1)}%</b><small>Core ${nf(g('US').core, 1)}%</small></div>
      <div class="kpi"><span>Bond Yield สหรัฐ 10 ปี</span><b>${nf(g('US').y10)}%</b><small>ส่วนต่าง 10Y−2Y ${signedBp(g('US').y10 - g('US').y2)}</small></div>
    </div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>Macro Snapshot</h2>${demo('ตัวเลขตัวอย่าง')}</div>
      <div class="tbl-w"><table class="tbl mtx"><thead><tr><th>ประเทศ</th><th class="n">ดอกเบี้ยนโยบาย</th><th>ทิศทาง</th><th class="n">CPI</th><th class="n">Core CPI</th><th class="n">GDP</th><th class="n">PMI ภาคการผลิต</th><th class="n">ว่างงาน</th><th class="n">Yield 10Y</th><th class="n">10Y−2Y</th></tr></thead>
      <tbody>${MACRO.map(m => `<tr><td><b>${FLAG[m.id]} ${esc(m.name)}</b></td><td class="n">${m.rateTxt}%</td><td><span class="bdg ${m.next === 'ลด' ? 'bdg-up' : m.next === 'ขึ้น' ? 'bdg-dn' : 'bdg-side'}">${m.next}</span></td>
        <td class="n">${nf(m.cpi, 1)}%</td><td class="n">${nf(m.core, 1)}%</td><td class="n">${nf(m.gdp, 1)}%</td><td class="n ${m.pmi >= 50 ? 'up' : 'dn'}">${nf(m.pmi, 1)}</td>
        <td class="n">${nf(m.unemp, 1)}%</td><td class="n">${nf(m.y10)}%</td><td class="n ${tone(m.y10 - m.y2)}">${signedBp(m.y10 - m.y2)}</td></tr>`).join('')}</tbody></table></div>
      <div class="src" style="margin-top:10px">PMI มากกว่า 50 = ภาคการผลิตขยายตัว · ส่วนต่าง 10Y−2Y ติดลบ (Inverted) มักเป็นสัญญาณเตือนเศรษฐกิจชะลอ</div></section>
    <div class="g2" style="margin-top:18px">
      <section class="pnl"><div class="pnl-h"><h2>Forward Valuation</h2>${seg('vt', [['pe', 'P/E ล่วงหน้า'], ['map', 'มูลค่า vs การเติบโต']], tab)}</div><div id="val"></div></section>
      <section class="pnl"><div class="pnl-h"><h2>Earnings Momentum</h2><span class="src">การเติบโตกำไรต่อหุ้น 12 เดือนข้างหน้า</span></div>
        ${hbars([...MACRO].sort((a, b) => b.eps - a.eps).map(m => ({ label: FLAG[m.id] + ' ' + m.name, v: m.eps })), { fmt: v => pct(v, 1) })}
        <div class="pnl-h" style="margin:18px 0 8px"><h3>อัตราส่วนปรับประมาณการขึ้น/ลง</h3></div>
        ${hbars([...MACRO].sort((a, b) => b.rev - a.rev).map(m => ({ label: FLAG[m.id] + ' ' + m.name, v: (m.rev - 1) * 100 })), { fmt: v => nf(1 + v / 100, 2) + '×' })}
        <div class="mini-note">มากกว่า 1× = นักวิเคราะห์ปรับประมาณการกำไรขึ้นมากกว่าปรับลง</div></section>
    </div></div>`;
  const draw = () => {
    if (tab === 'pe') {
      const lo = 8, hi = 26, x = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
      $('#val', el).innerHTML = `<div class="tbl-w"><table class="tbl"><thead><tr><th>ตลาด</th><th class="n">P/E ล่วงหน้า</th><th class="n">เฉลี่ย 10 ปี</th><th class="n">แพง/ถูก</th><th>ตำแหน่ง</th></tr></thead><tbody>
        ${MACRO.map(m => { const d = (m.fpe / m.fpe10 - 1) * 100; return `<tr><td>${FLAG[m.id]} ${esc(m.name)}</td><td class="n"><b>${nf(m.fpe, 1)}</b></td><td class="n muted">${nf(m.fpe10, 1)}</td>
          <td class="n ${d > 0 ? 'dn' : 'up'}">${d > 0 ? 'แพงกว่า ' : 'ถูกกว่า '}${nf(Math.abs(d), 0)}%</td><td><span class="vbar"><i class="avg" style="left:${x(m.fpe10)}%"></i><i class="now" style="left:${x(m.fpe)}%"></i></span></td></tr>`; }).join('')}
        </tbody></table></div><div class="legend" style="margin-top:8px"><span><i style="background:var(--gold)"></i>ปัจจุบัน</span><span><i style="background:var(--ink3)"></i>เฉลี่ย 10 ปี</span><span>ช่วงแกน 8–26 เท่า</span></div>`;
    } else $('#val', el).innerHTML = scatter();
  };
  draw();
  onSeg(el, 'vt', t => { tab = t; draw(); });
}
const signedBp = v => (v >= 0 ? '+' : '−') + Math.round(Math.abs(v) * 100) + ' bp';

function scatter() {
  const W = 520, H = 340, P = 46, xs = MACRO.map(m => m.eps), ys = MACRO.map(m => m.fpe);
  const x0 = 4, x1 = 18, y0 = 8, y1 = 26, X = v => P + (v - x0) / (x1 - x0) * (W - P - 16), Y = v => H - P - (v - y0) / (y1 - y0) * (H - P - 16);
  let g = `<svg class="explorer" viewBox="0 0 ${W} ${H}">`;
  for (let v = 4; v <= 18; v += 2) g += `<line x1="${X(v)}" x2="${X(v)}" y1="16" y2="${H - P}" stroke="var(--grid)"/><text class="tl" x="${X(v)}" y="${H - P + 16}" text-anchor="middle">${v}%</text>`;
  for (let v = 8; v <= 26; v += 3) g += `<line x1="${P}" x2="${W - 16}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text class="tl" x="${P - 8}" y="${Y(v) + 4}" text-anchor="end">${v}×</text>`;
  // PEG = 1.5 guide line: PE = 1.5 × growth
  g += `<line x1="${X(Math.max(x0, y0 / 1.5))}" y1="${Y(Math.max(y0, x0 * 1.5))}" x2="${X(Math.min(x1, y1 / 1.5))}" y2="${Y(Math.min(y1, x1 * 1.5))}" stroke="var(--gold)" stroke-dasharray="5 5"/>`;
  g += `<text class="tl" x="${X(15.5)}" y="${Y(24.6)}">PEG 1.5</text>`;
  MACRO.forEach(m => { g += `<circle cx="${X(m.eps)}" cy="${Y(m.fpe)}" r="9" fill="var(--blue)" opacity=".8" stroke="#fff"/><text x="${X(m.eps) + 12}" y="${Y(m.fpe) + 4}">${FLAG[m.id]} ${m.name}</text>`; });
  g += `<text class="tl" x="${W / 2}" y="${H - 6}" text-anchor="middle">การเติบโตกำไร 12 เดือน →</text><text class="tl" x="12" y="${H / 2}" transform="rotate(-90 12 ${H / 2})" text-anchor="middle">P/E ล่วงหน้า →</text></svg>`;
  return g + `<div class="mini-note">ต่ำกว่าเส้น PEG = ราคาถูกเมื่อเทียบกับการเติบโตของกำไร</div>`;
}
