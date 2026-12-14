// shell: hash router, top nav + mega menu, Classic/Modern theme, reading mode, member state, member-only gate
import { $, $$, esc, member, theme } from './util.js';
import { ic } from './icons.js';
import { openLogin, openAccount, gateCard } from './ui.js';
import { CATS, TOOLS } from './data.js';
import { installSky } from './sky.js';
import * as hub from './pages/hub.js';
import * as tools from './pages/tools.js';
import * as markethub from './pages/markethub.js';
import * as calendar from './pages/calendar.js';
import * as stocks from './pages/stocks.js';
import * as stock from './pages/stock.js';
import * as calc from './pages/calc.js';
import * as ai from './pages/ai.js';
import * as learn from './pages/learn.js';
import * as join from './pages/join.js';
import * as macro from './pages/macro.js';
import * as research from './pages/research.js';
import * as dr from './pages/dr.js';
import * as dw from './pages/dw.js';
import * as blocktrade from './pages/blocktrade.js';
import * as funds from './pages/funds.js';
import * as portfolio from './pages/portfolio.js';
import * as game from './pages/game.js';
import * as fortune from './pages/fortune.js';
import * as docs from './pages/docs.js';

const ROUTES = { '': hub, tools, market: markethub, calendar, stocks, stock, calc, ai, learn, join, macro, research, dr, dw, blocktrade, funds, portfolio, game, fortune, docs };
const ALIAS = { screener: ['stocks', 'screener'], about: ['join'] };
const NAV = [['home', 'หน้าแรก', '#/'], ['tools', 'เครื่องมือทั้งหมด', null], ['calendar', 'ปฏิทินข่าว', '#/calendar'], ['docs', 'เอกสาร', '#/docs'],
  ['videos', 'วิดีโอสอน', '#/learn/videos'], ['guide', 'คู่มือ', '#/learn'], ['about', 'เกี่ยวกับ', '#/join']];
const navKey = (name, args) => name === '' ? 'home' : name === 'calendar' ? 'calendar' : name === 'docs' ? 'docs' : name === 'join' ? 'about'
  : name === 'learn' ? (args[0] === 'videos' ? 'videos' : 'guide') : 'tools';

const main = $('#main'), nav = $('#nav'), mega = $('#mega');
const narrow = () => matchMedia('(max-width: 1180px)').matches;
let cleanup = null;

installSky();
nav.innerHTML = NAV.map(([k, t, h]) => h ? `<a href="${h}" data-k="${k}">${esc(t)}</a>`
  : `<button type="button" data-k="${k}" id="megaBtn" aria-expanded="false" aria-controls="mega">${esc(t)} ${ic('chev', 14)}</button>`).join('')
  // small screens: theme + reading-mode controls live inside the drawer
  + `<div class="nav-x"><span>รูปแบบหน้าจอ</span><div class="mode" role="group" aria-label="รูปแบบหน้าจอ"><button type="button" data-m="light">Classic</button><button type="button" data-m="dark">Modern</button></div>
     <button class="ibtn aa" type="button" aria-pressed="false" title="โหมดอ่านง่าย">Aa</button></div>`;

function drawMega() {
  const m = member.get();
  mega.innerHTML = `<div class="mega-in">${CATS.map(c => `<div><h4><i>${c.no}</i>${esc(c.name)}</h4>${TOOLS.filter(t => t.cat === c.id).map(t =>
    `<a href="${esc(t.href)}">${ic(t.icon, 16)}<span>${esc(t.name)}</span>${t.member && !m ? `<span class="lk">${ic('lock', 12)}</span>` : ''}</a>`).join('')}</div>`).join('')}</div>
    <div class="mega-f"><span>${TOOLS.length} เครื่องมือ · ${ic('lock', 12)} = สำหรับสมาชิก · ตัวเลขในเว็ปเป็นข้อมูลตัวอย่าง</span><span style="display:flex;gap:8px"><a class="btn btn-s" href="#/ai">${ic('spark', 15)} Ask AI</a><a class="btn btn-b btn-s" href="#/tools">ดูเครื่องมือทั้งหมด ›</a></span></div>`;
}
const setMega = open => { mega.hidden = !open; $('#megaBtn').setAttribute('aria-expanded', open); };
$('#megaBtn').addEventListener('click', e => {
  e.stopPropagation();
  if (narrow()) { location.hash = '#/tools'; return; }
  setMega(mega.hidden);
});
document.addEventListener('click', e => { if (!mega.hidden && !e.target.closest('#mega')) setMega(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mega.hidden) { setMega(false); $('#megaBtn').focus(); } });
mega.addEventListener('click', e => { if (e.target.closest('a')) setMega(false); });

function drawFoot() {
  $('#footLinks').innerHTML = CATS.map(c => `<div><b>${esc(c.name)}</b>${TOOLS.filter(t => t.cat === c.id).slice(0, 4).map(t => `<a href="${esc(t.href)}">${esc(t.name)}</a>`).join('')}</div>`).join('');
}

function drawWho() {
  const m = member.get();
  $('#who').innerHTML = m
    ? `<button class="who" id="whoBtn" type="button"><span class="av">${esc(m.name.slice(0, 1))}</span><span>${esc(m.name)}<small>MEMBER</small></span></button>`
    : `<button class="btn btn-g btn-s" id="loginBtn" type="button">${ic('user', 16)} เข้าสู่ระบบ</button>`;
  $('#whoBtn')?.addEventListener('click', openAccount);
  $('#loginBtn')?.addEventListener('click', () => openLogin());
}

// Classic (light) / Modern (dark) and reading mode
function drawMode() {
  $$('.mode button').forEach(b => { const on = b.dataset.m === theme.get(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const aa = document.documentElement.dataset.aa === '1';
  $$('#aaBtn, .nav-x .aa').forEach(b => { b.classList.toggle('on', aa); b.setAttribute('aria-pressed', aa); });
  document.querySelector('meta[name="theme-color"]').content = theme.get() === 'dark' ? '#0a111e' : '#eef2f8';
}
document.addEventListener('click', e => {
  const b = e.target.closest('.mode [data-m]'); if (!b || b.dataset.m === theme.get()) return;
  theme.set(b.dataset.m); drawMode(); window.dispatchEvent(new Event('theme-change'));
});
$$('#aaBtn, .nav-x .aa').forEach(x => x.addEventListener('click', () => {
  const on = document.documentElement.dataset.aa !== '1';
  if (on) document.documentElement.dataset.aa = '1'; else delete document.documentElement.dataset.aa;
  try { localStorage.setItem('sptr-tools-aa', on ? '1' : '0'); } catch (e) {}
  drawMode(); window.dispatchEvent(new Event('theme-change'));   // canvases redraw at the new size
}));
$('#mnuBtn').addEventListener('click', () => { const o = nav.classList.toggle('open'); $('#mnuBtn').setAttribute('aria-expanded', o); });

function go() {
  try { cleanup?.(); } catch (e) {}
  cleanup = null;
  setMega(false);
  const [path] = location.hash.slice(1).split('?');
  let parts = path.split('/').filter(Boolean);
  if (ALIAS[parts[0]]) parts = [...ALIAS[parts[0]], ...parts.slice(1)];
  const name = parts[0] || '';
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
  const k = ROUTES[name] ? navKey(name, args) : 'home';
  $$('[data-k]', nav).forEach(a => a.classList.toggle('on', a.dataset.k === k));
  nav.classList.remove('open'); $('#mnuBtn').setAttribute('aria-expanded', 'false');
  $('#fab').classList.toggle('hide', name === 'ai' || name === 'game');
}

let lastPath = null;
window.addEventListener('hashchange', () => {
  const p = location.hash.split('?')[0];
  // in-page query changes (filters) keep the scroll position
  const same = p === lastPath; lastPath = p;
  go(); if (!same) window.scrollTo(0, 0);
});
window.addEventListener('member-change', () => { drawWho(); drawMega(); go(); window.scrollTo(0, 0); });
drawWho(); drawMode(); drawMega(); drawFoot();
lastPath = location.hash.split('?')[0];
go();
