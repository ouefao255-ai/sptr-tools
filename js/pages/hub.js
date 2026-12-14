// public hub: skyline hero + search, market pulse, 6 categories, game/card promos, tool directory, how-to, about, member call-out
import { $, $$, esc, nf, pct, tone, thDate, thTime, untilTxt } from '../util.js';
import { ic, ART } from '../icons.js';
import { CATS, TOOLS, INDICES, indexSpark, nextBig, universe } from '../data.js';
import { spark } from '../chart.js';
import { toolCard, openLogin, logo } from '../ui.js';
import { member } from '../util.js';
import { funds } from '../demo.js';

export const title = '';
export function render(el) {
  const m = member.get();
  const pulse = INDICES.filter(i => ['SET', 'SPX', 'XAU', 'USDTHB'].includes(i.id));
  const quick = ['brief', 'screener', 'calendar', 'size', 'funds', 'game'].map(id => TOOLS.find(t => t.id === id)).filter(Boolean);
  const nFree = TOOLS.filter(t => !t.member).length;
  el.innerHTML = `
  <section class="hero">
    <div class="sky-bg"></div>
    <div class="hero-in">
      <div>
        <h1>เทรดอย่างมีแผน<br>ด้วย<em>เครื่องมือชุดเดียวกับในห้องเรียน</em></h1>
        <div class="en-sub" style="margin-top:12px">Super Trader Republic · Investment Tools</div>
        <hr class="glow-line">
        <p class="lead">ดูตลาดโลก คัดหุ้น ค้นหา DR · DW · Block Trade คัดกองทุน วางแผนพอร์ต และคำนวณขนาดไม้ ครบในที่เดียวสำหรับสมาชิก Supertrader</p>
        <div class="srch">
          <label class="srch-box">${ic('search', 20)}<input id="q" type="search" placeholder="ค้นหาเครื่องมือ หุ้น หรือกองทุน เช่น PTT, NVDA, ทอง" autocomplete="off" aria-label="ค้นหา"><kbd>/</kbd></label>
          <a class="btn btn-g btn-l" href="#/ai">${ic('spark', 18)} Ask AI</a>
          <div class="srch-res" id="qres" role="listbox"></div>
        </div>
        <div class="hero-x">${quick.map(t => `<a class="chip" href="${esc(t.href)}">${ic(t.icon, 14)} ${esc(t.name)}</a>`).join('')}</div>
        <div class="hero-stats">
          <div><b>${TOOLS.length}</b><span>เครื่องมือ</span></div>
          <div><b>${CATS.length}</b><span>หมวด: ตลาด · หุ้น · อนุพันธ์ · กองทุน · วางแผน · เรียนรู้</span></div>
          <div><b>${nFree}</b><span>เครื่องมือใช้ได้ทุกคน</span></div>
        </div>
      </div>
      <div class="pulse-card">
        <div class="ph"><span class="live">MARKET PULSE</span><a class="gold" href="#/market">ดูสรุปตลาด ›</a></div>
        <div class="mini">${pulse.map(i => `<a href="#/market/performance"><span class="nm"><b>${esc(i.name)}</b><span class="${tone(i.chg)} num">${pct(i.chg)}</span></span>
          <span class="px">${nf(i.last, i.d)}</span>${spark(indexSpark(i.id, i.chg), { h: 26 })}</a>`).join('')}</div>
        <a class="nextev" href="#/calendar" id="nextev"></a>
        <div class="src" style="margin-top:10px">ตัวเลขดัชนีเป็นข้อมูลตัวอย่าง · วันเวลาข่าวตามปฏิทินทางการ</div>
      </div>
    </div>
  </section>

  <div class="wrap">
    <div class="sec">
      <div class="sec-h"><div><div class="eyebrow">เริ่มจากสิ่งที่อยากทำ</div><h2>6 หมวดเครื่องมือ</h2><p>จากภาพใหญ่ของตลาด ลงไปถึงหุ้นรายตัว อนุพันธ์ กองทุน และการวางแผนไม้</p></div>
        <a class="btn" href="#/tools">เครื่องมือทั้งหมด ›</a></div>
      <div class="cats c6">${CATS.map(c => `
        <article class="cat">
          <div class="cat-art"><span class="no">${c.no}</span>${ART[c.art] || ''}</div>
          <div class="cat-b"><h3>${esc(c.name)}</h3><div class="en-sub" style="font-size:10.5px;color:var(--ink3)">${esc(c.en)}</div><p>${esc(c.sub)}</p></div>
          <ul>${TOOLS.filter(t => t.cat === c.id).map(t => `<li><a href="${esc(t.href)}"><span class="ic">${ic(t.icon, 16)}</span>
            <span>${esc(t.name)}<small>${esc(t.en)}</small></span>${t.member && !m ? ic('lock', 14, 'arr') : `<span class="arr">›</span>`}</a></li>`).join('')}</ul>
        </article>`).join('')}
      </div>
    </div>

    <div class="sec">
      <div class="promo">
        <a href="#/game"><div class="en-sub">Trader Tower · Chart Game</div><h3>ปีนตึกนักเทรด 10 ชั้น</h3>
          <p>อ่านกราฟจริงที่ซ่อนอนาคตไว้ แล้วตัดสินใจ Long, Short หรือรอ มี 3 ชีวิต ฝึกวินัย Stop Loss ไปพร้อมกัน</p></a>
        <a class="g" href="#/fortune"><div class="en-sub" style="color:#ffd760">Trader's Card · Daily</div><h3>ไพ่เทรดเดอร์ประจำวัน</h3>
          <p>เลือก 1 ใน 3 ใบ รับข้อคิดวินัยประจำวัน พร้อมวอลเปเปอร์มือถือ (เพื่อความบันเทิง ไม่ใช่คำแนะนำการลงทุน)</p></a>
      </div>
    </div>

    <div class="sec" id="tools">
      <div class="sec-h"><div><div class="eyebrow">Tools</div><h2>ค้นหาตามหมวด</h2><p>กรองตามหมวด หรือพิมพ์ค้นหาด้านบน · ไอคอนกุญแจคือเครื่องมือสำหรับสมาชิก</p></div>
        <div class="chips" id="tchips">${[['all', 'ทั้งหมด'], ...CATS.map(c => [c.id, c.name]), ['free', 'ใช้ได้ทุกคน']].map(([k, t], i) =>
          `<button class="chip ${i ? '' : 'on'}" data-c="${k}">${esc(t)} <b>${k === 'all' ? TOOLS.length : k === 'free' ? nFree : TOOLS.filter(x => x.cat === k).length}</b></button>`).join('')}</div></div>
      <div class="tools" id="tgrid">${TOOLS.map(toolCard).join('')}</div>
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

    <div class="sec">
      <div class="about">
        <div><div class="eyebrow">About</div><h2 style="margin:4px 0 8px">เครื่องมือจากห้องเรียน Super Trader Republic</h2>
          <p class="muted">สร้างจากขั้นตอนที่สอนในคอร์ส: วางแผนก่อนเข้า กำหนดความเสี่ยงต่อไม้ และจดบันทึกทุกครั้ง เครื่องมือทุกตัวคำนวณในเครื่องของผู้ใช้ ไม่ส่งข้อมูลพอร์ตออกไปที่ไหน</p>
          <a class="btn" href="#/join">ดูสิทธิ์สมาชิก ›</a></div>
        <div class="num3"><div><b>${TOOLS.length}</b><span>เครื่องมือ</span></div><div><b>${TOOLS.length - nFree}</b><span>สำหรับสมาชิก</span></div><div><b>5</b><span>ตลาด: หุ้นไทย · US · TFEX · ทอง · กองทุน</span></div></div>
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
        : `<button class="btn btn-g btn-l" id="ctaLogin">เข้าสู่ระบบสมาชิก</button><a class="btn btn-l" href="#/join">สนใจสมัครเรียน</a>`}</div>
    </section>
  </div>`;

  $('#ctaLogin', el)?.addEventListener('click', () => openLogin());

  // next big news countdown (ticks every 30 s)
  const tick = () => {
    const e = nextBig(), box = $('#nextev', el); if (!e || !box) return;
    box.innerHTML = `<span class="cd">${untilTxt(e.t - Date.now())}</span><span class="t">${esc(e.name)}<small>${esc(e.en)} · ${thDate(e.t)} ${thTime(e.t)} น. (เวลาไทย)</small></span><span class="go">ปฏิทิน ›</span>`;
  };
  tick(); const timer = setInterval(tick, 30e3);

  // category filter
  const chips = $('#tchips', el), grid = $('#tgrid', el);
  chips.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    $$('.chip', chips).forEach(c => c.classList.toggle('on', c === b));
    const c = b.dataset.c;
    grid.innerHTML = TOOLS.filter(t => c === 'all' || (c === 'free' ? !t.member : t.cat === c)).map(toolCard).join('');
  });

  // search: tools + stocks
  const q = $('#q', el), res = $('#qres', el);
  let act = 0, items = [];
  const norm = s => String(s).toLowerCase();
  const find = v => {
    const k = norm(v.trim()); if (!k) return [];
    const tools = TOOLS.filter(t => norm(t.name + ' ' + t.en + ' ' + t.desc + ' ' + t.id).includes(k) || (k.includes('ทอง') && t.id === 'gold'))
      .map(t => ({ href: t.href, html: `<span class="ic gold">${ic(t.icon, 18)}</span><span>${esc(t.name)}</span><span class="k">เครื่องมือ</span>` }));
    const stocks = universe().filter(s => norm(s.sym).startsWith(k) || norm(s.name).includes(k) || norm(s.nameEn).includes(k)).slice(0, 6)
      .map(s => ({ href: '#/stock/' + s.sym, html: `${logo(s, 26)}<span><b class="num">${esc(s.sym)}</b> <span class="muted">${esc(s.name)}</span></span><span class="k">${s.mk === 'TH' ? 'หุ้นไทย' : 'หุ้นสหรัฐ'}</span>` }));
    const fds = funds().filter(f => norm(f.code).includes(k) || norm(f.name).includes(k)).slice(0, 3)
      .map(f => ({ href: '#/funds?f=' + f.code, html: `<span class="ic gold">${ic('pie', 18)}</span><span><b class="num">${esc(f.code)}</b> <span class="muted">${esc(f.name)}</span></span><span class="k">กองทุน</span>` }));
    return [...tools, ...stocks, ...fds].slice(0, 10);
  };
  const draw = () => {
    items = find(q.value);
    if (!q.value.trim()) { res.classList.remove('open'); return; }
    res.innerHTML = items.length ? items.map((it, i) => `<a href="${esc(it.href)}" class="${i === act ? 'act' : ''}" role="option">${it.html}</a>`).join('')
      : `<div class="empty">ไม่พบ "${esc(q.value)}" ลองพิมพ์ชื่อหุ้น เช่น PTT หรือชื่อเครื่องมือ เช่น คำนวณ</div>`;
    res.classList.add('open');
  };
  q.addEventListener('input', () => { act = 0; draw(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { act = Math.min(items.length - 1, act + 1); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { act = Math.max(0, act - 1); draw(); e.preventDefault(); }
    else if (e.key === 'Enter' && items[act]) location.hash = items[act].href.slice(1);
    else if (e.key === 'Escape') { q.value = ''; draw(); }
  });
  const outside = e => { if (!e.target.closest('.srch')) res.classList.remove('open'); };
  const slash = e => { if (e.key === '/' && document.activeElement !== q && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); q.focus(); } };
  document.addEventListener('click', outside); document.addEventListener('keydown', slash);
  return () => { clearInterval(timer); document.removeEventListener('click', outside); document.removeEventListener('keydown', slash); };
}
