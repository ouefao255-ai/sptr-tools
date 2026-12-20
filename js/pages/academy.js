// เส้นทางเรียนรู้ (Academy): 6 short modules, each with 3 lessons and a 4-question quiz. Progress, badges and
// a completion card are kept in this browser. Lesson text is a draft sample until the institute supplies its own course.
import { $, $$, esc } from '../util.js';
import { ic } from '../icons.js';
import { toast } from '../ui.js';

export const title = 'เส้นทางเรียนรู้';
const K = 'sptr-tools-academy';
export const PASS = 3;   // of 4 questions

// lessons: [title, html, [tool link, label]?]; quiz: [question, options, correct index, why]
export const MODS = [
  { id: 'basics', name: 'พื้นฐานตลาดหุ้นไทย', en: 'Market Basics', icon: 'pulse', lessons: [
    ['ตลาดเปิดเมื่อไรและซื้อขายอย่างไร', 'ตลาดหลักทรัพย์ฯ (SET) ซื้อขายผ่านโบรกเกอร์ <b>ภาคเช้า 10:00–12:30</b> และ <b>ภาคบ่าย 14:30–16:30</b> มีช่วงก่อนเปิดและก่อนปิดให้ส่งคำสั่งรอจับคู่ หุ้นทั่วไปซื้อขายเป็น <b>หลักละ 100 หุ้น</b> (Board Lot) ต่ำกว่านั้นต้องใช้กระดานเศษหุ้น', ['#/desk', 'ดูเวลาตลาดในห้องเทรด']],
    ['ช่วงราคาและเพดานราคา', 'ราคาหุ้นขยับเป็นขั้นตามช่วงราคา (Tick) เช่น หุ้นราคา 25–100 บาท ขยับทีละ 0.25 บาท และในหนึ่งวันขึ้นลงได้ไม่เกิน <b>±30%</b> จากราคาปิดวันก่อน (Ceiling / Floor) ทำให้การตั้ง Stop Loss ต้องวางบนราคาที่ซื้อขายได้จริง', ['#/calc/size', 'เครื่องคำนวณจะปัดราคาให้ตาม Tick']],
    ['ค่าธรรมเนียมและวันชำระเงิน', 'ทุกครั้งที่ซื้อและขายเสียค่าคอมมิชชันตามโบรกเกอร์ <b>บวก VAT 7%</b> ของค่าคอม ทั้งสองขา เงินและหุ้นชำระจริงในวัน <b>T+2</b> (สองวันทำการหลังซื้อขาย) ไม้ที่กำไรน้อยกว่าค่าธรรมเนียมไปกลับก็ยังขาดทุน', ['#/calc/pl', 'คำนวณกำไรหลังค่าคอม']],
  ], quiz: [
    ['หุ้นทั่วไปในกระดานหลักซื้อขายหลักละกี่หุ้น', ['1 หุ้น', '10 หุ้น', '100 หุ้น', '1,000 หุ้น'], 2, 'Board Lot ของ SET คือ 100 หุ้น'],
    ['ตลาดภาคเช้าเปิดซื้อขายช่วงไหน', ['09:00–11:30', '10:00–12:30', '10:30–13:00', '14:30–16:30'], 1, 'ภาคเช้า 10:00–12:30 ภาคบ่าย 14:30–16:30'],
    ['หุ้นขึ้นลงได้สูงสุดเท่าไรในหนึ่งวัน', ['±10%', '±15%', '±30%', 'ไม่จำกัด'], 2, 'Ceiling / Floor คือ ±30% จากราคาปิดวันก่อน'],
    ['ค่าคอมมิชชันต้องบวกอะไรเพิ่ม', ['ภาษีหัก ณ ที่จ่าย 10%', 'VAT 7% ของค่าคอม', 'ไม่ต้องบวกอะไร', 'ค่าธรรมเนียมรายปี'], 1, 'ทั้งขาซื้อและขายเสีย VAT 7% ของค่าคอม'],
  ] },
  { id: 'chart', name: 'อ่านกราฟเบื้องต้น', en: 'Reading Charts', icon: 'candle', lessons: [
    ['แท่งเทียนบอกอะไร', 'แท่งเทียนหนึ่งแท่งมี 4 ราคา: <b>เปิด สูงสุด ต่ำสุด ปิด</b> ตัวแท่งคือช่วงเปิดถึงปิด ไส้เทียนคือราคาที่เคยไปถึงแต่ไม่อยู่ ไส้ยาวด้านบนบอกว่ามีแรงขายกดลงมา ไส้ยาวด้านล่างบอกว่ามีแรงซื้อรับไว้', ['#/stock/PTT', 'เปิดกราฟ PTT']],
    ['แนวโน้ม แนวรับ แนวต้าน', 'ขาขึ้นคือยอดใหม่สูงกว่ายอดเดิมและจุดต่ำใหม่สูงกว่าจุดต่ำเดิม <b>แนวรับ</b>คือบริเวณที่ราคาเคยหยุดลงหลายครั้ง <b>แนวต้าน</b>คือบริเวณที่เคยหยุดขึ้น เป็นโซน ไม่ใช่เส้นเดียว และยิ่งถูกทดสอบบ่อยยิ่งอ่อนแรงลง', ['#/stock/PTT', 'ดูแนวรับแนวต้านอัตโนมัติ']],
    ['เส้นค่าเฉลี่ยและ RSI', 'เส้นค่าเฉลี่ย (SMA) ช่วยดูทิศทาง เช่น ราคาอยู่เหนือ SMA 50 ที่ชี้ขึ้น <b>RSI</b> เกิน 70 เรียกว่าซื้อมาก ต่ำกว่า 30 เรียกว่าขายมาก แต่ในเทรนด์แรง RSI อยู่สูงได้นาน สัญญาณใดๆ ควรทดสอบย้อนหลังก่อนใช้จริง', ['#/stocks/lab', 'ทดสอบสัญญาณใน Indicator Lab']],
  ], quiz: [
    ['แท่งเทียนหนึ่งแท่งประกอบด้วยราคาอะไร', ['เปิดและปิด', 'สูงสุดและต่ำสุด', 'เปิด สูงสุด ต่ำสุด ปิด', 'ปิดและปริมาณ'], 2, 'OHLC: Open High Low Close'],
    ['ลักษณะของขาขึ้นคือข้อใด', ['ยอดใหม่ต่ำกว่ายอดเดิม', 'ยอดใหม่และจุดต่ำใหม่สูงกว่าเดิม', 'ราคาอยู่ในกรอบแคบ', 'ปริมาณซื้อขายลดลง'], 1, 'Higher High + Higher Low'],
    ['ไส้เทียนยาวด้านบนมักบอกอะไร', ['มีแรงซื้อรับ', 'มีแรงขายกดราคาลงมา', 'ตลาดปิด', 'ไม่มีความหมาย'], 1, 'ราคาเคยขึ้นไปแต่ถูกขายกดลงมาปิดต่ำกว่า'],
    ['RSI สูงกว่า 70 หมายความว่าควรขายเสมอใช่ไหม', ['ใช่ ต้องขายทันที', 'ไม่ใช่ ในเทรนด์แรง RSI อยู่สูงได้นาน', 'ใช่ ถ้าเป็นวันศุกร์', 'RSI ใช้ไม่ได้กับหุ้นไทย'], 1, 'RSI เป็นข้อมูลประกอบ ไม่ใช่คำสั่งซื้อขาย'],
  ] },
  { id: 'risk', name: 'บริหารความเสี่ยง', en: 'Risk Management', icon: 'scale', lessons: [
    ['1R และเสี่ยงต่อไม้เท่าไร', '<b>1R</b> คือเงินที่ยอมเสียถ้าไม้นี้ผิด (ระยะจากจุดเข้าถึง Stop Loss × จำนวนหุ้น) นักเทรดส่วนใหญ่จำกัดไว้ <b>0.5–2% ของพอร์ต</b>ต่อไม้ เพื่อให้แพ้ติดกันหลายไม้แล้วยังมีทุนเหลือเล่นต่อ', ['#/journal', 'จดเทรดเป็นหน่วย R']],
    ['ขนาดไม้ (Position Size)', 'จำนวนหุ้น = (ทุน × % เสี่ยง) ÷ (ราคาเข้า − Stop Loss) เช่น ทุน 1,000,000 เสี่ยง 1% = 10,000 บาท เข้า 40 SL 38 เสี่ยงหุ้นละ 2 บาท จึงซื้อได้ <b>5,000 หุ้น</b> ขนาดไม้มาจาก Stop Loss ไม่ใช่จากความมั่นใจ', ['#/calc/size', 'ลองคำนวณ Position Size']],
    ['Risk : Reward และ Expectancy', 'ถ้าได้ 2R เมื่อชนะ และเสีย 1R เมื่อแพ้ ต้องชนะเกิน <b>1 ใน 3</b> ของไม้จึงคุ้ม (ก่อนค่าธรรมเนียม) Expectancy = (%ชนะ × กำไรเฉลี่ย) − (%แพ้ × ขาดทุนเฉลี่ย) ต้องเป็นบวกจึงเป็นระบบที่ได้เปรียบ และต้องดูจากหลายสิบไม้', ['#/journal', 'ดู Expectancy ของตัวเอง']],
  ], quiz: [
    ['ทุน 1,000,000 เสี่ยง 1% ราคาเข้า 40 SL 38 ควรซื้อกี่หุ้น', ['2,500', '5,000', '10,000', '25,000'], 1, '10,000 ÷ 2 = 5,000 หุ้น'],
    ['ถ้า Risk:Reward = 1:2 ต้องชนะอย่างน้อยกี่ % จึงเท่าทุน', ['20%', 'ประมาณ 33%', '50%', '66%'], 1, 'ชนะ 1 แพ้ 2 = +2R −2R = 0 คือชนะ 1 ใน 3'],
    ['พอร์ตขาดทุน 50% ต้องกำไรเท่าไรจึงกลับมาเท่าเดิม', ['50%', '75%', '100%', '150%'], 2, 'จาก 50 กลับไป 100 ต้อง +100%'],
    ['ขนาดไม้ควรมาจากอะไร', ['ความมั่นใจ', 'ระยะ Stop Loss และ % เสี่ยงที่ยอมรับ', 'เงินที่มีทั้งหมด', 'คำแนะนำเพื่อน'], 1, 'Position size คำนวณจากความเสี่ยง'],
  ] },
  { id: 'mind', name: 'วินัยและจิตวิทยา', en: 'Discipline', icon: 'target', lessons: [
    ['วางแผนก่อนกดคำสั่ง', 'เขียนให้ครบก่อนเข้า: ทำไมเข้า เข้าที่ไหน ผิดที่ไหน (Stop Loss) ได้ที่ไหน (เป้าหมาย) และขนาดไม้ แผนที่เขียนไว้ก่อนช่วยกันการตัดสินใจด้วยอารมณ์ตอนราคากำลังวิ่ง', ['#/desk', 'ใช้เช็กลิสต์ในห้องเทรด']],
    ['กับดักที่พบบ่อย', '<b>ถือขาดทุนนาน ขายกำไรเร็ว</b> เพราะไม่อยากยอมรับว่าผิด, <b>FOMO</b> ไล่ราคาเพราะกลัวตกรถ และ <b>เทรดเอาคืน</b>หลังขาดทุน ทั้งสามทำให้ขาดทุนเฉลี่ยใหญ่กว่ากำไรเฉลี่ย แม้จะชนะบ่อย', ['#/journal', 'เทียบกำไรเฉลี่ยกับขาดทุนเฉลี่ย']],
    ['บันทึกและวัดผล', 'จดทุกไม้ รวมเหตุผลและอารมณ์ แล้วดูสถิติเมื่อมี <b>อย่างน้อย 30 ไม้</b> ผลจากไม่กี่ไม้ยังเป็นเรื่องดวงมาก เทียบไม้ที่ทำตามแผนกับไม้ที่ไม่ทำ เพื่อรู้ว่าวินัยช่วยจริงหรือไม่', ['#/journal', 'เปิดบันทึกเทรด']],
  ], quiz: [
    ['ข้อใดควรรู้ก่อนส่งคำสั่ง', ['จุดตัดขาดทุน', 'ข่าวลือในกลุ่มแชท', 'ราคาเมื่อปีที่แล้วเท่านั้น', 'ไม่ต้องรู้อะไร'], 0, 'รู้จุดที่ยอมรับว่าผิดก่อนเข้าเสมอ'],
    ['FOMO คืออะไร', ['การตัดขาดทุนตามแผน', 'การไล่ราคาเพราะกลัวตกรถ', 'การถือยาว', 'การกระจายความเสี่ยง'], 1, 'Fear Of Missing Out'],
    ['ต้องมีบันทึกกี่ไม้ก่อนเริ่มเชื่อสถิติ', ['3 ไม้', '10 ไม้', 'อย่างน้อยราว 30 ไม้', '1 ไม้ก็พอ'], 2, 'ไม้น้อยเกินไปผลยังเป็นเรื่องดวง'],
    ['หลังขาดทุนหนัก ควรทำอย่างไร', ['เพิ่มขนาดไม้เพื่อเอาคืน', 'หยุดทบทวนตามแผน', 'เปลี่ยนระบบทันที', 'กู้เงินมาเทรด'], 1, 'การเทรดเอาคืนมักทำให้ขาดทุนลึกขึ้น'],
  ] },
  { id: 'deriv', name: 'TFEX · DW · DR', en: 'Derivatives', icon: 'lever', lessons: [
    ['SET50 Index Futures', 'S50 Futures 1 จุด = <b>200 บาท</b> ต่อสัญญา วางเงินประกัน (Margin) เพียงส่วนหนึ่งของมูลค่า จึงมีเลเวอเรจ กำไรและขาดทุนขยายทั้งสองทาง เปิดสถานะได้ทั้งขาขึ้น (Long) และขาลง (Short)', ['#/calc/tfex', 'คำนวณสัญญา TFEX']],
    ['DW (Derivative Warrant)', 'DW Call ได้ประโยชน์เมื่อหุ้นแม่ขึ้น DW Put เมื่อหุ้นแม่ลง ขยับแรงกว่าหุ้นแม่ (Gearing) แต่มี<b>วันหมดอายุ</b> และมูลค่าเวลาลดลงทุกวัน ยิ่งใกล้หมดอายุยิ่งลดเร็ว จึงเหมาะกับมุมมองระยะสั้นที่ชัดเจน', ['#/dw', 'ค้นหาและเทียบ DW']],
    ['DR หุ้นต่างประเทศ', 'DR ให้ลงทุนหุ้นต่างประเทศผ่านกระดานไทยเป็นเงินบาท ราคาขึ้นกับหุ้นแม่ <b>อัตราแปลง</b> และค่าเงิน ควรเช็กว่าราคา DR สูงหรือต่ำกว่ามูลค่าที่ควรเป็นก่อนซื้อ', ['#/dr', 'เปิด DR Center']],
  ], quiz: [
    ['S50 Futures ขยับ 10 จุด กำไรขาดทุนต่อสัญญาเท่าไร', ['200 บาท', '1,000 บาท', '2,000 บาท', '10,000 บาท'], 2, '10 × 200 = 2,000 บาท'],
    ['มูลค่าเวลาของ DW เป็นอย่างไรเมื่อใกล้หมดอายุ', ['เพิ่มขึ้น', 'คงที่', 'ลดลงเร็วขึ้น', 'ไม่มีมูลค่าเวลา'], 2, 'Time decay เร่งตัวใกล้วันหมดอายุ'],
    ['ถ้าคาดว่าหุ้นแม่จะลง ควรดู DW แบบใด', ['Call', 'Put', 'ทั้งสองแบบให้ผลเท่ากัน', 'ไม่มี DW แบบนี้'], 1, 'DW Put ได้ประโยชน์เมื่อหุ้นแม่ลง'],
    ['ราคา DR ขึ้นกับอะไรบ้าง', ['หุ้นแม่ อัตราแปลง และค่าเงิน', 'ดัชนี SET อย่างเดียว', 'ราคาทองคำ', 'ดอกเบี้ยไทยอย่างเดียว'], 0, 'DR อ้างอิงหุ้นแม่ในต่างประเทศ'],
  ] },
  { id: 'wealth', name: 'วางแผนพอร์ตระยะยาว', en: 'Wealth Planning', icon: 'pie', lessons: [
    ['กระจายความเสี่ยงอย่างได้ผล', 'การถือหลายตัวช่วยได้เมื่อสินทรัพย์<b>ไม่ขยับไปทางเดียวกัน</b> (Correlation ต่ำ) ถือหุ้นพลังงานห้าตัวยังเสี่ยงคล้ายถือตัวเดียว ดูสัดส่วนตามกลุ่มและประเภทสินทรัพย์ ไม่ใช่แค่จำนวนตัว', ['#/portfolio', 'ตรวจพอร์ตด้วย X-Ray']],
    ['DCA และดอกเบี้ยทบต้น', 'ลงทุนเท่าๆ กันทุกเดือน (DCA) ช่วยลดผลของจังหวะเวลาที่ไม่ดีและสร้างวินัย ผลตอบแทนที่ทบต้นนานพอสำคัญกว่าการหาจังหวะเข้าที่ดีที่สุด เวลาที่อยู่ในตลาดคือตัวแปรใหญ่', ['#/calc/dca', 'จำลอง DCA']],
    ['กองทุนลดหย่อนภาษี', 'RMF และ ThaiESG ใช้ลดหย่อนภาษีได้ แต่มี<b>เพดานตามรายได้</b>และ<b>เงื่อนไขระยะเวลาถือ</b> ถ้าขายก่อนครบต้องคืนสิทธิ์ เงื่อนไขเปลี่ยนได้ทุกปี ตรวจกับประกาศกรมสรรพากรล่าสุดก่อนซื้อ', ['#/funds/tax', 'คำนวณภาษีที่ประหยัดได้']],
  ], quiz: [
    ['การกระจายความเสี่ยงได้ผลดีเมื่อใด', ['ถือหุ้นกลุ่มเดียวกันหลายตัว', 'สินทรัพย์ไม่ขยับไปทางเดียวกัน', 'ซื้อทุกวัน', 'ถือเงินสดอย่างเดียว'], 1, 'Correlation ต่ำช่วยลดความผันผวนรวม'],
    ['DCA คืออะไร', ['ลงทุนก้อนเดียวตอนราคาต่ำสุด', 'ลงทุนจำนวนเท่าๆ กันสม่ำเสมอ', 'ขายทุกเดือน', 'ใช้เลเวอเรจ'], 1, 'Dollar-Cost Averaging'],
    ['ถ้าขาย RMF / ThaiESG ก่อนครบเงื่อนไข จะเกิดอะไร', ['ได้ภาษีคืนเพิ่ม', 'ต้องคืนสิทธิลดหย่อน', 'ไม่มีผลอะไร', 'บัญชีถูกปิด'], 1, 'ผิดเงื่อนไขต้องคืนภาษีที่ได้ลดหย่อนไป'],
    ['ตัวแปรใดสำคัญที่สุดต่อดอกเบี้ยทบต้น', ['ระยะเวลาที่ลงทุน', 'สีของกองทุน', 'วันในสัปดาห์ที่ซื้อ', 'ชื่อผู้จัดการกองทุน'], 0, 'ยิ่งนานยิ่งทบต้นได้มาก'],
  ] },
];

const load = () => { try { const v = JSON.parse(localStorage.getItem(K) || 'null'); return v && v.read ? v : { read: {}, quiz: {} }; } catch (e) { return { read: {}, quiz: {} }; } };
export function progress() {
  const P = load(); let done = 0, lessons = 0, read = 0;
  const mods = MODS.map(m => { const r = m.lessons.filter((_, i) => P.read[m.id + i]).length, best = P.quiz[m.id] ?? null, ok = r === m.lessons.length && best >= PASS;
    lessons += m.lessons.length; read += r; if (ok) done++; return { id: m.id, read: r, best, ok }; });
  return { mods, done, pct: Math.round((read + MODS.reduce((s, m) => s + ((P.quiz[m.id] ?? 0) >= PASS ? 1 : 0), 0)) / (lessons + MODS.length) * 100), P };
}
const LEVEL = done => done >= 6 ? ['Super Trader', 'ครบทุกบท'] : done >= 4 ? ['Pro', 'เกินครึ่งทาง'] : done >= 2 ? ['Intermediate', 'มีพื้นฐานแน่น'] : done >= 1 ? ['Rookie', 'เริ่มต้นแล้ว'] : ['Starter', 'เริ่มบทแรกกัน'];

export function render(el, args) {
  const save = P => { try { localStorage.setItem(K, JSON.stringify(P)); } catch (e) {} };
  let cur = MODS.find(m => m.id === args[0]) || MODS[Math.max(0, progress().mods.findIndex(m => !m.ok))] || MODS[0];
  let view = args[1] === 'quiz' ? 'quiz' : 'learn', li = 0;

  el.innerHTML = `<div class="wrap page academy">
    <div class="page-h"><div><div class="eyebrow">Academy</div><h1>เส้นทางเรียนรู้</h1>
      <p>6 บทสั้นจากพื้นฐานถึงวางแผนพอร์ต บทละ 3 เรื่องและแบบทดสอบ 4 ข้อ ผ่าน ${PASS}/4 ได้เหรียญ ทุกบทมีลิงก์ให้ลองใช้เครื่องมือจริงทันที</p></div></div>
    <div class="ac-top" id="acTop"></div>
    <div class="ac-grid"><nav class="ac-map" id="acMap" aria-label="บทเรียน"></nav><section class="pnl ac-body" id="acBody"></section></div>
    <p class="src" style="margin-top:14px">เนื้อหาเป็นตัวอย่างที่ร่างไว้สำหรับ Mockup รอแทนด้วยหลักสูตรจริงของสถาบัน · ความคืบหน้าเก็บในเบราว์เซอร์นี้ · ไม่ใช่คำแนะนำการลงทุน</p>
  </div>`;

  function top() {
    const g = progress(), [lv, sub] = LEVEL(g.done);
    $('#acTop').innerHTML = `<div class="ac-ring" style="--p:${g.pct}"><b>${g.pct}%</b><small>เรียนแล้ว</small></div>
      <div class="ac-lv"><small>ระดับของคุณ</small><b>${lv}</b><span>${sub} · ผ่าน ${g.done}/${MODS.length} บท</span></div>
      <div class="ac-badges">${MODS.map((m, i) => `<span class="ac-bd ${g.mods[i].ok ? 'on' : ''}" title="${esc(m.name)}${g.mods[i].ok ? ' · ผ่านแล้ว' : ''}">${ic(m.icon, 18)}</span>`).join('')}</div>`;
  }
  function map() {
    const g = progress();
    $('#acMap').innerHTML = MODS.map((m, i) => { const s = g.mods[i];
      return `<a href="#/academy/${m.id}" class="ac-st ${m === cur ? 'on' : ''} ${s.ok ? 'ok' : ''}"><span class="ac-no">${s.ok ? ic('check', 16) : String(i + 1).padStart(2, '0')}</span>
        <span><b>${esc(m.name)}</b><small>${esc(m.en)} · อ่าน ${s.read}/3 · ${s.best == null ? 'ยังไม่ทำแบบทดสอบ' : 'ทดสอบ ' + s.best + '/4'}</small></span></a>`; }).join('');
  }
  function body() {
    const P = load(), b = $('#acBody');
    if (view === 'learn') {
      const [t, html, link] = cur.lessons[li], read = !!P.read[cur.id + li];
      b.innerHTML = `<div class="ac-h"><span class="eyebrow">บทที่ ${MODS.indexOf(cur) + 1} · ${esc(cur.en)}</span><h2>${esc(cur.name)}</h2></div>
        <div class="ac-tabs">${cur.lessons.map((l, i) => `<button type="button" data-li="${i}" class="${i === li ? 'on' : ''} ${P.read[cur.id + i] ? 'rd' : ''}">${P.read[cur.id + i] ? ic('check', 13) : i + 1}. ${esc(l[0])}</button>`).join('')}
          <button type="button" data-quiz class="qz">${ic('target', 13)} แบบทดสอบ</button></div>
        <article class="ac-lesson"><h3>${esc(t)}</h3><p>${html}</p>${link ? `<a class="ac-try" href="${link[0]}">${ic('bolt', 15)} ลองเลย: ${esc(link[1])} ›</a>` : ''}</article>
        <div class="ac-nav"><button class="btn" type="button" data-li="${li - 1}" ${li ? '' : 'disabled'}>‹ ก่อนหน้า</button>
          <button class="btn btn-g" type="button" data-read>${read ? 'อ่านแล้ว · ' : 'เข้าใจแล้ว · '}${li < cur.lessons.length - 1 ? 'เรื่องถัดไป ›' : 'ไปทำแบบทดสอบ ›'}</button></div>`;
    } else {
      b.innerHTML = `<div class="ac-h"><span class="eyebrow">แบบทดสอบ · ${esc(cur.name)}</span><h2>ตอบ 4 ข้อ ผ่าน ${PASS} ข้อได้เหรียญ</h2></div>
        <form id="qz" class="qz-f">${cur.quiz.map(([q, opts], i) => `<fieldset class="qz-q"><legend>${i + 1}. ${esc(q)}</legend>${opts.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}" required><span>${esc(o)}</span></label>`).join('')}<p class="qz-why" hidden></p></fieldset>`).join('')}
          <div class="ac-nav"><button class="btn" type="button" data-back>‹ กลับไปอ่าน</button><button class="btn btn-g" type="submit">ส่งคำตอบ</button></div></form>`;
      $('#qz').addEventListener('submit', e => {
        e.preventDefault(); const f = e.target; let score = 0;
        cur.quiz.forEach(([, , ok, why], i) => { const v = +f.elements['q' + i].value, fs = f.querySelectorAll('.qz-q')[i], right = v === ok; if (right) score++;
          fs.classList.add(right ? 'right' : 'wrong'); fs.querySelectorAll('label').forEach((l, j) => l.classList.toggle('ans', j === ok));
          const w = fs.querySelector('.qz-why'); w.hidden = false; w.textContent = (right ? '✓ ถูก · ' : '✗ ยังไม่ถูก · ') + why; });
        const P2 = load(); P2.quiz[cur.id] = Math.max(P2.quiz[cur.id] ?? 0, score); save(P2);
        const pass = score >= PASS, next = MODS[MODS.indexOf(cur) + 1];
        f.querySelector('.ac-nav').innerHTML = `<div class="qz-res ${pass ? 'go' : ''}"><b>${score}/4</b><span>${pass ? 'ผ่านแล้ว ได้เหรียญบทนี้' : 'ยังไม่ผ่าน ทบทวนแล้วลองใหม่ได้'}</span></div>
          ${pass && next ? `<a class="btn btn-g" href="#/academy/${next.id}">บทถัดไป: ${esc(next.name)} ›</a>` : `<button class="btn" type="button" data-retry>ทำใหม่</button>`}`;
        if (pass) toast(`${ic(cur.icon, 16)} ได้เหรียญ <b>${esc(cur.name)}</b>`, 'hot');
        if (pass && progress().done === MODS.length) toast(`${ic('star', 16)} เรียนครบทุกบทแล้ว ยินดีด้วย!`, 'hot');
        top(); map();
      });
    }
  }
  top(); map(); body();
  $('#acBody').addEventListener('click', e => {
    const t = e.target.closest('[data-li]'); if (t) { li = +t.dataset.li; view = 'learn'; body(); return; }
    if (e.target.closest('[data-quiz]')) { view = 'quiz'; body(); return; }
    if (e.target.closest('[data-back]')) { view = 'learn'; body(); return; }
    if (e.target.closest('[data-retry]')) { view = 'quiz'; body(); return; }
    if (e.target.closest('[data-read]')) { const P = load(); P.read[cur.id + li] = true; save(P);
      if (li < cur.lessons.length - 1) li++; else view = 'quiz'; body(); top(); map();
      $('#acBody').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
}
