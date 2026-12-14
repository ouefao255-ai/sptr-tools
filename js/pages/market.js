// market overview: index tiles, SET sector heatmap, breadth, movers, short summary
import { $, $$, esc, nf, pct, tone, big, isoLabel } from '../util.js';
import { INDICES, indexSpark, universe, TH_AS_OF } from '../data.js';
import { spark } from '../chart.js';
import { logo } from '../ui.js';

export const title = 'ภาพรวมตลาด';
let sector = '', tab = 'gain';

export function render(el) {
  const th = universe().filter(s => s.mk === 'TH');
  const sectors = [...new Set(th.map(s => s.sector))].map(name => {
    const ss = th.filter(s => s.sector === name), cap = ss.reduce((a, s) => a + s.mcap, 0);
    return { name, n: ss.length, cap, chg: ss.reduce((a, s) => a + s.chg * s.mcap, 0) / cap };
  }).sort((a, b) => b.cap - a.cap);
  const adv = th.filter(s => s.chg > 0).length, dec = th.filter(s => s.chg < 0).length, unc = th.length - adv - dec;
  const best = [...sectors].sort((a, b) => b.chg - a.chg)[0], worst = [...sectors].sort((a, b) => a.chg - b.chg)[0];
  const top = [...th].sort((a, b) => b.chg - a.chg)[0], bot = [...th].sort((a, b) => a.chg - b.chg)[0];

  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Market Overview</div><h1>ภาพรวมตลาด</h1>
      <p>ดูทิศทางตลาดก่อนเข้าเทรด: ดัชนีหลัก กลุ่มที่นำตลาด และหุ้นที่เคลื่อนไหวแรง</p></div>
      <a class="btn" href="#/calendar">ข่าวสำคัญสัปดาห์นี้ ›</a></div>

    <div class="idx">${INDICES.map(i => `<div class="t"><div class="nm"><b>${esc(i.name)}</b><small>${esc(i.th)}</small></div>
      <div class="px">${nf(i.last, i.d)}</div><div class="ch ${tone(i.chg)}">${pct(i.chg)}</div>${spark(indexSpark(i.id, i.chg))}</div>`).join('')}</div>
    <div class="src" style="margin:8px 0 22px">ดัชนี ทอง และค่าเงินเป็นตัวเลขตัวอย่าง · เวอร์ชันจริงดึงจากแหล่งข้อมูลที่สถาบันมีสิทธิ์ใช้</div>

    <div class="side">
      <div class="stack">
        <section class="pnl">
          <div class="pnl-h"><h2>กลุ่มอุตสาหกรรม (SET)</h2><span class="src">ขนาดกล่องตามมูลค่าตลาด · กดเพื่อกรองหุ้นด้านล่าง</span></div>
          <div class="heat" id="heat">${sectors.map(s => `<button data-s="${esc(s.name)}" class="${s.name === sector ? 'on' : ''}" style="flex:${Math.max(1, Math.round(Math.sqrt(s.cap / 1000)))} 1 ${s.cap > 1e6 ? 220 : 130}px;background:${heatColor(s.chg)}">
            <b>${esc(s.name)}</b><span>${pct(s.chg)}</span><small>${s.n} หุ้น · ${big(s.cap)}</small></button>`).join('')}</div>
        </section>
        <section class="pnl">
          <div class="pnl-h"><h2 id="movT">หุ้นเด่นวันนี้</h2>
            <div class="seg" id="movTab">${[['gain', 'บวกแรง'], ['lose', 'ลบแรง'], ['cap', 'มูลค่าตลาดสูง'], ['div', 'ปันผลสูง']].map(([k, t]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}</div></div>
          <div class="tbl-w"><table class="tbl"><thead><tr><th>หุ้น</th><th>กลุ่ม</th><th class="n">ราคา</th><th class="n">เปลี่ยนแปลง</th><th class="n">P/E</th><th class="n">ปันผล</th><th class="n">มูลค่าตลาด</th></tr></thead>
          <tbody id="mov"></tbody></table></div>
          <div class="src" style="margin-top:10px">ราคาปิด P/E และปันผลของหุ้นไทยจาก set.or.th ณ ${isoLabel(TH_AS_OF)} (31 หุ้นตัวอย่าง)</div>
        </section>
      </div>
      <div class="stack">
        <section class="pnl">
          <div class="pnl-h"><h3>ความกว้างตลาด</h3></div>
          <div class="breadth"><i style="flex:${adv};background:var(--up)"></i><i style="flex:${unc};background:var(--ink3)"></i><i style="flex:${dec};background:var(--dn)"></i></div>
          <div class="brd-l"><span class="up">ขึ้น ${adv}</span><span class="flat">ไม่เปลี่ยน ${unc}</span><span class="dn">ลง ${dec}</span></div>
        </section>
        <section class="pnl summary">
          <div class="pnl-h"><h3>สรุปสั้นๆ</h3><span class="bdg bdg-d">สร้างจากข้อมูลอัตโนมัติ</span></div>
          <p>หุ้นตัวอย่าง <b>${adv}</b> ตัวปิดบวก <b>${dec}</b> ตัวปิดลบ ${adv > dec ? 'ฝั่งซื้อได้เปรียบ' : adv < dec ? 'ฝั่งขายได้เปรียบ' : 'สองฝั่งพอๆ กัน'}</p>
          <p>กลุ่มที่แข็งที่สุดคือ <b>${esc(best.name)}</b> (${pct(best.chg)}) ส่วนกลุ่มที่อ่อนที่สุดคือ <b>${esc(worst.name)}</b> (${pct(worst.chg)})</p>
          <p>หุ้นบวกแรงสุด <a class="gold" href="#/stock/${top.sym}">${top.sym}</a> ${pct(top.chg)} · ลบแรงสุด <a class="gold" href="#/stock/${bot.sym}">${bot.sym}</a> ${pct(bot.chg)}</p>
          <div class="note tip">ก่อนเข้าเทรด ดูว่าหุ้นที่สนใจอยู่ในกลุ่มที่แข็งหรืออ่อน การเทรดตามกลุ่มที่นำตลาดช่วยให้ได้เปรียบ</div>
        </section>
      </div>
    </div>
  </div>`;

  const drawMov = () => {
    let list = th.filter(s => !sector || s.sector === sector);
    list = tab === 'gain' ? list.sort((a, b) => b.chg - a.chg) : tab === 'lose' ? list.sort((a, b) => a.chg - b.chg)
      : tab === 'cap' ? list.sort((a, b) => b.mcap - a.mcap) : list.sort((a, b) => b.dy - a.dy);
    $('#movT', el).textContent = sector ? 'หุ้นในกลุ่ม ' + sector : 'หุ้นเด่นวันนี้';
    $('#mov', el).innerHTML = list.slice(0, 10).map(s => `<tr data-sym="${s.sym}"><td><span class="symc">${logo(s)}<span><b>${s.sym}</b><small>${esc(s.name)}</small></span></span></td>
      <td class="muted">${esc(s.sector)}</td><td class="n">${nf(s.last)}</td><td class="n ${tone(s.chg)}">${pct(s.chg)}</td><td class="n">${nf(s.pe)}</td><td class="n">${nf(s.dy)}%</td><td class="n muted">${big(s.mcap)}</td></tr>`).join('')
      || '<tr><td colspan="7" class="muted">ไม่มีหุ้นในกลุ่มนี้</td></tr>';
  };
  drawMov();
  $('#heat', el).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; sector = sector === b.dataset.s ? '' : b.dataset.s; $$('#heat button', el).forEach(x => x.classList.toggle('on', x.dataset.s === sector)); drawMov(); });
  $('#movTab', el).addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; $$('#movTab button', el).forEach(x => x.classList.toggle('on', x === b)); drawMov(); });
  $('#mov', el).addEventListener('click', e => { const r = e.target.closest('[data-sym]'); if (r) location.hash = '#/stock/' + r.dataset.sym; });
}

function heatColor(c) {
  const a = Math.min(1, Math.abs(c) / 2.5);
  return c >= 0 ? `rgb(${Math.round(22 + 8 * (1 - a))},${Math.round(90 + 70 * a)},${Math.round(70 + 40 * a)})` : `rgb(${Math.round(120 + 110 * a)},${Math.round(48 + 10 * (1 - a))},${Math.round(62 + 10 * (1 - a))})`;
}
