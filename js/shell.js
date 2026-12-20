// app shell pieces: left sidebar, Ctrl+K command palette, pinned + recently used tools, breadcrumb/pin bar on page headers
import { $, $$, esc, member, theme } from './util.js';
import { ic } from './icons.js';
import { CATS, TOOLS, universe } from './data.js';
import { funds, RESEARCH } from './demo.js';
import { logo, openLogin } from './ui.js';

/* ---------- prefs: pinned + recent (browser only) ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
export const pins = {
  get: () => load('sptr-tools-pins', []).filter(id => TOOLS.some(t => t.id === id)),
  has: id => pins.get().includes(id),
  toggle(id) { const p = pins.get(); save('sptr-tools-pins', p.includes(id) ? p.filter(x => x !== id) : [...p, id].slice(-8)); window.dispatchEvent(new Event('pins-change')); },
};
export const recent = {
  get: () => load('sptr-tools-recent', []).filter(id => TOOLS.some(t => t.id === id)),
  push(id) { save('sptr-tools-recent', [id, ...recent.get().filter(x => x !== id)].slice(0, 6)); },
};
export const toolById = id => TOOLS.find(t => t.id === id);

// which tool a route belongs to: exact path, then longest prefix, then the first tool of that section
const tpath = h => h.replace(/^#\//, '').split('?')[0];
export function toolFor(path) {
  const cur = path.split('/').filter(Boolean); if (!cur.length) return null;
  const key = cur.join('/');
  let best = TOOLS.find(t => tpath(t.href) === key);
  if (!best) best = TOOLS.filter(t => key.startsWith(tpath(t.href) + '/')).sort((a, b) => tpath(b.href).length - tpath(a.href).length)[0];
  if (!best) best = TOOLS.find(t => tpath(t.href).split('/')[0] === cur[0]);
  return best || null;
}

/* ---------- sidebar ---------- */
// groups the user opened by hand stay open; the group of the current tool is always open
const openGroups = new Set(load('sptr-tools-groups', []));
export function drawSide(el, curTool) {
  const m = member.get(), pinned = pins.get().map(toolById);
  const link = (t, extra = '') => `<a class="sn-a${curTool && t.id === curTool.id ? ' on' : ''}" href="${esc(t.href)}" title="${esc(t.desc)}">${ic(t.icon, 17)}<span>${esc(t.name)}</span>${extra}${t.member && !m ? `<i class="lk">${ic('lock', 12)}</i>` : ''}</a>`;
  el.innerHTML = `
    <button class="sn-search" type="button" data-cmdk>${ic('search', 17)}<span>ค้นหาเครื่องมือ หุ้น กองทุน</span><kbd>Ctrl K</kbd></button>
    <nav class="sn-body" aria-label="เมนูเครื่องมือ">
      <a class="sn-a top${!curTool && location.hash.replace(/^#\/?/, '') === '' ? ' on' : ''}" href="#/">${ic('home', 17)}<span>หน้าแรก</span></a>
      <a class="sn-a top${location.hash.startsWith('#/me') ? ' on' : ''}" href="#/me">${ic('user', 17)}<span>พื้นที่ของฉัน</span></a>
      <a class="sn-a top${location.hash.startsWith('#/tools') ? ' on' : ''}" href="#/tools">${ic('grid', 17)}<span>เครื่องมือทั้งหมด</span><b class="ct">${TOOLS.length}</b></a>
      ${pinned.length ? `<div class="sn-sec"><h5>${ic('pin', 12)} ปักหมุด</h5>${pinned.map(t => link(t)).join('')}</div>` : ''}
      ${CATS.map(c => {
        const ts = TOOLS.filter(t => t.cat === c.id), has = !!curTool && curTool.cat === c.id, open = has || openGroups.has(c.id);
        return `<div class="sn-grp${open ? ' open' : ''}${has ? ' has' : ''}" data-c="${c.id}">
          <button class="sn-gh" type="button" aria-expanded="${open}"><i>${c.no}</i><span>${esc(c.name)}</span><b class="ct">${ts.length}</b>${ic('chev', 14, 'cv')}</button>
          <div class="sn-gl">${ts.map(t => link(t)).join('')}</div></div>`;
      }).join('')}
    </nav>
    <div class="sn-foot">
      <div class="sn-links"><a href="#/learn">${ic('book', 15)} คู่มือ</a><a href="#/learn/videos">${ic('play', 15)} วิดีโอ</a><a href="#/docs">${ic('doc', 15)} เอกสาร</a><a href="#/join">${ic('user', 15)} เกี่ยวกับ</a></div>
      <div class="sn-mode"><div class="mode" role="group" aria-label="รูปแบบหน้าจอ"><button type="button" data-m="light">Classic</button><button type="button" data-m="dark">Modern</button></div>
        <button class="ibtn aa" type="button" aria-pressed="false" title="โหมดอ่านง่าย (ตัวอักษรใหญ่ขึ้น)">Aa</button></div>
    </div>`;
}
export function bindSide(el) {
  el.addEventListener('click', e => {
    const g = e.target.closest('.sn-gh'); if (!g) return;
    const box = g.parentElement, c = box.dataset.c, o = !box.classList.contains('open');
    box.classList.toggle('open', o); g.setAttribute('aria-expanded', o);
    o ? openGroups.add(c) : openGroups.delete(c); save('sptr-tools-groups', [...openGroups]);
  });
}

/* ---------- page header: breadcrumb + pin ---------- */
export function decorateHeader(main, tool) {
  const ph = main.querySelector('.page-h'); if (!ph || !tool || ph.querySelector('.ph-top')) return;
  const cat = CATS.find(c => c.id === tool.cat), on = pins.has(tool.id);
  const bar = document.createElement('div'); bar.className = 'ph-top';
  bar.innerHTML = `<nav class="crumb" aria-label="ตำแหน่ง"><a href="#/">หน้าแรก</a><i>/</i><a href="#/tools?cat=${cat.id}">${esc(cat.name)}</a><i>/</i><span>${esc(tool.name)}</span></nav>
    <div class="ph-act">${tool.member ? `<span class="ph-tag">${ic('lock', 12)} สมาชิก</span>` : '<span class="ph-tag free">ใช้ได้ทุกคน</span>'}
      <button type="button" class="ph-pin${on ? ' on' : ''}" aria-pressed="${on}" data-pin="${tool.id}">${ic('pin', 14)}<span>${on ? 'ปักหมุดแล้ว' : 'ปักหมุด'}</span></button></div>`;
  ph.append(bar);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pin]'); if (!b) return;
  pins.toggle(b.dataset.pin); const on = pins.has(b.dataset.pin);
  $$(`[data-pin="${b.dataset.pin}"]`).forEach(x => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); const s = x.querySelector('span'); if (s) s.textContent = on ? 'ปักหมุดแล้ว' : 'ปักหมุด'; });
});

/* ---------- command palette (Ctrl+K, "/") ---------- */
const KW = { taxfund: 'ภาษี ลดหย่อน rmf thaiesg', wealthplan: 'เกษียณ เป้าหมาย retire', dividend: 'ปันผล xd', gold: 'ทอง xau', calendar: 'ข่าว nfp cpi fomc fed',
  brief: 'ข่าว สรุป เช้า เย็น', xray: 'พอร์ต portfolio ความเสี่ยง', chart: 'กราฟ แนวรับ แนวต้าน', size: 'กี่หุ้น ขนาดไม้ position', tfex: 's50 ฟิวเจอร์ส futures', dca: 'ออม ทบต้น รายเดือน', rotation: 'กลุ่ม sector rrg', dr: 'หุ้นต่างประเทศ nvda apple',
  dw: 'warrant วอแรนต์', block: 'ssf block บล็อกเทรด', screener: 'คัด กรอง หุ้น', game: 'เกม', fortune: 'ดวง ไพ่',
  desk: 'กรอบราคา sd ระดับ เช็กลิสต์ ข่าวแรง desk', journal: 'บันทึก จด สถิติ win rate journal',
  watch: 'ติดตาม watchlist รายการโปรด', paper: 'จำลอง ฝึก paper demo พอร์ตทดลอง', academy: 'เรียน คอร์ส บทเรียน แบบทดสอบ quiz' };
const norm = s => String(s).toLowerCase();
let pal = null, items = [], act = 0;

function commands() {
  const dark = theme.get() === 'dark', aa = document.documentElement.dataset.aa === '1';
  return [
    { g: 'คำสั่ง', icon: dark ? 'sun' : 'moon', t: dark ? 'เปลี่ยนเป็นธีม Classic (พื้นสว่าง)' : 'เปลี่ยนเป็นธีม Modern (พื้นเข้ม)', k: 'theme ธีม สว่าง มืด classic modern', run: () => $(`.mode [data-m="${dark ? 'light' : 'dark'}"]`)?.click() },
    { g: 'คำสั่ง', icon: 'book', t: aa ? 'ปิดโหมดตัวอักษรใหญ่' : 'เปิดโหมดตัวอักษรใหญ่ (Aa)', k: 'aa ตัวอักษร ใหญ่ อ่านง่าย', run: () => $('#aaBtn')?.click() },
    member.get() ? null : { g: 'คำสั่ง', icon: 'user', t: 'เข้าสู่ระบบสมาชิก', k: 'login เข้าสู่ระบบ สมาชิก', run: () => openLogin() },
  ].filter(Boolean);
}
const toolItem = (t, g) => ({ g, icon: t.icon, t: t.name, sub: t.en, href: t.href, lock: t.member && !member.get(), tool: t.id });

function search(q) {
  const k = norm(q.trim());
  if (!k) {
    const p = pins.get().map(toolById), r = recent.get().map(toolById).filter(t => !p.includes(t));
    const sug = ['brief', 'screener', 'calendar', 'size', 'funds', 'dr'].map(toolById).filter(t => !p.includes(t) && !r.includes(t));
    return [...p.map(t => toolItem(t, 'ปักหมุด')), ...r.map(t => toolItem(t, 'ใช้ล่าสุด')), ...sug.slice(0, 6 - Math.min(4, r.length)).map(t => toolItem(t, 'แนะนำ')), ...commands()];
  }
  // Thai has no spaces, so Thai matches anywhere; short Latin queries must hit the start of a word ("pt" ≠ "receipts")
  const latinShort = /^[a-z0-9&.\- ]{1,3}$/.test(k);
  const hit = s => latinShort ? new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(s) : s.includes(k);
  const tools = TOOLS.map(t => {
    const hay = norm(t.name + ' ' + t.en + ' ' + t.id + ' ' + (KW[t.id] || ''));
    const score = norm(t.name).startsWith(k) || norm(t.en).startsWith(k) ? 3 : hit(hay) ? 2 : !latinShort && norm(t.desc).includes(k) ? 1 : 0;
    return [t, score];
  }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([t]) => toolItem(t, 'เครื่องมือ'));
  const stocks = universe().filter(s => norm(s.sym).startsWith(k) || hit(norm(s.name)) || hit(norm(s.nameEn)))
    .sort((a, b) => (norm(b.sym) === k) - (norm(a.sym) === k)).slice(0, 5)
    .map(s => ({ g: 'หุ้น', html: logo(s, 24), t: s.sym, sub: s.name + ' · ' + (s.mk === 'TH' ? 'หุ้นไทย' : 'หุ้นสหรัฐ'), href: '#/stock/' + s.sym }));
  if (stocks.length && norm(stocks[0].t) === k) return [...stocks, ...tools];   // an exact ticker goes first
  const fds = funds().filter(f => norm(f.code).includes(k) || norm(f.name).includes(k)).slice(0, 4)
    .map(f => ({ g: 'กองทุน', icon: 'pie', t: f.code, sub: f.name, href: '#/funds?f=' + f.code }));
  const arts = RESEARCH.filter(a => norm(a.title).includes(k)).slice(0, 3).map(a => ({ g: 'บทความ', icon: 'doc', t: a.title, href: '#/research/' + a.id }));
  const cmds = commands().filter(c => norm(c.t + ' ' + c.k).includes(k));
  return [...tools, ...stocks, ...fds, ...arts, ...cmds];
}

function paint() {
  const list = $('.cmdk-list', pal), q = $('input', pal).value;
  if (!items.length) { list.innerHTML = `<div class="cmdk-empty">ไม่พบ “${esc(q)}”<small>ลองพิมพ์ชื่อหุ้น เช่น PTT, NVDA หรือคำว่า ภาษี, ปันผล, ทอง</small></div>`; return; }
  let g = '', html = '';
  items.forEach((it, i) => {
    if (it.g !== g) { g = it.g; html += `<div class="cmdk-g">${esc(g)}</div>`; }
    html += `<a class="cmdk-i${i === act ? ' act' : ''}" data-i="${i}" ${it.href ? `href="${esc(it.href)}"` : 'href="#" role="button"'} role="option" aria-selected="${i === act}">
      <span class="ci">${it.html || ic(it.icon, 17)}</span><span class="ct"><b>${esc(it.t)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>
      ${it.lock ? `<span class="cl">${ic('lock', 12)} สมาชิก</span>` : ''}<span class="ce">↵</span></a>`;
  });
  list.innerHTML = html;
  list.querySelector('.act')?.scrollIntoView({ block: 'nearest' });
}
function choose(i) {
  const it = items[i]; if (!it) return;
  closePalette();
  if (it.run) it.run(); else if (it.href) location.hash = it.href.slice(1);
}
export function openPalette(q = '') {
  if (!pal) {
    pal = document.createElement('div'); pal.className = 'cmdk'; pal.hidden = true;
    pal.innerHTML = `<div class="cmdk-box" role="dialog" aria-modal="true" aria-label="ค้นหา">
      <label class="cmdk-in">${ic('search', 20)}<input type="search" placeholder="ค้นหาเครื่องมือ หุ้น กองทุน บทความ หรือคำสั่ง" autocomplete="off" aria-label="ค้นหา"><kbd>Esc</kbd></label>
      <div class="cmdk-list" role="listbox"></div>
      <div class="cmdk-f"><span><kbd>↑</kbd><kbd>↓</kbd> เลือก</span><span><kbd>Enter</kbd> เปิด</span><span><kbd>Ctrl</kbd><kbd>K</kbd> เปิด/ปิด</span><span class="gr">${TOOLS.length} เครื่องมือ · หุ้น ${universe().length} ตัว · กองทุน ${funds().length} กอง</span></div></div>`;
    document.body.append(pal);
    const inp = $('input', pal);
    inp.addEventListener('input', () => { act = 0; items = search(inp.value); paint(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { act = Math.min(items.length - 1, act + 1); paint(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { act = Math.max(0, act - 1); paint(); e.preventDefault(); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(act); }
    });
    pal.addEventListener('mousemove', e => { const a = e.target.closest('[data-i]'); if (a && +a.dataset.i !== act) { act = +a.dataset.i; $$('.cmdk-i', pal).forEach(x => x.classList.toggle('act', x === a)); } });
    pal.addEventListener('click', e => {
      const a = e.target.closest('[data-i]'); if (a) { e.preventDefault(); choose(+a.dataset.i); return; }
      if (!e.target.closest('.cmdk-box')) closePalette();
    });
  }
  const inp = $('input', pal); inp.value = q; act = 0; items = search(q); paint();
  pal.hidden = false; document.documentElement.classList.add('cmdk-on');
  requestAnimationFrame(() => { pal.classList.add('is-open'); inp.focus(); });
}
export function closePalette() {
  if (!pal || pal.hidden) return;
  pal.classList.remove('is-open'); pal.hidden = true; document.documentElement.classList.remove('cmdk-on');
}
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal && !pal.hidden ? closePalette() : openPalette(); }
  else if (e.key === '/' && !typing && (!pal || pal.hidden) && $('#modal').hidden) { e.preventDefault(); openPalette(); }
  else if (e.key === 'Escape' && pal && !pal.hidden) closePalette();
});
document.addEventListener('click', e => { if (e.target.closest('[data-cmdk]')) { e.preventDefault(); openPalette(); } });
