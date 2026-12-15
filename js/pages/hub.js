// home: skyline hero (search opens Ctrl+K), market pulse, ticker tape, your shortcuts, a trader's day timeline, bento categories, promos, guide, member call-out
import { $, esc, nf, pct, tone, thDate, thTime, untilTxt, member } from '../util.js';
import { ic, ART } from '../icons.js';
import { CATS, TOOLS, INDICES, indexSpark, nextBig, SET_HOLIDAYS } from '../data.js';
import { spark } from '../chart.js';
import { openLogin } from '../ui.js';
import { assets } from '../demo.js';
import { pins, recent, toolById } from '../shell.js';

export const title = '';

// [minutes after midnight (Bangkok), time label, what happens, what to do, tool]
const DAY = [
  [360, '06:00', 'สรุปตลาดเช้า', 'ตลาดโลกเมื่อคืน และ Top 5 Insights', 'brief'],
  [570, '09:30', 'เตรียมแผนก่อนเปิด', 'หุ้นที่เข้าสัญญาณเด่นวันนี้', 'picks'],
  [600, '10:00', 'SET เปิดภาคเช้า', 'คำนวณขนาดไม้ก่อนส่งคำสั่ง', 'size'],
  [870, '14:30', 'SET เปิดภาคบ่าย', 'หา DW ที่เหมาะกับมุมมอง', 'dw'],
  [990, '16:30', 'ตลาดปิด', 'ทบทวนวงจรกลุ่มอุตสาหกรรม', 'rotation'],
  [1080, '18:00', 'สรุปตลาดเย็น', 'ข่าวสำคัญที่ต้องติดตาม', 'brief'],
  [1230, '20:30', 'ข่าวเศรษฐกิจสหรัฐ', 'NFP · CPI · FOMC เวลาไทย', 'calendar'],
  [1290, '21:30', 'ตลาดสหรัฐเปิด', 'ลงทุนหุ้นสหรัฐผ่าน DR', 'dr'],
];

export function render(el) {
  const m = member.get();
  const pulse = INDICES.filter(i => ['SET', 'SPX', 'XAU', 'USDTHB'].includes(i.id));
  const quick = ['brief', 'screener', 'calendar', 'size', 'funds', 'game'].map(toolById).filter(Boolean);
  const tick = assets().map(a => `<a href="#/market/performance"><b>${esc(a.id)}</b><span>${nf(a.last, a.d)}</span><span class="${tone(a.chg)}">${pct(a.chg)}</span></a>`).join('');

  el.innerHTML = `
  <section class="hero">
    <div class="sky-bg"></div>
    <div class="hero-in">
      <div>
        <div class="en-sub">Super Trader Republic · Private Members</div>
        <h1 style="margin-top:14px">เทรดอย่างมีแผน<br><em>ด้วยเครื่องมือชุดเดียว<br>กับในห้องเรียน</em></h1>
        <hr class="glow-line">
        <p class="lead">ตลาดโลก หุ้น DR · DW · Block Trade กองทุน และเครื่องคำนวณ ${TOOLS.length} ตัวในที่เดียว ค้นหาอะไรก็ได้ด้วยช่องเดียว</p>
        <button class="hero-search" type="button" data-cmdk>${ic('search', 20)}<span>ค้นหาเครื่องมือ หุ้น หรือกองทุน<em class="ex"> เช่น PTT, ปันผล, ภาษี</em></span><kbd>Ctrl K</kbd></button>
        <div class="hero-act"><span class="lbl">ยอดนิยม</span>${quick.map(t => `<a href="${esc(t.href)}">${ic(t.icon, 14)} ${esc(t.name)}</a>`).join('')}</div>
      </div>
      <div class="pulse-card">
        <div class="ph"><span class="live">MARKET PULSE</span><a class="gold" href="#/market">สรุปตลาด ›</a></div>
        <div class="mini">${pulse.map(i => `<a href="#/market/performance"><span class="nm"><b>${esc(i.name)}</b><span class="${tone(i.chg)} num">${pct(i.chg)}</span></span>
          <span class="px">${nf(i.last, i.d)}</span>${spark(indexSpark(i.id, i.chg), { h: 26 })}</a>`).join('')}</div>
        <a class="nextev" href="#/calendar" id="nextev"></a>
        <div class="src" style="margin-top:10px">ตัวเลขดัชนีเป็นข้อมูลตัวอย่าง · วันเวลาข่าวตามปฏิทินทางการ</div>
      </div>
    </div>
  </section>
  <div class="ticker" aria-label="ราคาตลาดโลก (ข้อมูลตัวอย่าง)"><div class="ticker-t">${tick}${tick}</div></div>

  <div class="wrap">
    <div class="sec" id="mine"></div>

    <div class="sec">
      <div class="day" id="day"></div>
    </div>

    <div class="sec">
      <div class="sec-h"><div><div class="eyebrow">The Collection</div><h2>6 หมวดเครื่องมือ</h2><p>จากภาพใหญ่ของตลาด ลงไปถึงหุ้นรายตัว อนุพันธ์ กองทุน และการวางแผนไม้</p></div>
        <a class="btn" href="#/tools">${ic('grid', 16)} เครื่องมือทั้งหมด</a></div>
      <div class="bento">${CATS.map((c, i) => {
        const ts = TOOLS.filter(t => t.cat === c.id), lg = i < 2, show = ts.slice(0, lg ? 8 : 4);
        return `<article class="bx${lg ? ' lg' : ''}">
          <div class="bx-art"><span class="bx-no">${c.no}</span><span class="bx-ct">${ts.length} ITEMS</span>${ART[c.art] || ''}</div>
          <div class="bx-b"><h3>${esc(c.name)}</h3><span class="en-sub">${esc(c.en)}</span><p>${esc(c.sub)}</p></div>
          <ul>${show.map(t => `<li><a href="${esc(t.href)}">${ic(t.icon, 16)}<span>${esc(t.name)}</span>${t.member && !m ? `<i class="lk">${ic('lock', 12)}</i>` : ''}</a></li>`).join('')}</ul>
          <div class="bx-f"><span>${ts.length > show.length ? `+${ts.length - show.length} เครื่องมือ` : `${ts.filter(t => !t.member).length} ตัวใช้ได้ทุกคน`}</span><a href="#/tools?cat=${c.id}">เปิดหมวด ›</a></div>
        </article>`;
      }).join('')}</div>
    </div>

    <div class="sec">
      <div class="promo">
        <a href="#/game"><div class="en-sub">Trader Tower · Chart Game</div><h3>ปีนตึกนักเทรด 10 ชั้น</h3>
          <p>อ่านกราฟที่ซ่อนอนาคตไว้ แล้วตัดสินใจ Long, Short หรือรอ มี 3 ชีวิต ฝึกวินัย Stop Loss ไปพร้อมกัน</p></a>
        <a class="g" href="#/fortune"><div class="en-sub" style="color:#ffd760">Trader's Card · Daily</div><h3>ไพ่เทรดเดอร์ประจำวัน</h3>
          <p>เลือก 1 ใน 3 ใบ รับข้อคิดวินัยประจำวัน พร้อมวอลเปเปอร์มือถือ (เพื่อความบันเทิง ไม่ใช่คำแนะนำการลงทุน)</p></a>
      </div>
    </div>

    <div class="sec">
      <div class="guide-promo">
        <div><div class="eyebrow">How to</div><h2 style="margin:4px 0 8px">ใช้ก่อนส่งคำสั่งทุกครั้ง</h2>
          <p class="muted" style="margin:0 0 16px">ลำดับที่โค้ชแนะนำ ใช้เวลาไม่เกิน 10 นาทีต่อวัน</p>
          <ol><li><b>สรุปตลาด 06:00</b> ดูว่าตลาดโลกและกลุ่มไหนแข็ง</li><li><b>ปฏิทินข่าว</b> ช่วงข่าวแรงงดเปิดออเดอร์ใหม่</li>
            <li><b>คัดหุ้น + กราฟ</b> หาตัวที่เข้าสูตร ดูแนวรับแนวต้าน</li><li><b>คำนวณไม้</b> รู้จำนวนหุ้นและ Stop Loss ก่อนเข้าแอปซื้อขาย</li></ol></div>
        <div style="display:grid;gap:10px"><a class="btn btn-b btn-l" href="#/learn">${ic('book', 18)} เปิดคู่มือการใช้งาน</a>
          <a class="btn btn-l" href="#/learn/videos">${ic('play', 18)} วิดีโอสอน${m ? '' : ' ' + ic('lock', 14)}</a>
          <a class="btn btn-l" href="#/docs">${ic('doc', 18)} เอกสารและแบบฟอร์ม</a></div>
      </div>
    </div>

    <section class="cta">
      <div>
        <div class="eyebrow" style="color:#ffad1f">${m ? 'Member' : 'Join Supertrader'}</div>
        <h2>${m ? 'ใช้ได้ทุกเครื่องมือแล้ว' : 'สมาชิก Supertrader ใช้ได้ทุกเครื่องมือ'}</h2>
        <p>${m ? 'ดูวิดีโอสอนต่อจากที่ค้างไว้ หรือถาม Ask AI ได้ตลอด' : 'เครื่องมือหลักเปิดให้สมาชิกของสถาบัน ใช้บัญชี Google ที่ลงทะเบียนไว้เข้าสู่ระบบ'}</p>
        <ul><li>สรุปตลาด + วงจรกลุ่ม</li><li>คัดหุ้น + สัญญาณ</li><li>DR · DW · Block Trade</li><li>X-Ray พอร์ต + วางแผนเกษียณ</li><li>Ask AI</li></ul>
      </div>
      <div class="btns">${m ? `<a class="btn btn-g btn-l" href="#/learn/videos">ดูวิดีโอสอน</a><a class="btn btn-l" href="#/ai">ถาม Ask AI</a>`
        : `<button class="btn btn-g btn-l" id="ctaLogin">เข้าสู่ระบบสมาชิก</button><a class="btn btn-l" href="#/join">ดูสิทธิ์สมาชิก</a>`}</div>
    </section>
  </div>`;

  $('#ctaLogin', el)?.addEventListener('click', () => openLogin());

  // your shortcuts: pinned first, then recently used, topped up with suggestions
  const drawMine = () => {
    const p = pins.get(), r = recent.get().filter(id => !p.includes(id));
    const fill = ['brief', 'screener', 'size', 'calendar', 'funds', 'dca', 'dr', 'picks'].filter(id => !p.includes(id) && !r.includes(id));
    const list = [...p.map(id => [id, 'p']), ...r.map(id => [id, 'r']), ...fill.map(id => [id, 's'])].slice(0, 6);
    const personal = p.length + r.length > 0;
    $('#mine', el).innerHTML = `<div class="sec-h"><div><div class="eyebrow">${personal ? 'Your Shortcuts' : 'Start Here'}</div><h2>${personal ? 'ทางลัดของคุณ' : 'เริ่มต้นที่นี่'}</h2>
      <p>${personal ? 'เครื่องมือที่ปักหมุดและใช้ล่าสุด กด ★ ปักหมุด ที่หัวของแต่ละหน้าเพื่อเพิ่ม' : 'เครื่องมือที่สมาชิกใช้บ่อย เมื่อใช้งานแล้ว ส่วนนี้จะจำเครื่องมือของคุณให้อัตโนมัติ'}</p></div>
      <button class="btn" type="button" data-cmdk>${ic('search', 16)} ค้นหาทุกอย่าง <kbd>Ctrl K</kbd></button></div>
      <div class="shortcuts">${list.map(([id, k]) => { const t = toolById(id); return `<a class="sc" href="${esc(t.href)}"><span class="k ${k}">${k === 'p' ? '★ ปักหมุด' : k === 'r' ? 'ล่าสุด' : 'แนะนำ'}</span>
        <span class="ic">${ic(t.icon, 19)}</span><span><b>${esc(t.name)}</b><small>${esc(t.en)}</small></span></a>`; }).join('')}</div>`;
  };
  drawMine();

  // a trader's day: highlight what to use right now (Bangkok time)
  const drawDay = () => {
    const b = new Date(Date.now() + 7 * 3600e3), mins = b.getUTCHours() * 60 + b.getUTCMinutes(), dow = b.getUTCDay(), iso = b.toISOString().slice(0, 10);
    const off = dow === 0 || dow === 6 || SET_HOLIDAYS.includes(iso);
    let cur = -1; DAY.forEach((d, i) => { if (mins >= d[0]) cur = i; });
    const nowI = off ? -1 : cur;
    const pick = off ? toolById('xray') : toolById(DAY[Math.max(0, cur)][4]);
    const hh = String(b.getUTCHours()).padStart(2, '0') + ':' + String(b.getUTCMinutes()).padStart(2, '0');
    const nowTxt = off ? 'วันนี้ตลาดหุ้นไทยหยุด' : cur < 0 ? 'ก่อนเริ่มวัน · ถัดไป 06:00 สรุปตลาดเช้า' : DAY[cur][2];
    const box = $('#day', el); box.style.setProperty('--nowx', ((Math.max(0, nowI) + .5) / DAY.length * 100).toFixed(0) + '%');
    box.innerHTML = `<div class="day-h"><div><div class="eyebrow">A Trader's Day</div><h3>วันนี้ควรใช้เครื่องมือไหน</h3>
        <p>ไล่ตามเวลาตลาด (เวลาไทย) ${off ? 'วันหยุดเหมาะกับทบทวนพอร์ตและวางแผนระยะยาว' : 'จุดสีทองคือช่วงเวลาตอนนี้'}</p></div>
      <div class="day-now"><span class="clk">${hh}</span><span class="t">${esc(nowTxt)}<small>แนะนำ: ${esc(pick.name)}</small></span><a class="btn btn-g btn-s" href="${esc(pick.href)}">เปิด ›</a></div></div>
      <div class="track">${DAY.map((d, i) => { const t = toolById(d[4]); return `<a class="stop${!off && i < cur ? ' past' : ''}${i === nowI ? ' now' : ''}" href="${esc(t.href)}">
        ${i === nowI ? '<span class="nowlbl">NOW</span>' : ''}<span class="tm">${d[1]}</span><b>${esc(d[2])}</b><small>${esc(d[3])}</small><span class="go">${ic(t.icon, 13)} ${esc(t.name)}</span></a>`; }).join('')}</div>`;
    const tr = box.querySelector('.track'), st = box.querySelector('.stop.now');   // keep "now" in view on narrow screens without moving the page
    if (st && tr.scrollWidth > tr.clientWidth) tr.scrollLeft = st.offsetLeft - (tr.clientWidth - st.clientWidth) / 2;
  };
  drawDay();

  // next big news countdown (ticks every 30 s; the day timeline follows the clock)
  const tickEv = () => {
    const e = nextBig(), box = $('#nextev', el); if (!e || !box) return;
    box.innerHTML = `<span class="cd">${untilTxt(e.t - Date.now())}</span><span class="t">${esc(e.name)}<small>${esc(e.en)} · ${thDate(e.t)} ${thTime(e.t)} น. (เวลาไทย)</small></span><span class="go">ปฏิทิน ›</span>`;
  };
  tickEv();
  const timer = setInterval(() => { tickEv(); drawDay(); }, 30e3);
  window.addEventListener('pins-change', drawMine);
  return () => { clearInterval(timer); window.removeEventListener('pins-change', drawMine); };
}
