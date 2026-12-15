// ห้องเทรดวันนี้ (Trading Desk): one "command bridge" screen before a trade —
// live (simulated) price, today's expected range ±1SD, key levels with distance in SD, the high-impact news window,
// market clocks, and a pre-entry checklist that can be copied to an AI chat or saved to the journal.
import { $, $$, esc, nf, pct, tone, thTime, thDate, untilTxt } from '../util.js';
import { ic } from '../icons.js';
import { copyToAI } from '../ui.js';
import { calendar, universe } from '../data.js';
import { quote, meta, subscribe, DESK_SYMS } from '../live.js';
import { addAlert } from '../alerts.js';

export const title = a => 'ห้องเทรดวันนี้' + (a[0] ? ' · ' + a[0].toUpperCase() : '');

const CK = 'sptr-tools-check';
const ITEMS = [
  ['trend', 'ทิศทางหลักไปทางเดียวกับไม้นี้', 'ดูเทรนด์กราฟวันหรือสัปดาห์ก่อน ไม่สวนกระแสใหญ่'],
  ['level', 'จุดเข้าอยู่ใกล้ระดับสำคัญ', 'ไม่ไล่ราคากลางกรอบ รอใกล้แนวรับ/ต้านหรือขอบ ±1SD'],
  ['stop', 'ตั้ง Stop Loss ไว้ก่อนส่งคำสั่ง', 'รู้จุดที่ยอมรับว่าผิด ก่อนกดซื้อขาย'],
  ['size', 'ขนาดไม้เสี่ยงไม่เกิน 1–2% ของพอร์ต', 'ใช้เครื่องคำนวณ Position Size'],
  ['rr', 'Risk : Reward อย่างน้อย 1 : 1.5', 'เป้าหมายไกลกว่าจุดตัดขาดทุนพอสมควร'],
];
const loadCk = () => { try { const v = JSON.parse(localStorage.getItem(CK) || 'null'); return v && v.day === new Date().toDateString() ? v : null; } catch (e) { return null; } };

/* ---------- market clocks (real time zones, DST handled by the browser) ---------- */
const CLOCKS = [
  ['กรุงเทพ', 'Asia/Bangkok', [[600, 750], [870, 990]], 'SET'],
  ['ลอนดอน', 'Europe/London', [[480, 990]], 'LSE'],
  ['นิวยอร์ก', 'America/New_York', [[570, 960]], 'NYSE'],
];
function clock(tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const h = +p.hour % 24, m = +p.minute;
  return { txt: String(h).padStart(2, '0') + ':' + p.minute, mins: h * 60 + m, wk: !['Sat', 'Sun'].includes(p.weekday) };
}

/* ---------- high-impact news window: no new entries 30 min either side ---------- */
export function newsWindow(now = Date.now()) {
  const big = calendar().filter(e => e.imp === 3 && !e.allDay);
  const cur = big.find(e => now >= e.t - 30 * 60e3 && now <= e.t + 30 * 60e3);
  const next = big.find(e => e.t > now);
  if (cur) return { lvl: 'red', ev: cur, txt: 'ช่วงข่าวแรง · งดเปิดไม้ใหม่', sub: `${cur.name} ${now < cur.t ? 'ประกาศใน ' + untilTxt(cur.t - now) : 'เพิ่งประกาศ ' + thTime(cur.t)} น.` };
  if (next && next.t - now < 3 * 3600e3) return { lvl: 'amber', ev: next, txt: 'ข่าวแรงใกล้เข้ามา', sub: `${next.name} ใน ${untilTxt(next.t - now)} (${thTime(next.t)} น.)` };
  return { lvl: 'green', ev: next, txt: 'ไม่มีข่าวแรงใน 3 ชม.', sub: next ? `ถัดไป: ${next.name} ${thDate(next.t)} ${thTime(next.t)} น.` : '' };
}

/* ---------- levels around the price ---------- */
function niceStep(x) { const p = 10 ** Math.floor(Math.log10(x)), k = x / p; return (k < 1.5 ? 1 : k < 3.5 ? 2.5 : k < 7.5 ? 5 : 10) * p; }
function levels(q) {
  const { prev, sd } = q, L = [];
  [[2, 'ขอบบน +2SD'], [1, 'ขอบบน +1SD'], [.5, '+0.5SD'], [0, 'ราคาปิดก่อนหน้า'], [-.5, '−0.5SD'], [-1, 'ขอบล่าง −1SD'], [-2, 'ขอบล่าง −2SD']]
    .forEach(([k, n]) => L.push({ n, p: prev + k * sd, k: k > 0 ? 'res' : k < 0 ? 'sup' : 'piv' }));
  const st = niceStep(sd * 0.9), up = Math.ceil(q.px / st) * st, dn = Math.floor(q.px / st) * st;
  if (Math.abs(up - q.px) > sd * .05) L.push({ n: 'เลขกลม', p: up, k: 'rnd' });
  if (Math.abs(q.px - dn) > sd * .05 && dn !== up) L.push({ n: 'เลขกลม', p: dn, k: 'rnd' });
  if (q.hi52 && q.hi52 - q.px < sd * 4) L.push({ n: 'สูงสุด 52 สัปดาห์', p: q.hi52, k: 'res' });
  if (q.lo52 && q.px - q.lo52 < sd * 4) L.push({ n: 'ต่ำสุด 52 สัปดาห์', p: q.lo52, k: 'sup' });
  // drop a round number that sits on top of another level
  return L.filter(l => l.k !== 'rnd' || !L.some(o => o !== l && o.k !== 'rnd' && Math.abs(o.p - l.p) < sd * .15)).sort((a, b) => b.p - a.p);
}

export function render(el, args) {
  const sym = (meta(args[0]) ? args[0] : 'SET').toUpperCase();
  const m = meta(sym), syms = DESK_SYMS.includes(sym) ? DESK_SYMS : [...DESK_SYMS, sym];
  const saved = loadCk();
  const ck = saved && saved.sym === sym ? saved : { day: new Date().toDateString(), sym, side: 'L', on: {} };
  const saveCk = () => { try { localStorage.setItem(CK, JSON.stringify(ck)); } catch (e) {} };

  el.innerHTML = `<div class="wrap page desk">
    <div class="page-h"><div><div class="eyebrow">Command Bridge</div><h1>ห้องเทรดวันนี้</h1>
      <p>ดูให้ครบในจอเดียวก่อนเข้าไม้: ราคาอยู่ตรงไหนของกรอบวันนี้ ระดับไหนใกล้ ช่วงข่าวแรง และเช็กลิสต์วินัย</p></div></div>
    <div class="dk-sw">
      <div class="seg" role="group" aria-label="เลือกสินทรัพย์">${syms.map(s => `<a class="sbtn ${s === sym ? 'on' : ''}" href="#/desk/${s}">${esc(meta(s).name)}</a>`).join('')}</div>
      <form class="dk-go" id="dkGo"><input list="dkSyms" placeholder="หุ้นอื่น เช่น PTT, NVDA" aria-label="เปิดหุ้นอื่น" autocomplete="off"><datalist id="dkSyms">${universe().map(s => `<option value="${esc(s.sym)}">${esc(s.name)}</option>`).join('')}</datalist><button class="btn btn-s" type="submit">${ic('arrow', 15)}</button></form>
    </div>

    <section class="bridge" id="bridge"></section>

    <div class="side dk-grid">
      <section class="pnl"><div class="pnl-h"><h2>ระดับราคาสำคัญวันนี้</h2><span class="src">ห่างจากราคาตอนนี้ · กด ${ic('bell', 13)} เพื่อแจ้งเตือน</span></div>
        <div class="tbl-w"><table class="tbl lv"><thead><tr><th>ระดับ</th><th class="n">ราคา</th><th class="n">ห่าง</th><th class="n">ห่าง (SD)</th><th></th></tr></thead><tbody id="lvBody"></tbody></table></div>
        <p class="src" style="margin-top:12px">SD = ส่วนเบี่ยงเบนมาตรฐานของการขยับต่อวัน คิดจากความผันผวน ${nf(m.vol, 0)}% ต่อปี ÷ √252 · ถ้าความผันผวนคงที่ ราคาปิดจะอยู่ในกรอบ ±1SD ราว 68% ของวัน และ ±2SD ราว 95% · เป็นกรอบความน่าจะเป็น ไม่ใช่สัญญาณซื้อขาย</p>
      </section>

      <section class="pnl ckl" id="ckl"></section>
    </div>

    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>ข่าวแรงที่กำลังจะมา</h2><a class="gold" href="#/calendar">ปฏิทินเต็ม ›</a></div><div class="dk-ev" id="dkEv"></div></section>
    <p class="src" style="margin-top:14px">ราคาเป็นข้อมูลตัวอย่างและขยับแบบจำลองทุก 2 วินาที เพื่อสาธิตการทำงาน · วันเวลาข่าวตามปฏิทินทางการ</p>
  </div>`;

  let last = null;
  function drawBridge() {
    const q = quote(sym), nw = newsWindow(), lo = q.prev - q.sd, hi = q.prev + q.sd;
    const pos = v => Math.max(0, Math.min(100, (v + 2.5) / 5 * 100));
    const dirCls = last == null ? '' : q.px > last ? 'tick-up' : q.px < last ? 'tick-dn' : '';
    last = q.px;
    $('#bridge').innerHTML = `
      <div class="br-l">
        <div class="br-sym"><span class="live">LIVE · จำลอง</span><b>${esc(q.name)}</b><small>${esc(q.th)}</small></div>
        <div class="br-px ${dirCls}">${nf(q.px, q.d)}</div>
        <div class="br-chg"><span class="pill ${tone(q.chg)}">${q.px - q.prev >= 0 ? '▲ +' : '▼ −'}${nf(Math.abs(q.px - q.prev), q.d)} (${pct(q.chg)})</span><span class="src">เทียบราคาปิดก่อนหน้า ${nf(q.prev, q.d)}</span></div>
        <div class="br-stats">
          <div><small>กรอบวันนี้ ±1SD</small><b>${nf(lo, q.d)} – ${nf(hi, q.d)}</b></div>
          <div><small>1SD ต่อวัน</small><b>±${nf(q.sd, q.d)}</b></div>
          <div><small>ราคาอยู่ที่</small><b class="${Math.abs(q.z) > 1 ? 'gold' : ''}">${q.z >= 0 ? '+' : '−'}${nf(Math.abs(q.z), 2)} SD</b></div>
        </div>
        <div class="ruler" aria-label="ตำแหน่งราคาในกรอบ SD">
          <i class="r2" style="left:${pos(-2)}%;right:${100 - pos(2)}%"></i><i class="r1" style="left:${pos(-1)}%;right:${100 - pos(1)}%"></i>
          ${[-2, -1, 0, 1, 2].map(k => `<span class="rt" style="left:${pos(k)}%"><em>${k > 0 ? '+' : k < 0 ? '−' : ''}${Math.abs(k) || 'ปิด'}${k ? 'SD' : ''}</em><small>${nf(q.prev + k * q.sd, q.d)}</small></span>`).join('')}
          <b class="rm" style="left:${pos(q.z)}%"><span>${nf(q.px, q.d)}</span></b>
        </div>
      </div>
      <div class="br-r">
        <div class="nw ${nw.lvl}"><span class="nw-d"></span><div><b>${esc(nw.txt)}</b><small>${esc(nw.sub)}</small></div></div>
        <div class="clocks">${CLOCKS.map(([n, tz, ss, mk]) => { const c = clock(tz), open = c.wk && ss.some(([a, b]) => c.mins >= a && c.mins < b);
          return `<div class="clk ${open ? 'open' : ''}"><small>${n}</small><b>${c.txt}</b><span>${mk} ${open ? 'เปิด' : 'ปิด'}</span></div>`; }).join('')}</div>
        <div class="br-act">
          <button class="btn btn-g" type="button" id="toAI">${ic('copy', 16)} คัดลอกไปถาม AI</button>
          <a class="btn" href="${m.kind === 'stk' && m.mk === 'TH' ? `#/calc/size?sym=${sym}&p=${q.px}&sl=${nf(q.px - q.sd, 2).replace(/,/g, '')}` : '#/calc/tfex'}">${ic('scale', 16)} คำนวณขนาดไม้</a>
        </div>
      </div>`;
    $('#toAI').onclick = () => copyToAI(prompt());
  }
  function drawLevels() {
    const q = quote(sym), L = levels(q);
    let rows = '', placed = false;
    const nowRow = `<tr class="now"><td><span class="lv-d now"></span>ราคาตอนนี้</td><td class="n num">${nf(q.px, q.d)}</td><td class="n">–</td><td class="n">–</td><td></td></tr>`;
    L.forEach(l => {
      if (!placed && l.p < q.px) { rows += nowRow; placed = true; }
      const d = l.p - q.px;
      rows += `<tr><td><span class="lv-d ${l.k}"></span>${esc(l.n)}</td><td class="n num">${nf(l.p, q.d)}</td><td class="n num ${tone(d)}">${d >= 0 ? '+' : '−'}${nf(Math.abs(d), q.d)}</td>
        <td class="n num">${nf(Math.abs(d) / q.sd, 2)}</td><td class="n"><button class="ibtn sm" data-al="${l.p}" data-n="${esc(l.n)}" aria-label="แจ้งเตือนที่ ${nf(l.p, q.d)}" title="แจ้งเตือนเมื่อถึงระดับนี้">${ic('bell', 14)}</button></td></tr>`;
    });
    if (!placed) rows += nowRow;
    $('#lvBody').innerHTML = rows;
  }
  const ckScore = () => {
    const nw = newsWindow(), news = nw.lvl !== 'red', done = ITEMS.filter(([k]) => ck.on[k]).length + (news ? 1 : 0), all = ITEMS.length + 1, ok = done === all;
    return { nw, news, done, all, ok };
  };
  function drawScore() {
    const { done, all, ok } = ckScore(), b = $('#ckS'), j = $('#ckJ'); if (!b) return;
    b.className = 'ck-score ' + (ok ? 'go' : done >= all - 1 ? 'near' : '');
    b.innerHTML = `<b>${done}/${all}</b><span>${ok ? 'ครบทุกข้อ · พร้อมตามแผน' : `ยังขาด ${all - done} ข้อ · รอให้ครบก่อนเข้าไม้`}</span><i style="--w:${done / all * 100}%"></i>`;
    j.classList.toggle('btn-g', ok); j.href = `#/journal?sym=${sym}&side=${ck.side}&p=${quote(sym).px}&chk=${done}`;
  }
  function drawCk() {
    const { nw, news } = ckScore();
    $('#ckl').innerHTML = `<div class="pnl-h"><h2>เช็กลิสต์ก่อนเข้าไม้</h2><div class="seg sm" role="group" aria-label="ฝั่ง"><button type="button" data-side="L" class="${ck.side === 'L' ? 'on long' : ''}">Long</button><button type="button" data-side="S" class="${ck.side === 'S' ? 'on short' : ''}">Short</button></div></div>
      <div id="ckS"></div>
      <ul class="ck">${ITEMS.map(([k, t, s]) => `<li><label><input type="checkbox" data-ck="${k}" ${ck.on[k] ? 'checked' : ''}><span class="bx-c">${ic('check', 14)}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span></label></li>`).join('')}
        <li class="auto"><label><input type="checkbox" disabled ${news ? 'checked' : ''}><span class="bx-c">${ic('check', 14)}</span><span><b>ไม่อยู่ในช่วงข่าวแรง ±30 นาที</b><small>${news ? 'ตรวจจากปฏิทินข่าวให้อัตโนมัติ' : esc(nw.sub)}</small></span></label></li></ul>
      <a class="btn" id="ckJ" style="width:100%;margin-top:14px" href="#/journal">${ic('journal', 16)} บันทึกไม้นี้ลงสมุดเทรด</a>`;
    drawScore();
  }
  function drawEv() {
    const now = Date.now(), ev = calendar().filter(e => e.imp === 3 && !e.allDay && e.t > now - 30 * 60e3).slice(0, 4);
    $('#dkEv').innerHTML = ev.map(e => `<div class="ev-i"><span class="ev-t"><b>${thTime(e.t)}</b><small>${thDate(e.t)}</small></span><span><b>${esc(e.name)}</b><small>${esc(e.en)}${e.fc ? ' · คาด ' + esc(e.fc) : ''}</small></span><span class="ev-c">${untilTxt(e.t - now)}</span></div>`).join('');
  }
  function prompt() {
    const q = quote(sym), nw = newsWindow(), miss = ITEMS.filter(([k]) => !ck.on[k]).map(([, t]) => t);
    const near = levels(q).map(l => ({ ...l, d: l.p - q.px })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d)).slice(0, 4);
    return [`ช่วยตรวจแผนเทรดนี้ให้หน่อย (ตัวเลขเป็นข้อมูลตัวอย่างจาก Super Trader Private)`,
      `สินทรัพย์: ${q.name} (${q.th}) ราคา ${nf(q.px, q.d)} (${pct(q.chg)} จากราคาปิด ${nf(q.prev, q.d)})`,
      `กรอบคาดหมายวันนี้ ±1SD: ${nf(q.prev - q.sd, q.d)} – ${nf(q.prev + q.sd, q.d)} (1SD ≈ ${nf(q.sd, q.d)}) ตอนนี้ราคาอยู่ที่ ${nf(q.z, 2)} SD`,
      `ระดับใกล้ที่สุด: ${near.map(l => `${l.n} ${nf(l.p, q.d)}`).join(', ')}`,
      `ข่าว: ${nw.txt}${nw.sub ? ' · ' + nw.sub : ''}`,
      `ฝั่งที่คิดจะเข้า: ${ck.side === 'L' ? 'Long (ซื้อ)' : 'Short (ขาย)'} · เช็กลิสต์ที่ยังไม่ผ่าน: ${miss.length ? miss.join(', ') : 'ไม่มี'}`,
      `คำถาม: จุดเข้า จุดตัดขาดทุน เป้าหมาย และความเสี่ยงที่ควรระวังของไม้นี้คืออะไร ตอบเป็นข้อสั้นๆ`].join('\n');
  }

  drawBridge(); drawLevels(); drawCk(); drawEv();
  $('#ckl').addEventListener('change', e => { const k = e.target.dataset.ck; if (!k) return; ck.on[k] = e.target.checked; saveCk(); drawScore(); });
  $('#ckl').addEventListener('click', e => { const b = e.target.closest('[data-side]'); if (!b) return; ck.side = b.dataset.side; saveCk(); [...b.parentElement.children].forEach(x => x.className = x === b ? 'on ' + (ck.side === 'L' ? 'long' : 'short') : ''); drawScore(); });
  $('#lvBody').addEventListener('click', e => { const b = e.target.closest('[data-al]'); if (b) addAlert(sym, +b.dataset.al, b.dataset.n); });
  $('#dkGo').addEventListener('submit', e => { e.preventDefault(); const v = e.target.querySelector('input').value.trim().toUpperCase(); if (meta(v)) location.hash = '#/desk/' + v; });

  let n = 0;
  const off = subscribe(() => { drawBridge(); drawLevels(); if (++n % 15 === 0) { if (!$('#ckl').contains(document.activeElement)) drawCk(); else drawScore(); drawEv(); } });
  return () => off();
}
