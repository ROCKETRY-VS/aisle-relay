const iconPaths = {
  box: '<path d="M4 5h16v14H4zM4 9h16M10 5v7h4V5M7 16h4"/>',
  game: '<path d="M5 4h14v16H5zM9 8l6 4-6 4z"/>',
  stats: '<path d="M4 4v16h16M8 16v-3h3v3m2 0V9h3v7m2 0V6h3v10"/>',
  mute: '<path d="M3 10h4l5-5v14l-5-5H3zM16 15l5-6m-5 0 5 6"/>',
  sound: '<path d="M3 10h4l5-5v14l-5-5H3zM16 9l2 3-2 3m3-8 3 5-3 5"/>',
  settings: '<path d="M10 3h4l1 3 3 1 3 3v4l-3 3-3 1-1 3h-4l-1-3-3-1-3-3v-4l3-3 3-1z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 7v5h4"/>',
  checklist: '<path d="M4 4h16v16H4zM7 9l1 1 2-3m-3 8 1 1 2-3m3-5h4m-4 6h4"/>',
  bolt: '<path d="M11 3 6 13h5l-1 8 8-12h-5l2-6z"/>',
  map: '<path d="M3 4h18v16H3zM7 7h10M7 11h4v6m6-6h-3v6m-7-2h1m9 0h1"/>',
  route: '<path d="M3 17h7v-6h6V5h5m-3-3 3 3-3 3M3 14v6"/>',
  scanner: '<path d="M7 3h10l2 3v12l-2 3H7l-2-3V6zM8 7h8v6H8zM10 17h4"/>',
  signal: '<path d="M4 18h3v-4H4zm6 0h3V9h-3zm6 0h3V4h-3z"/>',
  basket: '<path d="M4 8h16l-1 10H5zM9 8V5h6v3m-7 4h8m-8 3h8"/>',
  scan: '<path d="M3 7V4h4m10 0h4v3M3 17v3h4m10 0h4v-3M4 12h16M8 8v2m4-2v2m4-2v2m-7 4v2m5-2v2"/>',
  mouse: '<path d="M9 3h6l4 4v10l-4 4H9l-4-4V7zM12 4v5M6 10h12"/>',
  help: '<path d="M5 3h14l2 2v12l-3 3H6l-3-3V5zM9 8l2-2h3l2 2v2l-4 3v1m0 3h.1"/>',
  log: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6"/>',
  chevron: '<path d="M6 9h2l4 5 4-5h2"/>',
  close: '<path d="M5 6h2l12 12m0-12h-2L5 18"/>',
  check: '<path d="M4 11h3l3 5 8-9h2"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]||''}</svg>`;
}

document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
