// Trader's Card: pick 1 of 3 face-down cards each day; each card carries a trading-discipline reminder. Phone wallpaper on canvas.
// For fun only — no market predictions.
import { $, $$, esc, rng, thDate } from '../util.js';
import { ic } from '../icons.js';
import { pageHead } from '../ui.js';

export const title = "ไพ่เทรดเดอร์ประจำวัน";
const CARDS = [
  ['🛡️', 'ผู้พิทักษ์', 'The Guardian', 'ตั้ง Stop Loss ก่อนกดซื้อทุกครั้ง วันนี้เสี่ยงไม่เกิน 1% ต่อไม้'],
  ['🧭', 'เข็มทิศ', 'The Compass', 'เทรดตามแนวโน้มหลัก อย่าสวนกระแสเพียงเพราะคิดว่าราคาถูกแล้ว'],
  ['⏳', 'นาฬิกาทราย', 'The Hourglass', 'ไม่มีสัญญาณ ก็ไม่มีออเดอร์ การรอคือส่วนหนึ่งของระบบ'],
  ['📓', 'สมุดบันทึก', 'The Journal', 'จดเหตุผลก่อนเข้า และบทเรียนหลังออกทุกไม้'],
  ['🏔️', 'ขุนเขา', 'The Mountain', 'ขาดทุนติดกัน 2 ไม้ ให้พักแล้วค่อยกลับมาใหม่'],
  ['🌊', 'คลื่น', 'The Wave', 'วันที่ตลาดเหวี่ยงแรง ลดขนาดไม้ลงครึ่งหนึ่ง'],
  ['🦉', 'นกฮูก', 'The Owl', 'เปิดปฏิทินข่าวก่อนเริ่มวัน ข่าวแรงให้ยืนดูก่อน'],
  ['🌱', 'เมล็ดพันธุ์', 'The Seed', 'กำไรเล็กที่สม่ำเสมอ ชนะกำไรก้อนใหญ่ครั้งเดียว'],
  ['⚖️', 'ตาชั่ง', 'The Scale', 'เข้าเฉพาะจังหวะที่ผลตอบแทนคุ้มความเสี่ยงอย่างน้อย 1:2'],
  ['🔥', 'เปลวไฟ', 'The Flame', 'อย่าเทรดเพื่อเอาคืนตลาด อารมณ์ร้อนคือต้นทุนแพงที่สุด'],
  ['🗝️', 'กุญแจ', 'The Key', 'แผนที่ดีมีครบสามอย่าง: จุดเข้า จุดออก และขนาดไม้'],
  ['🪁', 'ว่าว', 'The Kite', 'ปล่อยให้กำไรวิ่ง เลื่อน Stop ตามเมื่อราคาไปทางเรา'],
  ['🧱', 'อิฐ', 'The Brick', 'สร้างพอร์ตทีละก้อน กระจายความเสี่ยง ไม่ทุ่มตัวเดียว'],
  ['🌙', 'พระจันทร์', 'The Moon', 'อย่าเชื่อข่าวลือ ตรวจสอบจากแหล่งทางการทุกครั้ง'],
  ['☀️', 'ตะวัน', 'The Sun', 'วันที่กำไรดี ให้ระวังความมั่นใจเกินตัว'],
  ['🐢', 'เต่า', 'The Turtle', 'ทำตามระบบเดิมแม้จะน่าเบื่อ ความสม่ำเสมอคือความได้เปรียบ'],
  ['🦅', 'อินทรี', 'The Eagle', 'มองภาพใหญ่ก่อน: กราฟรายสัปดาห์บอกอะไร'],
  ['🎯', 'เป้าธนู', 'The Target', 'ตั้งเป้าก่อนเข้า ถึงเป้าแล้วทำตามแผน อย่าโลภ'],
  ['🧘', 'ความสงบ', 'The Calm', 'พักสายตาทุกชั่วโมง ตัดสินใจตอนใจนิ่ง'],
  ['🌉', 'สะพาน', 'The Bridge', 'ทบทวนบทเรียน 1 ตอนวันนี้ ความรู้ทบต้นเหมือนเงิน'],
  ['🏙️', 'มหานคร', 'The City', 'ดูว่ากลุ่มไหนนำตลาด แล้วเลือกตัวที่แข็งที่สุดในกลุ่ม'],
  ['👑', 'มงกุฎ', 'The Crown', 'Super Trader คือคนที่อยู่รอดในตลาดได้นานที่สุด'],
];
const COLORS = [['ทอง', '#ffad1f'], ['น้ำเงิน', '#3d7dff'], ['เขียว', '#22c98f'], ['ขาว', '#f3f6fb'], ['ม่วง', '#a78bfa'], ['ฟ้า', '#5ad1e6'], ['ชมพู', '#f472b6']];
const KEY = 'sptr-tools-card';
const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

export function render(el) {
  const d = today(), r = rng('card' + d), deck = CARDS.map((_, i) => i).sort(() => r() - 0.5).slice(0, 3);
  let saved = null; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.d === d) saved = s; } catch (e) {}
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: "Play · Trader's Card", title: 'ไพ่เทรดเดอร์ประจำวัน', desc: 'เลือกไพ่ 1 ใบจาก 3 ใบ รับข้อเตือนใจเรื่องวินัยการเทรดประจำวัน พร้อมวอลเปเปอร์มือถือ เปิดได้วันละครั้ง' })}
    <section class="pnl"><div class="pnl-h"><h2>${thDate(Date.now(), true)}</h2><span class="src">เพื่อความบันเทิง ไม่ใช่การทำนายตลาดหรือคำแนะนำการลงทุน</span></div>
      <div class="deck" id="deck">${deck.map((c, i) => cardHtml(c, i)).join('')}</div><div id="out" class="fortune-out"></div></section></div>`;
  const reveal = (pos, card, animate) => {
    $$('.card3d', el).forEach((b, i) => { if (i === pos) b.classList.add('flip'); else b.classList.add('dim'); b.disabled = true; });
    const r2 = rng('lucky' + d + card), col = COLORS[Math.floor(r2() * COLORS.length)], numL = 1 + Math.floor(r2() * 9);
    const [sym, th, en, msg] = CARDS[card];
    setTimeout(() => {
      $('#out', el).innerHTML = `<div class="wall"><canvas id="wp" width="1080" height="1920" aria-label="วอลเปเปอร์"></canvas>
        <div><div class="eyebrow">ไพ่ของวันนี้</div><h2 style="margin:0 0 6px">${sym} ${esc(th)} <small class="muted" style="font-size:14px">${esc(en)}</small></h2><p style="font-size:16px;line-height:1.7">${esc(msg)}</p>
          <div class="chips" style="margin:10px 0 16px"><span class="pill"><span class="dot" style="background:${col[1]}"></span>สีนำโชค ${col[0]}</span><span class="pill">เลขนำโชค ${numL}</span></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-g" id="dl" download="supertrader-card-${d}.png" href="#">${ic('dl', 16)} ดาวน์โหลดวอลเปเปอร์</a><a class="btn" href="#/calendar">${ic('cal', 16)} เช็กข่าววันนี้</a></div>
          <p class="src" style="margin-top:12px">พรุ่งนี้มาเปิดไพ่ใบใหม่ได้</p></div></div>`;
      wallpaper($('#wp', el), { sym, th, en, msg, col, numL, d });
      $('#dl', el).addEventListener('click', e => { const a = e.currentTarget; if (a.dataset.ready) return; e.preventDefault(); $('#wp', el).toBlob(b => { a.href = URL.createObjectURL(b); a.dataset.ready = '1'; a.click(); }); });
    }, animate ? 700 : 0);
  };
  if (saved) reveal(saved.pos, saved.card, false);
  $('#deck', el).addEventListener('click', e => {
    const b = e.target.closest('.card3d'); if (!b || b.disabled) return;
    const pos = +b.dataset.pos, card = deck[pos];
    try { localStorage.setItem(KEY, JSON.stringify({ d, pos, card })); } catch (err) {}
    reveal(pos, card, true);
  });
}
function cardHtml(c, i) {
  const [sym, th, en, msg] = CARDS[c];
  return `<button class="card3d" data-pos="${i}" aria-label="เปิดไพ่ใบที่ ${i + 1}"><span class="b"><span>ST</span></span>
    <span class="f"><span class="no">No. ${String(c + 1).padStart(2, '0')}</span><span class="sym">${sym}</span><h3>${esc(th)}</h3><small>${esc(en)}</small><p>${esc(msg)}</p></span></button>`;
}

function wallpaper(cv, o) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, r = rng('wall' + o.d);
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#07101d'); bg.addColorStop(0.6, '#132340'); bg.addColorStop(1, '#2a3552'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // stars
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`; g.fillRect(r() * W, r() * H * 0.55, 2, 2); }
  // skyline
  const sky = (col, hMin, hMax, win) => { let x = -20; while (x < W) { const w = 60 + r() * 120, h = hMin + r() * (hMax - hMin); g.fillStyle = col; g.fillRect(x, H - h, w, h);
    if (win) for (let yy = H - h + 20; yy < H - 20; yy += 34) for (let xx = x + 14; xx < x + w - 14; xx += 26) if (r() < 0.38) { g.fillStyle = r() < 0.75 ? 'rgba(255,213,138,.85)' : 'rgba(169,213,255,.8)'; g.fillRect(xx, yy, 10, 16); }
    x += w + 6; } };
  sky('#1b2a46', 380, 760, false); sky('#111d33', 240, 560, true); sky('#0a1324', 120, 300, true);
  const glow = g.createRadialGradient(W / 2, H, 50, W / 2, H, 900); glow.addColorStop(0, 'rgba(255,150,40,.28)'); glow.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
  // card
  const cx = 150, cy = 420, cw = W - 300, ch = 860;
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 60; rr(g, cx, cy, cw, ch, 48); const cg = g.createLinearGradient(0, cy, 0, cy + ch); cg.addColorStop(0, '#fff8e6'); cg.addColorStop(1, '#ffe2a8'); g.fillStyle = cg; g.fill(); g.restore();
  g.lineWidth = 6; g.strokeStyle = '#ffad1f'; rr(g, cx + 20, cy + 20, cw - 40, ch - 40, 34); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#b35f00'; g.font = 'italic 900 40px Segoe UI, sans-serif'; g.fillText("TRADER'S CARD", W / 2, cy + 110);
  g.font = '200px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; g.fillText(o.sym, W / 2, cy + 360);
  g.fillStyle = '#1a1205'; g.font = 'bold 84px "Noto Sans Thai", "Leelawadee UI", sans-serif'; g.fillText(o.th, W / 2, cy + 490);
  g.fillStyle = '#8a5a10'; g.font = '600 34px Segoe UI, sans-serif'; g.fillText(o.en.toUpperCase().split('').join(' '), W / 2, cy + 550);
  g.fillStyle = '#3a2a10'; g.font = '44px "Noto Sans Thai", "Leelawadee UI", sans-serif'; wrap(g, o.msg, W / 2, cy + 650, cw - 140, 64);
  // footer
  g.fillStyle = '#f3f6fb'; g.font = '600 36px "Noto Sans Thai", "Leelawadee UI", sans-serif'; g.fillText(thDate(Date.parse(o.d), true), W / 2, 300);
  g.fillStyle = '#93b4e6'; g.font = '600 26px Segoe UI, sans-serif'; g.fillText('S U P E R   T R A D E R   R E P U B L I C', W / 2, 1460);
  g.fillStyle = o.col[1]; g.beginPath(); g.arc(W / 2 - 150, 1530, 16, 0, 7); g.fill();
  g.fillStyle = '#f3f6fb'; g.font = '32px "Noto Sans Thai", "Leelawadee UI", sans-serif'; g.textAlign = 'left'; g.fillText(`สีนำโชค ${o.col[0]} · เลข ${o.numL}`, W / 2 - 120, 1542);
  const img = new Image(); img.onload = () => { const h = 120, w = img.width * h / img.height; g.drawImage(img, (W - w) / 2, 120, w, h); }; img.src = 'assets/logo.png';
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrap(g, text, x, y, maxW, lh) {
  // Thai has no spaces between words: break on word boundaries (Intl.Segmenter), else on grapheme-safe characters
  const parts = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(s => s.segment) : text.split(/(?=[\u0E01-\u0E30\u0E40-\u0E44 ])/);
  let line = '', yy = y;
  for (const p of parts) { const t = line + p; if (g.measureText(t).width > maxW && line) { g.fillText(line.trim(), x, yy); line = p.trimStart(); yy += lh; } else line = t; }
  if (line) g.fillText(line.trim(), x, yy);
}
