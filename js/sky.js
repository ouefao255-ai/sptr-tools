// night city skyline (SVG, drawn once, used as a CSS background via --sky)
import { rng } from './util.js';

export function skylineSVG(seed = 'sptr-sky', W = 1600, H = 320) {
  const r = rng(seed);
  const R = (a, b) => a + r() * (b - a);
  // window tiles: 4 × 5 windows, a few lit warm/cool
  const tile = (id, litP, op) => {
    let w = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) {
      const p = r(); if (p > litP) continue;
      const c = r() < 0.72 ? '#ffd58a' : '#a9d5ff';
      w += `<rect x="${3 + x * 10}" y="${4 + y * 12}" width="4" height="6" fill="${c}" opacity="${(op * (0.55 + r() * 0.45)).toFixed(2)}"/>`;
    }
    return `<pattern id="${id}" width="40" height="60" patternUnits="userSpaceOnUse">${w}</pattern>`;
  };
  const defs = `<defs>${tile('w1', 0.42, 0.9)}${tile('w2', 0.3, 0.8)}${tile('w3', 0.55, 1)}${tile('w4', 0.22, 0.7)}
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1424" stop-opacity="0"/><stop offset="1" stop-color="#0b1424" stop-opacity=".9"/></linearGradient></defs>`;

  const layer = (fill, hMin, hMax, wMin, wMax, win, gap = 2) => {
    let x = -R(0, 40), out = '';
    while (x < W) {
      const w = R(wMin, wMax), h = R(hMin, hMax), y = H - h;
      out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${fill}"/>`;
      if (r() < 0.25) out += `<rect x="${(x + w * 0.2).toFixed(0)}" y="${(y - R(8, 22)).toFixed(0)}" width="${(w * 0.6).toFixed(0)}" height="30" fill="${fill}"/>`;   // stepped top
      if (win) out += `<rect x="${(x + 4).toFixed(0)}" y="${(y + 8).toFixed(0)}" width="${Math.max(0, w - 8).toFixed(0)}" height="${(h - 8).toFixed(0)}" fill="url(#${win[Math.floor(r() * win.length)]})"/>`;
      x += w + gap + R(0, 6);
    }
    return out;
  };
  // a few landmark towers with spires and a red aviation light
  const towers = () => {
    let out = '';
    for (const cx of [W * 0.18, W * 0.47, W * 0.63, W * 0.86]) {
      const w = R(34, 56), h = R(H * 0.74, H * 0.93), x = cx - w / 2, y = H - h;
      out += `<path d="M${x} ${H}V${y + 26}L${cx} ${y}L${x + w} ${y + 26}V${H}Z" fill="#101b30"/>`;
      out += `<rect x="${cx - 1}" y="${y - 34}" width="2" height="36" fill="#22304a"/><circle cx="${cx}" cy="${y - 35}" r="2.6" fill="#ff4d4d"/><circle cx="${cx}" cy="${y - 35}" r="7" fill="#ff4d4d" opacity=".18"/>`;
      out += `<rect x="${x + 5}" y="${y + 32}" width="${w - 10}" height="${h - 32}" fill="url(#w3)"/>`;
      out += `<rect x="${x + w / 2 - 1}" y="${y + 30}" width="2" height="${h - 30}" fill="#a9d5ff" opacity=".22"/>`;
    }
    return out;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}
    <g opacity=".55">${layer('#1d2b46', H * 0.28, H * 0.6, 28, 70, ['w4'])}</g>
    ${towers()}
    <g>${layer('#14213a', H * 0.2, H * 0.55, 40, 100, ['w1', 'w2', 'w4'])}</g>
    <g>${layer('#0c1527', H * 0.08, H * 0.3, 50, 130, ['w2', 'w4'], 1)}</g>
    <rect x="0" y="${H * 0.55}" width="${W}" height="${H * 0.45}" fill="url(#fade)"/></svg>`;
  return svg.replace(/\s{2,}/g, ' ');
}

export function installSky() {
  const svg = skylineSVG();
  document.documentElement.style.setProperty('--sky', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}
