// พื้นที่ของฉัน (My Space): one personal dashboard — practice portfolio, watchlist movers, alerts, journal,
// course progress, today's checklist and the next big news, plus a visit streak. All from this browser's data.
import { $, esc, nf, pct, tone, member, thDate, thTime, untilTxt } from '../util.js';
import { ic } from '../icons.js';
import { nextBig } from '../data.js';
import { quote, meta, subscribe } from '../live.js';
import { watch } from '../watch.js';
import { active } from '../alerts.js';
import { value, acct, START } from '../paper.js';
import { progress, MODS } from './academy.js';
import { stats } from './journal.js';

export const title = 'พื้นที่ของฉัน';

/* visit streak: consecutive Bangkok days with a visit */
const VK = 'sptr-tools-visits';
const day = (t = Date.now()) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
export function markVisit() {
  let v = []; try { v = JSON.parse(localStorage.getItem(VK) || '[]'); } catch (e) {}
  if (v[v.length - 1] !== day()) { v.push(day()); v = v.slice(-60); try { localStorage.setItem(VK, JSON.stringify(v)); } catch (e) {} }
}
function streak() {
  let v = []; try { v = JSON.parse(localStorage.getItem(VK) || '[]'); } catch (e) {}
  let n = 0, t = Date.now(); const set = new Set(v);
  while (set.has(day(t))) { n++; t -= 864e5; }
  return { n, days: Array.from({ length: 7 }, (_, i) => set.has(day(Date.now() - (6 - i) * 864e5))) };
}
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };

export function render(el) {
  const m = member.get(), h = new Date(Date.now() + 7 * 3600e3).getUTCHours();
  const hi = h < 12 ? 'สวัสดีตอนเช้า' : h < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น';
  el.innerHTML = `<div class="wrap page me">
    <div class="me-hero">
      <div><div class="eyebrow">My Space</div><h1>${hi}${m ? ', ' + esc(m.name) : ''}</h1><p>${thDate(Date.now(), true)} · ทุกอย่างของคุณในจอเดียว</p></div>
      <div class="me-streak" id="meStreak"></div>
    </div>
    <div class="me-quick">
      <a href="#/desk">${ic('gauge', 18)}<span>ห้องเทรด</span></a><a href="#/paper">${ic('coin', 18)}<span>เทรดจำลอง</span></a><a href="#/watch">${ic('star', 18)}<span>หุ้นที่ติดตาม</span></a>
      <a href="#/journal">${ic('journal', 18)}<span>จดเทรด</span></a><a href="#/academy">${ic('book', 18)}<span>เรียนต่อ</span></a><a href="#/calendar">${ic('cal', 18)}<span>ปฏิทินข่าว</span></a>
    </div>
    <div class="me-grid">
      <section class="pnl me-c me-pf" id="mePf"></section>
      <section class="pnl me-c me-wl" id="meWl"></section>
      <section class="pnl me-c" id="meAc"></section>
      <section class="pnl me-c" id="meNews"></section>
      <section class="pnl me-c" id="meCk"></section>
      <section class="pnl me-c" id="meJr"></section>
      <section class="pnl me-c" id="meAl"></section>
    </div>
    <p class="src" style="margin-top:14px">ราคาและพอร์ตเป็นข้อมูลจำลอง · ข้อมูลทั้งหมดเก็บในเบราว์เซอร์นี้ (ของจริงจะผูกกับบัญชีสมาชิก ใช้ได้ทุกเครื่อง)</p>
  </div>`;

  const s = streak();
  $('#meStreak').innerHTML = `<b>${s.n}</b><span>วันติดต่อกัน</span><div class="me-days">${s.days.map((on, i) => `<i class="${on ? 'on' : ''}" title="${thDate(Date.now() - (6 - i) * 864e5)}"></i>`).join('')}</div>`;

  function live() {
    const v = value(), a = acct(), pos = Object.keys(a.pos).length;
    $('#mePf').innerHTML = `<div class="pnl-h"><h2>พอร์ตจำลอง</h2><a class="gold" href="#/paper">เปิด ›</a></div>
      <div class="me-big num">${nf(v.eq)}<small>บาท</small></div>
      <div class="me-sub"><span class="pill ${tone(v.ret)}">${pct(v.ret)}</span><span>${v.eq - START >= 0 ? '+' : '−'}${nf(Math.abs(v.eq - START))} จากเงินตั้งต้น</span></div>
      <div class="me-row"><div><small>เงินสด</small><b class="num">${nf(v.cash, 0)}</b></div><div><small>หุ้นที่ถือ</small><b>${pos} ตัว</b></div><div><small>กำไรยังไม่ขาย</small><b class="num ${tone(v.upl)}">${v.upl >= 0 ? '+' : '−'}${nf(Math.abs(v.upl), 0)}</b></div></div>
      ${!a.hist.length ? '<a class="btn btn-g btn-s" href="#/paper" style="margin-top:12px">เริ่มเทรดจำลองไม้แรก ›</a>' : ''}`;
    const wl = watch.get().filter(x => meta(x)).map(quote).sort((x, y) => Math.abs(y.chg) - Math.abs(x.chg)).slice(0, 5);
    $('#meWl').innerHTML = `<div class="pnl-h"><h2>หุ้นที่ติดตาม · ขยับแรงสุด</h2><a class="gold" href="#/watch">ทั้งหมด ›</a></div>
      ${wl.length ? `<ul class="me-list">${wl.map(q => `<li><a href="#/desk/${q.sym}"><b>${esc(q.name)}</b><span class="num">${nf(q.px, q.d)}</span><span class="pill ${tone(q.chg)}">${pct(q.chg)}</span></a></li>`).join('')}</ul>` : '<p class="src">ยังไม่มีรายการ</p>'}`;
  }
  live();

  const g = progress(), next = MODS.find((_, i) => !g.mods[i].ok);
  $('#meAc').innerHTML = `<div class="pnl-h"><h2>เส้นทางเรียนรู้</h2><a class="gold" href="#/academy">เปิด ›</a></div>
    <div class="me-ac"><div class="ac-ring sm" style="--p:${g.pct}"><b>${g.pct}%</b></div><div><b>ผ่าน ${g.done}/${MODS.length} บท</b><small>${next ? 'บทต่อไป: ' + esc(next.name) : 'เรียนครบแล้ว'}</small>
      ${next ? `<a class="btn btn-s" href="#/academy/${next.id}" style="margin-top:8px">เรียนต่อ ›</a>` : ''}</div></div>`;

  const ev = nextBig();
  $('#meNews').innerHTML = `<div class="pnl-h"><h2>ข่าวแรงถัดไป</h2><a class="gold" href="#/calendar">ปฏิทิน ›</a></div>
    ${ev ? `<div class="me-ev"><b class="gold num">${untilTxt(ev.t - Date.now())}</b><span>${esc(ev.name)}</span><small>${thDate(ev.t)} ${thTime(ev.t)} น. · งดเปิดไม้ใหม่ ±30 นาที</small></div>` : '<p class="src">ไม่มีข่าวแรงในปฏิทิน</p>'}`;

  const ck = read('sptr-tools-check', null), today = ck && ck.day === new Date().toDateString(), done = today ? Object.values(ck.on || {}).filter(Boolean).length : 0;
  $('#meCk').innerHTML = `<div class="pnl-h"><h2>เช็กลิสต์วันนี้</h2><a class="gold" href="#/desk${today ? '/' + ck.sym : ''}">ห้องเทรด ›</a></div>
    ${today ? `<div class="me-big num">${done}<small>/5 ข้อที่ติ๊กเอง · ${esc(ck.sym)} ${ck.side === 'L' ? 'Long' : 'Short'}</small></div><div class="me-bar"><i style="width:${done / 5 * 100}%"></i></div>`
      : '<p class="me-empty">ยังไม่ได้ทำเช็กลิสต์วันนี้ · ทำก่อนเข้าไม้ทุกครั้ง</p><a class="btn btn-s" href="#/desk">เริ่มเช็กลิสต์ ›</a>'}`;

  const J = stats(read('sptr-tools-journal', [])), ja = J.all;
  $('#meJr').innerHTML = `<div class="pnl-h"><h2>บันทึกเทรด</h2><a class="gold" href="#/journal">เปิด ›</a></div>
    ${ja.n ? `<div class="me-row"><div><small>ไม้ที่ปิด</small><b>${ja.n}</b></div><div><small>Win rate</small><b>${nf(ja.win, 0)}%</b></div><div><small>Expectancy</small><b class="${tone(ja.exp)}">${ja.exp >= 0 ? '+' : '−'}${nf(Math.abs(ja.exp), 2)}R</b></div></div>
      ${ja.n < 30 ? `<p class="src" style="margin-top:10px">อีก ${30 - ja.n} ไม้ถึงจะเริ่มเชื่อตัวเลขได้</p>` : ''}` : '<p class="me-empty">ยังไม่มีบันทึก · จดไม้แรกแล้วสถิติจะขึ้นที่นี่</p><a class="btn btn-s" href="#/journal">จดไม้แรก ›</a>'}`;

  function alerts() {
    const al = active();
    $('#meAl').innerHTML = `<div class="pnl-h"><h2>แจ้งเตือนราคา</h2><span class="src">${al.length} รายการรออยู่</span></div>
      ${al.length ? `<ul class="me-list">${al.slice(0, 4).map(a => { const q = quote(a.sym); return `<li><span><b>${esc(a.sym)}</b> ${a.dir === 'up' ? '▲' : '▼'} ${nf(a.px, q.d)}</span><span class="src">ห่าง ${pct((a.px / q.px - 1) * 100)}</span></li>`; }).join('')}</ul>`
        : '<p class="me-empty">ยังไม่มีการแจ้งเตือน · กดกระดิ่งมุมขวาบนหรือข้างระดับราคาในห้องเทรด</p>'}`;
  }
  alerts();
  let n = 0;
  const off = subscribe(() => { live(); if (++n % 3 === 0) alerts(); });
  return () => off();
}
