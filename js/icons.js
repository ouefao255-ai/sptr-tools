// line icons (24×24, stroke = currentColor)
const P = {
  home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  side: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/>',
  pin: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
  candle: '<path d="M7 3v4M7 15v6M17 3v6M17 17v4"/><rect x="5" y="7" width="4" height="8" rx="1"/><rect x="15" y="9" width="4" height="8" rx="1"/>',
  coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  scale: '<path d="M12 4v16M5 20h14M6 8h12M6 8l-3 6a3 3 0 0 0 6 0zM18 8l-3 6a3 3 0 0 0 6 0z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  lever: '<path d="M3 17l18-8M12 13l-2 7h4z"/><circle cx="19" cy="7" r="2"/>',
  gold: '<path d="M3 18l3-7h12l3 7z"/><path d="M8 11l2-5h4l2 5"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9v6l5-3z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
  news: '<rect x="3" y="4" width="14" height="16" rx="2"/><path d="M17 8h3v10a2 2 0 0 1-2 2M7 8h6M7 12h6M7 16h4"/>',
  bars: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  grid: '<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>',
  orbit: '<path d="M12 3v18M3 12h18"/><circle cx="16.5" cy="7.5" r="1.8"/><path d="M7 16c1.5-2 3-2.5 5-2.2"/><circle cx="6.5" cy="16.5" r="1.3"/>',
  rank: '<path d="M4 20h16M6 20v-6h4v6M10 20V8h4v12M14 20v-9h4v9"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="15.5" cy="14.5" r="1.2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-6"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  whale: '<path d="M3 13c0 4 4 6 9 6 6 0 9-4 9-8 0-1-.5-2-1.5-2S18 10 17 11c-2-3-6-4-9-2-2 1.3-3 2.5-5 4z"/><path d="M19 9c0-2 1-4 2-5M15 14h.01"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  blocks: '<rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><rect x="8" y="3" width="8" height="8" rx="1.5"/>',
  pie: '<path d="M12 3v9h9a9 9 0 1 1-9-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  xray: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 15l3-4 3 2 4-5"/><path d="M3 9h3M18 15h3"/>',
  city: '<path d="M3 21V10l5-3v14M8 21V4l7 3v14M15 21v-9l6 2v7M2 21h20"/><path d="M11 9h1M11 12h1M11 15h1"/>',
  grow: '<path d="M3 20h18M5 16l4-4 3 3 7-7"/><path d="M15 8h4v4"/>',
  tower: '<path d="M8 21V7l4-4 4 4v14M6 21h12M10 10h1M13 10h1M10 14h1M13 14h1M10 18h1M13 18h1"/>',
  cards: '<rect x="3" y="6" width="11" height="15" rx="2" transform="rotate(-8 8.5 13.5)"/><rect x="10" y="3" width="11" height="15" rx="2"/><path d="M15.5 8l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2-.3z"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.3"/>',
  journal: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5v17M12 8h4M12 11.5h4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
export const ic = (k, s = 20, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ''}</svg>`;

// category illustrations for the hub cards (gold line art on navy)
export const ART = {
  pulse: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ga" x1="0" x2="1"><stop offset="0" stop-color="#e47a00"/><stop offset="1" stop-color="#ffd760"/></linearGradient></defs>
    <g stroke="rgba(160,180,230,.12)"><path d="M0 40h300M0 75h300M0 110h300"/></g>
    <path d="M0 112 L40 104 L70 110 L100 86 L130 94 L160 60 L190 72 L220 40 L250 52 L300 24" fill="none" stroke="url(#ga)" stroke-width="3"/>
    <path d="M0 112 L40 104 L70 110 L100 86 L130 94 L160 60 L190 72 L220 40 L250 52 L300 24 V150 H0Z" fill="rgba(255,173,31,.12)"/>
    <circle cx="220" cy="40" r="5" fill="#ffd760"/><circle cx="220" cy="40" r="11" fill="none" stroke="#ffd760" stroke-opacity=".4"/></svg>`,
  candle: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g stroke="rgba(160,180,230,.12)"><path d="M0 40h300M0 75h300M0 110h300"/></g>
    <g stroke-width="2">${[[60, 70, 105, 1], [90, 82, 118, 0], [120, 60, 96, 1], [150, 48, 84, 1], [180, 56, 80, 0], [210, 34, 70, 1], [240, 22, 58, 1]].map(([x, a, b, u]) =>
      `<path d="M${x} ${a - 10}V${b + 10}" stroke="${u ? '#ffd760' : '#7f93b3'}"/><rect x="${x - 7}" y="${a}" width="14" height="${b - a}" rx="2" fill="${u ? '#ffad1f' : '#24344f'}" stroke="${u ? '#ffd760' : '#7f93b3'}"/>`).join('')}</g>
    <path d="M40 118 C120 104 180 76 270 30" fill="none" stroke="#5aa2ff" stroke-width="2" stroke-dasharray="4 5" opacity=".8"/></svg>`,
  scale: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-width="2.4">
    <path d="M150 22V128M100 128h100M86 48h128" stroke="#ffd760"/><path d="M86 48l-26 46a26 12 0 0 0 52 0zM214 48l-26 38a26 12 0 0 0 52 0z" stroke="#ffad1f"/>
    <circle cx="150" cy="22" r="7" fill="#ffad1f" stroke="none"/></g>
    <text x="86" y="120" text-anchor="middle" fill="#ff5b6b" font-family="Segoe UI" font-weight="700" font-size="14">−1R</text>
    <text x="214" y="112" text-anchor="middle" fill="#1fc28a" font-family="Segoe UI" font-weight="700" font-size="14">+2R</text></svg>`,
  lever: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g stroke="rgba(160,180,230,.12)"><path d="M0 40h300M0 75h300M0 110h300"/></g>
    <g font-family="Segoe UI" font-weight="800" font-style="italic"><text x="40" y="70" font-size="30" fill="#a9d5ff" opacity=".9">DR</text><text x="120" y="98" font-size="30" fill="#ffd760">DW</text><text x="200" y="62" font-size="24" fill="#ffad1f" opacity=".85">SSF</text></g>
    <path d="M30 120 L90 112 L130 116 L170 96 L210 100 L270 70" fill="none" stroke="#3d7dff" stroke-width="2.5"/><circle cx="270" cy="70" r="5" fill="#a9d5ff"/></svg>`,
  city: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8bff"/><stop offset="1" stop-color="#1838b0"/></linearGradient></defs>
    ${[[60, 70, 50], [100, 40, 80], [140, 85, 35], [180, 55, 65], [220, 30, 90]].map(([x, h, y], i) => `<path d="M${x} ${150 - h}l18-10 18 10v${h}h-36z" fill="${i % 2 ? 'url(#cb)' : '#ffad1f'}" opacity="${i % 2 ? .9 : .85}"/><path d="M${x + 18} ${140 - h}v${h + 10}" stroke="rgba(255,255,255,.35)"/>`).join('')}
    <path d="M30 150h250" stroke="#a9d5ff" stroke-opacity=".4"/></svg>`,
  book: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-width="2.2">
    <path d="M150 40c-22-12-52-14-78-8v80c26-6 56-4 78 8 22-12 52-14 78-8V32c-26-6-56-4-78 8z" stroke="#ffad1f" fill="rgba(255,173,31,.08)"/><path d="M150 40v80" stroke="#ffd760"/>
    <path d="M88 52c16-3 34-2 48 3M88 68c16-3 34-2 48 3M88 84c16-3 34-2 48 3M164 55c14-5 32-6 48-3M164 71c14-5 32-6 48-3" stroke="rgba(241,215,150,.5)"/></g>
    <path d="M232 26l3.6 10.4L246 40l-10.4 3.6L232 54l-3.6-10.4L218 40l10.4-3.6z" fill="#ffd760"/></svg>`,
};
