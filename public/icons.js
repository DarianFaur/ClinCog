// ============================================================
// icons.js — the single inline SVG icon set for ClinCog.
// One dictionary, stroke 1.5px, 20x20 viewBox, currentColor -
// no icon library dependency. Usage: ClinIcons.get("check")
// returns a ready-to-insert <svg> markup string.
//
// This is a starter set covering what the component library and
// styleguide need right now. Extend it here, in one place, as
// actual pages get rebuilt - never inline a one-off <svg> on a
// page itself.
// ============================================================

const ClinIcons = {
  _base: 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"',

  paths: {
    check: '<polyline points="4 10.5 8 14.5 16 6"/>',
    x: '<line x1="5" y1="5" x2="15" y2="15"/><line x1="15" y1="5" x2="5" y2="15"/>',
    "chevron-down": '<polyline points="5 7.5 10 12.5 15 7.5"/>',
    "chevron-right": '<polyline points="7.5 5 12.5 10 7.5 15"/>',
    "chevron-left": '<polyline points="12.5 5 7.5 10 12.5 15"/>',
    "arrow-up": '<line x1="10" y1="15" x2="10" y2="5"/><polyline points="5 9 10 4 15 9"/>',
    "arrow-down": '<line x1="10" y1="5" x2="10" y2="15"/><polyline points="5 11 10 16 15 11"/>',
    clock: '<circle cx="10" cy="10" r="7"/><polyline points="10 6 10 10 13 12"/>',
    "message-circle": '<path d="M17 9.5a7 7 0 1 1-3.1-5.8L17 3l-1 3.6a6.97 6.97 0 0 1 1 2.9Z"/>',
    "file-text": '<path d="M5 3h7l3 3v11H5V3Z"/><path d="M12 3v3h3M7.5 10h5M7.5 13h5"/>',
    "arrow-right": '<path d="M4 10h12M11 5l5 5-5 5"/>',
    printer: '<path d="M6 7V3h8v4M6 14H3V7h14v7h-3M6 12h8v5H6z"/>',
    "message-square": '<path d="M3 4h14v10H7l-4 4V4Z"/>',
    calendar: '<rect x="3" y="4.5" width="14" height="12" rx="1.5"/><line x1="3" y1="8" x2="17" y2="8"/><line x1="7" y1="2.5" x2="7" y2="5.5"/><line x1="13" y1="2.5" x2="13" y2="5.5"/>',
    layers: '<path d="M10 3 3 7l7 4 7-4-7-4Z"/><path d="M3 11l7 4 7-4"/>',
    grid: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="11" y="3" width="6" height="6" rx="1"/><rect x="3" y="11" width="6" height="6" rx="1"/><rect x="11" y="11" width="6" height="6" rx="1"/>',
    book: '<path d="M4 4.5c1.5-1 4-1 6 0v11c-2-1-4.5-1-6 0v-11Z"/><path d="M16 4.5c-1.5-1-4-1-6 0v11c2-1 4.5-1 6 0v-11Z"/>',
    brain: '<path d="M8 4a2.5 2.5 0 0 0-2.5 2.5c0 .3 0 .6.1.9A2.5 2.5 0 0 0 4 9.7v.6a2.5 2.5 0 0 0 1 4.7 2.5 2.5 0 0 0 3 1.4V6.5A2.5 2.5 0 0 0 8 4Z"/><path d="M12 4a2.5 2.5 0 0 1 2.5 2.5c0 .3 0 .6-.1.9A2.5 2.5 0 0 1 16 9.7v.6a2.5 2.5 0 0 1-1 4.7 2.5 2.5 0 0 1-3 1.4V6.5A2.5 2.5 0 0 1 12 4Z"/>',
    info: '<circle cx="10" cy="10" r="7"/><line x1="10" y1="9" x2="10" y2="14"/><circle cx="10" cy="6.3" r=".2" fill="currentColor"/>',
    help: '<circle cx="10" cy="10" r="7"/><path d="M7.8 7.5a2.2 2.2 0 0 1 4.3.7c0 1.5-2 1.7-2 3.2"/><circle cx="10" cy="14.3" r=".2" fill="currentColor"/>',
    menu: '<line x1="3" y1="6" x2="17" y2="6"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="14" x2="17" y2="14"/>',
    sun: '<circle cx="10" cy="10" r="3.5"/><line x1="10" y1="2.5" x2="10" y2="4.5"/><line x1="10" y1="15.5" x2="10" y2="17.5"/><line x1="2.5" y1="10" x2="4.5" y2="10"/><line x1="15.5" y1="10" x2="17.5" y2="10"/>',
    moon: '<path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z"/>',
    send: '<path d="M17 3 3 9l6 2 2 6 6-14Z"/>',
    inbox: '<path d="M4 4h12l2 6v6H2v-6l2-6Z"/><path d="M2 10h4l1.5 2h5L14 10h4"/>',
    dot: '<circle cx="10" cy="10" r="4" fill="currentColor" stroke="none"/>',
    "sliders": '<line x1="4" y1="5" x2="16" y2="5"/><line x1="4" y1="10" x2="16" y2="10"/><line x1="4" y1="15" x2="16" y2="15"/><circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="7" cy="10" r="1.8" fill="currentColor"/><circle cx="13" cy="15" r="1.8" fill="currentColor"/>',
    "activity": '<polyline points="2,10 5.5,10 8,4 12,16 14.5,10 18,10"/>',
    "users": '<circle cx="7.5" cy="7" r="3"/><path d="M2 16.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M13 4.2a3 3 0 0 1 0 5.6"/><path d="M15 11.8c1.8.6 3 2.3 3 4.7"/>',
    "globe": '<circle cx="10" cy="10" r="7.5"/><line x1="2.5" y1="10" x2="17.5" y2="10"/><path d="M10 2.5c2 2.2 3 4.7 3 7.5s-1 5.3-3 7.5c-2-2.2-3-4.7-3-7.5s1-5.3 3-7.5z"/>',
    "cpu": '<rect x="5" y="5" width="10" height="10" rx="1.5"/><rect x="8" y="8" width="4" height="4"/><line x1="8" y1="2" x2="8" y2="5"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="8" y1="15" x2="8" y2="18"/><line x1="12" y1="15" x2="12" y2="18"/><line x1="2" y1="8" x2="5" y2="8"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="15" y1="8" x2="18" y2="8"/><line x1="15" y1="12" x2="18" y2="12"/>',
    "history": '<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6"/><polyline points="3 3 3 6.5 6.5 6.5"/><polyline points="10 6.5 10 10 12.5 11.5"/>',
    "download": '<path d="M10 3v10"/><polyline points="6 9.5 10 13.5 14 9.5"/><line x1="4" y1="17" x2="16" y2="17"/>',
    "upload": '<path d="M10 14V4"/><polyline points="6 7.5 10 3.5 14 7.5"/><line x1="4" y1="17" x2="16" y2="17"/>',
    "bar-chart": '<line x1="5" y1="16" x2="5" y2="11"/><line x1="10" y1="16" x2="10" y2="6"/><line x1="15" y1="16" x2="15" y2="13"/>',
    target: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3.5"/><circle cx="10" cy="10" r=".3" fill="currentColor"/>',
    "check-square": '<rect x="3.5" y="3.5" width="13" height="13" rx="2"/><polyline points="6.5 10 9 12.5 14 7"/>',
    sparkle: '<path d="M10 3v3M10 14v3M3 10h3M14 10h3M5.5 5.5l2 2M12.5 12.5l2 2M14.5 5.5l-2 2M7.5 12.5l-2 2"/>',
  },

  get(name, size = 20) {
    const p = this.paths[name];
    if (!p) return "";
    return `<svg width="${size}" height="${size}" ${this._base}>${p}</svg>`;
  },
};
