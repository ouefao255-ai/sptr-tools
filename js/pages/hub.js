// public hub: hero + search, market pulse, 4 categories, tool directory, how-to, member call-out
import { $, $$, esc, nf, pct, tone, thDate, thTime, untilTxt } from '../util.js';
import { ic, ART } from '../icons.js';
import { CATS, TOOLS, INDICES, indexSpark, nextBig, universe } from '../data.js';
import { spark } from '../chart.js';
import { toolCard, openLogin, logo } from '../ui.js';
import { member } from '../util.js';

export const title = '';
export function render(el) {
  const m = member.get();
  const pulse = INDICES.filter(i => ['SET', 'SPX', 'XAU', 'USDTHB'].includes(i.id));
  el.innerHTML = `
  <section class="hero">
    <div class="hero-in">
      <div>
        <div class="eyebrow">Super Trader Republic · Member Tools</div>
        <h1>เทรดอย่างมีแผน<br>ด้วย<em>เครื่องมือชุดเดียวกับในห้องเรียน</em></h1>
        <p class="lead">ดูตลาด หาหุ้น คำนวณขนาดไม้ และทบทวนบทเรียน ครบในที่เดียว สำหรับสมาชิก Supertrader ทั้งหุ้นไทย หุ้นสหรัฐ TFEX Block Trade และทองคำ</p>
        <div class="srch">
          <label class="srch-box">${ic('search', 20)}<input id="q" type="search" placeholder="ค้นหาเครื่องมือ หรือชื่อหุ้น เช่น PTT, NVDA, ทอง" autocomplete="off" aria-label="ค้นหา"><kbd>/</kbd></label>
          <a class="btn btn-g btn-l" href="#/ai">${ic('spark', 18)} Ask AI</a>
          <div class="srch-res" id="qres" role="listbox"></div>
        </div>
        <div class="hero-stats">
          <div><b>${TOOLS.length}</b><span>เครื่องมือ</span></div>
          <div><b>5</b><span>ตลาด: หุ้นไทย · US · TFEX · Block Trade · ทอง</span></div>
          <div><b>${universe().length}</b><span>หุ้นในตัวคัดกรอง (ตัวอย่าง)</span></div>
        </div>
      </div>
      <div class="pulse-card">
        <div class="ph"><span class="live">MARKET PULSE</span><a class="gold" href="#/market">ดูภาพรวม ›</a></div>
        <div class="mini">${pulse.map(i => `<a href="#/market"><span class="nm"><b>${esc(i.name)}</b><span class="${tone(i.chg)} num">${pct(i.chg)}</span></span>
          <span class="px">${nf(i.last, i.d)}</span>${spark(indexSpark(i.id, i.chg), { h: 26 })}</a>`).join('')}</div>
        <a class="nextev" href="#/calendar" id="nextev"></a>
        <div class="src" style="margin-top:10px">ตัวเลขดัชนีเป็นข้อมูลตัวอย่าง · วันเวลาข่าวตามปฏิทินทางการ</div>
      </div>
    </div>
  </section>

  <div class="wrap">
    <div class="sec">
      <div class="sec-h"><div><div class="eyebrow">เริ่มจากสิ่งที่อยากทำ</div><h2>4 ขั้นของการเทรดอย่างมีแผน</h2></div></div>
      <div class="cats">${CATS.map(c => `
        <article class="cat">
          <div class="cat-art"><span class="no">${c.no}</span>${ART[c.art]}</div>
          <div class="cat-b"><h3>${esc(c.name)}</h3><p>${esc(c.sub)}</p></div>
          <ul>${TOOLS.filter(t => t.cat === c.id).map(t => `<li><a href="${esc(t.href)}"><span class="ic">${ic(t.icon, 16)}</span>
            <span>${esc(t.name)}<small>${esc(t.en)}</small></span>${t.member && !m ? ic('lock', 14, 'arr') : `<span class="arr">›</span>`}</a></li>`).join('')}</ul>
        </article>`).join('')}
      </div>
    </div>

    <div class="sec" id="tools">
      <div class="sec-h"><div><div class="eyebrow">Tools</div><h2>เครื่องมือทั้งหมด</h2><p>เลือกตามหมวด หรือพิมพ์ค้นหาด้านบน</p></div>
        <div class="chips" id="tchips">${[['all', 'ทั้งหมด'], ...CATS.map(c => [c.id, c.name])].map(([k, t], i) =>
          `<button class="chip ${i ? '' : 'on'}" data-c="${k}">${esc(t)} <b>${k === 'all' ? TOOLS.length : TOOLS.filter(x => x.cat === k).length}</b></button>`).join('')}</div></div>
      <div class="tools" id="tgrid">${TOOLS.map(toolCard).join('')}</div>
    </div>

    <div class="sec">
      <div class="sec-h"><div><div class="eyebrow">How to</div><h2>ใช้ก่อนส่งคำสั่งทุกครั้ง</h2><p>ลำดับที่โค้ชแนะนำ: ดูข่าว → ดูกราฟ → คำนวณไม้ → ค่อยเข้าแอปซื้อขาย</p></div><a class="btn" href="#/learn">เปิดคู่มือการใช้งาน ›</a></div>
      <div class="steps">
        <div class="step"><h3>เช็กข่าวสำคัญ</h3><p>เปิดปฏิทินข่าว ดูว่าวันนี้มี NFP, CPI หรือ FOMC ไหม ช่วงข่าวแรงให้งดเข้าออเดอร์ใหม่</p></div>
        <div class="step"><h3>ดูกราฟและแนวรับแนวต้าน</h3><p>คัดหุ้นที่เข้าเงื่อนไข เปิดกราฟ ดูว่าราคาอยู่ใกล้แนวรับหรือแนวต้าน แล้วกำหนดจุด Stop Loss</p></div>
        <div class="step"><h3>คำนวณขนาดไม้</h3><p>ใส่ทุน ความเสี่ยงต่อไม้ ราคาเข้า และ Stop Loss ระบบบอกจำนวนหุ้นหรือสัญญาที่เปิดได้</p></div>
      </div>
    </div>

    <section class="cta">
      <div>
        <div class="eyebrow" style="color:#d4b06a">${m ? 'Member' : 'Join Supertrader'}</div>
        <h2>${m ? 'ใช้ได้ทุกเครื่องมือแล้ว' : 'สมาชิก Supertrader ใช้ได้ทุกเครื่องมือ'}</h2>
        <p>${m ? 'ดูวิดีโอสอนต่อจากที่ค้างไว้ หรือถาม Ask AI ได้ตลอด' : 'เครื่องมือหลักเปิดให้สมาชิกของสถาบัน ใช้บัญชี Google ที่ลงทะเบียนไว้เข้าสู่ระบบ'}</p>
        <ul><li>คัดกรองหุ้น + กราฟ</li><li>TFEX / Block Trade / ทองคำ</li><li>Ask AI</li><li>วิดีโอสอนและ Coaching ย้อนหลัง</li></ul>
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
    grid.innerHTML = TOOLS.filter(t => b.dataset.c === 'all' || t.cat === b.dataset.c).map(toolCard).join('');
  });

  // search: tools + stocks
  const q = $('#q', el), res = $('#qres', el);
  let act = 0, items = [];
  const norm = s => String(s).toLowerCase();
  const find = v => {
    const k = norm(v.trim()); if (!k) return [];
    const tools = TOOLS.filter(t => norm(t.name + ' ' + t.en + ' ' + t.desc).includes(k) || (k.includes('ทอง') && t.id === 'gold'))
      .map(t => ({ href: t.href, html: `<span class="ic gold">${ic(t.icon, 18)}</span><span>${esc(t.name)}</span><span class="k">เครื่องมือ</span>` }));
    const stocks = universe().filter(s => norm(s.sym).startsWith(k) || norm(s.name).includes(k) || norm(s.nameEn).includes(k)).slice(0, 6)
      .map(s => ({ href: '#/stock/' + s.sym, html: `${logo(s, 26)}<span><b class="num">${esc(s.sym)}</b> <span class="muted">${esc(s.name)}</span></span><span class="k">${s.mk === 'TH' ? 'หุ้นไทย' : 'หุ้นสหรัฐ'}</span>` }));
    return [...tools, ...stocks].slice(0, 9);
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
