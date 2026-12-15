// every tool, grouped; filter by group, access and keyword
import { $, $$, esc, hashQuery } from '../util.js';
import { CATS, TOOLS } from '../data.js';
import { toolCard, pageHead } from '../ui.js';

export const title = 'เครื่องมือทั้งหมด';
const st = { cat: 'all', acc: 'all', q: '' };

export function render(el) {
  const hq = hashQuery(); if (hq.cat && CATS.some(c => c.id === hq.cat)) st.cat = hq.cat;
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Complete Suite', title: 'เครื่องมือทั้งหมด', desc: `${TOOLS.length} เครื่องมือใน 6 หมวด ตั้งแต่สรุปตลาดโลกจนถึงวางแผนเกษียณ เลือกหมวดหรือพิมพ์ค้นหา` })}
    <div class="toolbar">
      <div class="chips" id="cats">${[['all', 'ทั้งหมด'], ...CATS.map(c => [c.id, c.name])].map(([k, t]) =>
        `<button class="chip" data-c="${k}">${esc(t)} <b>${k === 'all' ? TOOLS.length : TOOLS.filter(x => x.cat === k).length}</b></button>`).join('')}</div>
      <span class="grow"></span>
      <div class="seg" id="acc"><button data-a="all">ทุกเครื่องมือ</button><button data-a="free">ใช้ได้ทุกคน</button><button data-a="mem">สมาชิก</button></div>
      <label class="in"><input id="q" type="search" placeholder="ค้นหาเครื่องมือ" value="${esc(st.q)}" aria-label="ค้นหาเครื่องมือ"></label>
    </div>
    <div id="list"></div>
  </div>`;
  const draw = () => {
    $$('#cats .chip', el).forEach(b => b.classList.toggle('on', b.dataset.c === st.cat));
    $$('#acc button', el).forEach(b => b.classList.toggle('on', b.dataset.a === st.acc));
    const q = st.q.trim().toLowerCase();
    const ok = t => (st.acc === 'all' || (st.acc === 'mem') === t.member) && (!q || (t.name + ' ' + t.en + ' ' + t.desc).toLowerCase().includes(q));
    const html = CATS.filter(c => st.cat === 'all' || c.id === st.cat).map(c => {
      const ts = TOOLS.filter(t => t.cat === c.id && ok(t)); if (!ts.length) return '';
      return `<section class="tdir-cat"><h2><i>${c.no}</i>${esc(c.name)} <small>${esc(c.en)}</small></h2><div class="tools">${ts.map(toolCard).join('')}</div></section>`;
    }).join('');
    $('#list', el).innerHTML = html || `<div class="pnl empty-s">ไม่พบเครื่องมือที่ตรงกับ "${esc(st.q)}"</div>`;
  };
  draw();
  $('#cats', el).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { st.cat = b.dataset.c; draw(); } });
  $('#acc', el).addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { st.acc = b.dataset.a; draw(); } });
  $('#q', el).addEventListener('input', e => { st.q = e.target.value; draw(); });
}
