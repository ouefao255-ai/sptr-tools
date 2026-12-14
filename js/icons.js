// line icons (24×24, stroke = currentColor)
const P = {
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
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
export const ic = (k, s = 20, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ''}</svg>`;

// category illustrations for the hub cards (gold line art on navy)
export const ART = {
  pulse: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ga" x1="0" x2="1"><stop offset="0" stop-color="#9c7a3c"/><stop offset="1" stop-color="#f1d796"/></linearGradient></defs>
    <g stroke="rgba(160,180,230,.12)"><path d="M0 40h300M0 75h300M0 110h300"/></g>
    <path d="M0 112 L40 104 L70 110 L100 86 L130 94 L160 60 L190 72 L220 40 L250 52 L300 24" fill="none" stroke="url(#ga)" stroke-width="3"/>
    <path d="M0 112 L40 104 L70 110 L100 86 L130 94 L160 60 L190 72 L220 40 L250 52 L300 24 V150 H0Z" fill="rgba(212,176,106,.12)"/>
    <circle cx="220" cy="40" r="5" fill="#f1d796"/><circle cx="220" cy="40" r="11" fill="none" stroke="#f1d796" stroke-opacity=".4"/></svg>`,
  candle: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g stroke="rgba(160,180,230,.12)"><path d="M0 40h300M0 75h300M0 110h300"/></g>
    <g stroke-width="2">${[[60, 70, 105, 1], [90, 82, 118, 0], [120, 60, 96, 1], [150, 48, 84, 1], [180, 56, 80, 0], [210, 34, 70, 1], [240, 22, 58, 1]].map(([x, a, b, u]) =>
      `<path d="M${x} ${a - 10}V${b + 10}" stroke="${u ? '#f1d796' : '#7886a6'}"/><rect x="${x - 7}" y="${a}" width="14" height="${b - a}" rx="2" fill="${u ? '#d4b06a' : '#2a3a66'}" stroke="${u ? '#f1d796' : '#7886a6'}"/>`).join('')}</g>
    <path d="M40 118 C120 104 180 76 270 30" fill="none" stroke="#5aa2ff" stroke-width="2" stroke-dasharray="4 5" opacity=".8"/></svg>`,
  scale: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-width="2.4">
    <path d="M150 22V128M100 128h100M86 48h128" stroke="#f1d796"/><path d="M86 48l-26 46a26 12 0 0 0 52 0zM214 48l-26 38a26 12 0 0 0 52 0z" stroke="#d4b06a"/>
    <circle cx="150" cy="22" r="7" fill="#d4b06a" stroke="none"/></g>
    <text x="86" y="120" text-anchor="middle" fill="#ff5b6b" font-family="Segoe UI" font-weight="700" font-size="14">−1R</text>
    <text x="214" y="112" text-anchor="middle" fill="#1fc28a" font-family="Segoe UI" font-weight="700" font-size="14">+2R</text></svg>`,
  book: `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-width="2.2">
    <path d="M150 40c-22-12-52-14-78-8v80c26-6 56-4 78 8 22-12 52-14 78-8V32c-26-6-56-4-78 8z" stroke="#d4b06a" fill="rgba(212,176,106,.08)"/><path d="M150 40v80" stroke="#f1d796"/>
    <path d="M88 52c16-3 34-2 48 3M88 68c16-3 34-2 48 3M88 84c16-3 34-2 48 3M164 55c14-5 32-6 48-3M164 71c14-5 32-6 48-3" stroke="rgba(241,215,150,.5)"/></g>
    <path d="M232 26l3.6 10.4L246 40l-10.4 3.6L232 54l-3.6-10.4L218 40l10.4-3.6z" fill="#f1d796"/></svg>`,
};
