// price alerts: a bell in the header, alerts kept in this browser, checked on every simulated price tick.
// When one fires: a toast, a soft chime, the tab title flashes, and a system notification if the member allowed it.
import { $, esc, nf } from './util.js';
import { ic } from './icons.js';
import { toast } from './ui.js';
import { INDICES, universe } from './data.js';
import { quote, meta, subscribe } from './live.js';

const K = 'sptr-tools-alerts';
let list = [];
try { list = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) {}
const save = () => { try { localStorage.setItem(K, JSON.stringify(list)); } catch (e) {} window.dispatchEvent(new Event('alerts-change')); };
export const alerts = () => list;
export const active = () => list.filter(a => !a.fired);

export function addAlert(sym, price, note = '') {
  const q = quote(sym); if (!q || !Number.isFinite(price) || price <= 0) return null;
  price = +price.toFixed(q.d);
  const a = { id: Math.random().toString(36).slice(2, 9), sym: q.sym, px: price, dir: price >= q.px ? 'up' : 'dn', note, at: Date.now() };
  list.unshift(a); list = list.slice(0, 40); save();
  toast(`${ic('bell', 16)} ตั้งแจ้งเตือน <b>${esc(q.sym)}</b> ${a.dir === 'up' ? 'ขึ้นถึง' : 'ลงถึง'} <b>${nf(price, q.d)}</b> แล้ว`, 'ok');
  return a;
}
export const removeAlert = id => { list = list.filter(a => a.id !== id); save(); };

/* sound + system notification */
let ctx = null;
function chime() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    [[880, 0], [1320, .16]].forEach(([f, t]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, ctx.currentTime + t); g.gain.linearRampToValueAtTime(.12, ctx.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + t + .5);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + .55);
    });
  } catch (e) {}
}
const BASE = () => document.title.replace(/^🔔 [^·]+· /, '');
let flash = null;
function fire(a, px) {
  a.fired = Date.now(); a.hit = px; save();
  const txt = `${a.sym} ${a.dir === 'up' ? 'ขึ้นถึง' : 'ลงถึง'} ${nf(a.px, meta(a.sym).d)}${a.note ? ' · ' + a.note : ''}`;
  toast(`${ic('bell', 16)} <b>${esc(txt)}</b>`, 'hot'); chime();
  if ('Notification' in window && Notification.permission === 'granted') { try { new Notification('Super Trader Private · แจ้งเตือนราคา', { body: txt, icon: 'assets/icon-192.png', tag: a.id }); } catch (e) {} }
  // flash the tab title (reads the current title each time, so changing page meanwhile keeps the right name)
  clearInterval(flash); let n = 0;
  flash = setInterval(() => { const base = BASE(); document.title = n % 2 || n > 9 ? base : `🔔 ${a.sym} · ${base}`; if (++n > 10) clearInterval(flash); }, 900);
}
subscribe(() => {
  active().forEach(a => { const q = quote(a.sym); if (q && (a.dir === 'up' ? q.px >= a.px : q.px <= a.px)) fire(a, q.px); });
  if (!$('#bellPanel')?.hidden) drawPanel();
});
active().forEach(a => quote(a.sym));   // start watching saved alerts

/* ---------- header bell + panel ---------- */
const syms = () => [...INDICES.map(i => i.id), ...universe().map(s => s.sym)];
function drawBell() {
  const b = $('#bell'); if (!b) return;
  const n = active().length, hit = list.some(a => a.fired && Date.now() - a.fired < 6e5);
  b.innerHTML = `${ic('bell', 18)}${n ? `<b class="bell-n">${n}</b>` : ''}`; b.classList.toggle('hot', hit);
}
function drawPanel() {
  const p = $('#bellPanel'); if (!p) return;
  const row = a => { const q = quote(a.sym), d = meta(a.sym)?.d ?? 2;
    return `<li class="${a.fired ? 'done' : ''}"><span class="al-s"><b>${esc(a.sym)}</b><small>${a.fired ? 'แตะแล้ว ' + new Date(a.fired).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : 'ตอนนี้ ' + nf(q?.px, d)}</small></span>
      <span class="al-p ${a.dir}">${a.dir === 'up' ? '▲' : '▼'} ${nf(a.px, d)}</span>${a.note ? `<span class="al-n">${esc(a.note)}</span>` : ''}
      <button class="ibtn" data-del="${a.id}" aria-label="ลบ">${ic('x', 14)}</button></li>`; };
  const perm = 'Notification' in window ? Notification.permission : 'na';
  p.innerHTML = `<div class="al-h"><b>${ic('bell', 16)} แจ้งเตือนราคา</b><span class="src">ราคาขยับจำลอง</span></div>
    <form class="al-f" id="alForm"><input id="alSym" list="alSyms" placeholder="SET, S50, XAU, PTT" autocomplete="off" required><input id="alPx" inputmode="decimal" placeholder="ราคา" required><button class="btn btn-g btn-s" type="submit">${ic('plus', 15)} ตั้ง</button>
      <datalist id="alSyms">${syms().map(s => `<option value="${esc(s)}">`).join('')}</datalist></form>
    ${list.length ? `<ul class="al-l">${list.map(row).join('')}</ul>` : '<p class="al-e">ยังไม่มีการแจ้งเตือน · ตั้งได้ที่นี่ หรือกดกระดิ่งข้างระดับราคาในห้องเทรดวันนี้</p>'}
    <div class="al-foot">${perm === 'default' ? `<button class="chip" id="alPerm" type="button">${ic('bell', 14)} เปิดแจ้งเตือนบนเครื่อง</button>` : perm === 'granted' ? '<span class="src">แจ้งเตือนบนเครื่อง: เปิดแล้ว</span>' : '<span class="src">แจ้งเตือนเมื่อเปิดหน้านี้ค้างไว้</span>'}
      ${list.some(a => a.fired) ? '<button class="chip" id="alClr" type="button">ล้างที่แตะแล้ว</button>' : ''}</div>`;
}
export function installBell(where) {
  const b = document.createElement('button'); b.className = 'ibtn bell'; b.id = 'bell'; b.type = 'button'; b.setAttribute('aria-label', 'แจ้งเตือนราคา'); b.setAttribute('aria-expanded', 'false');
  const p = document.createElement('div'); p.className = 'bell-p'; p.id = 'bellPanel'; p.hidden = true;
  where.before(b); document.body.append(p);
  const setOpen = o => { p.hidden = !o; b.setAttribute('aria-expanded', o); if (o) { drawPanel(); $('#alSym', p)?.focus(); } };
  b.addEventListener('click', e => { e.stopPropagation(); setOpen(p.hidden); });
  document.addEventListener('click', e => { if (!p.hidden && !e.target.closest('#bellPanel, #bell')) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { setOpen(false); b.focus(); } });
  p.addEventListener('submit', e => {
    e.preventDefault();
    const sym = $('#alSym', p).value.trim().toUpperCase(), px = parseFloat($('#alPx', p).value.replace(/,/g, ''));
    if (!meta(sym)) { toast(`ไม่พบ ${esc(sym)} · ลอง SET, S50, XAU หรือหุ้นในรายการ`, 'bad'); return; }
    if (addAlert(sym, px)) drawPanel();
  });
  p.addEventListener('click', e => {
    const d = e.target.closest('[data-del]'); if (d) { removeAlert(d.dataset.del); drawPanel(); return; }
    if (e.target.closest('#alClr')) { list = list.filter(a => !a.fired); save(); drawPanel(); }
    if (e.target.closest('#alPerm')) Notification.requestPermission().then(drawPanel);
  });
  window.addEventListener('alerts-change', drawBell);
  drawBell();
}
