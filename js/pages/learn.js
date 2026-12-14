// learn: user guide (public) and video lessons (members)
import { $, $$, esc, member as mem } from '../util.js';
import { ic } from '../icons.js';
import { VIDEOS } from '../data.js';
import { openModal } from '../ui.js';

export const title = a => a[0] === 'videos' ? 'วิดีโอสอน' : 'คู่มือการใช้งาน';
export const member = a => a[0] === 'videos';
export const lockName = () => 'วิดีโอสอน';

const GUIDE = [
  ['market', 'ภาพรวมตลาด', 'ใช้ตอนเช้าก่อนตลาดเปิด เพื่อรู้ว่าวันนี้ตลาดและกลุ่มไหนแข็ง', [
    '<b>ดูดัชนี 8 ตัวด้านบน</b> SET, SET50, S50 Futures, mai, S&P 500, Nasdaq, ทอง และค่าเงินบาท พร้อมกราฟย่อ',
    '<b>กดกล่องกลุ่มอุตสาหกรรม</b> สีเขียวคือกลุ่มที่บวก สีแดงคือลบ กล่องใหญ่คือกลุ่มที่มูลค่าตลาดสูง กดแล้วตารางด้านล่างจะเหลือเฉพาะหุ้นในกลุ่มนั้น',
    '<b>เลือกแท็บ</b> บวกแรง / ลบแรง / มูลค่าตลาดสูง / ปันผลสูง แล้วกดชื่อหุ้นเพื่อเปิดกราฟ']],
  ['calendar', 'ปฏิทินข่าว', 'เช็กก่อนเปิดออเดอร์ทุกครั้ง โดยเฉพาะทองคำและ TFEX', [
    '<b>ดูกล่องนับถอยหลัง</b> บอกข่าวสีแดงถัดไปและเวลาที่เหลือ เป็นเวลาไทยแล้ว',
    '<b>เลื่อนสัปดาห์</b> ด้วยปุ่ม ‹ › และกรองตามระดับผลกระทบหรือประเทศ',
    '<b>อ่านคอลัมน์ตัวเลข</b> ก่อนหน้า → คาดการณ์ → ประกาศจริง ถ้าตัวเลขจริงต่างจากคาดการณ์มาก ราคามักแกว่งแรง']],
  ['screener', 'คัดกรองหุ้น', 'หาหุ้นที่เข้าเงื่อนไขของคุณจากทั้งตลาด', [
    '<b>เลือกตลาด</b> หุ้นไทยหรือหุ้นสหรัฐที่มุมขวาบน',
    '<b>กดเงื่อนไขสำเร็จรูป</b> เช่น ปันผลสูง, P/E ต่ำ, ขาขึ้น หรือ RSI ต่ำ แล้วปรับแถบ P/E และปันผลเพิ่มได้',
    '<b>กดหัวตาราง</b> เพื่อเรียง เช่น เรียงตามปันผลหรือ RSI แล้วกดแถวหุ้นเพื่อเปิดกราฟ']],
  ['chart', 'กราฟ + แนวรับแนวต้าน', 'ดูจังหวะเข้าและจุดตัดขาดทุน', [
    '<b>เลือกช่วงเวลา</b> 3 เดือน / 6 เดือน / 1 ปี และเปิดปิดเส้น SMA 20, SMA 50, แนวรับแนวต้าน',
    '<b>เอาเมาส์ชี้แท่งเทียน</b> เพื่อดูราคาเปิด สูง ต่ำ ปิด ของวันนั้น',
    '<b>อ่านแผนตัวอย่าง</b> Entry, Stop Loss ใต้แนวรับ และ TP ที่แนวต้าน พร้อม Risk : Reward แล้วกด "คำนวณ Position Size จากแผนนี้"']],
  ['size', 'Position Size หุ้น', 'รู้ว่าควรซื้อกี่หุ้นก่อนส่งคำสั่ง', [
    '<b>ใส่เงินทุนและ % ที่ยอมเสี่ยงต่อไม้</b> (ส่วนใหญ่ 0.5–2%)',
    '<b>ใส่ราคาเข้าและ Stop Loss</b> ระบบคิดค่าคอมให้และปัดจำนวนลงเป็นหลัก 100 หุ้น',
    '<b>อ่านผล</b> จำนวนหุ้น เงินที่ใช้ ขาดทุนถ้าโดน Stop Loss และเป้าหมาย 1R 2R 3R ถ้ามีกล่องสีเหลืองให้อ่านคำเตือนก่อน']],
  ['tfex', 'TFEX / Block Trade', 'คำนวณจำนวนสัญญาจากความเสี่ยง ไม่ใช่จากมาร์จิ้นที่มี', [
    '<b>เลือกสัญญา</b> S50, Single Stock Futures, ทองคำ 10 บาท, Gold Online หรือ USD แล้วเลือก Long / Short',
    '<b>ใส่ Initial Margin ล่าสุด</b> จาก TFEX หรือโบรกเกอร์ (ค่าที่ใส่ไว้เป็นตัวอย่าง)',
    '<b>ดูจำนวนสัญญาและเลเวอเรจ</b> ถ้ามาร์จิ้นเกิน 50% ของเงินในบัญชี ระบบจะเตือนเรื่อง Margin Call']],
  ['gold', 'แปลงราคาทองคำ', 'เทียบราคา Spot กับทองคำแท่งไทย', [
    '<b>ใส่ Spot และค่าเงินบาท</b> ระบบแปลงเป็นราคาทองแท่ง 96.5% ต่อบาททองคำ',
    '<b>ใส่ราคาทองไทย</b> (ไม่บังคับ) เพื่อดูว่าสอดคล้องกับ Spot เท่าไร',
    '<b>ดูตาราง Spot ขยับ</b> ±$20, ±$50 ว่าทองไทยจะขยับประมาณกี่บาท']],
  ['ai', 'Ask AI', 'ถามแทนการค้นเอง', [
    '<b>พิมพ์ชื่อหุ้น</b> เช่น "KBANK แนวรับอยู่ตรงไหน" จะได้แนวโน้ม RSI แนวรับแนวต้าน และลิงก์ไปกราฟ',
    '<b>ถามเรื่องข่าว</b> เช่น "สัปดาห์นี้มีข่าวอะไร" จะได้รายการข่าวสำคัญเป็นเวลาไทย',
    '<b>ถามหลักการ</b> เช่น Position Size, Stop Loss, Risk : Reward, TFEX หรือทองคำ']],
];

export function render(el, args) {
  const vids = args[0] === 'videos', m = mem.get();
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Learn</div><h1>${vids ? 'วิดีโอสอน' : 'คู่มือการใช้งาน'}</h1>
      <p>${vids ? 'คลิปพื้นฐาน วิธีใช้เครื่องมือ และ Coaching ย้อนหลังสำหรับสมาชิก' : 'วิธีใช้ทุกเครื่องมือทีละขั้น พร้อมวิธีอ่านผล'}</p></div></div>
    <nav class="tabs"><a href="#/learn" class="${vids ? '' : 'on'}">${ic('book', 16)} คู่มือการใช้งาน</a><a href="#/learn/videos" class="${vids ? 'on' : ''}">${ic('play', 16)} วิดีโอสอน${m ? '' : ' ' + ic('lock', 13)}</a></nav>
    <div id="body"></div></div>`;
  const body = $('#body', el);
  if (!vids) {
    body.innerHTML = `<div class="guide"><nav class="toc" id="toc">${GUIDE.map(g => `<a href="#/learn" data-go="${g[0]}">${esc(g[1])}</a>`).join('')}</nav>
      <div>${GUIDE.map(([k, t, sub, steps]) => `<section class="pnl gsec" id="g-${k}"><div class="pnl-h"><h2>${esc(t)}</h2><a class="chip" href="${k === 'chart' ? '#/stock/PTT' : k === 'size' || k === 'tfex' || k === 'gold' ? '#/calc/' + k : '#/' + k}">เปิดเครื่องมือ ›</a></div>
        <p class="muted" style="margin:0">${esc(sub)}</p><ol>${steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol></section>`).join('')}
        <div class="note">คู่มือฉบับตัวอย่าง: เวอร์ชันจริงจะเพิ่มภาพหน้าจอประกอบแต่ละขั้น</div></div></div>`;
    $('#toc', body).addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); $('#g-' + a.dataset.go, body)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    return;
  }
  body.innerHTML = VIDEOS.map(r => `<div class="vrow"><h3>${esc(r.row)}</h3><div class="vgrid">${r.items.map(v => `<button class="vid" data-v="${v.id}">
    <span class="vcov ${v.ep === 'Review' ? 'rv' : ''}"><span class="ep">${esc(v.ep)}${v.day ? ' · ' + esc(v.day) : ''}</span><span class="tt">${esc(v.t)}</span>
      <span class="pl">${ic('play', 16)}</span>${v.done ? `<span class="prog" style="width:${v.done * 100}%"></span>` : ''}</span>
    <span class="vmeta"><span>${v.m} นาที</span><span class="${v.done === 1 ? 'up' : 'gold'}">${v.done === 1 ? '✓ ดูแล้ว' : v.done ? 'ดูค้างไว้' : ''}</span></span></button>`).join('')}</div></div>`).join('') +
    `<div class="note">ชื่อคลิปเป็นตัวอย่าง เวอร์ชันจริงใช้วิดีโอของสถาบัน (เช่นที่เก็บไว้บน Cloudflare R2 แบบเดียวกับ Super Elite Club) และบันทึกว่าสมาชิกดูถึงไหน</div>`;
  body.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const v = VIDEOS.flatMap(r => r.items).find(x => x.id === b.dataset.v);
    openModal(`<div class="eyebrow">${esc(v.ep)}</div><h2>${esc(v.t)}</h2><p>${v.m} นาที${v.day ? ' · ' + esc(v.day) : ''}</p>
      <div class="player">${ic('play', 40)}<div style="margin-top:10px">ตัวอย่าง: ยังไม่มีไฟล์วิดีโอในหน้านี้</div></div>`, 'wide');
  });
}
