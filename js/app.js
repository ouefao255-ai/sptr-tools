// shell: hash router, top nav, theme, member state, member-only gate
import { $, $$, esc, member, theme } from './util.js';
import { ic } from './icons.js';
import { openLogin, openAccount, gateCard } from './ui.js';
import * as hub from './pages/hub.js';
import * as market from './pages/market.js';
import * as calendar from './pages/calendar.js';
import * as screener from './pages/screener.js';
import * as stock from './pages/stock.js';
import * as calc from './pages/calc.js';
import * as ai from './pages/ai.js';
import * as learn from './pages/learn.js';
import * as join from './pages/join.js';

const ROUTES = { '': hub, market, calendar, screener, stock, calc, ai, learn, join };
const NAV = [['', 'หน้าแรก', '#/'], ['market', 'ภาพรวมตลาด', '#/market'], ['calendar', 'ปฏิทินข่าว', '#/calendar'],
  ['screener', 'คัดกรองหุ้น', '#/screener'], ['calc', 'เครื่องคำนวณ', '#/calc/size'], ['ai', 'Ask AI', '#/ai'], ['learn', 'เรียนรู้', '#/learn']];

const main = $('#main'), nav = $('#nav');
let cleanup = null;

nav.innerHTML = NAV.map(([k, t, h]) => `<a href="${h}" data-k="${k}">${esc(t)}</a>`).join('');

function drawWho() {
  const m = member.get();
  $('#who').innerHTML = m
    ? `<button class="who" id="whoBtn" type="button"><span class="av">${esc(m.name.slice(0, 1))}</span><span>${esc(m.name)}<small>MEMBER</small></span></button>`
    : `<button class="btn btn-g btn-s" id="loginBtn" type="button">${ic('user', 16)} เข้าสู่ระบบสมาชิก</button>`;
  $('#whoBtn')?.addEventListener('click', openAccount);
  $('#loginBtn')?.addEventListener('click', () => openLogin());
}
function drawTheme() { $('#themeBtn').innerHTML = ic(theme.get() === 'dark' ? 'sun' : 'moon', 18); }
$('#themeBtn').addEventListener('click', () => { theme.set(theme.get() === 'dark' ? 'light' : 'dark'); drawTheme(); window.dispatchEvent(new Event('theme-change')); });
$('#mnuBtn').addEventListener('click', () => { const o = nav.classList.toggle('open'); $('#mnuBtn').setAttribute('aria-expanded', o); });

function go() {
  try { cleanup?.(); } catch (e) {}
  cleanup = null;
  const [path] = location.hash.slice(1).split('?');
  const parts = path.split('/').filter(Boolean), name = parts[0] || '';
  const page = ROUTES[name] || hub, args = ROUTES[name] ? parts.slice(1) : [];
  const need = typeof page.member === 'function' ? page.member(args) : !!page.member;
  main.innerHTML = '';
  document.title = (page.title ? (typeof page.title === 'function' ? page.title(args) : page.title) + ' · ' : '') + 'Supertrader Tools';
  if (need && !member.get()) {
    const g = document.createElement('div'); g.className = 'gate';
    g.innerHTML = '<div class="gate-bg" aria-hidden="true" inert></div>' + gateCard(typeof page.lockName === 'function' ? page.lockName(args) : page.lockName || 'เครื่องมือนี้');
    main.append(g);
    cleanup = page.render(g.firstElementChild, args, { preview: true });
    g.querySelector('[data-login-open]').addEventListener('click', () => openLogin());
  } else {
    cleanup = page.render(main, args, {});
  }
  const navKey = name === 'stock' ? 'screener' : name;
  $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.k === navKey));
  nav.classList.remove('open'); $('#mnuBtn').setAttribute('aria-expanded', 'false');
  $('#fab').classList.toggle('hide', name === 'ai');
}

let lastPath = null;
window.addEventListener('hashchange', () => {
  const p = location.hash.split('?')[0];
  // in-page query changes (filters) keep the scroll position
  const same = p === lastPath; lastPath = p;
  go(); if (!same) window.scrollTo(0, 0);
});
window.addEventListener('member-change', () => { drawWho(); go(); window.scrollTo(0, 0); });
drawWho(); drawTheme();
lastPath = location.hash.split('?')[0];
go();
