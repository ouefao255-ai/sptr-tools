// demo data for the wider tool set: world markets, sectors, news, research, house view, macro, DR, DW, SSF, funds.
// Every number here is SAMPLE data for the mockup (pages say so). Series are seeded so they look the same on every visit.
import { rng, gauss, isoDate } from './util.js';
import { universe, history, TH_AS_OF } from './data.js';

export const MKT_AS_OF = '2026-12-11';
const N = 262, YTD_K = 237;

/* ---------- price walks ---------- */
// closes ending exactly at `last`, last bar moving `chg1d` %, and (optionally) hitting a YTD target
export function walk(seed, last, chg1d, volD = 1, ytd = null, n = N) {
  const r = rng(seed), lr = [];
  for (let i = 0; i < n; i++) lr.push(gauss(r) * volD / 100);
  lr[n - 1] = Math.log(1 + chg1d / 100);
  if (ytd != null) {
    const want = Math.log(1 + ytd / 100); let have = 0;
    for (let i = n - YTD_K; i < n; i++) have += lr[i];
    const adj = (want - have) / (YTD_K - 1);
    for (let i = n - YTD_K; i < n - 1; i++) lr[i] += adj;
  }
  const c = new Array(n); c[n - 1] = last;
  for (let i = n - 1; i > 0; i--) c[i - 1] = c[i] / Math.exp(lr[i]);
  return c;
}
export const ret = (c, k) => (c[c.length - 1] / c[Math.max(0, c.length - 1 - k)] - 1) * 100;
export const PERIODS = [['1D', 'วันนี้', 1], ['1W', '1 สัปดาห์', 5], ['1M', '1 เดือน', 21], ['3M', '3 เดือน', 63], ['YTD', 'ต้นปี', YTD_K], ['1Y', '1 ปี', 250]];
export const perf = (c, key) => ret(c, PERIODS.find(p => p[0] === key)[2]);

/* ---------- world markets ---------- */
export const REGIONS = [['all', 'ทั้งหมด'], ['US', 'สหรัฐฯ'], ['EU', 'ยุโรป'], ['ASIA', 'เอเชีย'], ['TH', 'ไทย'], ['OTHER', 'สินทรัพย์อื่น']];
const A = [
  ['SPX', 'S&P 500', 'หุ้นใหญ่สหรัฐ', 'US', 'eq', 6892.3, 0.38, 16.8, 0.9],
  ['NDX', 'Nasdaq 100', 'หุ้นเทคสหรัฐ', 'US', 'eq', 25410.8, 0.82, 21.4, 1.2],
  ['DJI', 'Dow Jones', 'หุ้นบลูชิพสหรัฐ', 'US', 'eq', 48120.5, 0.21, 12.6, 0.8],
  ['RUT', 'Russell 2000', 'หุ้นเล็กสหรัฐ', 'US', 'eq', 2512.4, -0.35, 11.2, 1.4],
  ['SX5E', 'Euro Stoxx 50', 'หุ้นใหญ่ยูโรโซน', 'EU', 'eq', 5712.6, 0.15, 15.1, 0.9],
  ['DAX', 'DAX', 'หุ้นเยอรมนี', 'EU', 'eq', 24310.2, 0.28, 21.8, 1.0],
  ['UKX', 'FTSE 100', 'หุ้นอังกฤษ', 'EU', 'eq', 9688.4, -0.12, 17.9, 0.7],
  ['CAC', 'CAC 40', 'หุ้นฝรั่งเศส', 'EU', 'eq', 8105.3, 0.09, 9.6, 0.9],
  ['N225', 'Nikkei 225', 'หุ้นญี่ปุ่น', 'ASIA', 'eq', 50320, 0.65, 26.1, 1.3],
  ['HSI', 'Hang Seng', 'หุ้นฮ่องกง', 'ASIA', 'eq', 25840.7, -0.42, 28.8, 1.3],
  ['SHCOMP', 'Shanghai Comp.', 'หุ้นจีน A', 'ASIA', 'eq', 3910.4, -0.18, 16.7, 0.9],
  ['KOSPI', 'KOSPI', 'หุ้นเกาหลีใต้', 'ASIA', 'eq', 4020.6, 1.12, 62.0, 1.4],
  ['TWSE', 'Taiex', 'หุ้นไต้หวัน', 'ASIA', 'eq', 27650.3, 0.74, 24.5, 1.2],
  ['NIFTY', 'Nifty 50', 'หุ้นอินเดีย', 'ASIA', 'eq', 26080.5, 0.31, 10.3, 0.8],
  ['VNI', 'VN-Index', 'หุ้นเวียดนาม', 'ASIA', 'eq', 1655.2, -0.55, 30.6, 1.1],
  ['SET', 'SET Index', 'ตลาดหุ้นไทย', 'TH', 'eq', 1318.42, 0.64, -5.8, 1.0],
  ['SET50', 'SET50', 'หุ้นใหญ่ 50 ตัว', 'TH', 'eq', 862.17, 0.71, -3.9, 1.0],
  ['MAI', 'mai', 'ตลาด mai', 'TH', 'eq', 238.55, -0.42, -22.4, 1.2],
  ['XAU', 'Gold Spot', 'ทองคำ USD/oz', 'OTHER', 'cmd', 4218.6, -0.27, 60.5, 1.2],
  ['XAG', 'Silver', 'โลหะเงิน USD/oz', 'OTHER', 'cmd', 52.4, -0.8, 78, 2.0],
  ['BRENT', 'Brent', 'น้ำมันดิบเบรนท์', 'OTHER', 'cmd', 63.8, 1.1, -14.5, 1.8],
  ['WTI', 'WTI', 'น้ำมันดิบ WTI', 'OTHER', 'cmd', 60.2, 1.2, -16, 1.9],
  ['HG', 'Copper', 'ทองแดง USD/lb', 'OTHER', 'cmd', 5.12, 0.4, 26, 1.4],
  ['BTC', 'Bitcoin', 'บิตคอยน์ USD', 'OTHER', 'crypto', 92450, 2.1, -1.2, 2.8],
  ['DXY', 'Dollar Index', 'ดัชนีดอลลาร์', 'OTHER', 'fx', 99.2, -0.1, -8.6, 0.4],
  ['USDTHB', 'USD/THB', 'ค่าเงินบาท', 'OTHER', 'fx', 32.46, -0.15, -4.9, 0.4],
];
export const CLS = { eq: 'หุ้น', cmd: 'สินค้าโภคภัณฑ์', crypto: 'คริปโต', fx: 'ค่าเงิน' };
let ASSETS_ = null;
export function assets() {
  if (ASSETS_) return ASSETS_;
  ASSETS_ = A.map(([id, name, th, region, cls, last, chg, ytd, vol]) => {
    const c = walk('A' + id, last, chg, vol, ytd);
    return { id, name, th, region, cls, last, chg, c, d: id === 'USDTHB' ? 3 : last < 100 ? 2 : last > 20000 ? 0 : 2 };
  });
  return ASSETS_;
}
export const asset = id => assets().find(a => a.id === id);

/* ---------- sectors ---------- */
const USS = [
  ['XLK', 'Technology', 'เทคโนโลยี', 24, 1.3], ['XLC', 'Communication', 'สื่อสาร', 20, 1.2], ['XLY', 'Discretionary', 'สินค้าฟุ่มเฟือย', 6, 1.2],
  ['XLP', 'Staples', 'สินค้าจำเป็น', 2, 0.7], ['XLE', 'Energy', 'พลังงาน', 4, 1.4], ['XLF', 'Financials', 'การเงิน', 11, 1.0],
  ['XLV', 'Health Care', 'สุขภาพ', 9, 0.9], ['XLI', 'Industrials', 'อุตสาหกรรม', 16, 1.0], ['XLB', 'Materials', 'วัตถุดิบ', 8, 1.1],
  ['XLRE', 'Real Estate', 'อสังหาฯ', 3, 1.0], ['XLU', 'Utilities', 'สาธารณูปโภค', 17, 0.9],
];
let USSEC = null;
export function usSectors() {
  if (USSEC) return USSEC;
  const r = rng('uss');
  USSEC = USS.map(([id, en, th, ytd, vol]) => { const chg = +(gauss(r) * 0.8).toFixed(2); return { id, en, th, chg, c: walk('S' + id, 100 + r() * 50, chg, vol, ytd) }; });
  return USSEC;
}
// Thai sectors: a market-cap-weighted index built from the stocks' (demo) price histories
let THSEC = null;
export function thSectors() {
  if (THSEC) return THSEC;
  const th = universe().filter(s => s.mk === 'TH'), names = [...new Set(th.map(s => s.sector))];
  THSEC = names.map(name => {
    const ss = th.filter(s => s.sector === name), cap = ss.reduce((a, s) => a + s.mcap, 0);
    const n = Math.min(...ss.map(s => history(s.sym).length)), c = [];
    for (let i = 0; i < n; i++) {
      let v = 0; ss.forEach(s => { const h = history(s.sym); v += s.mcap / cap * h[h.length - n + i].c / h[h.length - n].c; });
      c.push(v * 100);
    }
    return { id: name, th: name, en: name, n: ss.length, cap, chg: ss.reduce((a, s) => a + s.chg * s.mcap, 0) / cap, c, syms: ss.map(s => s.sym) };
  }).sort((a, b) => b.cap - a.cap);
  return THSEC;
}
export function setIndexSeries() {     // the SET-like benchmark for Thai rotation: cap-weighted across all demo stocks
  const th = thSectors(), n = Math.min(...th.map(s => s.c.length)), cap = th.reduce((a, s) => a + s.cap, 0);
  return Array.from({ length: n }, (_, i) => th.reduce((a, s) => a + s.cap / cap * s.c[s.c.length - n + i], 0));
}

/* ---------- relative rotation (RS-Ratio / RS-Momentum, simplified) ---------- */
export function rotation(c, bench, tail = 5, step = 5) {
  // RS is smoothed (EMA 10) before normalising, so weekly points move like a rotation instead of daily noise
  const n = Math.min(c.length, bench.length), a = c.slice(-n), b = bench.slice(-n);
  const ema = (x, k) => { const al = 2 / (k + 1); let e = null; return x.map(v => v == null ? null : (e = e == null ? v : e + al * (v - e))); };
  const rs = ema(a.map((v, i) => v / b[i]), 10);
  const L = 50, ratio = rs.map((v, i) => i < L ? null : 100 * v / (rs.slice(i - L, i).reduce((x, y) => x + y, 0) / L));
  const rS = ema(ratio, 5);
  const mom = rS.map((v, i) => v == null || i < L + 10 ? null : 100 + (v / (rS.slice(i - 10, i).reduce((x, y) => x + y, 0) / 10) - 1) * 250);
  const pts = [];
  for (let k = tail - 1; k >= 0; k--) { const i = n - 1 - k * step; if (rS[i] != null && mom[i] != null) pts.push([rS[i], mom[i]]); }
  return pts;
}
export const QUAD = p => p[0] >= 100 ? (p[1] >= 100 ? 'lead' : 'weak') : (p[1] >= 100 ? 'imp' : 'lag');
export const QNAME = { lead: 'ผู้นำตลาด', weak: 'เริ่มชะลอ', lag: 'อ่อนแรง', imp: 'กำลังฟื้น' };

/* ---------- news (sample headlines written for the mockup) ---------- */
const NEWS_RAW = [
  ['2026-12-14 07:40', 'ต่างประเทศ', 'US', 0, 'ดัชนีหุ้นสหรัฐปิดบวกเล็กน้อย นักลงทุนรอตัวเลขเงินเฟ้อสัปดาห์หน้า', 'กลุ่มเทคโนโลยียังเป็นแรงหนุนหลัก ขณะที่กลุ่มพลังงานฟื้นตามราคาน้ำมัน', ['SPX', 'NDX']],
  ['2026-12-14 07:15', 'ทองคำ', 'OTHER', -1, 'ทองคำย่อตัวจากแรงขายทำกำไร หลังขึ้นต่อเนื่อง 3 วัน', 'แนวรับระยะสั้นอยู่บริเวณ 4,180 ดอลลาร์ ติดตามค่าเงินดอลลาร์และ Bond Yield', ['XAU']],
  ['2026-12-14 06:50', 'เศรษฐกิจ', 'ASIA', 1, 'ตัวเลขส่งออกเกาหลีใต้ดีกว่าคาด หนุนหุ้นกลุ่มชิป', 'ความต้องการชิปหน่วยความจำยังแข็งแรง ดัชนี KOSPI ทำจุดสูงใหม่ของปี', ['KOSPI']],
  ['2026-12-13 18:20', 'หุ้นไทย', 'TH', 1, 'กลุ่มธนาคารนำตลาดหุ้นไทย แรงซื้อกลับเข้าหุ้นใหญ่', 'มูลค่าซื้อขายเพิ่มขึ้นจากค่าเฉลี่ย 5 วัน ต่างชาติซื้อสุทธิเป็นวันที่สอง', ['KBANK', 'SCB', 'BBL']],
  ['2026-12-13 17:05', 'หุ้นไทย', 'TH', 0, 'SET ยืนเหนือ 1,300 จุด จับตาแนวต้าน 1,330 จุด', 'ภาพรวมยังแกว่งในกรอบ หุ้นปันผลสูงเริ่มมีแรงซื้อก่อนช่วงขึ้นเครื่องหมาย XD', ['SET']],
  ['2026-12-13 15:40', 'น้ำมัน', 'OTHER', 1, 'ราคาน้ำมันดิบดีดตัว หลังสต็อกน้ำมันสหรัฐลดลงมากกว่าคาด', 'หุ้นกลุ่มพลังงานในไทยมีแนวโน้มได้แรงหนุนระยะสั้น', ['BRENT', 'WTI', 'PTTEP', 'PTT']],
  ['2026-12-13 13:10', 'บริษัท', 'TH', 1, 'หุ้นชิ้นส่วนอิเล็กทรอนิกส์ฟื้นตัว ตามกระแสหุ้นเทคในเอเชีย', 'ราคายังห่างจากจุดสูงสุด 52 สัปดาห์ ควรดูแนวต้านก่อนเข้า', ['DELTA', 'KCE', 'CCET']],
  ['2026-12-13 10:30', 'เศรษฐกิจ', 'TH', 0, 'กนง. คงดอกเบี้ยตามคาด ส่งสัญญาณติดตามเศรษฐกิจใกล้ชิด', 'ตลาดตีความว่ายังมีโอกาสผ่อนคลายเพิ่มในปีหน้าหากเศรษฐกิจชะลอ', ['SET']],
  ['2026-12-12 21:45', 'ต่างประเทศ', 'US', -1, 'หุ้นเทคใหญ่สหรัฐแกว่งตัวแรง หลังนักลงทุนประเมินมูลค่าใหม่', 'ความผันผวนเพิ่มขึ้นก่อนการประชุมเฟด ระวังการเปิดสถานะใหญ่', ['NDX', 'NVDA', 'AAPL']],
  ['2026-12-12 19:00', 'ต่างประเทศ', 'EU', 0, 'ตลาดยุโรปปิดผสม ECB ส่งสัญญาณคงดอกเบี้ยต่อ', 'หุ้นกลุ่มธนาคารยุโรปปรับขึ้น ขณะกลุ่มสินค้าฟุ่มเฟือยอ่อนตัว', ['SX5E', 'DAX']],
  ['2026-12-12 16:30', 'ค่าเงิน', 'OTHER', 1, 'เงินบาทแข็งค่า ตามดอลลาร์ที่อ่อนตัวลง', 'แนวโน้มบาทแข็งหนุนหุ้นที่มีต้นทุนนำเข้า แต่กดดันกลุ่มส่งออก', ['USDTHB', 'DXY']],
  ['2026-12-12 14:15', 'บริษัท', 'TH', 1, 'หุ้นค้าปลีกได้แรงหนุนช่วงเทศกาลปลายปี', 'ยอดขายสาขาเดิมคาดฟื้นตัว ติดตามงบไตรมาส 4 ช่วงกุมภาพันธ์', ['CPALL', 'CRC', 'HMPRO']],
  ['2026-12-12 11:00', 'คริปโต', 'OTHER', 1, 'บิตคอยน์ฟื้นเหนือ 90,000 ดอลลาร์ แรงซื้อกลับเข้ากองทุน ETF', 'ความผันผวนยังสูง ควรใช้ขนาดไม้เล็กและตั้ง Stop Loss', ['BTC']],
  ['2026-12-12 09:20', 'เศรษฐกิจ', 'ASIA', -1, 'ตัวเลขเงินเฟ้อจีนต่ำกว่าคาด สะท้อนอุปสงค์ในประเทศยังอ่อน', 'ตลาดคาดมาตรการกระตุ้นเพิ่มเติม หุ้นจีนแกว่งในกรอบ', ['HSI', 'SHCOMP']],
  ['2026-12-11 18:40', 'หุ้นไทย', 'TH', -1, 'หุ้นสื่อสารอ่อนตัว นักลงทุนขายทำกำไรหลังขึ้นแรง', 'ยังอยู่ในแนวโน้มขาขึ้นระยะกลาง รอดูการยืนแนวรับ', ['ADVANC', 'TRUE']],
  ['2026-12-11 16:00', 'บริษัท', 'TH', 1, 'หุ้นโรงพยาบาลได้แรงหนุนจากผู้ป่วยต่างชาติช่วงไฮซีซัน', 'กลุ่มการแพทย์ฟื้นตัวจากจุดต่ำ ติดตามการผ่านแนวต้าน SMA50', ['BDMS', 'BH']],
  ['2026-12-11 12:30', 'บริษัท', 'TH', 0, 'กลุ่มอสังหาฯ แกว่งตัว รอความชัดเจนมาตรการกระตุ้นปีหน้า', 'หุ้นปันผลสูงในกลุ่มยังเป็นที่สนใจของนักลงทุนระยะยาว', ['CPN', 'WHA', 'SIRI']],
  ['2026-12-11 08:10', 'ต่างประเทศ', 'ASIA', 1, 'Nikkei ปิดบวกตามเงินเยนที่อ่อนค่า', 'กลุ่มส่งออกญี่ปุ่นนำตลาด ขณะที่ BoJ ยังไม่เร่งขึ้นดอกเบี้ย', ['N225']],
];
export const NEWS_CATS = ['ทั้งหมด', 'หุ้นไทย', 'ต่างประเทศ', 'เศรษฐกิจ', 'บริษัท', 'ทองคำ', 'น้ำมัน', 'ค่าเงิน', 'คริปโต'];
export const NEWS = NEWS_RAW.map(([t, cat, region, sent, title, sum, tags], i) => ({ id: i + 1, t: Date.parse(t.replace(' ', 'T') + ':00+07:00'), cat, region, sent, title, sum, tags }));

/* ---------- research library (sample articles; education-first, no buy/sell calls) ---------- */
export const RESEARCH = [
  { id: 'rsi-trend', cat: 'เทคนิค', title: 'อ่าน RSI ให้ถูกบริบท: ขาขึ้นกับขาลงใช้คนละเกณฑ์', mins: 6, member: false, date: '2026-12-12',
    sum: 'RSI ต่ำกว่า 30 ไม่ได้แปลว่าต้องซื้อเสมอ ในขาลงแรงราคาอยู่โซน oversold ได้นาน บทความนี้สรุปวิธีใช้ RSI คู่กับเส้นค่าเฉลี่ย',
    body: ['ในตลาดขาขึ้น RSI มักแกว่งในกรอบ 40–80 การย่อลงมาแถว 40–50 พร้อมราคายืนเหนือ SMA50 มักเป็นจังหวะที่ได้เปรียบกว่ารอ RSI 30', 'ในตลาดขาลง RSI มักแกว่งในกรอบ 20–60 การเด้งขึ้นไปแตะ 55–60 แล้วไม่ผ่าน มักเป็นสัญญาณให้ระวัง ไม่ใช่สัญญาณซื้อ', 'ทดลองดูได้ใน Indicator Lab: เลือกหุ้น เลือกกฎ RSI แล้วเทียบกับการเข้าซื้อทุกวัน จะเห็นว่าเงื่อนไขไหนได้เปรียบจริง'] },
  { id: 'fomc-week', cat: 'มหภาค', title: 'สัปดาห์ FOMC: เตรียมพอร์ตอย่างไรให้ไม่โดนสะบัด', mins: 5, member: false, date: '2026-12-07',
    sum: 'ช่วงประกาศดอกเบี้ยเฟด ราคาทองและดัชนีมักแกว่งแรงทั้งสองทาง หลักง่ายๆ คือลดขนาดไม้และไม่เปิดสถานะใหม่ก่อนประกาศ',
    body: ['ตรวจปฏิทินข่าวว่าประกาศกี่โมงเวลาไทย (ปกติ 01:00 หรือ 02:00 ขึ้นกับช่วงเวลาออมแสง)', 'ถ้ามีสถานะอยู่แล้ว ให้ขยับ Stop Loss ให้อยู่นอกกรอบความผันผวนช่วงข่าว หรือปิดบางส่วน', 'หลังประกาศ 15–30 นาที ให้ราคาเลือกทางก่อนค่อยพิจารณาเข้าใหม่'] },
  { id: 'position-size', cat: 'บริหารเงิน', title: 'ทำไมขนาดไม้สำคัญกว่าจุดเข้า', mins: 7, member: true, date: '2026-12-03',
    sum: 'ระบบเดียวกัน ใช้ขนาดไม้ต่างกัน ผลลัพธ์ต่างกันมาก การกำหนดความเสี่ยงต่อไม้ 1–2% ช่วยให้อยู่รอดในช่วงแพ้ติดกัน',
    body: ['สมมติแพ้ติดกัน 8 ไม้ ถ้าเสี่ยงไม้ละ 1% พอร์ตลดราว 7.7% แต่ถ้าเสี่ยงไม้ละ 5% พอร์ตลดถึง 33.7%', 'เครื่องคำนวณ Position Size จะบอกจำนวนหุ้นที่ซื้อได้จากทุน ความเสี่ยง และ Stop Loss', 'ข้อสำคัญ: ตั้ง Stop Loss จากกราฟก่อน แล้วค่อยคำนวณขนาดไม้ ไม่ใช่กลับกัน'] },
  { id: 'div-trap', cat: 'หุ้นปันผล', title: 'กับดักหุ้นปันผลสูง: ดูอะไรนอกจาก Dividend Yield', mins: 6, member: true, date: '2026-11-28',
    sum: 'ปันผลสูงอาจมาจากราคาที่ร่วงแรง ให้ดูความสม่ำเสมอของการจ่าย อัตราการจ่ายปันผล และกระแสเงินสด',
    body: ['ดูประวัติการจ่ายย้อนหลังอย่างน้อย 5 ปี การจ่ายที่ลดลงต่อเนื่องเป็นสัญญาณเตือน', 'Payout Ratio เกิน 100% บ่อยๆ แปลว่าจ่ายเกินกำไร', 'ใช้ Dividend Center เปรียบเทียบ 2–4 ตัวพร้อมกัน และจำลองรายได้ปันผลหลังหักภาษี 10%'] },
  { id: 'sector-rotation', cat: 'กลยุทธ์', title: 'Sector Rotation: ใช้ Rotation Map หากลุ่มที่กำลังฟื้น', mins: 8, member: true, date: '2026-11-21',
    sum: 'กลุ่มที่ย้ายจากโซน "อ่อนแรง" ไป "กำลังฟื้น" มักให้จังหวะที่ดีก่อนกลายเป็นผู้นำตลาด',
    body: ['แกนนอนคือความแข็งแรงเทียบตลาด แกนตั้งคือแรงส่ง (โมเมนตัม) ของความแข็งแรงนั้น', 'กลุ่มมักวนตามเข็มนาฬิกา: กำลังฟื้น → ผู้นำตลาด → เริ่มชะลอ → อ่อนแรง', 'ใช้ร่วมกับกราฟรายตัว เลือกหุ้นที่แข็งที่สุดในกลุ่มที่กำลังเข้าโซนผู้นำ'] },
  { id: 'gold-thb', cat: 'ทองคำ', title: 'ราคาทองไทยขยับจากอะไรบ้าง', mins: 4, member: false, date: '2026-11-14',
    sum: 'ราคาทองแท่ง 96.5% ในไทยขึ้นกับราคา Spot (USD/oz) และค่าเงินบาทพร้อมกัน บาทแข็งอาจทำให้ทองไทยไม่ขึ้นแม้ Spot ขึ้น',
    body: ['สูตรประมาณ: Spot × USD/THB × 0.4729 แล้วปัดเป็นขั้น 50 บาท', 'ถ้า Spot +1% แต่บาทแข็ง 1% ราคาทองไทยจะแทบไม่เปลี่ยน', 'ลองใช้เครื่องแปลงราคาทองดูผลของแต่ละปัจจัย'] },
  { id: 'block-trade', cat: 'อนุพันธ์', title: 'Block Trade กับ Single Stock Futures ต่างจากซื้อหุ้นตรงอย่างไร', mins: 7, member: true, date: '2026-11-07',
    sum: 'ใช้เงินวางหลักประกันเพียงส่วนหนึ่ง มีต้นทุนดอกเบี้ยแฝงในราคา และต้องเข้าใจเรื่องปันผลและวันหมดอายุ',
    body: ['ราคาฟิวเจอร์สทฤษฎี ≈ ราคาหุ้น × (1 + ดอกเบี้ย × วัน/365) − ปันผลที่จะขึ้น XD ก่อนหมดอายุ', 'ขาดทุนได้มากกว่าหลักประกัน หากไม่ควบคุมขนาดสัญญา', 'ใช้เครื่องคำนวณต้นทุนใน Block Trade Center เทียบกับการซื้อหุ้นตรงก่อนตัดสินใจ'] },
  { id: 'dw-basics', cat: 'อนุพันธ์', title: 'เลือก DW ดูอะไร: Effective Gearing, Moneyness และวันหมดอายุ', mins: 6, member: true, date: '2026-10-31',
    sum: 'DW เวลาเหลือน้อยเสื่อมค่าเร็ว เลือกรุ่นที่ใกล้ราคาใช้สิทธิ์ อายุเหลือพอ และ Spread แคบ',
    body: ['Effective Gearing บอกว่าหุ้นแม่ขยับ 1% DW ขยับประมาณกี่ %', 'DW ที่ Out of the Money มากๆ ราคาถูกแต่โอกาสหมดค่าสูง', 'ใช้ DW Search กรองตามหุ้นแม่ Call/Put และเดือนหมดอายุ แล้วเทียบ 2–3 รุ่นก่อนเลือก'] },
  { id: 'drawdown', cat: 'บริหารเงิน', title: 'Drawdown: ตัวเลขที่บอกว่าเราจะนอนหลับไหม', mins: 5, member: false, date: '2026-10-24',
    sum: 'พอร์ตที่ลดลง 50% ต้องกำไร 100% ถึงจะกลับมาเท่าเดิม Portfolio X-Ray แสดง Max Drawdown ของพอร์ตก่อนลงเงินจริง',
    body: ['ขาดทุน 10% ต้องกำไร 11.1% เพื่อกลับทุน, ขาดทุน 30% ต้องกำไร 42.9%', 'กระจายสินทรัพย์ที่ไม่ไปทางเดียวกัน (Correlation ต่ำ) ช่วยลด Drawdown', 'ทดลองใน Portfolio X-Ray แล้วกด Stress Test ดูผลกระทบแต่ละเหตุการณ์'] },
  { id: 'tax-fund', cat: 'กองทุน', title: 'RMF กับ ThaiESG ปีนี้เลือกอย่างไร', mins: 6, member: false, date: '2026-10-17',
    sum: 'แต่ละแบบมีเพดานและเงื่อนไขถือครองต่างกัน วางแผนจากรายได้และเป้าหมายก่อนเลือกกองทุน',
    body: ['คำนวณเพดานลดหย่อนจากรายได้ต่อปี ด้วย Tax Planner ในหน้ากองทุน', 'เลือกนโยบายกองทุนให้ตรงกับระยะเวลาที่ต้องถือ', 'อย่าซื้อเพราะลดหย่อนอย่างเดียว ดูความเสี่ยงและค่าธรรมเนียมประกอบ'] },
];

/* ---------- house view (template; analysts fill in the real view) ---------- */
export const STANCE = [['pos', 'Positive', 'บวก'], ['spos', 'Slightly Positive', 'ค่อนข้างบวก'], ['neu', 'Neutral', 'เป็นกลาง'], ['sneg', 'Slightly Negative', 'ค่อนข้างลบ'], ['neg', 'Negative', 'ลบ']];
export const HOUSE = [
  ['หุ้นสหรัฐ', 'eq', 'spos', 'spos', 'กำไรบริษัทใหญ่ยังโต แต่ราคาสะท้อนข่าวดีไปมาก'],
  ['หุ้นยุโรป', 'eq', 'neu', 'neu', 'มูลค่าไม่แพง แต่เศรษฐกิจยังฟื้นช้า'],
  ['หุ้นญี่ปุ่น', 'eq', 'pos', 'spos', 'การปฏิรูปบรรษัทภิบาลหนุนผลตอบแทนผู้ถือหุ้น'],
  ['หุ้นจีน', 'eq', 'neu', 'neu', 'รอมาตรการกระตุ้นที่ชัดเจน ความผันผวนสูง'],
  ['หุ้นอินเดีย', 'eq', 'spos', 'spos', 'เศรษฐกิจโตแข็งแรง แต่มูลค่าค่อนข้างสูง'],
  ['หุ้นเวียดนาม', 'eq', 'spos', 'pos', 'ลุ้นการยกระดับตลาด กระแสเงินต่างชาติ'],
  ['หุ้นไทย', 'eq', 'neu', 'spos', 'มูลค่าถูกเทียบอดีต รอสัญญาณการฟื้นตัวของกำไร'],
  ['หุ้นเทคโนโลยีโลก', 'eq', 'spos', 'neu', 'ธีม AI ยังแข็งแรง แต่ควรระวังการกระจุกตัว'],
  ['พันธบัตรรัฐบาลไทย', 'fi', 'spos', 'spos', 'ดอกเบี้ยนโยบายมีแนวโน้มทรงตัวถึงลดลง'],
  ['พันธบัตรรัฐบาลสหรัฐ', 'fi', 'spos', 'neu', 'ผลตอบแทนยังน่าสนใจสำหรับการถือระยะกลาง'],
  ['หุ้นกู้เอกชน', 'fi', 'neu', 'neu', 'เลือกเฉพาะผู้ออกที่มีอันดับเครดิตดี'],
  ['ทองคำ', 'alt', 'spos', 'neu', 'แรงซื้อจากธนาคารกลางยังหนุน แต่ราคาขึ้นมามากแล้ว'],
  ['น้ำมัน', 'alt', 'sneg', 'neu', 'อุปทานเพิ่มขึ้น กดดันราคา'],
  ['REIT / โครงสร้างพื้นฐาน', 'alt', 'neu', 'spos', 'ได้ประโยชน์หากดอกเบี้ยลดลง'],
  ['ดอลลาร์สหรัฐ', 'fx', 'sneg', 'sneg', 'ส่วนต่างดอกเบี้ยแคบลง'],
  ['เงินบาท', 'fx', 'neu', 'neu', 'แกว่งตามดอลลาร์และราคาทอง'],
  ['คริปโต', 'alt', 'neu', 'neu', 'ผันผวนสูง เหมาะกับสัดส่วนเล็กเท่านั้น'],
];

/* ---------- macro (sample figures) ---------- */
export const MACRO = [
  { id: 'US', name: 'สหรัฐฯ', flag: 'US', rate: 3.625, rateTxt: '3.50–3.75', next: 'ลด', cpi: 2.8, core: 3.0, gdp: 1.9, pmi: 52.1, unemp: 4.4, fpe: 22.4, fpe10: 18.2, eps: 12.1, rev: 1.18, y10: 4.12, y2: 3.52 },
  { id: 'EU', name: 'ยูโรโซน', flag: 'EU', rate: 2.0, rateTxt: '2.00', next: 'คง', cpi: 2.1, core: 2.4, gdp: 1.2, pmi: 49.6, unemp: 6.3, fpe: 14.6, fpe10: 13.4, eps: 7.2, rev: 0.94, y10: 2.68, y2: 2.05 },
  { id: 'JP', name: 'ญี่ปุ่น', flag: 'JP', rate: 0.75, rateTxt: '0.75', next: 'ขึ้น', cpi: 2.4, core: 2.2, gdp: 0.8, pmi: 49.8, unemp: 2.5, fpe: 16.2, fpe10: 14.8, eps: 9.4, rev: 1.05, y10: 1.78, y2: 1.02 },
  { id: 'CN', name: 'จีน', flag: 'CN', rate: 3.0, rateTxt: 'LPR 3.00', next: 'ลด', cpi: 0.3, core: 0.6, gdp: 4.6, pmi: 50.2, unemp: 5.1, fpe: 11.3, fpe10: 11.9, eps: 10.2, rev: 0.88, y10: 1.82, y2: 1.45 },
  { id: 'IN', name: 'อินเดีย', flag: 'IN', rate: 5.5, rateTxt: '5.50', next: 'คง', cpi: 1.8, core: 3.9, gdp: 7.4, pmi: 57.6, unemp: 5.2, fpe: 21.5, fpe10: 19.0, eps: 15.3, rev: 1.10, y10: 6.48, y2: 5.72 },
  { id: 'VN', name: 'เวียดนาม', flag: 'VN', rate: 4.5, rateTxt: '4.50', next: 'คง', cpi: 3.3, core: 3.2, gdp: 7.6, pmi: 52.4, unemp: 2.2, fpe: 11.0, fpe10: 13.1, eps: 14.2, rev: 1.22, y10: 3.25, y2: 2.4 },
  { id: 'TH', name: 'ไทย', flag: 'TH', rate: 1.25, rateTxt: '1.25', next: 'ลด', cpi: 0.5, core: 0.8, gdp: 2.0, pmi: 51.0, unemp: 0.9, fpe: 13.8, fpe10: 15.6, eps: 6.1, rev: 0.82, y10: 1.62, y2: 1.18 },
];

/* ---------- DR (depositary receipts) — sample codes & prices ---------- */
const DRS = [
  ['AAPL80', 'AAPL', 'Apple', 'US', 'เทคโนโลยี', 254.6, 1.2, 100, 2.1, true], ['NVDA80', 'NVDA', 'NVIDIA', 'US', 'เทคโนโลยี', 186.4, 2.8, 100, 2.4, true],
  ['MSFT80', 'MSFT', 'Microsoft', 'US', 'เทคโนโลยี', 512.3, -0.6, 200, 1.6, true], ['GOOG80', 'GOOGL', 'Alphabet', 'US', 'สื่อสาร', 251.9, 0.8, 100, 1.9, true],
  ['AMZN80', 'AMZN', 'Amazon', 'US', 'สินค้าฟุ่มเฟือย', 226.3, 0.4, 100, 1.7, false], ['TSLA80', 'TSLA', 'Tesla', 'US', 'สินค้าฟุ่มเฟือย', 436.5, 3.6, 200, 2.6, false],
  ['META80', 'META', 'Meta Platforms', 'US', 'สื่อสาร', 708.2, -1.1, 300, 1.4, true], ['TENCENT80', '0700', 'Tencent', 'HK', 'สื่อสาร', 612.5, -0.8, 50, 1.2, true],
  ['BABA80', '9988', 'Alibaba', 'HK', 'สินค้าฟุ่มเฟือย', 158.4, -1.9, 20, 0.9, true], ['XIAOMI80', '1810', 'Xiaomi', 'HK', 'เทคโนโลยี', 46.2, 2.2, 5, 0.6, false],
  ['BYD80', '1211', 'BYD', 'HK', 'ยานยนต์', 102.8, -0.7, 10, 0.8, true], ['TOYOTA80', '7203', 'Toyota Motor', 'JP', 'ยานยนต์', 2985, 0.5, 300, 0.7, true],
  ['SONY80', '6758', 'Sony Group', 'JP', 'เทคโนโลยี', 4120, 1.1, 400, 0.6, true], ['NINTENDO80', '7974', 'Nintendo', 'JP', 'สื่อและบันเทิง', 12650, -0.4, 1000, 0.5, true],
  ['VNM80', 'VNM', 'Vinamilk', 'VN', 'อาหาร', 61200, -0.3, 2000, 0.3, true], ['FPT80', 'FPT', 'FPT Corp', 'VN', 'เทคโนโลยี', 118500, 1.4, 4000, 0.4, true],
  ['DBS80', 'D05', 'DBS Group', 'SG', 'ธนาคาร', 54.8, 0.3, 2, 0.6, true], ['ASML80', 'ASML', 'ASML Holding', 'EU', 'เทคโนโลยี', 812.0, 1.6, 300, 0.9, true],
  ['LVMH80', 'MC', 'LVMH', 'EU', 'สินค้าฟุ่มเฟือย', 562.4, -1.2, 200, 0.6, true], ['NOVO80', 'NOVO-B', 'Novo Nordisk', 'EU', 'สุขภาพ', 312.6, -2.4, 30, 0.7, true],
];
export const DR_MK = { US: 'สหรัฐฯ', HK: 'ฮ่องกง', JP: 'ญี่ปุ่น', VN: 'เวียดนาม', SG: 'สิงคโปร์', EU: 'ยุโรป' };
const FX = { US: 32.46, HK: 4.17, JP: 0.2165, VN: 0.00128, SG: 25.2, EU: 37.9 };
let DR_ = null;
export function drs() {
  if (DR_) return DR_;
  DR_ = DRS.map(([code, und, name, mk, sector, px, chg, ratio, liq, div], i) => {
    const r = rng('DR' + code), fair = px * FX[mk] / ratio, prem = (r() - 0.45) * 1.6;
    const price = Math.max(0.01, +(fair * (1 + prem / 100)).toFixed(2)), vol = Math.round(liq * 1e6 * (0.5 + r()));
    const spread = +(0.2 + r() * 1.6 / liq).toFixed(2);
    const score = Math.max(1, Math.min(5, Math.round(1 + liq * 1.1 + (div ? 0.4 : 0) - Math.abs(prem) * 0.6 - spread * 0.5)));
    const isNew = i % 7 === 3;
    return { code, und, name, mk, sector, px, chg, ratio, fair, price, prem, vol, val: vol * price / 1e6, spread, rating: score, div, isNew,
      listed: isNew ? '2026-1' + (1 + (i % 2)) + '-' + String(5 + i).padStart(2, '0') : '2024-0' + (1 + i % 9) + '-15',
      xd: div ? '2027-0' + (1 + i % 3) + '-' + String(8 + i % 18).padStart(2, '0') : null, dps: div ? +(fair * (0.002 + r() * 0.01)).toFixed(3) : 0,
      c: walk('DRc' + code, price, chg, 1.6, (r() - 0.3) * 60) };
  });
  return DR_;
}

/* ---------- DW (derivative warrants) priced with Black–Scholes on the demo underlying prices ---------- */
const DW_UND = ['SET50', 'KBANK', 'PTT', 'ADVANC', 'DELTA', 'CPALL', 'AOT', 'GULF', 'SCB', 'PTTEP'];
const ISSUERS = [['01', 'ผู้ออก A'], ['13', 'ผู้ออก B'], ['19', 'ผู้ออก C'], ['28', 'ผู้ออก D']];
const nd = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
export function bs(S, K, T, v, call, r = 0.0125) {
  if (T <= 0) return { px: Math.max(0, call ? S - K : K - S), delta: call ? (S > K ? 1 : 0) : (S < K ? -1 : 0) };
  const d1 = (Math.log(S / K) + (r + v * v / 2) * T) / (v * Math.sqrt(T)), d2 = d1 - v * Math.sqrt(T);
  return call ? { px: S * nd(d1) - K * Math.exp(-r * T) * nd(d2), delta: nd(d1) } : { px: K * Math.exp(-r * T) * nd(-d2) - S * nd(-d1), delta: nd(d1) - 1 };
}
export const undPrice = u => u === 'SET50' ? 862.17 : universe().find(s => s.sym === u)?.last;
let DW_ = null;
export function dws() {
  if (DW_) return DW_;
  DW_ = [];
  const today = isoDate(MKT_AS_OF), exps = ['2027-01-29', '2027-03-31', '2027-05-28', '2027-07-30', '2027-09-30'];
  for (const u of DW_UND) {
    const S = undPrice(u); if (!S) continue;
    const r = rng('DW' + u), iv0 = u === 'SET50' ? 0.16 : 0.26 + r() * 0.14;
    for (let k = 0; k < 6; k++) {
      const call = k % 3 !== 2, exp = exps[Math.floor(r() * exps.length)], T = (isoDate(exp) - today) / 365 / 864e5;
      const mny = call ? 0.92 + r() * 0.26 : 0.8 + r() * 0.22, K = +(S * mny).toFixed(S > 100 ? 0 : 2);
      const iss = ISSUERS[Math.floor(r() * ISSUERS.length)], ratio = u === 'SET50' ? 50 + Math.round(r() * 4) * 25 : [2, 4, 5, 8, 10][Math.floor(r() * 5)];
      const iv = iv0 + (r() - 0.5) * 0.08, b = bs(S, K, T, iv, call), px = Math.max(0.01, +(b.px / ratio).toFixed(2));
      const eg = Math.abs(b.delta) * S / ratio / px, code = `${u}${iss[0]}${call ? 'C' : 'P'}${exp.slice(2, 4)}${exp.slice(5, 7)}${'ABCDEF'[k]}`;
      DW_.push({ code, und: u, S, K, call, exp, days: Math.round(T * 365), iss: iss[1], ratio, iv, px, delta: b.delta, eg,
        mny: call ? (S / K - 1) * 100 : (K / S - 1) * 100, be: call ? K + px * ratio : K - px * ratio, spread: +(0.01 / px * 100).toFixed(1), vol: Math.round(r() * 8e6) });
    }
  }
  return DW_;
}

/* ---------- Single Stock Futures / Block Trade (sample OI & volumes) ---------- */
let SSF_ = null;
export function ssfs() {
  if (SSF_) return SSF_;
  const today = isoDate(MKT_AS_OF), exp = '2026-12-29', T = (isoDate(exp) - today) / 864e5;
  SSF_ = universe().filter(s => s.mk === 'TH').map(s => {
    const r = rng('SSF' + s.sym), oi = Math.round((s.mcap / 1000) * (2 + r() * 8)) * 10, doi = Math.round(oi * (r() - 0.45) * 0.18);
    const fair = s.last * (1 + 0.0175 * T / 365), basis = +(fair - s.last + (r() - 0.5) * s.last * 0.003).toFixed(2);
    const vol = Math.round(oi * (0.05 + r() * 0.3)), series = Array.from({ length: 20 }, (_, i) => Math.round(oi * (0.7 + 0.3 * i / 19 + (r() - 0.5) * 0.12)));
    series[19] = oi;
    return { sym: s.sym, name: s.name, sector: s.sector, last: s.last, chg: s.chg, dy: s.dy, oi, doi, doiPct: doi / (oi - doi) * 100, vol, basis, fut: +(s.last + basis).toFixed(2),
      exp, days: Math.round(T), ratio: vol / oi, series, imPct: s.mcap > 5e5 ? 15 : s.mcap > 1e5 ? 20 : 25 };
  });
  return SSF_;
}

/* ---------- mutual funds (fictional AMCs, sample NAVs) ---------- */
// monthly factor model so funds correlate the way real asset classes do
const FACT = ['thEq', 'glEq', 'tech', 'china', 'bond', 'gold', 'cash'];
const FMEAN = { thEq: -0.002, glEq: 0.009, tech: 0.013, china: 0.006, bond: 0.0024, gold: 0.014, cash: 0.0014 };
const FVOL = { thEq: 0.045, glEq: 0.04, tech: 0.065, china: 0.07, bond: 0.008, gold: 0.045, cash: 0.0005 };
let FSER = null;
export function factors() {
  if (FSER) return FSER;
  const r = rng('factors'), M = 61, out = Object.fromEntries(FACT.map(f => [f, []]));
  for (let m = 0; m < M; m++) {
    const g = gauss(r);   // a shared "risk-on/off" shock
    out.thEq.push(FMEAN.thEq + FVOL.thEq * (0.6 * g + 0.8 * gauss(r)));
    out.glEq.push(FMEAN.glEq + FVOL.glEq * (0.85 * g + 0.53 * gauss(r)));
    out.tech.push(FMEAN.tech + FVOL.tech * (0.8 * g + 0.6 * gauss(r)));
    out.china.push(FMEAN.china + FVOL.china * (0.55 * g + 0.84 * gauss(r)));
    out.bond.push(FMEAN.bond + FVOL.bond * (-0.25 * g + 0.97 * gauss(r)));
    out.gold.push(FMEAN.gold + FVOL.gold * (-0.1 * g + 0.99 * gauss(r)));
    out.cash.push(FMEAN.cash + FVOL.cash * gauss(r));
  }
  FSER = out; return out;
}
export const FCATS = [
  ['thEq', 'หุ้นไทย', 6, { thEq: 1 }], ['thDiv', 'หุ้นไทยปันผล', 6, { thEq: 0.85, bond: 0.1 }], ['glEq', 'หุ้นโลก', 6, { glEq: 1 }],
  ['usEq', 'หุ้นสหรัฐ', 6, { glEq: 0.9, tech: 0.2 }], ['tech', 'หุ้นเทคโนโลยี', 7, { tech: 1 }], ['china', 'หุ้นจีน', 6, { china: 1 }],
  ['japan', 'หุ้นญี่ปุ่น', 6, { glEq: 0.8, thEq: 0.1 }], ['vn', 'หุ้นเวียดนาม', 6, { china: 0.4, thEq: 0.5 }], ['india', 'หุ้นอินเดีย', 6, { glEq: 0.6, thEq: 0.3 }],
  ['mm', 'ตลาดเงิน', 1, { cash: 1 }], ['sbond', 'ตราสารหนี้ระยะสั้น', 3, { cash: 0.6, bond: 0.4 }], ['bond', 'ตราสารหนี้', 4, { bond: 1 }],
  ['gbond', 'ตราสารหนี้ต่างประเทศ', 5, { bond: 1.3, glEq: 0.05 }], ['mixed', 'ผสม', 5, { thEq: 0.25, glEq: 0.25, bond: 0.5 }],
  ['gold', 'ทองคำ', 8, { gold: 1 }], ['reit', 'REIT / Infra', 8, { thEq: 0.45, bond: 0.5 }],
];
const AMC = ['A', 'B', 'C', 'D', 'E'];
let FUNDS_ = null;
export function funds() {
  if (FUNDS_) return FUNDS_;
  const F = factors(), r = rng('funds'); FUNDS_ = [];
  const TAX = { thEq: ['ThaiESG'], thDiv: ['ThaiESG'], glEq: ['RMF'], tech: ['RMF'], bond: ['RMF', 'ThaiESG'], mixed: ['RMF'], gold: ['RMF'] };
  for (const [cat, name, risk, w] of FCATS) {
    const n = cat === 'mm' ? 1 : cat === 'thEq' || cat === 'glEq' || cat === 'tech' ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const amc = AMC[Math.floor(r() * AMC.length)], alpha = (r() - 0.5) * 0.004, idio = 0.004 + r() * 0.01, ter = cat === 'mm' ? 0.3 : risk <= 4 ? 0.5 + r() * 0.4 : 1.2 + r() * 0.8;
      const tax = (TAX[cat] && k < TAX[cat].length) ? TAX[cat][k] : null;
      const rets = F.cash.map((_, m) => Object.entries(w).reduce((a, [f, b]) => a + b * F[f][m], 0) + alpha + idio * gauss(r) - ter / 1200);
      const nav = [10]; rets.forEach(x => nav.push(nav[nav.length - 1] * (1 + x)));
      const code = `${amc}-${cat.toUpperCase()}${k ? k + 1 : ''}${tax ? '-' + tax : ''}`;
      const div = cat === 'thDiv' || cat === 'reit' || (cat === 'mixed' && k === 1);
      FUNDS_.push({ code, amc: 'บลจ.ตัวอย่าง ' + amc, cat, catName: name, risk, ter, tax, div, rets, nav, minBuy: cat === 'mm' ? 1 : [500, 1000, 1][Math.floor(r() * 3)],
        aum: Math.round((200 + r() * 18000) * (cat === 'mm' ? 3 : 1)), w,
        name: `กองทุน${name}${tax ? ' เพื่อ' + tax : ''} ${amc}${k ? k + 1 : ''}`, lastNav: nav[nav.length - 1] });
    }
  }
  FUNDS_.forEach(f => {
    const r1 = f.rets.slice(-12), r3 = f.rets.slice(-36), r5 = f.rets.slice(-60);
    const cum = a => (a.reduce((x, y) => x * (1 + y), 1) - 1) * 100, ann = a => (Math.pow(a.reduce((x, y) => x * (1 + y), 1), 12 / a.length) - 1) * 100;
    const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) * Math.sqrt(12) * 100; };
    let peak = f.nav[0], mdd = 0; f.nav.forEach(v => { peak = Math.max(peak, v); mdd = Math.min(mdd, v / peak - 1); });
    Object.assign(f, { r1: cum(r1), r3: ann(r3), r5: ann(r5), sd: sd(r3), mdd: mdd * 100 });
    f.sharpe = (f.r3 - 1.6) / (f.sd || 1);
  });
  // star rating within each category by 3-year Sharpe
  FCATS.forEach(([cat]) => { const g = FUNDS_.filter(f => f.cat === cat).sort((a, b) => b.sharpe - a.sharpe); g.forEach((f, i) => { f.stars = g.length === 1 ? 3 : Math.max(1, 5 - Math.round(i * 4 / (g.length - 1))); }); });
  return FUNDS_;
}
export const fundBy = code => funds().find(f => f.code === code);

/* ---------- earnings & XD calendar for the Thai demo stocks ---------- */
export function stockEvents() {
  const r = rng('sev'), out = [];
  universe().filter(s => s.mk === 'TH').forEach((s, i) => {
    const d1 = new Date(Date.UTC(2027, 1, 10 + (i % 18))); while ([0, 6].includes(d1.getUTCDay())) d1.setUTCDate(d1.getUTCDate() + 1);
    out.push({ iso: d1.toISOString().slice(0, 10), sym: s.sym, kind: 'earn', txt: 'ประกาศงบไตรมาส 4/2569' });
    if (s.dy > 0) {
      const d2 = new Date(Date.UTC(2026, 11, 15 + Math.floor(r() * 40))); while ([0, 6].includes(d2.getUTCDay())) d2.setUTCDate(d2.getUTCDate() + 1);
      out.push({ iso: d2.toISOString().slice(0, 10), sym: s.sym, kind: 'xd', txt: `ขึ้น XD ปันผล ${(s.last * s.dy / 100 * (0.35 + r() * 0.3)).toFixed(2)} บาท` });
    }
  });
  return out.sort((a, b) => a.iso.localeCompare(b.iso));
}

/* ---------- 5-year dividend history (sample, scaled from the real current yield) ---------- */
export function divHistory(sym) {
  const s = universe().find(x => x.sym === sym); if (!s || !s.dy) return [];
  const r = rng('DH' + sym), now = s.last * s.dy / 100, out = [];
  let v = now;
  for (let y = 2569; y >= 2565; y--) { out.unshift({ y, dps: +v.toFixed(2) }); v = v * (0.82 + r() * 0.3); }
  return out;
}
