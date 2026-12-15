// documents library: member handbook, course material, product risk sheets, forms, report archive
import { $, $$, esc, member, isoLabel } from '../util.js';
import { ic } from '../icons.js';
import { pageHead, openModal, openLogin } from '../ui.js';

export const title = 'เอกสารและแบบฟอร์ม';
const D = [
  ['คู่มือสมาชิก', 'คู่มือเริ่มต้นใช้งาน Super Trader Private', 'PDF', '2.4 MB', '2026-12-01', false],
  ['คู่มือสมาชิก', 'วิธีอ่าน Rotation Map และ House View', 'PDF', '1.1 MB', '2026-11-20', false],
  ['คู่มือสมาชิก', 'สรุปคีย์ลัดและฟีเจอร์ทั้งหมด (1 หน้า)', 'PDF', '0.4 MB', '2026-11-20', false],
  ['เอกสารประกอบคอร์ส', 'สไลด์คอร์ส Basic: วางแผนเทรดและบริหารเงิน', 'PDF', '8.6 MB', '2026-11-01', true],
  ['เอกสารประกอบคอร์ส', 'แบบฝึกหัดอ่านกราฟ 30 ข้อ พร้อมเฉลย', 'PDF', '3.2 MB', '2026-10-15', true],
  ['เอกสารประกอบคอร์ส', 'Trading Journal Template', 'XLSX', '0.2 MB', '2026-10-15', true],
  ['เอกสารประกอบคอร์ส', 'Position Size & Risk Calculator (Excel)', 'XLSX', '0.1 MB', '2026-09-30', true],
  ['ความเสี่ยงผลิตภัณฑ์', 'สรุปความเสี่ยงการลงทุนในหุ้น', 'PDF', '0.6 MB', '2026-08-01', false],
  ['ความเสี่ยงผลิตภัณฑ์', 'สรุปความเสี่ยง TFEX และ Block Trade', 'PDF', '0.7 MB', '2026-08-01', false],
  ['ความเสี่ยงผลิตภัณฑ์', 'สรุปความเสี่ยง DR และ DW', 'PDF', '0.5 MB', '2026-08-01', false],
  ['ความเสี่ยงผลิตภัณฑ์', 'สรุปความเสี่ยงกองทุนรวม', 'PDF', '0.5 MB', '2026-08-01', false],
  ['แบบฟอร์ม', 'แบบฟอร์มสมัครสมาชิก / ต่ออายุ', 'PDF', '0.3 MB', '2026-07-01', false],
  ['แบบฟอร์ม', 'แบบฟอร์มขอใบเสร็จ / ใบกำกับภาษี', 'PDF', '0.2 MB', '2026-07-01', false],
  ['รายงาน', 'Morning Pack 14 ธ.ค. 2569', 'PDF', '1.3 MB', '2026-12-14', true],
  ['รายงาน', 'Weekly Outlook สัปดาห์ที่ 50', 'PDF', '2.0 MB', '2026-12-13', true],
  ['รายงาน', 'Monthly House View ธันวาคม 2569', 'PDF', '3.1 MB', '2026-12-01', true],
  ['วิดีโอ', 'สรุปตลาดประจำสัปดาห์ (คลิปเต็ม)', 'VIDEO', '18 นาที', '2026-12-13', true],
];
const st = { cat: 'ทั้งหมด', q: '' };

export function render(el) {
  const cats = ['ทั้งหมด', ...new Set(D.map(d => d[0]))];
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Documents', title: 'เอกสารและแบบฟอร์ม', desc: 'คู่มือสมาชิก เอกสารประกอบคอร์ส สรุปความเสี่ยงผลิตภัณฑ์ แบบฟอร์ม และรายงานย้อนหลัง' })}
    <div class="toolbar"><div class="chips" id="dc">${cats.map(c => `<button class="chip ${c === st.cat ? 'on' : ''}" data-c="${c}">${c} <b>${c === 'ทั้งหมด' ? D.length : D.filter(d => d[0] === c).length}</b></button>`).join('')}</div><span class="grow"></span>
      <label class="in"><input id="dq" type="search" placeholder="ค้นหาเอกสาร" value="${esc(st.q)}" aria-label="ค้นหาเอกสาร"></label></div>
    <div class="docs" id="dl"></div>
    <div class="note" style="margin-top:16px">รายการเอกสารเป็นตัวอย่างรูปแบบ ไฟล์จริงให้สถาบันอัปโหลดภายหลัง</div></div>`;
  const draw = () => {
    const q = st.q.trim().toLowerCase(), m = member.get();
    $('#dl', el).innerHTML = D.map((d, i) => [d, i]).filter(([d]) => (st.cat === 'ทั้งหมด' || d[0] === st.cat) && (!q || d[1].toLowerCase().includes(q))).map(([[cat, t, type, size, date, mo], i]) =>
      `<div class="doc-i"><span class="ic ${type === 'XLSX' ? 'x' : type === 'VIDEO' ? 'v' : ''}">${type === 'VIDEO' ? ic('play', 18) : type}</span>
        <span><b>${esc(t)}</b><small>${esc(cat)} · ${size} · อัปเดต ${isoLabel(date, false)}${mo ? ' · สำหรับสมาชิก' : ''}</small></span>
        <button class="btn btn-s ${mo && !m ? '' : 'btn-b'}" data-i="${i}">${mo && !m ? ic('lock', 14) + ' สมาชิก' : ic(type === 'VIDEO' ? 'play' : 'dl', 14) + (type === 'VIDEO' ? ' ดู' : ' ดาวน์โหลด')}</button></div>`).join('')
      || '<div class="pnl empty-s">ไม่พบเอกสาร</div>';
  };
  draw();
  $('#dc', el).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; st.cat = b.dataset.c; $$('#dc .chip', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#dq', el).addEventListener('input', e => { st.q = e.target.value; draw(); });
  $('#dl', el).addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b) return; const d = D[+b.dataset.i];
    if (d[5] && !member.get()) return openLogin('เอกสารนี้สำหรับสมาชิก');
    openModal(`<div class="eyebrow">MOCKUP</div><h2>${esc(d[1])}</h2><p>${esc(d[0])} · ${d[2]} · ${d[3]}</p><div class="player">${ic(d[2] === 'VIDEO' ? 'play' : 'doc', 40)}<br>ไฟล์จริงจะเปิดหรือดาวน์โหลดจากตรงนี้</div>`, 'wide');
  });
}
