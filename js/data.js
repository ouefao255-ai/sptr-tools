// everything the mockup shows. Real where noted; the rest is demo data, labelled on each page.
import { TH_STOCKS, TH_AS_OF } from './th-stocks.js';
import { rng, gauss, roundTick, isoDate } from './util.js';
import { sma, rsi } from './ta.js';

export { TH_AS_OF };

/* ---------- tools on the hub (6 groups, every tool in the site) ---------- */
export const CATS = [
  { id: 'market', no: '01', name: 'ตลาด & มหภาค', en: 'Markets & Macro', sub: 'สรุปตลาดโลก วงจรกลุ่ม มุมมองการลงทุน', art: 'pulse' },
  { id: 'stock', no: '02', name: 'หุ้น', en: 'Stock Intelligence', sub: 'คัดหุ้น สัญญาณ ทดสอบอินดิเคเตอร์ ปันผล', art: 'candle' },
  { id: 'deriv', no: '03', name: 'DR · DW · Block Trade', en: 'Derivatives & DR', sub: 'หุ้นต่างประเทศผ่าน DR, ค้นหา DW, SSF', art: 'lever' },
  { id: 'wealth', no: '04', name: 'กองทุน & พอร์ต', en: 'Funds & Wealth', sub: 'คัดกองทุน X-Ray พอร์ต วางแผนเกษียณ', art: 'city' },
  { id: 'calc', no: '05', name: 'วางแผนเทรด', en: 'Trade Planner', sub: 'ห้องเทรด บันทึกเทรด ขนาดไม้ TFEX', art: 'scale' },
  { id: 'learn', no: '06', name: 'เรียนรู้ & สนุก', en: 'Learn & Play', sub: 'Ask AI คู่มือ วิดีโอ เกม และไพ่ประจำวัน', art: 'book' },
];

const T = (id, cat, name, en, href, member, icon, desc, tag = '') => ({ id, cat, name, en, href, member, icon, desc, tag });
export const TOOLS = [
  T('brief', 'market', 'ข่าวและสรุปตลาด', 'Market Brief', '#/market/brief', false, 'news', 'ตลาดโลกทุกภูมิภาคในตารางเดียว Top 5 Insights รอบเช้า-เย็น และข่าวสั้น'),
  T('perf', 'market', 'ผลตอบแทนสินทรัพย์', 'Performance', '#/market/performance', false, 'bars', 'เทียบหุ้น ทอง น้ำมัน ค่าเงิน และกลุ่มอุตสาหกรรม 1W / 1M / YTD'),
  T('heat', 'market', 'Snapshot Heatmap', 'Market Snapshot', '#/market/heatmap', false, 'grid', 'แผนที่สีตลาดโลก หุ้นสหรัฐ หุ้นไทย กองทุน และ DR เลือกช่วงเวลาได้'),
  T('rotation', 'market', 'Rotation Map', 'Sector Rotation', '#/market/rotation', true, 'orbit', 'กลุ่มไหนเป็นผู้นำ กำลังฟื้น หรือเริ่มชะลอ พร้อมเส้นทาง 10 จุดล่าสุด', 'ใหม่'),
  T('ranking', 'market', 'จัดอันดับความแข็งแรง', 'Market Ranking', '#/market/ranking', true, 'rank', 'เรียงกลุ่มตาม Strength, Momentum, Breadth และ Liquidity'),
  T('view', 'market', 'มุมมองการลงทุน', 'House View', '#/market/view', true, 'compass', 'มุมมอง 17 สินทรัพย์ ตั้งแต่บวกถึงลบ ทั้งระยะสั้นและระยะกลาง'),
  T('setov', 'market', 'ภาพรวมหุ้นไทย', 'SET Overview', '#/market/set', false, 'pulse', 'กลุ่มอุตสาหกรรม ความกว้างตลาด และหุ้นเด่นของวัน'),
  T('calendar', 'market', 'ปฏิทินข่าวเศรษฐกิจ', 'Economic Calendar', '#/calendar', false, 'cal', 'NFP, CPI, FOMC นับถอยหลังเป็นเวลาไทย พร้อมวันหยุดตลาด'),
  T('macro', 'market', 'Macro Dashboard', 'Macro · Valuation · Earnings', '#/macro', true, 'globe', 'ดอกเบี้ย เงินเฟ้อ GDP, Forward P/E เทียบค่าเฉลี่ย และทิศทางกำไร'),
  T('research', 'market', 'บทวิเคราะห์', 'Research', '#/research', false, 'doc', 'บทความกลยุทธ์ เทคนิค และบริหารเงินจากทีม Supertrader'),

  T('watch', 'stock', 'หุ้นที่ติดตาม', 'Watchlist', '#/watch', false, 'star', 'รายการของคุณ ราคาขยับสด ดูว่าอยู่ตรงไหนของกรอบวันนี้ แล้วกดไปกราฟ ห้องเทรด หรือแจ้งเตือนได้ทันที', 'ใหม่'),
  T('stocks', 'stock', 'ภาพรวมหุ้น', 'Stock Overview', '#/stocks', false, 'candle', 'Movers, Board รายกลุ่ม และ Explorer เทียบ P/E กับปันผล'),
  T('newsradar', 'stock', 'News Radar', 'ข่าวรายหุ้น', '#/stocks/news', true, 'radar', 'ข่าวล่าสุดจับคู่กับหุ้น พร้อมโทนบวก/ลบ และหุ้นที่ถูกพูดถึงมาก'),
  T('picks', 'stock', 'Top Picks สัญญาณเด่น', 'Signal Picks', '#/stocks/picks', true, 'target', '5 สัญญาณ: Breakout, ย่อในขาขึ้น, กลับตัว, Golden Cross, วอลุ่มพุ่ง'),
  T('screener', 'stock', 'คัดกรองหุ้น', 'Stock Screener', '#/stocks/screener', true, 'filter', 'กรองหุ้นไทยและสหรัฐ 14 สูตรสำเร็จ หรือกำหนดเงื่อนไขเอง'),
  T('chart', 'stock', 'กราฟ + แนวรับแนวต้าน', 'Chart & Levels', '#/stock/PTT', true, 'chart', 'แท่งเทียน เส้นค่าเฉลี่ย แนวรับแนวต้านอัตโนมัติ และแผนเทรดตัวอย่าง'),
  T('lab', 'stock', 'Indicator Lab', 'Backtest อินดิเคเตอร์', '#/stocks/lab', true, 'flask', 'ทดสอบกฎ RSI, MACD, Breakout ย้อนหลัง ดู Win rate และ Expectancy', 'ใหม่'),
  T('dividend', 'stock', 'Dividend Center', 'หุ้นปันผล', '#/stocks/dividend', true, 'coin', 'ประวัติปันผล 5 ปี เทียบ 2–4 ตัว และจำลองรายได้ปันผล'),
  T('whale', 'stock', 'Whale Watch', 'เงินใหญ่ไหลเข้าออก', '#/stocks/whale', true, 'whale', 'หุ้นใหญ่สภาพคล่องสูง วอลุ่มผิดปกติ และเงินไหลรายกลุ่ม'),
  T('ideas', 'stock', 'Portfolio Ideas', 'กลยุทธ์จัดพอร์ต', '#/stocks/ideas', true, 'bulb', 'Momentum, 52-Week Breakout, Low Vol Trend และอีกหลายสูตร พร้อมผลย้อนหลัง'),
  T('scal', 'stock', 'ปฏิทินหุ้น', 'XD & Earnings', '#/stocks/calendar', false, 'cal', 'วันขึ้น XD และวันประกาศงบของหุ้นในรายการ'),

  T('dr', 'deriv', 'DR Center', 'Depositary Receipts', '#/dr', true, 'globe', 'ลงทุนหุ้นต่างประเทศผ่าน DR: คัดกรอง DR Rating ปันผล และ DR ใหม่'),
  T('dw', 'deriv', 'DW Search', 'ค้นหา DW', '#/dw', true, 'search', 'ค้นหา DW ตามหุ้นแม่ Call/Put ผู้ออก เดือนหมดอายุ และเทียบรุ่น'),
  T('block', 'deriv', 'Block Trade Center', 'SSF · Open Interest', '#/blocktrade', true, 'blocks', 'OI Ranking, Heatmap, คำนวณต้นทุน และบันทึกแผน Block Trade'),
  T('tfex', 'deriv', 'เครื่องคำนวณ TFEX', 'Futures Calculator', '#/calc/tfex', true, 'lever', 'S50, Single Stock Futures, ทองคำ, USD — จำนวนสัญญาและมาร์จิ้น'),

  T('funds', 'wealth', 'คัดกรองกองทุน', 'Fund Screener', '#/funds', false, 'pie', 'กรองตามประเภท ความเสี่ยง ผลตอบแทน และค่าธรรมเนียม พร้อม Fund One Page'),
  T('taxfund', 'wealth', 'กองทุนลดหย่อนภาษี', 'Tax Planner', '#/funds/tax', false, 'receipt', 'RMF และ ThaiESG คำนวณเพดานลดหย่อนและภาษีที่ประหยัดได้จากรายได้'),
  T('xray', 'wealth', 'Portfolio X-Ray', 'Backtest · Risk · Stress', '#/portfolio', true, 'xray', 'จัดพอร์ตกองทุนหรือหุ้น ดูผลย้อนหลัง ความเสี่ยง Correlation และ Stress Test', 'ใหม่'),
  T('wealthplan', 'wealth', 'Wealth Planner', 'Investment City', '#/portfolio/plan', true, 'city', 'วางแผนเป้าหมายและเกษียณ จำลอง 500 เส้นทาง และเมืองการลงทุน 3D'),

  T('desk', 'calc', 'ห้องเทรดวันนี้', 'Trading Desk', '#/desk', false, 'gauge', 'กรอบราคาคาดหมาย ±1SD ระดับสำคัญ ช่วงข่าวแรง และเช็กลิสต์ก่อนเข้าไม้ ในจอเดียว', 'ใหม่'),
  T('journal', 'calc', 'บันทึกเทรด', 'Trade Journal', '#/journal', false, 'journal', 'จดทุกไม้ ดู Win rate, R เฉลี่ย, Expectancy และวินัยตามเช็กลิสต์', 'ใหม่'),
  T('paper', 'calc', 'พอร์ตจำลอง', 'Paper Trade', '#/paper', false, 'coin', 'ฝึกเทรดด้วยเงินสมมติ 1 ล้านบาท ราคาขยับสด คิดค่าคอมจริง ตั้งคำสั่งรอราคาได้', 'ใหม่'),
  T('size', 'calc', 'Position Size หุ้น', 'Position Sizing', '#/calc/size', false, 'scale', 'ซื้อได้กี่หุ้นถึงเสี่ยงไม่เกินที่ตั้งไว้ ปัดตามกระดาน 100 หุ้น'),
  T('pl', 'calc', 'กำไรขาดทุน + ค่าคอม', 'P/L & Fees', '#/calc/pl', false, 'receipt', 'กำไรสุทธิหลังค่าธรรมเนียมและ VAT พร้อมราคาที่เท่าทุน'),
  T('dca', 'calc', 'DCA & ดอกเบี้ยทบต้น', 'Compound Planner', '#/calc/dca', false, 'grow', 'ลงทุนเดือนละเท่าไร นานแค่ไหน ถึงเป้าหมาย'),
  T('gold', 'calc', 'แปลงราคาทองคำ', 'Gold Converter', '#/calc/gold', true, 'gold', 'Spot (USD/oz) ↔ ทองคำแท่ง 96.5% ต่อบาททองคำ'),

  T('academy', 'learn', 'เส้นทางเรียนรู้', 'Academy', '#/academy', false, 'target', '6 บทจากพื้นฐานถึงวางแผนพอร์ต พร้อมแบบทดสอบ เหรียญ และลิงก์ไปลองเครื่องมือจริง', 'ใหม่'),
  T('ai', 'learn', 'Ask AI', 'ผู้ช่วยเทรด', '#/ai', true, 'spark', 'ถามเรื่องเครื่องมือ ข่าวสัปดาห์นี้ หุ้นในรายการ และหลักการวางแผนเทรด'),
  T('guide', 'learn', 'คู่มือการใช้งาน', 'User Guide', '#/learn', false, 'book', 'วิธีใช้ทุกเครื่องมือทีละขั้น พร้อมวิธีอ่านผล'),
  T('videos', 'learn', 'วิดีโอสอน', 'Video Lessons', '#/learn/videos', true, 'play', 'คลิปสอนพื้นฐาน วิธีใช้เครื่องมือ และ Coaching ย้อนหลัง'),
  T('docs', 'learn', 'เอกสารและแบบฟอร์ม', 'Documents', '#/docs', false, 'doc', 'คู่มือสมาชิก เอกสารประกอบคอร์ส และเอกสารความเสี่ยงผลิตภัณฑ์'),
  T('game', 'learn', 'Trader Tower', 'เกมฝึกอ่านกราฟ', '#/game', false, 'tower', 'ปีนตึก 10 ชั้น: อ่านกราฟที่ซ่อนอนาคต แล้วตัดสินใจ Long, Short หรือรอ', 'เกม'),
  T('fortune', 'learn', 'ไพ่เทรดเดอร์ประจำวัน', "Trader's Card", '#/fortune', false, 'cards', 'เปิดไพ่วินัยประจำวัน พร้อมวอลเปเปอร์มือถือ (เพื่อความบันเทิง)', 'สนุก'),
];
/* ---------- US stocks (demo prices) ---------- */
const US = [
  ['AAPL', 'Apple', 'เทคโนโลยี', 254.6, 1.2, 38.5, 0.42, 3780],
  ['MSFT', 'Microsoft', 'เทคโนโลยี', 512.3, -0.6, 36.1, 0.66, 3810],
  ['NVDA', 'NVIDIA', 'เทคโนโลยี', 186.4, 2.8, 48.2, 0.02, 4540],
  ['AVGO', 'Broadcom', 'เทคโนโลยี', 342.1, 1.9, 62.4, 0.71, 1610],
  ['AMD', 'Advanced Micro Devices', 'เทคโนโลยี', 214.7, -2.3, 92.5, 0, 348],
  ['GOOGL', 'Alphabet', 'สื่อสาร', 251.9, 0.8, 25.4, 0.33, 3050],
  ['META', 'Meta Platforms', 'สื่อสาร', 708.2, -1.1, 26.8, 0.29, 1780],
  ['AMZN', 'Amazon', 'สินค้าฟุ่มเฟือย', 226.3, 0.4, 34.6, 0, 2410],
  ['TSLA', 'Tesla', 'สินค้าฟุ่มเฟือย', 436.5, 3.6, 180.2, 0, 1450],
  ['JPM', 'JPMorgan Chase', 'การเงิน', 302.8, -0.3, 15.2, 1.92, 830],
  ['V', 'Visa', 'การเงิน', 344.6, 0.2, 33.7, 0.69, 670],
  ['LLY', 'Eli Lilly', 'สุขภาพ', 812.4, -1.6, 52.3, 0.74, 770],
  ['UNH', 'UnitedHealth', 'สุขภาพ', 348.9, 1.4, 18.6, 2.53, 316],
  ['KO', 'Coca-Cola', 'สินค้าจำเป็น', 69.8, 0.1, 23.4, 2.92, 300],
  ['COST', 'Costco', 'สินค้าจำเป็น', 928.5, -0.4, 52.8, 0.56, 412],
];

/* ---------- one list for both markets ---------- */
let UNI = null;
export function universe() {
  if (UNI) return UNI;
  const th = Object.entries(TH_STOCKS).map(([sym, s]) => ({
    sym, mk: 'TH', name: s.short, nameEn: s.en, sector: s.sectorTh, last: s.last, prior: s.prior,
    chg: (s.last / s.prior - 1) * 100, pe: s.pe, dy: s.dy, mcap: s.mcap, hi52: s.hi52, lo52: s.lo52,
    logo: `assets/logos/logo-${sym}.png`, cur: '฿',
  }));
  const us = US.map(([sym, name, sector, last, chg, pe, dy, mcapB]) => {
    const r = rng('US' + sym), prior = +(last / (1 + chg / 100)).toFixed(2);
    return { sym, mk: 'US', name, nameEn: name, sector, last, prior, chg, pe, dy, mcap: mcapB * 1000 * 34,   // USD bn -> THB m (demo FX 34)
      hi52: +(last * (1.06 + r() * 0.3)).toFixed(2), lo52: +(last * (0.55 + r() * 0.25)).toFixed(2), logo: null, cur: '$', demo: true };
  });
  UNI = [...th, ...us];
  UNI.forEach(s => { s.pos52 = (s.last - s.lo52) / (s.hi52 - s.lo52 || 1); });
  return UNI;
}
export const bySym = sym => universe().find(s => s.sym === String(sym || '').toUpperCase());

/* ---------- demo price history: a Brownian bridge through the real 52-week high, low, prior close and last ---------- */
const HIST = new Map();
function tradingDays(endIso, n) {
  const out = []; let t = isoDate(endIso) + 7 * 3600e3;   // UTC midnight of that date
  while (out.length < n) { const d = new Date(t).getUTCDay(); if (d && d < 6) out.unshift(t - 7 * 3600e3); t -= 864e5; }
  return out;
}
export function history(sym) {
  if (HIST.has(sym)) return HIST.get(sym);
  const s = bySym(sym); if (!s) return [];
  const n = 250, r = rng('H' + sym), lo = s.lo52, hi = s.hi52, span = hi - lo;
  const m = n - 2;                                  // index of the prior close
  // anchors: start, the 52-week high and low at random bars, prior close, last
  let ia = 20 + Math.floor(r() * (m - 60)), ib = 20 + Math.floor(r() * (m - 60));
  if (Math.abs(ia - ib) < 25) ib = ia < m / 2 ? ia + 40 : ia - 40;
  const anchors = [[0, lo + span * (0.2 + r() * 0.6)], [ia, hi], [ib, lo], [m, s.prior]].sort((a, b) => a[0] - b[0]);
  const close = new Array(n);
  const sig = span * 0.035;
  for (let k = 0; k < anchors.length - 1; k++) {
    const [i0, v0] = anchors[k], [i1, v1] = anchors[k + 1], L = i1 - i0;
    const w = [0]; for (let j = 1; j <= L; j++) w.push(w[j - 1] + gauss(r) * sig);
    for (let j = 0; j <= L; j++) close[i0 + j] = v0 + (v1 - v0) * j / L + (w[j] - w[L] * j / L);
  }
  close[n - 1] = s.last;
  const days = tradingDays(s.mk === 'TH' ? TH_AS_OF : TH_AS_OF, n);
  const bars = []; let prev = close[0];
  for (let i = 0; i < n; i++) {
    const isA = anchors.some(a => a[0] === i);
    // mirror back inside the 52-week range (clamping would draw flat shelves at the high/low)
    const refl = v => Math.min(hi, Math.max(lo, v > hi ? hi - (v - hi) : v < lo ? lo + (lo - v) : v));
    let c = i >= m ? close[i] : refl(close[i]);
    c = roundTick(c, s.mk);
    const o = roundTick(i ? Math.min(hi, Math.max(lo, prev + (c - prev) * r() * 0.6)) : c, s.mk);
    const wick = span * 0.012;
    let h = Math.max(o, c) + Math.abs(gauss(r)) * wick, l = Math.min(o, c) - Math.abs(gauss(r)) * wick;
    h = roundTick(Math.min(hi, h), s.mk); l = roundTick(Math.max(lo, l), s.mk);
    if (isA && c === hi) h = hi; if (isA && c === lo) l = lo;
    const v = Math.round(s.mcap * (0.6 + r() * 0.9) * (1 + Math.abs(c - prev) / (prev || 1) * 30) * 4) * 100;
    bars.push({ t: days[i], o, h: Math.max(h, o, c), l: Math.min(l, o, c), c, v });
    prev = c;
  }
  HIST.set(sym, bars);
  return bars;
}

/* indicators the screener shows (from the demo history) */
const STAT = new Map();
export function stat(sym) {
  if (STAT.has(sym)) return STAT.get(sym);
  const b = history(sym), c = b.map(x => x.c);
  const s20 = sma(c, 20), s50 = sma(c, 50), r = rsi(c, 14);
  const last = c[c.length - 1], m20 = s20[s20.length - 1], m50 = s50[s50.length - 1];
  const trend = last > m50 && m20 > m50 ? 'up' : last < m50 && m20 < m50 ? 'dn' : 'side';
  const out = { rsi: r[r.length - 1], sma20: m20, sma50: m50, trend, spark: c.slice(-40) };
  STAT.set(sym, out);
  return out;
}

/* ---------- indices on the market page (demo) ---------- */
export const INDICES = [
  { id: 'SET', name: 'SET Index', th: 'ดัชนีตลาดหลักทรัพย์', last: 1318.42, chg: 0.64, d: 2 },
  { id: 'SET50', name: 'SET50', th: 'หุ้นใหญ่ 50 ตัว', last: 862.17, chg: 0.71, d: 2 },
  { id: 'S50', name: 'S50 Futures', th: 'TFEX สัญญาใกล้', last: 860.4, chg: 0.66, d: 1 },
  { id: 'MAI', name: 'mai', th: 'ตลาด mai', last: 238.55, chg: -0.42, d: 2 },
  { id: 'SPX', name: 'S&P 500', th: 'หุ้นใหญ่สหรัฐ', last: 6892.3, chg: 0.38, d: 2 },
  { id: 'NDX', name: 'Nasdaq 100', th: 'หุ้นเทคสหรัฐ', last: 25410.8, chg: 0.82, d: 2 },
  { id: 'XAU', name: 'Gold Spot', th: 'ทองคำ USD/oz', last: 4218.6, chg: -0.27, d: 2 },
  { id: 'USDTHB', name: 'USD/THB', th: 'ค่าเงินบาท', last: 32.46, chg: -0.15, d: 3 },
];
export function indexSpark(id, chg) {
  const r = rng('I' + id), out = [100];
  for (let i = 1; i < 40; i++) out.push(out[i - 1] * (1 + gauss(r) * 0.004));
  const k = (100 * (1 + chg / 100)) / out[39]; return out.map((v, i) => v * (1 + (k - 1) * i / 39));
}

/* ---------- economic calendar: US release dates from the official schedules (BLS, Fed); numbers are demo ---------- */
const NFP = '2026-01-09 2026-02-11 2026-03-06 2026-04-03 2026-05-08 2026-06-05 2026-07-02 2026-08-07 2026-09-04 2026-10-02 2026-11-06 2026-12-04 2027-01-08 2027-02-05 2027-03-05 2027-04-02 2027-05-07 2027-06-04 2027-07-02 2027-08-06 2027-09-03 2027-10-08 2027-11-05 2027-12-03'.split(' ');
const CPI = '2026-01-13 2026-02-13 2026-03-11 2026-04-10 2026-05-12 2026-06-10 2026-07-14 2026-08-12 2026-09-11 2026-10-14 2026-11-10 2026-12-10 2027-01-13 2027-02-11 2027-03-10 2027-04-13 2027-05-12 2027-06-10 2027-07-14 2027-08-11 2027-09-14 2027-10-14 2027-11-10 2027-12-10'.split(' ');
const FOMC = '2026-01-28 2026-03-18 2026-04-29 2026-06-17 2026-07-29 2026-09-16 2026-10-28 2026-12-09 2027-01-27 2027-03-17 2027-04-28 2027-06-09 2027-07-28 2027-09-15 2027-10-27 2027-11-17'.split(' ');
// SET closed days (from set.or.th 2026; 2027 as listed by a member broker)
export const SET_HOLIDAYS = ['2026-01-01', '2026-01-02', '2026-03-03', '2026-04-06', '2026-04-13', '2026-04-14', '2026-04-15', '2026-05-01', '2026-05-04', '2026-06-01', '2026-06-03',
  '2026-07-28', '2026-07-29', '2026-08-12', '2026-10-13', '2026-10-16', '2026-10-23', '2026-12-07', '2026-12-10', '2026-12-31',
  '2027-01-01', '2027-02-22', '2027-04-06', '2027-04-13', '2027-04-14', '2027-04-15', '2027-05-03', '2027-05-04', '2027-05-20', '2027-06-03',
  '2027-07-19', '2027-07-28', '2027-08-12', '2027-10-13', '2027-10-25', '2027-12-06', '2027-12-10', '2027-12-31'];
const HOL_NAME = { '2026-12-07': 'หยุดชดเชยวันพ่อแห่งชาติ', '2026-12-10': 'วันรัฐธรรมนูญ', '2026-12-31': 'วันสิ้นปี', '2027-01-01': 'วันขึ้นปีใหม่' };

// US daylight saving: 2nd Sunday of March .. 1st Sunday of November
function nyDst(y, m, d) {
  const sun = (mo, nth) => { const first = new Date(Date.UTC(y, mo, 1)).getUTCDay(); return 1 + (7 - first) % 7 + (nth - 1) * 7; };
  const t = Date.UTC(y, m - 1, d), a = Date.UTC(y, 2, sun(2, 2)), b = Date.UTC(y, 10, sun(10, 1));
  return t >= a && t < b;
}
const ny = (iso, hh, mm) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d, hh + (nyDst(y, m, d) ? 4 : 5), mm); };
const isoAdd = (iso, days) => new Date(Date.parse(iso + 'T00:00:00Z') + days * 864e5).toISOString().slice(0, 10);
const dowIso = iso => new Date(iso + 'T00:00:00Z').getUTCDay();
const US_HOL = new Set(['2026-01-01', '2026-11-26', '2026-12-25', '2027-01-01', '2027-11-25', '2027-12-24']);
function nthBusinessDay(y, m, n) {
  let iso = `${y}-${String(m).padStart(2, '0')}-01`, k = 0;
  for (;;) { const w = dowIso(iso); if (w && w < 6 && !US_HOL.has(iso)) { k++; if (k === n) return iso; } iso = isoAdd(iso, 1); }
}

let CAL = null;
export function calendar() {
  if (CAL) return CAL;
  const ev = [], r = rng('CAL');
  const demo = (base, spread, unit = '', d = 1) => { const p = base + gauss(r) * spread, f = p + gauss(r) * spread * 0.5; return { prev: p.toFixed(d) + unit, fc: f.toFixed(d) + unit }; };
  NFP.forEach(iso => {
    ev.push({ t: ny(iso, 8, 30), c: 'US', imp: 3, k: 'NFP', name: 'การจ้างงานนอกภาคเกษตร', en: 'Nonfarm Payrolls', ...demo(130, 60, 'K', 0) });
    ev.push({ t: ny(iso, 8, 30) + 1, c: 'US', imp: 2, k: 'UNEMP', name: 'อัตราการว่างงาน', en: 'Unemployment Rate', ...demo(4.3, 0.1, '%') });
  });
  CPI.forEach(iso => ev.push({ t: ny(iso, 8, 30), c: 'US', imp: 3, k: 'CPI', name: 'ดัชนีราคาผู้บริโภค (เทียบปีก่อน)', en: 'CPI y/y', ...demo(2.8, 0.2, '%') }));
  FOMC.forEach(iso => {
    ev.push({ t: ny(iso, 14, 0), c: 'US', imp: 3, k: 'FOMC', name: 'ประกาศอัตราดอกเบี้ยนโยบาย Fed', en: 'FOMC Rate Decision', prev: '3.75%', fc: '3.50%' });
    ev.push({ t: ny(iso, 14, 30), c: 'US', imp: 3, k: 'FOMCPC', name: 'แถลงข่าวประธาน Fed', en: 'FOMC Press Conference', prev: '', fc: '' });
  });
  // weekly jobless claims: Thursdays 08:30 NY (a day earlier in Thanksgiving week)
  for (let iso = '2026-01-01'; iso < '2028-01-01'; iso = isoAdd(iso, 1)) {
    if (dowIso(iso) !== 4) continue;
    const day = US_HOL.has(iso) ? isoAdd(iso, -1) : iso;
    ev.push({ t: ny(day, 8, 30) + 2, c: 'US', imp: 2, k: 'CLAIMS', name: 'ผู้ขอรับสวัสดิการว่างงานรายสัปดาห์', en: 'Initial Jobless Claims', ...demo(225, 12, 'K', 0) });
  }
  // ISM PMIs: 1st business day (manufacturing) and 3rd (services), 10:00 NY
  // Empire State (15th or next business day) and Philly Fed (3rd Thursday), 08:30 NY — the usual rhythm, not an official list
  for (let y = 2026; y <= 2027; y++) for (let m = 1; m <= 12; m++) {
    const mm = String(m).padStart(2, '0');
    ev.push({ t: ny(nthBusinessDay(y, m, 1), 10, 0), c: 'US', imp: 2, k: 'ISMM', name: 'ดัชนีภาคการผลิต ISM', en: 'ISM Manufacturing PMI', ...demo(49, 1.2) });
    ev.push({ t: ny(nthBusinessDay(y, m, 3), 10, 0), c: 'US', imp: 2, k: 'ISMS', name: 'ดัชนีภาคบริการ ISM', en: 'ISM Services PMI', ...demo(52, 1.2) });
    let es = `${y}-${mm}-15`; while (dowIso(es) === 0 || dowIso(es) === 6 || US_HOL.has(es)) es = isoAdd(es, 1);
    ev.push({ t: ny(es, 8, 30), c: 'US', imp: 2, k: 'EMPIRE', name: 'ดัชนีภาคการผลิตนิวยอร์ก', en: 'Empire State Manufacturing', ...demo(-2, 6) });
    let ph = `${y}-${mm}-01`; let th = 0; while (true) { if (dowIso(ph) === 4 && ++th === 3) break; ph = isoAdd(ph, 1); }
    ev.push({ t: ny(ph, 8, 30), c: 'US', imp: 2, k: 'PHILLY', name: 'ดัชนีภาคการผลิตฟิลาเดลเฟีย', en: 'Philly Fed Manufacturing', ...demo(2, 6) });
  }
  // ADP private payrolls: the Wednesday before NFP Friday, 08:15 NY
  NFP.forEach(iso => { const w = isoAdd(iso, -((dowIso(iso) + 4) % 7 || 7)); ev.push({ t: ny(w, 8, 15), c: 'US', imp: 2, k: 'ADP', name: 'การจ้างงานภาคเอกชน ADP', en: 'ADP Employment Change', ...demo(110, 45, 'K', 0) }); });
  // EIA crude oil stocks: Wednesdays 10:30 NY
  for (let iso = '2026-01-07'; iso < '2028-01-01'; iso = isoAdd(iso, 7)) if (!US_HOL.has(iso))
    ev.push({ t: ny(iso, 10, 30), c: 'US', imp: 1, k: 'EIA', name: 'สต็อกน้ำมันดิบสหรัฐ', en: 'EIA Crude Oil Inventories', ...demo(-1.2, 2.5, 'M') });
  SET_HOLIDAYS.forEach(iso => ev.push({ t: isoDate(iso) + 9 * 3600e3, c: 'TH', imp: 1, k: 'HOL', allDay: true,
    name: 'ตลาดหลักทรัพย์ฯ ปิดทำการ' + (HOL_NAME[iso] ? ' · ' + HOL_NAME[iso] : ''), en: 'SET / TFEX closed', prev: '', fc: '' }));
  // past events get a demo "actual" so the table looks like a live one
  const now = Date.now();
  ev.forEach(e => { if (e.t < now && e.fc) { const n = parseFloat(e.fc); const u = e.fc.replace(/[-\d.]/g, ''); e.act = Number.isFinite(n) ? (n + gauss(r) * Math.max(0.1, Math.abs(n) * 0.04)).toFixed(e.fc.includes('.') ? 1 : 0) + u : ''; } });
  CAL = ev.sort((a, b) => a.t - b.t);
  return CAL;
}
export const nextBig = (now = Date.now()) => calendar().find(e => e.imp === 3 && e.t + 15 * 60e3 > now);

/* ---------- videos (titles are placeholders until the institute's real list) ---------- */
export const VIDEOS = [
  { row: 'Basic · เริ่มต้นเทรด', items: [
    { id: 'b1', ep: 'EP1', t: 'ตลาดหุ้นไทยทำงานยังไง', m: 24, done: 1 },
    { id: 'b2', ep: 'EP2', t: 'อ่านกราฟแท่งเทียนให้เป็น', m: 31, done: 0.6 },
    { id: 'b3', ep: 'EP3', t: 'แนวรับ แนวต้าน และแนวโน้ม', m: 28 },
    { id: 'b4', ep: 'EP4', t: 'Stop Loss และ Position Size', m: 35 },
    { id: 'b5', ep: 'EP5', t: 'วางแผนเทรดก่อนเปิดตลาด', m: 26 },
  ] },
  { row: 'วิธีใช้เครื่องมือ', items: [
    { id: 't1', ep: 'How-to', t: 'คัดกรองหุ้นใน 3 นาที', m: 3 },
    { id: 't2', ep: 'How-to', t: 'ใช้ Position Size ก่อนส่งคำสั่ง', m: 4 },
    { id: 't3', ep: 'How-to', t: 'อ่านปฏิทินข่าวและช่วงงดเทรด', m: 5 },
    { id: 't4', ep: 'How-to', t: 'คำนวณ TFEX และ Block Trade', m: 6 },
  ] },
  { row: 'Coaching ย้อนหลัง', items: [
    { id: 'c1', ep: 'Coaching', t: 'ทบทวนพอร์ตประจำสัปดาห์', m: 62, day: '8 ธ.ค.' },
    { id: 'c2', ep: 'Coaching', t: 'เตรียมรับข่าว CPI', m: 48, day: '1 ธ.ค.' },
    { id: 'c3', ep: 'Review', t: 'สรุปผลการเทรดเดือนพฤศจิกายน', m: 55, day: '24 พ.ย.' },
    { id: 'c4', ep: 'Coaching', t: 'ทองคำกับดอลลาร์', m: 51, day: '17 พ.ย.' },
  ] },
];
