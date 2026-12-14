// economic calendar in Thai time: next big release countdown, week view, filters
import { $, $$, esc, thDate, thTime, thIso, thDow, isoDate, untilTxt, TH_DAY, TH_M } from '../util.js';
import { calendar, nextBig } from '../data.js';

export const title = 'ปฏิทินข่าว';
let wk = 0, imp = 2, cc = 'all';

export function render(el) {
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Economic Calendar</div><h1>ปฏิทินข่าวเศรษฐกิจ</h1>
      <p>ข่าวที่ทำให้หุ้น ทอง และค่าเงินแกว่งแรง แสดงเป็นเวลาไทยทั้งหมด (ปรับเวลาออมแสงของสหรัฐให้แล้ว)</p></div></div>
    <div class="cdhero" id="cd"></div>
    <div class="note" style="margin:14px 0 20px">วันเวลาประกาศ NFP, CPI, FOMC และวันหยุดตลาดหุ้นไทยอ้างอิงปฏิทินทางการ ข่าวอื่นวางตามรอบปกติ (อาจคลาดเคลื่อน) · ตัวเลขก่อนหน้า คาดการณ์ และประกาศจริงเป็นตัวอย่าง</div>
    <section class="pnl">
      <div class="pnl-h">
        <div class="wk"><button class="ibtn" id="prev" aria-label="สัปดาห์ก่อน">‹</button><b id="wkl"></b><button class="ibtn" id="next" aria-label="สัปดาห์ถัดไป">›</button>
          <button class="chip" id="today">สัปดาห์นี้</button></div>
        <div class="chips">
          <div class="seg" id="imp">${[[1, 'ทั้งหมด'], [2, 'กลาง–สูง'], [3, 'สูงเท่านั้น']].map(([k, t]) => `<button data-i="${k}" class="${k === imp ? 'on' : ''}">${t}</button>`).join('')}</div>
          <div class="seg" id="cc">${[['all', 'ทุกประเทศ'], ['US', 'สหรัฐ'], ['TH', 'ไทย']].map(([k, t]) => `<button data-c="${k}" class="${k === cc ? 'on' : ''}">${t}</button>`).join('')}</div>
        </div>
      </div>
      <div class="ev ev-h"><span>เวลา</span><span>ประเทศ</span><span class="ip">ผลกระทบ</span><span>รายการ</span><span class="v pv">ก่อนหน้า</span><span class="v fc">คาดการณ์</span><span class="v">ประกาศจริง</span></div>
      <div id="days"></div>
    </section>
  </div>`;

  const cd = () => {
    const e = nextBig(), box = $('#cd', el); if (!e) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="big">${untilTxt(e.t - Date.now())}<small>ข่าวแรงถัดไป</small></div>
      <div><h2>${esc(e.name)}</h2><p>${esc(e.en)} · ${TH_DAY[thDow(e.t)]} ${thDate(e.t, true)} เวลา ${thTime(e.t)} น.</p></div>
      <div class="rule"><b>กติกาที่แนะนำ</b>งดเปิดออเดอร์ใหม่ 15 นาทีก่อนและหลังข่าวสีแดง และเลื่อน Stop Loss ให้รัดกุมก่อนประกาศ</div>`;
  };

  const draw = () => {
    const now = Date.now(), dow = (thDow(now) + 6) % 7;                 // 0 = Monday
    const mon = isoDate(thIso(now)) - dow * 864e5 + wk * 7 * 864e5, sun = mon + 7 * 864e5;
    const a = new Date(mon + 7 * 3600e3), b = new Date(sun - 864e5 + 7 * 3600e3);
    $('#wkl', el).textContent = `${a.getUTCDate()} ${a.getUTCMonth() === b.getUTCMonth() ? '' : TH_M[a.getUTCMonth()] + ' '}– ${b.getUTCDate()} ${TH_M[b.getUTCMonth()]} ${b.getUTCFullYear() + 543}`;
    const nb = nextBig(now);
    const evs = calendar().filter(e => e.t >= mon && e.t < sun && e.imp >= (e.k === 'HOL' ? 1 : imp) && (cc === 'all' || e.c === cc));
    let html = '';
    for (let d = 0; d < 7; d++) {
      const d0 = mon + d * 864e5, list = evs.filter(e => e.t >= d0 && e.t < d0 + 864e5);
      if (!list.length && d >= 5) continue;
      const isToday = thIso(d0) === thIso(now);
      html += `<div class="day"><div class="day-h ${isToday ? 'today' : ''}"><b>วัน${TH_DAY[(d + 1) % 7]}</b><span>${thDate(d0, true)}</span>${isToday ? '<span class="tdy">วันนี้</span>' : ''}${list.length ? '' : '<span class="nil">ไม่มีข่าวตามตัวกรอง</span>'}</div>` +
        (list.length ? list.map(e => `<div class="ev ${e.t + 15 * 60e3 < now ? 'past' : ''} ${e === nb ? 'next' : ''}">
          <span class="tm">${e.allDay ? 'ทั้งวัน' : thTime(e.t)}</span><span class="cc">${e.c}</span>
          <span class="imp i${e.imp}" title="ผลกระทบ ${['', 'ต่ำ', 'กลาง', 'สูง'][e.imp]}"><i></i><i></i><i></i></span>
          <span class="nm"><b>${esc(e.name)}</b><small>${esc(e.en)}</small></span>
          <span class="v pv">${esc(e.prev || '')}</span><span class="v fc">${esc(e.fc || '')}</span><span class="v ${actTone(e)}">${esc(e.act || (e.fc && e.t > now ? '–' : ''))}</span></div>`).join('')
          : '') + '</div>';
    }
    $('#days', el).innerHTML = html || '<div class="empty-d">ไม่มีข่าวในสัปดาห์นี้</div>';
  };
  cd(); draw();
  const timer = setInterval(() => { cd(); }, 30e3);
  $('#prev', el).onclick = () => { wk--; draw(); };
  $('#next', el).onclick = () => { wk++; draw(); };
  $('#today', el).onclick = () => { wk = 0; draw(); };
  $('#imp', el).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; imp = +b.dataset.i; $$('#imp button', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#cc', el).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cc = b.dataset.c; $$('#cc button', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  return () => clearInterval(timer);
}

// colour the actual vs forecast (higher = green for most; for claims/unemployment/CPI higher is "worse" for the economy, show neutral gold)
function actTone(e) {
  if (!e.act || !e.fc) return '';
  const a = parseFloat(e.act), f = parseFloat(e.fc); if (!Number.isFinite(a) || !Number.isFinite(f) || a === f) return '';
  return ['CLAIMS', 'UNEMP', 'CPI'].includes(e.k) ? 'gold' : a > f ? 'up' : 'dn';
}
