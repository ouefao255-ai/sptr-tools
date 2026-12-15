// pieces shared by pages: stock logo, modal, mock member sign-in, tool cards
import { $, $$, esc, member } from './util.js';
import { ic } from './icons.js';

export function logo(s, size = 32) {
  const st = `style="width:${size}px;height:${size}px"`;
  return s.logo ? `<span class="logo" ${st}><img src="${esc(s.logo)}" alt="" loading="lazy" width="${size}" height="${size}"></span>`
    : `<span class="logo tx" ${st}>${esc(s.sym.slice(0, 4))}</span>`;
}

export const memberBadge = t => t.member ? `<span class="bdg bdg-m">${ic('lock', 12, 'lockic')} สมาชิก</span>` : `<span class="bdg bdg-f">ใช้ได้ทุกคน</span>`;

export function toolCard(t) {
  return `<a class="tool" href="${esc(t.href)}" data-tool="${esc(t.id)}">
    <span class="ic">${ic(t.icon, 22)}</span>
    <span><h3>${esc(t.name)} <small>${esc(t.en)}</small>${t.tag ? `<span class="tg">${esc(t.tag)}</span>` : ''}</h3><p>${esc(t.desc)}</p>${memberBadge(t)}</span></a>`;
}

/* ---------- modal ---------- */
let lastFocus = null;
export function openModal(html, cls = '') {
  const m = $('#modal'); lastFocus = document.activeElement;
  m.innerHTML = `<div class="mbox ${cls}" role="dialog" aria-modal="true"><button class="ibtn mx" data-x aria-label="ปิด">${ic('x', 18)}</button>${html}</div>`;
  m.hidden = false;
  const f = m.querySelector('[data-focus]') || m.querySelector('button:not([data-x]), input'); f?.focus();
  return m.firstElementChild;
}
export function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; lastFocus?.focus?.(); }
document.addEventListener('click', e => { const m = $('#modal'); if (!m || m.hidden) return; if (e.target === m || e.target.closest('[data-x]')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

/* ---------- mock member sign-in (no real account in the mockup) ---------- */
const G = '<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

export function openLogin(reason = '') {
  const box = openModal(`
    <div class="eyebrow">MEMBER</div>
    <h2>เข้าสู่ระบบสมาชิก</h2>
    <p>${reason ? esc(reason) + ' ' : ''}สมาชิก Super Trader Republic ใช้บัญชี Google ที่ลงทะเบียนกับสถาบันเข้าสู่ระบบได้เลย</p>
    <button class="gbtn" data-login data-focus>${G} เข้าสู่ระบบด้วย Google</button>
    <div class="note" style="margin-top:16px">หน้านี้เป็นตัวอย่าง กดปุ่มแล้วจะเข้าเป็น "สมาชิกตัวอย่าง" ทันที ยังไม่ได้เชื่อม Google จริง</div>
    <p style="margin:16px 0 0;font-size:13.5px">ยังไม่เป็นสมาชิก? <a class="gold" href="#/join" data-x>ดูคอร์สของ Supertrader</a></p>`);
  box.querySelector('[data-login]').addEventListener('click', () => {
    member.set({ name: 'สมาชิกตัวอย่าง', course: 'Basic', since: '2026-11-01' });
    closeModal(); window.dispatchEvent(new Event('member-change'));
  });
}

export function openAccount() {
  const m = member.get(); if (!m) return openLogin();
  const box = openModal(`
    <div class="eyebrow">MEMBER</div>
    <h2>${esc(m.name)}</h2>
    <p>คอร์ส ${esc(m.course)} · ใช้ได้ทุกเครื่องมือในเว็ปนี้</p>
    <div style="display:flex;gap:10px"><a class="btn" href="#/learn/videos" data-x>วิดีโอของฉัน</a><button class="btn" data-out>ออกจากระบบ</button></div>`);
  box.querySelector('[data-out]').addEventListener('click', () => { member.clear(); closeModal(); window.dispatchEvent(new Event('member-change')); });
}

export function gateCard(title) {
  return `<div class="gate-card" role="region" aria-label="สำหรับสมาชิก">
    <div class="lk">${ic('lock', 30)}</div>
    <h2>${esc(title)} สำหรับสมาชิก</h2>
    <p>เข้าสู่ระบบด้วยบัญชีสมาชิก Super Trader Republic เพื่อใช้งานเครื่องมือนี้</p>
    <ul><li>คัดกรองหุ้นและกราฟพร้อมแนวรับแนวต้าน</li><li>เครื่องคำนวณ TFEX, Block Trade และทองคำ</li><li>Ask AI ผู้ช่วยเทรด และวิดีโอสอนทั้งหมด</li></ul>
    <div class="btns"><button class="btn btn-g btn-l" data-login-open>เข้าสู่ระบบสมาชิก</button><a class="btn btn-l" href="#/join">สนใจสมัครเรียน</a></div></div>`;
}

/* ---------- page pieces ---------- */
export const pageHead = ({ eyebrow, title, desc = '', right = '' }) =>
  `<div class="page-h"><div><div class="eyebrow">${esc(eyebrow)}</div><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>${right}</div>`;

// sub-tabs; views: [key, label, icon, memberOnly]
export function subnav(base, views, cur) {
  const m = member.get();
  return `<nav class="tabs" aria-label="หน้าย่อย">${views.map(([k, t, i, mo]) => `<a href="${base}${k ? '/' + k : ''}" class="${k === cur ? 'on' : ''}">${ic(i, 16)} ${esc(t)}${mo && !m ? ' ' + ic('lock', 13) : ''}</a>`).join('')}</nav>`;
}
export const seg = (id, items, cur) => `<div class="seg" id="${id}">${items.map(([k, t]) => `<button type="button" data-v="${esc(k)}" class="${k === cur ? 'on' : ''}">${t}</button>`).join('')}</div>`;
export function onSeg(root, id, fn) {
  $('#' + id, root)?.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; $$('#' + id + ' button', root).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); });
}
export const demo = (t = 'ข้อมูลตัวอย่าง') => `<span class="bdg bdg-d">${esc(t)}</span>`;
export const stars = n => `<span class="stars" aria-label="${n} ดาว">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
// red ↔ green scale for heatmaps (c in %, s = % that reaches full colour)
export function heatColor(c, s = 2.5) {
  const a = Math.min(1, Math.abs(c) / s);
  return c >= 0 ? `rgb(${Math.round(24 + 6 * (1 - a))},${Math.round(84 + 80 * a)},${Math.round(72 + 38 * a)})` : `rgb(${Math.round(110 + 120 * a)},${Math.round(50 + 8 * (1 - a))},${Math.round(64 + 8 * (1 - a))})`;
}
// rows of a table can link to a hash
export function rowLinks(root, sel = '[data-href]', opt = {}) {
  root.addEventListener('click', e => { const r = e.target.closest(sel); if (r && !opt.preview && !e.target.closest('a,button,input,select')) location.hash = r.dataset.href; });
}

/* ---------- toast (short message, bottom of the screen) ---------- */
export function toast(html, tone = '') {
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast ' + tone; t.innerHTML = html; box.append(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, 4200);
}

/* ---------- copy a ready-made question for an AI chat ---------- */
export async function copyToAI(text) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  toast(ok ? `${ic('check', 16)} คัดลอกคำถามแล้ว · วางในห้อง <a href="#/ai">Ask AI</a> หรือแชท AI ที่คุณใช้` : 'คัดลอกไม่ได้ ลองกดค้างที่ข้อความแล้วคัดลอกเอง', ok ? 'ok' : 'bad');
}
