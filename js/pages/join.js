// for visitors: what members get + how to contact the institute (placeholders until the team gives real details)
import { esc, member as mem } from '../util.js';
import { ic } from '../icons.js';
import { TOOLS } from '../data.js';
import { openLogin } from '../ui.js';

export const title = 'สนใจเรียนกับ Supertrader';

export function render(el) {
  const mt = TOOLS.filter(t => t.member), ft = TOOLS.filter(t => !t.member);
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Join Super Trader Republic</div><h1>เรียนเทรดอย่างมีระบบ กับ Super Trader Republic</h1>
      <p>สมาชิกของสถาบันใช้เครื่องมือทุกตัวในเว็ปนี้ได้ฟรีตลอดการเรียน พร้อมวิดีโอสอนและ Coaching ย้อนหลัง</p></div></div>
    <div class="g2">
      <section class="pnl"><div class="pnl-h"><h2>สมาชิกได้ใช้</h2><span class="bdg bdg-m">${ic('lock', 12, 'lockic')} สมาชิก</span></div>
        <div class="sig">${mt.map(t => `<div><span>${ic(t.icon, 16)} ${esc(t.name)}</span><span class="muted">${esc(t.en)}</span></div>`).join('')}</div></section>
      <section class="pnl"><div class="pnl-h"><h2>ใช้ได้ทุกคน</h2><span class="bdg bdg-f">ฟรี</span></div>
        <div class="sig">${ft.map(t => `<div><span>${ic(t.icon, 16)} ${esc(t.name)}</span><a class="gold" href="${esc(t.href)}">เปิด ›</a></div>`).join('')}</div></section>
    </div>
    <section class="cta">
      <div><div class="eyebrow" style="color:#d4b06a">ติดต่อสถาบัน</div><h2>สอบถามคอร์สเรียน</h2>
        <p>คอร์ส ค่าเรียน และรอบเปิดรับสมัคร ทีมงาน Supertrader จะเป็นผู้ให้ข้อมูล</p>
        <ul><li>หุ้นไทย</li><li>TFEX</li><li>Block Trade</li><li>ทองคำ</li><li>หุ้นสหรัฐ</li></ul></div>
      <div class="btns"><a class="btn btn-g btn-l" href="#/join" aria-disabled="true" title="ใส่ลิงก์ LINE OA ของสถาบัน">ติดต่อทาง LINE</a>${mem.get() ? '' : '<button class="btn btn-l" id="jl">เป็นสมาชิกแล้ว? เข้าสู่ระบบ</button>'}</div>
    </section>
    <div class="note" style="margin-top:16px">หน้านี้ยังไม่มีรายละเอียดคอร์สและลิงก์ติดต่อจริง รอข้อมูลจากทีม Supertrader</div>
  </div>`;
  el.querySelector('#jl')?.addEventListener('click', () => openLogin());
}
