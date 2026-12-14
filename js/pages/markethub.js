// market hub: brief, performance, snapshot heatmap, rotation map, ranking, house view, SET overview
import { $, $$, esc, nf, pct, tone, thDate, thTime } from '../util.js';
import { ic } from '../icons.js';
import { universe, history, stat, nextBig, calendar } from '../data.js';
import { assets, asset, REGIONS, CLS, PERIODS, perf, ret, usSectors, thSectors, setIndexSeries, rotation, QUAD, QNAME, NEWS, NEWS_CATS, HOUSE, STANCE, drs, funds, MKT_AS_OF } from '../demo.js';
import { spark, lineSVG, legend, hbars, palette } from '../chart.js';
import { pageHead, subnav, seg, onSeg, demo, heatColor, openModal } from '../ui.js';
import * as setov from './market.js';

const VIEWS = [['brief', 'ข่าวและสรุปตลาด', 'news', false], ['performance', 'ผลตอบแทน', 'bars', false], ['heatmap', 'Snapshot', 'grid', false],
  ['rotation', 'Rotation Map', 'orbit', true], ['ranking', 'Ranking', 'rank', true], ['view', 'House View', 'compass', true], ['set', 'หุ้นไทยวันนี้', 'pulse', false]];
const cur = a => VIEWS.find(v => v[0] === a[0]) ? a[0] : 'brief';
export const title = a => VIEWS.find(v => v[0] === cur(a))[1];
export const member = a => VIEWS.find(v => v[0] === cur(a))[3];
export const lockName = a => VIEWS.find(v => v[0] === cur(a))[1];

export function render(el, args, opt = {}) {
  const v = cur(args);
  el.innerHTML = `<div class="wrap page">
    ${pageHead({ eyebrow: 'Market Intelligence', title: 'ศูนย์ข้อมูลตลาด', desc: 'สรุปตลาดโลกทุกภูมิภาค ผลตอบแทนสินทรัพย์ วงจรกลุ่มอุตสาหกรรม และมุมมองการลงทุน ในที่เดียว',
      right: `<a class="btn" href="#/calendar">${ic('cal', 16)} ปฏิทินข่าว</a>` })}
    ${subnav('#/market', VIEWS, v)}
    <div id="v"></div></div>`;
  const box = $('#v', el);
  return ({ brief, performance, heatmap, rotation: rotationV, ranking, view, set: b => setov.render(b) })[v](box, opt);
}

/* ---------- 1. brief ---------- */
const bst = { region: 'all', sort: '1D', round: 'am', ncat: 'ทั้งหมด' };
function brief(box) {
  box.innerHTML = `<div class="side">
    <div class="stack">
      <section class="pnl">
        <div class="pnl-h"><h2>ตลาดโลก</h2>${seg('bsort', [['1D', '1D'], ['1M', '1M'], ['YTD', 'YTD']], bst.sort)}</div>
        <div class="chips" id="breg" style="margin-bottom:12px">${REGIONS.map(([k, t]) => `<button class="chip ${k === bst.region ? 'on' : ''}" data-r="${k}">${t}</button>`).join('')}</div>
        <div class="tbl-w"><table class="tbl wtbl"><thead><tr><th>สินทรัพย์</th><th>ภูมิภาค</th><th class="n">ล่าสุด</th><th class="n">1D</th><th class="n">1M</th><th class="n">YTD</th><th>30 วัน</th></tr></thead><tbody id="wrows"></tbody></table></div>
        <div class="src" style="margin-top:10px">ราคาและผลตอบแทนเป็นตัวเลขตัวอย่าง ณ ${thDate(Date.parse(MKT_AS_OF), true)} · เวอร์ชันจริงเชื่อมผู้ให้บริการข้อมูลที่สถาบันมีสิทธิ์ใช้</div>
      </section>
      <section class="pnl">
        <div class="pnl-h"><h2>ข่าวสั้น (Flash News)</h2>${demo('ข่าวตัวอย่าง')}</div>
        <div class="chips" id="ncat" style="margin-bottom:6px">${NEWS_CATS.map(c => `<button class="chip ${c === bst.ncat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div>
        <div class="news" id="nlist"></div>
      </section>
    </div>
    <div class="stack">
      <section class="pnl">
        <div class="pnl-h"><h3>Top 5 Insights</h3>${seg('round', [['am', '06:00'], ['pm', '18:00']], bst.round)}</div>
        <ol class="ins" id="ins"></ol>
        <div class="mini-note">สร้างอัตโนมัติจากข้อมูลในหน้านี้ รอบ 06:00 สรุปก่อนตลาดเอเชียเปิด · รอบ 18:00 สรุปหลังตลาดไทยปิด</div>
      </section>
      <section class="pnl">
        <div class="pnl-h"><h3>Morning Pack & คลิปสรุป</h3></div>
        <div class="pack">
          <button data-pack="pdf"><span class="ic">${ic('doc', 20)}</span><span>Morning Pack (PDF)<small>สรุปตลาด 1 หน้า พร้อมแผนเทรดวันนี้</small></span></button>
          <button data-pack="daily"><span class="ic">${ic('play', 20)}</span><span>Daily Clip 3 นาที<small>สรุปตลาดเช้านี้</small></span></button>
          <button data-pack="weekly"><span class="ic">${ic('play', 20)}</span><span>Weekly Clip<small>มองภาพสัปดาห์หน้า ทุกวันอาทิตย์</small></span></button>
        </div>
      </section>
      <section class="pnl">
        <div class="pnl-h"><h3>ภาพรวมตามภูมิภาค</h3><span class="src" id="regk"></span></div>
        <div id="regbars"></div>
      </section>
    </div></div>`;

  const draw = () => {
    let list = assets().filter(a => bst.region === 'all' || a.region === bst.region);
    list = [...list].sort((a, b) => perf(b.c, bst.sort) - perf(a.c, bst.sort));
    $('#wrows', box).innerHTML = list.map(a => {
      const d1 = perf(a.c, '1D'), m1 = perf(a.c, '1M'), ytd = perf(a.c, 'YTD');
      return `<tr><td><b>${esc(a.name)}</b><small class="muted" style="display:block;font-size:12px">${esc(a.th)}</small></td><td><span class="reg">${a.region === 'OTHER' ? CLS[a.cls] : a.region}</span></td>
        <td class="n">${nf(a.last, a.d)}</td><td class="n ${tone(d1)}">${pct(d1)}</td><td class="n ${tone(m1)}">${pct(m1)}</td><td class="n ${tone(ytd)}">${pct(ytd, 1)}</td><td>${spark(a.c.slice(-30), { w: 84, h: 26, fill: false })}</td></tr>`;
    }).join('');
    const eqs = assets().filter(a => a.cls === 'eq');
    const regs = REGIONS.slice(1, 5).map(([k, t]) => { const g = eqs.filter(a => a.region === k); return { label: t, v: g.reduce((s, a) => s + perf(a.c, bst.sort), 0) / g.length }; });
    regs.push(...['XAU', 'BRENT', 'BTC', 'DXY'].map(id => ({ label: asset(id).name, v: perf(asset(id).c, bst.sort) })));
    $('#regbars', box).innerHTML = hbars(regs);
    $('#regk', box).textContent = 'ช่วง ' + bst.sort;
  };
  const drawNews = () => {
    const list = NEWS.filter(n => bst.ncat === 'ทั้งหมด' || n.cat === bst.ncat).slice(0, 8);
    $('#nlist', box).innerHTML = list.map(newsItem).join('') || '<div class="empty-s">ไม่มีข่าวในหมวดนี้</div>';
  };
  const drawIns = () => { $('#ins', box).innerHTML = insights(bst.round).map(t => `<li><span>${t}</span></li>`).join(''); };
  draw(); drawNews(); drawIns();
  onSeg(box, 'bsort', k => { bst.sort = k; draw(); });
  onSeg(box, 'round', k => { bst.round = k; drawIns(); });
  $('#breg', box).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; bst.region = b.dataset.r; $$('#breg .chip', box).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#ncat', box).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; bst.ncat = b.dataset.c; $$('#ncat .chip', box).forEach(x => x.classList.toggle('on', x === b)); drawNews(); });
  box.querySelector('.pack').addEventListener('click', e => {
    const b = e.target.closest('[data-pack]'); if (!b) return;
    const t = { pdf: 'Morning Pack (PDF)', daily: 'Daily Clip', weekly: 'Weekly Clip' }[b.dataset.pack];
    openModal(`<div class="eyebrow">MOCKUP</div><h2>${t}</h2><p>ไฟล์และคลิปจริงจะอัปโหลดโดยทีมวิเคราะห์ทุกวันทำการ หน้านี้แสดงตำแหน่งที่สมาชิกจะกดเปิดหรือดาวน์โหลด</p>
      <div class="player">${ic(b.dataset.pack === 'pdf' ? 'doc' : 'play', 40)}<br>ตัวอย่างตำแหน่งไฟล์ ${t}</div>`, 'wide');
  });
}
export function newsItem(n) {
  return `<article class="news-i"><time>${thTime(n.t)}<small>${thDate(n.t)}</small></time><div>
    <h4><span class="dot ${n.sent > 0 ? 'up' : n.sent < 0 ? 'dn' : 'flat'}" title="${n.sent > 0 ? 'โทนบวก' : n.sent < 0 ? 'โทนลบ' : 'เป็นกลาง'}"></span>${esc(n.title)}</h4>
    <p>${esc(n.sum)}</p><div class="tags"><span class="pill">${esc(n.cat)}</span>${n.tags.map(t => universe().some(s => s.sym === t) ? `<a href="#/stock/${t}">${t}</a>` : `<a href="#/market/performance">${t}</a>`).join('')}</div></div></article>`;
}
function insights(round) {
  const A = id => asset(id), p = (id, k = '1D') => perf(A(id).c, k);
  const eqs = assets().filter(a => a.cls === 'eq'), byD = [...eqs].sort((a, b) => perf(b.c, '1D') - perf(a.c, '1D'));
  const ev = nextBig();
  if (round === 'am') return [
    `ตลาดหุ้นสหรัฐปิด${p('SPX') >= 0 ? 'บวก' : 'ลบ'}: <b>S&P 500 ${pct(p('SPX'))}</b> · Nasdaq 100 ${pct(p('NDX'))} · Russell 2000 ${pct(p('RUT'))}`,
    `ตลาดที่บวกแรงสุดรอบล่าสุดคือ <b>${byD[0].name} ${pct(perf(byD[0].c, '1D'))}</b> ส่วนอ่อนสุดคือ ${byD.at(-1).name} ${pct(perf(byD.at(-1).c, '1D'))}`,
    `ทองคำ ${pct(p('XAU'))} อยู่ที่ <b>${nf(A('XAU').last)} ดอลลาร์</b> ขณะที่ดัชนีดอลลาร์ ${pct(p('DXY'))} — ตั้งแต่ต้นปีทองยัง ${pct(p('XAU', 'YTD'), 1)}`,
    `น้ำมันเบรนท์ ${pct(p('BRENT'))} ที่ ${nf(A('BRENT').last)} ดอลลาร์ ติดตามหุ้นกลุ่มพลังงานไทยช่วงเปิดตลาด`,
    ev ? `ข่าวใหญ่ถัดไป: <b>${esc(ev.name)}</b> ${thDate(ev.t)} ${thTime(ev.t)} น. — ลดขนาดไม้ก่อนข่าวออก` : 'สัปดาห์นี้ไม่มีข่าวระดับสูงสุดค้างอยู่',
  ];
  const th = universe().filter(s => s.mk === 'TH'), adv = th.filter(s => s.chg > 0).length, sec = [...thSectors()].sort((a, b) => b.chg - a.chg);
  const asia = eqs.filter(a => a.region === 'ASIA'), aAvg = asia.reduce((s, a) => s + perf(a.c, '1D'), 0) / asia.length;
  const today = calendar().filter(e => e.imp >= 2 && e.t > Date.now() && e.t - Date.now() < 30 * 3600e3);
  return [
    `SET ปิด <b>${nf(A('SET').last)} จุด ${pct(p('SET'))}</b> หุ้นในรายการบวก ${adv} ตัว ลบ ${th.length - adv} ตัว`,
    `กลุ่มนำตลาดไทยวันนี้: <b>${esc(sec[0].th)} ${pct(sec[0].chg)}</b> · กลุ่มอ่อนสุด ${esc(sec.at(-1).th)} ${pct(sec.at(-1).chg)}`,
    `ตลาดเอเชียเฉลี่ย ${pct(aAvg)} นำโดย ${[...asia].sort((a, b) => perf(b.c, '1D') - perf(a.c, '1D'))[0].name}`,
    `ยุโรป: DAX ${pct(p('DAX'))} · FTSE 100 ${pct(p('UKX'))} — ค่าเงินบาท ${nf(A('USDTHB').last, 2)} บาท/ดอลลาร์`,
    today.length ? `คืนนี้มีข่าว: ${today.slice(0, 3).map(e => `<b>${esc(e.name)}</b> ${thTime(e.t)} น.`).join(' · ')}` : 'คืนนี้ไม่มีข่าวสำคัญระดับกลางขึ้นไป',
  ];
}

/* ---------- 2. performance ---------- */
const pst = { k: '1M', pick: ['SET', 'SPX', 'XAU', 'BTC'] };
function performance(box) {
  const ks = PERIODS.slice(1);
  box.innerHTML = `<div class="toolbar"><b>ช่วงเวลา</b>${seg('pk', ks.map(([k, t]) => [k, t]), pst.k)}<span class="grow"></span>${demo()}</div>
    <div class="g2">
      <section class="pnl"><div class="pnl-h"><h2>ตลาดโลกและสินทรัพย์</h2></div><div id="pa"></div></section>
      <section class="pnl"><div class="pnl-h"><h2>กลุ่มอุตสาหกรรมไทย</h2><span class="src">ถ่วงมูลค่าตลาดจากหุ้นในรายการ</span></div><div id="pth"></div>
        <div class="pnl-h" style="margin-top:20px"><h2>กลุ่มอุตสาหกรรมสหรัฐ</h2><span class="src">Select Sector ETFs</span></div><div id="pus"></div></section>
    </div>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>เปรียบเทียบการเคลื่อนไหว (เริ่มที่ 100)</h2><span class="src">เลือกได้สูงสุด 5 รายการ</span></div>
      <div class="chips" id="pick" style="margin-bottom:12px">${assets().map(a => `<button class="chip" data-id="${a.id}">${esc(a.name)}</button>`).join('')}</div>
      <div id="pline"></div><div id="pleg"></div></section>
    <section class="pnl" style="margin-top:18px"><div class="pnl-h"><h2>Performance Matrix</h2><span class="src">สีเข้ม = เคลื่อนไหวมาก</span></div>
      <div class="tbl-w"><table class="tbl mtx"><thead><tr><th>สินทรัพย์</th>${ks.map(([k]) => `<th class="n">${k}</th>`).join('')}</tr></thead><tbody>
      ${assets().map(a => `<tr><td>${esc(a.name)} <small class="muted">${esc(a.th)}</small></td>${ks.map(([k, , n]) => { const r = perf(a.c, k); return `<td class="hm" style="background:${heatColor(r, Math.max(3, n / 8))}">${pct(r, 1)}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div></section>`;
  const draw = () => {
    const k = pst.k, n = PERIODS.find(p => p[0] === k)[2];
    $('#pa', box).innerHTML = hbars(assets().map(a => ({ label: a.name, v: perf(a.c, k) })).sort((a, b) => b.v - a.v));
    $('#pth', box).innerHTML = hbars(thSectors().map(s => ({ label: s.th, v: ret(s.c, Math.min(n, s.c.length - 1)) })).sort((a, b) => b.v - a.v));
    $('#pus', box).innerHTML = hbars(usSectors().map(s => ({ label: s.th, v: perf(s.c, k) })).sort((a, b) => b.v - a.v));
    $$('#pick .chip', box).forEach(b => b.classList.toggle('on', pst.pick.includes(b.dataset.id)));
    const ser = pst.pick.map((id, i) => { const c = asset(id).c.slice(-(n + 1)); return { name: asset(id).name, vals: c.map(v => v / c[0] * 100), color: palette(i) }; });
    $('#pline', box).innerHTML = lineSVG(ser, { base: 100, fmt: v => v.toFixed(0) });
    $('#pleg', box).innerHTML = legend(ser.map(s => ({ ...s, name: `${s.name} ${pct(s.vals.at(-1) - 100, 1)}` })));
  };
  draw();
  onSeg(box, 'pk', k => { pst.k = k; draw(); });
  $('#pick', box).addEventListener('click', e => {
    const b = e.target.closest('[data-id]'); if (!b) return; const id = b.dataset.id;
    pst.pick = pst.pick.includes(id) ? pst.pick.filter(x => x !== id) : [...pst.pick, id].slice(-5);
    if (!pst.pick.length) pst.pick = [id];
    draw();
  });
}

/* ---------- 3. snapshot heatmap ---------- */
const hst = { u: 'GLOBAL', k: '1D' };
const HU = [['GLOBAL', 'ตลาดโลก'], ['US', 'หุ้นสหรัฐ'], ['TH', 'หุ้นไทย'], ['FUND', 'กองทุน'], ['DR', 'DR']];
function heatmap(box) {
  box.innerHTML = `<div class="toolbar">${seg('hu', HU, hst.u)}<span id="hkw"></span><span class="grow"></span><span class="scale">−<i></i>+</span></div>
    <section class="pnl"><div id="tiles"></div><div class="src" id="hsrc" style="margin-top:8px"></div></section>`;
  const hist = sym => history(sym).map(b => b.c);
  const draw = () => {
    const fund = hst.u === 'FUND', ks = fund ? [['1M', '1 เดือน'], ['6M', '6 เดือน'], ['1Y', '1 ปี'], ['3Y', '3 ปี (ต่อปี)']] : PERIODS.filter(p => ['1D', '1W', '1M', 'YTD'].includes(p[0])).map(p => [p[0], p[1]]);
    if (!ks.some(x => x[0] === hst.k)) hst.k = ks[0][0];
    $('#hkw', box).innerHTML = seg('hk', ks, hst.k);
    onSeg(box, 'hk', k => { hst.k = k; draw(); });
    let groups = [], sc = 2.5;
    const k = hst.k, kn = (PERIODS.find(p => p[0] === k) || [0, 0, 1])[2];
    sc = { '1D': 2.5, '1W': 5, '1M': 9, 'YTD': 25 }[k] || 10;
    if (hst.u === 'GLOBAL') groups = REGIONS.slice(1).map(([r, t]) => ({ t, items: assets().filter(a => a.region === r).map(a => ({ name: a.name, sub: a.th, v: perf(a.c, k), w: 1, href: '#/market/performance' })) }));
    else if (hst.u === 'US' || hst.u === 'TH') {
      const ss = universe().filter(s => s.mk === hst.u), secs = [...new Set(ss.map(s => s.sector))];
      groups = secs.map(sec => ({ t: sec, items: ss.filter(s => s.sector === sec).map(s => ({ name: s.sym, sub: s.name, v: k === '1D' ? s.chg : ret(hist(s.sym), kn), w: s.mcap, href: '#/stock/' + s.sym })) }))
        .sort((a, b) => b.items.reduce((x, i) => x + i.w, 0) - a.items.reduce((x, i) => x + i.w, 0));
    } else if (fund) {
      const kk = { '1M': 1, '6M': 6, '1Y': 12, '3Y': 36 }[k]; sc = { '1M': 5, '6M': 12, '1Y': 20, '3Y': 15 }[k];
      const fr = f => k === '3Y' ? f.r3 : (f.rets.slice(-kk).reduce((x, y) => x * (1 + y), 1) - 1) * 100;
      const cats = [...new Set(funds().map(f => f.catName))];
      groups = cats.map(c => ({ t: c, items: funds().filter(f => f.catName === c).map(f => ({ name: f.code, sub: f.amc, v: fr(f), w: f.aum, href: '#/funds?f=' + f.code })) }));
    } else {
      const mks = [...new Set(drs().map(d => d.mk))];
      groups = mks.map(m => ({ t: { US: 'สหรัฐฯ', HK: 'ฮ่องกง', JP: 'ญี่ปุ่น', VN: 'เวียดนาม', SG: 'สิงคโปร์', EU: 'ยุโรป' }[m], items: drs().filter(d => d.mk === m).map(d => ({ name: d.code, sub: d.name, v: k === '1D' ? d.chg : ret(d.c, kn), w: d.val + 5, href: '#/dr?q=' + d.code })) }));
    }
    const maxW = Math.max(...groups.flatMap(g => g.items.map(i => i.w)));
    $('#tiles', box).innerHTML = groups.map(g => `<div class="tgroup"><h4>${esc(g.t)}</h4><div class="tiles">${g.items.sort((a, b) => b.w - a.w).map(i =>
      `<a href="${i.href}" style="flex:${(1 + 5 * Math.sqrt(i.w / maxW)).toFixed(2)} 1 ${Math.round(96 + 120 * Math.sqrt(i.w / maxW))}px;background:${heatColor(i.v, sc)}" title="${esc(i.sub)}"><b>${esc(i.name)}</b><span>${pct(i.v, Math.abs(i.v) >= 10 ? 1 : 2)}</span><small>${esc(i.sub)}</small></a>`).join('')}</div></div>`).join('');
    $('#hsrc', box).textContent = hst.u === 'TH' ? 'การเปลี่ยนแปลงวันล่าสุดของหุ้นไทยจาก set.or.th · ช่วงอื่นคำนวณจากราคาจำลอง · ขนาดกล่องตามมูลค่าตลาด'
      : 'ข้อมูลตัวอย่าง · ขนาดกล่องตาม' + (fund ? 'ขนาดกองทุน' : hst.u === 'DR' ? 'มูลค่าซื้อขาย' : hst.u === 'US' ? 'มูลค่าตลาด' : 'น้ำหนักเท่ากัน');
  };
  draw();
  onSeg(box, 'hu', u => { hst.u = u; draw(); });
}

/* ---------- 4. rotation map ---------- */
const rst = { u: 'TH', tail: 5 };
function rotationV(box) {
  box.innerHTML = `<div class="toolbar">${seg('ru', [['TH', 'กลุ่มหุ้นไทย vs SET'], ['US', 'กลุ่มหุ้นสหรัฐ vs S&P 500'], ['GL', 'ตลาดโลก vs ค่าเฉลี่ยโลก']], rst.u)}
      <span class="grow"></span><b>หาง</b>${seg('rt', [['5', '5 สัปดาห์'], ['10', '10 สัปดาห์']], String(rst.tail))}</div>
    <div class="side"><section class="pnl"><div id="rrg"></div><div class="src">แต่ละจุดห่างกัน 1 สัปดาห์ จุดใหญ่ = ล่าสุด · ชี้ที่เส้นหรือชื่อกลุ่มเพื่อดูเฉพาะกลุ่มนั้น · คำนวณจากราคาตัวอย่าง</div></section>
      <div class="stack"><section class="pnl"><div class="pnl-h"><h3>สรุปตามโซน</h3></div><div class="qlist" id="ql"></div></section>
        <section class="pnl"><div class="pnl-h"><h3>อ่าน Rotation Map</h3></div><div class="summary">
          <p><b>แกนนอน (RS-Ratio)</b> ความแข็งแรงเทียบตลาด มากกว่า 100 = แข็งกว่าตลาด</p>
          <p><b>แกนตั้ง (RS-Momentum)</b> ความเร็วของการเปลี่ยนแปลงความแข็งแรง</p>
          <p>กลุ่มมักวนตามเข็มนาฬิกา: <span class="hv-col-pos">กำลังฟื้น → ผู้นำตลาด</span> → เริ่มชะลอ → <span class="hv-col-neg">อ่อนแรง</span></p></div></section></div></div>`;
  const draw = () => {
    let items = [], bench;
    if (rst.u === 'TH') { bench = setIndexSeries(); items = thSectors().map(s => ({ name: s.th, c: s.c })); }
    else if (rst.u === 'US') { bench = asset('SPX').c; items = usSectors().map(s => ({ name: s.th, c: s.c })); }
    else {
      const eqs = assets().filter(a => a.cls === 'eq' && !['SET50', 'MAI', 'DJI', 'NDX'].includes(a.id));
      bench = eqs[0].c.map((_, i) => eqs.reduce((s, a) => s + a.c[i] / a.c[0], 0) / eqs.length);
      items = eqs.map(a => ({ name: a.name, c: a.c }));
    }
    items.forEach(it => { it.pts = rotation(it.c, bench, rst.tail, 5); it.q = QUAD(it.pts.at(-1)); });
    $('#rrg', box).innerHTML = rrgSVG(items);
    $('#ql', box).innerHTML = ['lead', 'imp', 'weak', 'lag'].map(q => `<div class="q-${q}"><b>${QNAME[q]}</b>${items.filter(i => i.q === q).map(i => esc(i.name)).join(', ') || '–'}</div>`).join('');
  };
  draw();
  const rr = $('#rrg', box);
  rr.addEventListener('mouseover', e => {
    const it = e.target.closest('.it'), svg = rr.querySelector('svg'); if (!svg) return;
    svg.classList.toggle('hl', !!it); svg.querySelectorAll('.it').forEach(x => x.classList.toggle('on', !!it && x.dataset.k === it.dataset.k));
  });
  rr.addEventListener('mouseleave', () => rr.querySelector('svg')?.classList.remove('hl'));
  onSeg(box, 'ru', u => { rst.u = u; draw(); });
  onSeg(box, 'rt', t => { rst.tail = +t; draw(); });
}
function rrgSVG(items) {
  const W = 680, H = 520, P = 44, all = items.flatMap(i => i.pts);
  const rx = Math.max(1.5, ...all.map(p => Math.abs(p[0] - 100))) * 1.15, ry = Math.max(1.5, ...all.map(p => Math.abs(p[1] - 100))) * 1.15;
  const X = v => P + (v - (100 - rx)) / (2 * rx) * (W - 2 * P), Y = v => H - P - (v - (100 - ry)) / (2 * ry) * (H - 2 * P);
  const cx = X(100), cy = Y(100);
  let g = `<svg class="rrg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rotation map">
    <rect class="q" x="${cx}" y="${P}" width="${W - P - cx}" height="${cy - P}" fill="var(--up)"/><rect class="q" x="${P}" y="${P}" width="${cx - P}" height="${cy - P}" fill="var(--info)"/>
    <rect class="q" x="${P}" y="${cy}" width="${cx - P}" height="${H - P - cy}" fill="var(--dn)"/><rect class="q" x="${cx}" y="${cy}" width="${W - P - cx}" height="${H - P - cy}" fill="var(--warn)"/>
    <text class="qt" x="${W - P - 8}" y="${P + 20}" text-anchor="end" fill="var(--up)">ผู้นำตลาด</text><text class="qt" x="${P + 8}" y="${P + 20}" fill="var(--info)">กำลังฟื้น</text>
    <text class="qt" x="${P + 8}" y="${H - P - 10}" fill="var(--dn)">อ่อนแรง</text><text class="qt" x="${W - P - 8}" y="${H - P - 10}" text-anchor="end" fill="var(--warn)">เริ่มชะลอ</text>
    <line class="ax" x1="${cx}" x2="${cx}" y1="${P}" y2="${H - P}"/><line class="ax" x1="${P}" x2="${W - P}" y1="${cy}" y2="${cy}"/>
    <text class="tl" x="${W / 2}" y="${H - 12}" text-anchor="middle">RS-Ratio (ความแข็งแรงเทียบตลาด) →</text>
    <text class="tl" x="14" y="${H / 2}" text-anchor="middle" transform="rotate(-90 14 ${H / 2})">RS-Momentum →</text>`;
  const heads = [];
  items.forEach((it, k) => {
    const col = palette(k), pts = it.pts.map(p => [X(p[0]), Y(p[1])]); if (!pts.length) return;
    g += `<g class="it" data-k="${k}"><polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" opacity=".8"/>`;
    g += pts.slice(0, -1).map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(2 + i * 0.3).toFixed(1)}" fill="${col}" opacity=".75"/>`).join('');
    const [hx, hy] = pts.at(-1);
    g += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.5" fill="${col}" stroke="#fff" stroke-width="1.5"/><title>${esc(it.name)}</title></g>`;
    heads.push({ k, col, hx, hy, name: it.name, ly: hy + 4, left: hx > W - P - 150 });
  });
  // labels: keep the heads where they are, push overlapping labels apart vertically and join them with a short leader line
  heads.sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < heads.length; i++) {
    const prev = heads.slice(0, i).reverse().find(h => h.left === heads[i].left && Math.abs(h.hx - heads[i].hx) < 170);
    if (prev && heads[i].ly - prev.ly < 17) heads[i].ly = prev.ly + 17;
  }
  heads.forEach(h => {
    const lx = h.left ? h.hx - 10 : h.hx + 10, moved = Math.abs(h.ly - 4 - h.hy) > 3;
    g += `<g class="it lb" data-k="${h.k}">${moved ? `<line x1="${h.hx.toFixed(1)}" y1="${h.hy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${(h.ly - 4).toFixed(1)}" stroke="${h.col}" stroke-width="1" opacity=".6"/>` : ''}<text class="lab" x="${lx.toFixed(1)}" y="${h.ly.toFixed(1)}" fill="${h.col}"${h.left ? ' text-anchor="end"' : ''}>${esc(h.name)}</text></g>`;
  });
  return g + '</svg>';
}

/* ---------- 5. ranking ---------- */
const kst = { u: 'TH', by: 'score' };
function ranking(box) {
  box.innerHTML = `<div class="toolbar">${seg('ku', [['TH', 'กลุ่มหุ้นไทย'], ['US', 'กลุ่มหุ้นสหรัฐ']], kst.u)}<span class="grow"></span>
      <b>เรียงตาม</b>${seg('kb', [['score', 'คะแนนรวม'], ['str', 'Strength'], ['mom', 'Momentum'], ['brd', 'Breadth'], ['liq', 'Liquidity']], kst.by)}</div>
    <section class="pnl"><div class="tbl-w"><table class="tbl"><thead id="kh"></thead><tbody id="kr"></tbody></table></div>
    <div class="src" style="margin-top:10px">Strength = ผลตอบแทน 3 เดือนเทียบดัชนี · Momentum = ผลตอบแทน 1 เดือน · Breadth = % หุ้นในกลุ่มที่อยู่เหนือ SMA50 · Liquidity = มูลค่าซื้อขาย 5 วันเทียบค่าเฉลี่ย 20 วัน · คำนวณจากราคาตัวอย่าง</div></section>`;
  const rows = () => {
    if (kst.u === 'TH') {
      const bench = setIndexSeries(), b3 = ret(bench, 63);
      return thSectors().map(s => {
        const syms = s.syms, br = syms.filter(x => stat(x).trend === 'up' || history(x).at(-1).c > stat(x).sma50).length / syms.length * 100;
        const liq = syms.reduce((a, x) => { const h = history(x), v5 = h.slice(-5).reduce((p, b) => p + b.v * b.c, 0) / 5, v20 = h.slice(-20).reduce((p, b) => p + b.v * b.c, 0) / 20; return a + v5 / v20; }, 0) / syms.length * 100;
        return { name: s.th, n: syms.length, str: ret(s.c, 63) - b3, mom: ret(s.c, 21), brd: br, liq, spark: s.c.slice(-60), href: '#/stocks/screener' };
      });
    }
    const b3 = perf(asset('SPX').c, '3M');
    return usSectors().map((s, i) => ({ name: `${s.th} (${s.id})`, n: '–', str: perf(s.c, '3M') - b3, mom: perf(s.c, '1M'), brd: 35 + (i * 37 % 55), liq: 80 + (i * 29 % 45), spark: s.c.slice(-60) }));
  };
  const draw = () => {
    const rs = rows(), rank = (k, hiGood = true) => { const so = [...rs].sort((a, b) => hiGood ? b[k] - a[k] : a[k] - b[k]); rs.forEach(r => r['r_' + k] = so.indexOf(r) + 1); };
    ['str', 'mom', 'brd', 'liq'].forEach(k => rank(k));
    rs.forEach(r => r.score = Math.round(100 - ((r.r_str + r.r_mom + r.r_brd + r.r_liq) / 4 - 1) / (rs.length - 1 || 1) * 100));
    rs.sort((a, b) => b[kst.by] - a[kst.by]);
    $('#kh', box).innerHTML = `<tr><th>#</th><th>กลุ่ม</th><th class="n">คะแนน</th><th class="n">Strength</th><th class="n">Momentum</th><th class="n">Breadth</th><th class="n">Liquidity</th><th>60 วัน</th></tr>`;
    $('#kr', box).innerHTML = rs.map((r, i) => `<tr><td class="muted">${i + 1}</td><td><b>${esc(r.name)}</b>${r.n !== '–' ? `<small class="muted"> · ${r.n} หุ้น</small>` : ''}</td>
      <td class="n"><b style="color:${r.score >= 60 ? 'var(--up)' : r.score <= 40 ? 'var(--dn)' : 'var(--warn)'}">${r.score}</b></td>
      <td class="n ${tone(r.str)}">${pct(r.str, 1)}</td><td class="n ${tone(r.mom)}">${pct(r.mom, 1)}</td><td class="n">${nf(r.brd, 0)}%</td><td class="n ${r.liq >= 100 ? 'up' : 'dn'}">${nf(r.liq, 0)}%</td>
      <td>${spark(r.spark, { w: 90, h: 26, fill: false })}</td></tr>`).join('');
  };
  draw();
  onSeg(box, 'ku', u => { kst.u = u; draw(); });
  onSeg(box, 'kb', b => { kst.by = b; draw(); });
}

/* ---------- 6. house view ---------- */
const vst = { cls: 'all' };
function view(box) {
  box.innerHTML = `<div class="toolbar">${seg('vc', [['all', 'ทั้งหมด'], ['eq', 'หุ้น'], ['fi', 'ตราสารหนี้'], ['alt', 'ทางเลือก'], ['fx', 'ค่าเงิน']], vst.cls)}<span class="grow"></span>
      <span class="pill"><span class="hv-r" style="display:contents"><span class="mk s" style="width:16px;height:16px"></span></span> ระยะสั้น 1–3 เดือน</span><span class="pill"><span class="hv-r" style="display:contents"><span class="mk m" style="width:16px;height:16px"></span></span> ระยะกลาง 6–12 เดือน</span></div>
    <section class="pnl"><div class="hv"><div class="hv-h"><span>สินทรัพย์</span>${STANCE.map(s => `<span>${s[2]}<br><small>${s[1]}</small></span>`).join('')}<span>เหตุผลโดยย่อ</span></div><div id="hvr"></div></div>
    <div class="note" style="margin-top:14px">ตารางนี้เป็นรูปแบบตัวอย่าง มุมมองและเหตุผลจริงให้ทีมวิเคราะห์ของสถาบันอัปเดตรายเดือน ไม่ใช่คำแนะนำการลงทุน</div></section>`;
  const draw = () => {
    $('#hvr', box).innerHTML = HOUSE.filter(h => vst.cls === 'all' || h[1] === vst.cls).map(([name, , s, m, why]) => `<div class="hv-r"><b>${esc(name)}</b>${STANCE.map(([k]) =>
      `<span>${k === s ? '<i class="mk s" title="ระยะสั้น">S</i>' : ''}${k === m ? '<i class="mk m" title="ระยะกลาง">M</i>' : ''}</span>`).join('')}<span class="why">${esc(why)}</span></div>`).join('');
  };
  draw();
  onSeg(box, 'vc', c => { vst.cls = c; draw(); });
}
