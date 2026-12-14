// Trader Tower: an original chart-reading game. Each floor shows 80 bars of a random market; choose Long, Short or Wait,
// then the next 20 bars are revealed with a fixed stop (2 ATR) and target (3 ATR). Climb 10 floors; 3 strikes and you're out.
import { $, esc, nf, rng, gauss } from '../util.js';
import { ic } from '../icons.js';
import { pageHead } from '../ui.js';
import { candleChart } from '../chart.js';

export const title = 'Trader Tower';
const LB = 'sptr-tools-tower';
const FLOORS = ['ฝึกหัด', 'มือใหม่', 'นักวางแผน', 'คุมวินัย', 'อ่านเกม', 'จับจังหวะ', 'เทรดเดอร์', 'มือโปร', 'มาสเตอร์', 'Super Trader'];
let G = null;

function market(seed) {
  const r = rng(seed), n = 100, bars = [];
  let p = 50 + r() * 150, drift = (r() - 0.5) * 0.004, vol = 0.012 + r() * 0.012, t = Date.UTC(2026, 0, 5);
  const regime = Math.floor(r() * 3);   // 0 trend, 1 range, 2 trend then reversal
  for (let i = 0; i < n; i++) {
    if (regime === 1) drift = Math.sin(i / 9) * 0.003;   // range-bound swings
    if (regime === 2 && i === 70 + Math.floor(r() * 15)) drift = -drift * 1.4;
    const o = p, c = Math.max(1, p * (1 + drift + gauss(r) * vol)), h = Math.max(o, c) * (1 + Math.abs(gauss(r)) * vol * 0.5), l = Math.min(o, c) * (1 - Math.abs(gauss(r)) * vol * 0.5);
    bars.push({ t, o, h, l, c, v: Math.round(1e5 * (0.6 + r())) }); p = c; t += 864e5;
  }
  return bars;
}
const atr = (b, n = 14) => { let s = 0; for (let i = b.length - n; i < b.length; i++) s += Math.max(b[i].h - b[i].l, Math.abs(b[i].h - b[i - 1].c), Math.abs(b[i].l - b[i - 1].c)); return s / n; };

export function render(el) {
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Play · Trader Tower', title: 'Trader Tower ปีนตึก 10 ชั้น', desc: 'อ่านกราฟที่ซ่อนอนาคตไว้ แล้วตัดสินใจ Long, Short หรือรอ ระบบตั้ง Stop 2 ATR และเป้า 3 ATR ให้ทุกครั้ง ผิดครบ 3 ครั้งจบเกม' })}
    <div class="game"><section class="pnl"><div class="pnl-h"><h2 id="gh">ชั้น 1</h2><span class="src" id="gs"></span></div>
        <div class="gchart"><canvas id="gc" aria-label="กราฟของด่านนี้"></canvas></div>
        <div class="gbtns" id="gb"><button class="btn btn-long" data-a="long">▲ Long</button><button class="btn" data-a="wait">รอ / ไม่เข้า</button><button class="btn btn-short" data-a="short">▼ Short</button></div>
        <div id="gr"></div></section>
      <div class="stack"><section class="pnl"><div class="pnl-h"><h3>Trader Tower</h3><span class="src" id="glives"></span></div><div class="tower-v" id="gt"></div></section>
        <section class="pnl"><div class="pnl-h"><h3>อันดับในเครื่องนี้</h3></div><div class="lb" id="glb"></div></section>
        <section class="pnl"><div class="summary"><p><b>กติกา</b> Long/Short ถูกทาง (ชนเป้าก่อน Stop หรือกำไรเมื่อครบ 20 แท่ง) = ขึ้น 1 ชั้น</p><p>เลือก <b>รอ</b> ได้เมื่อกราฟไม่ชัด ไม่เสียชีวิต แต่ไม่ขึ้นชั้น</p><p>คะแนน = ผลรวม R (กำไรหรือขาดทุนเทียบความเสี่ยง)</p></div></section></div></div></div>`;
  const cv = $('#gc', el), st = { bars: [], show: { s20: true, s50: false, lv: false }, digits: 2, levels: { sup: [], res: [] } };
  const chart = candleChart(cv, { get bars() { return st.bars; }, get allCloses() { return st.bars.map(b => b.c); }, get levels() { return st.levels; }, get show() { return st.show; }, digits: 2 });
  const newGame = () => { G = { floor: 0, lives: 3, R: 0, round: 0, seed: Date.now(), done: false, log: [] }; next(); };
  const next = () => {
    G.round++; G.full = market(G.seed + ':' + G.round); G.cut = 80; G.phase = 'decide';
    st.bars = G.full.slice(0, G.cut); chart.draw(); drawSide();
    $('#gr', el).innerHTML = ''; $('#gb', el).hidden = false;
    $('#gh', el).textContent = `ชั้น ${G.floor + 1} · ${FLOORS[Math.min(G.floor, 9)]}`;
    $('#gs', el).textContent = `ด่านที่ ${G.round} · คะแนน ${G.R >= 0 ? '+' : ''}${nf(G.R, 1)}R`;
  };
  const decide = a => {
    if (G.phase !== 'decide') return;
    G.phase = 'reveal'; $('#gb', el).hidden = true;
    const b = G.full, entry = b[G.cut - 1].c, A = atr(b.slice(0, G.cut)), sl = a === 'long' ? entry - 2 * A : entry + 2 * A, tp = a === 'long' ? entry + 3 * A : entry - 3 * A;
    let res = null, exitPx = b[b.length - 1].c, why = 'ครบ 20 แท่ง';
    if (a !== 'wait') for (let i = G.cut; i < b.length; i++) {
      const hitSl = a === 'long' ? b[i].l <= sl : b[i].h >= sl, hitTp = a === 'long' ? b[i].h >= tp : b[i].l <= tp;
      if (hitSl) { exitPx = sl; why = 'โดน Stop'; break; } if (hitTp) { exitPx = tp; why = 'ถึงเป้า'; break; }
    }
    const r = a === 'wait' ? 0 : (a === 'long' ? exitPx - entry : entry - exitPx) / (2 * A);
    if (a === 'wait') res = 'skip'; else if (r > 0) { res = 'win'; G.floor++; } else { res = 'loss'; G.lives--; }
    G.R += r; G.log.push(res);
    // animate the reveal
    let k = G.cut; const tick = setInterval(() => { k++; st.bars = b.slice(0, k); chart.draw(); if (k >= b.length) { clearInterval(tick); after(); } }, 40);
    const move = (b.at(-1).c / entry - 1) * 100;
    const after = () => {
      const txt = res === 'skip' ? `รอได้ — หลังจากนั้นราคา${move >= 0 ? 'ขึ้น' : 'ลง'} ${nf(Math.abs(move), 1)}%` : res === 'win' ? `ถูกทาง! ${why} ได้ ${nf(r, 1)}R · ขึ้นชั้น ${G.floor + 1}` : `ผิดทาง ${why} เสีย ${nf(Math.abs(r), 1)}R · เหลือ ${G.lives} ชีวิต`;
      G.done = G.lives <= 0 || G.floor >= 10;
      $('#gr', el).innerHTML = `<div class="gres ${res}">${txt}</div>` + (G.done ? endBox() : `<button class="btn btn-b" id="gn" style="margin-top:12px">ด่านต่อไป ›</button>`);
      $('#gn', el)?.addEventListener('click', next); $('#gnew', el)?.addEventListener('click', newGame);
      $('#gsave', el)?.addEventListener('submit', e => { e.preventDefault(); const name = String(new FormData(e.target).get('n') || 'ผู้เล่น').slice(0, 20); saveLb(name); e.target.outerHTML = '<div class="ok">บันทึกแล้ว</div>'; drawSide(); });
      drawSide();
    };
  };
  const endBox = () => `<div class="res-big" style="margin-top:12px"><span>${G.floor >= 10 ? 'ถึงยอดตึกแล้ว!' : 'จบเกม'}</span><b>ชั้น ${G.floor} · ${G.R >= 0 ? '+' : ''}${nf(G.R, 1)}R</b><small>ตำแหน่ง: ${FLOORS[Math.max(0, Math.min(G.floor - 1, 9))]}</small></div>
    <form id="gsave" style="display:flex;gap:8px;margin-top:10px"><span class="in" style="flex:1"><input name="n" placeholder="ชื่อในตารางอันดับ" maxlength="20"></span><button class="btn" type="submit">บันทึก</button></form>
    <button class="btn btn-g" id="gnew" style="margin-top:10px">${ic('tower', 16)} เล่นใหม่</button>`;
  const drawSide = () => {
    $('#glives', el).textContent = '♥'.repeat(Math.max(0, G.lives)) + '♡'.repeat(3 - Math.max(0, G.lives));
    $('#gt', el).innerHTML = FLOORS.map((f, i) => `<div class="${i < G.floor ? 'done' : i === G.floor && !G.done ? 'cur' : ''}"><span>${i + 1}F</span><span>${f}</span></div>`).join('');
    const L = loadLb();
    $('#glb', el).innerHTML = L.length ? L.map((x, i) => `<div><span>${i + 1}. ${esc(x.n)}</span><b class="num">ชั้น ${x.f} · ${x.r >= 0 ? '+' : ''}${nf(x.r, 1)}R</b></div>`).join('') : '<div class="muted">ยังไม่มีอันดับ</div>';
  };
  const loadLb = () => { try { return JSON.parse(localStorage.getItem(LB)) || []; } catch (e) { return []; } };
  const saveLb = n => { const L = [...loadLb(), { n, f: G.floor, r: +G.R.toFixed(1) }].sort((a, b) => b.f - a.f || b.r - a.r).slice(0, 10); try { localStorage.setItem(LB, JSON.stringify(L)); } catch (e) {} };
  $('#gb', el).addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) decide(b.dataset.a); });
  const key = e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; if (e.key === 'ArrowUp') decide('long'); else if (e.key === 'ArrowDown') decide('short'); else if (e.key === ' ' && G.phase === 'decide') { e.preventDefault(); decide('wait'); } };
  document.addEventListener('keydown', key);
  const th = () => chart.draw(); window.addEventListener('theme-change', th);
  newGame();
  return () => { chart.destroy?.(); document.removeEventListener('keydown', key); window.removeEventListener('theme-change', th); };
}
