// about + membership: free vs member comparison by category, FAQ, contact (placeholders until the team gives real details)
import { esc, member as mem } from '../util.js';
import { ic } from '../icons.js';
import { TOOLS, CATS } from '../data.js';
import { openLogin } from '../ui.js';

export const title = 'เกี่ยวกับ & สมาชิก';

const FAQ = [
  ['ใครใช้เครื่องมือสำหรับสมาชิกได้', 'ผู้ที่ลงทะเบียนเรียนกับ Super Trader Republic เข้าสู่ระบบด้วยบัญชี Google ที่ใช้ลงทะเบียน'],
  ['ข้อมูลในเว็ปนี้เป็นข้อมูลจริงหรือไม่', 'เวอร์ชันนี้เป็นตัวอย่าง (Mockup) ตัวเลขราคา กองทุน DR และ DW เป็นข้อมูลจำลอง เวอร์ชันจริงจะเชื่อมแหล่งข้อมูลที่สถาบันมีสิทธิ์ใช้'],
  ['เครื่องมือแนะนำให้ซื้อขายหรือไม่', 'ไม่ใช่ เครื่องมือช่วยวางแผนและคำนวณ การตัดสินใจลงทุนเป็นของผู้ใช้เอง'],
  ['ข้อมูลพอร์ตที่กรอกไปเก็บที่ไหน', 'เก็บในเบราว์เซอร์ของผู้ใช้เท่านั้น (localStorage) ไม่ส่งออกไปที่เซิร์ฟเวอร์'],
  ['ใช้บนมือถือได้ไหม', 'ได้ทุกหน้า และเลือกธีม Classic (สว่าง) / Modern (มืด) หรือขยายตัวอักษรด้วยปุ่ม Aa'],
];

export function render(el) {
  const m = mem.get(), nM = TOOLS.filter(t => t.member).length;
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">About · Membership</div><h1>เรียนเทรดอย่างมีระบบ กับ Super Trader Republic</h1>
      <p>สมาชิกของสถาบันใช้เครื่องมือทั้ง ${TOOLS.length} ตัวได้ตลอดการเรียน พร้อมวิดีโอสอนและ Coaching ย้อนหลัง ผู้เยี่ยมชมใช้ได้ ${TOOLS.length - nM} ตัว</p></div></div>

    <div class="kpis" style="margin-bottom:18px">
      <div class="kpi"><span>เครื่องมือทั้งหมด</span><b>${TOOLS.length}</b></div>
      <div class="kpi"><span>ใช้ได้ทุกคน</span><b>${TOOLS.length - nM}</b></div>
      <div class="kpi"><span>สำหรับสมาชิก</span><b>${nM}</b></div>
      <div class="kpi"><span>หมวด</span><b>${CATS.length}</b></div>
    </div>

    <section class="pnl"><div class="pnl-h"><h2>เปรียบเทียบสิทธิ์</h2><span class="muted" style="font-size:13px">${m ? 'คุณเป็นสมาชิกแล้ว' : 'เข้าสู่ระบบเพื่อปลดล็อก'}</span></div>
      <div class="tbl-w"><table class="tbl cmp-t"><thead><tr><th>เครื่องมือ</th><th class="c">ผู้เยี่ยมชม</th><th class="c">สมาชิก</th></tr></thead><tbody>
      ${CATS.map(c => `<tr class="grp"><td colspan="3"><b>${c.no} ${esc(c.name)}</b> <span class="muted">${esc(c.en)}</span></td></tr>` +
        TOOLS.filter(t => t.cat === c.id).map(t => `<tr><td><a href="${esc(t.href)}">${ic(t.icon, 15)} ${esc(t.name)}</a></td>
          <td class="c">${t.member ? `<span class="muted">${ic('lock', 13)}</span>` : '<span class="up">✓</span>'}</td><td class="c"><span class="up">✓</span></td></tr>`).join('')).join('')}
      </tbody></table></div></section>

    <div class="g2" style="margin-top:18px">
      <section class="pnl"><div class="pnl-h"><h2>คำถามที่พบบ่อย</h2></div>
        ${FAQ.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
      <section class="pnl"><div class="pnl-h"><h2>สอนอะไรบ้าง</h2></div>
        <div class="sig">${[['chart', 'หุ้นไทย', 'อ่านกราฟ แนวรับแนวต้าน วางแผนไม้'], ['globe', 'หุ้นสหรัฐ + DR', 'ลงทุนต่างประเทศผ่านตลาดไทย'], ['lever', 'TFEX / Block Trade', 'SSF, S50 และการคุมมาร์จิ้น'],
          ['gold', 'ทองคำ', 'Gold Futures และการอ่านข่าวเศรษฐกิจ'], ['pie', 'กองทุน & พอร์ต', 'จัดพอร์ต ลดหย่อนภาษี วางแผนเกษียณ']]
          .map(([i, t, d]) => `<div><span>${ic(i, 16)} ${esc(t)}</span><span class="muted">${esc(d)}</span></div>`).join('')}</div></section>
    </div>

    <section class="cta">
      <div><div class="eyebrow" style="color:#ffad1f">ติดต่อสถาบัน</div><h2>สอบถามคอร์สเรียน</h2>
        <p>คอร์ส ค่าเรียน และรอบเปิดรับสมัคร ทีมงาน Supertrader จะเป็นผู้ให้ข้อมูล</p>
        <ul><li>หุ้นไทย</li><li>TFEX</li><li>Block Trade</li><li>ทองคำ</li><li>หุ้นสหรัฐ</li></ul></div>
      <div class="btns"><a class="btn btn-g btn-l" href="#/join" aria-disabled="true" title="ใส่ลิงก์ LINE OA ของสถาบัน">ติดต่อทาง LINE</a>${m ? '' : '<button class="btn btn-l" id="jl">เป็นสมาชิกแล้ว? เข้าสู่ระบบ</button>'}</div>
    </section>
    <div class="note" style="margin-top:16px">หน้านี้ยังไม่มีรายละเอียดคอร์สและลิงก์ติดต่อจริง รอข้อมูลจากทีม Supertrader</div>
  </div>`;
  el.querySelector('#jl')?.addEventListener('click', () => openLogin());
}
