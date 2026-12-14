// research library: filter by topic, read in a modal (member-only articles ask to sign in)
import { $, $$, esc, member, isoLabel } from '../util.js';
import { ic } from '../icons.js';
import { RESEARCH } from '../demo.js';
import { pageHead, openModal, openLogin } from '../ui.js';

export const title = 'บทวิเคราะห์';
const st = { cat: 'ทั้งหมด', q: '' };

export function render(el, args) {
  const cats = ['ทั้งหมด', ...new Set(RESEARCH.map(r => r.cat))];
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Research', title: 'บทวิเคราะห์และบทความ', desc: 'กลยุทธ์ เทคนิค บริหารเงิน และมหภาค เขียนให้อ่านจบใน 5–8 นาที พร้อมลิงก์ไปเครื่องมือที่เกี่ยวข้อง' })}
    <div class="toolbar"><div class="chips" id="rc">${cats.map(c => `<button class="chip ${c === st.cat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div><span class="grow"></span>
      <label class="in"><input id="rq" type="search" placeholder="ค้นหาบทความ" value="${esc(st.q)}" aria-label="ค้นหาบทความ"></label></div>
    <div class="arts" id="ra"></div>
    <div class="note" style="margin-top:16px">บทความในหน้านี้เป็นตัวอย่างรูปแบบ เนื้อหาจริงให้ทีมวิเคราะห์ของสถาบันเขียนและอัปเดต</div></div>`;
  const draw = () => {
    const q = st.q.trim().toLowerCase(), m = member.get();
    const list = RESEARCH.filter(r => (st.cat === 'ทั้งหมด' || r.cat === st.cat) && (!q || (r.title + r.sum).toLowerCase().includes(q)));
    $('#ra', el).innerHTML = list.map(r => `<button class="art" data-id="${r.id}"><div class="art-c"><span>${esc(r.cat)}</span></div><div class="art-b">
      <h3>${esc(r.title)}</h3><p>${esc(r.sum)}</p><div class="meta"><span>${isoLabel(r.date)}</span><span>อ่าน ${r.mins} นาที</span>${r.member && !m ? `<span class="bdg bdg-m" style="margin-left:auto">${ic('lock', 12, 'lockic')} สมาชิก</span>` : ''}</div></div></button>`).join('')
      || '<div class="pnl empty-s" style="grid-column:1/-1">ไม่พบบทความ</div>';
  };
  draw();
  $('#rc', el).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; st.cat = b.dataset.c; $$('#rc .chip', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#rq', el).addEventListener('input', e => { st.q = e.target.value; draw(); });
  $('#ra', el).addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) open(b.dataset.id); });
  if (args[0]) open(args[0]);
}

function open(id) {
  const r = RESEARCH.find(x => x.id === id); if (!r) return;
  if (r.member && !member.get()) return openLogin('บทความนี้สำหรับสมาชิก');
  openModal(`<article class="reader"><div class="eyebrow">${esc(r.cat)} · ${isoLabel(r.date)}</div><h2>${esc(r.title)}</h2>
    <p><b>${esc(r.sum)}</b></p>${r.body.map(p => `<p>${esc(p)}</p>`).join('')}
    <p class="src">ทีมวิเคราะห์ Supertrader (ตัวอย่าง) · อ่าน ${r.mins} นาที · เพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน</p></article>`, 'wide');
}
