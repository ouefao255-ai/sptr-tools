// Ask AI (mockup): answers come from the site's own data and fixed lessons, not a real model yet
import { $, esc, nf, pct, thDate, thTime, TH_DAY, thDow, hashQuery, roundTick } from '../util.js';
import { ic } from '../icons.js';
import { universe, bySym, calendar, stat, history } from '../data.js';
import { levels } from '../ta.js';

export const title = 'Ask AI';
export const member = true;
export const lockName = 'Ask AI';

const SUGG = ['สัปดาห์นี้มีข่าวอะไรสำคัญบ้าง', 'Position Size คืออะไร คำนวณยังไง', 'หุ้นปันผลสูงในรายการมีตัวไหนบ้าง', 'PTT แนวรับแนวต้านอยู่ตรงไหน',
  'TFEX S50 กำไรขาดทุนคิดยังไง', 'Risk : Reward ที่ดีควรเท่าไร', 'ทองขึ้น 10 ดอลลาร์ ทองไทยขึ้นกี่บาท', 'DR กับ DW ต่างกันยังไง',
  'ซื้อ RMF หรือ ThaiESG ดี', 'DCA เดือนละ 5,000 ได้เท่าไร', 'กลุ่มไหนกำลังเป็นผู้นำตลาด'];
const log = [];

export function render(el, args, opt = {}) {
  el.innerHTML = `<div class="wrap page">
    <div class="page-h"><div><div class="eyebrow">Ask AI</div><h1>ผู้ช่วยเทรด</h1><p>ถามเรื่องเครื่องมือ ข่าวสัปดาห์นี้ หุ้นในรายการ และหลักการวางแผนเทรด</p></div></div>
    <div class="ai">
      <section class="pnl chat"><div class="chat-log" id="log" aria-live="polite"></div>
        <form class="chat-in" id="f"><input id="q" placeholder="พิมพ์คำถาม เช่น KBANK แนวรับอยู่ตรงไหน" autocomplete="off" aria-label="คำถาม"><button class="btn btn-g" type="submit">${ic('send', 16)} ส่ง</button></form></section>
      <div class="stack">
        <section class="pnl"><div class="pnl-h"><h3>ลองถาม</h3></div><div class="sugg" id="sg">${SUGG.map(s => `<button type="button">${esc(s)}</button>`).join('')}</div></section>
        <div class="note">คำตอบในหน้านี้สร้างจากข้อมูลในเว็ปและชุดคำอธิบายที่เตรียมไว้ ยังไม่ได้เชื่อม AI จริง เวอร์ชันจริงจะเชื่อมโมเดล AI ให้ตอบจากบทเรียนของสถาบันและข้อมูลตลาด</div>
        <div class="src">คำตอบเป็นข้อมูลประกอบการศึกษา ไม่ใช่คำแนะนำการลงทุน</div>
      </div>
    </div></div>`;
  const box = $('#log', el);
  const add = (who, html) => { log.push([who, html]); paint(); };
  const paint = () => { box.innerHTML = log.map(([w, h]) => `<div class="msg ${w}">${w === 'bot' ? '<span class="who-b">SUPERTRADER AI</span>' : ''}${h}</div>`).join(''); box.scrollTop = box.scrollHeight; };
  if (!log.length) add('bot', `<p>สวัสดีครับ ผมช่วยตอบเรื่องเครื่องมือในเว็ปนี้ ข่าวเศรษฐกิจ และหลักการวางแผนเทรดได้ ลองเลือกคำถามในกล่อง "ลองถาม" หรือพิมพ์ชื่อหุ้นมาได้เลย</p>`);
  else paint();
  let busy = false, timer = 0;
  const ask = text => {
    const t = text.trim(); if (!t || busy || opt.preview) return;
    add('me', esc(t)); busy = true;
    box.insertAdjacentHTML('beforeend', '<div class="msg bot typing" id="typ"><i></i><i></i><i></i></div>'); box.scrollTop = box.scrollHeight;
    timer = setTimeout(() => { busy = false; $('#typ', el)?.remove(); add('bot', answer(t)); }, 650);
  };
  $('#f', el).addEventListener('submit', e => { e.preventDefault(); const q = $('#q', el); ask(q.value); q.value = ''; });
  $('#sg', el).addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  const hq = hashQuery(); if (hq.q && !opt.preview) { ask(hq.q); window.history.replaceState(null, '', '#/ai'); }
  return () => clearTimeout(timer);
}

/* ---------- answers ---------- */
function answer(q) {
  const s = q.toLowerCase(), U = q.toUpperCase();
  const sym = universe().map(x => x.sym).sort((a, b) => b.length - a.length).find(x => new RegExp('(^|[^A-Z])' + x + '([^A-Z]|$)').test(U));
  if (sym && !/^(DR|DW)$/.test(sym)) return aboutStock(sym);
  if (/ข่าว|nfp|cpi|fomc|fed|ปฏิทิน|ประกาศ/.test(s)) return news();
  if (/\bdr\b|\bdw\b|วอแรนต์|ใบสำคัญแสดงสิทธิ/.test(s)) return P(`<b>DR (Depositary Receipt)</b> คือใบแทนหุ้นต่างประเทศที่ซื้อขายในตลาดไทยเป็นเงินบาท ราคาตามหุ้นแม่และค่าเงิน ได้ปันผลตามสัดส่วน ไม่มีวันหมดอายุ`,
    `<b>DW (Derivative Warrant)</b> คือสิทธิซื้อ (Call) หรือขาย (Put) หุ้นอ้างอิง มีวันหมดอายุและเลเวอเรจสูง มูลค่าลดลงทุกวันเมื่อใกล้หมดอายุ`,
    `ดู DR ทั้งหมดและราคาที่เหมาะสมที่ <a href="#/dr">DR หุ้นต่างประเทศ</a> · ค้นหาและเปรียบเทียบ DW ที่ <a href="#/dw">ค้นหา DW</a>`);
  if (/rmf|thaiesg|esg|ลดหย่อน|ภาษี|กองทุน/.test(s)) return P(`<b>RMF</b> ซื้อได้ 30% ของรายได้ ไม่เกิน 500,000 บาท ต้องถือถึงอายุ 55 และอย่างน้อย 5 ปี เหมาะกับเงินเกษียณ`,
    `<b>ThaiESG</b> ซื้อได้ 30% ของรายได้ ไม่เกิน 300,000 บาท ถือ 5 ปี ลงทุนหุ้นไทยหรือตราสารหนี้ที่เน้นความยั่งยืน`,
    `ลองใส่รายได้ของคุณที่ <a href="#/funds/tax">วางแผนลดหย่อนภาษี</a> หรือคัดกองที่ <a href="#/funds">คัดกรองกองทุน</a> · เงื่อนไขภาษีอาจเปลี่ยนทุกปี ควรตรวจกับกรมสรรพากรก่อนซื้อ`);
  if (/dca|ทบต้น|ออม|รายเดือน/.test(s)) {
    const mo = Number((q.match(/[\d,]{3,}/) || ['5000'])[0].replace(/,/g, '')) || 5000, r = 0.07 / 12;
    const fv = y => mo * ((Math.pow(1 + r, y * 12) - 1) / r);
    return P(`ลงทุนเดือนละ <b>${nf(mo, 0)} บาท</b> ที่ผลตอบแทนเฉลี่ย 7% ต่อปี (ตัวอย่าง):`) +
      `<ul>${[10, 20, 30].map(y => `<li>${y} ปี: ลงเงิน ${nf(mo * 12 * y, 0)} บาท → ประมาณ <b>${nf(fv(y), 0)} บาท</b></li>`).join('')}</ul>` +
      P(`ผลตอบแทนจริงไม่คงที่ทุกปี ปรับตัวเลขเองได้ที่ <a href="#/calc/dca">DCA & ดอกเบี้ยทบต้น</a> หรือวางเป้าเกษียณที่ <a href="#/portfolio/plan">Wealth Planner</a>`);
  }
  if (/เกษียณ|พอร์ต|portfolio|x-ray|xray|กระจาย/.test(s)) return P(`พอร์ตที่ดีไม่ได้วัดจากจำนวนกองทุน แต่วัดจากว่าสินทรัพย์ <b>ไม่ขึ้นลงพร้อมกัน</b> ถ้าถือ 5 กองแต่เป็นหุ้นเทคทั้งหมด ความเสี่ยงยังกระจุกอยู่ที่เดียว`,
    `<a href="#/portfolio">X-Ray พอร์ต</a> แสดงสหสัมพันธ์และสัดส่วนความเสี่ยงที่แต่ละตัวสร้าง ส่วน <a href="#/portfolio/plan">Wealth Planner</a> บอกโอกาสถึงเป้าเกษียณจาก 500 สถานการณ์`);
  if (/กลุ่ม|sector|rotation|ผู้นำ|หมุน/.test(s)) return P(`วงจรกลุ่มแบ่งเป็น 4 ช่อง: <b>ผู้นำตลาด</b> (แข็งกว่าตลาดและเร่งขึ้น) → <b>เริ่มชะลอ</b> → <b>อ่อนแรง</b> → <b>กำลังฟื้น</b> กลุ่มมักวนตามเข็มนาฬิกา`,
    `ดูตำแหน่งล่าสุดของกลุ่มหุ้นไทย สหรัฐ และสินทรัพย์ทั่วโลกที่ <a href="#/market/rotation">วงจรกลุ่ม</a> และคะแนนความแข็งแรงที่ <a href="#/market/ranking">จัดอันดับกลุ่ม</a>`);
  if (/position|ขนาดไม้|กี่หุ้น|size/.test(s)) return P(`<b>Position Size</b> คือจำนวนหุ้นที่ซื้อในไม้หนึ่ง โดยกำหนดจาก "ยอมขาดทุนได้เท่าไร" ไม่ใช่จากเงินที่มี`,
    `สูตร: <b>จำนวนหุ้น = (ทุน × % เสี่ยง) ÷ (ราคาเข้า − Stop Loss)</b> แล้วปัดลงเป็นหลัก 100 หุ้น`,
    `ตัวอย่าง: ทุน 1,000,000 บาท เสี่ยง 1% = 10,000 บาท ซื้อที่ 40.50 ตัดขาดทุน 38.50 (ห่าง 2 บาท) → ซื้อได้ 5,000 หุ้น ถ้าโดน Stop Loss จะเสีย 10,000 บาทพอดี`,
    `ลองใส่ตัวเลขของคุณที่ <a href="#/calc/size">เครื่องคำนวณ Position Size</a>`);
  if (/ปันผล|dividend/.test(s)) {
    const top = universe().filter(x => x.mk === 'TH').sort((a, b) => b.dy - a.dy).slice(0, 5);
    return P('หุ้นไทยในรายการที่อัตราปันผลสูงสุด 5 อันดับ:') + `<ul>${top.map(x => `<li><a href="#/stock/${x.sym}">${x.sym}</a> ${nf(x.dy)}% · P/E ${nf(x.pe, 1)} · ${esc(x.sector)}</li>`).join('')}</ul>` +
      P('ปันผลสูงอย่างเดียวยังไม่พอ ควรดูว่ากำไรสม่ำเสมอไหม และราคาไม่ได้อยู่ในขาลงแรง ดูทั้งหมดได้ที่ <a href="#/stocks/screener?preset=div">คัดกรองหุ้นปันผล</a>');
  }
  if (/tfex|s50|ฟิวเจอร์ส|futures|block|บล็อก/.test(s)) return P(`กำไรขาดทุนของ TFEX = <b>ส่วนต่างราคา × ตัวคูณสัญญา × จำนวนสัญญา</b>`,
    `S50 ตัวคูณ 200 บาทต่อจุด: Long ที่ 860 ขายที่ 870 = 10 จุด × 200 = 2,000 บาทต่อสัญญา · Single Stock Futures (Block Trade) 1 สัญญา = 1,000 หุ้น ราคาหุ้นขยับ 0.50 บาท = 500 บาทต่อสัญญา`,
    `เพราะวางเงินแค่มาร์จิ้น เลเวอเรจจึงสูง ควรคุมความเสี่ยงต่อไม้เหมือนหุ้น ลองคำนวณที่ <a href="#/calc/tfex">เครื่องคำนวณ TFEX / Block Trade</a>`);
  if (/ทอง|gold|xau/.test(s)) {
    const k = 15.244 * 0.965 / 31.1035, fx = 32.46;
    return P(`ทองคำแท่งไทย 96.5% ต่อ 1 บาททองคำ ≈ Spot × ค่าเงินบาท × ${nf(k, 4)}`,
      `ที่ค่าเงิน ${fx} บาท/ดอลลาร์: Spot ขยับ $1 ≈ ${nf(fx * k, 1)} บาท ดังนั้นขึ้น $10 ≈ <b>${nf(fx * k * 10, 0)} บาท</b> (ราคาประกาศจริงปัดทีละ 50 บาท)`,
      `ลองแปลงราคาเองได้ที่ <a href="#/calc/gold">แปลงราคาทองคำ</a>`);
  }
  if (/r:r|risk|reward|rr|ความคุ้ม/.test(s)) return P(`<b>Risk : Reward</b> เทียบกำไรที่คาดไว้กับขาดทุนถ้าผิดทาง เช่น เสี่ยง 1 บาท หวังกำไร 2 บาท = 1 : 2`,
    `ถ้าเทรดที่ 1 : 2 แม้ถูกแค่ 40% ก็ยังมีกำไร (ถูก 4 ครั้ง +8R, ผิด 6 ครั้ง −6R = +2R) โดยทั่วไปควรหาจังหวะที่ได้อย่างน้อย 1 : 1.5`,
    `ในหน้า <a href="#/stock/PTT">กราฟหุ้น</a> จะมีแผนตัวอย่างที่คำนวณ Risk : Reward จากแนวรับแนวต้านให้`);
  if (/stop|ตัดขาดทุน|sl/.test(s)) return P(`<b>Stop Loss</b> คือราคาที่ยอมรับว่าผิดแล้วขายออก ควรตั้งใต้แนวรับเล็กน้อย ไม่ใช่ตั้งตามจำนวนเงินที่อยากเสีย`,
    `ตั้ง Stop Loss ก่อน แล้วค่อยใช้ <a href="#/calc/size">Position Size</a> หาจำนวนหุ้น ไม่ควรเลื่อน Stop Loss ลงเมื่อราคาลงมาใกล้`);
  return P(`ในตัวอย่างนี้ผมยังตอบเรื่องนี้ไม่ได้ ลองถามเรื่องข่าวสัปดาห์นี้ Position Size หุ้นปันผล TFEX ทองคำ DR/DW กองทุนลดหย่อนภาษี DCA วงจรกลุ่ม หรือพิมพ์ชื่อหุ้นในรายการ เช่น PTT, KBANK, NVDA`);
}
const P = (...ps) => ps.map(p => `<p>${p}</p>`).join('');

function news() {
  const now = Date.now(), list = calendar().filter(e => e.t > now - 15 * 60e3 && e.t < now + 8 * 864e5 && e.imp >= 2 && e.k !== 'HOL').slice(0, 7);
  const hol = calendar().filter(e => e.k === 'HOL' && e.t > now - 864e5 && e.t < now + 8 * 864e5);
  if (!list.length) return P('7 วันข้างหน้าไม่มีข่าวผลกระทบสูงหรือกลาง ดูทั้งหมดได้ที่ <a href="#/calendar">ปฏิทินข่าว</a>');
  return P('ข่าวสำคัญ 7 วันข้างหน้า (เวลาไทย):') + `<ul>${list.map(e => `<li>${e.imp === 3 ? '🔴' : '🟠'} ${TH_DAY[thDow(e.t)]} ${thDate(e.t)} ${thTime(e.t)} น. · ${esc(e.name)}</li>`).join('')}</ul>` +
    (hol.length ? P(hol.map(e => `ตลาดหุ้นไทยปิด ${thDate(e.t)}`).join(' · ')) : '') +
    P('ข่าวสีแดงมักทำให้ทองและดัชนีแกว่งแรงในช่วง 15 นาทีแรก ถ้ามีสถานะค้างอยู่ ควรตรวจ Stop Loss ก่อนประกาศ · <a href="#/calendar">เปิดปฏิทินข่าว</a>');
}

function aboutStock(sym) {
  const s = bySym(sym), t = stat(sym), lv = levels(history(sym));
  [...lv.sup, ...lv.res].forEach(l => { l.p = roundTick(l.p, s.mk); });
  const sup = lv.sup[0], res = lv.res[0];
  const tr = { up: 'ขาขึ้น (ราคาและ SMA20 อยู่เหนือ SMA50)', dn: 'ขาลง (ราคาและ SMA20 อยู่ใต้ SMA50)', side: 'ไซด์เวย์' }[t.trend];
  return P(`<b>${esc(s.sym)}</b> ${esc(s.name)} ราคาล่าสุด ${nf(s.last)} (${pct(s.chg)})`,
    `แนวโน้ม: ${tr} · RSI ${nf(t.rsi, 0)}${t.rsi < 30 ? ' (ขายมากเกินไป)' : t.rsi > 70 ? ' (ซื้อมากเกินไป)' : ''}`,
    `แนวรับใกล้สุด ${sup ? `<b>${nf(sup.p)}</b> (${pct((sup.p / s.last - 1) * 100, 1)})` : 'ยังไม่ชัด'} · แนวต้านใกล้สุด ${res ? `<b>${nf(res.p)}</b> (${pct((res.p / s.last - 1) * 100, 1)})` : 'ยังไม่ชัด'}`,
    sup && res ? `ถ้าซื้อที่ราคานี้และตัดขาดทุนใต้แนวรับ 1% (${nf(roundTick(sup.p * 0.99, s.mk))}) เป้าแนวต้านแรกได้ Risk : Reward ประมาณ 1 : ${nf((res.p - s.last) / (s.last - sup.p * 0.99), 2)}` : '',
    `<a href="#/stock/${s.sym}">เปิดกราฟ ${s.sym}</a> · ข้อมูลเทคนิคในตัวอย่างนี้มาจากราคาจำลอง`).replace('<p></p>', '');
}
