// small SVG sparklines and a canvas candlestick chart (no libraries)
import { cssVar, nf, thDate } from './util.js';
import { sma } from './ta.js';

export function spark(vals, { w = 120, h = 36, fill = true, cls = '' } = {}) {
  if (!vals || vals.length < 2) return '';
  const lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - 2 - ((v - lo) / sp) * (h - 4)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const t = vals[vals.length - 1] >= vals[0] ? 'up' : 'dn';
  return `<svg class="spark ${t} ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">` +
    (fill ? `<path class="sf" d="${d}L${w} ${h}L0 ${h}Z"/>` : '') + `<path class="sl" d="${d}"/></svg>`;
}

/* candlestick chart. st = {bars, levels:{sup,res}, show:{s20,s50,lv}, digits, cur} */
export function candleChart(cv, st) {
  let hover = -1;
  const ro = new ResizeObserver(() => draw());
  ro.observe(cv);
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); hover = idxAt(e.clientX - r.left); draw(); });
  cv.addEventListener('pointerleave', () => { hover = -1; draw(); });
  let geo = null;
  const idxAt = x => { if (!geo) return -1; const i = Math.floor((x - geo.x0) / geo.cw); return i >= 0 && i < geo.n ? i : -1; };

  function draw() {
    const bars = st.bars; if (!bars.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const C = k => cssVar(cv, k);
    const up = C('--up'), dn = C('--dn'), ink3 = C('--ink3'), line = C('--grid'), gold = C('--gold'), ink = C('--ink');
    const font = '11px ' + C('--font-num');
    const padR = 62, padT = 10, padB = 22, volH = Math.round(H * 0.15);
    const n = bars.length, x0 = 4, cw = (W - padR - x0) / n, mainH = H - padT - padB - volH - 6;
    const all = st.bars.slice(); let lo = Math.min(...all.map(b => b.l)), hi = Math.max(...all.map(b => b.h));
    const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
    const y = p => padT + (hi - p) / (hi - lo) * mainH;
    const vMax = Math.max(...bars.map(b => b.v)) || 1, vy0 = H - padB;
    geo = { x0, cw, n };

    // grid + price labels
    g.font = font; g.textBaseline = 'middle'; g.lineWidth = 1;
    const step = niceStep((hi - lo) / 5);
    for (let p = Math.ceil(lo / step) * step; p <= hi; p += step) {
      const yy = Math.round(y(p)) + 0.5; g.strokeStyle = line; g.beginPath(); g.moveTo(0, yy); g.lineTo(W - padR, yy); g.stroke();
      g.fillStyle = ink3; g.textAlign = 'left'; g.fillText(nf(p, st.digits), W - padR + 8, yy);
    }
    // month labels
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let lastM = -1;
    bars.forEach((b, i) => {
      const m = new Date(b.t + 7 * 3600e3).getUTCMonth();
      if (m !== lastM && i > 2) { const xx = x0 + i * cw; g.fillStyle = ink3; g.fillText(thDate(b.t).replace(/^\d+ /, ''), xx, H - 6); g.strokeStyle = line; g.beginPath(); g.moveTo(Math.round(xx) + 0.5, padT); g.lineTo(Math.round(xx) + 0.5, vy0); g.stroke(); }
      lastM = m;
    });

    // levels
    if (st.show.lv && st.levels) {
      const lv = [...st.levels.sup.map(l => [l.p, 'sup']), ...st.levels.res.map(l => [l.p, 'res'])];
      g.setLineDash([5, 4]);
      for (const [p, k] of lv) {
        if (p < lo || p > hi) continue;
        const yy = Math.round(y(p)) + 0.5, c = k === 'sup' ? up : dn;
        g.strokeStyle = c; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(0, yy); g.lineTo(W - padR, yy); g.stroke(); g.globalAlpha = 1;
        tag(g, W - padR + 2, yy, nf(p, st.digits), c, '#fff', padR - 4, font);
      }
      g.setLineDash([]);
    }

    // volume + candles
    const bw = Math.max(1, Math.min(9, cw * 0.62));
    bars.forEach((b, i) => {
      const xc = x0 + i * cw + cw / 2, c = b.c >= b.o ? up : dn;
      g.fillStyle = c; g.globalAlpha = 0.28;
      const vh = (b.v / vMax) * volH; g.fillRect(xc - bw / 2, vy0 - vh, bw, vh); g.globalAlpha = 1;
      g.strokeStyle = c; g.beginPath(); g.moveTo(Math.round(xc) + 0.5, y(b.h)); g.lineTo(Math.round(xc) + 0.5, y(b.l)); g.stroke();
      const top = y(Math.max(b.o, b.c)), bh = Math.max(1, Math.abs(y(b.o) - y(b.c)));
      g.fillRect(xc - bw / 2, top, bw, bh);
    });

    // moving averages
    const closes = st.allCloses, off = closes.length - n;
    const ma = (len, col) => {
      const s = sma(closes, len).slice(off); g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); let on = false;
      s.forEach((v, i) => { if (v == null) return; const xx = x0 + i * cw + cw / 2; on ? g.lineTo(xx, y(v)) : g.moveTo(xx, y(v)); on = true; });
      g.stroke(); g.lineWidth = 1;
    };
    if (st.show.s20) ma(20, gold);
    if (st.show.s50) ma(50, C('--info'));

    // last price tag
    const lb = bars[n - 1];
    tag(g, W - padR + 2, Math.round(y(lb.c)) + 0.5, nf(lb.c, st.digits), lb.c >= bars[n - 2].c ? up : dn, '#fff', padR - 4, 'bold ' + font);

    // crosshair + tooltip
    if (hover >= 0) {
      const b = bars[hover], xc = Math.round(x0 + hover * cw + cw / 2) + 0.5;
      g.strokeStyle = ink3; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(xc, padT); g.lineTo(xc, vy0); g.stroke(); g.setLineDash([]);
      const prev = bars[hover - 1] || b, ch = (b.c / prev.c - 1) * 100;
      const txt = [thDate(b.t, true), `O ${nf(b.o, st.digits)}  H ${nf(b.h, st.digits)}`, `L ${nf(b.l, st.digits)}  C ${nf(b.c, st.digits)}`, `${ch >= 0 ? '+' : ''}${nf(ch, 2)}%`];
      g.font = font; const tw = Math.max(...txt.map(t => g.measureText(t).width)) + 18, th = txt.length * 16 + 10;
      const tx = xc + 12 + tw > W - padR ? xc - 12 - tw : xc + 12;
      g.fillStyle = C('--tip'); g.strokeStyle = C('--line'); roundRect(g, tx, padT + 6, tw, th, 8); g.fill(); g.stroke();
      g.textAlign = 'left'; g.textBaseline = 'top';
      txt.forEach((t, i) => { g.fillStyle = i === 3 ? (ch >= 0 ? up : dn) : i ? ink : ink3; g.fillText(t, tx + 9, padT + 12 + i * 16); });
    }
  }
  draw();
  return { draw, destroy: () => ro.disconnect() };
}

function tag(g, x, y, txt, bg, fg, w, font) {
  g.font = font; g.fillStyle = bg; roundRect(g, x, y - 9, w, 18, 4); g.fill();
  g.fillStyle = fg; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, x + 6, y + 0.5);
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }

/* ---------- SVG line chart for several series (returns markup; scales with its container width) ---------- */
const PAL = ['#3d7dff', '#ffad1f', '#22c98f', '#ff5d6c', '#a78bfa', '#5ad1e6', '#f472b6', '#9aa8bf'];
export const palette = i => PAL[i % PAL.length];
export function lineSVG(series, { w = 760, h = 280, fmt = v => v.toFixed(0), xLabels = null, base = null, area = false, pct = false } = {}) {
  const S = series.filter(s => s.vals && s.vals.length > 1); if (!S.length) return '';
  const n = Math.max(...S.map(s => s.vals.length)), padL = 8, padR = 56, padT = 12, padB = xLabels ? 24 : 10;
  let lo = Math.min(...S.flatMap(s => s.vals)), hi = Math.max(...S.flatMap(s => s.vals));
  if (base != null) { lo = Math.min(lo, base); hi = Math.max(hi, base); }
  const pd = (hi - lo) * 0.08 || 1; lo -= pd; hi += pd;
  const X = i => padL + i / (n - 1) * (w - padL - padR), Y = v => padT + (hi - v) / (hi - lo) * (h - padT - padB);
  const step = niceStep((hi - lo) / 5), ticks = []; for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  let g = `<svg class="lc" viewBox="0 0 ${w} ${h}" role="img">`;
  g += ticks.map(t => `<line x1="${padL}" x2="${w - padR}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" class="lc-grid"/><text x="${w - padR + 6}" y="${(Y(t) + 4).toFixed(1)}" class="lc-t">${fmt(t)}${pct ? '%' : ''}</text>`).join('');
  if (base != null) g += `<line x1="${padL}" x2="${w - padR}" y1="${Y(base).toFixed(1)}" y2="${Y(base).toFixed(1)}" class="lc-base"/>`;
  if (xLabels) xLabels.forEach(([i, t]) => { g += `<text x="${X(i).toFixed(1)}" y="${h - 6}" class="lc-t" text-anchor="middle">${t}</text>`; });
  S.forEach((s, k) => {
    const off = n - s.vals.length, col = s.color || palette(k);
    const d = s.vals.map((v, i) => (i ? 'L' : 'M') + X(i + off).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    if (area && k === 0) g += `<path d="${d}L${X(n - 1).toFixed(1)} ${h - padB}L${X(off).toFixed(1)} ${h - padB}Z" fill="${col}" opacity=".12"/>`;
    g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${s.w || 2}" ${s.dash ? 'stroke-dasharray="5 5"' : ''} stroke-linejoin="round"/>`;
    const lv = s.vals[s.vals.length - 1];
    g += `<circle cx="${X(n - 1).toFixed(1)}" cy="${Y(lv).toFixed(1)}" r="3.5" fill="${col}"/>`;
  });
  return g + '</svg>';
}
export const legend = series => `<div class="legend">${series.map((s, k) => `<span><i style="background:${s.color || palette(k)}"></i>${s.name}</span>`).join('')}</div>`;

/* horizontal bars around zero (HTML) */
export function hbars(items, { fmt = v => v.toFixed(2) + '%', max = null } = {}) {
  const m = max || Math.max(...items.map(i => Math.abs(i.v)), 0.01);
  return `<div class="hb">${items.map(i => `<div class="hb-r"${i.href ? ` data-href="${i.href}"` : ''}><span class="hb-l">${i.label}</span><span class="hb-t"><i class="${i.v >= 0 ? 'p' : 'n'}" style="width:${(Math.abs(i.v) / m * 50).toFixed(1)}%"></i></span><b class="${i.v > 0 ? 'up' : i.v < 0 ? 'dn' : ''}">${fmt(i.v)}</b></div>`).join('')}</div>`;
}
